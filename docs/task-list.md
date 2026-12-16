# Task List

All open work on enigmus.cc (pages, blog, assets, build), grouped by topic. **Current state only** - a row says what is still open, never what was already done; the record lives in git history and the linked doc. When something lands, delete the row or the done part of it.

**Pri** is the only priority signal: `blocker` = must land before the next deploy of enigmus.cc | `next` = the active working set | `someday` = real, but waiting on a trigger.

Issue numbers are stable identifiers cited from docs and never reused, so they don't run in order. App issues are cited as "app #N" and live in `enigmus-app/docs/task-list.md`. The site is a static Next.js export to GitHub Pages (`npm run export`); the App Store record is the source of truth for anything the site says about the app. Listing copy: [app-store-listing.md](app-store-listing.md). Look: [style-guide.md](style-guide.md).

## Pages

Facts about the app that the site states outside the dated posts. A post is a record of its release and stays as written; a page has to match the app as it ships today.

| # | Pri | Issue | What's open |
|---|---|---|---|
| 1 | next | **Bring the technology page's models up to the catalog** | `content/technology.md` still lists the Qwen3 family (0.6B to 235B-A22B, Qwen3-Next-80B) and Gemma 4 E2B / E4B, with sizes and per-Mac-tier picks built on them, while the app ships Qwen3.5 / 3.6 / 3.8, Bonsai 2 and 2.5, and Gemma 4 OptiQ rows, with Bonsai 2 2B bundled. Rewrite the model sections, the per-RAM tier list and the size FAQ from the app's catalog (`enigmus-app/docs/qwen35-36-catalog.md`, `bundled-model.md`), measured resident sizes where the catalog has them. Name sizes, not every row, so the page ages slower. |
| 2 | next | **Device and OS requirements disagree across the site** | iPad: `download.md` and `technology.md` say A15 or later, `press-kit.md` and the listing say M1 or newer. iOS: both pages say iOS 18 or later, while the app's deployment target is 17.5 (macOS 14 matches). Settle each against the App Store record, then make `download.md`, `technology.md` (requirements section and FAQ), `press-kit.md` and the listing say the same thing. |

## Privacy & legal

`privacy-policy.md` describes what the app and the site handle; it has to change in the same window as the app release that changes it.

| # | Pri | Issue | What's open |
|---|---|---|---|
| 3 | next | **Keep the privacy policy in step with the app** | Two app changes reach it. (a) App #108 adds an optional API key to the LLM Server: the sentence "The server has no password" becomes wrong when that ships; say the key is optional and still not a reason to open the server on an untrusted network. (b) App #111 adds Settings -> "Export diagnostics": add that the zip holds MetricKit exit records and no prompt or chat text, and leaves the device only when the user shares it. Bump the effective date with either. Legal copy keeps its "we / our" voice. |
| 4 | next | **Drop the dormant Google Tag Manager code** | `pages/_app.js` loads `react-gtm-module` whenever `config.params.tag_manager_id` is set. The id is empty, so nothing loads today, but one config edit would put a third-party script on a site whose policy says it has none. Remove the code, the config key and the dependency. While in `package.json`: `react-mailchimp-subscribe` and `jshint` are imported nowhere. |

## Blog

Posts, their covers and their screenshots. Frontmatter, frames and feed rules: CLAUDE.md -> Posts.

| # | Pri | Issue | What's open |
|---|---|---|---|
| 5 | next | **Land or close the opencode 2 and Pi posts** | Both sit on unmerged branches: `pi-coding-agent-post` (last commit 2026-10-21) and `opencode-v2-post` (2026-10-23), which carries the Pi commits as well. Since they branched, `main` gained the 1.3 LLM Server post they build on, the ASCII-only rule and the font changes. Decide per post: rebase onto `main`, check against the 1.3 post and the ASCII check, and publish; or close the branch. |

## Brand & assets

| # | Pri | Issue | What's open |
|---|---|---|---|
| 6 | next | **Carry the new app icon to the site** | The app's asset catalog has the lined-bubble icon (app #157); the site still serves the one refreshed 2026-05-21. Replace `public/favicon.svg`, `favicon.ico`, `favicon-48x48.png`, `apple-touch-icon.png`, `web-app-manifest-192x192.png` / `-512x512.png`, `images/enigmus-icon-96.png` and the icon inside `images/enigmus-open-graph.png`. Done when the tab, the iOS home-screen bookmark and a shared link's preview show it, light and dark. With #7, closes the enigmus.cc half of app #157. |
| 7 | next | **Finish the icon replacement on the press kit** | https://enigmus.cc/press-kit still offers the old lock icon. Replace every asset it links in `public/press/`: the transparent app icon at 1024 / 512 / 256 / 128 / 64 / 32 / 16, the opaque legacy `1024-app-icon.png`, and the lock mark (`586-lock-mark-white.png`, `586-lock-mark.svg`), from the app's `AppIcon.appiconset`. Then rewrite `press-kit.md` to match: the icon description ("white lock with chat-bubble keyhole on a blue gradient"), the "Lock mark" section, which becomes the new icon's mark or goes if the new icon has none, and the usage guidelines that name the lock and the keyhole. Rename files whose names say "lock" so an old link can't serve the new art under the old name. Done when every image and download on the page shows the new icon. |

---

Last reviewed: 2026-12-16
