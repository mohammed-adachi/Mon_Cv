#!/usr/bin/env bash
# Build the Hono server as a standalone binary for the Tauri sidecar.
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(dirname "$SCRIPT_DIR")"

cd "$ROOT_DIR"

echo "=== Building server with tsdown ==="
pnpm --filter server build

echo ""
echo "=== Creating standalone binary with bun ==="
BUNDLE_DIR="$(mktemp -d)"
trap 'rm -rf "$BUNDLE_DIR"' EXIT

# Bundle the server and its dependencies into a single deployable directory
cp -r apps/server/dist "$BUNDLE_DIR/app"
cp apps/server/package.json "$BUNDLE_DIR/app/"

# Install production dependencies into the bundle
cd "$BUNDLE_DIR/app"
pnpm install --prod --no-frozen-lockfile 2>/dev/null || true
cd "$ROOT_DIR"

TARGET="${1:-$(rustc -vV | sed -n 's/.*host: //p')}"
SIDECAR_NAME="server-${TARGET}"
SIDECAR_DIR="$ROOT_DIR/src-tauri/binaries"
mkdir -p "$SIDECAR_DIR"

# Create a small Node.js launcher script as the sidecar
cat > "$SIDECAR_DIR/$SIDECAR_NAME" << 'EOF'
#!/usr/bin/env node
const { existsSync, readFileSync } = require("fs");
const { join, dirname } = require("path");

const manifestPath = join(__dirname, "..", "server-dist", "package.json");
if (!existsSync(manifestPath)) {
  console.error("Server bundle not found at:", manifestPath);
  process.exit(1);
}

const serverDir = dirname(manifestPath);
process.chdir(serverDir);

const entry = require(join(serverDir, "dist", "index.mjs"));
if (typeof entry.main === "function") entry.main();
EOF

chmod +x "$SIDECAR_DIR/$SIDECAR_NAME"
echo "Sidecar created: $SIDECAR_DIR/$SIDECAR_NAME"
echo ""

echo "=== Done ==="
echo "Run with: pnpm tauri dev"
