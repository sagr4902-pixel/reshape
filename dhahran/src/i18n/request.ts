import { getRequestConfig } from 'next-intl/server';
import { hasLocale } from 'next-intl';
import { tieMessages } from '@/lib/arabic';
import { routing } from './routing';

const load = async (locale: string) => {
  const messages = (await import(`../../messages/${locale}.json`)).default;
  return locale === 'ar' ? tieMessages(messages) : messages;
};
const loaded: Record<string, ReturnType<typeof load>> = {};

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  const locale = hasLocale(routing.locales, requested) ? requested : routing.defaultLocale;
  return {
    locale,
    messages: await (loaded[locale] ??= load(locale)),
    timeZone: 'Asia/Riyadh',
  };
});
