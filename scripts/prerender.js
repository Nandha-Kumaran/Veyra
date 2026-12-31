#!/usr/bin/env node
/*
  Keeps the page readable for search engines and AI assistants.

  Most sections of index.html (services, work, process, pricing, FAQ, Ask an AI) are drawn by the
  page's script. Crawlers and AI assistants usually read the HTML without running scripts,
  so this tool opens the page in a headless browser and writes a static copy of those
  sections into index.html, between the <!--pre:...--> markers. The script still redraws
  them for visitors, so nothing changes on screen.

  It also writes, from the same data:
    - the canonical link, link preview tags and structured data (JSON-LD) in the <head>
    - llms.txt, a plain summary of Nivrelo for AI assistants
    - robots.txt and sitemap.xml
    - the service pages (the text is in scripts/service-pages.js)
    - the guides (the text is in scripts/guide-pages.js)

  Run it after editing the data in index.html:
    node scripts/prerender.js

  Needs Node 18+ and Playwright with Chromium (npm i -D playwright && npx playwright install chromium).
*/
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const { chromium } = require('playwright');
const { writeServicePages } = require('./service-pages');
const { writeGuidePages } = require('./guide-pages');

const root = path.resolve(__dirname, '..');
const indexFile = path.join(root, 'index.html');

const escAttr = s => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const oneLine = s => String(s).replace(/\s+/g, ' ').trim();

function between(src, key, content) {
  const open = `<!--pre:${key}-->`, close = `<!--/pre:${key}-->`;
  const i = src.indexOf(open), j = src.indexOf(close);
  if (i < 0 || j < i || src.indexOf(open, i + 1) >= 0 || src.indexOf(close, j + 1) >= 0) {
    throw new Error(`The ${open} and ${close} markers must each appear once in index.html`);
  }
  return src.slice(0, i + open.length) + content + src.slice(j);
}

async function readPage() {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.addInitScript(() => { window.__nvPrerender = true; });
    // Only the local file is needed. Fonts, smooth scrolling and booking are left out.
    await page.route('**/*', r => (r.request().url().startsWith('file:') ? r.continue() : r.abort()));
    await page.goto(pathToFileURL(indexFile).href, { waitUntil: 'load' });
    const out = await page.evaluate(() => {
      const $ = id => document.getElementById(id);
      const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
      // Drop the classes the scroll reveal adds, so the copy matches the first paint.
      const clean = html => { const t = document.createElement('template'); t.innerHTML = html; t.content.querySelectorAll('.in').forEach(e => e.classList.remove('in')); return t.innerHTML; };
      const d = window.__nvData;
      if (!d) throw new Error('window.__nvData is missing: the page script did not finish');
      const tagText = x => (x[0] === '$' ? x.slice(1) : x);
      return {
        data: d,
        title: document.title,
        desc: document.querySelector('meta[name="description"]').content,
        slogan: document.querySelector('h1').textContent,
        html: {
          mqt: clean($('mqt').innerHTML),
          mmg: clean($('mmg').innerHTML),
          partners: d.partners.length ? clean($('partners').innerHTML) : '',
          ptabs: clean($('ptabs').innerHTML),
          // The page shows one practice at a time. The static copy lists all of them.
          svl: d.practices.map(p => `<li class="svs"><h3>${esc(p.n)}</h3><p>${esc(p.blurb)}</p><ul>${p.items.map(s => `<li><b>${esc(s.t)}</b>: ${esc(s.d)} <span class="note">(${s.tags.map(tagText).map(esc).join(', ')})</span></li>`).join('')}</ul></li>`).join(''),
          cases: clean($('cases').innerHTML),
          proc: clean([...document.querySelectorAll('#proc .step')].map(e => e.outerHTML).join('')),
          pzl: clean($('pzl').innerHTML),
          pricing: clean($('pz').innerHTML),
          faql: clean($('faql').innerHTML),
          aib: clean($('aib').innerHTML),
          fcols: clean([...document.querySelectorAll('#fg2 .fcol')].map(e => e.outerHTML).join('')),
        },
      };
    });
    if (errors.length) throw new Error('The page threw errors: ' + errors.join(' | '));
    return out;
  } finally {
    await browser.close();
  }
}

const inr = (min, max) => Object.assign({ '@type': 'PriceSpecification', priceCurrency: 'INR', minPrice: min }, max ? { maxPrice: max } : {});

