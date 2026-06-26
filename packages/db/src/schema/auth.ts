import type { SQL } from "drizzle-orm";
import type { AnySQLiteColumn } from "drizzle-orm/sqlite-core";
import { asc, sql } from "drizzle-orm";
import * as s from "drizzle-orm/sqlite-core";
import { generateId } from "@reactive-resume/utils/string";

function lower<T extends AnySQLiteColumn>(column: T): SQL<T> {
	return sql`lower(${column})`;
}

export const user = s.sqliteTable(
	"user",
	{
		id: s
			.text("id")
			.notNull()
			.primaryKey()
			.$defaultFn(() => generateId()),
		image: s.text("image"),
		name: s.text("name").notNull(),
		email: s.text("email").notNull().unique(),
		emailVerified: s.integer("email_verified", { mode: "boolean" }).notNull().default(false),
		username: s.text("username").notNull().unique(),
		displayUsername: s.text("display_username").notNull().unique(),
		twoFactorEnabled: s.integer("two_factor_enabled", { mode: "boolean" }).notNull().default(false),
		lastActiveAt: s.integer("last_active_at", { mode: "timestamp_ms" }),
		role: s.text("role").default("user"),
		banned: s.integer("banned", { mode: "boolean" }).default(false),
		banReason: s.text("ban_reason"),
		banExpires: s.integer("ban_expires", { mode: "timestamp_ms" }),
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
		s.index("user_created_at_idx").on(asc(t.createdAt)),
		s.uniqueIndex("user_email_lower_unique_idx").on(lower(t.email)),
	],
);

