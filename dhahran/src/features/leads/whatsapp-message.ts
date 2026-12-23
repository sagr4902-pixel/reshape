import { untie } from '@/lib/arabic';

/** The ready-written WhatsApp message: one greeting line, then what the visitor picked. */
export function whatsappMessage(greeting: string, picks: [label: string, value: string][]): string {
  return [greeting, ...picks.map(([l, v]) => `${l}: ${v}`)].join('\n');
}
export const whatsappHref = (url: string, message: string) => `${url}?text=${encodeURIComponent(untie(message))}`;
