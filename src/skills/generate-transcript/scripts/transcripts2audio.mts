import { ElevenLabsClient } from "@elevenlabs/elevenlabs-js";
import "dotenv/config";
import { readFileSync, writeFileSync } from "node:fs";

function parseArgs(): { input: string; output: string } {
  const args = process.argv.slice(2);
  let input = "";
  let output = "";

  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--input" || args[i] === "-i") {
      input = args[++i];
    } else if (args[i] === "--output" || args[i] === "-o") {
      output = args[++i];
    }
  }

  if (!input || !output) {
    console.error("Usage: transcripts2audio --input <transcript> --output <audio.wav>");
    process.exit(1);
  }

  return { input, output };
}

function parseTranscript(content: string): { text: string; voiceId: string }[] {
  const voices: Record<string, string> = {
    Anna: "9BWtsMINqrJLrRacOk9x",
    Isablla: "9BWtsMINqrJLrRacOk9x",
    Strong: "IKne3meq5aSn9XLyUdCD",
  };

  const lines: { text: string; voiceId: string }[] = [];
  for (const line of content.split("\n")) {
    const match = line.match(/^(Anna|Isablla|Strong)[：:]\s*(.+)/);
    if (match) {
      lines.push({ text: match[2], voiceId: voices[match[1]] });
    }
  }
  return lines;
}

async function main() {
  const { input, output } = parseArgs();
  const content = readFileSync(input, "utf-8");
  const inputs = parseTranscript(content);

  if (inputs.length === 0) {
    console.error("No dialogue lines found in transcript.");
    process.exit(1);
  }

  const elevenlabs = new ElevenLabsClient();
  const audio = await elevenlabs.textToDialogue.convert({ inputs });
  writeFileSync(output, Buffer.from(await audio.arrayBuffer()));
  console.log(`Audio written to ${output}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
