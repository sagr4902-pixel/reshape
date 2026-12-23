import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { LOCALES, ROUTES, noHorizontalOverflow } from './util';

test.describe('site quality', () => {
  test('"/" redirects to Arabic; /en is explicit; unknown paths get a localized 404', async ({ page, request }) => {
    const res = await request.get('/', { maxRedirects: 0 });
    expect(res.status()).toBe(307);
    expect(res.headers().location).toMatch(/\/ar$/);
    await page.goto('/en/does-not-exist');
    await expect(page.locator('h1')).toHaveText(/Page not found/i);
    expect((await request.get('/ar/nope')).status()).toBe(404);
    await page.goto('/ar/nope');
    await expect(page.locator('h1')).toHaveText('الصفحة غير موجودة');
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  });

  for (const l of LOCALES) {
    test(`every route renders cleanly [${l}]`, async ({ page }) => {
      test.setTimeout(120_000);
      const errors: string[] = [];
      page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
      page.on('pageerror', (e) => errors.push(String(e)));
      for (const route of ROUTES) {
        const res = await page.goto(`/${l}${route}`, { waitUntil: 'load' });
        expect(res?.status(), route).toBe(200);
        await expect(page.locator('html')).toHaveAttribute('lang', l);
        await expect(page.locator('html')).toHaveAttribute('dir', l === 'ar' ? 'rtl' : 'ltr');
        await expect(page.locator('h1')).toHaveCount(1);
        await noHorizontalOverflow(page);
        const text = await page.locator('body').innerText();
        // no raw translation keys or unresolved placeholders
        expect(text, route).not.toMatch(/\b(home|common|nav|explore|programs|kids|football|memberships|register|contact|privacy|footer|errors)\.[a-zA-Z]+\.[a-zA-Z]+/);
        expect(text, route).not.toMatch(/\{[a-z]+\}/);
        // no dead buttons / placeholder links
        expect(await page.locator('a[href="#"], a[href=""], a:not([href])').count(), `${route} dead links`).toBe(0);
        // all images loaded
        await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
        await page.waitForLoadState('networkidle');
        const broken = await page.evaluate(() => Array.from(document.images).filter((i) => i.complete && i.naturalWidth === 0).map((i) => i.src));
        expect(broken, route).toEqual([]);
        // SEO: canonical + reciprocal hreflang; previews are noindex
        await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', new RegExp(`/${l}${route}$`));
        await expect(page.locator('link[rel="alternate"][hreflang="ar"]')).toHaveCount(1);
        await expect(page.locator('link[rel="alternate"][hreflang="en"]')).toHaveCount(1);
        await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
      }
      expect(errors).toEqual([]);
    });

    test(`usable at 320 px with no page-level horizontal scroll [${l}]`, async ({ browser }) => {
      test.setTimeout(120_000);
      const ctx = await browser.newContext({ viewport: { width: 320, height: 740 } });
      const page = await ctx.newPage();
      for (const route of ROUTES) {
        await page.goto(`http://localhost:3100/${l}${route}`);
        await noHorizontalOverflow(page);
      }
      await ctx.close();
    });

    test(`no serious or critical axe violations on key pages [${l}]`, async ({ page }) => {
      test.setTimeout(120_000);
      // Measure settled colours, not mid-fade frames.
      await page.emulateMedia({ reducedMotion: 'reduce' });
      for (const route of ['', '/programs', '/programs/calisthenics', '/programs/functional-training', '/kids', '/football-performance', '/community', '/about', '/memberships', '/register', '/contact', '/privacy', '/no-such-page']) {
        await page.goto(`/${l}${route}`);
        const results = await new AxeBuilder({ page: page as never }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
        const bad = results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical').map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).slice(0, 3).join(' | ')}`);
        expect(bad, `${l}${route}`).toEqual([]);
      }
    });
  }

  test('pictures are drawn from a file dense enough for their size (no upscaled, blurry pictures)', async ({ page }) => {
    test.setTimeout(120_000);
    for (const route of ['', '/programs', '/programs/calisthenics', '/kids', '/community', '/about']) {
      await page.goto(`/ar${route}`, { waitUntil: 'load' });
      // pictures inside the goals count too (only one goal opens at a time, so the group is untied first)
      await page.evaluate(() => {
        for (const d of document.querySelectorAll('main details')) {
          d.removeAttribute('name');
          d.setAttribute('open', '');
        }
      });
      // bring lazy pictures in, slowly enough for the browser to start them
      await page.evaluate(async () => {
        for (let y = 0; y < document.body.scrollHeight; y += 400) {
          window.scrollTo({ top: y, behavior: 'instant' });
          await new Promise((r) => setTimeout(r, 120));
        }
      });
      // pictures further along a sideways strip are not due yet
      const pending = () =>
        Array.from(document.querySelectorAll<HTMLImageElement>('main img')).filter((i) => {
          const r = i.getBoundingClientRect();
          return i.currentSrc && !i.complete && r.width && r.right > 0 && r.left < innerWidth;
        }).length;
      await expect.poll(() => page.evaluate(pending), { timeout: 15_000 }).toBe(0);
      const soft = await page.evaluate(() => {
        const floor = Math.min(window.devicePixelRatio, 1.5) * 0.9; // 1.5 file pixels per CSS pixel is treated as sharp on high-density screens
        const out: string[] = [];
        let checked = 0;
        for (const img of Array.from(document.querySelectorAll<HTMLImageElement>('main img'))) {
          const [w, h] = [img.clientWidth, img.clientHeight];
          if (!img.complete || !img.naturalWidth || !w || !h || img.currentSrc.endsWith('.svg')) continue;
          checked++;
          const drawn = getComputedStyle(img).objectFit === 'cover' ? Math.max(w, (h * img.naturalWidth) / img.naturalHeight) : w;
          // responsive pictures report their size already divided by the density they were picked for
          const own = Array.from(img.srcset.matchAll(/(\S+) (\d+)w/g)).find((m) => img.currentSrc.endsWith(m[1]!))?.[2];
          const file = Number(own ?? /-(\d+)\.(?:avif|webp)$/.exec(img.currentSrc)?.[1] ?? img.naturalWidth);
          const widths = Array.from((img.parentElement!.querySelector('source')?.srcset ?? '').matchAll(/ (\d+)w/g), (m) => Number(m[1]));
          if (file / drawn < floor && !(widths.length && file >= Math.max(...widths))) out.push(`${img.currentSrc.split('/').pop()} (${file}px) is drawn ${Math.round(drawn)} CSS px wide at ${window.devicePixelRatio}x`);
        }
        return { out, checked };
      });
      expect(soft.checked, `${route}: pictures checked`).toBeGreaterThan(0);
      expect(soft.out, route || '/').toEqual([]);
    }
  });

  test('opening a goal holds the tapped row in its place, and never pulls the page back from the visitor', async ({ page }) => {
    await page.goto('/ar');
    await page.evaluate(() => document.fonts.ready);
    const off = await page.evaluate(async () => {
      const rest = (ms: number) => new Promise((done) => setTimeout(done, ms));
      const rows = [...document.querySelectorAll<HTMLElement>('.goal > summary')];
      const top = (row: HTMLElement) => row.getBoundingClientRect().top;
      const open = async (row: HTMLElement, then = 0) => {
        row.scrollIntoView({ block: 'center', behavior: 'instant' });
        await rest(50);
        const y = top(row);
        row.click();
        await rest(120);
        if (then) window.scrollBy({ top: then, behavior: 'instant' });
        await rest(900);
        return Math.abs(top(row) - (y - then));
      };
      await open(rows[0]);
      return { held: await open(rows[1]), left: await open(rows[2], 160) };
    });
    expect(off.held).toBeLessThan(2);
    expect(off.left).toBeLessThan(2);
  });

  test('on wide screens nothing covers the big word of the opening, tail and all', async ({ page }) => {
    test.skip(test.info().project.name === 'mobile', 'the words stand beside the figure on wide screens only');
    for (const l of ['ar', 'en']) {
      for (const [width, height] of [[1000, 700], [1024, 768], [1180, 820], [1280, 720], [1366, 768], [1440, 900], [1536, 864], [1920, 1080]] as const) {
        await page.setViewportSize({ width, height });
        await page.goto(`/${l}`);
        await page.evaluate(() => document.fonts.ready);
        const clear = await page.evaluate(() => {
          const word = document.querySelector('.hero .lock-word') as HTMLElement;
          const style = getComputedStyle(word);
          const pen = document.createElement('canvas').getContext('2d') as CanvasRenderingContext2D;
          pen.font = `800 100px ${style.fontFamily}`;
          const tail = (pen.measureText((word.firstElementChild as HTMLElement).textContent ?? '').actualBoundingBoxDescent * parseFloat(style.fontSize)) / 100;
          const foot = (word.querySelector('.kash') as HTMLElement).getBoundingClientRect().bottom + Math.max(0, tail);
          return Math.round((document.querySelector('.hero-txt') as HTMLElement).getBoundingClientRect().top - foot);
        });
        expect(clear, `${l} ${width}×${height}`).toBeGreaterThanOrEqual(8);
        // on these two pages the words stand above the big word: below the header, and off its letters
        for (const page_ of ['calisthenics', 'functional-training']) {
          await page.goto(`/${l}/programs/${page_}`);
          await page.evaluate(() => document.fonts.ready);
          const [under, over] = await page.evaluate(() => {
            const word = document.querySelector('.phead .lock-word') as HTMLElement;
            const style = getComputedStyle(word);
            const pen = document.createElement('canvas').getContext('2d') as CanvasRenderingContext2D;
            pen.font = `800 100px ${style.fontFamily}`;
            const rise = Math.max(...[...word.querySelectorAll(':scope > span[aria-hidden]')].map((e) => pen.measureText(style.textTransform === 'uppercase' ? (e.textContent ?? '').toUpperCase() : (e.textContent ?? '')).actualBoundingBoxAscent));
            const top = (word.querySelector('.kash') as HTMLElement).getBoundingClientRect().bottom - (rise * parseFloat(style.fontSize)) / 100;
            const words = [...document.querySelectorAll('.phead-txt > *, .phead-txt .btn')].map((e) => e.getBoundingClientRect()).filter((r) => r.height > 0);
            return [Math.min(...words.map((r) => r.top)) - (document.querySelector('header') as HTMLElement).getBoundingClientRect().bottom, top - Math.max(...words.map((r) => r.bottom))].map(Math.round);
          });
          expect(under, `${page_} ${l} ${width}×${height}, from the header`).toBeGreaterThanOrEqual(0);
          expect(over, `${page_} ${l} ${width}×${height}, from the word`).toBeGreaterThanOrEqual(0);
        }
      }
    }
  });

  test('with less motion asked for, everything is shown at once and nothing keeps moving', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    for (const route of ['', '/memberships', '/community']) {
      await page.goto(`/ar${route}`, { waitUntil: 'load' });
      await expect(page.locator('html')).not.toHaveClass(/motion/);
      const state = await page.evaluate(() => ({
        hidden: Array.from(document.querySelectorAll<HTMLElement>('main [data-in], main [data-in] > li, main .hung')).filter((e) => e.getClientRects().length && getComputedStyle(e).opacity !== '1').length,
        moving: document.getAnimations().filter((a) => a.playState === 'running' && (a.effect?.getComputedTiming().duration ?? 0) !== 0 && Number(a.effect?.getComputedTiming().duration) > 20).length,
      }));
      expect(state, route || '/').toEqual({ hidden: 0, moving: 0 });
    }
  });

  test('without scripts the page is complete: prices, links and pictures are all there', async ({ browser }) => {
    const ctx = await browser.newContext({ javaScriptEnabled: false, baseURL: 'http://localhost:3100' });
    const page = await ctx.newPage();
    await page.goto('/ar');
    await expect(page.locator('h1')).toBeVisible();
    await expect(page.getByTestId('membership-gym-12m')).toBeVisible();
    await expect(page.getByTestId('membership-gym-12m').getByRole('link')).toHaveAttribute('href', /reshape-sa\.com/);
    await page.getByTestId('plans-kids').check({ force: true });
    await expect(page.getByTestId('membership-kids-12m')).toBeVisible();
    await ctx.close();
  });

  test('language switch keeps the equivalent route and drops personal parameters', async ({ page }) => {
    await page.goto('/ar/programs/calisthenics');
    await page.getByRole('link', { name: 'Switch to English' }).click();
    await expect(page).toHaveURL(/\/en\/programs\/calisthenics$/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await page.goto('/en/programs/calisthenics?name=Sara&phone=0500000000');
    await page.getByRole('link', { name: 'التحويل إلى العربية' }).click();
    await expect(page).toHaveURL(/\/ar\/programs\/calisthenics$/); // unknown / personal params are dropped
  });

  test('aliases redirect to primary routes', async ({ request }) => {
    for (const [from, to] of [
      ['/ar/programs/kids', '/ar/kids'],
      ['/en/programs/football-performance', '/en/football-performance'],
      ['/en/programs/crossfit', '/en/programs/functional-training'],
      ['/ar/programs/hyrox', '/ar/programs/hybrid-endurance'],
      // pages folded into others in the new site
      ['/ar/training', '/ar/programs'],
      ['/en/club', '/en/about#club'],
      ['/en/pricing', '/en/memberships'],
    ]) {
      const res = await request.get(from, { maxRedirects: 0 });
      expect([307, 308]).toContain(res.status());
      expect(res.headers().location).toBe(to);
    }
  });

  test('footer carries the HIJA credit in both languages; security headers are set', async ({ page, request }) => {
    await page.goto('/ar');
    await expect(page.locator('footer a[href="https://hija-tech-sa.com/"]')).toHaveText('تطوير وتنفيذ مركز حِجَا');
    await page.goto('/en');
    await expect(page.locator('footer a[href="https://hija-tech-sa.com/"]')).toHaveText('Designed & Developed by HIJA');
    const h = (await request.get('/ar')).headers();
    expect(h['content-security-policy']).toContain("frame-ancestors 'none'");
    expect(h['x-content-type-options']).toBe('nosniff');
    expect(h['x-powered-by']).toBeUndefined();
    const robots = await (await request.get('/robots.txt')).text();
    expect(robots).toMatch(/Disallow: \//); // preview build is closed to crawlers
  });

  test('the lead API is not readable and offers no CORS', async ({ request }) => {
    const get = await request.get('/api/leads');
    expect(get.status()).toBe(405);
    const cross = await request.post('/api/leads', { headers: { origin: 'https://evil.example', 'content-type': 'application/json' }, data: {} });
    expect(cross.status()).toBe(403);
    expect(cross.headers()['access-control-allow-origin']).toBeUndefined();
  });

  test('client bundles contain no draft prices, evidence notes or internal tags', async ({ page, request }) => {
    const urls = new Set<string>();
    page.on('response', (r) => r.url().includes('/_next/static/') && r.url().endsWith('.js') && urls.add(r.url()));
    for (const r of ['/ar', '/ar/memberships', '/ar/programs', '/ar/register', '/ar/programs/hybrid-endurance']) await page.goto(r, { waitUntil: 'networkidle' });
    expect(urls.size).toBeGreaterThan(3);
    for (const u of urls) {
      const js = await (await request.get(u)).text();
      expect(js, u).not.toMatch(/amountMinor|publishApproved|branchEvidence|internalTags|Dammam|three-months-gym|Product page states/i);
    }
  });
});
