import { expect, test } from '@playwright/test';
import { LOCALES, closeDb, fillAndSubmit, leadByPhone, testPhone } from './util';

const STORE = 'https://reshape-sa.com/';
const OFFER_ENDS = Date.parse('2026-12-23T23:59:59+03:00');

test.afterAll(closeDb);

const SUCCESS = { ar: 'تم استلام اهتمامك بنجاح.', en: 'Your interest has been received.' };

for (const l of LOCALES) {
  test.describe(`customer journeys [${l}]`, () => {
    test('A — adult athlete: a goal on the home page → its sport → a priced Dhahran package on the official store', async ({ page }) => {
      await page.goto(`/${l}`);
      await expect(page.locator('h1')).toBeVisible();
      const goal = page.getByTestId('goal-pullup');
      await goal.locator('summary').click();
      await goal.getByRole('link').click();
      await expect(page).toHaveURL(new RegExp(`/${l}/programs/calisthenics$`));
      await expect(page.getByTestId('membership-gym-3m')).toHaveAttribute('data-action', 'purchase');
      // the same sport is one tap away from the list of sports
      await page.goto(`/${l}/programs`);
      const sports = page.locator('main h1, main .poster');
      await expect(page.locator('main .poster')).toHaveCount(4);
      for (const href of ['/programs/calisthenics', '/programs/hybrid-endurance', '/programs/functional-training', '/kids'])
        await expect(page.locator(`main .poster a[href="/${l}${href}"], main a.poster[href="/${l}${href}"]`), href).toBeVisible();
      await expect(sports.first()).toBeInViewport();

      await page.goto(`/${l}/memberships`);
      for (const id of ['gym-3m', 'gym-6m', 'gym-12m', 'kids-1m', 'kids-3m', 'kids-6m', 'kids-12m', 'pause-1w', 'travel-extra', 'pt-test'])
        await expect(page.getByTestId(`membership-${id}`), id).toHaveAttribute('data-action', 'purchase');
      const card = page.getByTestId('membership-gym-6m');
      await expect(card.getByTestId('membership-price')).toContainText('4,960');
      // a cut of one or two percent is not dressed up as a discount; a real one still shows the old price
      await expect(card.locator('s')).toHaveCount(0);
      await expect(page.getByTestId('membership-pause-1w').locator('s')).toContainText('100');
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

    test('E — the home page is one set of eight: strength, people, goal, price, coach, start, child, next set', async ({ page }) => {
      await page.goto(`/${l}`);
      await expect(page.locator('h1')).toHaveText(l === 'ar' ? 'هنا تبدأ قوّتك' : 'Your strength starts here');
      const parts = await page.locator('main [data-rep]').evaluateAll((ps) => ps.map((p) => p.getAttribute('aria-labelledby')));
      expect(parts).toEqual(['hero-h', 'people-h', 'goals-h', 'plans-h', 'coach-h', 'hang-h', 'kids-h', 'final-h']);
      await expect(page.getByTestId('coach')).toContainText(l === 'ar' ? 'نواف' : 'Nawaf');
      // it says at once that the club opens soon and what a first visit is, and the first voice is a named adult member
      await expect(page.locator('.hero-txt')).toContainText(l === 'ar' ? 'قريبًا في الظهران' : 'Opening soon in Dhahran');
      await expect(page.locator('.act-note')).toBeVisible();
      await expect(page.locator('#stories > li').first()).toContainText(l === 'ar' ? 'ماجد جابر' : 'Majed Jaber');
      // the only picture of the building is the designed front, and it says so
      await expect(page.locator('.facade img')).toHaveAttribute('src', /\/assets\/design\/facade-/);
      await expect(page.locator('.facade-note')).toContainText(l === 'ar' ? 'تصوّر مبدئي للنادي' : 'Concept visualization');
      // the price in the opening is the whole amount for a year, with what it comes to a month beside it
      await expect(page.getByTestId('head-from')).toContainText('8,840');
      await expect(page.getByTestId('head-from')).toContainText('737');
      // grown-ups first: the visitor hangs beside an adult competitor, not beside children
      await expect(page.getByTestId('hang-game').locator('video')).toHaveAttribute('src', '/assets/site/hang-adult.mp4');
      await expect(page.getByTestId('hero-visit')).toHaveAttribute('href', /intent=trial-request&src=home$/);
      // one main button: from the opening it leads to the prices on the same page
      const join = (await page.getByTestId('hero-join').isVisible()) ? page.getByTestId('hero-join') : page.getByTestId('dock-join');
      await join.click();
      await expect(page).toHaveURL(/#plans$/);
      await expect(page.locator('#plans')).toBeInViewport();
    });

    test('E2 — every inner page ends with the same main button, one quieter way in, and its own words', async ({ page }) => {
      const said: string[] = [];
      const why: string[] = [];
      for (const route of ['/programs', '/programs/calisthenics', '/kids', '/football-performance', '/community', '/about', '/memberships']) {
        await page.goto(`/${l}${route}`);
        const next = page.getByTestId('next-join');
        await expect(next, route).toHaveCount(1);
        await expect(next, route).toHaveAccessibleName(l === 'ar' ? 'اشترك الآن' : 'Join now');
        // it leads to the prices: on the page itself where they are shown, or on the memberships page
        const priced = ['/programs/calisthenics', '/kids', '/memberships'].includes(route);
        await expect(next, route).toHaveAttribute('href', priced ? '#plans' : `/${l}/memberships`);
        if (priced) await expect(page.locator('#plans').getByTestId(/^membership-(gym|kids)-12m$/).first(), route).toBeAttached();
        await expect(page.getByTestId('next-visit'), route).toHaveAttribute('href', new RegExp(`^/${l}/register\\?`));
        said.push(await page.locator('main section:last-of-type h2').innerText());
        why.push(await page.locator('main section:last-of-type .bill > p').innerText());
        // nothing is announced as missing, and nothing unknown is filled in
        await expect(page.getByTestId('awaiting'), route).toHaveCount(0);
      }
      expect(new Set(said).size, said.join(' | ')).toBe(said.length);
      expect(new Set(why).size, why.join(' | ')).toBe(why.length);
      await page.goto(`/${l}/about`);
      await expect(page.getByTestId('coach-nawaf-alsaqr')).toContainText(l === 'ar' ? 'نواف' : 'Nawaf');
      await page.goto(`/${l}/community`);
      await expect(page.locator('#stories > li')).toHaveCount(6);
    });

    test('F — the offer: real name, running countdown, and its button goes to the official store', async ({ page }) => {
      test.skip(Date.now() > OFFER_ENDS, 'the offer is over: the server no longer sends it');
      await page.goto(`/${l}#offer`);
      const offer = page.getByTestId('offer');
      await expect(offer).toBeVisible();
      await expect(offer.locator('h3')).toHaveText(l === 'ar' ? 'عرض شركاء النجاح' : 'The Success Partners offer');
      const timer = page.getByTestId('offer-countdown');
      await expect(timer).toHaveAttribute('data-ready', 'true');
      const first = await timer.innerText();
      await expect.poll(() => timer.innerText()).not.toBe(first);
      const cta = page.getByTestId('offer-cta');
      await expect(cta).toHaveAttribute('href', /^https:\/\/reshape-sa\.com\/.+\/c571221986$/);
      await expect(cta).toHaveAttribute('target', '_blank');
      await expect(cta).toHaveAttribute('rel', /noopener/);
      // the same time runs on every page, and leads back to the offer
      await page.goto(`/${l}/kids`);
      await expect(page.getByTestId('offer-strip')).toBeVisible();
      await expect(page.getByTestId('offer-strip')).toHaveAttribute('href', new RegExp(`^/${l}/?#offer$`));
    });

    test('F2 — the way in never leaves the screen: join and WhatsApp stay in reach while scrolling', async ({ page }) => {
      await page.goto(`/${l}/kids`);
      const phone = await page.getByTestId('dock').isVisible();
      const join = page.getByTestId(phone ? 'dock-join' : 'header-join');
      const wa = phone ? page.getByTestId('dock-whatsapp') : page.locator('.hdr-wa');
      for (const y of [0, 900, 2400]) {
        await page.evaluate((top) => window.scrollTo({ top, behavior: 'instant' }), y);
        await expect(join, `join at ${y}`).toBeInViewport({ ratio: 1 });
        await expect(wa, `WhatsApp at ${y}`).toBeInViewport({ ratio: 1 });
      }
      // one main button with one wording: straight to the prices when the page has them, otherwise to the memberships page
      const words = await join.innerText();
      await expect(join).toHaveAttribute('href', '#plans');
      await expect(wa).toHaveAttribute('href', /^https:\/\/wa\.me\/966575954545\?text=/);
      for (const [route, to] of [['', '#plans'], ['/memberships', '#plans'], ['/programs/calisthenics', '#plans'], ['/community', `/${l}/memberships`], ['/contact', `/${l}/memberships`]]) {
        await page.goto(`/${l}${route}`);
        await expect(join, route).toHaveAttribute('href', to);
        expect(await join.innerText(), route).toBe(words);
      }
    });

    test('F3 — once the offer is over, nothing counts down and the way in is still there', async ({ page }) => {
      await page.clock.setFixedTime(new Date('2026-12-24T10:00:00+03:00'));
      await page.goto(`/${l}`);
      await expect(page.getByTestId('offer-strip')).toBeHidden();
      await expect(page.getByTestId('offer')).toBeHidden();
      await expect(page.getByTestId('membership-gym-3m')).toBeVisible();
      await expect(page.getByTestId('membership-gym-3m').getByRole('link')).toHaveAttribute('href', new RegExp(`^${STORE}`));
      const dead = await page.locator('a[href*="#offer"]').evaluateAll((as) => as.filter((a) => (a as HTMLElement).getClientRects().length).length);
      expect(dead, 'visible links to an offer that is gone').toBe(0);
    });

    test('F4 — a post’s code follows the visit to the store and into the WhatsApp message, and nowhere else', async ({ page }) => {
      await page.goto(`/${l}?utm_source=instagram&utm_medium=social&utm_campaign=founders&utm_content=reel-1&utm_term=x&name=Sara`);
      const wa = page.getByTestId('dock-whatsapp');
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
      // every package longer than a month says what it comes to a month, the dearest too
      await page.getByTestId('plans-kids').check({ force: true });
      await expect(page.getByTestId('membership-kids-1m').getByTestId('membership-per-month')).toHaveCount(0);
      expect([await month('kids-3m'), await month('kids-6m'), await month('kids-12m')]).toEqual([750, 637, 575]);
      // and its button names it
      for (const [id, name] of [['kids-1m', l === 'ar' ? 'اشترك شهرًا' : 'Get 1 month'], ['kids-12m', l === 'ar' ? 'اشترك سنة' : 'Get 1 year']] as const) await expect(page.getByTestId(`membership-${id}`).locator('.plan-go')).toHaveAccessibleName(new RegExp(`^${name.replaceAll(' ', '\\s')}`));
      // what the year saves against the shortest package is worked out from the same prices: 900 - 736.67
      await page.getByTestId('plans-adult').check({ force: true });
      await expect(page.getByTestId('membership-saves').filter({ visible: true })).toHaveCount(1);
      await expect(page.getByTestId('membership-gym-12m').getByTestId('membership-saves')).toContainText('163');
      // one filled button in the list: the package with the lowest monthly price
      await expect(page.locator('[data-set="adult"] .plan-go.btn-fire')).toHaveCount(1);
      await expect(page.getByTestId('membership-gym-12m').locator('.plan-go')).toHaveClass(/btn-fire/);
      // the club is not open yet: said above the first price, and the question it raises is answered before anyone pays
      const status = page.getByTestId('plan-status');
      await expect(status).toContainText(l === 'ar' ? 'النادي قبل الافتتاح' : 'The club is not open yet');
      expect(await status.evaluate((e) => !!(e.compareDocumentPosition(document.querySelector('[data-testid="membership-price"]')!) & Node.DOCUMENT_POSITION_FOLLOWING))).toBe(true);
      const start = page.getByTestId('plan-start');
      await expect(start.locator('..')).toContainText(l === 'ar' ? 'متى يبدأ اشتراكك' : 'When does your membership start');
      await expect(start).toHaveAttribute('href', /^https:\/\/wa\.me\/966575954545\?text=/);
      await expect(page.getByTestId('plan-quote')).toHaveCount(2);
    });

    test('H — the club clips: easy to find, filter by group, and play full screen with sound', async ({ page }) => {
      await page.goto(`/${l}/community`);
      const cards = page.getByTestId('reel-card').filter({ visible: true });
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
      expect(await video.evaluate((v) => (v as HTMLVideoElement).muted)).toBe(false);
      await expect(player.locator('[data-player-count]')).toHaveText('3 / 20');
      await player.locator('[data-player-step="1"]').click();
      await expect(player.locator('[data-player-count]')).toHaveText('4 / 20');
      await page.keyboard.press('Escape');
      await expect(player).toBeHidden();
      await expect(cards.nth(3)).toBeFocused();
      // the closing button is large and works too
      await cards.nth(3).click();
      await page.getByTestId('reel-close').click();
      await expect(player).toBeHidden();
    });

    test('H2 — clips hanging from a title: silent, stoppable, and still for people who prefer less motion', async ({ page, browser }) => {
      await page.goto(`/${l}/community`);
      const loops = page.locator('video[data-live]');
      expect(await loops.evaluateAll((vs) => vs.every((v) => (v as HTMLVideoElement).muted))).toBe(true);
      const stop = page.locator('[data-live-toggle]');
      await expect(stop).toBeVisible();
      const before = await stop.innerText();
      await stop.click();
      await expect(stop).not.toHaveText(before);
      await page.locator('.hung').first().click();
      await expect(page.getByTestId('reel-player')).toBeVisible();
      const still = await browser.newContext({ reducedMotion: 'reduce', baseURL: 'http://localhost:3100' });
      const p2 = await still.newPage();
      await p2.goto(`/${l}/community`);
      await expect(p2.locator('[data-live-toggle]')).toBeHidden();
      await expect(p2.locator('.hung').first()).toBeVisible();
      expect(await p2.locator('video[data-live]').evaluateAll((vs) => vs.every((v) => (v as HTMLVideoElement).paused))).toBe(true);
      await still.close();
    });

    test('I — the hang game counts only while the button is held; with a keyboard one press starts and one stops', async ({ page }) => {
      await page.goto(`/${l}`);
      const btn = page.getByTestId('hang-btn');
      const clock = page.getByTestId('hang-clock');
      const stopped = async () => {
        const at = await clock.innerText();
        await page.waitForTimeout(350);
        expect(await clock.innerText()).toBe(at);
        return at;
      };
      await btn.scrollIntoViewIfNeeded();
      await expect(clock).toHaveText('00:00.0');
      const box = (await btn.boundingBox())!;
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
      await page.mouse.down();
      await expect(clock).toHaveText(/^00:01/);
      await page.mouse.up();
      expect(await stopped()).toMatch(/^00:0[1-3]/);
      await expect(page.getByTestId('hang-say')).not.toBeEmpty();
      await btn.focus();
      await page.keyboard.press('Enter');
      await expect(btn).toHaveAttribute('aria-pressed', 'true');
      await page.keyboard.press('Enter');
      await expect(btn).toHaveAttribute('aria-pressed', 'false');
      await stopped();
    });

    test('J — phones: the menu opens over the page, closes with Escape, and reaches every main page', async ({ page }) => {
      await page.goto(`/${l}`);
      test.skip(!(await page.getByTestId('dock').isVisible()), 'wide screens show the links in the header');
      const menu = page.getByTestId('menu');
      await menu.click();
      const sheet = page.getByTestId('dock').locator('nav');
      await expect(sheet).toBeVisible();
      for (const href of ['/programs', '/kids', '/community', '/about', '/memberships', '/contact']) await expect(sheet.locator(`a[href="/${l}${href}"]`)).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(sheet).toBeHidden();
      await expect(menu).toBeFocused();
      await menu.click();
      await sheet.locator(`a[href="/${l}/kids"]`).click();
      await expect(page).toHaveURL(new RegExp(`/${l}/kids$`));
      await expect(sheet).toBeHidden();
    });

    test('G — the club is not shown from inside: no tour, map or full renders', async ({ page, request }) => {
      const res = await request.get(`/${l}/explore?zone=rig`, { maxRedirects: 0 });
      expect(res.status()).toBe(307);
      expect(res.headers().location).toMatch(new RegExp(`/${l}(\\?|$)`));
      expect((await request.get('/assets/scenes/level-ground-dark.svg')).status()).toBe(404);
      expect((await request.get('/assets/design/d25-1200.avif')).status()).toBe(404);
      for (const route of ['', '/programs', '/programs/calisthenics', '/kids', '/about', '/memberships']) {
        await page.goto(`/${l}${route}`);
        expect(await page.locator('a[href*="/explore"]').count(), route).toBe(0);
        const srcs = await page.locator('img').evaluateAll((is) => is.map((i) => (i as HTMLImageElement).getAttribute('src') ?? ''));
        for (const src of srcs.filter((x) => x.includes('/assets/design/'))) expect(src, route).toMatch(/\/assets\/design\/(facade|t-[a-z]+)-\d+\./);
      }
    });
  });
}
