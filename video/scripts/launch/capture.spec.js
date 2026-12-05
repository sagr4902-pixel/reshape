// Screen captures for the Personal Assistant launch film (video/public/launch/v2 + src/launch/shots.json).
//
// Runs inside the reshape-online repo against its mocked backend (tests/e2e/mock.js), so every screen is
// the real site with synthetic demo data (trainee «خالد», a demo plan) and no client data:
//   cp video/scripts/launch/capture.spec.js ../reshape-online/tests/e2e/zzlaunch2.spec.js
//   cd ../reshape-online && npx playwright test zzlaunch2 --project=mobile --trace off
//   rm tests/e2e/zzlaunch2.spec.js && cd ../reshape/video/public/launch/v2 && python3 ../../../scripts/launch/stitch_dashboard.py
// Output paths below are absolute to this container (D, FD); adjust them if the checkout lives elsewhere.
import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import { mockBackend, ATHLETE } from './mock.js';
const D = '/home/user/reshape/video/public/launch/v2';
const FD = '/home/user/reshape/video/public/fonts';
const OUT = {};
// The training plan behind the demo: week 2, Sunday = «سحب + كور», the same prescriptions as the answers below.
const SUN = [
  { n: 'Pull-Up', a: 'العقلة', f: 'PULL', s: 4, t: '6', r: 120 },
  { n: 'Australian Pull-Up', a: 'العقلة الأفقية', f: 'PULL', s: 3, t: '10', v: 'ثبات 2 ث فوق', r: 60 },
  { n: 'Hollow Body Hold', a: 'هولو بودي', f: 'CORE', s: 3, t: '30 ث' },
  { n: 'Hanging Knee Raise', a: 'رفع الركبتين معلقاً', f: 'CORE', s: 3, t: '12' }];
const TUE = [{ n: 'Push-Up', a: 'الضغط', f: 'PUSH', s: 4, t: '12', r: 90 }, { n: 'Dips', a: 'المتوازي', f: 'PUSH', s: 3, t: '8', r: 90 }, { n: 'Squat', a: 'السكوات', f: 'LEGS', s: 3, t: '15', r: 60 }];
const THU = [{ n: 'Pike Push-Up', a: 'ضغط البايك', f: 'PUSH', s: 3, t: '8', r: 90 }, { n: 'Lunge', a: 'الطعنات', f: 'LEGS', s: 3, t: '10', r: 60 }, { n: 'Plank', a: 'البلانك', f: 'CORE', s: 3, t: '40 ث' }];
const week = (w) => ({ w, ph: 'Foundation', pha: 'التأسيس', obj: '', days: [{ d: 'الأحد', t: 'سحب + كور', ex: SUN }, { d: 'الثلاثاء', t: 'دفع + أرجل', ex: TUE }, { d: 'الخميس', t: 'دفع + أرجل + كور', ex: THU }] });
const PLAN = { id: 'p-t1', athlete: 'a1', kind: 'training', version: 1, title: 'برنامج خالد', source: 'coach', created_at: '2026-11-20T08:00:00Z', content: { weeks: [1, 2, 3, 4].map(week) } };
const at = (d, h = 18) => new Date(`${d}T${String(h).padStart(2, '0')}:00:00+03:00`).getTime();
const logs = {};
[['2026-11-29', SUN], ['2026-12-01', TUE], ['2026-12-03', THU]].forEach(([d, ex], di) => ex.forEach((x, ei) => { logs[`1-${di}-${ei}`] = { v: String(x.t).replace(/\D/g, '') || '1', ts: at(d), rpe: 7, note: '', sets: Array(x.s).fill(true) }; }));
const boot = () => ({ ok: true, role: 'athlete', athlete: { ...ATHLETE, name: 'خالد', sex: 'ذكر', start: '2026-11-29', sub: { plan: 'شهري', start: '2026-11-29', end: '2099-01-01' } },
  accessState: 'sub', canTrain: true, data: { data: { logs, checkins: {} }, updated: Date.now() }, programs: { programs: {} }, plans: { training: PLAN, nutrition: null } });
