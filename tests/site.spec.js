const { test, expect } = require('@playwright/test');
const AxeBuilder = require('@axe-core/playwright').default;

// No test may send a real enquiry: requests to the form service are stopped and counted.
let sent;
test.beforeEach(async ({ page }) => {
  sent = 0;
  await page.route(/formspree\.io/, route => { sent += 1; return route.abort(); });
});

test('the page loads with one main heading and no script errors', async ({ page }) => {
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  const res = await page.goto('/');
  expect(res.status()).toBe(200);
  await expect(page).toHaveTitle(/Nivrelo/);
  await expect(page.locator('h1')).toHaveCount(1);
  expect(errors).toEqual([]);
});

test('Google Search Console can verify the site', async ({ request }) => {
  const html = await (await request.get('/')).text();
  const head = html.slice(0, html.indexOf('</head>'));
  expect(head).toContain('<meta name="google-site-verification" content="7hFfRCOQcY5q72SiZvW4kw2CUFq2gDXP06k23BTEEJA">');
  expect(head).toContain('<meta name="google-site-verification" content="4KZ94KBGkkl1gg_cd8rnL7jxLxHSdW8ZIa9JmKDTLd8">');
});

test('the page does not scroll sideways', async ({ page }) => {
  await page.goto('/');
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});

test('every menu and button link lands on a real section', async ({ page }) => {
  await page.goto('/');
  const broken = await page.locator('a[href^="#"]').evaluateAll(links =>
    [...new Set(links.map(a => a.getAttribute('href')))].filter(h => h !== '#' && !document.getElementById(h.slice(1))));
  expect(broken).toEqual([]);
});

test('every image has alternative text or is marked as decoration', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('img:not([alt])')).toHaveCount(0);
});

test('starting prices on the page match llms.txt', async ({ page, request }) => {
  await page.goto('/');
  const summary = await (await request.get('/llms.txt')).text();
  const services = summary.split('\n## Services')[1].split('\n## ')[0];
  let checked = 0;
  // The page shows one group of services per tab, in the same groups as llms.txt.
  for (const group of services.split('\n### ').slice(1)) {
    await page.locator('#ptabs button').filter({ hasText: group.split('\n')[0] }).click();
    for (const [, service, price] of group.matchAll(/\*\*([^*]+)\*\*:.*From (₹[\d,]+)/g)) {
      const card = page.locator('#services');
      await expect(card).toContainText(service);
      await expect(card).toContainText(`From ${price}`);
      checked += 1;
    }
  }
  expect(checked).toBeGreaterThanOrEqual(7);
});

test('each case study opens and closes with the keyboard', async ({ page }) => {
  await page.goto('/');
  const buttons = page.locator('[data-case]');
  const total = await buttons.count();
  expect(total).toBeGreaterThan(0);
  for (let i = 0; i < total; i++) {
    await buttons.nth(i).focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('#mTitle')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('#modal')).toBeHidden();
  }
});

test('an empty brief is not sent', async ({ page }) => {
  await page.goto('/');
  await page.locator('#cf button[type=submit]').click();
  await expect(page.locator('#cfm')).not.toBeEmpty();
  expect(sent).toBe(0);
});

test('no serious accessibility problems', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
  const serious = violations.filter(v => ['serious', 'critical'].includes(v.impact));
  expect(serious.map(v => `${v.id}: ${v.nodes.slice(0, 5).map(n => n.target).join(', ')}`)).toEqual([]);
});

test('a missing page shows the 404 page', async ({ page }) => {
  test.skip(!process.env.BASE_URL, 'Cloudflare serves the 404 page, so this runs on the live site only');
  const res = await page.goto('/no-such-page');
  expect(res.status()).toBe(404);
  await expect(page.locator('h1')).toBeVisible();
});

test('the booking page exists', async ({ page, request }) => {
  await page.goto('/');
  const link = page.locator('#callp a[href^="https://cal.com/"]');
  await expect(link).toHaveCount(1);
  // Only a 404 counts: a network error on Cal.com's side is not a fault in this site.
  const res = await request.get(await link.getAttribute('href')).catch(() => null);
  expect(res && res.status(), 'Cal.com has no page at this link').not.toBe(404);
});

test('the free website check starts a brief with its own subject', async ({ page }) => {
  let body = '';
  await page.route(/formspree\.io/, route => {
    body = route.request().postData() || '';
    return route.fulfill({ json: { ok: true } });
  });
  await page.goto('/');
  await page.locator('#freeCheck').click();
  const message = page.locator('#f-msg');
  await expect(message).toHaveValue('Free website check\nPage to check: https://');
  await message.fill('Free website check\nPage to check: https://example.com');
  await page.locator('#f-name').fill('Test Visitor');
  await page.locator('#f-mail').fill('visitor@example.com');
  await page.locator('#cf button[type=submit]').click();
  await expect(page.locator('#cfm')).toContainText('Thanks');
  expect(body).toContain('Free website check request');
});

test('the free website check keeps what the visitor already typed', async ({ page }) => {
  await page.goto('/');
  await page.locator('#f-msg').fill('We need Appium tests.');
  await page.locator('#freeCheck').click();
  await expect(page.locator('#f-msg')).toHaveValue('We need Appium tests.');
});

