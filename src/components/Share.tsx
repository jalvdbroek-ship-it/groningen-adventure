import { useState } from 'react';
import { Check, Copy, Share2 } from 'lucide-react';
import { copyLink, whatsappUrl } from '../lib/share';

/** Opent WhatsApp met een kant-en-klaar bericht en de echte link naar het spel. */
export function ShareButton({ compact = false }: { compact?: boolean }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="flex w-full flex-col gap-2">
      <a href={whatsappUrl()} target="_blank" rel="noopener noreferrer" className={`btn btn-jade w-full ${compact ? '' : 'btn-big'} no-underline`} data-testid="share-whatsapp">
        <Share2 size={24} strokeWidth={3} aria-hidden="true" /> DEEL DIT SPEL
      </a>
      <button
        type="button"
        className="btn btn-ghost !min-h-11 !text-base"
        onClick={async () => {
          setCopied(await copyLink());
          window.setTimeout(() => setCopied(false), 2200);
        }}
      >
        {copied ? <Check size={18} strokeWidth={3} aria-hidden="true" /> : <Copy size={18} strokeWidth={3} aria-hidden="true" />}
        {copied ? 'Link gekopieerd!' : 'Kopieer de link'}
      </button>
    </div>
  );
}
