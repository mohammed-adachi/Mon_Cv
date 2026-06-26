// Simulate exactly what @reactive-resume/utils/color does:
// import type { ColorResult } from "@uiw/color-convert";
// import { hsvaToHex, rgbaStringToHsva } from "@uiw/color-convert";

console.error("Step 1: import hsvaToHex, rgbaStringToHsva");
try {
	const { hsvaToHex, rgbaStringToHsva } = await import("@uiw/color-convert");
	const result = hsvaToHex(rgbaStringToHsva("rgba(255, 0, 0, 1)"));
	console.error("Step 1 OK:", result);
} catch (e) {
	console.error("Step 1 FAIL:", e.constructor.name);
	console.error("  message:", e.message?.slice(0, 150));
}

console.error("\nStep 2: import the actual color module");
try {
	const color = await import("@reactive-resume/utils/color");
	console.error("Step 2 OK, rgbaStringToHex:", typeof color.rgbaStringToHex);
} catch (e) {
	console.error("Step 2 FAIL:", e.constructor.name);
	console.error("  message:", e.message?.slice(0, 150));
}
