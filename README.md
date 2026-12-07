# Alankaara.ai Website

A single-page, static lead-generation site (HTML/CSS/JS, no build step).

## Quick edits

| What | Where |
|---|---|
| WhatsApp number, email, city | `js/config.js` (one place; the whole site updates) |
| Headlines, feature text, descriptions | `index.html` |
| Colours, fonts, spacing | top of `css/styles.css` (`:root` variables) |
| Google Analytics / Meta Pixel | commented block in `<head>` of `index.html` |

The WhatsApp number in `config.js` must be **digits only, with the country code** (e.g. `919849923508`).
`index.html` also contains the number as a fallback in the links and the structured data; update it there as well if it ever changes.

## Swapping in your assets

| Asset | File | Notes |
|---|---|---|
| Logo | inline SVG `#i-mark` in `index.html` + `favicon.svg` | Send an SVG logo and it can replace the arch mark |
| Hero loop (muted, autoplay) | `assets/video/hero-loop.mp4` | Portrait 540×960, H.264, ≤ 2 MB, no audio |
| Full demo (tap to play) | `assets/video/demo-720.mp4` | Portrait 720×1280, H.264 |
| Video posters | `assets/video/hero-poster.webp`, `poster.webp/.jpg` | 9:16 frames |
| Before / after (Why Us) | `assets/img/before.webp`, `after.webp` | 9:16 portrait |
| WhatsApp share preview | `assets/og-image.jpg` | 1200×630 |

The original 57 MB phone video is kept in `source/` and is **not** part of the site.

Re-encoding a new demo video (with ffmpeg):

```
ffmpeg -i input.mov -vf "scale=720:1280,format=yuv420p" -c:v libx264 -crf 27 -maxrate 1300k -bufsize 2600k -movflags +faststart -c:a aac -b:a 96k assets/video/demo-720.mp4
```

## Preview locally

```
python -m http.server 8000
```

Then open http://localhost:8000.

## Deploy (recommended: Netlify, free)

1. Go to https://app.netlify.com/drop.
2. Drag in the project folder **without** the `source/` folder (copy everything except `source/` into a new folder first).
3. In **Domain management**, add `alankaara.ai` and set the DNS records your registrar shows (Netlify gives the exact A/CNAME values). HTTPS is automatic.

Vercel works too: `npx vercel` from this folder (the `.vercelignore` already skips `source/`).

After going live, test the link preview: paste the URL in a WhatsApp chat, or use https://developers.facebook.com/tools/debug/.

## How the enquiry works

- The visitor picks screen, mounting and size (or taps **Select** on any card), and enters name, business and city.
- **Send Requirement on WhatsApp** opens `wa.me/<number>` with the message pre-filled.
- Shareable pre-filled links work, e.g. `https://alankaara.ai/#enquire?screen=ir&mount=wall&size=43`.
