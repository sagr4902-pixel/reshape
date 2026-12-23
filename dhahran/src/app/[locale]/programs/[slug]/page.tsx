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
import { HeadActs } from '@/features/reps/JoinButton';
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
const LOOK: Record<string, { word: keyof typeof WORDS; end: keyof typeof WORDS; pic?: ComponentProps<typeof Themes>['pic'] } & Pick<ComponentProps<typeof PageHead>, 'tone' | 'kind' | 'fill' | 'className' | 'art' | 'extra'>> = {
  calisthenics: {
    word: 'calisthenics',
    end: 'bar',
    tone: 'fire',
    kind: 'over',
    className: 'head-palm',
    fill: 70,
    // drawn from the club's own championship clip, reduced to three flat inks
    art: (
      <span className="art art-palm stand">
        <img src="/assets/site/onearm.svg" alt="" width={597} height={1339} fetchPriority="high" />
      </span>
    ),
  },
  'hybrid-endurance': { word: 'hyrox', end: 'race', tone: 'ink', kind: 'photo', fill: 66, className: 'head-run', art: <Lanes />, extra: <Picture src="/assets/phone/hy-sled.webp" w={640} h={960} />, pic: { src: '/assets/site/ropes.webp', w: 640, h: 807 } },
  'functional-training': { word: 'crossfit', end: 'ceiling', tone: 'fire', kind: 'photo', fill: 70, className: 'head-lift', art: <Barbell />, extra: <Picture src="/assets/site/crossfit.webp" w={640} h={959} pos="50% 26%" />, pic: { src: '/assets/site/ropes-print.webp', w: 760, h: 940 } },
  'kids-martial-arts': { word: 'martial', end: 'childTurn', tone: 'sand', kind: 'plain', fill: 60, className: 'head-belt', art: <Belt /> },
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
  const k = await getTranslations({ locale, namespace: 'r' });
  const { word, end, pic, ...head } = look;
  const core = program.id === 'calisthenics';
  const child = program.audiences.includes('guardian');
  const interest = registerHref({ program: program.id, intent: program.ctaIntent, src: 'program' });
  return (
    <>
      <PageHead word={WORDS[word][locale]} eyebrow={core ? t('flagship') : child ? undefined : r('inside')} sub={program.summary[locale]} {...head}>
        {/* a sport on the timetable is worth joining or visiting; one still being planned only takes interest */}
        {child ? (
          <Link href={interest} className="btn btn-line" data-testid="program-cta">
            {c('registerInterest')}
          </Link>
        ) : (
          <HeadActs locale={locale} to="#plans" price="gym" quiet={{ program: program.id, src: 'program', testId: 'program-cta' }} />
        )}
      </PageHead>
      <Themes program={program} locale={locale} tone={head.tone === 'ink' ? 'fire' : 'ink'} pic={pic} />
      {core && <Directions program={program} locale={locale} />}
      {core && <Watch locale={locale} group="sessions" />}
      <ProgramPlans program={program} locale={locale} source="program" group={child ? 'kids' : 'adult'} />
      <Answers program={program} locale={locale} location="program" />
      <NextStep locale={locale} source="program" program={program.id} word={end} join="#plans" sub={child ? k('next.subKids') : undefined} second={child ? { href: interest, label: c('registerInterest') } : undefined} />
    </>
  );
}
