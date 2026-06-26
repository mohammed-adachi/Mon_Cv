import type { StoredResumeAnalysis } from "@reactive-resume/schema/resume/analysis";
import type { ResumeData } from "@reactive-resume/schema/resume/data";
import { asc, desc } from "drizzle-orm";
import * as s from "drizzle-orm/sqlite-core";
import { defaultResumeData } from "@reactive-resume/schema/resume/default";
import { generateId } from "@reactive-resume/utils/string";
import { user } from "./auth";

export const resume = s.sqliteTable(
	"resume",
	{
		id: s
			.text("id")
			.notNull()
			.primaryKey()
			.$defaultFn(() => generateId()),
		name: s.text("name").notNull(),
		slug: s.text("slug").notNull(),
		tags: s
			.text("tags", { mode: "json" })
			.notNull()
			.$type<string[]>()
			.$defaultFn(() => []),
		isPublic: s.integer("is_public", { mode: "boolean" }).notNull().default(false),
		isLocked: s.integer("is_locked", { mode: "boolean" }).notNull().default(false),
		password: s.text("password"),
		data: s
			.text("data", { mode: "json" })
			.notNull()
			.$type<ResumeData>()
			.$defaultFn(() => defaultResumeData),
		userId: s
			.text("user_id")
			.notNull()
			.references(() => user.id, { onDelete: "cascade" }),
		createdAt: s
			.integer("created_at", { mode: "timestamp_ms" })
			.notNull()
			.$defaultFn(() => new Date()),
		updatedAt: s
			.integer("updated_at", { mode: "timestamp_ms" })
			.notNull()
			.$defaultFn(() => new Date())
			.$onUpdate(() => new Date()),
	},
	(t) => [
		s.unique("resume_slug_user_unique").on(t.slug, t.userId),
		s.index("resume_user_id_idx").on(t.userId),
		s.index("resume_created_at_idx").on(asc(t.createdAt)),
		s.index("resume_user_updated_idx").on(t.userId, desc(t.updatedAt)),
		s.index("resume_public_slug_user_idx").on(t.isPublic, t.slug, t.userId),
	],
);

export const resumeStatistics = s.sqliteTable("resume_statistics", {
	id: s
		.text("id")
		.notNull()
		.primaryKey()
		.$defaultFn(() => generateId()),
	views: s.integer("views").notNull().default(0),
	downloads: s.integer("downloads").notNull().default(0),
	lastViewedAt: s.integer("last_viewed_at", { mode: "timestamp_ms" }),
	lastDownloadedAt: s.integer("last_downloaded_at", { mode: "timestamp_ms" }),
	resumeId: s
		.text("resume_id")
		.unique()
		.notNull()
		.references(() => resume.id, { onDelete: "cascade" }),
	createdAt: s
		.integer("created_at", { mode: "timestamp_ms" })
		.notNull()
		.$defaultFn(() => new Date()),
	updatedAt: s
		.integer("updated_at", { mode: "timestamp_ms" })
		.notNull()
		.$defaultFn(() => new Date())
		.$onUpdate(() => new Date()),
});

export const resumeAnalysis = s.sqliteTable(
	"resume_analysis",
	{
		id: s
			.text("id")
			.notNull()
			.primaryKey()
			.$defaultFn(() => generateId()),
		analysis: s.text("analysis", { mode: "json" }).notNull().$type<StoredResumeAnalysis>(),
		resumeId: s
			.text("resume_id")
			.unique()
			.notNull()
			.references(() => resume.id, { onDelete: "cascade" }),
		createdAt: s
			.integer("created_at", { mode: "timestamp_ms" })
			.notNull()
			.$defaultFn(() => new Date()),
		updatedAt: s
			.integer("updated_at", { mode: "timestamp_ms" })
			.notNull()
			.$defaultFn(() => new Date())
			.$onUpdate(() => new Date()),
	},
	(t) => [s.index("resume_analysis_resume_id_idx").on(t.resumeId)],
);
