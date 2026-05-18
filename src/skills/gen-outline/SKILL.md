---
description: Generate outline from the chapters selected from the knowledge base
argument-hint: "chapter name or chapter number"
user-invocable: false
---

# Generate podcast episode outline

## Target
This skill generates a podcast episode outline based on the selected chapter from the knowledge base. It creates a structured outline that emphasizes the key points and know-how related to the chapter, which will be used as a guide for creating the podcast transcript.

## Instructions
1. Check if it exists in the knowledge base under the corresponding podcast series folder. If it does not exist, return an error message indicating that the chapter cannot be found.
2. If the chapter is not specified, select a chapter that has not been covered in the `episodes` folder according to the original chapter order in the knowledge base.
3. Build an outline for that chapter and output it in `outline.md` in the corresponding episode folder. The outline should emphasize the key points and know-how related to the chapter. 
4. The outline should be structured in a way that it can guide the creation of the podcast transcript, with clear sections and bullet points for each key topic that will be covered in the episode.
5. The outline should be concise and focused, providing a clear roadmap for the conversation between the host and the guest in the podcast episode and ensure that all important topics are discussed during the podcast episode.
6. The outline should be written in Chinese and should contain the suggested number of characters for each section.