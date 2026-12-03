
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ headless: true });
  const p = await b.newPage({ viewport: { width: 1366, height: 900 } });
  await p.goto('https://hh.ru', { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(3000);
  const title = await p.title();
  const logged = await p.locator('[data-qa="main-menu"]').count();
  const whoAmI = await p.evaluate(() => {
    const el = document.querySelector('[data-qa="main-menu"] [data-qa="menu-switcher-account"], .supernova-user-nav__item_user');
    return el ? el.textContent.trim() : null;
  });
  console.log(JSON.stringify({ title, logged, whoAmI }, null, 1));
  await b.close();
})();