export const session = s.sqliteTable(
	"session",
	{
		id: s
			.text("id")
			.notNull()
			.primaryKey()
			.$defaultFn(() => generateId()),
		token: s.text("token").notNull().unique(),
		ipAddress: s.text("ip_address"),
		userAgent: s.text("user_agent"),
		impersonatedBy: s.text("impersonated_by"),
		userId: s
			.text("user_id")
			.notNull()
			.references(() => user.id, { onDelete: "cascade" }),
		expiresAt: s.integer("expires_at", { mode: "timestamp_ms" }).notNull(),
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
	(t) => [s.index("session_token_user_idx").on(t.token, t.userId), s.index("session_expires_at_idx").on(t.expiresAt)],
);

export const account = s.sqliteTable(
	"account",
	{
		id: s
			.text("id")
			.notNull()
			.primaryKey()
			.$defaultFn(() => generateId()),
		accountId: s.text("account_id").notNull(),
		providerId: s.text("provider_id").notNull().default("credential"),
		userId: s
			.text("user_id")
			.notNull()
			.references(() => user.id, { onDelete: "cascade" }),
		scope: s.text("scope"),
		idToken: s.text("id_token"),
		password: s.text("password"),
		accessToken: s.text("access_token"),
		refreshToken: s.text("refresh_token"),
		accessTokenExpiresAt: s.integer("access_token_expires_at", { mode: "timestamp_ms" }),
		refreshTokenExpiresAt: s.integer("refresh_token_expires_at", { mode: "timestamp_ms" }),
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
	(t) => [s.index("account_user_id_idx").on(t.userId)],
);

export const verification = s.sqliteTable(
	"verification",
	{
		id: s
			.text("id")
			.notNull()
			.primaryKey()
			.$defaultFn(() => generateId()),
		identifier: s.text("identifier").notNull().unique(),
		value: s.text("value").notNull(),
		expiresAt: s.integer("expires_at", { mode: "timestamp_ms" }).notNull(),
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
	(t) => [s.index("verification_identifier_idx").on(t.identifier)],
);

export const twoFactor = s.sqliteTable(
	"two_factor",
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
		secret: s.text("secret").notNull(),
		backupCodes: s.text("backup_codes").notNull(),
		verified: s.integer("verified", { mode: "boolean" }).notNull().default(true),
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
	(t) => [s.index("two_factor_user_id_idx").on(t.userId), s.index("two_factor_secret_idx").on(t.secret)],
);

export const passkey = s.sqliteTable(
	"passkey",
	{
		id: s
			.text("id")
			.notNull()
			.primaryKey()
			.$defaultFn(() => generateId()),
		name: s.text("name"),
		aaguid: s.text("aaguid"),
		publicKey: s.text("public_key").notNull(),
		credentialID: s.text("credential_id").notNull(),
		counter: s.integer("counter").notNull(),
		deviceType: s.text("device_type").notNull(),
		backedUp: s.integer("backed_up", { mode: "boolean" }).notNull().default(false),
		transports: s.text("transports").notNull(),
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
	(t) => [s.index("passkey_user_id_idx").on(t.userId)],
);

export const apikey = s.sqliteTable(
	"apikey",
	{
		id: s
			.text("id")
			.notNull()
			.primaryKey()
			.$defaultFn(() => generateId()),
		name: s.text("name"),
		start: s.text("start"),
		prefix: s.text("prefix"),
		key: s.text("key").notNull(),
		configId: s.text("config_id").notNull().default("default"),
		referenceId: s
			.text("reference_id")
			.notNull()
			.references(() => user.id, { onDelete: "cascade" }),
		refillInterval: s.integer("refill_interval"),
		refillAmount: s.integer("refill_amount"),
		lastRefillAt: s.integer("last_refill_at", { mode: "timestamp_ms" }),
		enabled: s.integer("enabled", { mode: "boolean" }).notNull().default(true),
		rateLimitEnabled: s.integer("rate_limit_enabled", { mode: "boolean" }).notNull().default(false),
		rateLimitTimeWindow: s.integer("rate_limit_time_window").default(86400000),
		rateLimitMax: s.integer("rate_limit_max").default(10),
		requestCount: s.integer("request_count").notNull().default(0),
		remaining: s.integer("remaining"),
		lastRequest: s.integer("last_request", { mode: "timestamp_ms" }),
		expiresAt: s.integer("expires_at", { mode: "timestamp_ms" }),
		createdAt: s
			.integer("created_at", { mode: "timestamp_ms" })
			.notNull()
			.$defaultFn(() => new Date()),
		updatedAt: s
			.integer("updated_at", { mode: "timestamp_ms" })
			.notNull()
			.$defaultFn(() => new Date())
			.$onUpdate(() => new Date()),
		permissions: s.text("permissions"),
		metadata: s.text("metadata", { mode: "json" }),
	},
	(t) => [
		s.index("apikey_reference_id_idx").on(t.referenceId),
		s.index("apikey_key_idx").on(t.key),
		s.index("apikey_config_id_idx").on(t.configId),
		s.index("apikey_enabled_ref_idx").on(t.enabled, t.referenceId),
	],
);

export const jwks = s.sqliteTable("jwks", {
	id: s
		.text("id")
		.notNull()
		.primaryKey()
		.$defaultFn(() => generateId()),
	publicKey: s.text("public_key").notNull(),
	privateKey: s.text("private_key").notNull(),
	createdAt: s
		.integer("created_at", { mode: "timestamp_ms" })
		.notNull()
		.$defaultFn(() => new Date()),
	expiresAt: s.integer("expires_at", { mode: "timestamp_ms" }),
});

export const oauthClient = s.sqliteTable(
	"oauth_client",
	{
		id: s
			.text("id")
			.notNull()
			.primaryKey()
			.$defaultFn(() => generateId()),
		clientId: s.text("client_id").notNull().unique(),
		clientSecret: s.text("client_secret"),
		disabled: s.integer("disabled", { mode: "boolean" }).default(false),
		skipConsent: s.integer("skip_consent", { mode: "boolean" }),
		enableEndSession: s.integer("enable_end_session", { mode: "boolean" }),
		subjectType: s.text("subject_type"),
		scopes: s.text("scopes", { mode: "json" }).$type<string[]>(),
		userId: s.text("user_id").references(() => user.id, { onDelete: "cascade" }),
		createdAt: s.integer("created_at", { mode: "timestamp_ms" }).$defaultFn(() => new Date()),
		updatedAt: s
			.integer("updated_at", { mode: "timestamp_ms" })
			.$defaultFn(() => new Date())
			.$onUpdate(() => new Date()),
		name: s.text("name"),
		uri: s.text("uri"),
		icon: s.text("icon"),
		contacts: s.text("contacts", { mode: "json" }).$type<string[]>(),
		tos: s.text("tos"),
		policy: s.text("policy"),
		softwareId: s.text("software_id"),
		softwareVersion: s.text("software_version"),
		softwareStatement: s.text("software_statement"),
		redirectUris: s.text("redirect_uris", { mode: "json" }).notNull().$type<string[]>(),
		postLogoutRedirectUris: s.text("post_logout_redirect_uris", { mode: "json" }).$type<string[]>(),
		tokenEndpointAuthMethod: s.text("token_endpoint_auth_method"),
		grantTypes: s.text("grant_types", { mode: "json" }).$type<string[]>(),
		responseTypes: s.text("response_types", { mode: "json" }).$type<string[]>(),
		public: s.integer("public", { mode: "boolean" }),
		type: s.text("type"),
		requirePKCE: s.integer("require_pkce", { mode: "boolean" }),
		referenceId: s.text("reference_id"),
		metadata: s.text("metadata", { mode: "json" }),
	},
	(t) => [s.index("oauth_client_client_id_idx").on(t.clientId)],
);

export const oauthRefreshToken = s.sqliteTable(
	"oauth_refresh_token",
	{
		id: s
			.text("id")
			.notNull()
			.primaryKey()
			.$defaultFn(() => generateId()),
		token: s.text("token").notNull(),
		clientId: s
			.text("client_id")
			.notNull()
			.references(() => oauthClient.clientId, { onDelete: "cascade" }),
		sessionId: s.text("session_id").references(() => session.id, { onDelete: "set null" }),
		userId: s
			.text("user_id")
			.notNull()
			.references(() => user.id, { onDelete: "cascade" }),
		referenceId: s.text("reference_id"),
		expiresAt: s.integer("expires_at", { mode: "timestamp_ms" }),
		createdAt: s.integer("created_at", { mode: "timestamp_ms" }).$defaultFn(() => new Date()),
		revoked: s.integer("revoked", { mode: "timestamp_ms" }),
		authTime: s.integer("auth_time", { mode: "timestamp_ms" }),
		scopes: s.text("scopes", { mode: "json" }).notNull().$type<string[]>(),
	},
	(t) => [s.index("oauth_refresh_token_token_idx").on(t.token)],
);

export const oauthAccessToken = s.sqliteTable(
	"oauth_access_token",
	{
		id: s
			.text("id")
			.notNull()
			.primaryKey()
			.$defaultFn(() => generateId()),
		token: s.text("token").notNull().unique(),
		clientId: s
			.text("client_id")
			.notNull()
			.references(() => oauthClient.clientId, { onDelete: "cascade" }),
		sessionId: s.text("session_id").references(() => session.id, { onDelete: "set null" }),
		userId: s.text("user_id").references(() => user.id, { onDelete: "cascade" }),
		referenceId: s.text("reference_id"),
		refreshId: s.text("refresh_id").references(() => oauthRefreshToken.id, { onDelete: "cascade" }),
		expiresAt: s.integer("expires_at", { mode: "timestamp_ms" }),
		createdAt: s.integer("created_at", { mode: "timestamp_ms" }).$defaultFn(() => new Date()),
		scopes: s.text("scopes", { mode: "json" }).notNull().$type<string[]>(),
	},
	(t) => [s.index("oauth_access_token_token_idx").on(t.token)],
);

export const oauthConsent = s.sqliteTable(
	"oauth_consent",
	{
		id: s
			.text("id")
			.notNull()
			.primaryKey()
			.$defaultFn(() => generateId()),
		clientId: s
			.text("client_id")
			.notNull()
			.references(() => oauthClient.clientId, { onDelete: "cascade" }),
		userId: s.text("user_id").references(() => user.id, { onDelete: "cascade" }),
		referenceId: s.text("reference_id"),
		scopes: s.text("scopes", { mode: "json" }).notNull().$type<string[]>(),
		createdAt: s.integer("created_at", { mode: "timestamp_ms" }).$defaultFn(() => new Date()),
		updatedAt: s
			.integer("updated_at", { mode: "timestamp_ms" })
			.$defaultFn(() => new Date())
			.$onUpdate(() => new Date()),
	},
	(t) => [s.index("oauth_consent_user_client_idx").on(t.userId, t.clientId)],
);
