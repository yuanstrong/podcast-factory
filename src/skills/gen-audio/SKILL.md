---
description: Generate audio from transcript file using ElevenLabs API.
argument-hint: "<transcript file path> <output audio file path>"
user-invocable: false
---

# Generate audio from transcripts.
This skill generates an audio file from a given transcript text file using the ElevenLabs API. It takes the path to the transcript file and the desired output path for the audio file as arguments.

## Instructions
1. Ensure you have an ElevenLabs API key exists in the environemnt variable as `ELEVENLABS_API_KEY`, if not load if from the `.env` file of current working dir.
2. Prepare the transcript file that is provided as input. Split it into sections, each section should be around 4000 characters, and keep conversations about the same topic in the same section. This is to ensure that the generated audio is coherent and maintains the context of the conversation. output the split sections into separate text files to `sections` folder under the episode folder, for example, `transcript_part1.txt`, `transcript_part2.txt`, etc.
3. for each section text file, called the script `./scripts/transcripts2audio.mjs` one by one with the appropriate arguments:
   ```
   node ./scripts/transcripts2audio.mjs -i <path_to_section.txt> -o <path_to_output_audio.mp3>
   ```
4. The script will read the transcript from the specified input file, send it to the ElevenLabs API for processing, and save the generated audio to the specified output path.

## Notes
- The output audio file will be in MP3 format, which can be played on most media players and devices.
- Since we are creating a podcast episode, and it may take a long time to generate the audio, don't kill the process until it is done.