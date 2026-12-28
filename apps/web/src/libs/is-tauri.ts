const LOCAL_API_ORIGIN = "http://localhost:3001";

const configuredApiOrigin = (import.meta.env.VITE_API_URL ?? "").trim().replace(/\/+$/, "");

export function isTauri(): boolean {
	return typeof window !== "undefined" && "__TAURI_INTERNALS__" in window;
}

export function isAndroid(): boolean {
	return typeof navigator !== "undefined" && /Android/i.test(navigator.userAgent);
}

export function getApiOrigin(): string {
	if (import.meta.env.MODE === "android" || (isTauri() && isAndroid())) {
		if (!configuredApiOrigin)
			throw new Error("VITE_API_URL manquante : configurez le serveur HTTPS dans GitHub Actions.");
		const url = new URL(configuredApiOrigin);
		if (url.protocol !== "https:" || url.origin !== configuredApiOrigin) {
			throw new Error("VITE_API_URL doit être une origine HTTPS, sans chemin.");
		}
		return url.origin;
	}
	if (configuredApiOrigin) return configuredApiOrigin;
	if (!isTauri()) return "";
	return LOCAL_API_ORIGIN;
}

export function apiUrl(path: string): string {
	const origin = getApiOrigin();
	if (!origin) return path;
	if (!path) return origin;
	return `${origin}${path.startsWith("/") ? path : `/${path}`}`;
}
