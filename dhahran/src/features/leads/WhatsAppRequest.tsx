'use client';

import { useId, useState } from 'react';
import { ExternalLink } from '@/components/ui/ExternalLink';
import { HELP_ME_CHOOSE } from './constants';
import { whatsappHref, whatsappMessage } from './whatsapp-message';

export interface WhatsAppRequestLabels {
  program: string;
  programHelp: string;
  intent: string;
  intents: Record<string, string>;
  trialNote: string;
  greeting: string;
  previewTitle: string;
  send: string;
  note: string;
}

/**
 * Stands in for the form while the site cannot store requests: two taps build
 * a WhatsApp message the visitor sends themselves. Nothing is saved or sent
 * from here, and the link already works before any script runs.
 */
export function WhatsAppRequest({
  labels,
  programs,
  intents,
  initial,
  url,
}: {
  labels: WhatsAppRequestLabels;
  programs: { id: string; title: string }[];
  intents: readonly string[];
  initial: { programId: string; intent: string };
  url: string;
}) {
  const uid = useId();
  const [programId, setProgramId] = useState(initial.programId);
  const [intent, setIntent] = useState(initial.intent);
  const options = [...programs, { id: HELP_ME_CHOOSE, title: labels.programHelp }];
  const message = whatsappMessage(labels.greeting, [
    [labels.program, options.find((p) => p.id === programId)?.title ?? labels.programHelp],
    [labels.intent, labels.intents[intent]],
  ]);

  const chips = (name: string, legend: string, items: { id: string; title: string }[], value: string, set: (v: string) => void) => (
    <fieldset className="mt-7 first:mt-0">
      <legend className="font-semibold">{legend}</legend>
      <div className="mt-3 flex flex-wrap gap-2">
        {items.map((o) => (
          <label key={o.id} className="pick">
            <input type="radio" name={`${uid}-${name}`} value={o.id} checked={value === o.id} onChange={() => set(o.id)} />
            <span>{o.title}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );

  return (
    <div className="rounded-lg border border-line bg-panel p-5 sm:p-8" data-testid="wa-request">
      {chips('program', labels.program, options, programId, setProgramId)}
      {chips('intent', labels.intent, intents.map((id) => ({ id, title: labels.intents[id] })), intent, setIntent)}
      {intent === 'trial-request' && <p className="mute mt-3 text-[0.92rem]">{labels.trialNote}</p>}
      <p className="mt-7 font-semibold">{labels.previewTitle}</p>
      <p className="wa-bubble" data-testid="wa-preview" aria-live="polite">
        {message}
      </p>
      <ExternalLink href={whatsappHref(url, message)} event="contact_click" location="register" className="btn btn-primary mt-6 w-full justify-center text-[1.1rem]" testId="wa-request-send">
        {labels.send}
      </ExternalLink>
      <p className="mute mt-3 text-[0.92rem]">{labels.note}</p>
    </div>
  );
}
