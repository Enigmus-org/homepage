# Review: press-kit-icon-7

Branch `press-kit-icon-7` against `main` (`git diff main...HEAD`), PR #10 "Carry the lined-bubble icon to the press kit, favicons and social card". Reviewed 2026-12-18 at `e69ae33`.

The PR's head on GitHub is `dc9c00e`; the last three commits (`b2c00de`, `b78ed6f`, `e69ae33`) are local only. The review covers all five.

## Verdict

Ready to merge after the PR description is updated (finding 4). Findings 1 and 2 are small visual flaws in the cut icons, worth a re-cut but not blocking. No security issues.

## What was checked

- No CI runs on pull requests (`publish.yml` only deploys on push to `main`), so lint and the export were run locally.
- `npm run lint`: 0 errors, 1 warning that predates the branch (`DeviceFrames.js`, `no-img-element`).
- `npm run export` builds. In `out/index.html`, `out/press-kit.html` and a post, each icon link, the manifest link and `apple-mobile-web-app-title` appear exactly once, confirming the duplicate fix in `e69ae33`.
- `feed.xml` and `feed.json` point at `/press/enigmus-app-icon-512.png`, which exists in `out/`. Every `/press/` link on the press kit page resolves.
- No references remain to the deleted files (`images/favicon.png`, `logo-512.png`, `logo-512-light.png`, `web-app-manifest-512x512.png`, `586-lock-mark*`), apart from the README's `git show 340bdbf:...` line, which resolves.
- `favicon.ico` frames: 16, 48, 64, 128 and 256 are pixel-identical to the files the README names; 32 differs, as documented (rendered from `favicon.svg`).
- `586-bubble-mark-white.png` matches `586-bubble-mark.svg`. The three lines in `favicon.svg` are the mark's lines under the path's `scale(1.18)` transform (x 352, widths 319 / 248 / 153), moved onto the 32 px grid as the README describes.
- ASCII check is clean; new files are mode 644.

## Findings

### 1. Low: the apple-touch icon shows a pale edge on the home screen

`public/apple-touch-icon.png` is the raw AppIcon art: an off-white canvas (corner pixel `rgb(250,249,252)`) with the blue rounded square drawn on it and the square's shadow along the bottom. iOS masks the full 180x180 image with its own rounded shape, so whatever lies inside that mask but outside the drawn square shows up. Rows 178-179 are a pale blue-white strip (`rgb(129,180,236)`, `rgb(169,209,244)`), and a 1 px off-white rim follows the corner arcs. Under a radius-40 mask both are visible at 8x zoom; at 1x it is a faint light line along the bottom of the home-screen icon. Making the image opaque is still an improvement on `main`, where the transparent corners render black.

Fix: give iOS a full-bleed square. For example, crop the opaque square from the transparent 1024 icon (`1024x1016+0+0`), resize to `180x180!` and flatten onto the gradient's bottom blue (about `#1791F8`), so the corners iOS trims are blue, not off-white.

### 2. Nit: the transparent icons are 8 px short and top-aligned

The cut-out shape in `press/enigmus-app-icon-1024.png` has bounding box `1024x1016+0+0`: flush with the top, left and right edges, 8 empty rows at the bottom. The corner arcs measure the same at top and bottom (radius about 229), so the shape is a 1024x1016 rounded rectangle, 0.8% shorter than it is wide, not a square cut off at the bottom. The same holds at every size derived from it: 4 px at 512, 2 at 192, 1 at 96 and 48. At favicon and header sizes this cannot be seen; on the press kit the 512 preview sits 4 px high. The likely cause is that the shadow trim removed the square's bottom rows along with the shadow.

Fix (optional): re-cut so the square is centered, or pad 4 px at the top and 4 px at the bottom at 1024 before resizing. Leaving it is defensible.

### 3. Pre-existing: both manifest icons are `"any maskable"` with transparent corners

