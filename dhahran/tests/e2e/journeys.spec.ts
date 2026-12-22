import { expect, test } from '@playwright/test';
import { LOCALES, closeDb, fillAndSubmit, leadByPhone, testPhone } from './util';

test.afterAll(closeDb);

const SUCCESS = { ar: 'تم استلام اهتمامك بنجاح.', en: 'Your interest has been received.' };

for (const l of LOCALES) {
  test.describe(`customer journeys [${l}]`, () => {
    test('A — adult athlete: home → training → calisthenics → memberships → a priced Dhahran package on the official store', async ({ page }) => {
      await page.goto(`/${l}`);
      await expect(page.locator('h1')).toBeVisible();
      await page.goto(`/${l}/training`);
      await page.locator(`a[href="/${l}/programs/calisthenics"]`).first().click();
      await expect(page).toHaveURL(new RegExp(`/${l}/programs/calisthenics$`));
      await expect(page.getByTestId('membership-gym-3m')).toHaveAttribute('data-action', 'purchase');

      await page.goto(`/${l}/memberships`);
      for (const id of ['gym-3m', 'gym-6m', 'gym-12m', 'kids-1m', 'kids-3m', 'kids-6m', 'kids-12m', 'pause-1w', 'travel-extra', 'pt-test'])
        await expect(page.getByTestId(`membership-${id}`), id).toHaveAttribute('data-action', 'purchase');
      const card = page.getByTestId('membership-gym-6m');
      await expect(card.getByTestId('membership-price')).toContainText('4,960');
      await expect(card.locator('s')).toContainText('5,040');
      const buy = card.getByRole('link');
      await expect(buy).toHaveAttribute('href', 'https://reshape-sa.com/six-months-gym/p1882410865');
      await expect(buy).toHaveAttribute('target', '_blank');
      await expect(buy).toHaveAttribute('rel', /noopener/);
      // the store is never contacted by tests: the link is checked, not followed
    });

    test('B — parent: kids page → guardian inquiry stored with minimal data and separate consent', async ({ page }, info) => {
      await page.goto(`/${l}/kids`);
      await page.getByTestId('kids-cta').click();
      await expect(page).toHaveURL(/\/register\?program=kids&intent=program-inquiry&src=kids/);
      await expect(page.getByTestId('register-context')).toContainText(l === 'ar' ? 'برامج الأطفال' : 'Kids Programs');
      // Guardian wording; no child fields exist at all.
      await expect(page.getByTestId('lead-form').locator('label').first()).toContainText(l === 'ar' ? 'وليّ الأمر' : 'Guardian');
      await expect(page.locator('input[name*="child" i], input[type="date"], input[name*="birth" i], input[type="email"]')).toHaveCount(0);
      await expect(page.getByTestId('lead-form').locator('input[type="checkbox"]').nth(1)).not.toBeChecked(); // marketing is opt-in

      const phone = testPhone(info.workerIndex);
      await fillAndSubmit(page, { name: l === 'ar' ? 'نورة القحطاني' : 'Test Parent', phone });
      await expect(page.getByTestId('lead-success')).toContainText(SUCCESS[l]);
      const rows = await leadByPhone(phone);
      expect(rows).toHaveLength(1);
      expect(rows[0]).toMatchObject({ program_id: 'kids', zone_id: null, source: 'kids', intent: 'program-inquiry', marketing: 'declined', processing: 'acknowledged', comment: null });
      expect(Object.keys(rows[0]).join()).not.toMatch(/child|birth|email|ip|agent/);
    });

    test('C — HYROX athlete: program-specific inquiry stored; no affiliation claim', async ({ page }, info) => {
      await page.goto(`/${l}/programs/hybrid-endurance`);
      await expect(page.locator('h1')).toContainText(l === 'ar' ? 'هايروكس' : 'HYROX');
      const text = await page.locator('body').innerText();
      expect(text).toMatch(/hyrox|هايروكس/i);
      // the name is used, but official affiliation is stated as not yet announced — never claimed
      expect(await page.locator('main').textContent()).toContain(l === 'ar' ? 'تفاصيل الاعتماد الرسمي تُعلن قبل الافتتاح' : 'Details of official affiliation will be announced before opening'); // inside a collapsed FAQ answer
      await page.getByTestId('program-cta').click();
      await expect(page).toHaveURL(/program=hybrid-endurance/);
      const phone = testPhone(info.workerIndex);
      await fillAndSubmit(page, { name: l === 'ar' ? 'فهد الدوسري' : 'Test Runner', phone, marketing: true });
      await expect(page.getByTestId('lead-success')).toBeVisible();
      expect((await leadByPhone(phone))[0]).toMatchObject({ program_id: 'hybrid-endurance', source: 'program', marketing: 'granted' });
    });

    test('D — football player: scope and boundaries shown; inquiry stored without medical details', async ({ page }, info) => {
      await page.goto(`/${l}/football-performance`);
      await expect(page.locator('main')).toContainText(l === 'ar' ? 'ليس خدمة طبية' : 'not a medical or physiotherapy service');
      await page.getByTestId('football-cta').click();
      await expect(page).toHaveURL(/program=football-performance&intent=membership-consultation&src=football/);
      const form = page.getByTestId('lead-form');
      await expect(form).toContainText(l === 'ar' ? 'لا تذكر معلومات طبية' : 'do not include medical');
      await expect(form.locator('input[type="file"], [name*="injur" i], [name*="medical" i]')).toHaveCount(0);
      const phone = testPhone(info.workerIndex);
      await fillAndSubmit(page, { name: l === 'ar' ? 'سالم الحربي' : 'Test Player', phone });
      await expect(page.getByTestId('lead-success')).toBeVisible();
      expect((await leadByPhone(phone))[0]).toMatchObject({ program_id: 'football-performance', intent: 'membership-consultation' });
    });

    test('E — the home page tells one story, screen by screen, in order, and ends at the offer', async ({ page }) => {
      await page.goto(`/${l}`);
      await expect(page.locator('.facade').locator('img').first()).toHaveAttribute('src', /\/assets\/design\/facade-/);
      await expect(page.locator('h1')).toHaveText(l === 'ar' ? 'هنا تبدأ قوّتك' : 'Your strength starts here');
      await expect(page.locator('.facade-note')).toContainText(l === 'ar' ? 'تصوّر مبدئي للنادي' : 'Concept visualization');
      const ids = await page.locator('main h2').evaluateAll((hs) => hs.map((h) => h.id));
      expect(ids).toEqual(['s-origin-h', 's-soul-h', 's-base-h', 's-four-h', 's-method-h', 's-coach-h', 's-people-h', 's-kids-h', 's-why-h', 'offer-h']);
      // the coach is named and the story says who we are before any price
      await expect(page.locator('#s-coach')).toContainText(l === 'ar' ? 'نواف الصقر' : 'Nawaf Al-Saqr');
      await expect(page.locator('#s-origin')).toContainText(l === 'ar' ? 'شركة سعودية للرياضة والحركة' : 'A Saudi sports and movement company');
      // the rail lists every scene
      await expect(page.getByTestId('story-rail').locator('li')).toHaveCount(11);
      await page.getByTestId('hero-story').click();
      await expect(page).toHaveURL(/#s-origin$/);
      await expect(page.locator('#s-origin-h')).toBeInViewport();
      await expect(page.getByTestId('hero-offer')).toHaveAttribute('href', '#offer');
      // the story is one page: the offer comes after the last scene
      expect(await page.evaluate(() => document.getElementById('offer')!.offsetTop > document.getElementById('s-why')!.offsetTop)).toBe(true);
    });

    test('E2 — the four chapters: each opens on its own page, lists its sections, and leads to the next, ending at the offer', async ({ page }) => {
      const chapters: [string, string[]][] = [
        ['about', ['about-h', 'identity-h', 'coaches-h']],
        ['training', ['sports-h', 'method-h', 'hybrid-h', 'zone-h']],
        ['community', ['gallery-h', 'outcomes-h', 'team-h']],
        ['club', ['juice-h', 'fac-h', 'beyond-h', 'schedule-h']],
      ];
      let awaiting = 0;
      await page.goto(`/${l}/about`);
      for (const [i, [id, sections]] of chapters.entries()) {
        await expect(page).toHaveURL(new RegExp(`/${l}/${id}$`));
        await expect(page.locator('h1')).toBeVisible();
        expect(await page.locator('main h2').evaluateAll((hs) => hs.map((h) => h.id).filter(Boolean))).toEqual(sections);
        // the jump links in the opening point at this page's sections
        expect(await page.locator('.chapter-jump').evaluateAll((as) => as.map((a) => a.getAttribute('href')))).toEqual(sections.map((x) => `#${x}`));
        awaiting += await page.getByTestId('awaiting').count();
        const next = page.getByTestId('chapter-next');
        await expect(next).toHaveAttribute('href', i < chapters.length - 1 ? `/${l}/${chapters[i + 1][0]}` : `/${l}#offer`);
        await next.click();
      }
      await expect(page).toHaveURL(new RegExp(`/${l}#offer$`));
      // real material (titles, partners, timetable) is not invented: previews mark what is still awaited
      expect(awaiting).toBe(3);
      await page.goto(`/${l}/about`);
      await expect(page.getByTestId('coach-nawaf-alsaqr')).toContainText(l === 'ar' ? 'نواف الصقر' : 'Nawaf Al-Saqr');
      await page.goto(`/${l}/community`);
      await expect(page.locator('#stories .story')).toHaveCount(6);
    });

    test('F — the offer: real name, running countdown, and the subscribe button goes to the official store', async ({ page }) => {
      await page.goto(`/${l}#offer`);
      const offer = page.locator('#offer');
      await expect(offer).toHaveAttribute('data-offer', 'live');
      await expect(offer.locator('h2')).toHaveText(l === 'ar' ? 'عرض شركاء النجاح' : 'The Success Partners offer');
      await expect(page.getByTestId('offer-draft')).toHaveCount(0);
      const timer = page.getByTestId('offer-countdown');
      await expect(timer).toHaveAttribute('data-ready', 'true');
      const first = await timer.innerText();
      await expect.poll(() => timer.innerText()).not.toBe(first);
      // the link lists several packages, so no single (invented) price is shown
      await expect(offer.locator('.offer-price')).toHaveCount(0);
      const cta = page.getByTestId('offer-cta-store');
      await expect(cta).toHaveAttribute('href', /^https:\/\/reshape-sa\.com\/.+\/c571221986$/);
      await expect(cta).toHaveAttribute('target', '_blank');
      await expect(cta).toHaveAttribute('rel', /noopener/);
    });

    test('F2 — always within reach: the offer bar sticks to the bottom of the screen, WhatsApp and the phone tour are one tap away', async ({ page }) => {
      await page.goto(`/${l}`);
      await expect(page.getByTestId('hero-phone')).toHaveAttribute('href', '/phone.html');
      await expect(page.getByTestId('wa-fab')).toHaveAttribute('href', /^https:\/\/wa\.me\/966575954545\?text=/);
      await page.evaluate(() => window.scrollTo({ top: 700, behavior: 'instant' }));
      const bar = page.getByTestId('offer-bar');
      await expect(bar).toHaveAttribute('data-show', 'true');
      await expect.poll(() => bar.evaluate((b) => Math.round(window.innerHeight - b.getBoundingClientRect().bottom))).toBe(0);
      // the button never sits on top of the bar
      await expect.poll(async () => {
        const [f, b] = [await page.getByTestId('wa-fab').boundingBox(), await bar.boundingBox()];
        return f!.y + f!.height <= b!.y + 1;
      }).toBe(true);
    });

    test('F3 — once the offer is over, nothing counts down and every way in leads to the memberships', async ({ page }) => {
      await page.clock.setFixedTime(new Date('2026-12-24T10:00:00+03:00'));
      await page.goto(`/${l}`);
      await expect(page.getByTestId('hero-memberships')).toHaveAttribute('href', `/${l}/memberships`);
      await expect(page.getByTestId('hero-offer')).toHaveCount(0);
      const offer = page.locator('#offer');
      await expect(offer.getByTestId('offer-ended')).toBeVisible();
      await expect(offer.getByTestId('offer-countdown')).toHaveCount(0);
      await expect(offer.getByTestId('offer-cta-store')).toHaveCount(0);
      await expect(offer.getByTestId('offer-memberships')).toHaveAttribute('href', `/${l}/memberships`);
      await page.evaluate(() => window.scrollTo(0, 900));
      const bar = page.getByTestId('offer-bar');
      await expect(bar).toHaveAttribute('data-show', 'true');
      await expect(bar.locator('.offer-bar-time')).toHaveCount(0);
      await expect(bar.locator('a')).toHaveAttribute('href', `/${l}/memberships`);
    });

    test('F4 — a post’s code follows the visit to the store and into the WhatsApp message, and nowhere else', async ({ page }) => {
      await page.goto(`/${l}?utm_source=instagram&utm_medium=social&utm_campaign=founders&utm_content=reel-1&utm_term=x&name=Sara`);
      const wa = page.getByTestId('wa-fab');
      await expect(wa).toHaveAttribute('href', /%23reel-1$/);
      const store = page.locator('a[href^="https://reshape-sa.com/"]').first();
      await expect(store).toHaveAttribute('href', /\?utm_source=instagram&utm_medium=social&utm_campaign=founders&utm_content=reel-1$/);
      // another page in the same visit
      await page.goto(`/${l}/memberships`);
      const buy = page.getByTestId('membership-gym-12m').locator('a');
      await expect(buy).toHaveAttribute('href', /one-year-gym\/p1018656171\?utm_source=instagram.*utm_content=reel-1$/);
      await expect(page.locator('a[href*="instagram.com"]').first()).not.toHaveAttribute('href', /utm_/);
    });

    test('F5 — memberships: the longer the package, the lower its monthly cost, with a member’s own words beside it', async ({ page }) => {
      await page.goto(`/${l}/memberships`);
      const month = async (id: string) => Number((await page.getByTestId(`membership-${id}`).getByTestId('membership-per-month').innerText()).replace(/[^0-9]/g, ''));
      expect([await month('gym-3m'), await month('gym-6m'), await month('gym-12m')]).toEqual([900, 827, 737]);
      // no monthly figure where a longer package saves nothing
      await expect(page.getByTestId('membership-kids-1m').getByTestId('membership-per-month')).toHaveCount(0);
      await expect(page.getByTestId('membership-kids-3m').getByTestId('membership-per-month')).toHaveCount(0);
      expect(await month('kids-12m')).toBe(575);
      await expect(page.getByTestId('plan-quote')).toHaveCount(2);
    });

    test('H — the club clips: easy to find, filter by group, and play full screen with sound', async ({ page }) => {
      await page.goto(`/${l}#s-people`);
      const cards = page.getByTestId('reel-card');
      await expect(cards).toHaveCount(20);
      // posters are real images, not empty frames
      await cards.first().scrollIntoViewIfNeeded();
      await expect.poll(() => cards.first().locator('img').evaluate((i) => (i as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
      await page.getByTestId('reel-tab-kids').click();
      await expect(cards).toHaveCount(4);
      await page.getByTestId('reel-tab-all').click();
      await expect(cards).toHaveCount(20);
      await cards.nth(2).click();
      const player = page.getByTestId('reel-player');
      await expect(player).toBeVisible();
      const video = player.locator('video');
      await expect(video).toHaveAttribute('src', /\/assets\/media\/.+\.mp4$/);
      await expect.poll(() => video.evaluate((v) => (v as HTMLVideoElement).readyState)).toBeGreaterThan(0);
      expect(await video.evaluate((v) => (v as HTMLVideoElement).muted)).toBe(false);
      await expect(page.getByTestId('reel-close')).toBeFocused();
      await page.keyboard.press('Escape');
      await expect(player).toHaveCount(0);
      await expect(cards.nth(2)).toBeFocused();
    });

    test('G — the club is not shown from inside: no tour, map or full renders', async ({ page, request }) => {
      const res = await request.get(`/${l}/explore?zone=rig`, { maxRedirects: 0 });
      expect(res.status()).toBe(307);
      expect(res.headers().location).toMatch(new RegExp(`/${l}(\\?|$)`));
      expect((await request.get('/assets/scenes/level-ground-dark.svg')).status()).toBe(404);
      expect((await request.get('/assets/design/d25-1200.avif')).status()).toBe(404);
      for (const route of ['', '/programs', '/programs/calisthenics', '/kids']) {
        await page.goto(`/${l}${route}`);
        expect(await page.locator('a[href*="/explore"]').count(), route).toBe(0);
        const srcs = await page.locator('img').evaluateAll((is) => is.map((i) => (i as HTMLImageElement).getAttribute('src') ?? ''));
        for (const src of srcs.filter((x) => x.includes('/assets/design/'))) expect(src, route).toMatch(/\/assets\/design\/(facade|t-[a-z]+)-\d+\./);
      }
    });
  });
}