test('the FAQ says who does the work', async ({ page }) => {
  await page.goto('/');
  const item = page.locator('#faql .qa').filter({ hasText: 'Who will do the work?' });
  await item.getByRole('button').click();
  await expect(item.locator('.ans')).toContainText('Nandha');
  await expect(item.locator('.ans')).toBeVisible();
});

const servicePages = {
  'selenium-to-playwright': 'Selenium to Playwright Migration',
  'playwright-testing': 'Playwright Web Automation',
  'appium-mobile-testing': 'Appium Mobile Automation'
};

for (const [slug, service] of Object.entries(servicePages)) {
  test(`the ${slug} page works on its own`, async ({ page, request }) => {
    const res = await page.goto(`/${slug}/`);
    expect(res.status()).toBe(200);
    await expect(page.locator('h1')).toHaveCount(1);

    const summary = await (await request.get('/llms.txt')).text();
    const [, price] = summary.match(new RegExp(`\\*\\*${service}\\*\\*:.*(From ₹[\\d,]+)`));
    await expect(page.locator('.facts')).toContainText(price);

    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(0);

    const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
    const serious = violations.filter(v => ['serious', 'critical'].includes(v.impact));
    expect(serious.map(v => `${v.id}: ${v.nodes.slice(0, 5).map(n => n.target).join(', ')}`)).toEqual([]);

    // Links to the main page must point at a section that is really there.
    const hrefs = await page.locator('a[href^="/"]').evaluateAll(links => [...new Set(links.map(a => a.getAttribute('href')))]);
    const home = await (await request.get('/')).text();
    for (const href of hrefs) {
      const [target, id] = href.split('#');
      expect((await request.get(target)).status(), href).toBe(200);
      if (id) expect(home, href).toContain(`id="${id}"`);
    }
  });
}

test('the main page also answers to the name Nivrelo Studio', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('footer')).toContainText('Nivrelo Studio');
  await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /^Nivrelo Studio /);
  const graph = JSON.parse(await page.locator('script[type="application/ld+json"]').first().textContent())['@graph'];
  for (const type of ['Organization', 'WebSite']) expect([graph.find(n => n['@type'] === type).alternateName].flat()).toContain('Nivrelo Studio');
});

for (const slug of ['test-automation-cost', 'selenium-to-playwright-cost']) {
  test(`the ${slug} guide works on its own and is easy to find`, async ({ page, request }) => {
    const res = await page.goto(`/${slug}/`);
    expect(res.status()).toBe(200);
    await expect(page.locator('h1')).toHaveCount(1);
    expect(await page.locator('main').innerText()).not.toMatch(/undefined|NaN/);

    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(0);

    const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
    const serious = violations.filter(v => ['serious', 'critical'].includes(v.impact));
    expect(serious.map(v => `${v.id}: ${v.nodes.slice(0, 5).map(n => n.target).join(', ')}`)).toEqual([]);

    // Every link inside the site opens, and the guide is linked from the main page and the sitemap.
    const hrefs = await page.locator('a[href^="/"]').evaluateAll(links => [...new Set(links.map(a => a.getAttribute('href').split('#')[0]))]);
    for (const href of hrefs) expect((await request.get(href)).status(), href).toBe(200);
    expect(await (await request.get('/')).text()).toContain(`href="${slug}/"`);
    expect(await (await request.get('/sitemap.xml')).text()).toContain(`/${slug}/</loc>`);
  });
}

test('a service on the main page leads to its own page', async ({ page }) => {
  await page.goto('/');
  await page.locator('#ptabs button').filter({ hasText: 'Migrate' }).click();
  await page.locator('#svl').getByRole('link', { name: /How it works for Selenium/ }).click();
  await expect(page).toHaveURL(/\/selenium-to-playwright\/$/);
  await expect(page.locator('h1')).toContainText('Selenium to Playwright');
});

test('The privacy page says how to have details deleted', async ({ page }) => {
  await page.goto('/privacy/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Privacy policy');
  await expect(page.locator('#delete').getByRole('link', { name: 'nivrelostudio@gmail.com' })).toHaveAttribute('href', 'mailto:nivrelostudio@gmail.com');
});

test('partner programs show only when one is listed', async ({ page }) => {
  await page.goto('/');
  const listed = await page.locator('#partners a').count();
  expect(await page.locator('#partners').innerText()).toMatch(listed ? /Partner programs/i : /^\s*$/);

  // The same page with one made-up partner, to check how the row will look and work.
  await page.route('/', async route => {
    const res = await route.fetch();
    const body = (await res.text()).replace(/const partners=\[.*?\];/s, "const partners=[{n:'Example Co',level:'Test Partner',url:'https://example.com/partners'}];");
    await route.fulfill({ response: res, body });
  });
  await page.goto('/');
  await expect(page.locator('#partners a')).toHaveCount(1);
  await expect(page.locator('#partners a')).toHaveAttribute('href', 'https://example.com/partners');
  await expect(page.locator('#partners a')).toBeVisible();
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(0);
  const { violations } = await new AxeBuilder({ page }).include('#partners').withTags(['wcag2a', 'wcag2aa']).analyze();
  expect(violations.map(v => v.id)).toEqual([]);
});
