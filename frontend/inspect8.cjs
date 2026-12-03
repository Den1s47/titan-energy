
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage();
  p.on('console', m => { if (m.type() === 'error') console.log('CONSOLE_ERR:', m.text().slice(0,150)); });
  p.on('response', r => { if (r.url().includes('/api/auth/logout') || r.url().includes('/api/me')) console.log('RESP:', r.status(), r.url().slice(-30)); });
  await p.goto('http://127.0.0.1:8000');
  await p.waitForTimeout(1500);
  await p.fill('input[placeholder="Логин"]', 'admin');
  await p.fill('input[placeholder="Пароль"]', 'admin');
  await p.click('button:has-text("Войти")');
  await p.waitForTimeout(2500);
  await p.click('button:has-text("Выйти")', { force: true });
  await p.waitForTimeout(3500);
  console.log('Финал: inputs =', await p.locator('input').count());
  await b.close();
})();
