/*
  The service pages: one address for each service that clients search for by name.
  scripts/prerender.js calls writeServicePages(), so run that script after editing this file.
  Prices are read from the services in index.html, so they can't drift apart.
*/
const fs = require('fs');
const path = require('path');
const { guideLinks } = require('./guide-links');

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const pages = [
  {
    slug: 'selenium-to-playwright',
    service: 'Selenium to Playwright Migration',
    title: 'Selenium to Playwright migration service | Nivrelo',
    desc: 'We move your Selenium suite to Playwright in stages, with both suites running side by side, so you never lose coverage. Fixed quotes after a free call.',
    h1: 'Selenium to Playwright, without a gap in coverage',
    lead: 'We move your suite one area at a time and run old and new tests side by side. A Selenium test is retired only when its Playwright version has proved stable.',
    facts: [['First step', 'Pilot of one area'], ['Pilot time', '1 to 2 weeks']],
    code: {
      h: 'The same login test, before and after',
      p: 'Most of the waiting code disappears. Playwright waits for a button to be visible, still and enabled before it clicks, and its checks retry until they pass or time out.',
      figs: [
        ['Selenium, Java', `WebDriverWait wait =
  new WebDriverWait(driver, Duration.ofSeconds(10));

driver.get(baseUrl + "/login");
wait.until(ExpectedConditions
  .visibilityOfElementLocated(By.id("email")))
  .sendKeys("user@example.com");
driver.findElement(By.id("password"))
  .sendKeys(password);
wait.until(ExpectedConditions
  .elementToBeClickable(By.id("login-button")))
  .click();
assertTrue(wait.until(ExpectedConditions
  .urlContains("/dashboard")));`],
        ['Playwright, TypeScript', `await page.goto('/login');
await page.getByLabel('Email')
  .fill('user@example.com');
await page.getByLabel('Password')
  .fill(password);
await page.getByRole('button', { name: 'Log in' })
  .click();
await expect(page).toHaveURL(/dashboard/);`],
      ],
    },
    table: {
      h: 'What each part of your suite becomes',
      head: ['In Selenium', 'In Playwright', 'What we do'],
      rows: [
        ['WebDriverWait and sleeps', 'Built-in waiting', 'Remove them, and look at why each long sleep was there'],
        ['XPath and CSS locators', 'Role, label and test id locators', 'Rewrite them around what the user sees'],
        ['Page objects', 'Page objects and fixtures', 'Keep your structure where it works'],
        ['Selenium Grid', 'Parallel workers and shards', 'Set up in your CI'],
        ['Screenshots on failure', 'Traces, screenshots and video', 'Keep them for failed tests only'],
      ],
    },
    steps: { h: 'How a migration runs', track: 'mig' },
    fit: {
      h: 'When we would tell you to wait',
      yes: ['Tests fail for reasons nobody can explain', 'A full run takes so long that people skip it', 'You want tests to run on every pull request'],
      no: ['You must test in real Safari or in old browsers. Playwright brings its own WebKit build, which is close to Safari but is not Safari', 'The suite is small, stable and trusted. Moving it would cost more than it gives back', 'The product will be rebuilt soon. Write the new tests for the new version instead'],
    },
    faq: [
      ['Do you convert the tests automatically?', 'AI drafts a first version when you agree to that in writing, and we review and harden every test by hand. A line-by-line conversion keeps the old problems, so we rewrite waits and locators.'],
      ['Our suite is in Java. Do we have to change language?', 'We write Playwright in TypeScript or JavaScript. Playwright itself also has Java, Python and .NET versions, so if your team must stay in one of those, tell us on the first call and we will say honestly if we are the right fit.'],
      ['What happens to releases during the migration?', 'Nothing changes. Your Selenium suite keeps running until each part has been replaced, so every release is still checked.'],
      ['How do we know that nothing was lost?', 'You get a list that matches each old test to its new one, with the ones we suggest dropping and the reason for each. Nothing is dropped without your yes.'],
    ],
  },
  {
    slug: 'playwright-testing',
    service: 'Playwright Web Automation',
    title: 'Playwright test automation service | Nivrelo',
    desc: 'We build Playwright test suites in your own repository: 10 to 15 key flows in 1 to 2 weeks, running on every pull request. Published prices.',
    h1: 'Playwright tests for the flows you cannot afford to break',
    lead: 'Sign-up, login, checkout, search. We automate your 10 to 15 most important flows in your own repository, so each change is checked before your customers see it.',
    facts: [['First step', '10 to 15 scenarios'], ['Time', '1 to 2 weeks']],
    code: {
      h: 'Tests your team can read',
      p: 'A good test reads like the thing a user does. This one comes from our public showcase project, which you can open and run yourself.',
      figs: [['Playwright, TypeScript', `test('items can be removed from the cart page', async ({ seedCart, cartPage }) => {
  await seedCart(PRODUCTS.backpack, PRODUCTS.bikeLight);
  await cartPage.goto();
  await expect(cartPage.items).toHaveCount(2);
  …
});`]],
      link: ['See the full project on GitHub', 'https://github.com/Nandha-Kumaran/Veyra-Playwright-WebProject'],
    },
    table: {
      h: 'What is in your repository at the end',
      head: ['You get', 'What it is for'],
      rows: [
        ['10 to 15 working tests', 'Your key flows, checked in Chromium, Firefox and WebKit'],
        ['Page objects and fixtures', 'When a screen changes, you fix it in one place'],
        ['Reports with screenshots', 'See what failed without running anything again'],
        ['Documentation', 'A new developer can add a test on the first day'],
        ['A final demo', 'We walk your team through the suite'],
      ],
    },
    steps: { h: 'From the first call to a running suite', track: 'new' },
    fit: {
      h: 'Is this the right time for you?',
      yes: ['You release every week or more, and somebody clicks through the same screens each time', 'A bug reached customers in a flow that used to work', 'You are hiring a tester and want a suite ready for them'],
      no: ['The main screens still change every few days. Start when they settle', 'You need load or security tests. We do not offer those, and will say so', 'You need tests for an app store app. See our Appium page'],
    },
    faq: [
      ['Who owns the tests?', 'You do. Once the project is paid, the test code, reports and documents are yours, in your repository.'],
      ['Do you need access to our production system?', 'No. We work only in your test environment, with test accounts, and keep passwords out of the code.'],
      ['What if tests start to fail after you leave?', 'For 30 days after you accept the project, we fix anything that does not meet the agreed criteria at no charge. After that your team can own the suite, or you can take a monthly plan.'],
      ['Can you add the tests to our CI?', 'Yes. We set up GitHub Actions, Jenkins or GitLab CI, so that the suite runs on every pull request.'],
    ],
  },
  {
    slug: 'appium-mobile-testing',
    service: 'Appium Mobile Automation',
    title: 'Appium mobile app test automation service | Nivrelo',
    desc: 'We build Appium test suites in Java for Android and iOS apps, run on emulators, real devices or a device cloud. Published prices, fixed quotes.',
    h1: 'Appium tests for your Android and iOS app',
    lead: 'A bad app release is slow to take back, because the store and your users decide when the fix arrives. We automate the screens that matter, so problems are found before you submit.',
    facts: [['Written in', 'Java'], ['Runs on', 'Emulators, devices, clouds']],
    code: {
      h: 'Tests that wait for the app, not for the clock',
      p: 'Fixed sleeps are a common reason for flaky mobile tests. We wait for the element the user would wait for, and keep locators in one place for each screen.',
      figs: [['Appium, Java', `public class LoginScreen {
  private static final By EMAIL = AppiumBy.accessibilityId("email");
  private static final By LOG_IN = AppiumBy.accessibilityId("log-in");

  private final WebDriverWait wait;

  public LoginScreen(AppiumDriver driver) {
    this.wait = new WebDriverWait(driver, Duration.ofSeconds(15));
  }

  public void enterEmail(String email) {
    wait.until(visibilityOfElementLocated(EMAIL)).sendKeys(email);
  }

  public void submit() {
    wait.until(elementToBeClickable(LOG_IN)).click();
  }
}`]],
      link: ['See our public Appium project on GitHub', 'https://github.com/Nandha-Kumaran/Veyra-Mobile-Appium'],
    },
    table: {
      h: 'Where the tests can run',
      head: ['Option', 'Good for', 'Keep in mind'],
      rows: [
        ['Emulators and simulators', 'Every pull request', 'No separate device bill, but not the same as a phone in the hand'],
        ['Your own devices', 'Cameras, payments, one-time codes', 'Someone has to keep them charged and updated'],
        ['A device cloud', 'Many models before a release', 'You pay the cloud provider directly'],
      ],
    },
    steps: { h: 'From the first call to a running suite', track: 'new' },
    fit: {
      h: 'Is this the right time for you?',
      yes: ['The same screens are checked by hand before every release', 'One codebase ships to both Android and iOS', 'Crashes or broken logins have reached the store'],
      no: ['Your product is a website seen on a phone. Playwright covers that for less', 'The app has no test build yet. We need one to start', 'You need games or graphics tested. That needs other tools'],
    },
    faq: [
      ['Do you test both Android and iOS?', 'Yes. Android first is usually the faster start. iOS runs need a Mac or a device cloud, and we plan that with you on the first call.'],
      ['Does it work with React Native and Flutter apps?', 'React Native works well when elements have accessibility ids. Flutter depends on how the app exposes its elements, so we check your build before we quote.'],
      ['Do we need to change our app?', 'Usually only a little: adding accessibility ids to the elements we test. It makes the tests steadier and helps people who use screen readers.'],
      ['Can you show us a working example?', 'Yes. Our public showcase runs on an Android emulator in CI and publishes its test report. The link is on this page.'],
    ],
  },
];

