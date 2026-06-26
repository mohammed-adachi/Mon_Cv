import { readFileSync, writeFileSync, existsSync, rmSync, mkdirSync } from "node:fs";
import { execSync } from "node:child_process";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const rootDir = resolve(__dirname, "..");
const distDir = resolve(rootDir, "apps/server/dist");
const deployDir = "/tmp/moncv-server-deploy";

if (!existsSync(distDir)) {
	console.log("dist not found, skipping.");
	process.exit(0);
}

if (existsSync(deployDir)) rmSync(deployDir, { recursive: true });

console.log("Deploying server production dependencies (pnpm)...");
// pnpm deploy creates a standalone dir with flat (symlinked) node_modules
// and runs all build scripts for native modules
execSync(`pnpm deploy --legacy --filter server --prod --config.confirmModulesPurge=false ${deployDir}`, {
	cwd: rootDir,
	stdio: "inherit",
});

if (existsSync(resolve(distDir, "node_modules"))) {
	rmSync(resolve(distDir, "node_modules"), { recursive: true });
}

// Copy the deploy node_modules preserving symlinks
// The .pnpm virtual store + top-level symlinks both get copied,
// maintaining the relative path relationships
execSync(`cp -r ${deployDir}/node_modules ${resolve(distDir, "node_modules")}`, {
	stdio: "inherit",
});

rmSync(deployDir, { recursive: true });
console.log("Server dist prepared with production node_modules.");
