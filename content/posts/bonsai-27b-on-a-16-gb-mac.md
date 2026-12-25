---
title: "A 27B model on a 16 GB Mac: it finished 200 questions, the 9B only 115"
date: 2026-12-25T12:00:00Z
image: /images/bonsai-27b-on-a-16-gb-mac-cover.webp
image_alt: "Two grids of 200 squares, one square per question, for two models on a 16 GB Mac. Bonsai 2.5 27B, 8.6 GB: 121 right, 79 wrong, 0 with no answer. Qwen3.5 9B, 6.0 GB: 80 right, 35 wrong, 85 with no answer."
categories: ["Bonsai", "Qwen", "MLX", "benchmarks"]
featured: false
draft: true
---

If hair grows six inches a year, how many building blocks does each tiny coil of protein inside it add every second? The answer is 32, and Qwen3.5 9B worked it out. "The result is very clearly around 32," it wrote. Then it started to doubt itself. Could a year mean 360 days? It did the sum again and got a number ten times too small. "Where did the extra factor of 10 come from in my head just now?" it wrote. On the next line it ran out of room, without a final answer.

Bonsai 2.5 27B got the same question on the same laptop. It answered 32 in 108 seconds and stopped.

That was one of 200 multiple-choice exam questions given to two models on the same 2021 MacBook Pro with 16 GB of memory. Qwen left 85 of them unfinished. Bonsai answered all 200 and got 121 right, against 80 for Qwen.

The surprise is that Bonsai runs on that laptop at all. The B in a model's name stands for billion: a 27B model is built from 27 billion numbers, called weights, and a 9B from 9 billion. More weights usually make a model more capable, but they all have to fit in memory. The model Bonsai is made from is a 20.4 GB download even in its usual compressed form, and Enigmus lists it only for Macs with 32 GB. Bonsai squeezes it into 8.6 GB by letting each weight be one of just three values.

The short version: pick Bonsai for hard questions when a wait of a minute or two is fine, and the 9B for quick chat or when other apps need the memory. The rest of this post covers how Bonsai works and what it costs.

## Three values per weight

Weights are normally stored in 16 bits each. The usual compressed form, called 4-bit, rounds every weight to one of 16 values and usually loses little by it.

Bonsai, from a company called PrismML, goes much further. Every weight is -1, 0 or +1, and each group of 128 weights shares one number that sets their size. Models like this are called ternary.

The trouble with rounding that hard is the odd very large weight, which three small values can't describe. So Bonsai first mixes the weights in blocks of 1,024, a step called a Hadamard rotation. It is like stirring a spoonful of salt into a pot of soup: the large value spreads thinly over the others, and three values fit better.

## 200 questions, one laptop

The makers of a squeezed model usually compare it with its full-size original. Someone with a 16 GB Mac has a different choice to make: a big model squeezed hard, or a smaller one squeezed gently?

