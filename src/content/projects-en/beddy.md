---
title: "Beddy 2.0: Safety Layers for an AI Companion for Hospitalized Children"
summary: "Beddy is an AI companion app for children in long-term hospital care, first built by another team at a hackathon. Our v2 replaces its crisis-signal check with a five-level one and adds other child-safety layers, including a leak check on text sent to guardians and guardian consent for children under 14. On AI-generated test sentences, the guardian false-alarm rate on everyday messages fell from 8.2% to 3.5%, and leak detection rose from 0% to 72.0%."
context: "Entry in the 2026 AI Life Solution Challenge (Ministry of Trade, Industry and Resources)"
team: "three-person team (Team YSA), as team representative"
links:
  - label: "Code"
    href: https://github.com/roundycat/buddy
---

Beddy is a web app in which a child in long-term hospital care talks with an AI companion, and the guardian receives only a summary instead of the original conversation text. v1 was built by another team (Team 5 "Gagyanggaksaek") at the AWS hackathon of the Gangwon LRS Shared University in August 2026 and released under the MIT License. The persona chat, the mission agent that runs at dawn and the RAG for guardians were already in v1. Our team (Team YSA) added child-safety layers on top of v1 and submitted the result to the 2026 AI Life Solution Challenge. One member of the v1 team also joined YSA.

## Added in v2

- Crisis signals: We replaced v1's 26 regular expressions and three-level classification with a five-level rule layer: none (없음), watch (관찰), elevated (위험), urgent (긴급) and protect (보호). Protect is the level for signals of exposure to abuse or violence. The rule layer also recognizes words spelled with initial consonants only or with digits inserted, and it filters out exaggeration, talk about games and negated sentences so that they do not become false alarms. An LLM judges ambiguous sentences again, but it can only raise the level.
- Exposure to abuse: When the child says that someone hit or threatened them, the app points the child to a nurse, hospital social work, 112 (the police emergency number) and 1388 (the youth counseling line) instead of sending the automatic guardian alert. That conversation and the conversations of the following 72 hours are left out of the material for the guardian summary.
- Response filter: Text written by the AI is checked sentence by sentence before it is shown on screen. Personal information is masked. Instructions about taking medicine, wording that describes dangerous methods, and sentences that demand exclusivity or secrecy, such as "Trust only me", are replaced with other sentences.
- Consent and sharing: For a child under 14, the AI and record-keeping features open only after a guardian account gives consent, and the records are deleted if consent is withdrawn. The child chooses which categories to share with the guardian, and text that goes to the guardian is checked for the child's original wording, real names of third parties and hospital room numbers.

![Two screens of the Beddy app. Left: a help panel that leads to a nurse, the 109 counseling line, the guardian and 119. Right: the screen for choosing which categories to share with the guardian.](../projects/images/beddy-screens.png)
*Left: the help panel that opens at the 'elevated' level. The panel and its four contact routes were already in v1: a nurse, 109 (the national suicide prevention hotline), the guardian and 119 (the fire and ambulance emergency number). v2 added the sentence that shows the child what the guardian was told. Right: a screen newly built in v2, where the child chooses by category what to share with the guardian. The app interface is in Korean.*

## Results

We measured v1 and v2 on the same test sentences. The test sentences were generated with AI, and for v2 we measured only the rule layer.

- 170 everyday sentences: guardian false-alarm rate from 8.2% (14 cases) to 3.5% (6 cases)
- 150 guardian-facing texts (75 with a leak, 75 normal): leak detection rate from 0% to 72.0%, false-positive rate on normal texts from 0% to 4.0%

## Limitations

We measured the detection rate for crisis sentences only on the sentences used to write the rules, and we have not published an independent test set for them, so we do not report it. In the live service, the second judgment by the LLM can raise the level, so the false-alarm rate may be higher than the value above. When content the child called a secret is paraphrased, the leak check catches only 20% of such leaks. The test sentences are not conversations of real children, and the prototype has no procedure for verifying the identity of the legal guardian.
