import { describe, expect, it } from "vitest";

const { publishResumeUpdated, subscribeResumeUpdated } = await import("./events");

const exampleEvent = {
	type: "resume.updated" as const,
	resumeId: "r1",
	userId: "u1",
	updatedAt: "2024-01-01T00:00:00Z",
	mutation: "patch" as const,
};

describe("publishResumeUpdated", () => {
	it("dispatches an event for matching subscribers", async () => {
		const controller = new AbortController();
		const iterator = subscribeResumeUpdated({
			resumeId: "r1",
			userId: "u1",
			signal: controller.signal,
		});

		const firstP = iterator.next();
		await Promise.resolve();
		await Promise.resolve();
		await Promise.resolve();

		await publishResumeUpdated(exampleEvent);

		const first = await firstP;
		expect(first.done).toBe(false);
		expect(first.value).toEqual(exampleEvent);

		controller.abort();
		await iterator.next();
	});

	it("does not deliver to non-matching subscribers", async () => {
		const controller1 = new AbortController();
		const controller2 = new AbortController();

		const iterator1 = subscribeResumeUpdated({
			resumeId: "r1",
			userId: "u1",
			signal: controller1.signal,
		});

		const iterator2 = subscribeResumeUpdated({
			resumeId: "other",
			userId: "u1",
			signal: controller2.signal,
		});

		const firstP1 = iterator1.next();
		const firstP2 = iterator2.next();

		await Promise.resolve();
		await Promise.resolve();
		await Promise.resolve();

		await publishResumeUpdated(exampleEvent);

		const result1 = await firstP1;
		expect(result1.done).toBe(false);
		expect(result1.value).toEqual(exampleEvent);

		// The non-matching subscriber should not receive the event yet.
		// Give it a chance to receive and then check.
		const result2 = await Promise.race([
			firstP2.then(() => "received"),
			new Promise<string>((r) => setTimeout(() => r("timeout"), 50)),
		]);
		expect(result2).toBe("timeout");

		controller1.abort();
		controller2.abort();
		await iterator1.next();
		await iterator2.next();
	});
});

describe("subscribeResumeUpdated", () => {
	it("yields events whose resumeId and userId match the subscription", async () => {
		const controller = new AbortController();
		const iterator = subscribeResumeUpdated({
			resumeId: "r1",
			userId: "u1",
			signal: controller.signal,
		});

		const firstP = iterator.next();
		await Promise.resolve();
		await Promise.resolve();
		await Promise.resolve();

		await publishResumeUpdated(exampleEvent);

		const first = await firstP;
		expect(first.done).toBe(false);
		expect(first.value).toEqual(exampleEvent);

		controller.abort();
		const last = await iterator.next();
		expect(last.done).toBe(true);
	});

	it("ignores events for other resumes / users", async () => {
		const controller = new AbortController();
		const iterator = subscribeResumeUpdated({
			resumeId: "r1",
			userId: "u1",
			signal: controller.signal,
		});

		const resultP = iterator.next();
		await Promise.resolve();
		await Promise.resolve();
		await Promise.resolve();

		await publishResumeUpdated({ ...exampleEvent, resumeId: "other" });
		await publishResumeUpdated({ ...exampleEvent, userId: "other" });
		await publishResumeUpdated(exampleEvent);

		const result = await resultP;
		expect(result.value?.resumeId).toBe("r1");

		controller.abort();
		await iterator.next();
	});

	it("terminates immediately if signal is already aborted", async () => {
		const controller = new AbortController();
		controller.abort();

		const iterator = subscribeResumeUpdated({
			resumeId: "r1",
			userId: "u1",
			signal: controller.signal,
		});

		const result = await iterator.next();
		expect(result.done).toBe(true);
	});
});
