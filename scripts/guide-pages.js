/*
  The guides: pages that answer what companies search for before they contact anyone.
  scripts/prerender.js calls writeGuidePages(), so run that script after editing this file.
  Every price is read from the pricing in index.html, so the guides can't drift from the main page.
*/
const fs = require('fs');
const path = require('path');
const { frame, esc, readLogo, serviceLinks } = require('./service-pages');
const { guides, guideLinks } = require('./guide-links');

const rupees = n => `₹${n.toLocaleString('en-IN')}`;
const priceOf = (d, service) => {
  const s = d.practices.flatMap(x => x.items).find(x => x.t === service);
  const tag = s && s.tags.find(t => t[0] === '$');
  if (!tag) throw new Error(`No price for "${service}" in index.html`);
  return tag.slice(1);
};
const scenarios = pack => {
  const m = pack.items.map(i => i.match(/^(\d+) to (\d+) scenarios$/)).find(Boolean);
  if (!m) throw new Error(`No number of scenarios in the "${pack.n}" package`);
  return [+m[1], +m[2]];
};
// "Outside India" prices are one sentence on the main page, so take the part that names the item.
const dollars = (d, item) => {
  const m = d.pricing.usd.match(new RegExp(`${item} (\\$[\\d,]+ to \\$[\\d,]+)`));
  if (!m) throw new Error(`No dollar price for "${item}" in index.html`);
  return m[1];
};

