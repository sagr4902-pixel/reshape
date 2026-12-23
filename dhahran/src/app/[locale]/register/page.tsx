import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import type { Locale } from '@/i18n/routing';
import { pageMetadata } from '@/lib/seo';
import { env } from '@/lib/env';
import { programById, programIds, programs, site, zoneIds } from '@/content';
import { INTENTS, SOURCES, type Intent } from '@/lib/catalog/types';
import { HELP_ME_CHOOSE } from '@/features/leads/constants';
import { LeadForm, type LeadFormLabels } from '@/features/leads/LeadForm';
import { WhatsAppRequest } from '@/features/leads/WhatsAppRequest';
import { ExternalLink } from '@/components/ui/ExternalLink';
import { Caret } from '@/components/type/strokes';
import { WORDS } from '@/features/reps/words';
import { PageHead } from '@/features/reps/PageHead';

type SP = Record<string, string | string[] | undefined>;
type Props = { params: Promise<{ locale: Locale }>; searchParams: Promise<SP> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'register' });
  const m = await getTranslations({ locale, namespace: 'meta' });
  // Context query strings never create new indexable documents.
  return pageMetadata({ locale, path: '/register', title: t('metaTitle'), description: env().leadsEnabled ? t('metaDescription') : t('wa.metaDescription'), siteName: m('siteName'), noindex: true });
}

/** Most useful first: people who open this page mostly want prices and the opening. */
const WHATSAPP_INTENTS = ['membership-consultation', 'program-inquiry', 'trial-request', 'preopening-updates'] as const satisfies readonly Intent[];

const one = (v: string | string[] | undefined) => (typeof v === 'string' ? v : undefined);

export default async function RegisterPage({ params, searchParams }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const sp = await searchParams;
  const e = env();
  const t = await getTranslations({ locale, namespace: 'register' });
  const c = await getTranslations({ locale, namespace: 'contact' });
  const r = await getTranslations({ locale, namespace: 'r.register' });

  // Context arrives as IDs only and is checked against allow-lists; unknown values are ignored.
  const qp = one(sp.program);
  const programId = qp && programIds.includes(qp) ? qp : HELP_ME_CHOOSE;
  const program = programById(programId);
  const qi = one(sp.intent);
  const intent: Intent = qi && (INTENTS as readonly string[]).includes(qi) ? (qi as Intent) : (program?.ctaIntent ?? (e.launchStage === 'preopening' ? 'preopening-updates' : 'general-interest'));
  const qz = one(sp.zone);
  const zoneId = qz && zoneIds.includes(qz) ? qz : undefined;
  const qs = one(sp.src);
  const source = qs && (SOURCES as readonly string[]).includes(qs) ? qs : undefined;

  const labels: LeadFormLabels = {
    requiredNote: t('requiredNote'),
    required: t('required'),
    optional: t('optional'),
    name: t('name.label'),
    nameGuardian: t('name.labelGuardian'),
    nameHint: t('name.hint'),
    phone: t('phone.label'),
    phoneHint: t('phone.hint'),
    program: t('program.label'),
    programHelp: t('program.help'),
    intent: t('intent.label'),
    intents: Object.fromEntries(INTENTS.map((i) => [i, t(`intent.${i}`)])),
    trialNote: t('trialNote'),
    comment: t('comment.label'),
    commentHint: t('comment.hint'),
    privacy: t('privacy.label'),
    privacyLink: t('privacy.link'),
    marketing: t('marketing.label'),
    honeypot: t('honeypot'),
    submit: t('submit'),
    submitting: t('submitting'),
    errors: {
      summary: t('errors.summary'),
      name: t('errors.name'),
      phone: t('errors.phone'),
      program: t('errors.program'),
      intent: t('errors.intent'),
      comment: t('errors.comment'),
      privacy: t('errors.privacy'),
      network: t('errors.network'),
      unavailable: t('errors.unavailable'),
      rate: t('errors.rate'),
      conflict: t('errors.conflict'),
      generic: t('errors.generic'),
    },
    successTitle: t('success.title'),
    successBody: t('success.body'),
    again: t('success.again'),
    explore: t('success.explore'),
  };

  const whatsapp = (
    <ExternalLink href={site.channels.whatsapp.url} event="contact_click" location="register" className="btn btn-line">
      {c('whatsapp')} <bdi className="ltr">{site.channels.whatsapp.e164}</bdi>
    </ExternalLink>
  );
  // “Request a first visit” links lead here with their own title.
  const visit = intent === 'trial-request';

  return (
    <div className="on-sand reg">
      <PageHead word={WORDS[visit ? 'visit' : 'register'][locale]} tone="sand" fill={80} cap="7.5rem" className="head-form" sub={visit ? r('visitNote') : e.leadsEnabled ? t('intro') : t('wa.intro')} art={<Caret />}>
        {program && (
          <p className="reg-context" data-testid="register-context">
            <span className="font-semibold">{t('contextProgram', { program: program.title[locale] })}</span>
            <span className="soft block text-[0.94rem]">{t('contextChange')}</span>
          </p>
        )}
      </PageHead>
      <div className="wrap reg-form">
        {e.leadsEnabled ? (
          <div className="card">
            {!e.privacyNoticeFinal && (
              <p className="mb-6 border-2 border-steel bg-white px-3 py-2 text-[0.94rem]" data-testid="draft-notice">
                {t('draftNotice')}
              </p>
            )}
            <LeadForm
              locale={locale}
              labels={labels}
              programs={programs.map((p) => ({ id: p.id, title: p.title[locale], guardian: p.audiences.includes('guardian') && !p.audiences.includes('adult') && p.id !== 'football-performance' }))}
              intents={INTENTS}
              initial={{ programId, intent, zoneId, source }}
              noticeVersion={e.privacyNoticeVersion}
            />
            <noscript>
              <p className="mt-6 border-2 border-ink p-4">{t('noscript')}</p>
              <p className="mt-3">{whatsapp}</p>
            </noscript>
          </div>
        ) : (
          // Requests cannot be stored: the visitor sends theirs on WhatsApp instead. No form, no fake success.
          <WhatsAppRequest
            labels={{
              program: t('program.label'),
              programHelp: t('program.help'),
              intent: t('intent.label'),
              intents: labels.intents,
              trialNote: t('trialNote'),
              greeting: t('wa.greeting'),
              previewTitle: t('wa.previewTitle'),
              send: t('wa.send'),
              note: t('wa.note', { phone: site.channels.whatsapp.e164 }),
            }}
            programs={programs.map((p) => ({ id: p.id, title: p.shortTitle[locale] }))}
            intents={WHATSAPP_INTENTS}
            initial={{ programId, intent: (WHATSAPP_INTENTS as readonly string[]).includes(intent) ? intent : WHATSAPP_INTENTS[0] }}
            url={site.channels.whatsapp.url}
          />
        )}
      </div>
    </div>
  );
}
