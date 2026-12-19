# The Popes

A zero-dependency static reader for the researched papal sequence. The site is generated from the wiki in `research/wiki/`: pope entries, concepts, syntheses, and source pages. Official totals, reign dates, and fame lines stay as those pages print them, including contested pairs.

Live site: [https://acolyer13.github.io/popes/](https://acolyer13.github.io/popes/)

## Local build

```bash
node scripts/build.js
```

That command parses the wiki markdown, writes an allowlisted `_site/` directory, and fails if entries are empty, internal links are broken, or internal lab and log files leak into the output.

Open `_site/index.html` through any static file server. Hash routes such as `#/pope/leo-i` work on GitHub Pages without extra rewrite rules.

## What the reader includes

- Chronological timeline with century and era filters
- Instant client-side search
- Profile pages with key facts, logged claims, and linked syntheses
- Deep links of the form `https://acolyer13.github.io/popes/#/pope/gregory-i`