function pricingCatalog(pz) {
  if (!pz) return [];
  return [
    {
      '@type': 'OfferCatalog',
      name: pz.founding.n,
      itemListElement: [{ '@type': 'Offer', name: pz.founding.t, description: `${pz.founding.gets.join('; ')}. ${pz.founding.ask}`, priceSpecification: inr(pz.founding.min, pz.founding.max) }],
    },
    {
      '@type': 'OfferCatalog',
      name: 'Project packages',
      description: pz.note,
      itemListElement: pz.packs.map(p => ({ '@type': 'Offer', name: p.n, description: `${p.who}. ${p.range}, ${p.time}. Includes: ${p.items.join('; ')}.`, priceSpecification: inr(p.min, p.max) })),
    },
    {
      '@type': 'OfferCatalog',
      name: 'Monthly maintenance plans',
      description: pz.planIncl,
      itemListElement: pz.plans.map(p => ({
        '@type': 'Offer',
        name: `${p.n} maintenance plan`,
        description: `${p.price} a month. Included: ${p.hrs}. First reply: ${p.reply}. Extra hours: ${p.extra}.`,
        priceSpecification: Object.assign({ '@type': 'UnitPriceSpecification', priceCurrency: 'INR', unitText: 'MONTH' }, p.from ? { minPrice: p.min } : { price: p.min }),
      })),
    },
  ];
}

function headBlock(out, site) {
  const d = out.data;
  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': site + '#org',
        name: 'Nivrelo',
        alternateName: 'Nivrelo Studio',
        url: site,
        logo: site + 'icon-512.png',
        image: site + 'icon-512.png',
        email: d.EMAIL,
        description: out.desc,
        slogan: oneLine(out.slogan),
        foundingDate: '2026',
        address: { '@type': 'PostalAddress', addressLocality: 'Chennai', addressCountry: 'IN' },
        areaServed: 'Worldwide',
        knowsAbout: d.tools,
        hasOfferCatalog: {
          '@type': 'OfferCatalog',
          name: 'Services',
          itemListElement: d.practices.map(p => ({
            '@type': 'OfferCatalog',
            name: p.n,
            description: p.blurb,
            itemListElement: p.items.map(s => {
              const price = s.tags.find(t => t[0] === '$');
              const offer = { '@type': 'Offer', itemOffered: { '@type': 'Service', name: s.t, description: s.d } };
              if (price) offer.description = price.slice(1);
              return offer;
            }),
          })).concat(pricingCatalog(d.pricing)),
        },
      },
      { '@type': 'WebSite', '@id': site + '#website', url: site, name: 'Nivrelo', alternateName: ['Nivrelo Studio', 'nivrelostudio.com'], inLanguage: 'en', publisher: { '@id': site + '#org' } },
      {
        '@type': 'FAQPage',
        '@id': site + '#faq',
        mainEntity: d.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
      },
    ],
  };
  const json = JSON.stringify(ld).replace(/</g, '\\u003c');
  return [
    '',
    `<link rel="canonical" href="${escAttr(site)}">`,
    '<meta property="og:type" content="website">',
    '<meta property="og:site_name" content="Nivrelo">',
    `<meta property="og:url" content="${escAttr(site)}">`,
    `<meta property="og:title" content="${escAttr(out.title)}">`,
    `<meta property="og:description" content="${escAttr(out.desc)}">`,
    `<meta property="og:image" content="${escAttr(site + 'icon-512.png')}">`,
    '<meta name="twitter:card" content="summary">',
    `<script type="application/ld+json">${json}</script>`,
    '',
  ].join('\n');
}