const p = t => `<p>${t}</p>`;
const list = a => `<ul class="plain">${a.map(x => `<li>${x}</li>`).join('')}</ul>`;
const table = (label, head, rows) => `<div class="scroll" tabindex="0" role="region" aria-label="${esc(label)}"><table><thead><tr>${head.map(h => `<th scope="col">${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr><th scope="row">${esc(r[0])}</th>${r.slice(1).map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const code = (cap, src) => `<div class="codes one"><figure><figcaption>${esc(cap)}</figcaption><pre tabindex="0" aria-label="${esc(cap)}"><code>${esc(src)}</code></pre></figure></div>`;

const text = {
  'test-automation-cost': d => {
    const { packs, plans, usd, tax } = d.pricing;
    const each = packs.map(k => { const [lo, hi] = scenarios(k); return [k.min / lo, k.max ? k.max / hi : k.min / lo]; }).flat();
    const round = n => Math.round(n / 100) * 100;
    const starter = packs[0], basic = plans[0], months = 3;
    return {
      title: 'Test automation cost in India: real prices | Nivrelo',
      desc: `What it costs to automate your web or mobile tests, with our published prices from ${starter.from}, what moves the price, and what to ask before you sign.`,
      h1: 'What test automation costs',
      lead: `Most agencies ask you to call for a price. Here are ours, what makes a project cost more or less, and the questions that show if a quote is complete.`,
      facts: [['First suite', starter.range], ['Upkeep', `From ${basic.price} a month`], ['First suite ready in', starter.time]],
      sections: [
        ['What a suite costs to build', p('A scenario is one thing a user does from start to finish, such as signing up or paying with a saved card.')
          + table('Project prices', ['Size', 'Scenarios', 'Price', 'Time'], packs.map(k => [k.n, scenarios(k).join(' to '), k.range, k.time]))
          + p(`At these prices, one scenario works out at about ${rupees(round(Math.min(...each)))} to ${rupees(round(Math.max(...each)))}, with the framework, reports and documentation included. ${esc(tax)}`)],
        ['What moves the price', p('Two companies with the same number of tests can get very different quotes. These are the usual reasons.')
          + table('What moves the price', ['What', 'Costs less', 'Costs more'], [
            ['Logging in', 'A test account with a password', 'One-time codes, single sign-on or approval by a second person'],
            ['Test data', 'Data can be created and reset by a script', 'Someone has to prepare it by hand before each run'],
            ['Your screens', 'Buttons and fields have clear labels or test ids', 'Labels are missing, or the page changes every few days'],
            ['Other systems', 'Payments and emails have a test mode', 'Tests depend on a partner system that is often down'],
            ['Platforms', 'One website', 'A website plus Android and iOS apps'],
          ])
          + p('You can lower a quote yourself. Add test ids to the main screens and set up two or three test accounts before the work starts.')],
        ['What it costs to keep', p('Tests need care when your product changes. If nobody has time for that, people stop trusting the results, and the money spent on building them is lost. Your own team can look after the suite, or you can take a monthly plan.')
          + table('Monthly plans', ['Plan', 'Price a month', 'Hours', 'First reply'], plans.map(k => [k.n, k.price, k.hrs, k.reply]))
          + p(`An example: ${esc(starter.n)} at its lowest price and ${months} months of the ${esc(basic.n)} plan come to ${rupees(starter.min + months * basic.min)} before GST.`)],
        ['When it is not worth the money', list([
          'Your main screens will be redesigned in the next few weeks. Wait until they settle.',
          'You release twice a year, and one person can check everything in a morning.',
          'Nobody will read the results. A suite that fails for a month without anyone looking is worse than none.',
        ])],
        ['Questions to ask before you sign', p('Ask every company you talk to, and ask us too.') + list([
          'Is the price fixed, and what exactly is inside it?',
          'Do we own the code, and does it live in our repository from the first day?',
          'Who writes the tests, and can we speak to that person?',
          'How do you prove that a test catches a real fault, and not only that it passes?',
          'What happens if tests start to fail a week after you leave?',
          'Can we see a public project and its test runs?',
        ])],
      ],
      faq: [
        ['What is the cheapest sensible way to start?', `Pick the 10 to 15 flows that would hurt most if they broke, and automate only those. With us that is ${starter.range}, in ${starter.time}.`],
        ['What does it cost outside India?', usd.replace(/^Outside India\? /, '')],
        ['Is Playwright free?', 'Yes. Playwright, Selenium and Appium are open source, with no licence to buy. You pay for the work, and for the machines that run the tests.'],
        ['Do mobile tests cost more than web tests?', `Usually, yes. Our web suites start ${priceOf(d, 'Playwright Web Automation').replace('From', 'from')} and our mobile suites ${priceOf(d, 'Appium Mobile Automation').replace('From', 'from')}, because apps need builds, emulators or real devices.`],
      ],
    };
  },
  'selenium-to-playwright-cost': d => {
    const from = priceOf(d, 'Selenium to Playwright Migration');
    const abroad = dollars(d, 'a Selenium migration');
    return {
      title: 'Selenium to Playwright migration cost | Nivrelo',
      desc: `What it costs to move a Selenium suite to Playwright, with our prices ${from.replace('From', 'from')}, and a short script that shows how big your own migration is.`,
      h1: 'What a Selenium to Playwright migration costs',
      lead: 'The number of tests is a poor guide to the price. What matters is how they wait, how they find things on the page and how many are still useful. You can check all three in ten minutes.',
      facts: [['Price in India', from], ['Price outside India', `Usually ${abroad}`], ['First step', 'Pilot of one area']],
      sections: [
        ['Measure your suite first', p('Run this in the folder of a Java suite. It only reads and counts, and changes nothing.')
          + code('Count what drives the work', `# How many tests are there?
grep -rE "@Test" --include=*.java . | wc -l

# How many are switched off already?
grep -rE "@Disabled|@Ignore|enabled *= *false" --include=*.java . | wc -l

# Fixed sleeps: each one hides a question about timing
grep -r "Thread.sleep" --include=*.java . | wc -l

# XPath locators: most need to be rewritten, not translated
grep -r "By.xpath" --include=*.java . | wc -l

# Locators in total
grep -rE "By\\.(id|name|cssSelector|className|linkText|xpath)" --include=*.java . | wc -l`)
          + p('Locators written as <code>@FindBy</code> are not counted here. If your suite uses them, search for that word too.')],
        ['What the numbers tell you', table('What the numbers tell you', ['If you see', 'It means', 'Effect on the price'], [
          ['Many tests switched off', 'They can probably be dropped, not moved', 'Lower'],
          ['Locators kept in page classes', 'Each screen is fixed once', 'Lower'],
          ['Few sleeps, mostly ids', 'The logic can be carried over', 'Lower'],
          ['The same locator in many files', 'The structure has to be built first', 'Higher'],
          ['Hundreds of sleeps', 'Someone must find out what each one waits for', 'Higher'],
          ['Tests that need each other\'s data', 'They must be separated before they can run side by side', 'Higher'],
        ])],
        ['The part most quotes leave out', p('For a while you run two suites. Both need machines, and both can fail. Ask for a plan that says when each Selenium test is switched off, or you will pay for both for longer than you expected.')
          + p('Ask also who decides which tests to drop. Moving a test that nobody needs costs the same as moving a good one.')],
        ['When staying on Selenium is cheaper', list([
          'The suite is small, passes every day and people trust it.',
          'You must test in real Safari or in old browsers. Playwright uses its own WebKit build, which is close to Safari but is not Safari.',
          'The product will be replaced soon. Put the money into tests for the new one.',
        ])],
        ['A cheaper way to begin', p('Move one area first, such as login and payments, and compare the two suites for a week or two. You will know the real effort for your own code before you agree to the rest. <a href="/selenium-to-playwright/">See how we run a migration</a>.')],
      ],
      faq: [
        ['Can AI do the migration for us?', 'It helps with the first draft. It also copies old sleeps and weak locators faithfully, so a person has to review each test and check that it can still fail when the product is broken.'],
        ['Do we have to change from Java to TypeScript?', 'No. Playwright also has Java, Python and .NET versions. We write TypeScript or JavaScript, so if you must stay in Java we will tell you honestly if we are the right fit.'],
        ['Is there a licence to pay for?', 'No. Playwright is open source, like Selenium.'],
        ['Is the price fixed?', 'Yes. After a free 30-minute call you get a fixed quote for an agreed scope, before GST. Anything outside it is quoted and agreed first.'],
      ],
    };
  },
};

function guideHtml(slug, d, site, logo) {
  const g = text[slug](d);
  const url = `${site}${slug}/`;
  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'WebPage', name: g.h1, description: g.desc, url, inLanguage: 'en', publisher: { '@type': 'Organization', '@id': `${site}#org`, name: 'Nivrelo', url: site } },
      { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Nivrelo', item: site }, { '@type': 'ListItem', position: 2, name: g.h1, item: url }] },
    ],
  };
  const main = `
<div class="w hero">
  <p class="crumb"><a href="/">Nivrelo</a> / Guide</p>
  <h1>${esc(g.h1)}</h1>
  <p class="lead">${esc(g.lead)}</p>
  <dl class="facts">${g.facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
</div>
${g.sections.map(([h, body]) => `<section><div class="w">
  <h2>${esc(h)}</h2>
  ${body}
</div></section>`).join('\n')}
<section><div class="w">
  <h2>Short answers</h2>
  <div class="qs">${g.faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div>
</div></section>
<div class="w"><div class="end">
  <h2>Get a fixed price for your product</h2>
  <p>Nandha founded Nivrelo, takes the call and builds the tests. The call is free, takes 30 minutes and ends with a clear next step, even if that is not to work with us.</p>
  <div class="acts"><a class="b" href="https://cal.com/${esc(d.CAL_LINK)}">Book a free 30-minute call</a><a class="b l" href="mailto:${esc(d.EMAIL)}">${esc(d.EMAIL)}</a></div>
</div></div>
`;
  return { url, desc: g.desc, html: frame({ title: g.title, desc: g.desc, url, site, logo, ld, others: serviceLinks() + guideLinks, source: 'scripts/guide-pages.js', main }) };
}

// Writes one folder for each guide, and returns the addresses for sitemap.xml and llms.txt.
function writeGuidePages(root, data, site) {
  const logo = readLogo(root);
  return guides.map(({ slug, name }) => {
    const { url, desc, html } = guideHtml(slug, data, site, logo);
    fs.mkdirSync(path.join(root, slug), { recursive: true });
    fs.writeFileSync(path.join(root, slug, 'index.html'), html);
    return { url, name, desc };
  });
}

module.exports = { writeGuidePages };