// Small drawings beside each headline, in the four logo colours.
const ART = {
  tick: (x, y, c) => `<circle cx="${x}" cy="${y}" r="10" fill="${c}"/><path d="M${x - 4.5} ${y + 0.5}l3 3.2 6-6.6" fill="none" stroke="#0e1020" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`,
  colours: ['#ff9f1c', '#ff6fa3', '#2ee6c5', '#a78bff'],
};
const drawings = {
  // Old tests on the left cross over one by one; the last one still runs in both suites.
  'selenium-to-playwright': () => {
    const rows = ['Log in', 'Search', 'Pay', 'Refund'];
    const y = i => 74 + i * 62;
    return ['Selenium tests on the left move across to Playwright one by one', `
      <text x="60" y="30" class="h">Selenium</text><text x="246" y="30" class="h">Playwright</text>
      ${rows.map((r, i) => {
        const last = i === rows.length - 1, c = ART.colours[i];
        return `<rect x="2" y="${y(i) - 22}" width="116" height="44" rx="12" fill="${last ? '#fff' : 'none'}" stroke="${last ? '#c9cbd8' : '#d5d6e0'}" stroke-width="1.5"${last ? '' : ' stroke-dasharray="4 5"'}/>
        <text x="60" y="${y(i) + 5}" class="${last ? 't' : 't old'}">${r}</text>
        <path d="M126 ${y(i)}H172m-7 -6l7 6-7 6" fill="none" stroke="${c}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
        <rect x="182" y="${y(i) - 22}" width="128" height="44" rx="12" fill="#fff" stroke="${c}" stroke-width="1.5"/>
        <text x="196" y="${y(i) + 5}" class="t s">${r}</text>${ART.tick(290, y(i), c)}`;
      }).join('')}
      <text x="156" y="312" class="n">Refund runs in both until it is stable</text>`];
  },
  'playwright-testing': () => {
    const rows = ['Sign up', 'Log in', 'Search', 'Check out'];
    return ['A browser window with four user flows, each one passed', `
      <rect x="2" y="12" width="308" height="296" rx="20" fill="#fff" stroke="#d5d6e0" stroke-width="1.5"/>
      <path d="M2 54H310" stroke="#e4e5ec" stroke-width="1.5"/>
      <circle cx="24" cy="33" r="5" fill="#dfdfe9"/><circle cx="40" cy="33" r="5" fill="#dfdfe9"/><circle cx="56" cy="33" r="5" fill="#dfdfe9"/>
      <rect x="78" y="22" width="212" height="22" rx="11" fill="#f1f1f6"/>
      ${rows.map((r, i) => `<rect x="22" y="${72 + i * 46}" width="268" height="36" rx="11" fill="#f6f6f9"/><text x="38" y="${95 + i * 46}" class="t s">${r}</text>${ART.tick(268, 90 + i * 46, ART.colours[i])}`).join('')}
      <text x="156" y="284" class="n">4 of 4 flows passed</text>`];
  },
  'appium-mobile-testing': () => {
    const phone = (x, name, cs) => `<rect x="${x}" y="8" width="138" height="270" rx="26" fill="#fff" stroke="#0e1020" stroke-width="2"/>
      <rect x="${x + 51}" y="19" width="36" height="7" rx="3.5" fill="#0e1020"/>
      ${['Log in', 'Cart', 'Pay'].map((r, i) => `<rect x="${x + 12}" y="${46 + i * 54}" width="114" height="44" rx="11" fill="#f6f6f9"/><text x="${x + 24}" y="${73 + i * 54}" class="t s">${r}</text>${ART.tick(x + 108, 68 + i * 54, cs[i])}`).join('')}
      <rect x="${x + 12}" y="216" width="114" height="38" rx="19" fill="#0e1020"/><path d="M${x + 46} 235H${x + 92}" stroke="#fff" stroke-width="3" stroke-linecap="round"/>
      <text x="${x + 69}" y="306" class="h">${name}</text>`;
    const c = ART.colours;
    return ['The same three app screens passing on an Android phone and an iPhone', phone(4, 'Android', [c[0], c[1], c[2]]) + phone(170, 'iOS', [c[3], c[2], c[0]])];
  },
};

