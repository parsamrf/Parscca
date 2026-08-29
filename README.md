# Pars Construction LLC — website

A fast, dependency-free website. Plain HTML, CSS, and JavaScript, with no build
step and no framework. The home page stays clean, and the top-bar tabs
(Home · Services · Projects · About · Contact) swap between pages instantly
without a full reload.

Colors come straight from the logo: cobalt **blue `#0855AD`** and roof
**gray `#8E8E8E`**, over a bright background with a slow-moving brand-colored
backdrop that reacts to the cursor.

## Run it
Open `index.html` in a browser. That's it.

For a local server (recommended, so the Google Map and photos behave exactly
as they will live):
```bash
python3 -m http.server 5173      # then visit http://localhost:5173
# or:  npx serve .
```

## Structure
```
pars-construction/
├── index.html          ← all five pages (tabbed router)
├── css/styles.css      ← styling + design tokens (colors at the very top)
├── js/main.js          ← router, slideshow, map switcher, form
├── .static/            ← logo, favicon, share image
│   └── work/           ← project photos + thumbnails
├── .vs/                ← Visual Studio folder (auto-generated; placeholder)
├── .gitignore
└── README.md
```

## Projects page
The ADU build runs as a slideshow: autoplay with a progress bar, arrows,
clickable thumbnails, dots, arrow-key support, swipe on touch, and a
click-to-enlarge lightbox. Photos are ordered to tell the build story, from
the foundation pour through the finished rooms.

Only **New Residential Building** is switched on. The other four categories
are visible but disabled until you have photos for them. See
`.static/README.md` for how to add photos and re-enable a category.

## Your details (already in)
Phone, email, license number, and service area are set:
**(628) 280-7226** · **parsconstruction.ca@gmail.com** · **CSLB #1108908** ·
Bay Area, based in Fremont.

Still sample content, so edit when you're ready:
- The About-page numbers (500 projects, 15 years, 5-star rating)
- The testimonial quote
- The "Est." and project counts in general

## Connect your platforms
- **Contact form** — `js/main.js`, first line inside the function:
  ```js
  var ENDPOINT = ""; // put your form handler URL here
  ```
  Blank means demo mode (validates and confirms in the browser). To actually
  receive submissions, point it at a **Formspree** URL
  (`https://formspree.io/f/XXXX`), **Netlify Forms**, or any webhook that
  accepts a POST. Submissions would then land in your inbox.
- **Social profiles** — the Follow row on the Contact page is commented out
  since you don't have links in yet. Search `Social profiles` in
  `index.html`, drop in your URLs, and remove the comment markers.
- **Google Map** — the service-area map covers the whole Bay Area, with chips
  to jump to Fremont, San Jose, Oakland, San Francisco, Palo Alto, Hayward,
  and Walnut Creek. Edit the `data-q` and `data-z` values on those buttons to
  change the cities or zoom levels.
- **Google Business Profile** — once you have one, that's the single biggest
  win for local search. Tell me and I'll wire in reviews and a directions link.

## Notes
- Responsive down to mobile, keyboard accessible, and respects
  `prefers-reduced-motion` (animations and the moving background switch off).
- Fonts load from Google Fonts (Archivo, Hanken Grotesk, IBM Plex Mono).
- Tabs use hash URLs (`#/projects`), so the back button and bookmarks work.
- Photos were re-compressed from 12.1 MB down to about 1.9 MB, with EXIF
  rotation baked in so nothing shows up sideways.
