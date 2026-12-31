# Nivrelo website

The website for Nivrelo, a test automation consultancy. We build Playwright and Appium test suites, move Selenium suites to Playwright, set up frameworks and CI/CD, and maintain tests on monthly plans.

> **Status: live** at [nivrelostudio.com](https://nivrelostudio.com). The brief form sends through Formspree and Book a call uses Cal.com. The Work section shows a client project and two showcase projects we build in public, each labelled as such. Search engines and AI assistants can read every section without running the page script (see [Keep the page readable for AI assistants](#keep-the-page-readable-for-ai-assistants)). In December 2026 the site moved to test automation only, with published prices. The studio was renamed from VEYRA to Nivrelo in November 2026. The site address and the contact email (nivrelostudio@gmail.com) use the new name. The Cal.com link and repository names still use the old name until they move.

## What's in this repository

| Path | What it is |
| --- | --- |
| `index.html` | The website. It's one long page that opens on the Nivrelo symbol in 3D, which comes apart into our four service groups as you scroll and snaps back together, then services in four groups (Automate, Migrate, Integrate, Maintain), client and showcase projects, a simulated test run, how we work, pricing (the Founding Client Program, project packages and maintenance plans), FAQ, a project planner, the brief form and call booking. |
| `favicon.ico`, `favicon.svg` | The browser tab icon. |
| `apple-touch-icon.png`, `icon-192.png`, `icon-512.png`, `icon-maskable-512.png` | Home screen icons for iPhone and Android. |
| `site.webmanifest` | Tells phones the site's name, colours and icons. |
| `selenium-to-playwright/`, `playwright-testing/`, `appium-mobile-testing/` | One page for each service that clients search for by name. The text is in `scripts/service-pages.js` and the styles in `css/service.css`. Don't edit the HTML by hand. |
| `test-automation-cost/`, `selenium-to-playwright-cost/` | Guides that answer what companies ask before they contact anyone. The text is in `scripts/guide-pages.js` and the prices come from `index.html`. Don't edit the HTML by hand. |
| `404.html` | The page for a broken link: the symbol's parts drift apart around a failed test. Cloudflare Pages serves it, with a 404 status, for any address that doesn't exist. |
| `js/nx-hero.js` | The 3D symbol at the top of the page (three.js, built from `scripts/hero3d/`). Without WebGL, with reduced motion or without JavaScript, the page shows a still image and a plain list of the four groups instead. |
| `img/` | The EN Mathura logo, shown on its Work card, and in `img/nx/` still images of the 3D symbol for the top of the page and the 404 page. |
| `llms.txt` | A plain summary of Nivrelo for AI assistants: services, work, process, pricing, FAQ and contact. Linked from the footer. |
| `robots.txt`, `sitemap.xml` | Let search engines and AI crawlers read the site and find the page. |
| `scripts/prerender.js` | Writes the static copy of the page sections, the head tags, the service pages and the three files above. |
| `scripts/hero3d/` | Source of `js/nx-hero.js`. To rebuild it: `npm i three esbuild`, then `npx esbuild scripts/hero3d/nx-hero.js --bundle --format=esm --minify --outfile=js/nx-hero.js`. |

The page is a single HTML file with its CSS and JavaScript inside, so there is no build step on Cloudflare. The 3D symbol is the one exception: its script is built once and committed as `js/nx-hero.js`, so Cloudflare still has nothing to build. Fonts load from Google Fonts and smooth scrolling from the Lenis library.

## Run it locally

Open `index.html` in a browser, or serve the folder:

```sh
npx serve .
```

## Keep the page readable for AI assistants

Most sections of `index.html` (services, work, process, pricing, FAQ and the Ask an AI buttons) are drawn by the page script. Search engines and AI assistants such as ChatGPT, Claude and Perplexity usually read the HTML without running it, so a static copy of those sections sits in the HTML between `<!--pre:...-->` markers. The script redraws them for visitors, so the copy never shows on screen.

After you change the services, work, process, pricing, FAQ, `SITE` or `EMAIL` in `index.html`, run the prerender script and commit what it changes:

```sh
npm i --no-save playwright && npx playwright install chromium   # first time only
node scripts/prerender.js
```

It refreshes the static copy, the canonical link, link preview tags and structured data (JSON-LD) in the `<head>`, and `llms.txt`, `robots.txt` and `sitemap.xml`. Running it again with nothing changed leaves the files as they are, apart from the date in the sitemap, so it is safe to run whenever you are unsure.

## Add a partner program

Add a company to `partners` in `index.html` only after it has accepted Nivrelo in writing, with the exact title it gave us and a link to its page. Then run the prerender script. An application that is still open is not a partnership, and a company's logo needs its permission. While the list is empty, the site shows nothing.

## Test the site

The Playwright tests in `tests/` check links, prices, case studies, the brief form, phone layout and accessibility. They never send a real enquiry. GitHub Actions runs them on every pull request, and every morning against the live site.

```sh
cd tests
npm ci && npx playwright install chromium
npm test                                       # this folder's files
BASE_URL=https://nivrelostudio.com npm test    # the live site
```

## Deploy on Cloudflare Pages

1. In the Cloudflare dashboard, create a Pages project and connect it to this repository.
2. Set the framework preset to **None**, leave the build command empty and set the build output directory to `/`.
3. Every push to `main` then redeploys the site at `<project-name>.pages.dev` and at nivrelostudio.com, its custom domain.

## Brand

- **Logo:** the Nivrelo "Saffron four" symbol, three lowercase n shapes and /. in a loop, next to the nivrelo wordmark. On the website the four parts stand for the four things we do. Clockwise from top left: automate (saffron `#FF9F1C`), migrate (magenta `#FF2E7A`), maintain (violet `#7B4DFF`) and integrate (teal `#2EE6C5`). The logo in `index.html` and the favicon and app icons come from the Nivrelo logo kit, which is kept outside this repository.
- **Website look ("Aurora Bento"):** white rounded tiles on a pale grey canvas `#F6F6F9`, lit by soft light in the four logo colours. Text and main buttons are near-black `#0E1020`, links and kickers are violet `#5B3EF0`, and the highlight gradient runs from violet to magenta to saffron. Green `#0A7A5C` marks passed checks and red `#D1303A` is used only when a bug is caught.
- **Fonts:** Geist for headings and text, and Geist Mono for labels, tags and numbers.

## Before launch

- [x] Connect the contact form (Formspree) and booking (Cal.com).
- [x] Add the business email address.
- [x] Add the favicon and app icons.
- [x] Add the LinkedIn link (`LINKEDIN` in `index.html`, shown in the footer). It points to the founder's profile until there is a company page.
- [x] Switch the contact email to the Nivrelo address (`EMAIL` in `index.html`).
- [x] Move the site to nivrelostudio.com (`SITE` in `index.html`, which the Ask an AI buttons use).
- [ ] Move the booking link to a Nivrelo Cal.com address, then update `CAL_LINK` in `index.html`.
- [x] Make every section readable for search engines and AI assistants (static copy, structured data, `llms.txt`, `robots.txt`, `sitemap.xml`).
- [ ] Add a 1200 x 630 link preview image. Link previews use the app icon until then.
- [ ] Add Cloudflare Web Analytics.
- [ ] Take the Founding Client Program off the top of the page and out of the pricing section once three founding clients have signed (the `nx-kick` link and `pricing.founding` in `index.html`).
- [ ] Add more client case studies as projects finish.
- [ ] Move to the planned Astro and Tailwind setup as the site grows.

## Author

Nandha Kumar, Founder of Nivrelo ([@Nandha-Kumaran](https://github.com/Nandha-Kumaran) on GitHub, [LinkedIn](https://www.linkedin.com/in/nandhasurya/)).

Author credit lives in the commit history and the project guides, not on the website.
