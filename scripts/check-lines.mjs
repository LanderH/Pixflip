import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
const walk = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : [p]; });
const bad = walk("src").concat("CLAUDE.md").filter((f) => readFileSync(f, "utf8").split("\n").length > 150);
if (bad.length) { console.error("Over 150 lines:\n" + bad.join("\n")); process.exit(1); }
console.log("All files under 150 lines.");
