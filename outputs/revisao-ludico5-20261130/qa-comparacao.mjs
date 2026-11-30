import { chromium } from 'file:///C:/Users/karin/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/index.mjs';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const directory = path.dirname(fileURLToPath(import.meta.url));
const cases = JSON.parse(await fs.readFile(path.join(directory, 'telas.json'), 'utf8'));
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const page = await browser.newPage({ viewport: { width: 1700, height: 1100 } });
const errors = [];
page.on('pageerror', error => errors.push(error.message));
await page.goto('http://127.0.0.1:8790/index.html', { waitUntil: 'domcontentloaded' });
await page.waitForFunction(() => document.querySelectorAll('#screen option').length === 62);
for (const id of ['original-frame', 'candidate-frame']) {
  await page.locator('#' + id).contentFrame().locator('#app button').first().waitFor();
}
await fs.mkdir(path.join(directory, 'prints'), { recursive: true });
const results = [];
for (const size of ['1280', '390']) {
  await page.locator('[data-size="' + size + '"]').click();
  for (const scenario of cases) {
    await page.locator('#screen').selectOption(scenario.id);
    await page.waitForTimeout(40);
    const states = [];
    for (const id of ['original-frame', 'candidate-frame']) {
      states.push(await page.locator('#' + id).contentFrame().locator('html').evaluate(html => ({
        screen: window.__reviewLudico.state().s,
        overflow: html.scrollWidth > window.innerWidth,
        fonts: document.fonts.check('16px "Plus Jakarta Sans"'),
        warningVisible: Boolean(document.querySelector('.review-caa')),
      })));
    }
    results.push({ scenario: scenario.id, viewport: Number(size), states });
    await page.locator('#compare').screenshot({ path: path.join(directory, 'prints', scenario.id + '-' + size + '.jpg'), type: 'jpeg', quality: 75 });
  }
}
await page.locator('[data-size="1280"]').click();
await page.locator('#screen').selectOption('hub');
await page.screenshot({ path: path.join(directory, 'comparacao-entrada.png') });
await page.locator('#screen').selectOption('timer-butter');
await page.screenshot({ path: path.join(directory, 'comparacao-cronometro.png') });
await page.locator('#screen').selectOption('hub');
await fs.writeFile(path.join(directory, 'RESULTADO-COMPARACAO.json'), JSON.stringify({
  scope: 'Comparação visual local, sem banco e sem modelo',
  screens: cases.length,
  comparisons: results.length,
  errors,
  results,
}, null, 2));
console.log(JSON.stringify({ screens: cases.length, comparisons: results.length, errors, candidateOverflow: results.filter(r => r.states[1].overflow).map(r => ({ id: r.scenario, size: r.viewport })) }));
await browser.close();
if (errors.length) process.exitCode = 1;
