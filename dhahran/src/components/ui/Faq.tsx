import type { Locale } from '@/i18n/routing';
import type { Program } from '@/lib/catalog/types';

/** Questions as native disclosure rows; readable and searchable without scripts. */
export function FaqList({ faqs, locale }: { faqs: Program['faqs']; locale: Locale }) {
  return (
    <div className="faq">
      {faqs.map((f) => (
        <details key={f.q.en}>
          <summary>
            <span>{f.q[locale]}</span>
            <span className="goal-x" aria-hidden="true" />
          </summary>
          <p className="soft">{f.a[locale]}</p>
        </details>
      ))}
    </div>
  );
}
