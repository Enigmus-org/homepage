---
title: LLM Server for iOS and macOS
description: "Enigmus turns an iPhone or iPad into a local LLM server: the model loaded in the app answers an OpenAI-compatible API and a browser chat for other devices on the local network. A Mac does the same with larger models. Nothing passes through a cloud service."
heading: LLM Server for
heading_accent: iOS and macOS
intro: An iPhone can be the server. Two switches in Enigmus let a laptop, a script or another phone on the same network use the model loaded on an iPhone or iPad, through an OpenAI-compatible API or a chat page in the browser. A Mac does the same with larger models. Every reply is generated on the device that serves it, with no cloud service in between.
---

<IPhoneFrame
  src="/images/llm-server-iphone"
  height={2607}
  alt="The LLM Server screen of Enigmus 1.4 on iPhone: Active switched on under a note to keep Enigmus open, the bundled Bonsai 2 2B model, the base URL and web chat address on the phone's local network address at port 31415, and Allow Network Access on beside a QR button"
  className="mb-10 mt-2 w-[240px] md:w-[260px]"
/>

## An iPhone or iPad as the Server

The LLM Server screen opens from a row at the top of the chats list. Its Active switch starts a small HTTP server on port 31415, and Allow Network Access opens it to the local network: a laptop then opens the iPhone's address in a browser to chat with the model on the phone, or points any OpenAI client at `/v1`. The bundled Bonsai 2 2B calls tools, so an iPhone serves tool calls with no download at all.

iOS sets the rules for every app, and the server works within them:

- **Foreground only.** Locking the device or switching apps pauses the server, and returning to Enigmus resumes it; the screen stays awake while the server is on, so it never locks on its own. Another app on the same iPhone can't use it, so an iPhone's clients are the web chat opened inside Enigmus and other devices on the local network.
- **Refused, not killed.** iOS ends an app that takes more memory than it allows, so the server checks every request against the memory left before it starts. A request that won't fit gets a 400 `context_length_exceeded` before any text is generated, and a reply that runs short of memory partway stops cleanly with `finish_reason: "out_of_memory"`. Enigmus keeps running either way.
- **A hot device rests.** When an iPhone or iPad runs hot, new requests get a 503 with a `Retry-After` header until it cools down.

## Serving from a Mac

On a Mac the server keeps serving with Enigmus in the background, and holds off App Nap and idle sleep while it is on. With Allow Network Access, an iPhone or iPad on the same network can chat with a model too large for most iPhones and iPads, like Bonsai 2.5 27B served here from a 16 GB Mac.

<IPhoneFrame
  src="/images/llm-server-web-chat"
  height={2610}
  dark={false}
  alt="The Enigmus web chat at iPhone width, served by Enigmus 1.4 on a Mac: a three-stanza poem about rain on a window from Bonsai 2.5 27B, with chips for time to first token, prefill and decode speed and token counts"
  className="mb-10 mt-2 w-[240px] md:w-[260px]"
/>

## The API at /v1

`POST /v1/chat/completions` takes the OpenAI chat format, streamed as server-sent events with `"stream": true` or returned whole, and `GET /v1/models` lists the loaded model. The model name `enigmus` always means whichever model is loaded. With an API key required (below), a call from the same Mac looks like this:

```sh
curl http://127.0.0.1:31415/v1/chat/completions \
  -H "Authorization: Bearer $ENIGMUS_KEY" \
  -H "Content-Type: application/json" \
  -d '{"model": "enigmus",
       "messages": [{"role": "user", "content": "Hi"}]}'
```

The official `openai` package for Python needs only the base URL and the key:

```python
import os
from openai import OpenAI

client = OpenAI(base_url="http://127.0.0.1:31415/v1",
                api_key=os.environ["ENIGMUS_KEY"])
reply = client.chat.completions.create(
    model="enigmus",
    messages=[{"role": "user", "content": "Name the capital of France."}],
)
print(reply.choices[0].message.content)
```

From another device, switch on Allow Network Access (below) and use the address the LLM Server screen shows in place of `127.0.0.1`.

