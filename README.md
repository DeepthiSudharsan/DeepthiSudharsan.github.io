# Deepthi Sudharsan | Portfolio

An interactive portfolio for Deepthi Sudharsan, an applied AI engineer working across AI products, research, communication and mentorship.

The site is designed as a two-world experience:

- **9—5 / Professional** — product, research, podcast and talks, mentorship, and awards.
- **5—9 / Personal** — travel, books, communities, and hobbies.

Both worlds use a translucent pastel Matrix rain background, dynamic ASCII typography, orbiting gallery imagery, category navigation, hover previews, and contact sections.

## Run locally

From the repository root, start a local static server:

```bash
python3 -m http.server 8000 && open http://localhost:8000
```

Then open [http://localhost:8000](http://localhost:8000) in your browser.

The local server is recommended because the site uses relative asset paths and shared JavaScript files across the root, professional, and personal pages.

Press `Ctrl + C` in the terminal to stop the server.

## Project structure

```text
.
├── index.html                  # Choose-your-world landing page
├── css/
│   ├── style.css               # Root landing-page styles
│   └── world.css               # Shared professional/personal styles
├── js/
│   ├── main.js                 # Root page Matrix rain and ASCII cards
│   └── world.js                # Shared world-page animation and navigation
├── professional/
│   ├── index.html              # Professional world
│   ├── build.html              # Product
│   ├── research.html           # Research
│   ├── speak.html              # Podcast and talks
│   ├── mentor.html             # Mentorship
│   └── awards.html             # Awards
├── personal/
│   ├── index.html              # Personal world
│   ├── travel.html
│   ├── books.html
│   ├── communities.html
│   └── hobbies.html
└── assets/
    ├── gallery/                # Orbiting gallery imagery
    ├── home-page-cards/        # Category and detail-page artwork
    ├── publications/
    ├── companies/
    └── backgrounds/
```

## Navigation

On the root page, choose either Professional or Personal. Inside each world:

- The central ASCII artwork changes categories automatically.
- The gallery images orbit around the artwork.
- Use the lock button to pause automatic category changes.
- Once locked, use the previous and next controls to browse manually.
- Click the central artwork to open the selected category page.
- Hover over dotted-underlined About links to preview related content.

## Deployment

The live version is hosted on GitHub Pages:

[deepthisudharsan.github.io](https://deepthisudharsan.github.io/)

## Troubleshooting

If the site appears outdated after a deployment, perform a hard refresh:

- macOS: `Cmd + Shift + R`
- Windows/Linux: `Ctrl + Shift + R`

GitHub Pages may also take a few minutes to publish changes after a push.

---

Built with ❤️ and Codex (5.6 Luna)
