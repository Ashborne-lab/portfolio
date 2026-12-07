// Capture review screenshots of the static build into docs/screenshots.
// Usage: npm run build && npx serve out -l 4173  (in another terminal)  &&  node scripts/screenshots.mjs
import { chromium } from '@playwright/test';
import { mkdirSync } from 'node:fs';

const base = process.env.BASE_URL ?? 'http://localhost:4173';
const dir = 'docs/screenshots';
mkdirSync(dir, { recursive: true });

const browser = await chromium.launch({ channel: 'chromium', args: ['--enable-gpu', '--ignore-gpu-blocklist', '--use-angle=d3d11'] });

async function session(name, viewport, isMobile, fn) {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: 1, isMobile, hasTouch: isMobile });
  const page = await ctx.newPage();
  const shot = async (file, wait = 1600) => {
    await page.waitForTimeout(wait);
    await page.screenshot({ path: `${dir}/${name}-${file}.png` });
  };
  await fn(page, shot);
  await ctx.close();
}

const to = async (page, sel, offset = 0) => {
  await page.evaluate(
    ([s, o]) => {
      const el = document.querySelector(s);
      window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY + o, behavior: 'instant' });
    },
    [sel, offset],
  );
};
const toWork = async (page, frac) => {
  await page.evaluate((f) => {
    const el = document.getElementById('work-track');
    const top = el.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + (el.offsetHeight - window.innerHeight) * f, behavior: 'instant' });
  }, frac);
};

await session('desktop', { width: 1440, height: 900 }, false, async (page, shot) => {
  // loader sequence (first visit)
  await page.goto(base + '/');
  await shot('00-loader-a', 500);
  await shot('00-loader-b', 700);
  await shot('00-loader-c', 900);
  await page.mouse.move(980, 420);
  await shot('01-hero', 2600);
  await to(page, '#intro');
  await shot('02-statement', 1800);
  await toWork(page, 0);
  await shot('03-work-a', 2200);
  await toWork(page, 0.5);
  await shot('03-work-b', 2200);
  await toWork(page, 1);
  await shot('03-work-c', 2200);
  for (const s of ['research', 'open-source', 'experience', 'ventures', 'about', 'contact']) {
    await to(page, `#${s}`, 40);
    await shot(`04-${s}`);
  }
  await toWork(page, 0.33);
  await page.waitForTimeout(1200);
  await page.getByRole('button', { name: 'Ask me anything…' }).click();
  await page.getByRole('textbox').fill('Tell me about his startups');
  await page.keyboard.press('Enter');
  await shot('05-guide', 900);
  await page.goto(base + '/work/revok');
  await shot('06-case-revok', 2200);
  await page.goto(base + '/work/kubeflow');
  await shot('06-case-kubeflow', 2200);
  await page.goto(base + '/');
  await page.mouse.move(1180, 46);
  await page.mouse.move(1186, 46);
  await shot('07-nav-hover', 300);
});

await session('mobile', { width: 390, height: 844 }, true, async (page, shot) => {
  await page.addInitScript(() => sessionStorage.setItem('intro-seen', '1'));
  await page.goto(base + '/');
  await shot('01-hero', 2600);
  await to(page, '#intro');
  await shot('02-statement');
  await toWork(page, 0.2);
  await shot('03-work', 2200);
  await to(page, '#ventures', 40);
  await shot('04-ventures');
  await to(page, '#contact');
  await shot('05-contact');
  await page.getByRole('button', { name: 'Menu' }).click();
  await shot('06-menu', 500);
});

await browser.close();
console.log('screenshots written to', dir);
