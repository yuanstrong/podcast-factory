[![CI](https://github.com/yuanstrong/podcast-factory/actions/workflows/ci.yml/badge.svg)](https://github.com/yuanstrong/podcast-factory/actions/workflows/ci.yml)

# Podcast Factory

A Claude Code plugin that turns knowledge base content into podcast episodes — outlines, transcripts, and AI-generated dialogue audio via ElevenLabs.

## Prerequisites

- Node.js 20+
- pnpm
- ffmpeg (for audio concatenation)
- [ElevenLabs API key](https://elevenlabs.io)

## Setup

```bash
pnpm install
```

Set your API key:

```bash
export ELEVENLABS_API_KEY="your-key"
# or add it to a .env file in your project root
```

## Commands

### `/gen-podcast`

Generate a podcast episode from a book's knowledge base. Takes a series name and optional chapter/episode.

**Workspace structure expected:**

```
<series-name>/
├── knowledge_base/       # book content (markdown)
│   ├── book-overview.md
│   └── ...
└── episodes/
    └── e01/
        ├── outline.md
        ├── transcripts.txt
        └── audio.mp3
```

## Skills

| Skill | Purpose |
|-------|---------|
| `gen-outline` | Build episode outline from knowledge base chapter |
| `gen-transcript` | Write dialogue transcript between host (Anna) and guest (Strong) |
| `gen-audio` | Convert transcript to audio via ElevenLabs, then concat and speed-adjust |

## CLI Scripts

Two self-contained scripts are built from `src/skills/gen-audio/scripts/`:

### `transcripts2audio`

Convert transcript files to audio using ElevenLabs text-to-dialogue.

```
# Single file
node transcripts2audio --input transcript.txt --output audio.mp3

# Batch: scan directory for transcript_*.txt, output audio_*.mp3
node transcripts2audio --input-dir ./sections
```

### `concat_audio`

Concatenate audio parts with speed adjustment via ffmpeg.

```
node concat_audio --input-dir ./sections [--speed 1.25] [--output final.mp3]
```

Scans for `audio_*.mp3` files (numeric-sorted), concatenates them, applies atempo filter.

## Build

TypeScript scripts are bundled into self-contained CommonJS files:

```
src/skills/gen-audio/scripts/transcripts2audio.mts
  → dist/skills/gen-audio/scripts/transcripts2audio.cjs

src/skills/gen-audio/scripts/concat_audio.mts
  → dist/skills/gen-audio/scripts/concat_audio.cjs
```

```bash
pnpm run build   # clean, copy all skills/commands, bundle .mts scripts
pnpm run clean   # remove dist/
```
