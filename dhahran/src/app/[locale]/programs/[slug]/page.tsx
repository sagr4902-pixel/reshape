import type { Metadata } from 'next';
import type { ComponentProps } from 'react';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { routing, type Locale } from '@/i18n/routing';
import { pageMetadata } from '@/lib/seo';
import { detailPrograms, registerHref } from '@/content';
import { Barbell, Belt, Lanes } from '@/components/type/strokes';
import { WORDS } from '@/features/reps/words';
import { PageHead } from '@/features/reps/PageHead';
import { NextStep } from '@/features/reps/NextStep';
import { Answers, Directions, ProgramPlans, Themes, Watch } from '@/features/reps/ProgramBody';

type Props = { params: Promise<{ locale: Locale; slug: string }> };

// Prerendered per locale. Environment flags are read at build time (see docs/deployment.md).
export const dynamic = 'error';
export const revalidate = 3600;

export const dynamicParams = false;
export function generateStaticParams() {
  return routing.locales.flatMap((locale) => detailPrograms.map((p) => ({ locale, slug: p.slug })));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const program = detailPrograms.find((p) => p.slug === slug);
  if (!program) return {};
  const m = await getTranslations({ locale, namespace: 'meta' });
  return pageMetadata({ locale, path: program.route, title: program.title[locale], description: program.summary[locale], siteName: m('siteName') });
}

/** Owner-supplied stock pictures of the sports: mood only, never captioned as the club. */
const Picture = ({ src, w, h, pos }: { src: string; w: number; h: number; pos?: string }) => (
  <div className="phead-pic">
    <img src={src} alt="" width={w} height={h} fetchPriority="high" style={{ objectPosition: pos }} />
  </div>
);

/** How each sport opens: what stands on, hangs from or runs along its stretched letter. */
const LOOK: Record<string, { word: keyof typeof WORDS } & Pick<ComponentProps<typeof PageHead>, 'tone' | 'kind' | 'fill' | 'className' | 'art' | 'extra'>> = {
  calisthenics: {
    word: 'calisthenics',
    tone: 'fire',
    kind: 'over',
    className: 'head-dip',
    art: (
      <span className="art art-grip rise">
        <img src="/assets/site/dip.svg" alt="" width={700} height={1572} fetchPriority="high" />
      </span>
    ),
  },
  'hybrid-endurance': { word: 'hyrox', tone: 'ink', kind: 'photo', fill: 66, className: 'head-run', art: <Lanes />, extra: <Picture src="/assets/phone/hy-sled.webp" w={640} h={960} /> },
  'functional-training': { word: 'crossfit', tone: 'fire', kind: 'photo', fill: 70, className: 'head-lift', art: <Barbell />, extra: <Picture src="/assets/site/crossfit.webp" w={640} h={959} pos="50% 26%" /> },
  'kids-martial-arts': { word: 'martial', tone: 'sand', kind: 'plain', fill: 60, className: 'head-belt', art: <Belt /> },
};

export default async function ProgramPage({ params }: Props) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const program = detailPrograms.find((p) => p.slug === slug);
  const look = program && LOOK[program.id];
  if (!program || !look) notFound();
  const c = await getTranslations({ locale, namespace: 'common' });
  const t = await getTranslations({ locale, namespace: 'programs' });
  const r = await getTranslations({ locale, namespace: 'r.program' });
  const h = await getTranslations({ locale, namespace: 'r.hero' });
  const { word, ...head } = look;
  const core = program.id === 'calisthenics';
  const child = program.audiences.includes('guardian');
  return (
    <>
      <PageHead word={WORDS[word][locale]} eyebrow={core ? t('flagship') : child ? undefined : r('inside')} sub={program.summary[locale]} {...head}>
        {/* a sport on the timetable is worth a visit; one still being planned only takes interest */}
        <Link href={registerHref({ program: program.id, intent: child ? program.ctaIntent : 'trial-request', src: 'program' })} className={`btn ${head.tone === 'ink' ? 'btn-fire' : 'btn-ink'}`} data-testid="program-cta">
          {child ? c('registerInterest') : h('visit')}
        </Link>
        <a href="#plans" className="go">
          {t('membershipTitle')}
        </a>
      </PageHead>
      <Themes program={program} locale={locale} tone={head.tone === 'ink' ? 'fire' : 'ink'} />
      {core && <Directions program={program} locale={locale} />}
      {core && <Watch locale={locale} group="sessions" />}
      <ProgramPlans program={program} locale={locale} source="program" group={child ? 'kids' : 'adult'} />
      <Answers program={program} locale={locale} location="program" />
      <NextStep locale={locale} source="program" program={program.id} join="#plans" />
    </>
  );
}
