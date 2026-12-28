// Build-time network only. Ship a curated Latin/Arabic font catalog in the APK.
import fs from "node:fs/promises";
import path from "node:path";

const catalog = JSON.parse(await fs.readFile("packages/fonts/src/webfontlist.json", "utf8"));
const families = ["IBM Plex Serif", "Fira Sans Condensed", "Inter", "Noto Sans Arabic", "Noto Naskh Arabic"];
const dir = "apps/web/public/fonts/offline";
await fs.mkdir(dir, { recursive: true });
async function download(url, filename) {
	const target = path.join(dir, filename);
	try {
		if ((await fs.stat(target)).size > 0) return;
	} catch {}
	const response = await fetch(url, { signal: AbortSignal.timeout(30000) });
	if (!response.ok) throw new Error(`Font download failed: ${url} HTTP ${response.status}`);
	await fs.writeFile(target, Buffer.from(await response.arrayBuffer()));
}
const result = [];
for (const family of families) {
	const font = catalog.find((item) => item.family === family);
	if (!font) throw new Error(`Missing font: ${family}`);
	const slug = family.toLowerCase().replaceAll(" ", "");
	const files = {};
	await Promise.all(
		Object.entries(font.files).map(async ([weight, url]) => {
			const filename = `${slug}-${weight}.ttf`;
			await download(url, filename);
			files[weight] = `/fonts/offline/${filename}`;
		}),
	);
	await download(`https://raw.githubusercontent.com/google/fonts/main/ofl/${slug}/OFL.txt`, `${slug}-OFL.txt`);
	result.push({ ...font, files, preview: files["400"] || Object.values(files)[0] });
}
await fs.writeFile(path.join(dir, "manifest.json"), JSON.stringify(result));
console.log("Offline font families:", result.map((f) => f.family).join(", "));
