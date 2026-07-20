import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";

const require = createRequire(import.meta.url);

function cwdPlaywrightEntry() {
  try {
    const pkgJson = path.join(process.cwd(), "node_modules", "playwright", "package.json");
    if (!fs.existsSync(pkgJson)) return null;
    const pkg = JSON.parse(fs.readFileSync(pkgJson, "utf8"));
    const entry = path.join(process.cwd(), "node_modules", "playwright", pkg.main || "index.js");
    return entry;
  } catch {
    return null;
  }
}

export function loadPlaywright() {
  const candidates = [
    "playwright",
    cwdPlaywrightEntry(),
    "/Users/jane/.shared-skills/Browser/node_modules/playwright",
    "/Users/jane/ZenDrop/node_modules/playwright",
    "/Users/jane/.nvm/versions/node/v22.14.0/lib/node_modules/@playwright/mcp/node_modules/playwright",
  ];
  for (const candidate of candidates) {
    if (!candidate) continue;
    try {
      return require(candidate);
    } catch {
      // Try next candidate.
    }
  }
  throw new Error("Playwright not found. Run `npm install -D playwright` in the clone project, or install the Browser skill dependencies.");
}

export async function launchChromium(chromium) {
  try {
    return await chromium.launch({ headless: true });
  } catch (firstError) {
    try {
      return await chromium.launch({ headless: true, channel: "chrome" });
    } catch {
      throw firstError;
    }
  }
}
