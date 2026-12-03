// Запись видео-тура по «Титан-Энергия» (~3 минуты), v2 — с точными координатами
// Координаты узлов сняты живьём (inspect6): ввод 10 кВ №1 = {x:439,y:248},
// секционный QF = {x:750,y:402}, аппараты Q-110 = {x:424/1076,y:168}
const { chromium } = require('playwright');

const BASE = 'http://127.0.0.1:8000';
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const step = (n) => console.log('STEP', n);

async function typeSlow(page, selector, text) {
  await page.click(selector);
  await page.type(selector, text, { delay: 55 });
}

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({
    viewport: { width: 1280, height: 800 },
    recordVideo: { dir: 'video', size: { width: 1280, height: 800 } },
    locale: 'ru-RU',
  });
  const page = await ctx.newPage();

  // ===== ЧАСТЬ 1. АДМИН: создание пользователя с правами (0:00–1:10) =====
  step(0); await page.goto(BASE, { waitUntil: 'networkidle' });
  await sleep(1500);
  await typeSlow(page, 'input[placeholder="Логин"]', 'admin');
  await typeSlow(page, 'input[placeholder="Пароль"]', 'admin');
  await page.click('button:has-text("Войти")');
  await sleep(3000);   // мнемосхема под admin — живые цифры
  step(1); await page.click('text=Администрирование');
  await sleep(2000);
  // Форма создания: поля Логин/Пароль + select роли + кнопка «Создать»
  step(2); await page.locator('input[placeholder="Логин"]').last().fill('dispatcher2');
  await sleep(600);
  await page.locator('input[placeholder="Пароль"]').last().fill('disp12345');
  await sleep(600);
  // Роль: 0-й select = фильтр таблицы, 1-й = роль в форме создания
  const roleSel = page.locator('select').nth(1);
  await roleSel.selectOption({ label: 'dispatcher' });
  await sleep(800);
  step(3); await page.click('button:has-text("Создать")');
  await sleep(2500);   // таблица с dispatcher2

  // ===== ЧАСТЬ 2. ДИСПЕТЧЕР: рабочее место + ТУ (1:10–2:20) =====
  step(4); await page.click('button:has-text("Выйти")', { force: true });
  await sleep(1500);
  await typeSlow(page, 'input[placeholder="Логин"]', 'dispatcher2');
  await typeSlow(page, 'input[placeholder="Пароль"]', 'disp12345');
  await page.click('button:has-text("Войти")');
  await sleep(3000);   // меню диспетчера (без админки и пульта)

  // Клик по вводу 10 кВ №1 → карточка
  step(5); await page.mouse.click(439, 248);
  await sleep(2500);   // карточка с телеметрией
  // ТУ из карточки: Включить → Исполнить
  if (await page.locator('button:has-text("Телеуправление")').count()) {
    step(6); await page.click('button:has-text("Телеуправление")', { force: true });
    await sleep(1500);
    if (await page.locator('button:has-text("Включить")').count()) {
      await page.click('button:has-text("Включить")', { force: true });
      await sleep(1000);
      await page.click('button:has-text("Исполнить")', { force: true });
      await sleep(4000);   // привод 2 с + смена состояния на схеме
      const close = page.locator('button:has-text("Закрыть"), button:has-text("ОК")').first();
      if (await close.count()) await close.click().catch(() => {});
      await sleep(1000);
    }
  }
  // Журнал: мигающие critical строки
  step(7); await page.click('text=Журналы');
  await sleep(3500);

  // ===== ЧАСТЬ 3. MES: аналитика, зум, отчёты (2:20–3:00) =====
  step(8); await page.click('text=Аналитика');
  await sleep(3000);
  // Период → Сутки
  const periodSel = page.locator('select').first();
  try { await periodSel.selectOption({ label: 'Сутки' }); } catch {}
  await sleep(3000);
  // Ctrl-зум по центральному графику
  step(9); const chart = page.locator('.card canvas').first();
  const cb = await chart.boundingBox();
  if (cb) {
    const y = cb.y + cb.height * 0.55;
    await page.keyboard.down('Control');
    await page.mouse.move(cb.x + cb.width * 0.3, y);
    await page.mouse.down();
    for (let i = 0; i <= 18; i++) {
      await page.mouse.move(cb.x + cb.width * (0.3 + 0.35 * i / 18), y);
      await sleep(45);
    }
    await page.mouse.up();
    await page.keyboard.up('Control');
    await sleep(2500);
  }
  // Шухарт ниже
  await page.mouse.wheel(0, 700);
  await sleep(2000);
  // Экспорт Excel
  const link = page.locator('a:has-text("Excel")').first();
  if (await link.count()) { await link.click(); await sleep(1200); }

  await sleep(1500);
  await ctx.close();
  await browser.close();
  console.log('VIDEO_OK');
})();
