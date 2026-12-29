import "./polyfills/map-upsert";

declare global {
	interface Window {
		MonCVBoot?: { fail: (message: string) => void; ready: () => void };
	}
}

async function start() {
	try {
		const { mount } = await import("./bootstrap");
		await mount();
	} catch (error) {
		console.error("[FreeCV startup]", error);
		window.MonCVBoot?.fail(error instanceof Error ? error.message : String(error));
	}
}

void start();
