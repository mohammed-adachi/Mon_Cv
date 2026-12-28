const LOCAL_API_ORIGIN = "http://localhost:3001";

const configuredApiOrigin = (import.meta.env.VITE_API_URL ?? "").trim().replace(/\/+$/, "");

export function isTauri(): boolean {
	return typeof window !== "undefined" && "__TAURI_INTERNALS__" in window;
}

export function isAndroid(): boolean {
	return typeof navigator !== "undefined" && /Android/i.test(navigator.userAgent);
}

export function isOfflineMode(): boolean {
	return import.meta.env.MODE === "android" || (isTauri() && isAndroid());
}

export function getApiOrigin(): string {
	if (isOfflineMode()) return "";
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
