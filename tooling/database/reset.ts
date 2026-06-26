import Database from "better-sqlite3";
import { env } from "@reactive-resume/env/server";

export async function resetDatabase() {
	console.log("Resetting database...");

	const db = new Database(env.DATABASE_URL);

	try {
		const tables = db
			.prepare(
				"SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' AND name NOT LIKE '_drizzle%'",
			)
			.all() as { name: string }[];

		for (const { name } of tables) {
			db.prepare(`DROP TABLE IF EXISTS "${name}"`).run();
		}

		db.prepare("DELETE FROM _drizzle_migrations").run();

		console.log("Database reset completed");
	} catch (error) {
		console.error("Database reset failed:", error);
	} finally {
		db.close();
	}
}

if (import.meta.main) {
	await resetDatabase();
}
