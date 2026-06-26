export type ResumeUpdatedEvent = {
	type: "resume.updated";
	resumeId: string;
	userId: string;
	updatedAt: string;
	mutation: "sync" | "create" | "update" | "patch" | "lock" | "password" | "delete";
};

type SubscribeResumeUpdatedInput = {
	resumeId: string;
	userId: string;
	signal?: AbortSignal;
};

const listeners = new Map<string, Set<(event: ResumeUpdatedEvent) => void>>();

function getKey(resumeId: string, userId: string) {
	return `${userId}:${resumeId}`;
}

export async function publishResumeUpdated(event: ResumeUpdatedEvent) {
	const key = getKey(event.resumeId, event.userId);
	const group = listeners.get(key);
	if (group) {
		for (const listener of group) {
			listener(event);
		}
	}
}

export async function* subscribeResumeUpdated({ resumeId, userId, signal }: SubscribeResumeUpdatedInput) {
	const key = getKey(resumeId, userId);
	const queue: ResumeUpdatedEvent[] = [];
	let done = signal?.aborted ?? false;
	let wake: (() => void) | undefined;

	const resolveWake = () => {
		wake?.();
		wake = undefined;
	};

	const onAbort = () => {
		done = true;
		resolveWake();
	};

	const onEvent = (event: ResumeUpdatedEvent) => {
		queue.push(event);
		resolveWake();
	};

	signal?.addEventListener("abort", onAbort, { once: true });

	if (!listeners.has(key)) {
		listeners.set(key, new Set());
	}
	listeners.get(key)?.add(onEvent);

	try {
		const waitForNextEvent = async (): Promise<ResumeUpdatedEvent | null> => {
			if (done) return null;

			const event = queue.shift();
			if (event) return event;

			await new Promise<void>((resolve) => {
				wake = resolve;
			});

			return waitForNextEvent();
		};

		async function* streamEvents(): AsyncGenerator<ResumeUpdatedEvent> {
			const event = await waitForNextEvent();
			if (!event) return;

			yield event;
			yield* streamEvents();
		}

		yield* streamEvents();
	} finally {
		signal?.removeEventListener("abort", onAbort);
		const group = listeners.get(key);
		if (group) {
			group.delete(onEvent);
			if (group.size === 0) {
				listeners.delete(key);
			}
		}
	}
}
