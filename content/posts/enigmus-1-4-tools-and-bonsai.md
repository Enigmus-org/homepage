---
title: "Enigmus 1.4: a 550 MB built-in model that calls tools"
date: 2026-12-31T09:00:00Z
image: /images/enigmus-1-4-cover.webp
image_alt: "The Enigmus chat on iPhone with the tools menu open above the input bar: Date and time, Calculator and Web fetch all checked, Think on, and the bundled Bonsai 2 2B model selected"
hero_iphone: /images/enigmus-1-4-tools
hero_iphone_height: 2607
categories: ["AI", "privacy"]
featured: true
draft: false
---

Enigmus runs open-weight language models entirely on device, on iPhone, iPad and Mac. Until 1.4, a model in the chat could answer only from its weights: it did not know the date, it guessed at arithmetic, and a pasted link was just text. Enigmus 1.4 gives the chat three tools, off until the user turns them on, and a new built-in model that can use them. That model answers 88% of the app's test prompts correctly, against at most 61% for the one it replaces, and it still runs on the device.

## Bonsai 2 2B replaces Qwen 3.5 0.8B

<img src="/images/enigmus-1-4-bonsai-rows.webp" alt="Rows of the Install a Model screen on iPhone: the bundled Bonsai 2 2B installed, then Qwen 3.5 2B, Bonsai 2 4B, Qwen 3.5 4B and Bonsai 2 9B available, each with a wrench for tools, a leaf on the Bonsai rows and a score under each name" style={{maxWidth: '440px', width: '100%', display: 'block', margin: '0 auto', borderRadius: '18px'}} />

Every install ships with one model, so the first chat works before any download. In 1.4 that model is Bonsai 2 2B from PrismML, a version of Qwen 3.5 2B whose weights each take one of three values, stored in MLX's 2-bit format. It replaces [Qwen 3.5 0.8B](/posts/enigmus-1-2-qwen-3-5-and-memory), which stays installable under Legacy. A leaf marks the Bonsai rows in the install list. Their 2-bit files are smaller than Qwen 3.5's 4-bit files of the same size: 1.9 GB against 3.1 GB at 4B.

The swap is for answer quality. On the app's 49-prompt test set, Bonsai answers 88% correctly when it may think for up to 64 tokens first, and 84% with thinking off. Qwen 3.5 0.8B scores 57% and 61%: thinking made it worse. Bonsai can also call tools, which the 0.8B could not. The built-in model grows from 451 MB to 550 MB.

The cost is speed. On an M1 Pro running 1.4.0, with a 1,452-token prompt, Bonsai writes 111 tokens per second against the 0.8B's 187, and takes 1.45 s to start answering against 0.80 s. An iPhone runs both more slowly; its figures are not measured yet.

## Three tools in the chat

<img src="/images/enigmus-1-4-web-fetch.webp" alt="An Enigmus chat on Mac: the Wikipedia link for Bonsai shared from Safari with the request Summarize this page in three sentences, a folded Used fetchWebPage card between two short thinking steps, and a three-sentence summary of the page from Bonsai 2 2B at 76 tok/s" style={{maxWidth: '640px', width: '100%', display: 'block', margin: '0 auto', borderRadius: '12px'}} />

Agents such as [Pi](/posts/pi-coding-agent-on-enigmus) have called their own tools through the LLM Server since 1.3. In 1.4 the chat calls tools too. The wrench in the input bar turns them on, and the arrow beside it picks which ones. The wrench shows on the models that can call tools: the Bonsai rows, Qwen 3.5 from 2B up, and Qwen 3.6 and 3.8. Gemma 4 rows still have no tools in Enigmus.

Date and time gives the model the local date, time and time zone, which its weights cannot know. Calculator evaluates an expression with JavaScriptCore behind an allowlist of numbers, operators and math functions, so the answer does not rest on the model's arithmetic, and text from the model cannot run as code. Web fetch reads a page from its link. Asked for 4827 times 391, Bonsai handed the multiplication to Calculator and answered 1,887,357:

<img src="/images/enigmus-1-4-calculator.webp" alt="An Enigmus chat on Mac: the question What is 4827 times 391, a folded Used calculate card between two short thinking steps, and the answer 4827 x 391 = 1,887,357 from Bonsai 2 2B at 88 tok/s" style={{maxWidth: '512px', width: '100%', display: 'block', margin: '0 auto', borderRadius: '12px'}} />

