# VEYRA website

The website for VEYRA, an AI-powered technology studio. We design and build websites, web apps and mobile apps, and test every release automatically before it reaches users.

> **Status: live** at [veyra-automation.pages.dev](https://veyra-automation.pages.dev). The brief form sends through Formspree and Book a call uses Cal.com. The Work section shows a client project and two showcase projects we build in public, each labelled as such.

## What's in this repository

| Path | What it is |
| --- | --- |
| `index.html` | The website. It's one long page with a scroll-driven release pipeline, services in four groups (Design, Build, Test, Grow), client and showcase projects, how we work, FAQ, a project planner, the brief form and call booking. |
| `favicon.ico`, `favicon.svg` | The browser tab icon. |
| `apple-touch-icon.png`, `icon-192.png`, `icon-512.png`, `icon-maskable-512.png` | Home screen icons for iPhone and Android. |
| `site.webmanifest` | Tells phones the site's name, colours and icons. |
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
- **Logo:** the V symbol keeps the blue-violet gradient (violet `#5C29FD`, blue `#1042EB`, cyan `#00D8FA`). In the side-by-side logo it is also the first letter of VEYRA, followed by EYRA in off-white. The stacked logo puts the V above the full name. The V is the only gradient on the site.
- **Logo files:** the logo in `index.html` is a vector redraw of the VEYRA logo artwork, and the favicon and app icons are made from it. The full logo kit (horizontal and stacked logos in SVG and PNG, white-only and black-only versions, and a profile picture) is kept outside this repository.
- **Fonts:** Inter Tight for headings, Inter for text and JetBrains Mono for labels and code.

## Before launch

- [x] Connect the contact form (Formspree) and booking (Cal.com).
- [x] Add the business email address.
- [x] Add the favicon and app icons.
- [ ] Add the LinkedIn link.
- [ ] Add Cloudflare Web Analytics.
- [ ] Add more client case studies as projects finish.
- [ ] Move to the planned Astro and Tailwind setup as the site grows.

## Author

Nandha Kumar, Founder of VEYRA ([@Nandha-Kumaran](https://github.com/Nandha-Kumaran)).

Author credit lives in the commit history and the project guides, not on the website.
