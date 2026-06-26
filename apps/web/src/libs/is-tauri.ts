const TAURI_API_ORIGIN = "http://localhost:3001";

export function isTauri(): boolean {
	return typeof window !== "undefined" && "__TAURI_INTERNALS__" in window;
}

export function apiUrl(path: string): string {
	if (!isTauri()) return path;
	return `${TAURI_API_ORIGIN}${path}`;
}
