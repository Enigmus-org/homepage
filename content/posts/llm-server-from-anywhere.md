---
title: "Tailscale, ngrok or Cloudflare: the LLM Server on a Mac, from an iPhone anywhere"
date: 2026-12-22T12:00:00Z
image: /images/llm-server-from-anywhere-cover.webp
image_alt: "Diagram: an iPhone or iPad away from home reaches the Enigmus LLM Server on a Mac at home, either through Tailscale with Serve (https, WireGuard, the two devices only) or through ngrok or a Cloudflare quick tunnel (https, the provider decrypts)"
categories: ["LLM Server", "privacy"]
featured: false
draft: true
---

A Mac at home has the memory for a large model; an iPhone has less. The [LLM Server](/llm-server) in Enigmus serves the Mac's model two ways: an OpenAI-compatible API at `/v1` and a web chat at `/`. Out of the box it answers only the Mac itself, on `127.0.0.1`, and Allow Network Access extends that to the local network. Neither reaches a phone on cellular or on another Wi-Fi.

This post covers four routes from outside: two over a private network, two through a public tunnel. All four were tested with Enigmus 1.4.0 on a 16 GB M1 Pro MacBook Pro and an iPad (10th generation) on iPadOS 27.2.1. Both sat on a building Wi-Fi that keeps devices apart, so every request crossed the internet. The tests also turned up two traps: Safari's handling of plain-http names, and a closed lid.

## Why the Mac serves and the iPhone asks

Enigmus can serve from an iPhone or iPad too, but iOS pauses the server whenever Enigmus leaves the foreground, so a phone in a pocket cannot be the server. A Mac keeps serving with Enigmus in the background. The phone becomes the client, with the web chat in Safari.

## Require API Key before anything else

Any route that leaves the house needs **Require API Key**, in the server's Access Control section. Every `/v1` request then needs `Authorization: Bearer <key>` and gets a 401 without it; the [LLM Server page](/llm-server) covers the key itself.

The web chat takes the key from its address, ending in `#key=<key>`. The part after `#` never reaches the server. The page saves the key for that address and clears it from the address bar, but the full address can stay in the browser's history. The web chat's own files, at `/` and `assets/`, stay public on purpose: they hold no chats and no secret. Every chat request goes through `/v1`, behind the key.

## Four routes, two kinds of privacy

| Route | Readable by | Free plan |
|---|---|---|
| Tailscale with Serve | the two devices | 6 users, personal use |
| Tailscale by IP | the two devices | the same |
| ngrok | the devices and ngrok | 1 GB a month |
| Cloudflare quick tunnel | the devices and Cloudflare | free, no account |