function drawing(slug) {
  const [label, body] = drawings[slug]();
  return `<svg class="art" viewBox="0 0 312 320" role="img" aria-label="${label}">${body.replace(/\n\s+/g, '')}</svg>`;
}

// The head, header and footer that every page written by a script shares.
function frame(o) {
  return `<!DOCTYPE html>
<!-- Written by ${o.source}. Edit the text there, then run: node scripts/prerender.js -->
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(o.title)}</title>
<meta name="description" content="${esc(o.desc)}">
<link rel="canonical" href="${o.url}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Nivrelo">
<meta property="og:url" content="${o.url}">
<meta property="og:title" content="${esc(o.title)}">
<meta property="og:description" content="${esc(o.desc)}">
<meta property="og:image" content="${o.site}icon-512.png">
<meta name="twitter:card" content="summary">
<meta name="theme-color" content="#f6f6f9">
<link rel="icon" href="/favicon.ico" sizes="32x32">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600&amp;family=Geist+Mono:wght@400;500&amp;display=swap" rel="stylesheet">
<link rel="stylesheet" href="/css/service.css">
<script type="application/ld+json">${JSON.stringify(o.ld).replace(/</g, '\\u003c')}</script>
</head>
<body>
<a class="skip" href="#main">Skip to the content</a>
<header><div class="w">
  <a class="logo" href="/" aria-label="Nivrelo home">${o.logo}</a>
  <nav aria-label="Main"><a href="/#services">Services</a><a href="/#work">Work</a><a href="/#pricing">Pricing</a><a class="b" href="/#contact">Start a project</a></nav>
</div></header>
<main id="main">${o.main}</main>
<footer><div class="w"><span>&copy; 2026 Nivrelo Studio</span><a href="/">Home</a>${o.others}<a href="/#pricing">All prices</a></div></footer>
</body>
</html>
`;
}

