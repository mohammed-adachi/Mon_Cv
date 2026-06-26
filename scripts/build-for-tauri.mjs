#!/usr/bin/env node
import { execSync } from "node:child_process";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const rootDir = resolve(__dirname, "..");

// Ensure node_modules/.bin is in PATH so pnpm can resolve turbo, tsdown, etc.
const nodeBin = resolve(rootDir, "node_modules/.bin");
const env = {
	...process.env,
	PATH: `${nodeBin}:${process.env.PATH || ""}`,
};

// Build server + web using pnpm (resolves binaries correctly)
// TURBO_FORCE=true ensures a fresh build regardless of cache
console.log("\n=== Building packages ===");
execSync("pnpm build", {
	cwd: rootDir,
	stdio: "inherit",
	env: { ...env, TURBO_FORCE: "true" },
});

// Deploy production node_modules into server/dist
console.log("\n=== Deploying server deps ===");
execSync("node scripts/prepare-server-dist.mjs", {
	cwd: rootDir,
	stdio: "inherit",
	env,
});

// Clean up broken symlinks that may confuse Tauri's resource bundler
console.log("\n=== Cleaning broken symlinks ===");
execSync("find dist/node_modules -type l ! -exec test -e {} \\; -print -delete", {
	cwd: resolve(rootDir, "apps/server"),
	stdio: "inherit",
});

console.log("\n=== Build complete ===");