function llmsTxt(out, site, services, guides) {
  const d = out.data;
  const tagText = t => (t[0] === '$' ? t.slice(1) : t);
  const L = [];
  L.push('# Nivrelo', '', `> ${out.desc}`, '', oneLine(out.slogan), '');
  L.push(`- Website: ${site}`);
  L.push(`- Email: ${d.EMAIL}`);
  if (d.CAL_LINK) L.push(`- Book a free 30-minute call: https://cal.com/${d.CAL_LINK}`);
  L.push('- Founded in 2026. We do test automation and only that.');
  L.push('- Based in Chennai, India (IST). We work remotely and keep overlapping hours with teams in the UK and on US Eastern time.', '');
  L.push('## Services', '');
  d.practices.forEach(p => {
    L.push(`### ${p.n}`, '', p.blurb, '');
    p.items.forEach(s => L.push(`- **${s.t}**: ${s.d} (${s.tags.map(tagText).join(', ')})`));
    L.push('');
  });
  if (d.partners.length) {
    L.push('## Partner programs', '');
    d.partners.forEach(p => L.push(`- ${p.n}: ${p.level} (${p.url})`));
    L.push('');
  }
  L.push('## Service pages', '');
  services.forEach(s => L.push(`- [${s.name}](${s.url}): ${s.desc}`));
  L.push('', '## Guides', '');
  guides.forEach(g => L.push(`- [${g.name}](${g.url}): ${g.desc}`));
  L.push('');
  L.push('## Work', '', 'Each project is labelled as client work or as one of our own showcase projects, which we build in public.', '');
  d.cases.forEach(c => {
    L.push(`### ${c.t}`, '', `${c.client ? 'Client project' : 'Our own showcase project'}. Status: ${c.status}.`, '', c.d, '');
    L.push(`- Stack: ${c.stack}`);
    if (c.live) L.push(`- Live site: ${c.live}`);
    if (c.repo) L.push(`- Code: ${c.repo}`);
    if (c.report) L.push(`- Live test report: ${c.report}`);
    L.push(`- ${c.client ? 'The brief' : 'The problem'}: ${c.problem}`);
    L.push('- Our approach:');
    c.approach.forEach(a => L.push(`  - ${a}`));
    L.push('');
  });
  L.push('## How we work', '');
  const tracks = { new: 'New test automation', mig: 'Selenium to Playwright migration' };
  Object.entries(d.procs).forEach(([k, steps]) => {
    L.push(`### ${tracks[k] || k}`, '');
    const lower = t => t.charAt(0).toLowerCase() + t.slice(1);
    steps.forEach((s, i) => L.push(`${i + 1}. **${s[0]}** (${s[1]}${s[4] ? `, ${lower(s[4])}` : ''}): ${s[2]} You get: ${s[3].join(', ')}.`));
    L.push('');
  });
  const pz = d.pricing;
  if (pz) {
    L.push('## Pricing', '', pz.note, '');
    L.push(`### ${pz.founding.n}`, '', `${pz.founding.t.replace(/\.$/, '')}, for ${pz.founding.price}. ${pz.founding.ask}`, '', 'You get:', '');
    pz.founding.gets.forEach(g => L.push(`- ${g}`));
    L.push('');
    L.push('### Project packages', '');
    pz.packs.forEach(p => { L.push(`- **${p.n}** (${p.range}, ${p.time}). ${p.who}.`); p.items.forEach(x => L.push(`  - ${x}`)); });
    L.push('', '### Monthly maintenance plans', '');
    const lc = t => t.charAt(0).toLowerCase() + t.slice(1);
    pz.plans.forEach(p => L.push(`- **${p.n}**: ${p.price} a month. Included: ${lc(p.hrs)}. First reply: ${p.reply}. Extra hours: ${lc(p.extra)}.`));
    L.push('', pz.planIncl, '');
    (pz.planTerms || []).forEach(t => L.push(`- ${t}`));
    L.push('');
    if (pz.terms) {
      L.push('### How our contracts work', '', pz.termsNote, '');
      pz.terms.forEach(t => L.push(`- **${t[0]}**: ${t[1]}`));
      L.push('', pz.tax, '');
    }
    L.push('### Outside India', '', pz.usd.replace(/^Outside India\? /, ''), '');
  }
  L.push('## Questions clients ask', '');
  d.faq.forEach(([q, a]) => L.push(`### ${q}`, '', a, ''));
  L.push('## Contact', '', `Send a brief at ${site}#contact or email ${d.EMAIL}. We reply within one working day.`, '');
  return L.join('\n');
}

(async () => {
  const out = await readPage();
  const site = `https://${out.data.SITE.replace(/^https?:\/\//, '').replace(/\/+$/, '')}/`;

  let src = fs.readFileSync(indexFile, 'utf8');
  src = between(src, 'head', headBlock(out, site));
  for (const [key, html] of Object.entries(out.html)) src = between(src, key, html);
  fs.writeFileSync(indexFile, src);

  const services = writeServicePages(root, out.data, site);
  const guides = writeGuidePages(root, out.data, site);
  fs.writeFileSync(path.join(root, 'llms.txt'), llmsTxt(out, site, services, guides));
  fs.writeFileSync(path.join(root, 'robots.txt'), `# Search engines and AI assistants are welcome to read this site.\nUser-agent: *\nAllow: /\n\nSitemap: ${site}sitemap.xml\n`);
  const today = new Date().toISOString().slice(0, 10);
  fs.writeFileSync(path.join(root, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[site, ...services.map(s => s.url), ...guides.map(g => g.url)].map(u => `  <url><loc>${u}</loc><lastmod>${today}</lastmod></url>`).join('\n')}\n</urlset>\n`);

  console.log(`Updated index.html, the service pages, the guides, llms.txt, robots.txt and sitemap.xml for ${site}`);
})().catch(e => { console.error(e.message || e); process.exit(1); });
