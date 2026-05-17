## Target
This folder aim to create Podcast transcripts for different series. Each series will contains multiple episodes.
We build the knowledge base for each podcast series
We build the episodes accroding to the knowledge base chapter by chapter.

## Structure

```
.
├── CLAUDE.md
└── systematic_trading              <-- Podcast series
    ├── episodes                    <-- Podcast episodes
    │   └── e01                     <-- Podcast episode 01
    │       ├── outline.md          <-- the outline of this episode
    │       ├── transcripts.txt     <-- the transcripts of this episode
    │       └── audio.wav           <-- the audio generated according to the transcripts.txt
    └── knowledge_base              <-- series related knowledge base
        ├── book-overview.md
        ...
```

## Roles
1. host, her name is `Anna`, who is an experienced journalist who excels at asking key questions during conversations. she has hosted various podcasts in which she interviewed seasoned industry experts. She will manage the pacing based on a pre-defined outline, and weave together the key issues.
2. professional guest, his name is `Strong`, who is a leading figure in the industry; during the conversation, drawing upon a pre-established outline and content from a knowledge base, he will conduct a podcast-style session—providing explanations and answering the host's questions.

## Workflow
1. we select a chapter which is not in the `episodes` according to the origin chapter order.
2. we build an outline of that chapter(outputed in `outline.md` in the episode folder), emphasis the know how and key points.
3. we simulate a conversation as an interview between a host(`Anna`) and a professional guest (`strong`)
4. we output the final transcripts(`transcripts.txt`), we produce a conversation like output like the following, using Chinese:
```
# Greetings
Isablla: 晚上好，欢迎来到今天的播客，今天我们很荣幸的请到了量化交易领域的资深交易员strong，晚上好，strong。
Strong: 晚上好 Anna。
# 1st point
Anna: 今天我们会说到系统化交易的起源以及它的发展历程，你在这方面有非常多的研究，首先能否为我们讲一讲xxxx
Strong：好的。xxxxx
```
5. for each chapter, we should cover every important key point in the episodes, and control the words from 10000 to 11000.
6. If the output is too long, we can split into several sections and fill them one by one.