import { spawn } from "node:child_process";
import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";

const USAGE = "Usage: concat_audio --input-dir <dir> [--output <file>] [--speed <1.25>]";

function parseArgs(): { dir: string; output: string; speed: number } {
  const args = process.argv.slice(2);
  let dir = "";
  let output = "";
  let speed = 1.25;

  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--input-dir" || args[i] === "-d") {
      dir = args[++i];
    } else if (args[i] === "--output" || args[i] === "-o") {
      output = args[++i];
    } else if (args[i] === "--speed" || args[i] === "-s") {
      speed = parseFloat(args[++i]);
    }
  }

  if (!dir) {
    console.error(USAGE);
    process.exit(1);
  }

  return { dir, output: output || join(dir, "output.mp3"), speed };
}

function extractNum(filename: string): number {
  const match = filename.match(/audio_(?:part)?(\d+)\.mp3$/);
  return match ? parseInt(match[1], 10) : 0;
}

function findAudioFiles(dir: string): string[] {
  return readdirSync(dir)
    .filter((f) => f.startsWith("audio_") && f.endsWith(".mp3"))
    .sort((a, b) => extractNum(a) - extractNum(b))
    .map((f) => join(dir, f));
}

async function main() {
  const { dir, output, speed } = parseArgs();

  if (!existsSync(dir)) {
    console.error(`Directory not found: ${dir}`);
    process.exit(1);
  }

  const files = findAudioFiles(dir);

  if (files.length === 0) {
    console.error(`No audio_*.mp3 files found in ${dir}.`);
    process.exit(1);
  }

  console.log(`Found ${files.length} file(s):`);
  files.forEach((f) => console.log(`  ${f}`));
  console.log(`Speed: ${speed}x`);
  console.log(`Output: ${output}`);

  // Build ffmpeg args
  const ffmpegArgs: string[] = [];
  for (const file of files) {
    ffmpegArgs.push("-i", file);
  }

  // Build filter: [0:a][1:a]...[N:a]concat=n=N:v=0:a=1[c];[c]atempo=S[final]
  const inputs = files.map((_, i) => `[${i}:a]`).join("");
  const filter = `${inputs}concat=n=${files.length}:v=0:a=1[c];[c]atempo=${speed}[final]`;

  ffmpegArgs.push("-filter_complex", filter);
  ffmpegArgs.push("-map", "[final]");
  ffmpegArgs.push("-y");
  ffmpegArgs.push(output);

  console.log(`\nRunning: ffmpeg ${ffmpegArgs.join(" ")}\n`);

  await new Promise<void>((resolve, reject) => {
    const proc = spawn("ffmpeg", ffmpegArgs, { stdio: ["ignore", "inherit", "pipe"] });

    proc.stderr?.on("data", (data: Buffer) => {
      process.stdout.write(data);
    });

    proc.on("error", (err) => {
      console.error("Failed to start ffmpeg. Is ffmpeg installed?", err);
      reject(err);
    });

    proc.on("close", (code) => {
      if (code === 0) {
        console.log(`\nDone: ${output}`);
        resolve();
      } else {
        reject(new Error(`ffmpeg exited with code ${code}`));
      }
    });
  });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
