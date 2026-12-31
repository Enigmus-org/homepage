---
title: "Memory decides: Choosing a local LLM model for iPhone and iPad"
date: 2026-12-26T12:00:00Z
description: "Which local LLM to run on each iPhone and iPad, by memory size from 4 to 16 GB: one pick per device, with scores, speeds and how Enigmus checks what fits in RAM."
image: /images/memory-decides-cover.webp
image_alt: "Three cards, one per device memory size, each naming the pick for that memory size: 4 GB, Qwen 3.5 2B, for iPhone 13, 13 mini, SE 3 and iPad 10th gen; 6 to 8 GB, Qwen 3.5 4B, for iPhone 14, 15, 16 and iPad Air M1 to M3; 12 to 16 GB, Bonsai 2.5 27B, for iPhone Air, 18 Pro, Duo and iPad Pro M5."
categories: ["MLX", "Models", "iPhone", "iPad"]
featured: false
draft: false
---

Enigmus runs large language models (LLMs) entirely on the device, so the device's memory (RAM) decides which models it can run. On a Mac the limit is loose: the model and its conversation may grow until all but 2.5 GB is in use, and macOS can fall back on swap. On an iPhone it is strict. iOS gives every app a memory ceiling and closes an app that goes over it without warning, so a model has to fit under that ceiling with room left for the conversation.

The model list in Enigmus checks this on each device and suggests one download: the largest that fits. At 4, 12 and 16 GB that suggestion is also the model to run. At 6 and 8 GB it is not: Qwen 3.5 4B, a smaller download than the suggested Bonsai 2 9B, scores 6 points higher, answers 47% faster and scores almost twice as high on tool calls, which let a model use a search or a calculator. This post gives one pick per memory size and the numbers behind each.

## The pick for each iPhone and iPad

| Memory | Devices | Pick |
| :-- | :-- | :-- |
| 4 GB | iPhone 13, 13 mini, SE (3rd gen); iPad (10th gen), iPad Air (4th gen), iPad mini (6th gen) | Qwen 3.5 2B |
| 6 GB | iPhone 13 Pro, 13 Pro Max, 14, 14 Plus, 14 Pro, 14 Pro Max, 15, 15 Plus; iPad (A16) | Qwen 3.5 4B |
| 8 GB | iPhone 15 Pro, 15 Pro Max, 16, 16 Plus, 16 Pro, 16 Pro Max, 16e, 17, 17e; iPad mini (A17 Pro), iPad Air M1 to M3, iPad Pro M1, M2 and M4 up to 512 GB | Qwen 3.5 4B |
| 12 GB | iPhone Air, 17 Pro, 17 Pro Max, 18 Pro, 18 Pro Max, iPhone Duo; iPad mini (A20 Pro), iPad Air M4, iPad Pro M5 up to 512 GB | Bonsai 2.5 27B |
| 16 GB | iPad Pro M1, M2, M4 and M5 with 1 or 2 TB | Bonsai 2.5 27B |