The first two need the Tailscale app on both devices. Tailscale links them with WireGuard, so traffic is encrypted from one device to the other, even through one of its relays, which [cannot decrypt it](https://tailscale.com/docs/reference/derp-servers). The last two run only on the Mac and publish the server at an https address anyone can open. The provider decrypts each request at its edge before passing it on. That difference makes the private network the default, and a tunnel the way to share with someone who won't install anything.

On all four, the web chat streamed on the iPad. Through ngrok and the Cloudflare tunnel, where each request goes out to the provider and back, a 200-token reply from the bundled Bonsai 2 2B on the M1 Pro streamed over 0.78 to 0.86 s, as on `127.0.0.1` (0.87 s). The first token came 0.38 to 0.67 s after the request.

## Tailscale Serve: https with no open port

[Tailscale](https://tailscale.com/pricing) is free for personal use, up to 6 users with any number of devices. The setup:

**1. Install Tailscale** on the Mac and on the iPhone or iPad ([App Store](https://apps.apple.com/us/app/tailscale/id1470499037)), and sign in on both with the same account. Each device gets a name and a `100.x.y.z` address on the tailnet.

**2. Switch on the server.** In Enigmus, switch on Active and Require API Key, and leave Allow Network Access off.

**3. Put [Serve](https://tailscale.com/docs/features/tailscale-serve) in front of the port** on the Mac:

```bash
/Applications/Tailscale.app/Contents/MacOS/Tailscale serve --bg 31415
```

The first run prints a link that turns on Serve and HTTPS certificates for the tailnet. Serve then prints the Mac's address, `https://<mac>.<tailnet>.ts.net`, which forwards to `http://127.0.0.1:31415`.

**4. Open the web chat** on the iPhone or iPad: that address in Safari, followed by `/#key=` and the key. The key field in Enigmus has a copy button, and [Universal Clipboard](https://support.apple.com/en-us/102430) pastes the copy on a nearby device signed in to the same Apple Account. The page keeps the key, so this is done once, at home.

The capture below is the web chat at that address, rendered at iPhone width on the Mac:

<IPhoneFrame
  src="/images/llm-server-from-anywhere-webchat"
  alt="The Enigmus web chat at the Mac's Tailscale Serve address, rendered at iPhone width: Qwen 3.5 9B-4bit lists three chickpea dinners with TTFT 303 ms, prefill 82.6 tok/s and decode 31.3 tok/s, then answers which one needs no stove or oven, the chickpea salad, with TTFT 897 ms"
  height={2608}
  dark={false}
  sizes="(min-width: 768px) 280px, 240px"
  className="relative mb-10 mt-2 w-[240px] md:w-[280px]"
/>

The timings under each reply are measured on the Mac and leave out the network. With the model warm, Qwen 3.5 9B on the M1 Pro started answering in 303 ms and wrote at 31 tokens per second; after 40 s idle, its first token took 1.3 s. On an iPhone, the 9B [needs 12 GB or more](/technology).

Serve keeps the server on `127.0.0.1`, so nothing on the Mac's own Wi-Fi can reach it; only devices signed in to the tailnet can, and Safari sees a valid certificate. Two costs: the very first request waited 29 s while the certificate was issued (later ones answered in 0.03 s), and the Mac's tailnet name goes into the public Certificate Transparency ledger, as [Tailscale warns](https://tailscale.com/docs/how-to/set-up-https-certificates) when HTTPS is turned on. The same command with `serve --https=443 off` [removes Serve](https://tailscale.com/docs/reference/tailscale-cli/serve).

The test devices never connected directly. The building's Wi-Fi keeps devices apart, and its router defeats the NAT traversal Tailscale uses to connect two devices, so every packet went through Tailscale's relay in Amsterdam, at 37 to 221 ms a round trip. Where NAT traversal succeeds, the devices [connect directly](https://tailscale.com/docs/reference/connection-types) and skip the relay. A relay adds its round trip to every request.

### Why the Mac's name hangs in Safari

Tailscale also works without Serve: switch on Allow Network Access and open the Mac's tailnet address directly. Here the address matters. The Mac's tailnet IP address, `http://100.x.y.z:31415`, loaded and streamed on the iPad. The Mac's name, `http://<mac>:31415` or its full `ts.net` form, loaded once, then hung on every later try with "Safari can't open the page because the server stopped responding".

A listener that logged the first bytes of each connection showed why. For the name, Safari sent only TLS handshakes, though the address was typed as `http://`; for the IP address, it sent a plain `GET`. Since Safari 18.2, Safari on iPhone and iPad tries every page over https first and falls back to http only if the secure load fails ([WebKit](https://webkit.org/blog/16301/webkit-features-in-safari-18-2/)). The Enigmus server speaks only plain http and leaves the handshake unanswered, so the https attempt stalls instead of failing. Without Serve, the IP address is the one to use. Allow Network Access also opens the server to every device on the Mac's local network, one more reason to prefer Serve.

## ngrok and Cloudflare: for sharing, not privacy

A tunnel runs on the Mac and needs nothing on the phone, so it suits a one-off share with someone who won't install an app. Someone who will install Tailscale can instead get the Mac shared into their own tailnet with [machine sharing](https://tailscale.com/docs/features/sharing), which keeps the traffic private (not tested here). Both tunnels below connect to `localhost`, so Allow Network Access stays off.

**ngrok.** A free [ngrok](https://ngrok.com/pricing) account comes with one fixed address. The token from the account's dashboard goes in once, and then one command publishes the server:

```bash
brew install ngrok
ngrok config add-authtoken <token>
ngrok http 31415
```

On the free plan, browsers get a warning page before the site, and a click on "Visit Site" holds for 7 days. On the iPad, the web chat opened after "Visit Site" with the key still in place, and streamed. Non-browser clients such as curl and the SDKs never see the page. The free plan allows [1 GB of traffic and 20,000 requests a month](https://ngrok.com/docs/pricing-limits/free-plan-limits); the Hobbyist plan, $8 a month billed yearly, drops the warning page.

**Cloudflare quick tunnel.** No account at all:

```bash
brew install cloudflared
cloudflared tunnel --url http://localhost:31415
```

It prints a random `trycloudflare.com` address that lasts until the command stops. Cloudflare's [documentation](https://developers.cloudflare.com/tunnel/get-started/quick-tunnels/) says quick tunnels do not support server-sent events, the format a streamed reply uses, yet on 2026-12-19 both a script and the iPad's web chat streamed through one. A named Cloudflare Tunnel, with a fixed address, needs a domain on Cloudflare.

With either tunnel, the provider sees every prompt and reply in the clear, the opposite of [what Enigmus is built for](/ai-and-privacy). The key keeps strangers out; it does not hide the conversation from the provider.

[Tailscale Funnel](https://tailscale.com/docs/features/tailscale-funnel) also publishes the Mac at a public https address, and its relays cannot decrypt the traffic. It is in beta, though, and on macOS it needs one of Tailscale's open-source builds, not the App Store app, so it was not tested here.

One switch can break the web chat on Serve and on a tunnel. **Allow other websites (CORS: \*)**, in Access Control, can be turned off only while Allow Network Access is on. Off, it refuses the web chat on any address but `localhost` or a plain-http IP, so through ngrok or Serve every message got a 403 `origin_not_allowed`, while curl still got a 200. It turns back on whenever Allow Network Access or the server goes off, so with Network Access off it stays out of the way.

## Hide it, dim it, keep the lid open

While the server is on, Enigmus asks macOS not to sleep when idle: `pmset -g assertions` lists it as `PreventUserIdleSystemSleep`, named "Chat server". Measured with the bundled Bonsai 2 2B on the same Mac, 3 runs of 128 tokens each:

| Mac state | Server | Decode speed |
|---|---|---|
| Enigmus window visible | answers | 183.9 tok/s |
| Enigmus hidden for 30 s | answers | 184.6 tok/s |
| Display asleep | answers | 185.3 tok/s |
| Lid closed, on battery | stops until the lid opens | - |

Hiding Enigmus and letting the display sleep cost nothing. Closing the lid did: macOS logged "Clamshell Sleep" and the iPad's message spun and failed; the reply came after the lid opened. The lid has to stay open; a closed lid with power and an external display was not tested.

One limit applies to every route: the server starts off at every launch of Enigmus, and Allow Network Access with it. After the Mac restarts or Enigmus updates, someone at the Mac has to switch Active on again before any route works. Require API Key and the key itself are kept.

## ZeroTier, NetBird and remote.it, untested

[ZeroTier](https://www.zerotier.com/pricing/) (free for 10 devices on one network, personal use) and [NetBird](https://netbird.io/pricing) (free for 5 users and 100 machines, open source and self-hostable) work like Tailscale by IP: an app on each device, Allow Network Access on, and the Mac's address on the private network. [remote.it](https://www.remote.it/pricing/) is free for 5 devices. None of the three was tested for this post.

Forwarding a port on the home router is the one route to skip: it publishes plain http, key included, to the whole internet.

## Where Enigmus lands

Tailscale with Serve: no open port, https with a valid certificate, and traffic only between the user's own devices. Tailscale by IP address is the fallback when Serve is not an option, and a tunnel is for showing the server to someone else, with the provider able to read the traffic.

The verdict holds until Enigmus serves https itself or keeps serving with the app closed, Safari changes its https-first fallback, or Cloudflare enforces the streaming limit its documentation describes.

## Getting it

The LLM Server is in Enigmus for iPhone, iPad and Mac, with the API key and the cross-site switch since 1.4. The [Enigmus 1.3 post](/posts/enigmus-1-3-llm-server) covers the server's start, and the [Pi post](/posts/pi-coding-agent-on-enigmus) a coding agent on the same API.

[Enigmus on the App Store, for iPhone and iPad](https://apps.apple.com/us/app/enigmus/id6771532268)

[Enigmus on the Mac App Store](https://apps.apple.com/us/app/enigmus/id6771532268?platform=mac)
