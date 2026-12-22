import { describe, expect, it } from 'vitest';
import { cleanCampaign, withCampaign } from '@/lib/campaign';
import { whatsappHref, whatsappMessage } from '@/features/leads/whatsapp-message';

const C = 'utm_source=instagram&utm_medium=paid&utm_campaign=founders&utm_content=reel-1';

describe('campaign labels', () => {
  it('keeps only the known labels with short, plain values', () => {
    expect(cleanCampaign(`?${C}&utm_term=x&gclid=1&name=Sara&phone=0512345678`)).toBe(C);
    expect(cleanCampaign('?utm_source=<script>&utm_content=a b&utm_campaign=' + 'x'.repeat(41))).toBe('');
    expect(cleanCampaign('')).toBe('');
  });
  it('store links carry them; labels already on a link are left alone', () => {
    expect(withCampaign('https://reshape-sa.com/a/p1', C)).toBe(`https://reshape-sa.com/a/p1?${C}`);
    expect(withCampaign('https://reshape-sa.com/a/p1?utm_source=sms', C)).toContain('utm_source=sms');
    expect(withCampaign('https://reshape-sa.com/a/p1', '')).toBe('https://reshape-sa.com/a/p1');
  });
  it('a ready-written WhatsApp message ends with the post code; a bare chat link stays bare', () => {
    const href = whatsappHref('https://wa.me/966500000000', whatsappMessage('السلام عليكم', [['البرنامج', 'الكاليسثنكس']]));
    expect(new URL(withCampaign(href, C)).searchParams.get('text')).toBe('السلام عليكم\nالبرنامج: الكاليسثنكس #reel-1');
    expect(withCampaign('https://wa.me/966500000000', C)).toBe('https://wa.me/966500000000');
  });
  it('no other site ever receives them', () => {
    for (const u of ['https://www.instagram.com/reshape.sa', 'https://reshape-sa.com.evil.example/x', 'not a url']) expect(withCampaign(u, C)).toBe(u);
  });
});