const ANS = {
  'وش تمرين اليوم؟': 'حصة اليوم (الأسبوع 2، الأحد) — سحب + كور:\n1. العقلة — 4 × 6 · راحة 120 ث\n2. العقلة الأفقية — 3 × 10 · ثبات 2 ث فوق\n3. هولو بودي — 3 × 30 ث\n4. رفع الركبتين معلقاً — 3 × 12\nكل تمرين معه فيديو في صفحة التمرين.',
  'كيف أسوي العقلة الأفقية؟': 'العقلة الأفقية (Australian Pull-Up)\nفي جدولك: 3 × 10 · ثبات 2 ث فوق · راحة 60 ث\nملاحظة الكابتن: البار بارتفاع الخصر والصدر يلمس البار\n🎥 فيديو الأداء: https://youtu.be/XdY6l_L_Nx0',
};
const R = (el) => { const r = el.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; };
test.use({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
test('launch shots v2', async ({ page }) => {
  test.setTimeout(120000);
  let hold = false;
  await page.clock.setFixedTime(new Date('2026-12-06T09:10:00+03:00'));
  await page.addInitScript(() => {
    localStorage.setItem('reshape:token', '"t-ath"'); localStorage.setItem('reshape:role', '"athlete"');
    const k = '2026-12-06';
    localStorage.setItem('reshape:remind:a1', JSON.stringify(k)); localStorage.setItem('reshape:wlc:a1', JSON.stringify(k));
    localStorage.setItem('reshape:lvreq:a1', JSON.stringify(['as1', 'a', 'b', 'c']));
  });
  await mockBackend(page, { row_get: () => ({ ok: true, row: null }), bootstrap: boot, assess_view: () => ({ ok: true, assigned: [] }), plan_mine: () => ({ ok: true, plans: { training: PLAN, nutrition: null } }),
    assist: async (b) => { while (hold) await new Promise((r) => setTimeout(r, 100)); return { ok: true, intent: 'x', answer: ANS[b.q] || ANS['وش تمرين اليوم؟'], basis: [] }; } });
  // The site's real fonts (IBM Plex Sans Arabic, Zain, Barlow) from the local copies of the same Google Fonts files.
  const man = JSON.parse(fs.readFileSync(`${FD}/manifest.json`, 'utf8'));
  const css = man.map((f) => `@font-face{font-family:'${f.family}';font-style:${f.style};font-weight:${f.weight};font-display:block;src:url(https://fonts.gstatic.com/local/${f.file}) format('woff2');unicode-range:${f.unicodeRange}}`).join('\n');
  await page.route(/fonts\.googleapis\.com/, (r) => r.fulfill({ status: 200, contentType: 'text/css', headers: { 'access-control-allow-origin': '*' }, body: css }));
  await page.route(/fonts\.gstatic\.com\/local\//, (r) => r.fulfill({ status: 200, contentType: 'font/woff2', headers: { 'access-control-allow-origin': '*' }, body: fs.readFileSync(`${FD}/${r.request().url().split('/local/')[1]}`) }));
  await page.goto('/');
  const card = page.locator('.askcard'); await expect(card).toBeVisible();
  await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(2800);
  OUT.fonts = await page.evaluate(() => [...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family + ' ' + f.weight).filter((v, i, a) => a.indexOf(v) === i));
  await page.screenshot({ path: `${D}/ref_dash_top.png` });
  // dashboard geometry (page coordinates at scroll 0)
  OUT.dash = await page.evaluate(() => {
    const R = (el) => { const r = el.getBoundingClientRect(); return { x: r.x, y: r.y + scrollY, w: r.width, h: r.height }; };
    const c = document.querySelector('.askcard'); const chip = c.querySelector('[data-rs-askgo="وش تمرين اليوم؟"]');
    return { card: R(c), chip: R(chip), chips: [...c.querySelectorAll('.chipbtn')].map((b) => ({ t: b.textContent, ...R(b) })), head: R(document.querySelector('.ath-top')), nav: R(document.querySelector('.bnav')),
      page: document.documentElement.scrollHeight, bg: getComputedStyle(document.body).backgroundColor };
  });
  const T = Math.ceil(OUT.dash.card.y + OUT.dash.card.h - (844 - OUT.dash.nav.h - 18));
  OUT.dash.target = T;
  // content strip: header and nav hidden, two viewport shots stitched later (0 and T)
  const hideHN = await page.addStyleTag({ content: '.ath-top,.bnav{visibility:hidden!important}' });
  await page.screenshot({ path: `${D}/strip_0.png` });
  await page.evaluate((y) => window.scrollTo(0, y), T); await page.waitForTimeout(700);
  OUT.dash.scrollY = await page.evaluate(() => scrollY);
  await page.screenshot({ path: `${D}/strip_T.png` });
  await hideHN.evaluate((n) => n.remove()); await page.waitForTimeout(600);
  await page.screenshot({ path: `${D}/ref_dash_T.png` });
  OUT.dash.headScrolled = await page.evaluate(() => { const h = document.querySelector('.ath-top'); const s = getComputedStyle(h);
    return { cls: h.className, bg: s.backgroundColor, bf: s.backdropFilter, bb: s.borderBottomColor, bbw: s.borderBottomWidth, sh: s.boxShadow, h: h.getBoundingClientRect().height }; });
  OUT.dash.navStyle = await page.evaluate(() => { const n = document.querySelector('.bnav'); const s = getComputedStyle(n);
    return { bg: s.backgroundColor, bf: s.backdropFilter, bt: s.borderTopColor, btw: s.borderTopWidth, h: n.getBoundingClientRect().height, y: n.getBoundingClientRect().y }; });
  // header + nav layers on transparent backgrounds
  const iso = await page.addStyleTag({ content: 'main,main.wrap{visibility:hidden!important} html,body,#app{background:transparent!important} body::before,body::after{display:none!important} .ath-top,.ath-top.scrolled{background:transparent!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important;box-shadow:none!important;border-bottom-color:transparent!important;transition:none!important} .bnav{background:transparent!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important;border-top-color:transparent!important}' });
  await page.waitForTimeout(200);
  await page.locator('.ath-top').screenshot({ path: `${D}/head_scrolled.png`, omitBackground: true });
  await page.locator('.bnav').screenshot({ path: `${D}/nav.png`, omitBackground: true });
  await page.evaluate(() => window.scrollTo(0, 0)); await page.waitForTimeout(700);
  await page.locator('.ath-top').screenshot({ path: `${D}/head_top.png`, omitBackground: true });
  OUT.dash.headTopCls = await page.evaluate(() => document.querySelector('.ath-top').className);
  await iso.evaluate((n) => n.remove()); await page.waitForTimeout(400);
  // tap the chip on the card -> the assistant opens and asks
  await page.evaluate((y) => window.scrollTo(0, y), T); await page.waitForTimeout(600);
  hold = true;
  await card.locator('[data-rs-askgo="وش تمرين اليوم؟"]').click(); await page.waitForTimeout(1200);
  const nospin = await page.addStyleTag({ content: '.fx-spin{visibility:hidden!important}' });
  await page.screenshot({ path: `${D}/ask_busy1.png` });
  await nospin.evaluate((n) => n.remove());
  const askGeo = async () => page.evaluate(() => {
    const R = (el) => { if (!el) return null; const r = el.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; };
    const sp = document.querySelector('.fx-spin'); const ss = sp && getComputedStyle(sp);
    const inp = document.querySelector('#ask-ath'); const is = getComputedStyle(inp);
    return { scrollY, input: R(inp), inputPad: { r: parseFloat(is.paddingRight), l: parseFloat(is.paddingLeft), bw: parseFloat(is.borderRightWidth) }, inputFont: is.font, inputColor: is.color, caret: is.caretColor,
      send: R(document.querySelector('.ask-f button[type="submit"]')), hero: R(document.querySelector('main .card.hero')), box: R(document.querySelector('section.card.ask')),
      chips: [...document.querySelectorAll('.ask-sugg .chipbtn')].map((b) => ({ t: b.textContent, ...R(b) })),
      load: R(document.querySelector('.fx-load')), spin: sp ? { ...R(sp), bw: ss.borderTopWidth, bc: [ss.borderTopColor, ss.borderRightColor, ss.borderBottomColor, ss.borderLeftColor], br: ss.borderRadius, anim: ss.animationDuration + ' ' + ss.animationTimingFunction, bg: ss.backgroundColor } : null,
      ans: R(document.querySelector('.ask-a')), foot: R(document.querySelector('.ask-foot')) };
  });
  OUT.busy1 = await askGeo();
  hold = false;
  await expect(page.locator('.ask-a')).toContainText('حصة اليوم'); await page.waitForTimeout(700);
  await page.screenshot({ path: `${D}/ask_today.png` });
  const sub = (specs) => page.evaluate((specs) => {
    const p = document.querySelector('.ask-a p'); const tw = document.createTreeWalker(p, NodeFilter.SHOW_TEXT); const nodes = []; let n; while ((n = tw.nextNode())) nodes.push(n);
    const out = {};
    for (const [k, ctx, s] of specs) {
      const node = nodes.find((x) => x.textContent.includes(ctx)); if (!node) { out[k] = null; continue; }
      const i0 = s ? node.textContent.indexOf(s, node.textContent.indexOf(ctx)) : 0; const i1 = s ? i0 + s.length : node.textContent.length;
      const r = document.createRange(); r.setStart(node, i0); r.setEnd(node, i1);
      out[k] = [...r.getClientRects()].map((q) => ({ x: q.x, y: q.y, w: q.width, h: q.height }));
    }
    const a = p.querySelector('a'); if (a) out.link = [...a.getClientRects()].map((q) => ({ x: q.x, y: q.y, w: q.width, h: q.height }));
    return out;
  }, specs);
  OUT.today = { ...(await askGeo()), hl: await sub([
    ['l0', 'حصة اليوم', null], ['l1', '1. العقلة', null], ['l2', '2. العقلة', null], ['l3', '3. هولو', null], ['l4', '4. رفع', null], ['l5', 'كل تمرين', null],
    ['ex1', '1. العقلة', 'العقلة'], ['ex2', '2. العقلة', 'العقلة الأفقية'], ['ex3', '3. هولو', 'هولو بودي'], ['ex4', '4. رفع', 'رفع الركبتين معلقاً'],
    ['ds1', '1. العقلة', '4 × 6'], ['ds2', '2. العقلة', '3 × 10'], ['ds3', '3. هولو', '3 × 30 ث'], ['ds4', '4. رفع', '3 × 12'],
    ['rs1', '1. العقلة', 'راحة 120 ث'], ['hd2', '2. العقلة', 'ثبات 2 ث فوق']]) };
  // type the next question
  const Q2 = 'كيف أسوي العقلة الأفقية؟';
  const noph = await page.addStyleTag({ content: '#ask-ath::placeholder{color:transparent!important}' });
  await page.locator('#ask-ath').fill(''); await page.locator('#ask-ath').focus(); await page.waitForTimeout(400);
  await page.screenshot({ path: `${D}/ask_focus_empty.png` });
  await page.locator('#ask-ath').fill(Q2); await page.waitForTimeout(300);
  await page.screenshot({ path: `${D}/ask_focus_typed.png` });
  OUT.typed = await askGeo();
  OUT.typed.prefix = await page.evaluate((q) => { const inp = document.querySelector('#ask-ath'); const c = document.createElement('canvas').getContext('2d'); c.font = getComputedStyle(inp).font; c.direction = 'rtl';
    return [...Array(q.length + 1).keys()].map((i) => c.measureText(q.slice(0, i)).width); }, Q2);
  await noph.evaluate((n) => n.remove());
  await page.locator('#ask-ath').blur(); await page.waitForTimeout(300);
  await page.screenshot({ path: `${D}/ask_typed_blur.png` });
  hold = true;
  await page.locator('.ask-f button[type="submit"]').click(); await page.waitForTimeout(500);
  await page.evaluate(() => document.activeElement && document.activeElement.blur()); await page.waitForTimeout(300);
  const nospin2 = await page.addStyleTag({ content: '.fx-spin{visibility:hidden!important}' });
  await page.screenshot({ path: `${D}/ask_busy2.png` });
  await nospin2.evaluate((n) => n.remove());
  OUT.busy2 = await askGeo();
  hold = false;
  await expect(page.locator('.ask-a a')).toBeVisible(); await page.evaluate(() => document.activeElement && document.activeElement.blur()); await page.waitForTimeout(700);
  await page.screenshot({ path: `${D}/ask_howto.png` });
  OUT.howto = { ...(await askGeo()), hl: await sub([['l0', 'العقلة الأفقية (', null], ['dose', 'في جدولك', null], ['note', 'ملاحظة الكابتن', null], ['video', 'فيديو الأداء', null]]) };
  fs.writeFileSync('/home/user/reshape/video/src/launch/shots.json', JSON.stringify(OUT, null, 1));
});