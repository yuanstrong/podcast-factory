# Build System Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Bundle TypeScript skill scripts into self-contained `.mjs` files and copy full skill directories from `src/` to `dist/`.

**Architecture:** A single Node build script (`tools/build.mjs`) orchestrates: clean, copy-all-skills, bundle-`.mts`-scripts-with-esbuild, remove-source-`.mts`. esbuild is the only external build tool.

**Tech Stack:** esbuild, Node built-ins (`fs`, `path`, `child_process`)

---

### Task 1: Update `package.json` with build scripts and esbuild

**Files:**
- Modify: `package.json` (full file)

- [ ] **Step 1: Add build/clean scripts, postinstall, and esbuild devDependency**

Replace the contents of `package.json` with:

```json
{
  "name": "podcast-factory",
  "version": "1.0.0",
  "description": "",
  "main": "index.js",
  "scripts": {
    "build": "node tools/build.mjs",
    "clean": "rm -rf dist/",
    "test": "echo \"Error: no test specified\" && exit 1",
    "postinstall": "npm run build"
  },
  "author": "",
  "license": "MIT",
  "dependencies": {
    "@elevenlabs/elevenlabs-js": "^2.47.0"
  },
  "devDependencies": {
    "esbuild": "^0.25.0"
  }
}
```

- [ ] **Step 2: Install esbuild**

Run: `npm install`
Expected: esbuild downloads, existing dependencies unchanged.

- [ ] **Step 3: Commit**

```bash
git add package.json package-lock.json
git commit -m "chore: add esbuild and build scripts"
```

---

### Task 2: Create `tools/build.mjs`

**Files:**
- Create: `tools/build.mjs`

- [ ] **Step 1: Write the build script**

```javascript
import { rm, cp, readdir, unlink } from "node:fs/promises";
import { existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");
const srcSkills = join(root, "src", "skills");
const distSkills = join(root, "dist", "skills");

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

await step("copy src/skills/ -> dist/skills/", async () => {
  await cp(srcSkills, distSkills, { recursive: true });
});

await step("bundle .mts scripts", async () => {
  const scripts = await collect(distSkills, /\.mts$/);
  for (const script of scripts) {
    const outfile = script.replace(/\.mts$/, ".mjs");
    await build({
      entryPoints: [script],
      outfile,
      bundle: true,
      platform: "node",
      format: "esm",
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
```

- [ ] **Step 2: Run the build**

Run: `npm run build`
Expected: output shows all four steps, no errors.

- [ ] **Step 3: Commit**

```bash
git add tools/build.mjs
git commit -m "feat: add build script for skill bundling"
```

---

### Task 3: Verify the build output

**Files:**
- No files created — verification only.

- [ ] **Step 1: Check output structure**

Run: `find dist/ -type f`
Expected: something like:
```
dist/skills/generate-transcript/SKILL.md
dist/skills/generate-transcript/scripts/transcripts2audio.mjs
```
No `.mts` files should remain in `dist/`.

- [ ] **Step 2: Verify bundled script is self-contained**

Run: `node --check dist/skills/generate-transcript/scripts/transcripts2audio.mjs`
Expected: no syntax errors (exit code 0).

- [ ] **Step 3: Verify no source `.mts` leaks**

Run: `ls dist/skills/generate-transcript/scripts/*.mts 2>&1`
Expected: `No such file or directory`

- [ ] **Step 4: Verify bundled script is executable-ish**

Run: `head -n 1 dist/skills/generate-transcript/scripts/transcripts2audio.mjs`
Expected: `#!/usr/bin/env node`

- [ ] **Step 5: Commit (if any tweaks needed)**

```bash
git add -A
git commit -m "chore: final verification of build output"
```
Only needed if verification found issues and required code changes.
