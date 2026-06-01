import npackage from '../package.json'

const pattern =
	/[a-zA-Z_$][a-zA-Z0-9_$]*\.innerHTML\s*=\s*[a-zA-Z_$][a-zA-Z0-9_$]*/g

let script = await Bun.file('dist/toneytmlite.user.js').text()
const matches = script.match(pattern)
if (!matches) process.exit()

for (const match of matches) {
	const segments = match.split('=')
	script = script.replace(
		match,
		`${segments[0].trim()}=tytmPolicy.createHTML(${segments[1].trim()})`
	)
}

const inject = `let tytmPolicy;tytmPolicy=window.trustedTypes&&window.trustedTypes.createPolicy?window.trustedTypes.createPolicy("toneytm-policy",{createHTML:t=>t}):{createHTML:t=>t};`
script = script.replace(
	'// ==/UserScript==\n\n',
	'// ==/UserScript==\n\n' + inject
)

await Bun.write('dist/toneytmlite.user.js', script)
