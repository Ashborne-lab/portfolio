import { expect, test, type Page } from '@playwright/test';
import { navItems, openSource, profile, projects, research } from '../src/content/site';

/** Fail the test on any console error or failed same-origin request. */
function watch(page: Page) {
  const problems: string[] = [];
  page.on('console', (m) => m.type() === 'error' && problems.push(`console: ${m.text()}`));
  page.on('pageerror', (e) => problems.push(`pageerror: ${e.message}`));
  page.on('response', (r) => {
    if (r.url().startsWith('http://localhost:4173') && r.status() >= 400) problems.push(`${r.status()} ${r.url()}`);
  });
  return problems;
}

const skipIntro = (page: Page) => page.addInitScript(() => sessionStorage.setItem('intro-seen', '1'));

async function scrollThrough(page: Page) {
  const h = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < h; y += 700) {
    await page.evaluate((v) => window.scrollTo(0, v), y);
    await page.waitForTimeout(60);
  }
}

test('intro plays once, can be skipped, and never blocks content', async ({ page }) => {
  const problems = watch(page);
  await page.goto('/');
  const skip = page.getByRole('button', { name: 'Skip intro →' });
  await expect(skip).toBeFocused();
  // the intro also ends on its own after ~2.4 s; on a loaded machine it can finish before the
  // click lands, so a missed click is fine — what matters is that it goes away
  await skip.click({ timeout: 2000 }).catch(() => undefined);
  await expect(page.locator('.intro')).toHaveCount(0, { timeout: 3000 });
  await expect(page.getByRole('heading', { level: 1 })).toContainText('intelligence');
  await page.reload();
  await expect(page.locator('.intro')).toHaveCount(0);
  expect(problems).toEqual([]);
});

test('home: every section renders verified content with no errors', async ({ page }) => {
  const problems = watch(page);
  await skipIntro(page);
  await page.goto('/');
  for (const s of navItems) await expect(page.locator(`section#${s.id}`)).toHaveCount(1);
  await expect(page.locator('#experience')).toHaveCount(1);
  await expect(page.locator('h1')).toHaveText(/Engineering\s+intelligence\s+into real.world\s+systems\./);
  for (const r of research) await expect(page.getByRole('heading', { name: r.title })).toBeVisible();
  await expect(page.getByText('Presented at TIBS 2026 — Springer proceedings publication forthcoming', { exact: false }).first()).toBeVisible();
  // research metrics appear only once verified against the paper (KG-RAG: checked 9 Dec 2026)
  for (const r of research) {
    const shown = await page.getByText('87.92%').count();
    if (r.reportedResults && !r.reportedResults.verifiedAgainstPaper) expect(shown).toBe(0);
  }
  await expect(page.getByText('87.92% F1 with 100% precision', { exact: false })).toBeVisible();
  await expect(page.locator('.oss-card')).toContainText(openSource[0].status);
  // portfolio copy, not a code review: no PR numbers, code or issue lists on the page
  const text = await page.locator('main').innerText();
  expect(text).not.toMatch(/PR #|pull request|BibTeX|#\d{3}\b/i);
  // dev-only placeholders must not leak into production
  await expect(page.locator('.missing')).toHaveCount(0);
  await scrollThrough(page);
  expect(problems).toEqual([]);
});

test('SEO: metadata, structured data, sitemap and robots', async ({ page, request }) => {
  await page.goto('/');
  await expect(page).toHaveTitle('Shivam Kumar — Applied AI Engineer');
  await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /Applied AI Engineer/);
  await expect(page.locator('meta[property="og:image"]')).toHaveCount(1);
  await expect(page.locator('link[rel="canonical"]')).toHaveCount(1);
  const ld = JSON.parse((await page.locator('script[type="application/ld+json"]').first().textContent()) ?? '{}');
  expect(ld['@type']).toBe('Person');
  expect(ld.sameAs).toContain(profile.github);
  const sitemap = await (await request.get('/sitemap.xml')).text();
  for (const p of projects) expect(sitemap).toContain(`/work/${p.slug}`);
  expect((await request.get('/robots.txt')).ok()).toBeTruthy();
  expect((await request.get('/opengraph-image')).ok()).toBeTruthy();
});

test('every case study loads, has content and links onward', async ({ page }) => {
  const problems = watch(page);
  for (const p of projects) {
    await page.goto(`/work/${p.slug}`);
    await expect(page.locator('h1')).toHaveText(p.title);
    await expect(page).toHaveTitle(`${p.title} — ${profile.name}`);
    await expect(page.getByRole('navigation', { name: 'Next case study' })).toBeVisible();
  }
  expect(problems).toEqual([]);
});

