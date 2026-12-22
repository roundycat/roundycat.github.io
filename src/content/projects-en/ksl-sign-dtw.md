---
title: "Korean Sign Language Word Recognition Demo with MediaPipe and DTW"
summary: "A webcam demo that turns MediaPipe hand and face landmarks into a 102-dimensional feature per frame and picks a Korean Sign Language word by DTW distance to per-word prototypes. Each of the five words (bear, construction site, park, factory, playground) has prototypes from a single AI Hub sign video. Park and playground use the same video, and there is no held-out evaluation."
context: "Demo project for a presentation"
links:
  - label: "Code"
    href: https://github.com/roundycat/ksl-10word-suite
---

To recognize sign language words from few videos, the hand's rough position relative to the face was added as a feature alongside hand shape. The repository name says 10 words, but the data and the model cover five words. The training videos are sign language videos from AI Hub (a public AI training data platform in Korea).

## What was built

- Data conversion: Videos are read with MediaPipe Hands and Face Detection, and for each frame 21 hand points and 6 face points are saved as JSONL.
- Features: Hand coordinates are normalized for size and palm direction, with the wrist as the reference. For position relative to the face, the nose is taken as the origin and the distance between the eyes as the unit, and 8 values are measured per hand, such as the distances between the fingertips and the mouth and ears, and the wrist position. The feature has 102 dimensions per frame, and each motion is interpolated to 32 frames.
- Classification: The sequences are augmented with speed changes, rotation about the nose and coordinate noise, and 3 prototypes are chosen per word. DTW with a Sakoe-Chiba band picks the closest word, but the motion is rejected if the distance exceeds the per-word threshold (Q75 + 1.5×IQR) or if the gap between first and second place is smaller than the per-word margin.
- Demo: On the Streamlit webcam screen, motion segments are cut out based on hand movement, and when the same word is accepted twice in a row it is read aloud. An optional feature that uses the OpenAI API rewrites the confirmed word as a short sentence and shows a recording checklist for rejected motions.

There is also a separate script that recognizes the fingerspelling letter ㄱ (giyeok) by rules.

## Limitations

- There is one video per word, and one signer. Accuracy was measured only on the augmented training data, and there is no held-out evaluation.
- Park (공원) and playground (놀이터) were trained on videos with different file names but the same content, so their landmarks are identical down to the frame and the model has no basis for telling the two words apart.
- In the converted videos, a hand was detected in 30–71% of frames, depending on the word.
- The conversion script flips the videos horizontally, but the demo uses webcam frames as they are, so left and right are reversed between live input and the training data.
- The repository is as it was at the time of the presentation, so some of the paths used to run the code and some README commands need fixing before they work.
