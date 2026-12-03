const { chromium } = require('playwright');
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const batch = [{"title": "Python-разработчик (Junior+)", "href": "https://hh.ru/vacancy/140103369", "tag": "p-RF-1d"}, {"title": "Разработчик DWH (Greenplum, HDFS, Python)", "href": "https://hh.ru/vacancy/139763439", "tag": "p-RF-1d"}, {"title": "Разработчик Python (калибровка, исследования и разработка)", "href": "https://hh.ru/vacancy/137327108", "tag": "p-RF-1d"}, {"title": "Программист-разработчик Python", "href": "https://hh.ru/vacancy/139596495", "tag": "p-RF-1d"}, {"title": "QA Auto Python специалист", "href": "https://hh.ru/vacancy/139246582", "tag": "p-RF-1d"}, {"title": "DevOps-инженер Junior (г. Москва)", "href": "https://hh.ru/vacancy/140091837", "tag": "pj-remote-1d"}, {"title": "Системный аналитик (стажер)", "href": "https://hh.ru/vacancy/140106793", "tag": "st-1d"}, {"title": "Стажер/специалист по подбору персонала (Жажда роста)", "href": "https://hh.ru/vacancy/139804509", "tag": "st-1d"}];
const COVER = 'Здравствуйте! Junior Python-разработчик. Реализовал SCADA+MES проект titan-energy: FastAPI+PostgreSQL (10 млн записей)+React/TypeScript, 59 автотестов, Modbus TCP, телеуправление, аналитика Шухарт/CUSUM. GitHub: github.com/Den1s47/titan-energy.';
const ANSWERS = ['Junior-уровень: SCADA+MES проект на Python/FastAPI. Стек: FastAPI, SQLAlchemy async, PostgreSQL, React/TS, Modbus TCP.', 'SCADA+MES titan-energy: симулятор Modbus TCP, коллектор 1 Гц, мнемосхема с ТУ, аналитика, 59 тестов. GitHub: github.com/Den1s47/titan-energy'];

(async () => {
  const browser = await chromium.launch({ headless: false });
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 900 } });
  const page = await ctx.newPage();
  await page.goto('https://hh.ru/account/login?role=applicant');
  await page.waitForTimeout(4000);
  // Страница может показать выбор типа (APPLICANT/EMPLOYER) — кликаем карточку «Я ищу работу»
  const applicantCard = await page.$('[data-qa="account-type-card-APPLICANT"]');
  if (applicantCard) { await applicantCard.click(); await page.waitForTimeout(4000); }
  // Теперь форма логина: телефон/почта — переключаем на Почту
  const email = await page.$('[data-qa="credential-type-email"]');
  if (email) { await email.click(); await page.waitForTimeout(2000); }
  // Ждём поле логина до 10 с
  await page.waitForSelector('input[name="login"]', { timeout: 10000 }).catch(() => {});
  const loginInput = await page.$('input[name="login"]') || await page.$('[data-qa="applicant-login-input-email"]');
  if (!loginInput) {
    const dbg = await page.evaluate(() => ({url: location.href.slice(0,80), inputs: Array.from(document.querySelectorAll('input')).map(i=>({n:i.name,t:i.type,qa:i.getAttribute('data-qa')})), text: document.body.innerText.slice(0,200)}));
    console.log('DEBUG_NO_LOGIN:', JSON.stringify(dbg));
    process.exit(1);
  }
  await loginInput.fill('Denis47.ant@gmail.com');
  const pwExpand = await page.$('[data-qa="expand-login-by-password"]');
  if (pwExpand) { await pwExpand.click(); await page.waitForTimeout(1500); }
  await page.fill('input[type="password"]', process.env.HH_PW);
  await page.click('[data-qa="submit-button"]');
  await page.waitForTimeout(5000);

  const results = [];
  let applied = 0;
  for (const x of batch) {
    const vid = x.href.split('?')[0].split('/').pop();
    await page.goto('https://hh.ru/vacancy/' + vid);
    await page.waitForTimeout(1800);
    const body = await page.evaluate(() => document.body.innerText);
    if (body.includes('Вы откликнулись') || body.includes('Вам отказали')) { results.push([vid, x.title.slice(0,35), 'skip-done']); continue; }
    const link = await page.evaluate(() => {
      const el = document.querySelector('a[data-qa="vacancy-response-link-top"], a[data-qa="vacancy-response-link"]');
      return el ? el.href : null;
    });
    if (!link) { results.push([vid, x.title.slice(0,35), 'no-link']); continue; }
    await page.goto(link);
    await page.waitForTimeout(2000);
    if (!page.url().includes('vacancy_response')) { results.push([vid, x.title.slice(0,35), 'redirect-back']); continue; }
    const tas = await page.$$eval('textarea', els => els.length);
    if (tas > 0) {
      await page.evaluate(({COVER, ANSWERS}) => {
        const tas = document.querySelectorAll('textarea');
        const setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set;
        tas.forEach((ta, i) => {
          const isCover = (ta.getAttribute('data-qa')||'').includes('letter') || (ta.placeholder||'').toLowerCase().includes('сопровод');
          setter.call(ta, isCover ? COVER : (ANSWERS[i % ANSWERS.length]));
          ta.dispatchEvent(new Event('input', { bubbles: true }));
        });
      }, {COVER, ANSWERS});
      await page.waitForTimeout(1000);
    }
    await page.evaluate(() => {
      const btn = [...document.querySelectorAll('button, [role=button]')].find(e => /откликнуться/i.test(e.textContent) && !/письмо/i.test(e.textContent) && !/отклики/i.test(e.textContent));
      if (btn) btn.click();
    });
    await page.waitForTimeout(3000);
    const body2 = await page.evaluate(() => document.body.innerText);
    if (body2.includes('Вы откликнулись') || body2.includes('Отклик отправлен')) {
      applied++; results.push([vid, x.title.slice(0,35), 'APPLIED#' + applied]);
    } else { results.push([vid, x.title.slice(0,35), 'no-confirm']); }
  }
  console.log('RESULT_JSON:' + JSON.stringify({applied, results}));
  await browser.close();
})();