test('work gallery (WebGL): scroll, filter and open a case study', async ({ page, isMobile }) => {
  test.skip(isMobile, 'mobile uses the software renderer → editorial index (tested below)');
  const problems = watch(page);
  await skipIntro(page);
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('data-webgl', 'on', { timeout: 10_000 });
  await page.locator('#work-track').scrollIntoViewIfNeeded();
  await page.getByRole('button', { name: '→ Open source' }).click();
  await expect(page.locator('.work-index a[aria-current="true"]')).toContainText('Kubeflow', { timeout: 5000 });
  await expect(page.locator('.work-title-big')).toHaveAttribute('aria-label', 'Kubeflow Open Source');
  await page.locator('.work-index a', { hasText: 'Revok' }).click();
  await expect(page).toHaveURL(/\/work\/revok$/);
  await expect(page.locator('h1')).toHaveText('Revok');
  expect(problems).toEqual([]);
});

test('work index (no WebGL): filter and client-side navigation to a case study', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'desktop runs the WebGL gallery');
  const problems = watch(page);
  await skipIntro(page);
  await page.goto('/#work');
  await page.getByRole('button', { name: '→ Open source' }).click();
  await expect(page.locator('.work-row:not([hidden])')).toHaveCount(projects.filter((p) => p.category === 'Open source').length);
  await page.getByRole('button', { name: '→ All' }).click();
  await page.locator('.work-row a', { hasText: 'Kubeflow Open Source' }).click();
  await expect(page).toHaveURL(/\/work\/kubeflow$/);
  await expect(page.locator('h1')).toHaveText('Kubeflow Open Source');
  await page.getByRole('link', { name: '← All work' }).click();
  await expect(page.locator('#work')).toBeVisible();
  expect(problems, isMobile ? 'mobile' : 'desktop').toEqual([]);
});

test('navigation: anchors exist and the active item follows the scroll', async ({ page, isMobile }) => {
  await skipIntro(page);
  await page.goto('/');
  if (isMobile) {
    await page.getByRole('button', { name: 'Menu' }).click();
    await page.locator('#nav-sheet').getByRole('link', { name: /Research/ }).click();
    await expect(page.locator('#nav-sheet')).toBeHidden();
  } else {
    await page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: 'Research' }).click();
    await expect(page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: 'Research' })).toHaveAttribute('aria-current', 'true');
  }
  await expect(page.locator('#research .sec-title')).toBeInViewport();
});

test('deep links land on their section even after the 3D gallery loads', async ({ page }) => {
  await page.goto('/#research');
  await page.waitForTimeout(3000); // let three.js and the gallery initialise
  await expect(page.locator('#research .sec-title')).toBeInViewport();
});

test('inertial wheel scroll eases to its target (desktop)', async ({ page, isMobile }) => {
  test.skip(isMobile, 'inertial scroll is off for touch');
  await skipIntro(page);
  await page.goto('/');
  await page.waitForTimeout(800);
  await page.mouse.move(700, 450);
  await page.mouse.wheel(0, 800);
  await page.waitForTimeout(120);
  const mid = await page.evaluate(() => window.scrollY);
  await page.waitForTimeout(1600);
  const end = await page.evaluate(() => window.scrollY);
  expect(mid).toBeGreaterThan(0);
  expect(mid).toBeLessThan(800); // still easing, not a jump
  expect(Math.abs(end - 800)).toBeLessThan(4);
});

test('keyboard: skip link, focus styles and the guide dialog', async ({ page, isMobile }) => {
  test.skip(isMobile, 'keyboard test runs on desktop');
  await skipIntro(page);
  await page.goto('/');
  await page.keyboard.press('Tab');
  const skip = page.getByRole('link', { name: 'Skip to content' });
  await expect(skip).toBeFocused();
  await expect(skip).toBeInViewport();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#main$/);
  // guide: open from the contact section's button, ask, close with Escape and return focus
  const opener = page.getByRole('button', { name: '→ Ask the archive' });
  await opener.scrollIntoViewIfNeeded();
  await opener.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('textbox', { name: /Ask about/ })).toBeFocused();
  await page.keyboard.type('What has he contributed to Kubeflow?');
  await page.keyboard.press('Enter');
  await expect(page.locator('.guide-a').last()).toContainText('merged upstream');
  await page.keyboard.type('what is his favourite colour');
  await page.keyboard.press('Enter');
  await expect(page.locator('.guide-a').last()).toContainText('only answer from what is published');
  await page.keyboard.press('Escape');
  await expect(page.locator('#guide-panel')).toBeHidden();
  await expect(opener).toBeFocused();
});

