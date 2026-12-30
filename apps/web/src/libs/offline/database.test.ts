// @vitest-environment node

import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { afterAll, describe, expect, it, vi } from "vitest";
import { careerData } from "./career-data";
import { careers } from "./careers";
import { offlineResume, saveCareerCopy, serialOffline } from "./database";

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

	it("creates independent, editable copies for every career with the bundled portrait", async () => {
		const portrait =
			"data:image/jpeg;base64," +
			readFileSync(new URL("../../../public/photos/sample-picture.jpg", import.meta.url)).toString("base64");
		expect(careers).toHaveLength(25);
		expect(new Set(careers.map((c) => c.domain)).size).toBe(21);
		expect(new Set(careers.map((c) => c.template)).size).toBe(15);
		expect(new Set(careers.map((c) => c.id)).size).toBe(careers.length);
		for (const c of careers) {
			const id = await saveCareerCopy(c.job, careerData(c, portrait));
			const { data } = await offlineResume.getById({ id });
			expect(data.picture.url).toBe(portrait);
			expect(data.metadata.template).toBe(c.template);
			expect(data.sections.experience.items[0]?.position).toBe(c.job);
			expect(data.sections.skills.items).toHaveLength(4);
			expect(data.summary.content).toContain(c.profile);
			expect(data.sections.experience.items).toHaveLength(2);
			expect(data.sections.experience.items[1]?.company).toBe(c.previousCompany);
			expect(data.sections.education.items.some((item) => item.description.includes(c.thesis))).toBe(true);
			expect(data.sections.skills.items.every((skill) => skill.keywords.length > 0)).toBe(true);
			expect(data.sections.certifications.items[0]?.title).toBe(c.certificate);
			expect(data.sections.volunteer.items[0]?.description).toContain(c.service);
			expect(data.sections.references.items[0]?.position).toBe(c.previousCompany);
			expect(data.sections.projects.items[0]?.name).toBe(c.project);
			expect(data.metadata.layout.pages).toHaveLength(1);
			const page = data.metadata.layout.pages[0];
			const sections = [...(page?.main ?? []), ...(page?.sidebar ?? [])];
			expect(sections.sort()).toEqual(
				["summary", ...Object.keys(data.sections), ...data.customSections.map((section) => section.id)].sort(),
			);
			if (c.topic === "Publications") {
				expect(data.sections.publications.items[0]?.title).toBe(c.detail);
			} else {
				expect(data.customSections[0]?.title).toBe(c.topic);
				expect(data.customSections[0]?.items[0]).toMatchObject({ content: `<p>${c.detail}</p>` });
			}
			data.basics.name = "Test";
			data.basics.email = "test@example.org";
			await offlineResume.update({ id, data });
			expect((await offlineResume.getById({ id })).data.basics.name).toBe("Test");
			const copy = await saveCareerCopy(c.job, careerData(c, portrait));
			expect((await offlineResume.getById({ id: copy })).data.basics.name).toBe("Hamza Smouni");
			await offlineResume.delete({ id });
			await offlineResume.delete({ id: copy });
		}
	}, 30_000);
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
