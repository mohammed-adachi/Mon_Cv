// Run after Tauri creates its Android project, before Gradle packages resources.
const { createRequire } = require("node:module");
const { join, resolve } = require("node:path");
const { mkdir, writeFile, access } = require("node:fs/promises");
const sharp = createRequire(resolve("apps/server/package.json"))("sharp");
const res = resolve("src-tauri/gen/android/app/src/main/res");
const source = resolve("src-tauri/icons/freecv.png");

async function generate() {
	await access(res);
	// Separate the logo from its black background for the adaptive layer.
	const { data, info } = await sharp(source).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
	for (let i = 0; i < data.length; i += 4) {
		const max = Math.max(data[i], data[i + 1], data[i + 2]);
		if (max <= 12) data[i + 3] = 0;
		else if (max < 36) {
			data[i + 3] = Math.round((max * 255) / 36);
			for (let j = i; j < i + 3; j++) data[j] = Math.round((data[j] * 36) / max);
		}
	}
	const symbol = sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } });
	for (const [density, size] of Object.entries({ mdpi: 48, hdpi: 72, xhdpi: 96, xxhdpi: 144, xxxhdpi: 192 })) {
		const folder = join(res, `mipmap-${density}`);
		await mkdir(folder, { recursive: true });
		const image = sharp(source).resize(size, size);
		await image.clone().png().toFile(join(folder, "ic_launcher.png"));
		const mask = Buffer.from(
			`<svg width="${size}" height="${size}"><circle cx="50%" cy="50%" r="50%" fill="white"/></svg>`,
		);
		await image
			.clone()
			.composite([{ input: mask, blend: "dest-in" }])
			.png()
			.toFile(join(folder, "ic_launcher_round.png"));
		const layer = (size * 108) / 48;
		const margin = Math.round(layer * 0.196);
		await symbol
			.clone()
			.resize(layer - 2 * margin, layer - 2 * margin)
			.extend({ top: margin, bottom: margin, left: margin, right: margin, background: { r: 0, g: 0, b: 0, alpha: 0 } })
			.png()
			.toFile(join(folder, "ic_launcher_foreground.png"));
	}
	const dir = join(res, "mipmap-anydpi-v26");
	await mkdir(dir, { recursive: true });
	const adaptive = `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@android:color/black" />
    <foreground android:drawable="@mipmap/ic_launcher_foreground" />
</adaptive-icon>
`;
	for (const name of ["ic_launcher", "ic_launcher_round"]) {
		await writeFile(join(dir, `${name}.xml`), adaptive);
	}
}
generate().catch((error) => {
	console.error(error);
	process.exitCode = 1;
});
