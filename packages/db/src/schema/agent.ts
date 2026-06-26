import type { ResumeData } from "@reactive-resume/schema/resume/data";
import { asc, desc } from "drizzle-orm";
import * as s from "drizzle-orm/sqlite-core";
import { generateId } from "@reactive-resume/utils/string";
import { user } from "./auth";
import { resume } from "./resume";

export type AgentUiMessage = Record<string, unknown>;
type StoredJsonPatchOperation =
	| { op: "add"; path: string; value: unknown }
	| { op: "remove"; path: string }
	| { op: "replace"; path: string; value: unknown }
	| { op: "move"; path: string; from: string }
	| { op: "copy"; path: string; from: string }
	| { op: "test"; path: string; value: unknown };

export const aiProvider = s.sqliteTable(
	"ai_providers",
	{
		id: s
			.text("id")
			.notNull()
			.primaryKey()
			.$defaultFn(() => generateId()),
		userId: s
			.text("user_id")
			.notNull()
			.references(() => user.id, { onDelete: "cascade" }),
		label: s.text("label").notNull(),
		provider: s.text("provider").notNull(),
		model: s.text("model").notNull(),
		baseUrl: s.text("base_url"),
		encryptedApiKey: s.text("encrypted_api_key").notNull(),
		apiKeySalt: s.text("api_key_salt").notNull(),
		apiKeyHash: s.text("api_key_hash").notNull(),
		apiKeyPreview: s.text("api_key_preview").notNull(),
		testStatus: s.text("test_status").notNull().default("untested"),
		testError: s.text("test_error"),
		lastTestedAt: s.integer("last_tested_at", { mode: "timestamp_ms" }),
		lastUsedAt: s.integer("last_used_at", { mode: "timestamp_ms" }),
		enabled: s.integer("enabled", { mode: "boolean" }).notNull().default(false),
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
		s.index("ai_provider_user_enabled_idx").on(t.userId, t.enabled),
		s.index("ai_provider_user_last_used_idx").on(t.userId, desc(t.lastUsedAt)),
		s.index("ai_provider_user_created_idx").on(t.userId, asc(t.createdAt)),
	],
);

export const agentThread = s.sqliteTable(
	"agent_threads",
	{
		id: s
			.text("id")
			.notNull()
			.primaryKey()
			.$defaultFn(() => generateId()),
		userId: s
			.text("user_id")
			.notNull()
			.references(() => user.id, { onDelete: "cascade" }),
		aiProviderId: s.text("ai_provider_id").references(() => aiProvider.id, { onDelete: "set null" }),
		sourceResumeId: s.text("source_resume_id").references(() => resume.id, { onDelete: "set null" }),
		workingResumeId: s.text("working_resume_id").references(() => resume.id, { onDelete: "set null" }),
		title: s.text("title").notNull(),
		status: s.text("status").notNull().default("active"),
		activeRunId: s.text("active_run_id"),
		activeStreamId: s.text("active_stream_id"),
		activeRunStartedAt: s.integer("active_run_started_at", { mode: "timestamp_ms" }),
		lastMessageAt: s
			.integer("last_message_at", { mode: "timestamp_ms" })
			.notNull()
			.$defaultFn(() => new Date()),
		archivedAt: s.integer("archived_at", { mode: "timestamp_ms" }),
		deletedAt: s.integer("deleted_at", { mode: "timestamp_ms" }),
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
		s.index("agent_thread_user_status_last_msg_idx").on(t.userId, t.status, desc(t.lastMessageAt)),
		s.index("agent_thread_working_resume_idx").on(t.workingResumeId),
		s.index("agent_thread_ai_provider_idx").on(t.aiProviderId),
	],
);

export const agentMessage = s.sqliteTable(
	"agent_messages",
	{
		id: s
			.text("id")
			.notNull()
			.primaryKey()
			.$defaultFn(() => generateId()),
		userId: s
			.text("user_id")
			.notNull()
			.references(() => user.id, { onDelete: "cascade" }),
		threadId: s
			.text("thread_id")
			.notNull()
			.references(() => agentThread.id, { onDelete: "cascade" }),
		role: s.text("role").notNull(),
		status: s.text("status").notNull().default("completed"),
		sequence: s.integer("sequence").notNull(),
		uiMessage: s.text("ui_message", { mode: "json" }).notNull().$type<AgentUiMessage>(),
		error: s.text("error"),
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
		s.uniqueIndex("agent_message_thread_seq_unique").on(t.threadId, t.sequence),
		s.index("agent_message_user_created_idx").on(t.userId, desc(t.createdAt)),
	],
);

export const agentAttachment = s.sqliteTable(
	"agent_attachments",
	{
		id: s
			.text("id")
			.notNull()
			.primaryKey()
			.$defaultFn(() => generateId()),
		userId: s
			.text("user_id")
			.notNull()
			.references(() => user.id, { onDelete: "cascade" }),
		threadId: s
			.text("thread_id")
			.notNull()
			.references(() => agentThread.id, { onDelete: "cascade" }),
		messageId: s.text("message_id").references(() => agentMessage.id, { onDelete: "set null" }),
		storageKey: s.text("storage_key").notNull(),
		filename: s.text("filename").notNull(),
		mediaType: s.text("media_type").notNull(),
		size: s.integer("size").notNull(),
		createdAt: s
			.integer("created_at", { mode: "timestamp_ms" })
			.notNull()
			.$defaultFn(() => new Date()),
	},
	(t) => [
		s.index("agent_attachment_thread_idx").on(t.threadId),
		s.index("agent_attachment_message_idx").on(t.messageId),
		s.index("agent_attachment_user_idx").on(t.userId),
	],
);

export const agentAction = s.sqliteTable(
	"agent_actions",
	{
		id: s
			.text("id")
			.notNull()
			.primaryKey()
			.$defaultFn(() => generateId()),
		userId: s
			.text("user_id")
			.notNull()
			.references(() => user.id, { onDelete: "cascade" }),
		threadId: s
			.text("thread_id")
			.notNull()
			.references(() => agentThread.id, { onDelete: "cascade" }),
		messageId: s.text("message_id").references(() => agentMessage.id, { onDelete: "set null" }),
		resumeId: s.text("resume_id").references(() => resume.id, { onDelete: "set null" }),
		kind: s.text("kind").notNull(),
		status: s.text("status").notNull().default("applied"),
		title: s.text("title").notNull(),
		summary: s.text("summary"),
		operations: s.text("operations", { mode: "json" }).notNull().$type<StoredJsonPatchOperation[]>(),
		snapshotData: s.text("snapshot_data", { mode: "json" }).$type<ResumeData | null>(),
		baseUpdatedAt: s.integer("base_updated_at", { mode: "timestamp_ms" }).notNull(),
		appliedUpdatedAt: s.integer("applied_updated_at", { mode: "timestamp_ms" }).notNull(),
		revertedAt: s.integer("reverted_at", { mode: "timestamp_ms" }),
		revertMessage: s.text("revert_message"),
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
		s.index("agent_action_thread_created_idx").on(t.threadId, desc(t.createdAt)),
		s.index("agent_action_resume_idx").on(t.resumeId),
		s.index("agent_action_message_idx").on(t.messageId),
	],
);
