// Run before the Android web and Tauri builds. VITE_API_URL is public build config.
import fs from "node:fs";

const value = (process.env.VITE_API_URL || "").trim().replace(/\/+$/, "");
if (!value) {
	if (process.env.ANDROID_DIAGNOSTIC_ONLY !== "true") {
		throw new Error("Configure the repository variable VITE_API_URL (HTTPS API origin).");
	}
	console.warn("Diagnostic-only APK: API is not configured.");
	process.exit(0);
}
const url = new URL(value);
if (
	url.protocol !== "https:" ||
	url.origin !== value ||
	/^(localhost|127\.|\[::1\]|ton-api-https$)/i.test(url.hostname)
) {
	throw new Error("VITE_API_URL must be a reachable HTTPS origin, not localhost or a placeholder.");
}
const file = "src-tauri/tauri.android.conf.json";
const config = JSON.parse(fs.readFileSync(file, "utf8"));
config.app.security.csp = config.app.security.csp
	.split(";")
	.map((part) => {
		const directive = part.trim();
		return /^(connect-src|img-src|form-action)\s/.test(directive) ? `${directive} ${url.origin}` : directive;
	})
	.join("; ");
fs.writeFileSync(file, `${JSON.stringify(config, null, "\t")}\n`);
console.log(`Configured Android API CSP for ${url.origin}`);
