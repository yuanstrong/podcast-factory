import { ElevenLabsClient } from "@elevenlabs/elevenlabs-js";
import "dotenv/config";
import { existsSync, readFileSync, writeFileSync, readdirSync } from "node:fs";
import { join, basename } from "node:path";
import { Readable } from "node:stream";

const USAGE = [
  "Usage:",
  "  transcripts2audio --input <file> --output <file>",
  "  transcripts2audio --input-dir <dir>",
].join("\n");

const MAX_CHARS = 5000;
const TIMEOUT = 600;

interface ParsedInput {
  text: string;
  voiceId: string;
}

// ── CLI ────────────────────────────────────────────────────────────────────

type Args =
  | { mode: "single"; input: string; output: string }
  | { mode: "dir"; dir: string };

function parseArgs(): Args {
  const args = process.argv.slice(2);
  let input = "";
  let output = "";
  let dir = "";

  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--input" || args[i] === "-i") {
      input = args[++i];
    } else if (args[i] === "--output" || args[i] === "-o") {
      output = args[++i];
    } else if (args[i] === "--input-dir" || args[i] === "-d") {
      dir = args[++i];
    }
  }

  if (dir) return { mode: "dir", dir };
  if (input && output) return { mode: "single", input, output };

  console.error(USAGE);
  process.exit(1);
}

// ── Text chunking ──────────────────────────────────────────────────────────

function chunkText(text: string): string[] {
  if (text.length <= MAX_CHARS) return [text];

  const chunks: string[] = [];
  let remaining = text;

  while (remaining.length > 0) {
    if (remaining.length <= MAX_CHARS) {
      chunks.push(remaining);
      break;
    }

    let splitAt = remaining.lastIndexOf("。", MAX_CHARS);
    if (splitAt === -1) splitAt = remaining.lastIndexOf("！", MAX_CHARS);
    if (splitAt === -1) splitAt = remaining.lastIndexOf("？", MAX_CHARS);
    if (splitAt === -1) splitAt = remaining.lastIndexOf("\n", MAX_CHARS);
    if (splitAt === -1) splitAt = remaining.lastIndexOf(".", MAX_CHARS);
    if (splitAt === -1) splitAt = remaining.lastIndexOf(" ", MAX_CHARS);
    if (splitAt === -1) splitAt = MAX_CHARS;

    chunks.push(remaining.slice(0, splitAt + 1));
    remaining = remaining.slice(splitAt + 1);
  }

  return chunks;
}

// ── Transcript parsing ─────────────────────────────────────────────────────

function parseTranscript(content: string): ParsedInput[] {
  const voices: Record<string, string> = {
    Anna: "r6qgCCGI7RWKXCagm158",
    Strong: "UFDAUkGzdLAEJlINT3Fx",
  };

  const lines: ParsedInput[] = [];
  for (const line of content.split("\n")) {
    const match = line.match(/^(Anna|Strong)[：:]\s*(.+)/);
    if (match) {
      const voiceId = voices[match[1]];
      for (const chunk of chunkText(match[2])) {
        lines.push({ text: chunk, voiceId });
      }
    }
  }
  return lines;
}

// ── Audio generation ───────────────────────────────────────────────────────

async function streamToBuffer(stream: unknown): Promise<Buffer> {
  const chunks: Buffer[] = [];
  for await (const chunk of Readable.from(stream as AsyncIterable<Uint8Array>)) {
    chunks.push(Buffer.from(chunk));
  }
  return Buffer.concat(chunks);
}

async function generateAudio(inputs: ParsedInput[]): Promise<Buffer> {
  const elevenlabs = new ElevenLabsClient();
  const audio = await elevenlabs.textToDialogue.convert(
    { inputs, settings: { stability: 0.25 } },
    { timeoutInSeconds: TIMEOUT },
  );
  return streamToBuffer(audio);
}

// ── Single-file mode ───────────────────────────────────────────────────────

async function processFile(inputPath: string, outputPath: string): Promise<void> {
  const content = readFileSync(inputPath, "utf-8");
  const inputs = parseTranscript(content);

  if (inputs.length === 0) {
    console.error(`No dialogue lines found in ${inputPath}.`);
    process.exit(1);
  }
  console.log(`[${basename(inputPath)}] ${inputs.length} dialogue lines`);

  const buffer = await generateAudio(inputs);
  writeFileSync(outputPath, buffer);
  console.log(`Audio written to ${outputPath}`);
}

// ── Directory mode ─────────────────────────────────────────────────────────

function transcriptFiles(dir: string): string[] {
  const entries = readdirSync(dir);
  return entries
    .filter((f) => f.startsWith("transcript_") && f.endsWith(".txt"))
    .sort()
    .map((f) => join(dir, f));
}

function outputPath(inputPath: string): string {
  const dir = inputPath.substring(0, inputPath.lastIndexOf("/"));
  const name = basename(inputPath);
  // transcript_part1.txt → audio_part1.mp3
  const suffix = name.replace(/^transcript_/, "").replace(/\.txt$/, "");
  return join(dir, `audio_${suffix}.mp3`);
}

async function processDir(dir: string): Promise<void> {
  if (!existsSync(dir)) {
    console.error(`Directory not found: ${dir}`);
    process.exit(1);
  }

  const files = transcriptFiles(dir);

  if (files.length === 0) {
    console.error(`No transcript_*.txt files found in ${dir}.`);
    process.exit(1);
  }

  console.log(`Found ${files.length} transcript file(s) in ${dir}`);

  for (const file of files) {
    await processFile(file, outputPath(file));
  }

  console.log("All done.");
}

// ── Main ───────────────────────────────────────────────────────────────────

async function main() {
  const args = parseArgs();

  if (args.mode === "single") {
    await processFile(args.input, args.output);
  } else {
    await processDir(args.dir);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
