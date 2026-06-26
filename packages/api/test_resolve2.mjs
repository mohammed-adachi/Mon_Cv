const pdfDir = "/home/adachi/Documents/reactive-resume/packages/pdf";

const files = ["src/renderer.ts", "src/hooks/use-register-fonts.ts", "src/templates/index.ts"];

for (const f of files) {
	const fullPath = `${pdfDir}/${f}`;
	console.error("Trying:", f);
	try {
		const t0 = Date.now();
		const _m = await import(fullPath);
		console.error("  OK in", Date.now() - t0, "ms");
	} catch (e) {
		console.error("  ERROR:", e.constructor.name, e.message?.slice(0, 150));
	}
}
