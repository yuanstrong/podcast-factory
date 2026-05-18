import { rm, cp, readdir, unlink } from "node:fs/promises";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");
const srcSkills = join(root, "src", "skills");
const distSkills = join(root, "dist", "skills");
const srcCommands = join(root, "src", "commands");
const distCommands = join(root, "dist", "commands");
const srcPluginDir = join(root, "src", ".claude-plugin");
const distPluginDir = join(root, "dist", ".claude-plugin");

async function collect(dir, pattern, results = []) {
  const entries = await readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      await collect(full, pattern, results);
    } else if (pattern.test(entry.name)) {
      results.push(full);
    }
  }
  return results;
}

async function step(name, fn) {
  console.log(`[build] ${name}...`);
  await fn();
  console.log(`[build] ${name} done.`);
}

await step("clean dist/", async () => {
  await rm(join(root, "dist"), { recursive: true, force: true });
});

await step("copy src/.claude-plugin/ -> dist/.claude-plugin/", async () => {
  await cp(srcPluginDir, distPluginDir, { recursive: true });
});

await step("copy src/commands/ -> dist/commands/", async () => {
  await cp(srcCommands, distCommands, { recursive: true });
});

await step("copy src/skills/ -> dist/skills/", async () => {
  await cp(srcSkills, distSkills, { recursive: true });
});

await step("bundle .mts scripts", async () => {
  const scripts = await collect(distSkills, /\.mts$/);
  for (const script of scripts) {
    const outfile = script.replace(/\.mts$/, ".cjs");
    await build({
      entryPoints: [script],
      outfile,
      bundle: true,
      platform: "node",
      format: "cjs",
      target: "node20",
      banner: { js: "#!/usr/bin/env node" },
    });
  }
});

await step("remove .mts sources from dist/", async () => {
  const scripts = await collect(distSkills, /\.mts$/);
  for (const script of scripts) {
    await unlink(script);
  }
});

console.log("[build] complete.");
