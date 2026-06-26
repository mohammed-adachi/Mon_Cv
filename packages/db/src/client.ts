import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import { env } from "@reactive-resume/env/server";
import { relations } from "./relations";

declare global {
	var __sqlite: Database.Database | undefined;
	var __drizzle: ReturnType<typeof makeDrizzleClient> | undefined;
}

export function getClient() {
	if (!globalThis.__sqlite) {
		globalThis.__sqlite = new Database(env.DATABASE_URL);
		globalThis.__sqlite.pragma("journal_mode = WAL");
		globalThis.__sqlite.pragma("foreign_keys = ON");
	}
	return globalThis.__sqlite;
}

function makeDrizzleClient() {
	return drizzle({ client: getClient(), relations });
}

export function createDatabase() {
	if (!globalThis.__drizzle) {
		globalThis.__drizzle = makeDrizzleClient();
	}
	return globalThis.__drizzle;
}

export const db = createDatabase();
