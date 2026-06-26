// Test 1: Default import style
console.error("Test 1: namespace import");
try {
	const cc = await import("@uiw/color-convert");
	console.error("  keys:", Object.keys(cc).slice(0, 10));
	console.error("  has hsvaToHex:", "hsvaToHex" in cc);
	console.error("  hsvaToHex:", typeof cc.hsvaToHex);
} catch (e) {
	console.error("  FAIL:", e.constructor.name, e.message.slice(0, 100));
}

console.error("\nTest 2: direct named import");
try {
	const { hsvaToHex } = await import("@uiw/color-convert");
	console.error("  hsvaToHex:", typeof hsvaToHex);
} catch (e) {
	console.error("  FAIL:", e.constructor.name, e.message.slice(0, 100));
}

console.error("\nTest 3: import via @reactive-resume/utils/color");
try {
	const color = await import("@reactive-resume/utils/color");
	console.error("  keys:", Object.keys(color));
	console.error("  rgbaStringToHex:", typeof color.rgbaStringToHex);
} catch (e) {
	console.error("  FAIL:", e.constructor.name, e.message.slice(0, 100));
}
