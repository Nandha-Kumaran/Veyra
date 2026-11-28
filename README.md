# VEYRA website

The website for VEYRA, an AI-powered technology studio. We design and build websites, web apps and mobile apps, and test every release automatically before it reaches users.

> **Status: preview.** The contact form and booking aren't connected yet. The projects on the site are demo projects we build in public, and they are labelled as demos.

## What's in this repository

| Path | What it is |
| --- | --- |
| `index.html` | The current website. It's one long page with a scroll-driven release pipeline, services in four groups (Design, Build, Test, Grow), demo projects, how we work, FAQ and a project planner. |
| `previews/colours.html` | Colour comparison page. A bar at the bottom switches between the brand colour options. |
| `previews/qa-focused.html` | The earlier version of the site, focused only on test automation services. |

Each page is a single HTML file with its CSS and JavaScript inside, so there is no build step. Fonts load from Google Fonts and smooth scrolling from the Lenis library.

## Run it locally

Open `index.html` in a browser, or serve the folder:

```sh
npx serve .
```

## Deploy on Cloudflare Pages

1. In the Cloudflare dashboard, create a Pages project and connect it to this repository.
2. Set the framework preset to **None**, leave the build command empty and set the build output directory to `/`.
3. Every push to `main` then redeploys the site at `<project-name>.pages.dev`.

## Brand

- **Website colours:** signal green `#5CF28A` on near-black `#0B0C0E`, used for buttons, links and "passed" states. Red `#FF5D5D` is used only when a bug is caught.
- **Logo:** the V mark keeps the blue-violet gradient (violet `#5C29FD`, blue `#1042EB`, cyan `#00D8FA`), and the VEYRA wordmark is off-white. The logo is the only gradient on the site.
- **Logo files:** the logo in `index.html` is a vector redraw of the VEYRA logo artwork, made for the website. Final logo files (SVG, plus white-only and black-only versions) are still to come.
- **Fonts:** Inter Tight for headings, Inter for text and JetBrains Mono for labels and code.

## Before launch

- [ ] Connect the contact form (Formspree) and booking (Cal.com).
- [ ] Add the real email address and LinkedIn link.
- [ ] Add Cloudflare Web Analytics.
- [ ] Replace the demo project pages with real case studies as projects finish.
- [ ] Move to the planned Astro and Tailwind setup as the site grows.

## Author

Nandha Kumar, Founder of VEYRA ([@Nandha-Kumaran](https://github.com/Nandha-Kumaran)).

Author credit lives in the commit history and the project guides, not on the website.
