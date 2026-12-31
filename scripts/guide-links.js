// The guides, in the order they appear in page footers. The text is in scripts/guide-pages.js.
const guides = [
  { slug: 'test-automation-cost', name: 'What test automation costs' },
  { slug: 'selenium-to-playwright-cost', name: 'What a Selenium migration costs' },
];
const guideLinks = guides.map(g => `<a href="/${g.slug}/">${g.name}</a>`).join('');

module.exports = { guides, guideLinks };
