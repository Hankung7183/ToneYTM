import * as Tone from 'tone'
import { SoundTouchNode } from '@soundtouchjs/audio-worklet'
import processorUrl from '@soundtouchjs/audio-worklet/processor?url'
import { Logger } from '@/web'
import { type Settings } from '@/popover'

let audioContext: AudioContext | undefined
let mediaSource: MediaElementAudioSourceNode | undefined
let soundTouch: SoundTouchNode | undefined
let effects:
	| {
			reverb: Tone.Reverb
			dryWet: Tone.CrossFade
			bassBoost: Tone.EQ3
			gain: Tone.Gain
			stereo: Tone.StereoWidener
	  }
	| undefined

const IS_LITE = import.meta.env.MODE === 'LITE'

const clearEffects = () => {
	if (!effects) return
	for (const effect in effects) {
		effects[effect as keyof typeof effects].disconnect()
		effects[effect as keyof typeof effects].dispose()
	}
	if (!IS_LITE) {
		soundTouch?.disconnect()
		soundTouch = undefined
	}
	effects = undefined
}

export const applyTone = async (
	settings: Settings,
	player: HTMLVideoElement
) => {
	// Speed & Pitch
	player.playbackRate = Number(settings.speed)
	player.preservesPitch = !settings.sync

	if (!audioContext) {
		audioContext = new window.AudioContext({
			latencyHint: 'playback',
			sampleRate: 48000
		})
		Logger('Loading...')
		if (!IS_LITE) await SoundTouchNode.register(audioContext, processorUrl)
		Tone.setContext(audioContext)
	}

	if (audioContext.state === 'suspended') {
		audioContext.resume()
	}

	if (!mediaSource)
		mediaSource = audioContext.createMediaElementSource(player)

	clearEffects()
	if (!soundTouch)
		soundTouch = IS_LITE
			? (mediaSource as unknown as SoundTouchNode)
			: new SoundTouchNode({
					context: audioContext,
					interpolationStrategy: settings.strategy
				})

	if (!effects) {
		effects = {
			reverb: new Tone.Reverb(),
			dryWet: new Tone.CrossFade(0),
			bassBoost: new Tone.EQ3(),
			gain: new Tone.Gain(),
			stereo: new Tone.StereoWidener()
		}
	}

	// Detune (+- 200 cents, sweet spot before degrading)
	if (!IS_LITE) soundTouch.pitchSemitones.value = settings.detune / 100

	// Reverb
	const decay = settings.reverb === 0 ? 0.001 : settings.reverb
	const wetness = Math.min(settings.reverb / 10, 1)
	effects.reverb.decay = decay
	effects.dryWet.fade.value = wetness

	// Bass
	effects.bassBoost.low.value = settings.bass
	effects.gain.gain.value = 0.6

	// Wide
	effects.stereo.wet.value = settings.wide // settings.wide ? 0.4 : 0
	effects.stereo.width.value = settings.wide != 0 ? 1 : 0.5 // settings.wide ? 1 : 0.5

	/**
	 *  Audio Node graph:
	 *
	 *  mediaSource ──> soundTouch
	 *
	 *  IF settings.bass == 0:
	 *  soundTouch ──> dryWet.a ──> destination
	 *       │
	 *       └─> reverb ──> dryWet.b ──> destination
	 *
	 *  ELSE:
	 *  soundTouch ──> gain ──> dryWet.a ──> destination
	 *       │
	 *       └─> bassBoost ──> gain ──> dryWet.a ──> destination
	 *       │
	 *       └─> reverb ──> dryWet.b ──> destination
	 */

	if (!IS_LITE) Tone.connect(mediaSource, soundTouch)
	if (settings.bass == 0) {
		Tone.connect(soundTouch, effects.dryWet.a)
		// effects.gain.gain.value = 0;
	} else {
		// Tone.disconnect(effects.pitchShift, effects.dryWet.a);
		// effects.gain.gain.value = 0.6;
		Tone.connect(soundTouch, effects.gain)
		Tone.connect(soundTouch, effects.bassBoost)
		Tone.connect(effects.bassBoost, effects.gain)
		Tone.connect(effects.gain, effects.dryWet.a)
	}

	Tone.connect(soundTouch, effects.reverb)
	Tone.connect(effects.reverb, effects.dryWet.b)
	Tone.connect(effects.dryWet, effects.stereo)
	effects.stereo.toDestination()

	Logger('Applied effects to audio')
}

export const clearTone = () => {
	clearEffects()
	mediaSource?.disconnect()
	audioContext?.close()
	mediaSource = undefined
	audioContext = undefined
	Tone.getTransport().stop()
	Tone.getTransport().cancel()
}
