export async function withStartupTimeout<T>(
	operation: (signal: AbortSignal) => Promise<T>,
	label: string,
	timeoutMs = 8000,
): Promise<T> {
	const controller = new AbortController();
	let timer: ReturnType<typeof setTimeout> | undefined;
	try {
		return await Promise.race([
			new Promise<never>((_, reject) => {
				timer = setTimeout(() => {
					reject(new Error(`${label} : délai dépassé (${timeoutMs / 1000}s)`));
					controller.abort();
				}, timeoutMs);
			}),
			operation(controller.signal),
		]);
	} finally {
		clearTimeout(timer);
	}
}
