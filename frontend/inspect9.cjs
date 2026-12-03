
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage();
  await p.goto('http://127.0.0.1:8000');
  await p.waitForTimeout(1500);
  await p.fill('input[placeholder="Логин"]', 'admin');
  await p.fill('input[placeholder="Пароль"]', 'admin');
  await p.click('button:has-text("Войти")');
  await p.waitForTimeout(2500);
  const keys = await p.evaluate(() => Object.keys(localStorage));
  console.log('localStorage keys:', JSON.stringify(keys));
  await b.close();
})();
