<h1 align=center>Enigmus - Private AI, Locally</h1>
<h2 align="center">
<a target="_blank" href="https://enigmus.cc" rel="nofollow">Visit Site</a>
</h2>

<p align=center>
  <a href="https://github.com/vercel/next.js/releases/tag/v16.1.1">
    <img src="https://img.shields.io/static/v1?label=NEXTJS&message=16.1&color=000&logo=nextjs" />
  </a>
  <img src="https://img.shields.io/static/v1?label=LICENSE&message=MIT&color=blue" alt="license">
</p>

![Enigmus](./public/images/enigmus-open-graph.png)

Homepage and blog for Enigmus AI - a privacy-focused AI platform that runs locally on user devices.

The Enigmus app is **live on the App Store for iPhone, iPad, and Mac** ([App Store listing](https://apps.apple.com/us/app/enigmus/id6771532268), [Mac App Store](https://apps.apple.com/us/app/enigmus/id6771532268?platform=mac)). App Store marketing copy lives in [docs/app-store-listing.md](docs/app-store-listing.md).

## Key Features

- Static site generation with Next.js
- MDX support for rich content
- Dark mode support
- Blog with categories and related posts
- Search functionality
- Responsive design with Tailwind CSS

## Development

**Prerequisites:** Node.js LTS

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Lint code
npm run lint
```

## Build & Deploy

```bash
# Production build
npm run build

# Static export to /out (consumed by Netlify build + the deploy.sh GitHub Pages fallback)
npm run export
```

**Production hosting:** Netlify, fronted by Cloudflare (custom domain `enigmus.cc`). Netlify auto-builds on push to `main`. The `deploy.sh` script also publishes to a `gh-pages` branch as a backup path.

## Project Structure

```
/content/        # Markdown content (pages and blog posts)
/config/         # Site configuration (menu, theme, social)
/pages/          # Next.js routes
/layouts/        # Page layouts and shortcode components
/lib/            # Content parsing utilities
/public/         # Static assets (favicon, logos, press kit, OG images)
/public/press/   # Press kit assets, served at /press/*
/docs/           # Internal reference docs (style guide, App Store listing copy; not published)
```

See [CLAUDE.md](CLAUDE.md) for content pipeline internals (`[regular].js` routing, layouts, frontmatter, taxonomy parsing).

## Published Pages

| URL | Source | Purpose |
|---|---|---|
| `/` | `pages/index.js` | Landing page |
| `/download` | `content/download.md` | Download / availability |
| `/ai-and-privacy` | `content/ai-and-privacy.md` | Privacy positioning |
| `/technology` | `content/technology.md` | Technical overview |
| `/llm-server` | `content/llm-server.md` | LLM Server for iOS and macOS |
| `/contact` | `content/contact.md` | Contact form (`layout: contact`) |
| `/privacy-policy` | `content/privacy-policy.md` | Privacy policy - covers both app and site |
| `/terms-of-usage` | `content/terms-of-usage.md` | Terms of Use - AS-IS disclaimer, AI output caveats, Wyoming jurisdiction, binding arbitration with 30-day opt-out |
| `/press-kit` | `content/press-kit.md` | Brand assets and press resources |
| `/posts/<slug>` | `content/posts/*.md` | Blog posts |
| `/categories/<cat>` | derived | Category listings |

To add a new regular page: drop a markdown file in `content/` with title/description/layout frontmatter - it routes automatically via `pages/[regular].js`.

## Press Kit

Public-facing brand assets live in `public/press/` and are listed (with previews and download links) on [/press-kit](https://enigmus.cc/press-kit).

**Naming convention:** prefix every file with its source dimension in pixels, e.g. `1024-app-icon.png`, `586-bubble-mark.svg`. This keeps the file's size obvious in the URL and in `content/press-kit.md` listings.

**Adding new assets:**
1. Drop file in `public/press/` with `{size}-{name}.{ext}`
2. Add a row in `content/press-kit.md` with a preview and download link
3. Commit + push -> Netlify rebuilds -> asset available at `https://enigmus.cc/press/<filename>`

Do not commit Photoshop / Illustrator / Sketch source files (`.psd`, `.ai`, `.sketch`) to `public/press/` - those are private working files and should stay in the `enigmus-assets/` working folder.

## Site Icons

| File | Size | Used by | Drawn from |
|---|---|---|---|
| `public/favicon.svg` | vector | browser tabs and bookmarks (`rel="icon"`) | flat redraw, see below |
| `public/favicon.ico` | 16, 32, 48, 64, 128, 256 | `/favicon.ico`, browsers that skip the SVG | 32 px frame rendered from `favicon.svg`; the others are the app icon (the press PNGs and `favicon-48x48.png`) |
| `public/favicon-48x48.png` | 48 | `rel="icon" sizes="48x48"`, search results | app icon |
| `public/apple-touch-icon.png` | 180 | iOS and iPadOS home screen | app icon, opaque and full-bleed, see below |
| `public/web-app-manifest-192x192.png` | 192 | `site.webmanifest`, `msapplication-TileImage` | app icon |
| `public/images/enigmus-icon-96.png` | 96 | header and footer logo, shown at 28 px; RSS channel image (`rss_image` in `config/config.json`, as RSS 2.0 caps it at 144 wide) | app icon |
| `public/press/enigmus-app-icon-512.png` | 512 | press kit, `site.webmanifest`, JSON Feed icon (`logo` in `config/config.json`) | app icon |

Each file holds a different image. A size that already exists in `public/press/` is linked from there, not copied under a second name, so renaming a press file means updating `config/config.json` and `public/site.webmanifest` as well (`git grep` the name).

**`favicon.svg` is a flat redraw, not the app icon.** It is a rounded square with a vertical gradient sampled from `press/enigmus-app-icon-1024.png` and the white mark from `press/586-bubble-mark.svg`; the app icon's highlights, shading and depth are left out. That holds up in a tab or bookmark, 16 to 64 px, but looks flat beside the real icon at larger sizes. Wherever the icon is shown large or stands for the app (press kit, social card, home screen, manifest, feed), use the PNGs cut from the app's `AppIcon` art.

Its three lines sit on the 32 px grid (y 512, 576 and 640, 32 high, in the 1024 viewBox) with wider gaps than in the app icon, so they stay apart in a Retina tab; at 16 px no layout keeps them apart. After editing the SVG, render the ICO's 32 px frame again in a browser, since ImageMagick's built-in SVG renderer drops the gradient.

**`apple-touch-icon.png` is a full-bleed square.** iOS rounds the whole 180x180 image itself, so anything outside the icon's own rounded square (the AppIcon art's off-white canvas, its shadow) shows as a pale rim on the home screen. It is made from the transparent 1024 icon: crop the shape (1024x1016, flush with the top), fill the transparent corners by extending the edge colors outward (layers of the icon downscaled with alpha weighting and scaled back up, coarsest first), then stretch to 180x180:

```bash
magick public/press/enigmus-app-icon-1024.png -crop 1024x1016+0+0 +repage -write mpr:icon +delete \
  mpr:icon -resize '1x1!' -alpha off -scale '1024x1016!' \
  \( mpr:icon -resize '4x4!' -resize '1024x1016!' \) -composite \
  \( mpr:icon -resize '16x16!' -resize '1024x1016!' \) -composite \
  \( mpr:icon -resize '64x64!' -resize '1024x1016!' \) -composite \
  \( mpr:icon -resize '256x256!' -resize '1024x1016!' \) -composite \
  mpr:icon -composite -resize '180x180!' -alpha off -strip PNG24:public/apple-touch-icon.png
```

## Launch Post Screenshots

App screenshots used in the [Enigmus 1.0 launch post](content/posts/enigmus-1-0-launch.md). Originals are the framed iPhone mockups in `../enigmus-assets/Enigmus-screenshots-iphone/` (1242x2688 PNG); the published versions were converted to webp and resized to 720px wide with `cwebp -q 82 -resize 720 0 <src>.png -o public/images/<name>.webp`.

| Image | Source | Feature shown |
|---|---|---|
| [launch-privacy.webp](public/images/launch-privacy.webp) | `ios_1_2.png` | Onboarding - private / local-only / open-weights principles |
| [launch-chat.webp](public/images/launch-chat.webp) | `ios_1_3.png` | Multi-turn chat, streaming, works offline |
| [launch-models.webp](public/images/launch-models.webp) | `ios_1_4.png` | RAM-aware model installer (Qwen3 from Hugging Face) |
| [launch-benchmark.webp](public/images/launch-benchmark.webp) | `ios_1_5.png` | Per-model benchmark - load time, memory, tokens/sec |
| [launch-math.webp](public/images/launch-math.webp) | `ios_1_6.png` | Markdown, code, and LaTeX math rendering |
| [launch-dark-mode.webp](public/images/launch-dark-mode.webp) | `ios_1_7.png` | Dark mode / adaptive layout |

The post hero is [launch-hero.webp](public/images/launch-hero.webp) - the 1.0 icon's white lock mark centered on a brand-blue (`#4FB9FC`->`#0872E3`) gradient, generated at 1280x640 with:

```bash
git show 340bdbf:public/press/586-lock-mark-white.png > lock-mark.png
magick -size 1280x640 -define gradient:angle=135 gradient:'#4FB9FC'-'#0872E3' bg.png
magick lock-mark.png -resize 384x384 lock.png
magick bg.png lock.png -gravity center -composite hero.png
cwebp -q 88 hero.png -o public/images/launch-hero.webp
```

The `[single].js` layout forces a 2:1 header, so the hero is landscape and the portrait screenshots are only used inline in the post body.

## Design System

The site follows the Enigmus WebUI: flat neutral surfaces, hairline borders,
one text family, and the Enigmus blue used gently. No gradients, glass, glow
or decorative motion. The full guide (every token, type scale, component and
rule) is [docs/style-guide.md](docs/style-guide.md); the `/elements` page is
the live visual reference.

**Principles**

- Borders separate, shadows almost never do. Flat fills only.
- The brand blue appears as a pale wash behind the nav and homepage hero,
  hairlines, icons, small dots and accent text - never as a large fill.
- Primary buttons are solid text-color on page-color (black on light, light
  grey on dark); secondary buttons are white surfaces with a hairline.
- SF Pro (system font, Inter fallback) for all text, SF Mono (system font,
  IBM Plex Mono fallback) for dates, labels and code; the fallbacks are
  self-hosted.

**Brand blues** (from the app icon)

| Token | Hex | Use |
| :-- | :-- | :-- |
| `brand` | `#1FA3FB` | dots, icons, send button, hairlines (not text on white) |
| `brand-deep` | `#0D6FD1` | accent text and brand buttons on light |
| `brand-sky` | `#5EC0FF` | accent text on dark |

**Semantic colors** (CSS variables in `styles/design.scss`, swapped by the `.dark` class)

| Variable | Light | Dark |
| :-- | :-- | :-- |
| `--bg` | `#F5F6F8` | `#0B0B0B` |
| `--surface` | `#FFFFFF` | `#141414` |
| `--border` | `rgba(0,0,0,.09)` | `rgba(255,255,255,.08)` |
| `--text` | `#121212` | `#E8E8E8` |
| `--text-muted` | `#3D3D3D` | `#BDBDBD` |
| `--text-faint` | `#858A93` | `#707070` |
| `--brand-wash` | `#EEF6FD` | `#0C141D` |
| `--brand-line` | `rgba(31,163,251,.28)` | `rgba(94,192,255,.22)` |

**Building blocks** (`layouts/components/site/`)

- `DeviceFrames` - minimal iPhone, iPad and Mac frames around real
  screenshots, sized in `cqw` so any width keeps the proportions
- `PostList` - the dated post list used on every listing page
- `Hero`, `AppWindow`, `Features`, `DeviceShowcase` - the homepage

## License

Copyright (c) 2024 - Present, Developed by [Enigmus.cc](https://enigmus.cc)

Released under the [MIT](LICENSE) license.