test('reduced motion: no intro and all content visible', async ({ browser }) => {
  const ctx = await browser.newContext({ reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  await page.goto('/');
  await expect(page.locator('.intro')).toHaveCount(0);
  await page.locator('#research').scrollIntoViewIfNeeded();
  const opacity = await page.locator('.paper').first().evaluate((el) => getComputedStyle(el).opacity);
  expect(Number(opacity)).toBe(1);
  await ctx.close();
});

test('no WebGL: graceful fallback, content intact, no errors', async ({ page }) => {
  const problems = watch(page);
  await page.addInitScript(() => {
    sessionStorage.setItem('intro-seen', '1');
    const orig = HTMLCanvasElement.prototype.getContext;
    // @ts-expect-error test override
    HTMLCanvasElement.prototype.getContext = function (type: string, ...rest: unknown[]) {
      return /webgl/.test(type) ? null : orig.call(this, type as '2d', ...(rest as []));
    };
  });
  await page.goto('/');
  await page.waitForTimeout(800);
  expect(await page.evaluate(() => document.documentElement.dataset.webgl)).toBeUndefined();
  await expect(page.locator('h1')).toBeVisible();
  await scrollThrough(page);
  await expect(page.locator('.contact').getByRole('link', { name: profile.email })).toBeVisible();
  expect(problems).toEqual([]);
});

test('WebGL scene: runs on a hardware GPU, stays off on a software renderer', async ({ page, isMobile }) => {
  const problems = watch(page);
  await skipIntro(page);
  await page.goto('/');
  if (isMobile) {
    // headless SwiftShader → the site must not start the scene
    await page.waitForTimeout(1500);
    expect(await page.evaluate(() => document.documentElement.dataset.webgl)).toBeUndefined();
  } else {
    await expect(page.locator('html')).toHaveAttribute('data-webgl', 'on', { timeout: 10_000 });
    // the canvas must actually draw something (not a blank buffer)
    await page.waitForTimeout(1500);
    const shot = await page.locator('canvas.scene').screenshot();
    expect(shot.byteLength).toBeGreaterThan(20_000);
    await page.mouse.move(1000, 400);
    await scrollThrough(page);
  }
  expect(problems).toEqual([]);
});

test('layout: no horizontal overflow on any page', async ({ page }) => {
  await skipIntro(page);
  for (const path of ['/', ...projects.map((p) => `/work/${p.slug}`)]) {
    await page.goto(path);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow, path).toBeLessThanOrEqual(0);
  }
});

test('links: contact, CV and external links are well-formed', async ({ page }) => {
  await skipIntro(page);
  await page.goto('/');
  await expect(page.locator(`.contact a[href="mailto:${profile.email}"]`).first()).toBeVisible();
  const cv = page.locator('.statement-links a').nth(1);
  if (profile.cv) await expect(cv).toHaveAttribute('href', profile.cv);
  else await expect(cv).toHaveAttribute('href', /^mailto:.*subject=CV/);
  const ext = await page.locator('a[href^="http"]').evaluateAll((as) =>
    as.map((a) => ({ href: a.getAttribute('href'), target: a.getAttribute('target'), rel: a.getAttribute('rel') })),
  );
  expect(ext.length).toBeGreaterThan(10);
  for (const a of ext) {
    expect(a.target, a.href!).toBe('_blank');
    expect(a.rel, a.href!).toContain('noopener');
  }
});

test('external evidence links resolve (GitHub, arXiv, DOI, conference)', async ({ request, isMobile }) => {
  test.skip(isMobile, 'network check runs once');
  // LinkedIn and Google Scholar block automated requests, so they are verified manually instead.
  const urls = new Set<string>([profile.github]);
  for (const o of openSource) urls.add(o.link.href);
  for (const r of research) for (const l of [...r.identifiers, ...r.links]) if (!/linkedin|scholar\.google/.test(l.href)) urls.add(l.href);
  for (const p of projects) for (const l of p.links) urls.add(l.href);
  for (const u of urls) {
    const res = await request.get(u, { maxRedirects: 5, timeout: 45_000 });
    expect(res.status(), u).toBeLessThan(400);
  }
});
