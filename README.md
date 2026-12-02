# Nivrelo website

The website for Nivrelo, an AI-powered technology studio. We design and build websites, web apps and mobile apps, and test every release automatically before it reaches users.

> **Status: live** at [nivrelo.pages.dev](https://nivrelo.pages.dev). The brief form sends through Formspree and Book a call uses Cal.com. The Work section shows a client project and two showcase projects we build in public, each labelled as such. The studio was renamed from VEYRA to Nivrelo in November 2026. The site address and the contact email (nivrelostudio@gmail.com) use the new name. The Cal.com link and repository names still use the old name until they move.

## What's in this repository

| Path | What it is |
| --- | --- |
| `index.html` | The website. It's one long page with a scroll-driven release pipeline, services in four groups (Design, Build, Test, Grow), client and showcase projects, how we work, FAQ, a project planner, the brief form and call booking. |
| `favicon.ico`, `favicon.svg` | The browser tab icon. |
| `apple-touch-icon.png`, `icon-192.png`, `icon-512.png`, `icon-maskable-512.png` | Home screen icons for iPhone and Android. |
| `site.webmanifest` | Tells phones the site's name, colours and icons. |
| `img/` | The EN Mathura logo, shown on its Work card. |

The page is a single HTML file with its CSS and JavaScript inside, so there is no build step. Fonts load from Google Fonts and smooth scrolling from the Lenis library.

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

- **Logo:** the Nivrelo "Saffron four" symbol, three lowercase n shapes and /. in a loop, next to the nivrelo wordmark. Clockwise from top left the four parts stand for design (saffron `#FF9F1C`), build (magenta `#FF2E7A`), automate (violet `#7B4DFF`) and test (teal `#2EE6C5`). The logo in `index.html` and the favicon and app icons come from the Nivrelo logo kit, which is kept outside this repository.
- **Website colours:** warm near-black `#0E0B0A` with off-white `#ECEBE6` text. Saffron is used for the main buttons and teal for links, highlights and "passed" states. Red `#FF5D5D` is used only when a bug is caught. Only the logo and the scroll progress bar use all four colours.
- **Fonts:** Inter Tight for headings, Inter for text and JetBrains Mono for labels and code.

## Before launch

- [x] Connect the contact form (Formspree) and booking (Cal.com).
- [x] Add the business email address.
- [x] Add the favicon and app icons.
- [ ] Add the LinkedIn link.
- [x] Switch the contact email to the Nivrelo address (`EMAIL` in `index.html`).
- [x] Move the site to nivrelo.pages.dev (`SITE` in `index.html`, which the Ask an AI buttons use).
- [ ] Move the booking link to a Nivrelo Cal.com address, then update `CAL_LINK` in `index.html`.
- [ ] Add Cloudflare Web Analytics.
- [ ] Add more client case studies as projects finish.
- [ ] Show the clinic booking and habit tracker cards again once they have real screens (they are filtered out by `wip` in `index.html`).
- [ ] Move to the planned Astro and Tailwind setup as the site grows.

## Author

Nandha Kumar, Founder of Nivrelo ([@Nandha-Kumaran](https://github.com/Nandha-Kumaran)).

Author credit lives in the commit history and the project guides, not on the website.
