---
title: "One sentence, 4x the wait: Qwen3.8-27B on a Mac"
date: 2026-12-22T12:00:00Z
image: /images/qwen38-27b-on-a-mac-cover.webp
image_alt: "Bar chart of the seconds Qwen3.8-27B takes to reach the first word of its answer at each reasoning_effort setting on Alibaba's API, thinking included: 65.7 s at xhigh (Deep thinking, Qwen's default), 16.7 s at medium (Thinking), 11.7 s at low (Brief thinking) and 4.3 s with thinking off (Fast), from Artificial Analysis"
categories: ["Qwen", "MLX", "benchmarks"]
featured: false
draft: true
---

Qwen3.8-27B has the highest score in Enigmus's model list, and Qwen's default makes it think as hard as it can before it answers. Simon Willison [found out what that costs](https://simonwillison.net/2026/Aug/16/qwen-38-27b/) when he asked it for his usual drawing of a pelican on a bicycle. It took 21 minutes, "using 22,276 reasoning tokens to produce 3,223 tokens of output". With reasoning off, the same prompt took 137 seconds. He ran LM Studio's 17 GB Q4_K_M build, on either a 128 GB M5 Max MacBook Pro or an NVIDIA DGX Spark.

Qwen3.8-27B is a dense 27-billion-parameter model from Alibaba's Qwen team, released in August 2026 under Apache 2.0. Its `reasoning_effort` setting controls how hard it thinks, and Enigmus offers it in the chat's thinking menu and in its LLM Server. This post covers what that setting actually does, what the model costs on a Mac in speed and memory, and when another model is the better pick: Qwen3.6-35B-A3B, the same 20.4 GB download, or Bonsai 2.5 27B, a [ternary build](/technology) of this same model at 8.6 GB. Memory figures are binary gigabytes, the way Apple counts a Mac's RAM, and download sizes are decimal.

## Above the 122B at a third of the download

Enigmus rates each model in its list on intelligence, instruction following, code and tools, mostly from the producers' published numbers. Qwen3.8-27B leads with an average of 82.4. Second is Bonsai 2.5 27B at 80.5, and third is Qwen3.5-122B-A10B at 78.0, a 69.6 GB download that needs a 128 GB Mac.

Independent testing agrees. At launch, Artificial Analysis gave it 52 on its Intelligence Index, and Willison [put that in context](https://simonwillison.net/2026/Aug/17/qwen-38-27b-scores-52/): "That's the same score as GPT-5.6 Luna (max), and just one point behind GLM-5.2 (max) and DeepSeek V4 Pro 0813 (max)". The GLM has 753 billion parameters and the DeepSeek 1.7 trillion.

On Qwen's [model card](https://huggingface.co/Qwen/Qwen3.8-27B), the biggest gains over Qwen3.6-27B, the model it replaces, are on agent and coding tasks:

| Benchmark (Qwen's numbers) | Qwen3.6 27B | Qwen3.8 27B |
|---|---|---|
| SWE-bench Pro | 53.5 | 61.7 |
| Terminal Bench 2.1 | 63.4 | 73.0 |
| LiveCodeBench v6 | 83.9 | 90.3 |
| IFBench | 69.1 | 79.5 |
| GPQA Diamond | 87.8 | 89.2 |

These are Qwen's numbers for the full-size model. Enigmus runs [Qwen3.8-27B-OptiQ-4bit](https://huggingface.co/mlx-community/Qwen3.8-27B-OptiQ-4bit), a mixed build that keeps more than half its layers, the most sensitive ones, at 8 bits and the rest at 4. Its card gives no full-precision baseline, so how much it loses is not known. Enigmus's own memory and speed figures come from this exact build; the rest come from other builds.

Loading it took no new model code, because it uses the Qwen3.5 architecture that Enigmus already runs. Three of every four of its 64 layers are Gated DeltaNet layers, which keep a fixed-size state. Only the other 16, full attention layers, keep a per-token cache, which matters for memory below.

## The thinking dial is one sentence

`reasoning_effort` sounds like a token budget, but it is a line of prompt text. The chat template is the file that turns a conversation into the text the model reads, and in `chat_template.jinja` the setting is handled like this:

```jinja
{%- if resolved_reasoning_effort == 'xhigh' %}
    {%- set reasoning_instructions = 'Reasoning effort is set to xhigh. Please think carefully through the task, validate key assumptions, consider plausible alternatives, and prioritize correctness, consistency, and clarity in the final answer.' %}
{%- elif resolved_reasoning_effort == 'low' %}
    {%- set reasoning_instructions = 'Reasoning effort is set to low. Keep your thinking brief and focused, moving directly to the conclusion without unnecessary elaboration.' %}
{%- endif %}
```

`xhigh` puts one sentence at the top of the system turn, `low` puts another, and `medium` adds nothing. No token limit is set anywhere. The model is asked to think less, and nothing stops it if it doesn't.

The model does listen. [Artificial Analysis](https://artificialanalysis.ai/models/qwen3-8-27b) measures how long each setting takes to reach the first word of the answer on Alibaba's own servers, thinking time included (figures read on December 22, 2026):

| Setting (Enigmus menu) | First word of the answer | Against thinking off |
|---|---|---|
| `xhigh`, Qwen's default (Deep thinking) | 65.7 s | 15x |
| `medium` (Thinking) | 16.7 s | 3.9x |
| `low` (Brief thinking) | 11.7 s | 2.7x |
| thinking off (Fast) | 4.3 s | 1x |

In those tests, Qwen's default takes about four times as long as `medium` to start answering, and between five and six times as long as `low`.

Those servers write 71 to 76 tokens per second. On an M4 Max, Enigmus's tests measured this build at 22 to 24 without MTP (multi-token prediction, explained below). At 23 tokens per second, the pelican's 22,276 reasoning tokens alone would take about 16 minutes before the first word of the answer.

**What the thinking buys.** Accuracy, on some tasks. Willison [tested](https://simonwillison.net/2026/Oct/4/qwen38-addition-in-words/) whether the model, on a DGX Spark, could add two numbers and write the result in English words. With reasoning off it got 23.57% right, down to 6.44% on the longest numbers. With `medium`, "It got the right answer in 167 out of 169 attempts". He did not run `xhigh` on that task.

On Artificial Analysis's launch index, as [Qubrid recorded it](https://www.qubrid.com/blog/qwen38-27b-benchmarks-official-and-independent-results), the model scored 52 at `xhigh`, 44 at `medium` and 35 with thinking off. On those figures, `medium` gives up 8 points for a quarter of the wait.

For agents, Qwen's card adds a counterpoint: "lower reasoning effort does not always reduce overall task completion time". A model that thinks too little can fail a step and have to retry it.

**Willison's advice.** After the pelican, he wrote: "My strong recommendation: ignore that default. Run Qwen 3.8 27B on low or even no reasoning levels at first." The advice counts for more on a Mac, where each thinking token takes about three times as long as on Alibaba's servers.

**In Enigmus.** On the Mac, a new chat with this model starts on Thinking (`medium`), not the template's `xhigh`, with no cap on thinking tokens. Brief thinking and Fast follow the advice further, and Deep thinking is one pick away. A pick made in a new, empty chat becomes the default for later chats. Inside an existing chat, it changes only that chat.

Over the [LLM Server](/posts/enigmus-1-3-llm-server), a request sets the level with `reasoning_effort`: `low`, `medium`, `xhigh`, or `none` for no thinking. OpenAI's `minimal` and `high` map to `low` and `xhigh`. A request that names no level gets no thinking, unless it offers tools. Enigmus has measured tool calls only with thinking on, so a request with tools always thinks, at `xhigh` if it names no level. A coding agent set up as in the [Pi post](/posts/pi-coding-agent-on-enigmus) has to send `reasoning_effort` itself to follow the advice.

## 18 GB read for every token

A dense model reads almost all of its weights for every token it writes, 18.1 GB for the OptiQ build, so a Mac's memory bandwidth caps its speed. The table divides Apple's published bandwidth by the weights, 19.4 GB in the decimal units Apple uses. This is arithmetic, not a measurement, and without MTP real speeds land below it.

| Mac chip | Memory bandwidth (Apple) | Ceiling, tokens per second |
|---|---|---|
| M4 | 120 GB/s | 6.2 |
| M6, 32 GB | 170 GB/s | 8.8 |
| M1 Pro | 200 GB/s | 10.3 |
| M4 Pro | 273 GB/s | 14.1 |
| M5 Pro | 307 GB/s | 15.8 |
| M1 Max | 400 GB/s | 20.6 |
| M4 Max | 410-546 GB/s | 21.1-28.1 |
| M5 Max | 460-614 GB/s | 23.7-31.6 |

The bandwidth figures come from Apple's newsroom posts for the [M1 Pro and M1 Max](https://www.apple.com/newsroom/2021/10/introducing-m1-pro-and-m1-max-the-most-powerful-chips-apple-has-ever-built/) and for the [M4, M4 Pro and M4 Max](https://www.apple.com/newsroom/2024/10/apple-introduces-m4-pro-and-m4-max/), from Apple's [M4 Max MacBook Pro specs](https://support.apple.com/en-us/121553) for its 410 GB/s version, and from Apple's [MacBook Pro spec page](https://www.apple.com/macbook-pro/specs/) for the M5 Pro, M5 Max and M6.

Measured runs fit under these ceilings. On an M4 Max, Enigmus's 22 to 24 tokens per second sit under the 40-core chip's 28.1, and [another run](https://github.com/Weschera/Qwen3.8-27B-oMLX-MTP-Mac) with a lighter 4-bit build in oMLX wrote 24.6.

On a 128 GB M5 Max, a [benchmark](https://jacar.es/en/omlx-benchmarks-memory-ceiling/) measured 30.6 after a 1,000-token prompt and 23.5 after a 32,000-token one, and a [second test](https://github.com/bluehawana/qwen4-35b-a3b-m5max-eval) measured 31.8. Both used 4-bit builds. mlx-community's plain one is 16.1 GB, and the 128 GB M5 Max comes only with the 614 GB/s chip, so its ceiling there is about 38. OptiQ reads a fifth more per token and should land somewhat lower.

**MTP lifts the ceiling.** Qwen trained this model with multi-token prediction (MTP): a small extra network guesses the next token, and the model checks the guess while writing its own, so one read of the weights can yield two tokens. On the Mac, Enigmus drafts with mlx-community's 239 MB drafter, which downloads with the model. On an M4 Max, Enigmus's tests measured 1.32 to 1.36 times the plain speed from a cool chip, about 29 to 33 tokens per second, and 1.13 times on a hot one. MTP turns on for this model once Enigmus's benchmark measures at least 1.05 times the plain speed on that Mac, and Settings > Chats has a switch for it.

The first M5 Max benchmark also ran Qwen3.6-35B-A3B, a mixture of experts (MoE): each token goes through about 3 billion of its 35 billion parameters, so it reads a small part of its weights per token. It is one blogger's test from September 2026, each figure the median of 3 runs, with oMLX 0.6.4 per its tables, greedy sampling and 256-token replies:

| M5 Max, 128 GB, one independent test | Qwen3.8 27B, 4-bit | Qwen3.6 35B-A3B, 8-bit |
|---|---|---|
| Tokens per second, after a 1K prompt | 30.6 | 92.1 |
| Tokens per second, after a 32K prompt | 23.5 | 77.9 |
| First token, 1K prompt | 1.1 s | 0.3 s |
| First token, 32K prompt | 65.5 s | 15.2 s |
| Score in Enigmus's model list | 82.4 | 75.3 |

The MoE ran an 8-bit build, about twice the size of the 4-bit one Enigmus downloads, and the dense model a lighter build than OptiQ. With Enigmus's builds, the gap would likely be wider.

Long prompts are the other cost. On that M5 Max, a 32K-token document took 65.5 seconds before any text appeared, against 15.2 for the MoE, and a smaller GPU takes longer. The LLM Server gives a request 600 seconds to read its prompt and start a streamed reply, and a reply that doesn't stream must finish within the same 600 seconds. At 23 tokens per second that is about 13,800 tokens, thinking included, too few for the pelican.

## Why 32 GB is the floor

Enigmus lists this model only on Macs with 32 GB or more. Its install rule keeps a model's weights under about two thirds of the Mac's RAM: 16 GB on a 24 GB Mac, too little for these 18.1 GB of text weights, and 21.3 GB on a 32 GB one. A smaller Mac can run Bonsai 2.5 27B, with 7.2 GB of weights. Once the model is loaded, Enigmus stops a reply when the app's memory reaches the Mac's RAM minus 2.5 GB, which leaves room for macOS: 29.5 GB on a 32 GB Mac.

**Each token of context takes 64 KB.** Each of the 16 attention layers stores 4 heads of 256 numbers for the keys and the same for the values, at 2 bytes a number: 16 x 4 x 256 x 2 x 2 bytes = 64 KB. The DeltaNet layers add a fixed 0.14 GB.

| Context | Cache | With the weights | Under 29.5 GB |
|---|---|---|---|
| 8K tokens | 0.6 GB | 18.7 GB | yes |
| 32K tokens | 2.1 GB | 20.2 GB | yes |
| 128K tokens | 8.1 GB | 26.2 GB | yes, 3 GB to spare |
| 262K tokens (native) | 16.1 GB | 34.2 GB | no |

The cache is not the whole cost. In the M5 Max benchmark, peak memory rose 5.8 GB between a 1K and a 32K prompt, almost three times the cache, because reading a long prompt needs working memory too. MTP adds its 0.2 GB drafter and reads the prompt in one piece rather than in chunks, so a long prompt makes one big spike. The 128K row is a best case.

Qwen3.6-35B-A3B caches 20 KB a token. Its full 262K context needs 5.1 GB, which with its 18.2 GB of weights comes to 23.2 GB, under the line on paper, with the same caveat about working memory.

**Thinking fills the same cache.** The pelican's 22,276 reasoning tokens would take 1.4 GB of cache, held until the reply ends. In a chat, Enigmus drops the reasoning from earlier answers before sending the conversation back to the model, so old thinking does not pile up.

## What Enigmus leaves on the table

**More guesses per round.** The fastest Qwen3.8 numbers online push MTP harder. The other M4 Max run guessed three tokens per round in oMLX, at temperature 0 with thinking off, and went from 24.6 to 48.0 tokens per second on prose and to 65.5 on code, or 53.3 and 72.1 with the Neural Engine reading the prompt. Enigmus guesses one token per round, the most MLX Swift allows for Qwen's MTP, so its gain stops near 1.4 times even at temperature 0.

**Vision.** Qwen3.8-27B can read images, and its 0.92 GB vision encoder is part of the 20.4 GB download. In Enigmus, both the chat and the LLM Server take only text for this model, so the encoder stays on disk.

## Where Enigmus lands

**Pick Qwen3.8-27B** on a Max chip: 22 to 24 tokens per second on an M4 Max, and 13 to 36% more with MTP, depending on how hot the chip runs. It fits coding, agents through the LLM Server, and questions where being right matters more than being quick. Start on Thinking, the default. Drop to Brief thinking or Fast for quick questions, and move up to Deep thinking when an answer comes back wrong.

**Pick Qwen3.6-35B-A3B instead** on a Pro chip or below, on a 32 GB Mac that also runs other apps, or for long documents. In the one Mac test that ran both, it wrote about three times faster and read a long prompt about four times faster, and it leaves more room for a long context in 32 GB. It scores about 7 points lower in Enigmus's model list.

**Pick Bonsai 2.5 27B** on a Mac with less than 32 GB, or when speed matters more than the last few points. It is this same model with ternary weights, an 8.6 GB download that fits a 16 GB Mac, and Enigmus's tests measured it at 36 to 38 tokens per second on an M4 Max. It caps thinking at 1,024 tokens, so even Deep thinking ends within about half a minute there. Its scores in Enigmus's list are estimates: 80.5 on average, ahead on tools and behind on intelligence and code.

**Skip Qwen3.8-27B** on a base M4 or M6, even with 32 GB. Their bandwidth caps it at 6 to 9 tokens per second, so the pelican's reasoning alone would take at least 40 minutes. Try Qwen3.6-35B-A3B there instead, which reads about 3 billion parameters per token, or Bonsai 2.5 27B, which reads less than half as much memory per token. No test this post draws on ran on these chips.

What would change this advice is more than one MTP guess per round in MLX Swift, and a measured speed on a Pro chip.

## Getting it

Qwen3.8-27B is in Enigmus's model list on Macs with 32 GB or more, under Main. Bonsai 2.5 27B is under Main too, on any Mac with 16 GB or more.

[Enigmus on the App Store, for iPhone and iPad](https://apps.apple.com/us/app/enigmus/id6771532268)

[Enigmus on the Mac App Store](https://apps.apple.com/us/app/enigmus/id6771532268?platform=mac)