Apple does not publish iPhone memory and lists it only for some iPads, the [iPad Air M4](https://support.apple.com/en-us/126471) and [iPad Pro M5](https://www.apple.com/ipad-pro/specs/) among them. The other figures come from Xcode and teardown reports, as collected by [9to5Mac](https://9to5mac.com/2023/11/18/iphone-ram-list/) and MacRumors for the [iPhone 17 and 18 Pro lines](https://www.macrumors.com/2026/09/10/iphone-18-pro-max-battery-capacities-ram/), the [iPhone 17e](https://www.macrumors.com/2026/03/05/iphone-17e-has-8gb-of-ram/) and the [iPhone Duo and iPad mini (A20 Pro)](https://www.macrumors.com/2026/10/29/new-apple-tv-4k-ipad-mini-ram-amounts/). [EveryMac](https://everymac.com/systems/apple/ipad/index-ipad-specs.html) lists every iPad.

## Why each pick

Two numbers carry most of each pick. The score is the one the model list shows under each model: 0 is guessing and 100 is perfect. It averages knowledge and reasoning, instruction following, code and tool calls, from the model makers' card benchmarks, adjusted for the 2- or 4-bit download. Tapping a score opens the model card with all four parts. A gap of one or two points decides nothing; a gap of ten does.

Speed is tokens per second on a 16 GB M1 Pro Mac, so it compares the models with each other, not with a phone. For scale, an adult reads about 238 words a minute ([Brysbaert, 2019](https://doi.org/10.1016/j.jml.2019.104047)), roughly 5 tokens a second, so on the Mac even the slowest model here writes faster than a person reads.

**4 GB: download [Qwen 3.5 2B](https://huggingface.co/mlx-community/Qwen3.5-2B-4bit), the model list's suggestion.** It scores 37.7 against 27.3 for [Bonsai 2 2B](/posts/enigmus-1-4-tools-and-bonsai), the model already in the app, at about the same speed. The two tie on instruction following and code (41.3 and 37.8 each); Qwen 3.5 2B leads on knowledge and reasoning (22.8 against 13.4) and on tool calls (48.8 against 16.9), which also makes it the 4 GB model for the [Enigmus LLM Server](/posts/enigmus-1-3-llm-server). The cost is memory: it takes twice what Bonsai 2 2B takes, and on a 4 GB device that memory is what limits the conversation. On an iPhone 13 it leaves room for a prompt of 74,548 tokens against 113,473, so Bonsai 2 2B, which needs no download, stays the model for a document longer than that. Both score low on knowledge and reasoning, so any fact either one states needs checking.

**6 and 8 GB: download [Qwen 3.5 4B](https://huggingface.co/mlx-community/Qwen3.5-4B-4bit).** It scores 63.0 against 56.9 for Bonsai 2 9B, the model list's suggestion, and answers 47% faster on the Mac. Its strength is tool calls, where it comes within a point of the 27B (79.9 against 80.6) and almost doubles Bonsai 2 9B (40.6). On knowledge and reasoning it scores 57.2, so it does best when a tool or the conversation supplies the facts. For code without tools, Bonsai 2 9B is the stronger model (65.6 against 55.8), at about a third less speed.

**12 and 16 GB: download [Bonsai 2.5 27B](https://huggingface.co/prism-ml/Ternary-Bonsai-2.5-27B-mlx-2bit) for hard questions, Qwen 3.5 9B for quick ones.** Bonsai 2.5 27B is also the model list's suggestion, and the strongest model that fits an iPhone or iPad: it scores 77.2, 8.2 points above Qwen 3.5 9B. It has the best score of the seven in all four parts, though only by 0.7 on tool calls, where Qwen 3.5 4B scores 79.9. It is also the slowest, at 13.4 tokens per second on the Mac against 34.1 for Qwen 3.5 9B (score 69.0), which makes the 9B the model for quick back-and-forth. Even the 27B leaves 1.9 GB for the conversation on a 12 GB iPhone, by the app's own memory plan.

## What the model list's badge means

The model list reads the device memory at launch, greys out every model that does not fit with "Not enough RAM", and marks the largest download that fits both memory and free storage as "Most capable download". It skips models already on the device, the bundled Bonsai 2 2B included. The badge ranks by download size, and download size is not the memory a model takes: Bonsai 2 9B downloads 3.6 GB, the most of any model that fits 6 and 8 GB, yet takes 2.38 GiB once loaded. So the badge points to the largest download a device can hold, which at 6 and 8 GB is not the model that serves best day to day.

## How Enigmus decides what fits

**The budget.** Enigmus takes the smaller of 80% of the device memory and the device memory minus 2 GB, and accepts a model if it takes at most five sixths of that. That gives a model budget of 1.67, 3.33, 5.00, 8.00 and 10.67 GB on 4, 6, 8, 12 and 16 GB devices. The last sixth is left for the conversation: the [Enigmus 1.2 post](/posts/enigmus-1-2-qwen-3-5-and-memory) covers how Enigmus manages that memory, and the [LiteRT-LM post](/posts/litert-lm-vs-mlx-swift) what a loaded-size number does and does not measure.

**One extra floor.** Qwen 3.5 9B fits the 8 GB budget on paper, but on an 8 GB iPhone it used 84% of the memory iOS allows the app and put the device under critical memory pressure after a single reply. Enigmus only offers it on devices with 9 GB or more, which in practice means 12 GB.

**Seven models fit.** The other five on the Main list (Gemma 4 26B A4B, Qwen 3.8 27B, and Qwen4 35B A3B in three sizes) need 15.5 GB or more. They run on the Mac only, and the model list on iPhone and iPad leaves them out.

| Model | Size checked | Score | Fits from |
| :-- | :-- | :-- | :-- |
| Bonsai 2 2B | 0.55 download | 27.3 | 4 GB |
| **Qwen 3.5 2B** | 0.99 loaded | 37.7 | 4 GB |
| Bonsai 2 4B | 1.9 download | 43.2 | 6 GB |
| Bonsai 2 9B | 2.38 loaded | 56.9 | 6 GB |
| **Qwen 3.5 4B** | 3.1 download | 63.0 | 6 GB |
| Qwen 3.5 9B | 4.77 loaded | 69.0 | 12 GB |
| **Bonsai 2.5 27B** | 7.15 loaded | 77.2 | 12 GB |

Size checked is the number Enigmus compares with the budget above: the loaded size where it has been measured, the download size otherwise. The picks are in bold. All seven can call tools, which the LLM Server needs for coding agents such as [Pi](/posts/pi-coding-agent-on-enigmus).

**Speed.** Every model ran through the LLM Server of Enigmus 1.4.0 on a 16 GB M1 Pro, with the same short prompt and a 32-token answer. iPhones and iPads run the same models more slowly, and whether they keep the same order is not measured yet.

| Model | Tokens per second, M1 Pro |
| :-- | :-- |
| Qwen 3.5 2B | 118.4 |
| Bonsai 2 2B | 115.7 |
| Bonsai 2 4B | 61.5 |
| Qwen 3.5 4B | 58.1 |
| Bonsai 2 9B | 39.5 |
| Qwen 3.5 9B | 34.1 |
| Bonsai 2.5 27B | 13.4 |

## Where Enigmus lands

The model list's suggestion is the right pick at 4, 12 and 16 GB. At 6 and 8 GB it is not: Qwen 3.5 4B, a smaller download, scores higher than the suggested Bonsai 2 9B, answers faster and is far better at tool calls.

The fit behind each pick matches the app exactly; the rest is less certain. Scores come from the model makers' cards and speeds from a Mac, so speeds measured on iPhones and iPads, and quality measured inside Enigmus, could move a pick, and this post will change with them. The first number to measure is Bonsai 2.5 27B on a 12 GB iPhone: it is the slowest pick, and the one a phone is most likely to change.

## Questions

### Which model should run on the iPhone 18?

The iPhone 18 Pro and 18 Pro Max have 12 GB, so the pick is Bonsai 2.5 27B for hard questions and Qwen 3.5 9B for quick ones. The base iPhone 18 is not out yet: reports place it in spring 2027, and [most give it 12 GB](https://appleinsider.com/articles/26/01/23/what-to-expect-from-the-spring-2027-iphone-18-a20-12gb-of-ram-and-more), which would make the pick the same. If it ships with 9 GB instead, its model budget is 5.83 GB: Qwen 3.5 9B fits and clears its 9 GB floor, Bonsai 2.5 27B does not, and Qwen 3.5 9B becomes the pick.

### Which model should run on an iPad mini?

It depends on the generation, since each has a different amount of memory. The model name is in Settings > General > About.

- iPad mini (6th gen, A15), 4 GB: Qwen 3.5 2B.
- iPad mini (A17 Pro), 8 GB: Qwen 3.5 4B.
- iPad mini (A20 Pro), 12 GB: Bonsai 2.5 27B for hard questions, Qwen 3.5 9B for quick ones.

Earlier iPad mini models have an A12 chip or older, below the A14 that Enigmus needs.

## Getting it

Enigmus runs on iPhone, iPad and Mac. Bonsai 2 2B comes with the app; every other model downloads from the model list, which shows each model's score under its name.

<IPhoneFrame
  src="/images/memory-decides-model-list"
  alt="The Enigmus model list on a 12 GB iPhone 17 Pro: RAM 12.00 GB, the bundled Bonsai 2 2B installed with a score of 27.3, and Qwen 3.5 2B, Bonsai 2 4B, Qwen 3.5 4B and Bonsai 2 9B available to install, each with its score and download size"
  height={2609}
  dark={true}
  sizes="(min-width: 768px) 280px, 240px"
  className="relative mb-10 mt-2 w-[240px] md:w-[280px]"
/>

[Enigmus on the App Store, for iPhone and iPad](https://apps.apple.com/us/app/enigmus/id6771532268)

[Enigmus on the Mac App Store](https://apps.apple.com/us/app/enigmus/id6771532268?platform=mac)
