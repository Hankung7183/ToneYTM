import { defineConfig } from 'vite'
import solidPlugin from 'vite-plugin-solid'
import monkey, { MonkeyUserScript } from 'vite-plugin-monkey'
// import { obfuscator } from "rollup-obfuscator";

import pkg from './package.json'

const userscript = (lite: boolean): MonkeyUserScript => ({
	name: lite ? 'ToneYTM Lite' : 'ToneYTM',
	namespace: 'https://github.com/Hankung7183/ToneYTM',
	homepageURL: 'https://github.com/Hankung7183/ToneYTM#readme',
	version: pkg.version,
	description: pkg.description,
	author: pkg.author,
	license: 'AGPL-3.0-or-later',
	match: ['https://music.youtube.com/*'],
	grant: [],
	require: [],
	'run-at': 'document-start'
})

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
	plugins: [
		solidPlugin(),
		/*
        obfuscator({
            stringArray: true,
            identifierNamesGenerator: "mangled-shuffled",
            deadCodeInjection: true,
            deadCodeInjectionThreshold: 0.25,
        }),
        */
		monkey({
			entry: 'src/index.tsx',
			userscript: userscript(mode === 'LITE'),
			build: {
				fileName: `${pkg.name}${mode === 'LITE' ? 'lite' : ''}.user.js`
			}
		})
	],
	build: {
		minify: 'oxc'
	},
	resolve: {
		alias: [{ find: '@', replacement: '/src' }]
	}
}))
