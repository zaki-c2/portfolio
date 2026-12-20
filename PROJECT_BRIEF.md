# Portfolio project brief (current state, Dec 19 2026)

Read this, then the repo. The repo is the source of truth for code; this file is the source of truth for intent and decisions.

## Who and what
- Owner: Zaki (Syed Zaki), BCA student, aiming at cloud security and DFIR (with AI). A long-lived personal portfolio he will add to over 3-4 years. It is noindex until launch.
- He makes the creative and aesthetic decisions. Offer options, never decide silently. Direct, no fluff. He is new to web dev (Windows, VS Code, GitHub Desktop).

## Stack and deploy (do not break)
- Astro 7, static output, no adapter. Cloudflare Workers (static assets) via Workers Builds from GitHub `zaki-c2/portfolio`, branch `master`. `wrangler.jsonc` at the root is required (name `portfolio`, `assets.directory` `./dist`). Do not add `@astrojs/cloudflare`.
- Run `npm run build` before finishing any change. Plain Astro + CSS + small scripts. No React/Tailwind. No new dependencies without asking.
- Fonts: Michroma (headings, weight 400 only) and IBM Plex Mono, via @fontsource.

## Direction: "Resolve"
A forensic lab feel: signal that resolves as you look closer. Written with the unslop skill, motion rules from Emil's skills.
- Palette (dark): bg #04070d, surface #0a1018, text #dfe7f1, muted #8794a8, line #141c28, link #8fb4e8, highlight #58b0e0, accent-deep #5b7fe8, logo #eef0ee.
- Spacing is Fibonacci rounded to a 4px grid (8, 12, 20, 32, 52, 84). Type sizes 13, 21, 34, 55. Colour balance about 62% ground, 24% surfaces and text, 14% accent and texture.
- Textures never share a screen region: ordered dither (hero portrait), error-diffusion dither (story photo), dot-matrix wave grid (hero background), ASCII scramble (work titles on hover only). Reading areas stay textureless. No glass, bento, gradients, looping motion, or uppercase tracked labels except where necessary.
- Rejected: liquid-glass-js, Watermelon UI, bento grids, typing keyboard, ID-card styles, separate Museum and Contact pages, Cline.

## What exists
- One-page home made of: intro animation, hero (dithered portrait, name, focus, buttons, wave grid), highlights row (hidden until counts exist), then chapters that expand in place: What I do, What pulls me in, Where I'm headed, The work, The proof. Footer has social flip buttons. Push menu jumps to chapters.
- Full case files stay on their own pages: `/writing` and `/writing/[slug]`.
- Intro (`Intro.astro`): white sheet rotates and shrinks into the logo diamond, a black bolt cuts the pattern, the centre diamond pops, "Welcome" fades in. Once per session, any click or key skips it, off under reduced motion.
- Logo geometry lives in `src/lib/logo.ts` (a square diamond with a 180-degree symmetric bolt). Favicon is generated from it.
- Content: `src/data/site.json` (name, focus, tags, socials, email, portrait tone), `src/data/story.json` (chapters; `draft: true` chapters show in dev only), and the content collections in `src/content/*` (writeups, certifications, skills, stats, roadmap, competitions, community, articles, education, experience). Empty sections hide themselves, and so do menu items.
- Image tones: `site.json` `portrait.tone` and `storyImage.tone` accept `color`, `tint`, `bw`. Regenerate images with `python3 tools/dither.py` (see its header).

## Still to do
1. Zaki's own words for "What pulls me in" and "Where I'm headed" (set `draft: false` in story.json), his focus tags, and the handles for LinkedIn, Instagram, TryHackMe, email in `site.json`.
2. Real content: first case file(s), certificates, experience. Delete the example drafts before launch.
3. Review passes: accessibility review, design critique, impeccable `detect`.
4. Later upgrades: stipple constellation for skills, ASCII edge fade on the portrait, one hairline figure for a Lab, a security-headers/CSP review, custom domain, remove noindex.
