---
description: generate a podcast episode based on the knowledge base of the book.
argument-hint: "[podcast series name] [episode or chapter]"
---

# Generate podcast episode

Generate a podcast episode based on the current working folder. Use this when user want to listen to a book, or create a knowledge audio to listen when he is driving.

## Workspace Structure

```
.
└── systematic_trading          <-- podcast series
    ├── episodes
    │   └── e01
    │       ├── audio.mp3
    │       ├── outline.md
    │       └── transcripts.txt
    └── knowledge_base          <-- prepared knowledge base of the book
        ├── book-overview.md
        ...
```

## Instructions

1. If user provide a specific podcast series or a folder name, check whether the `knowledge_base` exists under that series folder. 
2. If user provide an episode, check if this episode already exists.
    2.1 if the episodes already exists, try to get which chapters is this episode about from the `outline.md`, and then use `gen-transcript` to refine the outline and transcript about those chapters
    2.2 if the episodes does NOT exist, pick the next chapter and start generation by following the steps.
3. if user provide a chapter name, start generation by following the steps.
4. for each eposide, we should only cover 2 chapters at most, if user specified too many chapter, just pick the first two of them.

## Steps

Once the chapter is selected, use the following steps to generate podcast:

1. use skill `gen-outline` to create outline for the podcast episode.
2. use skill `gen-transcript` to create the transcript for the new episode.


## When NOT to use this

If the user just wants a summary or text extraction, **do not** open
the viewer — use Claude's native Read tool on the PDF path instead.
The viewer is for interactive, visual workflows.
