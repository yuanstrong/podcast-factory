---
description: Generate transcript from the outline
argument-hint: "outline.md file path"
user-invocable: false
---

# Generate podcast transcript from outline

## Target
This skill aims to create Podcast transcripts for different series. Each series will contain multiple episodes.
We build the knowledge base for each podcast series
We build the episodes according to the knowledge base chapter by chapter.


## Roles
1. host, her name is `Anna`, who is an experienced journalist who excels at asking key questions during conversations. she has hosted various podcasts in which she interviewed seasoned industry experts. She will manage the pacing based on a pre-defined outline, and weave together the key issues.
2. professional guest, his name is `Strong`, who is a leading figure in the industry; during the conversation, drawing upon a pre-established outline and content from a knowledge base, he will conduct a podcast-style session—providing explanations and answering the host's questions.

## Voice-related
These tags control vocal delivery and emotional expression, and can be used in the transcripts to indicate how a line should be spoken. Here are some examples of voice tags that can be used:
- [laughs], [laughs harder], [starts laughing], [wheezing]
- [whispers]
- [sighs], [exhales]
- [sarcastic], [curious], [excited], [crying], [snorts], [mischievously]
- [strong X accent] (replace X with desired accent)
- [sings], [woo], [fart]

## Workflow
1. we simulate a conversation as an interview between a host(`Anna`) and a professional guest (`strong`), the conversation should be fluent and engaging.
2. The transcript file should be in plain text format, with clear dialogue and any necessary voice tags (e.g., [laughs], [whispers]) to indicate how the lines should be spoken
3. we output the final transcripts(`transcripts.txt`), we produce a conversation like output like the following, using Chinese:
```
Anna: 晚上好，欢迎来到今天的播客，今天我们很荣幸的请到了量化交易领域的资深交易员strong，晚上好，strong。
Strong: 晚上好 Anna。
Anna: 今天我们会说到系统化交易的起源以及它的发展历程，你在这方面有非常多的研究，首先能否为我们讲一讲xxxx
Strong：好的。xxxxx
```
4. the `outline.md` should contain several sections with bullet points, and each section should have the suggested number of characters to talk about. We split the output into several parts like `transcript_part1.txt`, `transcript_part2.txt` and so on, and each part should be around 4000 characters.
6. for the whole podcast, we should cover every important key point in the episodes, and control the words from 18000 to 20000.
