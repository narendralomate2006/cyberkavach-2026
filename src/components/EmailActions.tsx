import React, { useState } from 'react';
import { Check, Copy, ExternalLink, Mail } from 'lucide-react';
import { CONTACT_EMAIL, GMAIL_COMPOSE_URL } from '../data/channels';

interface EmailActionsProps {
  compact?: boolean;
  className?: string;
}

export const EmailActions: React.FC<EmailActionsProps> = ({ compact = false, className = '' }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // Fallback copy via temporary input
      const el = document.createElement('input');
      el.value = CONTACT_EMAIL;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    }
  };

  return (
    <div className={`flex flex-wrap items-center gap-2 ${className}`}>
      <a
        href={`mailto:${CONTACT_EMAIL}`}
        aria-label={`Email ${CONTACT_EMAIL}`}
        className={`chamfer-btn inline-flex items-center gap-2 border border-[#00F0FF]/55 bg-[#050608] hover:bg-[#00F0FF]/15 text-white transition-colors ${
          compact ? 'px-3 py-2 text-xs min-h-[38px]' : 'px-3.5 py-2.5 text-sm min-h-[44px]'
        }`}
      >
        <Mail className="w-4 h-4 text-[#00F0FF] shrink-0" aria-hidden="true" />
        <span className="font-mono-hud text-xs">{CONTACT_EMAIL}</span>
      </a>

      <button
        type="button"
        onClick={handleCopy}
        aria-label={`Copy email address ${CONTACT_EMAIL}`}
        className={`inline-flex items-center gap-1.5 border border-white/25 bg-[#0B0F14] hover:border-[#FCEE0A] text-[#EEF2F6] font-mono-hud text-xs uppercase cursor-pointer transition-colors ${
          compact ? 'px-2.5 py-2 min-h-[38px]' : 'px-3 py-2.5 min-h-[44px]'
        }`}
      >
        {copied ? (
          <Check className="w-3.5 h-3.5 text-[#0CFF0E]" aria-hidden="true" />
        ) : (
          <Copy className="w-3.5 h-3.5 text-[#FCEE0A]" aria-hidden="true" />
        )}
        <span>{copied ? 'Copied' : 'Copy'}</span>
      </button>

      <a
        href={GMAIL_COMPOSE_URL}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Compose email to ${CONTACT_EMAIL} in Gmail`}
        className={`inline-flex items-center gap-1.5 border border-[#FF2E88]/55 bg-[#0B0F14] hover:bg-[#FF2E88]/15 text-[#EEF2F6] font-mono-hud text-xs uppercase transition-colors ${
          compact ? 'px-2.5 py-2 min-h-[38px]' : 'px-3 py-2.5 min-h-[44px]'
        }`}
      >
        <span>Gmail</span>
        <ExternalLink className="w-3 h-3 text-[#FF2E88]" aria-hidden="true" />
      </a>
    </div>
  );
};
