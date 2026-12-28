import type { WebFont } from "@reactive-resume/fonts";
import { configureOfflineFonts } from "@reactive-resume/fonts";
export async function loadOfflineFonts() {
	const result = await fetch("/fonts/offline/manifest.json");
	if (!result.ok) throw new Error("Catalogue de polices hors ligne absent");
	const fonts = (await result.json()) as WebFont[];
	const absolute = (url: string) => new URL(url, location.origin).href;
	configureOfflineFonts(
		fonts.map((font) => ({
			...font,
			preview: absolute(font.preview),
			files: Object.fromEntries(
				Object.entries(font.files).map(([weight, url]) => [weight, absolute(url)]),
			) as WebFont["files"],
		})),
	);
}
