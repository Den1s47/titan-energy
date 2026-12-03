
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
  await p.waitForTimeout(2000);
  const btns = await p.locator('button').allTextContents();
  console.log('Кнопки:', JSON.stringify(btns.slice(0, 10)));
  const card = await p.locator('.card:has-text("Ввод")').allTextContents();
  console.log('Карточка:', JSON.stringify(card.slice(0,2)).slice(0,200));
  await b.close();
})();