function pageHtml(p, d, site, logo) {
  const url = `${site}${p.slug}/`;
  const svc = d.practices.flatMap(x => x.items).find(s => s.t === p.service);
  const price = svc && svc.tags.find(t => t[0] === '$');
  if (!price) throw new Error(`No price for "${p.service}" in index.html`);
  const facts = [['Price', price.slice(1)], ...p.facts];
  const code = (cap, src) => `<figure><figcaption>${esc(cap)}</figcaption><pre tabindex="0" aria-label="${esc(cap)} example"><code>${esc(src)}</code></pre></figure>`;
  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'Service', name: p.service, description: p.desc, url, serviceType: p.service, areaServed: 'Worldwide', provider: { '@type': 'Organization', '@id': `${site}#org`, name: 'Nivrelo', url: site }, offers: { '@type': 'Offer', description: price.slice(1) } },
      { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Nivrelo', item: site }, { '@type': 'ListItem', position: 2, name: p.service, item: url }] },
      { '@type': 'FAQPage', mainEntity: p.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
    ],
  };
  const list = a => `<ul>${a.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`;
  const others = pages.filter(o => o !== p).map(o => `<a href="/${o.slug}/">${esc(o.service)}</a>`).join('') + guideLinks;
  return frame({ title: p.title, desc: p.desc, url, site, logo, ld, others, source: 'scripts/service-pages.js', main: `
<div class="w hero">
  <p class="crumb"><a href="/">Nivrelo</a> / ${esc(p.service)}</p>
  <div class="top"><div>
    <h1>${esc(p.h1)}</h1>
    <p class="lead">${esc(p.lead)}</p>
    <div class="acts"><a class="b" href="https://cal.com/${esc(d.CAL_LINK)}">Book a free 30-minute call</a><a class="b l" href="/#contact">Send a short brief</a></div>
  </div>${drawing(p.slug)}</div>
  <dl class="facts">${facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
</div>
<section><div class="w">
  <h2>${esc(p.code.h)}</h2>
  <p>${esc(p.code.p)}</p>
  <div class="codes${p.code.figs.length === 1 ? ' one' : ''}">${p.code.figs.map(f => code(...f)).join('')}</div>${p.code.link ? `
  <p style="margin-top:18px"><a href="${esc(p.code.link[1])}">${esc(p.code.link[0])}</a></p>` : ''}
</div></section>
<section><div class="w">
  <h2>${esc(p.table.h)}</h2>
  <div class="scroll" tabindex="0" role="region" aria-label="${esc(p.table.h)}"><table><thead><tr>${p.table.head.map(h => `<th scope="col">${esc(h)}</th>`).join('')}</tr></thead><tbody>${p.table.rows.map(r => `<tr><th scope="row">${esc(r[0])}</th>${r.slice(1).map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
</div></section>
<section><div class="w">
  <h2>${esc(p.steps.h)}</h2>
  <ol class="st">${d.procs[p.steps.track].map(s => `<li><div><b>${esc(s[0])}</b><small>${esc(s[1])}${s[4] ? `. ${esc(s[4])}` : ''}</small></div><p>${esc(s[2])}</p></li>`).join('')}</ol>
</div></section>
<section><div class="w">
  <h2>${esc(p.fit.h)}</h2>
  <div class="two"><div><h3>A good time to start</h3>${list(p.fit.yes)}</div><div><h3>Better to wait, or to choose something else</h3>${list(p.fit.no)}</div></div>
</div></section>
<section><div class="w">
  <h2>Questions clients ask</h2>
  <div class="qs">${p.faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div>
</div></section>
<div class="w"><div class="end">
  <h2>Talk to the person who does the work</h2>
  <p>Nandha founded Nivrelo, takes the call and builds the tests. You get a fixed quote for an agreed scope, and the call is free.</p>
  <div class="acts"><a class="b" href="https://cal.com/${esc(d.CAL_LINK)}">Book a free 30-minute call</a><a class="b l" href="mailto:${esc(d.EMAIL)}">${esc(d.EMAIL)}</a></div>
</div></div>
` });
}

const readLogo = root => fs.readFileSync(path.join(root, '404.html'), 'utf8').match(/<a class="logo"[^>]*>(<svg[\s\S]*?<\/svg>)/)[1];

// Writes one folder for each page, and returns the addresses for sitemap.xml and llms.txt.
function writeServicePages(root, data, site) {
  const logo = readLogo(root);
  const linked = data.practices.flatMap(x => x.items).filter(s => s.page).map(s => s.page).sort();
  const expected = pages.map(p => `${p.slug}/`).sort();
  if (linked.join() !== expected.join()) throw new Error(`The "page" fields in index.html (${linked}) don't match the service pages (${expected})`);
  return pages.map(p => {
    fs.mkdirSync(path.join(root, p.slug), { recursive: true });
    fs.writeFileSync(path.join(root, p.slug, 'index.html'), pageHtml(p, data, site, logo));
    return { url: `${site}${p.slug}/`, name: p.service, desc: p.desc };
  });
}

module.exports = { writeServicePages, frame, esc, readLogo, serviceLinks: () => pages.map(o => `<a href="/${o.slug}/">${esc(o.service)}</a>`).join('') };