Each call shows as a card, labeled with the tool's internal name ("Used calculate", "Used fetchWebPage"), that unfolds into the request and the result. A reply can call tools in up to four rounds. On a fifth round, or after four failed calls, the model no longer gets the tools and answers with what it has. Tools turn thinking on, since that is the only setup the tool tests measured.

Rounds after the first start almost at once. Enigmus keeps the model's cache of the conversation between rounds, so the model usually reads only the new call and its result. With Bonsai on the M1 Pro and an 8,258-token prompt, measured through the LLM Server, the first round took 8.48 s to start answering and the round after a calculator call 0.13 s, for 37 new tokens.

Web fetch gets the page's text, not the page. No JavaScript runs, and navigation, headers and footers are dropped, so a page that builds its text with script reads as empty. Text past a length set in Settings is cut, 4,000 characters (about 1,000 tokens) by default and up to 16,000, because a small model's context fills fast. It is the only tool that uses the network, and the request goes from the device straight to the website, as a browser's would. If the live page fails or reads as empty, Enigmus asks the Internet Archive for its last copy, so the link reaches archive.org too.

On iPhone, iPad and Mac, sharing a web page from Safari, or a link from any app, opens a new chat with the link in the message field, unsent. With Web fetch on, the model reads the page once the message is sent. The Wikipedia chat above started that way: Bonsai read the first 3,984 of the page's 50,213 characters and summarized them in three sentences, though it stretched "over a thousand years" into "thousands of years".

## Downloads in the background

<IPhoneFrame
  src="/images/enigmus-1-4-download"
  height={2607}
  alt="An Enigmus chat on iPhone, still open for typing, with a banner above the message field reading Downloading Bonsai 2 4B-mlx-2bit in the background, a Show progress link, and a tip on the toolbar reading Your download continues here"
  dark={false}
  className="relative mx-auto mb-10 mt-2 w-[240px] md:w-[280px]"
/>

Until 1.4, a download ran on a full-screen progress view, and leaving it cancelled the transfer, so the app was unusable for as long as a multi-gigabyte download took. Now Install returns to the chat, which stays usable, and a banner says the download goes on in the background. The models list holds the download, which can be paused, resumed or deleted there. A failed download is retried once automatically, then shows "Download failed" with a Retry button.

A pause keeps the partial file, and resuming asks the server only for the remaining bytes, with an HTTP range request. A download interrupted by a relaunch comes back paused where it stopped. On iPhone and iPad it pauses when the user leaves Enigmus and resumes on return. One download runs at a time: Install a Model is greyed out until it ends.

## Also in 1.4

- **New downloads.** Bonsai 2 4B and 9B, Bonsai 2.5 27B (8.6 GB) and Qwen 3.8 27B, the last two also under Coding.
- **Model scores.** Each row on the main install list shows a score, and a Model Card compares intelligence, instruction following, code and tools across rows. The scores come mostly from the makers' published benchmarks, with intelligence adjusted for what the 2- or 4-bit download loses.
- **Spanish**, with a language picker in Settings.
- **Code and math.** Code blocks are colored by language, and LaTeX shows as typeset math, in tables too.
- **A new look.** Colors, buttons, chat bubbles and the sidebar share one style. The tint color and font style settings are gone.
- **[LLM Server](/posts/enigmus-1-3-llm-server).** An optional API key, kept in the Keychain and passed to the web chat in its address; a switch that refuses requests from other websites; and time to first token, prefill speed and decode speed in every response's `usage`.
- **Catalog.** All Gemma 4 rows except 26B-A4B, and Qwen 3.6 27B, move to Legacy and stay installable. Qwen3-4B and Qwen3-4B-Thinking-2507 are removed, and their files are deleted at launch.

## Getting it

Enigmus 1.4.0 is the current version for Mac (Apple silicon). iPhone (13 or newer) and iPad (A14, M1 or newer chip) already have Enigmus 1.5, which includes everything above. Both are free updates. Which model to download on each iPhone and iPad, by memory size, is in [Memory decides](/posts/memory-local-llm-iphone-ipad). What Enigmus stores and sends is in the [privacy policy](/privacy-policy).

[Enigmus on the App Store, for iPhone and iPad](https://apps.apple.com/us/app/enigmus/id6771532268)

[Enigmus on the Mac App Store](https://apps.apple.com/us/app/enigmus/id6771532268?platform=mac)
