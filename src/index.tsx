/* @refresh reload */
import { render } from 'solid-js/web'
import { Logger, waitForSelector } from '@/web'
import Popover from '@/popover'

Logger('Injected.')

const a = await Promise.race([
	new Promise(async (resolve, _) => {
		await waitForSelector('.html5-main-video')
		await waitForSelector('.playback-rate')
		resolve(true)
	}),
	new Promise((_, reject) => setTimeout(() => reject(), 10000))
])

if (a) {
	render(
		() => <Popover />,
		(() => {
			const app = document.createElement('div')
			app.classList.add('toneytm-container')
			document.body.append(app)
			return app
		})()
	)
} else {
	Logger('Timeout exceeded.')
}
