
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
  await p.goto('http://127.0.0.1:8000');
  await p.waitForTimeout(1500);
  await p.fill('input[placeholder="Логин"]', 'dispatcher2');
  await p.fill('input[placeholder="Пароль"]', 'disp12345');
  await p.click('button:has-text("Войти")');
  await p.waitForTimeout(2500);
  await p.mouse.click(424, 337);
  await p.waitForTimeout(2000);
  const btns = await p.locator('button').allTextContents();
  console.log('Кнопки после клика:', JSON.stringify(btns));
  if (btns.some(t => t.includes("Телеуправление"))) {
    await p.click('button:has-text("Телеуправление")', { force: true });
    await p.waitForTimeout(1500);
    const dlg = await p.locator('button').allTextContents();
    console.log('Диалог:', JSON.stringify(dlg));
    if (dlg.some(t => t.includes("Включить"))) {
      await p.click('button:has-text("Включить")', { force: true });
      await p.waitForTimeout(1200);
      const dlg2 = await p.locator('button').allTextContents();
      console.log('После Включить:', JSON.stringify(dlg2));
    }
  }
  await b.close();
})();
