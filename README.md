# book-port — 3D bookshelf portfolio

A Stripe-Press-inspired portfolio for Josh Marowitz (Staff Product Designer,
OneSignal). Five case studies live as books on a single minimal shelf,
rendered in 3D with Three.js.

## Interactions

- **Hover** a book — it eases off the shelf and a caption appears.
- **Click** a book — it spins off the shelf onto its own page: the book
  floats on the left, the case study slides in on the right.
- **Back to the shelf** (or `Esc`, or clicking the empty stage) returns the
  book; **Next** at the bottom of a case study flows to the following book.

## Running locally

ES modules need a server (opening `index.html` via `file://` won't work):

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

Any static host (GitHub Pages, Netlify, Vercel) works as-is — there is no
build step.

## Structure

```
index.html        page shell, import map, panel markup
css/style.css     typography + detail-panel styling
js/main.js        Three.js scene, shelf, animations, interactions
js/covers.js      procedural cover/spine artwork (canvas textures)
js/projects.js    the five case studies (demo copy for now)
vendor/           three.js r160, vendored so the site works offline
```

## Content status

All project copy in `js/projects.js` is **placeholder demo content** —
plausible but invented numbers and narratives, to be replaced with the real
case-study copy. Each entry also controls its book's physical dimensions,
palette, and cover motif, so swapping in real content is a data-only change.
