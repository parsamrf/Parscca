# .static — asset folder

- `logo.png` — your logo, background removed and margins trimmed (header, share icon)
- `logo-light.png` — recolored version for the dark footer (white wordmark)
- `favicon.svg` — browser-tab icon
- `og-image.svg` — social-share preview image
- `work/` — project photos

## The logo files
The original `LOGO.png` had **no transparency**. Its "clear" background was a
checkerboard baked into the actual pixels, which showed up on the site as a
pale gray box around the mark. Both files here have a real alpha channel and
the empty margin cropped off, so the logo sits clean on any background and
reads much larger at the same height.

If you ever replace the logo, export it as a PNG with a genuinely transparent
background (or send the original vector/SVG, which is better still).

## Adding more project photos
1. Drop images into `work/`. Keep them under ~1800px on the long edge and
   save around quality 80, so pages stay fast.
2. In `index.html`, copy an existing `<div class="show__slide">` block inside
   the slideshow and point it at your file. Each slide needs:
   - `data-stage` — the badge text (Foundation, Framing, Finished, Before, After)
   - `data-title` and `data-desc` — the caption
   - two `<img>` tags with the same `src`: `.show__fill` (blurred backdrop)
     and `.show__img` (the sharp photo)
3. Also save a small version named `thumb-yourphoto.jpg` in `work/`. The
   thumbnail strip is built automatically by swapping `work/x.jpg` for
   `work/thumb-x.jpg`, so the name has to match.

## Turning the other categories back on
In `index.html`, the Projects page has one live category. To add another:
1. Remove `disabled` from that category's `<button class="filter">`.
2. Add a `<div class="proj" data-cat="kitchen">` block with its own slideshow.
The filter shows whichever `.proj` block matches the selected category.

## Note about the leading dot
You asked for a `.static` folder, so that's what this is. A dot-prefixed
folder is hidden, and some static hosts (GitHub Pages, for one) skip files
that start with a dot. If images fail to load *after deploying*, that's why.
Either rename this to `static/` (no dot) and update the paths in
`index.html`, or use a host that serves dotfiles (Netlify, Vercel, and most
Node setups do).
