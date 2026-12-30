import type { InferRouterInputs, InferRouterOutputs } from "@orpc/server";
import type router from "@reactive-resume/api/routers";
import type { ResumeData } from "@reactive-resume/schema/resume/data";
import { ORPCError } from "@orpc/client";
import Database from "@tauri-apps/plugin-sql";
import { resumeDataSchema } from "@reactive-resume/schema/resume/data";
import { defaultResumeData } from "@reactive-resume/schema/resume/default";
import { sampleResumeData } from "@reactive-resume/schema/resume/sample";
import { generateId, generateRandomName, slugify } from "@reactive-resume/utils/string";
import { getLocale } from "../locale";

type Inputs = InferRouterInputs<typeof router>["resume"];
type Outputs = InferRouterOutputs<typeof router>["resume"];
type Resume = Outputs["getById"] & { createdAt: Date };
type Row = { payload: string };

let database: Promise<Database> | undefined;
export function openOfflineDatabase() {
	if (!database) {
		database = (async () => {
			const db = await Database.load("sqlite:moncv-offline.db");
			await db.execute(
				"CREATE TABLE IF NOT EXISTS resumes (id TEXT PRIMARY KEY, slug TEXT NOT NULL UNIQUE, payload TEXT NOT NULL)",
			);
			return db;
		})().catch((error) => {
			database = undefined;
			throw error;
		});
	}
	return database;
}

// A single app window serializes reads/writes; each mutation is committed before resolving.
let queue: Promise<unknown> = Promise.resolve();
export function serialOffline<T>(operation: () => Promise<T>): Promise<T> {
	const result = queue.then(operation);
	queue = result.catch(() => undefined);
	return result;
}

function decode(row: Row): Resume {
	const data = JSON.parse(row.payload) as Resume;
	return { ...data, createdAt: new Date(data.createdAt), updatedAt: new Date(data.updatedAt) };
}
async function all(): Promise<Resume[]> {
	const db = await openOfflineDatabase();
	return (await db.select<Row[]>("SELECT payload FROM resumes")).map(decode);
}
async function find(id: string): Promise<Resume> {
	const db = await openOfflineDatabase();
	const [row] = await db.select<Row[]>("SELECT payload FROM resumes WHERE id = $1", [id]);
	if (!row) throw new ORPCError("NOT_FOUND");
	return decode(row);
}
function unlocked(resume: Resume) {
	if (resume.isLocked) throw new ORPCError("RESUME_LOCKED");
}
function validateData(data: ResumeData) {
	const parsed = resumeDataSchema.parse(data);
	// External pictures cannot work offline; ask the user to re-import the actual image.
	if (parsed.picture.url && !/^data:image\/(png|jpeg|webp);base64,/i.test(parsed.picture.url)) {
		throw new ORPCError("BAD_REQUEST", {
			message: "Photo distante : retirez cette URL du JSON ou importez une image locale.",
		});
	}
	return parsed;
}
async function persist(resume: Resume, insert = false) {
	const db = await openOfflineDatabase();
	const [conflict] = await db.select<{ id: string }[]>("SELECT id FROM resumes WHERE slug = $1 AND id != $2", [
		resume.slug,
		resume.id,
	]);
	if (conflict) throw new ORPCError("RESUME_SLUG_ALREADY_EXISTS");
	const values = [resume.id, resume.slug, JSON.stringify(resume)];
	if (insert) await db.execute("INSERT INTO resumes (id, slug, payload) VALUES ($1, $2, $3)", values);
	else await db.execute("UPDATE resumes SET slug = $2, payload = $3 WHERE id = $1", values);
	return resume;
}
async function create(input: { name: string; slug: string; tags: string[]; data: ResumeData }) {
	const now = new Date();
	const data = validateData(input.data);
	const resume = await persist(
		{
			id: generateId(),
			name: input.name.trim(),
			slug: input.slug.trim(),
			tags: [...input.tags],
			data,
			isPublic: false,
			isLocked: false,
			hasPassword: false,
			createdAt: now,
			updatedAt: now,
		},
		true,
	);
	return resume.id;
}

export function saveCareerCopy(name: string, data: ResumeData) {
	return serialOffline(() => create({ name, slug: `${slugify(name)}-${generateId()}`, tags: [], data }));
}

export const offlineResume = {
	async list(input?: Inputs["list"]): Promise<Outputs["list"]> {
		const rows = await all();
		return rows
			.filter((row) => (input?.tags ?? []).every((tag) => row.tags.includes(tag)))
			.sort((a, b) =>
				input?.sort === "name"
					? a.name.localeCompare(b.name)
					: input?.sort === "createdAt"
						? a.createdAt.getTime() - b.createdAt.getTime()
						: b.updatedAt.getTime() - a.updatedAt.getTime(),
			)
			.map(({ data: _data, hasPassword: _hasPassword, ...metadata }) => metadata);
	},
	getById: (input: Inputs["getById"]) => find(input.id),
	async create(input: Inputs["create"]) {
		const data = structuredClone(input.withSampleData ? sampleResumeData : defaultResumeData);
		data.metadata.page.locale = getLocale();
		// The example may refer to bundled or remote portraits; start without a photo.
		data.picture.url = "";
		return create({ ...input, data });
	},
	async import(input: Inputs["import"]) {
		const name = generateRandomName();
		return create({ name, slug: `${slugify(name)}-${generateId().slice(0, 8)}`, tags: [], data: input.data });
	},
	async update(input: Inputs["update"]) {
		const resume = await find(input.id);
		unlocked(resume);
		if (input.isPublic) throw new ORPCError("PRECONDITION_FAILED", { message: "Publication indisponible hors ligne." });
		const next: Resume = { ...resume, updatedAt: new Date(Math.max(Date.now(), resume.updatedAt.getTime() + 1)) };
		if (input.name !== undefined) next.name = input.name.trim();
		if (input.slug !== undefined) next.slug = input.slug.trim();
		if (input.tags !== undefined) next.tags = [...input.tags];
		if (input.data !== undefined) next.data = validateData(input.data);
		return persist(next);
	},
	async duplicate(input: Inputs["duplicate"]) {
		const original = await find(input.id);
		return create({ name: input.name, slug: input.slug, tags: input.tags, data: original.data });
	},
	async setLocked(input: Inputs["setLocked"]) {
		const resume = await find(input.id);
		await persist({ ...resume, isLocked: input.isLocked, updatedAt: new Date() });
	},
	async delete(input: Inputs["delete"]) {
		unlocked(await find(input.id));
		const db = await openOfflineDatabase();
		await db.execute("DELETE FROM resumes WHERE id = $1", [input.id]);
	},
	async tags() {
		return [...new Set((await all()).flatMap((row) => row.tags))].sort((a, b) => a.localeCompare(b));
	},
};
