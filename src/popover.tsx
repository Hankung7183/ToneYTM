import {
	createSignal,
	type Component,
	onMount,
	onCleanup,
	createEffect
} from 'solid-js'
import { createStore } from 'solid-js/store'
import { makePersisted } from '@solid-primitives/storage'
import { trackStore } from '@solid-primitives/deep'
import { debounce } from '@solid-primitives/scheduled'
import { applyTone, clearTone } from '@/audio'

import '@/popover.css'

export interface Settings {
	/** Playback Speed */
	speed: number

	/** Sync Speed and Pitch */
	sync: boolean

	/** Change the Pitch */
	detune: number

	/** Change the Level of diminishing echoes blending into the music */
	reverb: number

	/** Change the Bass */
	bass: number

	/** Background Noise */
	background?: 'grass' | 'rain' | 'wind'

	/** Wide stereo */
	// wide: boolean
	wide: number

	/** Detune's interpolation methods **/
	strategy: 'blackman' | 'hann' | 'kaiser' | 'lanczos' | 'linear'
}

const calcTL = (btnRect: DOMRect, popoverRect: DOMRect) => {
	const gap = 12
	let left =
		btnRect.left +
		window.scrollX +
		btnRect.width / 2 -
		popoverRect.width / 2
	let top = btnRect.top + window.scrollY - popoverRect.height - gap
	if (top - window.scrollY < gap) top = btnRect.bottom + window.scrollY + gap
	if (left + popoverRect.width > window.innerWidth)
		left = window.innerWidth - popoverRect.width - gap
	if (left < 0) left = gap
	return { top, left }
}

const IS_LITE = import.meta.env.MODE == 'LITE'

const Popover: Component = () => {
	const [menuOpen, setMenuOpen] = createSignal(false)
	const [store, setStore, _] = makePersisted(
		createStore<Settings>({
			speed: 1.0,
			sync: true,
			detune: 0,
			reverb: 0,
			bass: 0,
			// wide: false,
			wide: 0,
			strategy: 'lanczos'
		}),
		{ name: 'toneytm' }
	)

	let popoverEl: HTMLDivElement | undefined

	onMount(() => {
		// Implement the default playback button as the ToneTYM button
		const prarea = document.querySelector('.playback-rate') as HTMLElement
		if (!prarea) return

		const player = document.querySelector('.html5-main-video')
		if (!player) return

		const handlePlayerLoaded = () =>
			applyTone(store, player as HTMLVideoElement)
		player.addEventListener('loadeddata', handlePlayerLoaded)

		prarea.removeAttribute('hidden')
		prarea.setAttribute('title', 'Config ToneYTM')
		prarea.style.margin = '0'
		const btn = prarea.querySelector('.playback-rate-dropdown-trigger')
		if (!btn) return
		btn.addEventListener(
			'click',
			(e) => {
				e.stopPropagation()
				e.stopImmediatePropagation()
				if (!popoverEl) return
				const { top, left } = calcTL(
					btn.getBoundingClientRect(),
					popoverEl?.getBoundingClientRect()
				)
				popoverEl.style.top = `${top}px`
				popoverEl.style.left = `${left}px`
				setMenuOpen((prev) => !prev)
			},
			true
		)
		const handleClickOutside = (event: MouseEvent) =>
			!event
				.composedPath()
				.find(
					(node) =>
						node instanceof HTMLElement &&
						node.classList &&
						node.classList.contains('toneytm-popover')
				) && setMenuOpen(false)
		const handleShift = () => setMenuOpen(false)
		window.addEventListener('scroll', handleShift)
		window.addEventListener('resize', handleShift)
		document.addEventListener('click', handleClickOutside)
		onCleanup(() => {
			clearTone()
			player.removeEventListener('loadeddata', handlePlayerLoaded)
			window.removeEventListener('scroll', handleShift)
			window.removeEventListener('resize', handleShift)
			document.removeEventListener('click', handleClickOutside)
		})
	})

	createEffect(() => {
		if (menuOpen()) return
		popoverEl?.classList.add('force-visible')
		setTimeout(
			() => popoverEl?.classList.remove('force-visible'),
			/* animationDuration */ 150
		)
	})

	createEffect(() => {
		trackStore(store)
		const player = document.querySelector('.html5-main-video')
		if (!player) return
		debounce(() => applyTone(store, player as HTMLVideoElement), 500)()
	})

	return (
		<div
			class="toneytm-popover"
			ref={popoverEl}
			classList={{ active: menuOpen() }}
		>
			<div class="popover-content">
				<div class="control-group">
					<div class="control-header">
						<label for="speed-slider">Speed</label>
						<span
							class="slider-value"
							onDblClick={() => setStore('speed', 1)}
						>
							{store.speed.toFixed(2)}
						</span>
					</div>
					<input
						type="range"
						min="0.50"
						max="2.00"
						value={store.speed}
						onInput={(e) =>
							setStore('speed', Number(e.target.value))
						}
						step="0.01"
					/>
				</div>
				{!IS_LITE && (
					<div class="control-group">
						<div class="control-header">
							<label for="detune-slider">Detune</label>
							<span
								class="slider-value"
								onDblClick={() => setStore('detune', 0)}
							>
								{store.detune}
							</span>
						</div>
						<input
							type="range"
							min="-200"
							max="200"
							value={store.detune}
							onInput={(e) =>
								setStore('detune', Number(e.target.value))
							}
							step="1"
						/>
					</div>
				)}
				<div class="control-group">
					<div class="control-header">
						<label for="reverb-slider">Reverb</label>
						<span
							class="slider-value"
							onDblClick={() => setStore('reverb', 0)}
						>
							{store.reverb}
						</span>
					</div>
					<input
						type="range"
						min="0"
						max="10"
						value={store.reverb}
						onInput={(e) =>
							setStore('reverb', Number(e.target.value))
						}
						step="0.01"
					/>
				</div>
				<div class="control-group">
					<div class="control-header">
						<label for="bass-slider">Bass Boost</label>
						<span
							class="slider-value"
							onDblClick={() => setStore('bass', 0)}
						>
							{store.bass}
						</span>
					</div>
					<input
						type="range"
						min="-10"
						max="10"
						value={store.bass}
						onInput={(e) =>
							setStore('bass', Number(e.target.value))
						}
						step="0.01"
					/>
				</div>
				<div class="control-group">
					<div class="control-header">
						<label for="wide-slider">Wide Stereo</label>
						<span
							class="slider-value"
							onDblClick={() => setStore('wide', 0)}
						>
							{store.wide}
						</span>
					</div>
					<input
						type="range"
						min="0"
						max="0.5"
						value={store.wide}
						onInput={(e) =>
							setStore('wide', Number(e.target.value))
						}
						step="0.01"
					/>
				</div>
				<div class="toggle-container">
					<span>Align Pitch with Speed</span>
					<label class="toggle-switch">
						<input
							type="checkbox"
							checked={store.sync}
							onChange={() => setStore('sync', (v) => !v)}
						/>
						<span class="toggle-slider"></span>
					</label>
				</div>
				{/*
                    <div class="toggle-container">
    					<span>Wide Stereo</span>
    					<label class="toggle-switch">
    						<input
    							type="checkbox"
    							checked={store.wide}
    							onChange={() => setStore('wide', (v) => !v)}
    						/>
    						<span class="toggle-slider"></span>
    					</label>
    				</div>
                */}
			</div>
		</div>
	)
}

export default Popover
