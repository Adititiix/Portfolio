# Aditi S — Developer Portfolio

React + Vite single-page portfolio.

## Run

```bash
npm install
npm run dev      # local development
npm run build    # production build in dist/
npm run preview  # serve the production build
```

## Editing content

All text, links, metrics, skills, and experience live in `src/data/content.js`.
Components in `src/components/` only render that data.

## Adding project screenshots and videos

1. Put images in `public/images/<project id>/` and videos in `public/videos/<project id>/`.
2. In `src/data/content.js`, fill that project's `media` field:
   - `images`: `[{ src, alt, caption }]`. This one list drives both the card carousel (cross-fades every 5 seconds, loops, pauses on hover) and the enlargeable gallery in the project details.
   - `video`: `{ src, poster, title }`. A local .mp4/.webm plays in the native player with controls (never autoplays); YouTube, Vimeo, and Loom URLs are embedded. `poster` is also the card image when a project has no screenshots.
3. Give every image a short, accurate `alt` description.

Entries whose file does not exist yet are skipped automatically: a card with no loadable image shows its labelled illustration, and a missing video hides the demo section. Adding the file at the listed path is enough to make it appear.

## Scroll-driven sections

Projects and Skills are driven by scroll position (Lenis + GSAP ScrollTrigger, CSS sticky for pinning).

- Section lengths and timing: the `--intro`, `--reveal`, `--hold`, `--panel` numbers in `src/styles/motion.css`.
- One drawn scene per project: `src/components/scenes/`. As soon as a project's real images load, the screenshot scene replaces its illustration automatically.
- Reduced motion and very short screens get the static layouts (`ProjectsCarousel.jsx`, `SkillsGrid.jsx`).

## Deploy

The `dist/` output is static and can be hosted on Vercel, Netlify, or GitHub Pages without extra configuration.
