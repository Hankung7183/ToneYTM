export const Logger = (...data: any[]) =>
	console.info(`[ToneYTM]: ${data[0]}`, ...data.slice(1))

export const waitForSelector = async (selectors: string): Promise<Element> => {
	return await new Promise((resolve) => {
		const waitF = setInterval(() => {
			const target = document.querySelector(selectors)
			if (target) {
				Logger('Found', target)
				resolve(target)
				clearInterval(waitF)
			}
		}, 250)
	})
}
