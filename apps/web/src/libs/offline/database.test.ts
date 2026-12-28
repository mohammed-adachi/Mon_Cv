// @vitest-environment node
import { DatabaseSync } from "node:sqlite";
import { afterAll, describe, expect, it, vi } from "vitest";
import { offlineResume, serialOffline } from "./database";

const { sqlite } = vi.hoisted(() => ({ sqlite: { current: undefined as DatabaseSync | undefined } }));
vi.mock("@tauri-apps/plugin-sql", () => ({
	default: {
		load: async () => ({
			execute: async (sql: string, values: unknown[] = []) => {
				const stmt = sqlite.current?.prepare(sql);
				if (!stmt) throw new Error("SQLite statement initialization failed");
				if (values.length)
					stmt.run(Object.fromEntries(values.map((value, i) => [`$${i + 1}`, value])) as Record<string, string>);
				else stmt.run();
			},
			select: async (sql: string, values: unknown[] = []) => {
				const stmt = sqlite.current?.prepare(sql);
				if (!stmt) throw new Error("SQLite statement initialization failed");
				return values.length
					? stmt.all(Object.fromEntries(values.map((value, i) => [`$${i + 1}`, value])) as Record<string, string>)
					: stmt.all();
			},
		}),
	},
}));
vi.mock("../locale", () => ({ getLocale: () => "fr-FR" }));

describe("SQLite offline resume operations", () => {
	sqlite.current = new DatabaseSync(":memory:");
	afterAll(() => sqlite.current?.close());

	it("creates, edits, lists, duplicates and deletes resumes; respects locks", async () => {
		const id = await serialOffline(() =>
			offlineResume.create({ name: "Mon CV", slug: "mon-cv", tags: ["dev"], withSampleData: false }),
		);
		const original = await offlineResume.getById({ id });
		expect(original.data.metadata.page.locale).toBe("fr-FR");
		expect(original.updatedAt).toBeInstanceOf(Date);
		const updated = await offlineResume.update({ id, name: "CV modifié" });
		expect(updated.name).toBe("CV modifié");
		expect(await offlineResume.tags()).toEqual(["dev"]);
		expect(await offlineResume.list({ tags: ["dev"], sort: "name" })).toHaveLength(1);
		expect(await offlineResume.list({ tags: ["other"], sort: "name" })).toHaveLength(0);
		await expect(offlineResume.duplicate({ id, name: "Conflict", slug: "mon-cv", tags: [] })).rejects.toThrow();
		const copy = await offlineResume.duplicate({ id, name: "Copie", slug: "copie", tags: [] });
		expect((await offlineResume.getById({ id: copy })).data).toEqual(original.data);
		await offlineResume.setLocked({ id, isLocked: true });
		await expect(offlineResume.update({ id, name: "Interdit" })).rejects.toThrow();
		await expect(offlineResume.delete({ id })).rejects.toThrow();
		await offlineResume.setLocked({ id, isLocked: false });
		await offlineResume.delete({ id });
		expect((await offlineResume.list()).map((resume) => resume.id)).toEqual([copy]);
		await offlineResume.delete({ id: copy });
	});

	it("imports an embedded photo and rejects external photo URLs", async () => {
		const id = await offlineResume.create({ name: "Photo", slug: "photo", tags: [], withSampleData: true });
		const { data } = await offlineResume.getById({ id });
		data.picture.url = "https://example.com/photo.jpg";
		await expect(offlineResume.import({ data })).rejects.toThrow();
		data.picture.url = "data:image/png;base64,AA==";
		const imported = await offlineResume.import({ data });
		expect((await offlineResume.getById({ id: imported })).data.picture.url).toBe(data.picture.url);
	});
});
