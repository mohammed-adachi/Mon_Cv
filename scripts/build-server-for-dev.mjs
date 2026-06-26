#!/usr/bin/env node
import { execSync } from "node:child_process";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { existsSync } from "node:fs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const distDir = resolve(__dirname, "../apps/server/dist");

// Only build server if dist doesn't exist yet
if (!existsSync(resolve(distDir, "index.mjs"))) {
	console.log("Building server...");
	execSync("../../node_modules/.pnpm/node_modules/.bin/tsdown", {
		cwd: resolve(__dirname, "../apps/server"),
		stdio: "inherit",
	});
}
