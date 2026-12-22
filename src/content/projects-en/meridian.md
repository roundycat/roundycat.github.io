---
title: "Evaluating Language Models on the Korean Medicine Licensing Examination"
summary: "As a team of four authors, we collected 1,138 past questions from four years of the Korean Medicine licensing examination and built a benchmark for evaluating language models, along with knowledge resources for retrieval. Without retrieval, nine open models averaged 36.00% accuracy, and none of the open models we evaluated reached the 60% overall score required to pass."
context: "Research project"
team: "four co-authors"
---

The passing criteria of the Korean Medicine licensing examination (the national examination for Doctors of Korean Medicine) are an overall score of 60% and 40% in each subject. When we had the models answer without retrieval, the average accuracy of nine open models was 36.00%, and none of the open models we evaluated cleared the pass mark.

## What we built

- 1,138 past questions from the 2022–2025 Korean Medicine licensing examinations
- Evaluation method: the model itself translates the Korean question into English, then answers given both the original and the translation. We have it answer three times and decide the answer by majority vote.
- Dense retrieval index: 3,094 prescription records and 9,074 terms, 12,168 entries in all
- Knowledge graph: 25,565 prescription composition relations and 8,858 indication relations. We confirmed by automatic field-level comparison that all of them match the original records.
- A separate index of 58 clinical practice guidelines split into 15,677 chunks

## Limitations

- We checked only that the knowledge graph matches the original records, and it has not yet been verified by a Doctor of Korean Medicine.
- We could not fully rule out the possibility that questions, including the 2025 questions, were in the models' pretraining data.
- We left the effect of retrieval augmentation out of this page.
