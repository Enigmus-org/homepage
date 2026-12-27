---
title: Technology for Private AI on Apple Devices
description: "Enigmus runs private, on-device AI on Mac, iPhone, and iPad with Apple's MLX framework. Inference uses Apple silicon's unified memory and Metal GPU acceleration, and data never leaves the device."
heading: Private AI, Powered by
heading_accent: Apple Silicon
intro: Enigmus is built for Apple platforms only and runs language models on Mac, iPhone, and iPad with MLX, Apple's machine learning framework. Everything runs on the device, so data never leaves the hardware.
---

## Why Apple Silicon?

LLM inference is memory-bound: generating each token streams the model's weights through the processor, so memory capacity and bandwidth matter more than raw compute. Apple silicon suits this workload because of its **unified memory architecture** - CPU, GPU, and Neural Engine share one high-bandwidth memory pool, so tensors never cross a PCIe bus and there is no separate VRAM ceiling. The memory that holds the OS and apps also holds the model, so a Mac, iPhone, or iPad runs language models without a dedicated GPU.

## MLX: Apple's ML Framework

MLX is Apple's open-source array framework for machine learning, built for Apple silicon. It pairs a NumPy-like API with **lazy evaluation** - computation graphs run only when results are needed - and dispatches work to Metal kernels tuned for Apple GPUs. At WWDC 2025, Apple featured MLX in dedicated sessions on running LLMs on Apple silicon.

- **Unified Memory**: Arrays live in shared memory, so operations run on the CPU or GPU without copying data
- **Metal Kernels**: Tuned kernels for the operations that dominate transformer inference - attention, matrix multiplication, and quantized arithmetic
- **Swift Support**: The mlx-swift bindings expose the same runtime to iOS and macOS apps; Enigmus builds on them
- **Neural Accelerators**: On M5+ chips, MLX uses the GPU's Neural Accelerators for matrix multiplication

## Supported Models

Enigmus runs open-weight models in compressed form. Most Qwen and Gemma models are quantized to 4-bit precision, about 0.5-0.75GB of weights per billion parameters, and Qwen4 35B-A3B comes in mixed 3- to 8-bit builds; the Bonsai models are ternary, under 0.3GB per billion. The KV cache grows with context length on top of that. The installer greys out any model whose weights would not fit the device, so one list serves a 4GB iPhone and a 128GB Mac.

All three families are vision-language models that Enigmus runs as text models. The vision weights are never loaded, so Bonsai and Qwen, whose downloads include them, use less memory than the download sizes listed below.

### Bonsai by PrismML

Ternary versions of Qwen models under the Apache 2.0 license: Bonsai 2 from October 2026 and Bonsai 2.5 from November 2026. Each weight is -1, 0, or +1, with one FP16 scale per group of 128 weights, stored in MLX's 2-bit format.

- **Bonsai 2 2B**: Ternary Qwen3.5 2B - 0.55GB with the vision tower stripped; ships inside the app and runs on every supported device
- **Bonsai 2 4B / 9B**: Ternary Qwen3.5 4B and 9B - 1.9GB and 3.6GB, both within reach of a 6GB iPhone
- **Bonsai 2.5 27B**: Ternary Qwen3.8 27B - 8.6GB, a 27B model on 16GB Macs and 12GB iPhones and iPads

The compression costs less at larger sizes. The app's model scores put Bonsai 2.5 27B about five points behind its base model, Qwen3.8 27B (77.2 against 82.4), at well under half the download. At the small end, the bundled 2B decodes at about 30 tokens per second on an M2, a quarter of the rate of the 4-bit Qwen3.5 0.8B it replaced; it won that slot on answer quality in Enigmus's tests, not on speed. Bonsai keeps Qwen3.5's 256K-token context window and hybrid reasoning, and Bonsai 2.5 27B adds reasoning effort levels.

### Qwen by Alibaba

Apache 2.0 models, taking the newest generation at each size:

- **Qwen3.5 2B / 4B / 9B** (February 2026): 1.7GB, 3.1GB, and 6.0GB - the 2B runs on a 4GB iPhone, the 9B needs 12GB or more
- **Qwen3.8 27B** (August 2026): Dense, 19.4GB in an OptiQ mixed 4-bit build
- **Qwen4 35B-A3B**: MoE, in oQ mixed-precision builds of 30.9GB, 35.2GB, and 48.7GB. Its 12GB of n-gram tables stay on disk, so the three hold 15.5GB, 19.6GB, and 27.8GB in memory, for Macs with 24GB, 32GB, and 48GB. Each token reads only the 3B active parameters, so it decodes far faster than a dense model of its size

