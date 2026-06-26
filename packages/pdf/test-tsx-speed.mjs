const start = Date.now();
try {
	const mod = await import("phosphor-icons-react-pdf/dynamic");
	console.log("OK after", `${((Date.now() - start) / 1000).toFixed(1)}s`, Object.keys(mod));
} catch (e) {
	console.error("ERR after", `${((Date.now() - start) / 1000).toFixed(1)}s`, e.message);
}
