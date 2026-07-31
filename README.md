# book-port — 3D bookshelf portfolio

A Stripe-Press-inspired portfolio for Josh Marowitz (Staff Product Designer,
OneSignal). A four-shelf bookcase holds a full run of books; five of them are
the case studies. Rendered in 3D with Three.js.

## Marked volumes

Only five books open. Rather than a UI badge, they're marked the way a real
shelf marks a book you're reading:

- **Gilt spines** — foil title, bands, and monogram driven by a separate
  emissive mask, so the gilding genuinely catches light. It breathes slowly,
  each volume out of phase with its neighbours. Filler books are flat matte.
- **A ribbon bookmark** rising out of the top of the block — one consistent
  amber across all five, so it reads as a single signal.
- **They stand proud** of the flush row line, breaking its rhythm.

## Interactions

- **Hover** a marked book — it pulls clear of the row, the gilt brightens,
  and a caption appears.
- **Click** — it spins off the shelf onto its own page: the book floats on
  the left, the case study slides in on the right.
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
js/main.js        Three.js scene, bookcase, shelf layout, interactions
js/covers.js      procedural cover/spine/gilt artwork (canvas textures)
js/projects.js    the five case studies (demo copy for now)
vendor/           three.js r160, vendored so the site works offline
```

## Content status

All project copy in `js/projects.js` is **placeholder demo content** —
plausible but invented numbers and narratives, to be replaced with the real
case-study copy. Each entry also controls its book's physical dimensions,
palette, and cover motif, so swapping in real content is a data-only change.