In Qwen3.5 through 3.8, three of every four layers use Gated DeltaNet linear attention, which keeps a fixed-size state, so the KV cache grows on only a quarter of the layers and long contexts take less memory. All support a 256K-token context window and hybrid reasoning - the thinking toggle switches between a fast answer and a reasoning pass - and Qwen3.8 27B and Qwen4 35B-A3B add reasoning effort levels. Qwen3.5 covers 201 languages and dialects.

### Gemma 4 by Google

Apache 2.0, released March 2026. The main list carries **Gemma 4 26B A4B**, an MoE with 4B active parameters per token: 17.7GB in an OptiQ mixed 4-bit build, for Macs with 32GB or more. The E2B, E4B, 12B, and dense 31B sit on the Legacy list, since newer Qwen and Bonsai models outscore each of them in less memory. Gemma 4 covers 140+ languages, with a 128K-token context window on E2B, E4B, and 12B and 256K on the 26B A4B and 31B.

{/*
### GPT-OSS by OpenAI

OpenAI's first open-weight models since GPT-2, released August 2025:

- **gpt-oss-20b**: 21B parameters, runs within 16GB memory - ideal for M1/M2/M3 Macs
- **gpt-oss-120b**: 117B parameters for high-memory configurations

Both use mixture-of-experts (MoE) architecture with 4-bit quantization, delivering excellent performance on Apple silicon.
*/}

### Legacy and Coding Lists

Superseded models stay installable from the Legacy list: Qwen3 0.6B (0.35GB), Qwen3.5 0.8B (0.65GB), Qwen3.6 27B (16.1GB) and 35B-A3B (20.4GB), Qwen3.5 122B-A10B (69.6GB), and Gemma 4 E2B (2.7GB text-only, or 4.4GB), E4B (6.6GB), 12B (8.9GB), and 31B (22.4GB).

The Coding list holds Qwen3.5 9B, Bonsai 2.5 27B, Qwen3.8 27B, and Qwen4 35B-A3B in all three builds. With the [LLM Server](/posts/enigmus-1-3-llm-server) on, an external coding agent uses the loaded model through an OpenAI-compatible `/v1` endpoint. Agents send long prompts full of code, so coding takes more compute and memory than chat.

## Models by Device Memory

Enigmus runs on any Apple silicon Mac with macOS 14 Sonoma or later, and on iPhone 13 or newer and iPads with an A14 or M1 chip or later, on iOS 17 or later.

The binding constraint is unified memory: the weights plus the KV cache must fit alongside the OS and other apps, and token throughput then scales with memory bandwidth. Enigmus declares Apple's Increased Memory Limit entitlement, which raises the per-app memory cap on devices that support it. The same limits apply on Mac, iPhone, and iPad:

| Memory | Main-list models added |
|---|---|
| 4GB (iPhone 13 and 13 mini, A14 and A15 iPads) | Bonsai 2 2B, Qwen3.5 2B |
| 6-8GB | Bonsai 2 4B and 9B, Qwen3.5 4B |
| 12-16GB | Qwen3.5 9B, Bonsai 2.5 27B |
| 24GB (Mac) | Qwen4 35B-A3B oQ3e |
| 32GB (Mac) | Qwen3.8 27B, Qwen4 35B-A3B oQ4e, Gemma 4 26B A4B |
| 48GB (Mac) | Qwen4 35B-A3B oQ6e |

## Fully Offline After Model Download

Bonsai 2 2B ships inside the app, so Enigmus works offline from first launch. Other models are fetched once, as static weight files from public Hugging Face repositories (MLX Community's, and PrismML's for Bonsai), and stored locally. After that, tokenization, inference, and decoding all run in-process, with no server to call, and chats work the same in airplane mode.

Enigmus goes online only for a model download the user starts, or, when the user turns on the web fetch tool, to fetch a page the model asks for. Tools are off by default.

## The Privacy Advantage

Unlike cloud AI services, Enigmus processes everything locally. For a question, an email draft, or a document:

1. The prompt is tokenized in the app's own memory
2. The model runs on Apple silicon via Metal, with no server round-trip
3. Tokens are generated and decoded locally, straight into the interface
4. Nothing is uploaded - there is no server endpoint to receive it

Privacy is a property of the architecture: data stays on the device. The [AI and privacy page](/ai-and-privacy) covers why that matters.

---

## Frequently Asked Questions

<details>
<summary><strong>What is MLX and why does Enigmus use it?</strong></summary>

