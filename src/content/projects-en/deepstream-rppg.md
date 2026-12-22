---
title: "Porting the TS-CAN rPPG Model to NVIDIA DeepStream"
summary: "Hackathon code with a script that converts TS-CAN, a public rPPG model that estimates the blood volume pulse (BVP) from face video, to ONNX, and an app meant to feed this model the 10 most recent frames of the person regions detected by NVIDIA DeepStream. The model code, training script, trained weights and sample data come from the public repository ubicomplab/deep-rppg-android."
context: "Hackathon code (AI Hackathon 2025 Nvidia Yonsei)"
links:
  - label: "Code"
    href: https://github.com/roundycat/nividia_code_YSA
---

This code is meant to run an rPPG model, which estimates the blood volume pulse (BVP) from face video without contact, in an NVIDIA DeepStream pipeline. It was uploaded during AI Hackathon 2025 Nvidia Yonsei.

## What was borrowed

The model is TS-CAN (Liu et al., "Multi-Task Temporal Shift Attention Networks for On-Device Contactless Vitals Measurement", NeurIPS 2020, [arXiv:2006.03790](https://arxiv.org/abs/2006.03790)). The model definition (model.py), the trained weights (cv_0_epoch48_model.hdf5), the personalization training script (train_txt.py) and the 11 sample data files (data/SelfCali_C00.mat to SelfCali_C10.mat, random values, not real recorded video) are files from the public repository ubicomplab/deep-rppg-android. They are the same as the originals, except that a header stating the source was added to model.py. model.py is based on the MTTS-CAN code that the first author of the paper released under the MIT License, so the full text of that license was included as well. The DeepStream configuration (pgie_config.txt) is a sample configuration from NVIDIA deepstream_python_apps, with the model paths changed and a few entries removed.

## What was built

The newly written code in this repository consists of three scripts.

1. Model conversion (1_export.py): loads the trained weights into TS-CAN and makes an ONNX (opset 13) file with tf2onnx. If the weights cannot be read, it only issues a warning and makes the file with random weights.
2. Inference engine (2_inference.py): opens an ONNX Runtime session that prefers CUDA. For each object ID, it collects the 10 most recent frames scaled down to 36×36, feeds in the frame differences and the raw frame sequence, and returns the first value of the output.
3. DeepStream app (3_app.py): when the ResNet10 detector (nvinfer), a DeepStream sample model, finds a person, a probe before the on-screen display stage (nvdsosd) crops that box and passes it to the inference engine. The result is not converted to a heart rate and is shown above the box as a Signal value. The input is a video file or an RTSP address.

## Limitations

The repository has no ONNX file, no screenshot of a run and no measurement results, so it is not possible to know whether the code ran, how accurate it is or how fast it is.

- The repository is as it was at the time of the hackathon, so the app and the training script do not run unless the module names, command-line arguments and data paths are fixed.
- 1_export.py and 2_inference.py use a (1, 10, 36, 36, 3) input, but TS-CAN takes a (36, 36, 3) input with the 10 frames laid out along the batch axis.
- Of the preprocessing in the original repository, 2_inference.py has neither the step that divides the frame difference by the sum of the two frames nor the standardization of the raw frames.
- The whole person box is cropped, so the input covers an area larger than the face. There is no tracker, so every object gets the same ID, and when several people are detected their frames are mixed in one buffer.
