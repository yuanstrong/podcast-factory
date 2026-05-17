# Build System Design

**Date:** 2026-05-17
**Project:** podcast-factory Claude Code plugin

## Summary

Configure a build system that bundles TypeScript scripts with their npm dependencies into self-contained `.mjs` files, and copies entire skill directories from `src/` to `dist/`. Skills reference the bundled output, which runs without `node_modules`.

## Tooling

- **esbuild** — sole bundler; handles TypeScript, ESM, and `dotenv/config` side-effect imports natively
- **Node built-ins** (`fs`, `path`, `child_process`) — no extra build framework

## npm scripts (`package.json`)

```json
{
  "scripts": {
    "build": "node tools/build.mjs",
    "clean": "rm -rf dist/"
  },
  "devDependencies": {
    "esbuild": "^0.25.0"
  }
}
```

A `postinstall` hook triggers `npm run build` so the plugin is ready to use after `npm install`.

## Build pipeline (`tools/build.mjs`)

The build script orchestrates these steps in order:

1. **Clean** — remove `dist/` if present
2. **Copy skills** — recursively copy `src/skills/` → `dist/skills/` (includes SKILL.md, templates, outlines — everything)
3. **Bundle scripts** — find all `*.mts` files under `dist/skills/**/scripts/`, bundle each with esbuild:
   - `--bundle` — inline all dependencies
   - `--platform=node` — target Node.js
   - `--format=esm` — output ES modules (`.mjs`)
   - `--target=node20` — Node 20 compatibility
   - Output sits alongside the source: `foo.mts` → `foo.mjs`
4. **Remove source scripts** — delete the original `.mts` files from `dist/`

No shell scripts, no Makefile. The build script is plain Node and can be extended by adding functions to the pipeline.

## Output structure

```
dist/
└── skills/
    └── generate-transcript/
        ├── SKILL.md                        # copied verbatim
        └── scripts/
            └── transcripts2audio.mjs       # bundled, self-contained
```

## Extensibility

- Adding a new skill requires zero build changes — the glob picks up all `*.mts` under any `**/scripts/`
- Adding a new pipeline step (e.g., minification, schema validation) means adding one function call to `tools/build.mjs`
- Adding a non-script asset to a skill requires zero changes — the copy step handles it

## Conventions

- Executable scripts live in `src/skills/<skill>/scripts/*.mts`
- Only `.mts` files in `scripts/` directories get bundled; other `.ts`/`.mts` files outside `scripts/` are ignored by the bundler
- SKILL.md references output paths relative to plugin root: `dist/skills/<skill>/scripts/<name>.mjs`
- `dist/` is git-ignored; rebuilt on `npm install && npm run build`
- `node_modules/` is git-ignored

## `.gitignore`

```
node_modules/
dist/
```