`site.webmanifest` marks the 192 and 512 icons `"purpose": "any maskable"`. Both are transparent outside the rounded square, and the new art fills the canvas edge to edge. A launcher that applies a maskable icon with a squircle or small-radius mask exposes the transparent corners, which show as black or white. The branch edits this file but does not cause the problem: on `main` the 512 entry was already a copy of the same transparent press icon.

Fix: list the transparent icons as `"any"` only, and add a separate `"maskable"` entry: an opaque, full-bleed square with the mark inside the central 80% safe zone. The full-bleed square from finding 1 could serve as its base.

### 4. Nit: the PR description no longer matches the branch

The description was written at `dc9c00e`. It says `images/favicon.png` and `logo-512.png` were "replaced"; after `b78ed6f` they are deleted, along with `logo-512-light.png` and `web-app-manifest-512x512.png`, and the feed logo and manifest point at `press/enigmus-app-icon-512.png`. It also leaves out the vector `favicon.svg` and its 32 px ICO frame (`b2c00de`), and the removal of the duplicate icon links from `_app.js` (`e69ae33`). Update it after pushing.

### 5. Pre-existing nit: the RSS channel image is 512x512

`feed.xml`'s `<image><url>` is `config.site.logo`, now `press/enigmus-app-icon-512.png`. RSS 2.0 caps the channel image at 144 wide and 400 high (default 88x31), so strict readers and validators flag it; the old `logo-512.png` was 512 as well. JSON Feed's `icon` should be 512x512, so the same value is right there. A separate key for the RSS image pointing at `images/enigmus-icon-96.png` would satisfy both.

### 6. Pre-existing nit: the press kit forbids recolors and then allows them

The intro says "The marks should not be modified (no recolors, distortions, or added elements)". The Bubble mark section says the white fill "can be re-colored in CSS via `fill`", and the usage guidelines say the mark "can be tinted to any accent color when used in-app". The branch rewrote both of the later lines and kept the contradiction. Pick one rule, for example: press use keeps the white mark, and tinting applies only inside the app.

## Notes, no change needed

- Timing. Row 6's trigger was the first app release that ships the new icon (app #157). Merging before that release puts the new icon on the site while the App Store still shows the old one; the PR says so. The removed row also said rows 6 and 7 together close "the enigmus.cc half of app #157", so the app's task list needs updating too.
- Caching. `favicon.ico`, `favicon.svg`, `apple-touch-icon.png` and `enigmus-open-graph.png` keep their URLs. Browsers hold favicons for a long time, and link-preview services (Slack, X, iMessage, Facebook) cache the card by URL, so the old lock can still show for days. A rescrape in each platform's debug tool refreshes a preview. Renaming the card file would also force a refresh, at the cost of changing `meta_image`.
- Coupling. The feed logo and manifest now point into `public/press/`, so a press-kit rename or refresh also changes site icons. This is deliberate, and the new README "Site Icons" section says to `git grep` before renaming.
- Old URLs. `/press/586-lock-mark*.{png,svg}`, `/images/favicon.png`, `/images/logo-512*.png` and `/web-app-manifest-512x512.png` now 404. This is intended for the lock mark (so an old link cannot serve new art) and harmless for the others, since nothing in the repo or the generated feeds links them.

## Security

Nothing to flag. The change is static assets, link tags and Markdown.

- Neither `favicon.svg` nor `586-bubble-mark.svg` contains `<script>`, event-handler attributes, `href` / `xlink:href`, `<image>` or `<foreignObject>`; both are self-contained paths and rects served from the same origin. The new `favicon.svg` replaces a 394 KB SVG that wrapped a base64 PNG.
- The added and modified PNGs carry only EXIF colour space and pixel dimensions: no file paths, author, software or location metadata.
- No dependency changes. The only code change removes the `config` import and the `favicon` read from `_document.js`, and the icon links from `_app.js`; nothing reads input.