MLX is Apple's open-source machine learning framework for Apple silicon. Arrays live in **unified memory**, so the CPU and GPU work on the same data without copies, which suits large language models on Mac, iPhone, and iPad. Enigmus uses it through the mlx-swift bindings.

*Sources: [Apple MLX Open Source](https://opensource.apple.com/projects/mlx/), [GitHub - ml-explore/mlx](https://github.com/ml-explore/mlx), [WWDC 2025 MLX Session](https://developer.apple.com/videos/play/wwdc2025/298/)*

</details>

<details>
<summary><strong>What hardware does Enigmus need?</strong></summary>

- **Mac**: Any Mac with Apple silicon (M1 or newer) on macOS 14 Sonoma or later
- **iPhone**: iPhone 13 or newer, on iOS 17 or later
- **iPad**: A14 or later, or M1 or later, on iPadOS 17 or later

Every supported device runs the bundled Bonsai 2 2B. More memory adds larger models, from Bonsai 2 9B at 6GB and Bonsai 2.5 27B at 12GB up to Qwen4 35B-A3B in its largest build on a 48GB Mac; the table under Models by Device Memory has the full list. The M5+ chips with Neural Accelerators run inference fastest, thanks to dedicated matrix multiplication hardware in the GPU.

*Sources: [MLX Documentation](https://ml-explore.github.io/mlx/build/html/index.html), [GitHub - ml-explore/mlx-swift](https://github.com/ml-explore/mlx-swift), [Apple M5 Neural Accelerators](https://machinelearning.apple.com/research/exploring-llms-mlx-m5)*

</details>

<details>
<summary><strong>What is Bonsai, and how does a 27B model fit in 8.6GB?</strong></summary>

Bonsai is PrismML's family of **ternary** models, under the Apache 2.0 license. Each weight is -1, 0, or +1, with one FP16 scale per group of 128 weights. MLX stores them in its 2-bit format at about 2.25 bits per weight including scales, against 16 for the original model and about 4.5 for a 4-bit build. Bonsai 2.5 27B's text weights take about 7.7GB of memory, so it runs on a 16GB Mac or a 12GB iPhone or iPad, where the 4-bit Qwen3.8 27B needs a 32GB Mac.

PrismML reports the 27B's tool-calling average at 77.2 against 77.7 for the full-precision model. The loss grows at smaller sizes: on PrismML's knowledge scores, Bonsai trails its base model by 2.8 points at 27B and by 17.1 at 2B.

*Sources: [Introducing Ternary Bonsai 2 | PrismML](https://prismml.com/news/bonsai-2-family), [prism-ml/Ternary-Bonsai-2.5-27B on Hugging Face](https://huggingface.co/prism-ml/Ternary-Bonsai-2.5-27B-GGUF)*

</details>

<details>
<summary><strong>Which Qwen and Gemma models does Enigmus run?</strong></summary>

From Alibaba, **Qwen3.5** 2B, 4B, and 9B, **Qwen3.8** 27B, and **Qwen4** 35B-A3B: models with a 256K-token context window and a thinking toggle. From Google, **Gemma 4 26B A4B**, an MoE with 4B active parameters. Gemma 4 E2B, E4B, 12B, and 31B, Qwen3 0.6B, Qwen3.5 0.8B and 122B-A10B, and Qwen3.6 27B and 35B-A3B stay installable from the Legacy list.

*Sources: [Qwen/Qwen3.5-9B](https://huggingface.co/Qwen/Qwen3.5-9B), [Qwen/Qwen4-35B-A3B](https://huggingface.co/Qwen/Qwen4-35B-A3B), [Qwen/Qwen3.8-27B](https://huggingface.co/Qwen/Qwen3.8-27B), [Gemma 4 announcement | Google](https://blog.google/innovation-and-ai/technology/developers-tools/gemma-4/), [Gemma 4 model card](https://ai.google.dev/gemma/docs/core/model_card_4)*

</details>

<details>
<summary><strong>Does data stay private with Enigmus?</strong></summary>

**Yes.** Enigmus processes everything on the device with MLX:

1. **No cloud connection**: Once a model is downloaded, Enigmus works offline
2. **No data transmission**: Prompts, documents, and conversations stay on the Mac, iPhone, or iPad
3. **No telemetry**: No usage data or analytics are collected
4. **Local ownership**: Everything stays in local storage under user control

Cloud AI services such as ChatGPT or Claude process data on remote servers. In Enigmus, privacy is architecture, not policy.

*Sources: [MLX Unified Memory Model](https://ml-explore.github.io/mlx/build/html/unified_memory.html), [On-device ML with MLX Swift](https://www.swift.org/blog/mlx-swift/)*

</details>
