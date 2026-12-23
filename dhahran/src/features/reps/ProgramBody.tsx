import type { ReactNode } from 'react';
import { getTranslations } from 'next-intl/server';
import type { Locale } from '@/i18n/routing';
import { pathways, site } from '@/content';
import type { Program } from '@/lib/catalog/types';
import { FaqList } from '@/components/ui/Faq';
import { Out } from '@/components/ui/Out';
import { whatsappHref } from '@/features/leads/whatsapp-message';
import { PlanSet } from './Plans';
import { ClipStrip, Player } from './People';

/** What is trained, for whom, and in the club's own words. */
export async function Themes({ program, locale, tone = 'ink', pic, children }: { program: Program; locale: Locale; tone?: 'ink' | 'chalk' | 'fire'; pic?: { src: string; w: number; h: number }; children?: ReactNode }) {
  const t = await getTranslations({ locale, namespace: 'r.program' });
  return (
    <section className={`sec on-${tone} ${pic ? 'with-pic' : ''}`} aria-labelledby="train-h">
      <div className="wrap two">
        <div>
          <h2 id="train-h" className="h3">
            {t('train')}
          </h2>
          <ul className="big mt-3">
            {program.themes[locale].map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        </div>
        <div className="stack">
          <p className="sub">{program.positioning[locale]}</p>
          <p className="sub soft">{program.audienceNote[locale]}</p>
          {children}
        </div>
      </div>
      {pic && (
        <div className="side-pic">
          <img src={pic.src} alt="" width={pic.w} height={pic.h} loading="lazy" decoding="async" />
        </div>
      )}
    </section>
  );
}

/** The calisthenics directions: chosen and combined, never a ladder everybody must climb. */
export async function Directions({ program, locale }: { program: Program; locale: Locale }) {
  const t = await getTranslations({ locale, namespace: 'programs' });
  const r = await getTranslations({ locale, namespace: 'r.program' });
  const s = await getTranslations({ locale, namespace: 'story.base' });
  const list = program.pathwayIds.map((id) => pathways.find((p) => p.id === id)!).filter(Boolean);
  return (
    <section className="sec on-chalk" id="pathways" aria-labelledby="path-h">
      <div className="wrap">
        <div className="split-head">
          <h2 id="path-h" className="h2">
            {t('pathways')}
          </h2>
          <p className="soft">{t('pathwaysNote')}</p>
        </div>
        <ul className="tags" data-in="" tabIndex={0} aria-labelledby="path-h">
          {list.map((p) => (
            <li key={p.id}>
              <p className="d">{p.title[locale]}</p>
              <p>{p.summary[locale]}</p>
            </li>
          ))}
        </ul>
        <h3 className="h3 mt-12">{r('layers')}</h3>
        <ul className="strata">
          {(['one', 'two', 'three', 'four'] as const).map((k) => (
            <li key={k}>
              <span className="d">{s(`layers.${k}.t`)}</span>
              <span>{s(`layers.${k}.d`)}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** Club clips of the sport itself. */
export async function Watch({ locale, group }: { locale: Locale; group: string }) {
  const t = await getTranslations({ locale, namespace: 'r.program' });
  const p = await getTranslations({ locale, namespace: 'r.people' });
  return (
    <section className="sec on-ink" aria-labelledby="watch-h">
      <div className="wrap split-head">
        <h2 id="watch-h" className="h2">
          {t('watch')}
        </h2>
        <p className="soft">{p('where')}</p>
      </div>
      <ClipStrip locale={locale} only={group} />
      <Player locale={locale} />
    </section>
  );
}

/** The questions people really ask. A page with limits to state says them, and what it offers, beside the answers. */
export async function Answers({ program, locale, location, children }: { program: Program; locale: Locale; location: string; children?: ReactNode }) {
  const t = await getTranslations({ locale, namespace: 'r.program' });
  const c = await getTranslations({ locale, namespace: 'contact' });
  return (
    <section className="sec on-sand" aria-labelledby="ask-h">
      <div className="wrap two two-even">
        {children && (
          <div>
            <h2 className="h3">{t('find')}</h2>
            <ul className="plain-list mt-3">
              {program.benefits[locale].map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
            {children}
          </div>
        )}
        <div className={children ? undefined : 'contents'}>
          <h2 id="ask-h" className={children ? 'h3' : 'h2'}>
            {t('ask')}
          </h2>
          <div>
            <FaqList faqs={program.faqs} locale={locale} />
            <Out href={whatsappHref(site.channels.whatsapp.url, c('fabMsg'))} event="contact_click" location={location} programId={program.id} className="go mt-2">
              {c('fab')}
            </Out>
          </div>
        </div>
      </div>
    </section>
  );
}

/** The packages that open this program. */
export async function ProgramPlans({ program, locale, source, group }: { program: Program; locale: Locale; source: string; group: 'adult' | 'kids' }) {
  const t = await getTranslations({ locale, namespace: 'r.program' });
  return (
    <section className="sec on-chalk plans-sec" id="plans" aria-labelledby="plans-h">
      <div className="wrap">
        <h2 id="plans-h" className="h2">
          {t('plans')}
        </h2>
        <PlanSet locale={locale} source={source} groups={[group]} programId={program.id} />
      </div>
    </section>
  );
}