- **Tools.** A request can offer tools in `tools`, and the model answers with `tool_calls`, on the Bonsai models and on Qwen 3.5 from 2B up, Qwen 3.6 and Qwen 3.8. On the other models, Gemma 4 among them, a request with tools gets a 400.
- **Coding agents tested with the LLM Server:** opencode and [Pi](/posts/pi-coding-agent-on-enigmus), on Enigmus 1.3.
- **Timing in `usage`.** A reply returned whole reports time to first token, prefill and decode rates beside the token counts; a stream reports them only when the request sends `stream_options: {"include_usage": true}`.
- **One reply at a time.** The server and the in-app chat share the one loaded model. A request that arrives while another reply is being written waits up to 30 seconds for its turn, then gets a 429 with a `Retry-After` header.
- **Not supported:** several answers per request (`n` above 1), JSON-only output (`response_format`) and `logprobs`, each refused with a 400 that names the field.

## The Web Chat at /

The web chat is a set of static files inside Enigmus, so any browser that can reach the address opens it with nothing to install. It fetches nothing from the internet and talks to `/v1` like any other client. Its conversations are saved in the browser that opened it, not in the app. On a Mac one button opens it in the default browser; on iPhone and iPad it opens in a browser view inside Enigmus. Serve Web UI turns it off and leaves the API on.

## Who Can Reach It

- **The same device, by default.** The server starts off at every launch and listens on `127.0.0.1`, so only the device itself can reach it.
- **The local network, with Allow Network Access.** Like the server, it is off at every launch. The server then listens on every network interface, and the LLM Server screen shows the device's local address and a QR code that opens the web chat on a phone. Neither iOS nor macOS asks for Local Network permission, since the server only accepts connections and never opens one.
- **Require API Key.** Every `/v1` request must then send `Authorization: Bearer` with the key, or gets a 401. Enigmus generates a 32-character key and keeps it in the Keychain; it can be replaced with any key of 8 or more ASCII characters. The web chat's address carries the key after `#key=`, which the page stores and clears from the address bar, though the browser history keeps it.
- **Allow other websites.** On by default, and only switchable with Allow Network Access on. With it on, any website open in a browser that reaches the server can call it, so on a Mac serving only itself, Require API Key is what keeps websites out. Switched off, a request from a web page on another address gets a 403; the web chat and non-browser clients are unaffected.

The server speaks plain HTTP, so traffic on the local network is not encrypted. Allow Network Access is for networks the user trusts.

## Frequently Asked Questions

<details>
<summary><strong>Does it need an internet connection?</strong></summary>

No. The model, the server and the web chat all live inside Enigmus, so a local network with no internet behind it is enough, and a client on the same device needs no network at all.

</details>

<details>
<summary><strong>Why can't a laptop reach the iPhone?</strong></summary>

Usually one of three things: Allow Network Access is off, Enigmus is not on screen so the server is paused, or the Wi-Fi keeps its devices apart, as many guest and office networks do. A phone's Personal Hotspot that both devices join avoids the last one.

</details>

<details>
<summary><strong>Can it be reached from outside the local network?</strong></summary>

Not through Enigmus. It opens no port on the router and runs no relay, so the server answers on the local network at most.

</details>

<details>
<summary><strong>How large a model can an iPhone serve?</strong></summary>

As large as its memory allows. Enigmus sets a budget from the device's RAM and marks every model above it with "Not enough RAM" in the model list; the Install a Model screen shows the device's RAM at the top. The bundled Bonsai 2 2B is about half a gigabyte and runs on every supported iPhone, and so does Qwen 3.5 2B. With 6 GB of RAM, Bonsai 2 4B, Qwen 3.5 4B and Bonsai 2 9B fit; with 12 GB or more, Qwen 3.5 9B and Bonsai 2.5 27B. Qwen 3.5 9B also clears the 8 GB budget, but it leaves an 8 GB iPhone under heavy memory pressure. The [Technology page](/technology) covers the models themselves.

</details>

<details>
<summary><strong>What does the server keep?</strong></summary>

A short log, in memory only. The LLM Server screen records two lines per request, keeps the newest 200 and drops them when Enigmus quits. Prompt text appears in it only with Show All Logs, Including Prompts switched on, and that switch is off at every launch.

</details>

## Getting It

The LLM Server first shipped in [Enigmus 1.3](/posts/enigmus-1-3-llm-server). It runs on iPhone 13 or newer and on iPads with an A14 or M1 chip or later, both on iOS 17.5 or later, and on any Mac with Apple silicon on macOS 14 Sonoma or later. Enigmus is free on the App Store.

[Enigmus on the App Store, for iPhone and iPad](https://apps.apple.com/us/app/enigmus/id6771532268)

[Enigmus on the Mac App Store](https://apps.apple.com/us/app/enigmus/id6771532268?platform=mac)
