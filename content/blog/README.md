# Blog articles

One Markdown file per published article: `content/blog/<slug>.md`. The file name is the URL:
`content/blog/how-ifta-is-calculated.md` → `https://integratedtech.ca/blog/how-ifta-is-calculated`.

The build (`scripts/build-blog.js`) turns every `status: published` article into:

- an entry on `/blog`, newest first
- a prerendered page at `/blog/<slug>` with its title, description, canonical URL,
  `og:type=article` social tags and BlogPosting structured data
- an entry in `sitemap.xml`

Drafts and previews are not stored here; they live in the publishing tool's private storage.

## Front matter

```markdown
---
title: How IFTA fuel tax is calculated        # required, 110 characters max
description: One or two sentences for search results and social previews.   # required, 50–200 characters
date: 2026-12-01                              # required, YYYY-MM-DD (publish date)
updated: 2026-12-15                           # optional, YYYY-MM-DD
status: published                             # required: published or draft
author: Integra AI                            # optional (default: Integra AI)
image: https://media.example.com/ifta.jpg     # optional social preview, absolute https URL, 1200×630
imageAlt: A fuel receipt next to a trip sheet # required when image is set
tags: [IFTA, Regulations]                     # optional; the first tag shows above the title.
                                              # Tag "Regulations" to also list the article on /regulations.
---
```

## Body rules

- Start with paragraphs or `##` headings. Don't use `#`: the title is the page heading.
- 200 characters minimum.
- Raw HTML is shown as text, not run. Images must be absolute `https://` URLs.
- Links: `https://`, `mailto:`, or site paths like `/free-tools/ifta-calculator`.

Check an article locally with `npm run check:content`. Pull requests run the same check.
