# Deepthi Sudharsan | Portfolio

An interactive, single-page portfolio for Deepthi Sudharsan: an AI engineer, researcher, product builder, speaker, and mentor.

The site presents portfolio content through a terminal-inspired interface with a sticky section navigator, a multilingual animated hero, profile imagery, Matrix-style background animation, searchable mentorship testimonials, embedded media, paper viewers, and external credential links.

## Run locally

From the repository root, start a local static server:

```bash
python3 -m http.server 8000
```

Then open [http://localhost:8000](http://localhost:8000) in a browser. A local server is recommended so relative asset paths, JavaScript data files, iframes, and external embeds work consistently.

Press `Ctrl + C` to stop the server.

## Current portfolio sections

The main page is driven by `js/main.js` and includes:

- `aboutdeepthi` — experience, education, and skills
- `work` — products and research
- `mentorship` — mentorship experience, platforms, and testimonials
- `talksandmedia` — talks and presentations, interviews and podcasts, courses, and other media
- `accolades` — awards, recognitions, achievements, and certifications
- `community` — volunteering and recommendations
- Contact links — available beside the hero introduction

Portfolio sections are visible in the main scrolling page, with a sticky navigator for jumping between them. Navigator clicks are tracked as Umami `section_navigation` events without adding section fragments to the URL. Research paper readers close when scrolled out of view.

Dated portfolio entries are displayed newest first; entries without a usable date remain after dated entries.

## Project structure

```text
.
├── index.html                  # Single-page portfolio shell
├── css/
│   └── style.css               # Portfolio layout, components, and responsive styles
├── data/
│   └── portfolio.json           # Complete portfolio, awards, mentorship and testimonial data
├── js/
│   └── main.js                  # JSON loader, interface rendering, and Matrix animation
└── assets/
    ├── achievements/            # Achievement images
    ├── awards/                  # Award imagery
    ├── companies/               # Company logos
    ├── education/               # Education imagery
    ├── profile/                 # Profile image
    ├── publications/selected/   # Research paper thumbnails
    ├── recognition/             # Recognition media
    └── research-talks/          # Talk and presentation images
```

## Updating content

Most visible content is maintained in the `DATA` object in `js/main.js`. The main maintenance areas are:

- `DATA.experience`, `DATA.education`, and `DATA.skills`
- `DATA.products` and `DATA.research`
- `DATA.talks_and_media`
- `DATA.awards`, `DATA.recognitions`, `DATA.achievements`, and `DATA.certifications`
- `DATA.volunteering` and `DATA.recommendations`
- `DATA.mentorship`, including platform totals and country-level student counts

When adding an image, place it in the appropriate `assets/` subdirectory and reference its relative path from the data record. Mentorship totals and country counts are derived from the platform dictionaries rather than maintained separately.

## Deployment

The site is designed for static hosting, including GitHub Pages:

[deepthisudharsan.github.io](https://deepthisudharsan.github.io/)

## Troubleshooting

If the site appears outdated after deployment, perform a hard refresh:

- macOS: `Cmd + Shift + R`
- Windows/Linux: `Ctrl + Shift + R`

GitHub Pages may take a few minutes to publish changes after a push.

---

Built with love and AI.
