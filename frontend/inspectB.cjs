
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
  await p.goto('http://127.0.0.1:8000');
  await p.waitForTimeout(1500);
  await p.fill('input[placeholder="Логин"]', 'admin');
  await p.fill('input[placeholder="Пароль"]', 'admin');
  await p.click('button:has-text("Войти")');
  await p.waitForTimeout(2500);
  await p.mouse.click(424, 337);
  await p.waitForTimeout(1500);
  await p.click('button:has-text("Телеуправление")');
  await p.waitForTimeout(1500);
  const dlgBtns = await p.locator('button').allTextContents();
  console.log('Кнопки диалога:', JSON.stringify(dlgBtns));
  await b.close();
})();
