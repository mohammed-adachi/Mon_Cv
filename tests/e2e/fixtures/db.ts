import type { E2EAccount } from "./data";
import Database from "better-sqlite3";

function getDatabase() {
	const databaseUrl = process.env.DATABASE_URL;
	if (!databaseUrl) throw new Error("DATABASE_URL is required for E2E cleanup.");

	return new Database(databaseUrl);
}

export async function deleteE2EUser(account: E2EAccount) {
	const db = getDatabase();

	try {
		db.prepare('delete from "user" where email = ? or username = ?').run(account.email, account.username);
	} finally {
		db.close();
	}
}
