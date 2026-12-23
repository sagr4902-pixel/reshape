import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import { offer, perMonthMinor, publicMemberships, registerHref, site, type OfferState, type PublicMembership } from '@/content';
import { formatPrice } from '@/lib/catalog/resolve';
import { Out } from '@/components/ui/Out';
import { CheckIcon } from '@/components/ui/icons';
import { Stretch } from '@/components/type/Lockup';
import { whatsappHref } from '@/features/leads/whatsapp-message';

type Group = 'adult' | 'kids';

/** Crossing out a price to save one or two percent looks cheaper than the price itself: only real reductions are drawn. */
const worthSaying = (now: number, before?: number) => !!before && (before - now) / before >= 0.05;

/**
 * One package. Whether it can be bought, and whether its price may be shown, was
 * decided by resolveMembershipAction(); this only draws the answer.
 */
async function Plan({ m, locale, source, programId, best, single, short }: { m: PublicMembership; locale: Locale; source: string; programId?: string; best: boolean; /** What one month alone costs, where it is sold. */ single: number | null; /** The shortest package beside it, to say what the longest one saves. */ short?: PublicMembership }) {
  const t = await getTranslations({ locale, namespace: 'memberships' });
  const r = await getTranslations({ locale, namespace: 'r.plans' });
  const c = await getTranslations({ locale, namespace: 'common' });
  const a = m.action;
  const exact = a.kind === 'purchase' && a.price.kind === 'exact' ? a.price : null;
  const month = m.months && m.months > 1 ? perMonthMinor(m) : null;
  const per = month !== null && (single === null || month < single) ? month : null;
  const was = exact && worthSaying(exact.amountMinor, exact.previousAmountMinor) ? formatPrice(exact.previousAmountMinor!, locale) : null;
  const months = m.months as 1 | 3 | 6 | 12 | undefined;
  const least = best && short ? perMonthMinor(short) : null;
  const saves = least !== null && month !== null && worthSaying(month, least) ? least - month : null;
  return (
    <li className="plan" data-testid={`membership-${m.id}`} data-action={a.kind} data-months={months}>
      {months && (
        <span className="plate" aria-hidden="true">
          <b className="num">{r(`n${months}`)}</b>
          <span>{r(months === 1 ? 'unit1' : months === 12 ? 'unit12' : 'unit')}</span>
        </span>
      )}
      <div className="plan-b">
        <p className="plan-t">
          <span className="sr-only">{m.title}</span>
          <span aria-hidden="true">{months ? r(`m${months}`) : m.title}</span>
          {best && <span className="plan-best">{r('best')}</span>}
        </p>
        {exact ? (
          <p className="plan-p" data-testid="membership-price">
            <span className="num">{formatPrice(exact.amountMinor, locale)}</span>
            {was && (
              <s className="ltr" aria-label={`${t('price.was')} ${was}`}>
                {was}
              </s>
            )}
          </p>
        ) : (
          <p className="soft">{a.kind === 'purchase' ? t('price.seeStore') : a.kind === 'unavailable' ? t('action.unavailable') : t('price.pending')}</p>
        )}
        {per !== null && (
          <p className="plan-m" data-testid="membership-per-month">
            {r('perMonth', { price: formatPrice(per, locale) })}
          </p>
        )}
        {saves !== null && (
          <p className="plan-save" data-testid="membership-saves">
            {r('saves', { price: formatPrice(saves, locale), plan: r(`than${short!.months as 1 | 3}`) })}
          </p>
        )}
      </div>
      {a.kind === 'purchase' ? (
        <Out href={a.url} event="membership_outbound_click" location={source} programId={programId} className={`btn ${best ? 'btn-fire' : 'btn-line'} plan-go`}>
          <Stretch>{r('buy')}</Stretch>
          <span className="sr-only">
            : {m.title} ({c('opensNewTab')})
          </span>
        </Out>
      ) : (
        <Link href={registerHref({ program: programId, intent: 'membership-consultation', src: source })} className="btn btn-line plan-go">
          {t('action.interest')}
          <span className="sr-only">: {m.title}</span>
        </Link>
      )}
    </li>
  );
}