Both models got the same 200 multiple-choice questions, drawn at random before either had run. Half came from [MMLU-Pro](https://huggingface.co/datasets/TIGER-Lab/MMLU-Pro) and half from [SuperGPQA](https://huggingface.co/datasets/m-a-p/SuperGPQA), which is graduate-level and harder. With ten options each, guessing gets about 20 right.

| | Bonsai 2.5 27B | Qwen3.5 9B, 4-bit |
|---|---|---|
| **Right answers** | **121 of 200** | **80 of 200** |
| MMLU-Pro | 73 of 100 | 57 of 100 |
| SuperGPQA | 48 of 100 | 23 of 100 |
| Wrong answers | 79 | 35 |
| No answer | 0 | 85 |

Enigmus stops a reply at a set length. A reply cut off there counted as no answer, even if the right option was somewhere in its working. Counting every reply where the last option it mentioned was the right one would take Qwen to 104 at most, still behind Bonsai's 121.

Bonsai leads by 20.5 percentage points. With 200 questions, the margin of error puts the real gap somewhere between 13.5 and 27.5, so it isn't luck.

It isn't proof that Bonsai knows more, either. On the 115 questions where both gave an answer, Qwen got 80 right and Bonsai got 78. So Bonsai did not win by giving better answers. It won because Qwen never finished 85 of the questions.

**How it was run.** The Mac was an M1 Pro with 16 GB, with the App Store version of Enigmus 1.4.0, its own settings for each model, and thinking turned on. The questions went in through the [LLM Server](/posts/enigmus-1-3-llm-server), once each. Both question sets are public, so either model may have seen some of them in training. And these are exam questions: they say nothing about how well either model writes an email or fixes a bug.

## The word "wait" is in all 85 unfinished answers

Both models think before they answer: they write out their working first, and then the reply. The word to look for is "wait", because that is what they write when they start to doubt themselves.

In the reply itself, Qwen wrote "wait" every time it failed to finish, and in only 13 of the 115 replies it did finish. Bonsai wrote it in one reply out of 200. Bonsai doubts itself too, but it does that while thinking, and then it stops. Length plays a part, since a longer reply has more room for any word.

The trouble begins where the thinking ends, because Enigmus limits how long a model can think. Models read and write in tokens, which are words or pieces of words, and both of these get 1,024 tokens to think. When one uses them up, Enigmus ends the thinking for it, with a sentence borrowed from Qwen: "Considering the limited time by the user, I have to give the solution based on the thinking directly now." What should follow is the answer.

Bonsai reached that point on 128 questions, and answered every time, typically within about 80 more tokens. Qwen reached it on 196. In 85 of those it went on checking its own work in the space meant for the answer, until it hit the 4,096-token limit on a whole reply. Most of them were science, engineering or maths questions: 59 of the 85, from 110 of the 200.

**Always answering has a price too.** On the 115 questions both finished, they were wrong about equally often: 37 times for Bonsai, 35 for Qwen. On the 85 Qwen left open, Bonsai got 43 right and 42 wrong, and nothing in a wrong answer says that it is one.

**Twice the room barely helped.** The 4,096-token limit is the default in Enigmus, not Qwen's own, so Qwen got the 85 questions again with 8,192 tokens, the most the settings in Enigmus offer. These were fresh attempts, not the old replies carried on. It answered 11 and got 9 right. The other 74 ran out of room again, typically after about four and a half minutes, and every one of them had a "wait" in it. The hair question was among them.

That takes Qwen to 89 of 200, still 32 behind Bonsai. The table above keeps the first run, where both models had the same limit.

**Two things this test can't show** are whether Qwen would do better with unlimited thinking, and whether ternary weights have anything to do with Bonsai stopping. Bonsai is made from a newer model, Qwen3.8, which may simply wrap up better.

## The fast model took just as long

On paper the 9B is far quicker. Over 200 questions, it finished 12 minutes later.

| On the 16 GB M1 Pro | Bonsai 2.5 27B | Qwen3.5 9B, 4-bit |
|---|---|---|
| First words, median | 4.8 s | 1.6 s |
| Writing speed | 12.4 tokens/s | 30.9 tokens/s |
| Median question | 91 s | 72 s |
| Tokens written, all 200 | 195,000 | 534,000 |
| All 200 questions | 4.7 hours | 4.9 hours |
| Peak memory, median | 8.7 GB | 5.7 GB |

Qwen writes two and a half times as fast, and it wrote 2.7 times as much. Tokens per second is the number everyone quotes for local models, and here it did not predict which one would finish first.

Bonsai still asks for patience. The median answer took a minute and a half, and 86% of what it wrote was thinking. Turning the thinking off is no shortcut: on 15 easier questions it took longer, because Bonsai worked everything out in the answer instead.

**Long documents are the weak spot.** Bonsai took 112 seconds to read a prompt of 6,800 tokens, roughly ten pages, before it wrote a word.

**Memory is tight but workable.** 8.7 GB is more than half of a 16 GB Mac. The Bonsai run went on for nearly five hours without an error, but it is best not to share the Mac with other heavy apps.

## The tests that disagree

**An independent test points the other way.** [On an NVIDIA Jetson board](https://github.com/ArmanJR/PrismML-Bonsai-vs-Qwen3.5-Benchmark), over 98 questions, Qwen3.5 9B scored 90.2% and a ternary 27B scored 86.2%. That was an earlier Bonsai, both models had thinking turned off, and the author calls it "a quick experiment". So don't rely on one test, including this one.

**PrismML's own tests cover what this one didn't**, which is using tools and writing code. On [its card](https://huggingface.co/prism-ml/Ternary-Bonsai-2.5-27B-gguf), Bonsai 2.5 averages 77.2 across five tool-calling benchmarks, against 77.7 for the 53.8 GB original. It loses more on long coding tasks: 54.2 against 60.5.

## Where Enigmus lands

**Pick Bonsai 2.5 27B** on a 16 GB Mac for hard questions, above all in science and maths, when a minute or two of waiting is fine and the Mac isn't busy with much else. Check anything that matters, since four in ten of its answers here were wrong. In the thinking menu, leave it on Deep thinking or Thinking. PrismML says the lowest setting, Brief thinking, isn't supported and behaves much like the highest.

**Pick Qwen3.5 9B** to keep 3 GB of memory free for other apps, or for quick chat: it started writing three times sooner here, and it writes two and a half times as fast. This test didn't cover everyday chat, though. When it did finish, it was right as often as Bonsai.

**Skip the 27B for long documents** on an older Mac like this one. The wait before the first word grows with the length of the prompt. For phones and tablets, [this guide](/posts/which-model-on-which-iphone-and-ipad) goes through which model fits which device.

**With 32 GB of memory**, the model Bonsai is made from is within reach. [Qwen3.8-27B on a Mac](/posts/qwen38-27b-on-a-mac) covers what it costs to run.

What would change this advice is an independent test of Bonsai 2.5 on real coding work.

## The four Bonsais in Enigmus

The 2B, 4B and 9B are called Bonsai 2 and are made from Qwen3.5. The 27B is Bonsai 2.5.

| | 2B | 4B | 9B | 27B |
|---|---|---|---|---|
| File size | 0.55 | 1.9 | 3.6 | 8.6 |
| Loaded | 0.5 | 1.2 | 2.6 | 7.7 |
| Device | 4 | 6 | 6 | 12 |
| Score | 38.5 | 56.7 | 64.0 | 80.5 |

The first three rows are in GB: the download, the memory the loaded model takes, and the smallest device memory Enigmus allows it on. The 27B fits a 12 GB iPhone by that rule, but its speed there hasn't been measured.

The scores are out of 100. They are Enigmus's own estimates, mostly from the makers' published numbers, and can't be compared with the 200-question test. The thinking limit is 64 tokens for the 2B, 384 for the 4B, and 1,024 for the 9B and 27B.

**Why the size differs from page to page.** PrismML [advertises 5.93 GB](https://huggingface.co/prism-ml/Ternary-Bonsai-2.5-27B-gguf) and Enigmus downloads 8.6 GB. The weights are the same. PrismML's file packs them more tightly than MLX, the Apple library Enigmus runs on, and the Enigmus download also includes 0.9 GB for reading images, which Enigmus doesn't load.

**The 2B needs no download.** It [comes inside the app](/posts/enigmus-1-4-tools-and-bonsai). It is too small to trust on facts, but good with tools: in Enigmus's tests it made the expected call 80 times out of 80.

## Getting it

The 2B is already in Enigmus. The other three are in the model list, on devices with enough memory to run them.

[Enigmus on the App Store, for iPhone and iPad](https://apps.apple.com/us/app/enigmus/id6771532268)

[Enigmus on the Mac App Store](https://apps.apple.com/us/app/enigmus/id6771532268?platform=mac)