/** Packages as weight plates hanging from the bar: the longer the stay, the bigger the plate. The switch needs no script. */
export async function PlanSet({ locale, source, groups = ['adult', 'kids'], programId, id = 'p' }: { locale: Locale; source: string; groups?: Group[]; programId?: string; id?: string }) {
  const r = await getTranslations({ locale, namespace: 'r.plans' });
  const all = publicMemberships(locale);
  const sets = groups.map((g) => {
    const list = all.filter((m) => m.group === g && (!programId || m.programIds.includes(programId)));
    const pers = list.map(perMonthMinor).filter((x): x is number => x !== null);
    const one = list.find((m) => m.months === 1);
    return { g, list, low: pers.length > 1 ? Math.min(...pers) : null, single: one ? perMonthMinor(one) : null };
  });
  return (
    <div className="plans" data-testid="plans">
      {sets.length > 1 && (
        <fieldset className="switch">
          <legend className="sr-only">{r('adult')} / {r('kids')}</legend>
          {sets.map(({ g }, i) => (
            <label key={g}>
              <input type="radio" name={`${id}-group`} value={g} defaultChecked={i === 0} data-testid={`plans-${g}`} />
              <span>{r(g)}</span>
            </label>
          ))}
        </fieldset>
      )}
      {/* the one thing to know before paying stands above the first price; the question it raises is answered under the last */}
      <p className="plan-ask" data-testid="plan-status">
        {r('start')}
      </p>
      {sets.map(({ g, list, low, single }) => (
        <div key={g} className="plan-set" data-set={g}>
          {g === 'adult' ? (
            <div className="incl" data-testid="plan-includes">
              <p>{r('incl')}</p>
              <ul>
                {(['incl1', 'incl2', 'incl3'] as const).map((k) => (
                  <li key={k}>
                    <CheckIcon />
                    {r(k)}
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <p className="plan-note">{r('subKids')}</p>
          )}
          <ul className="plates" data-in="">
            {list.map((m) => (
              <Plan key={m.id} m={m} locale={locale} source={source} programId={programId} best={low !== null && perMonthMinor(m) === low} single={single} short={list.find((x) => x.months && x.months <= 3)} />
            ))}
          </ul>
        </div>
      ))}
      <p className="plan-foot">
        {r('startQ')}{' '}
        <Out href={whatsappHref(site.channels.whatsapp.url, r('startMsg'))} event="contact_click" location={source} className="go" testId="plan-start">
          {r('ask')}
        </Out>
        <span className="soft">{r('store')}</span>
      </p>
    </div>
  );
}

/** Services beside a membership: a pause, travel days, a personal session. */
export async function Extras({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: 'memberships' });
  const r = await getTranslations({ locale, namespace: 'r.plans' });
  const c = await getTranslations({ locale, namespace: 'common' });
  return (
    <ul className="extras">
      {publicMemberships(locale)
        .filter((m) => m.group === 'extra')
        .map((m) => {
          const a = m.action;
          const exact = a.kind === 'purchase' && a.price.kind === 'exact' ? a.price : null;
          const was = exact?.previousAmountMinor ? formatPrice(exact.previousAmountMinor, locale) : null;
          return (
            <li key={m.id} data-testid={`membership-${m.id}`} data-action={a.kind}>
              <span className="extras-t">{m.title}</span>
              {exact ? (
                <span className="extras-p" data-testid="membership-price">
                  <span className="num">{formatPrice(exact.amountMinor, locale)}</span>
                  {was && (
                    <s className="ltr soft" aria-label={`${t('price.was')} ${was}`}>
                      {was}
                    </s>
                  )}
                </span>
              ) : (
                <span className="soft">{a.kind === 'purchase' ? t('price.seeStore') : t('price.pending')}</span>
              )}
              {a.kind === 'purchase' ? (
                <Out href={a.url} event="membership_outbound_click" location="memberships" className="go">
                  {r('get')}
                  <span className="sr-only">
                    : {m.title} ({c('opensNewTab')})
                  </span>
                </Out>
              ) : (
                <Link href={registerHref({ intent: 'membership-consultation', src: 'memberships' })} className="go">
                  {t('action.interest')}
                  <span className="sr-only">: {m.title}</span>
                </Link>
              )}
            </li>
          );
        })}
    </ul>
  );
}

/**
 * The running offer: its name, the time left, what its store page charges now and
 * the way in. Hidden by the visitor's own clock once it ends. Only prices that the
 * store itself shows as reduced are quoted, and nothing is said about them ending.
 */
export async function OfferSlab({ locale, state }: { locale: Locale; state: OfferState }) {
  if (state.kind !== 'live') return null;
  const t = await getTranslations({ locale, namespace: 'r.offer' });
  const h = await getTranslations({ locale, namespace: 'home' });
  const r = await getTranslations({ locale, namespace: 'r.plans' });
  const items = publicMemberships(locale)
    .filter((m) => m.group === 'adult' && m.months)
    .sort((a, b) => b.months! - a.months!)
    .flatMap((m) => {
      const p = m.action.kind === 'purchase' && m.action.price.kind === 'exact' ? m.action.price : null;
      return p?.previousAmountMinor ? [t('item', { plan: r(`m${m.months as 6 | 12}`), price: formatPrice(p.amountMinor, locale), was: formatPrice(p.previousAmountMinor, locale) })] : [];
    });
  return (
    <div className="slab on-ink" id="offer" data-while="live" data-testid="offer">
      <div>
        <h3 className="h2">{offer.title[locale]}</h3>
        <p className="soft">{offer.summary[locale]}</p>
        {items.length > 0 && <p className="slab-now">{t('now', { items: new Intl.ListFormat(locale).format(items) })}</p>}
      </div>
      <div>
        <p className="slab-left">{t('left')}</p>
        <div className="clock" role="timer" aria-live="off" data-clock={state.endsAt} data-testid="offer-countdown">
          {(['d', 'h', 'm', 's'] as const).map((u) => (
            <span key={u} className="clock-c">
              <b className="num" data-u={u}>
                --
              </b>
              <span>{t(u)}</span>
            </span>
          ))}
        </div>
        <Out href={state.payUrl} event="membership_outbound_click" location="offer" className="btn btn-fire" testId="offer-cta">
          <Stretch>{r('buy')}</Stretch>
        </Out>
        <p className="soft slab-note">{h('offer.choosePackage')}</p>
      </div>
    </div>
  );
}
