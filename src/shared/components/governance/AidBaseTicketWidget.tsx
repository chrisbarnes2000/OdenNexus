import React, { useEffect, useState } from 'react';
import { ExternalLink, MessageSquarePlus } from 'lucide-react';
import { AIDBASE_CONFIG } from '../../config/barnesVenturesSync';

interface AidBaseTicketWidgetProps {
  compact?: boolean;
}

export const AidBaseTicketWidget: React.FC<AidBaseTicketWidgetProps> = ({ compact = false }) => {
  const [scriptLoaded, setScriptLoaded] = useState(false);

  useEffect(() => {
    const existing = document.querySelector<HTMLScriptElement>(
      `script[src="${AIDBASE_CONFIG.scriptUrl}"]`
    );
    if (existing) {
      setScriptLoaded(true);
      return;
    }

    const script = document.createElement('script');
    script.src = AIDBASE_CONFIG.scriptUrl;
    script.async = true;
    script.type = 'text/javascript';
    script.onload = () => setScriptLoaded(true);
    document.body.appendChild(script);
  }, []);

  return (
    <div className="bg-[#0B1528] text-[#F8FAFC] border border-[#38BDF8]/30 rounded-xl p-5 space-y-4 font-sans">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-1">
          <div className="text-xs font-mono text-[#38BDF8]">
            BarnesVentures AidBase Workspace · Form {AIDBASE_CONFIG.ticketFormID}
          </div>
          <h3 className={compact ? 'text-base font-semibold' : 'text-lg font-semibold'}>
            {AIDBASE_CONFIG.headline}
          </h3>
          <p className="text-xs text-[#CBD5E1] leading-relaxed max-w-xl">
            {AIDBASE_CONFIG.description}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          {React.createElement(
            'ab-create-ticket',
            {
              ticketFormID: AIDBASE_CONFIG.ticketFormID,
              theme: AIDBASE_CONFIG.theme,
              color: AIDBASE_CONFIG.color,
              headline: AIDBASE_CONFIG.headline,
              description: AIDBASE_CONFIG.description,
              buttonText: AIDBASE_CONFIG.buttonText,
              referenceID: AIDBASE_CONFIG.referenceID,
            },
            <button
              type="button"
              className="min-h-[44px] px-5 py-2.5 rounded-lg bg-[#38BDF8] text-[#060E1E] text-xs font-semibold inline-flex items-center gap-2 hover:bg-[#7DD3FC] transition-colors focus-visible:outline-2 focus-visible:outline-white cursor-pointer"
            >
              <MessageSquarePlus size={15} />
              <span>{AIDBASE_CONFIG.buttonText}</span>
            </button>
          )}

          <a
            href={AIDBASE_CONFIG.hostedFallbackUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[44px] px-4 py-2.5 rounded-lg border border-white/20 text-[#CBD5E1] hover:text-white hover:border-[#38BDF8] text-xs font-medium inline-flex items-center gap-1.5 transition-colors focus-visible:outline-2 focus-visible:outline-[#38BDF8]"
          >
            <span>Hosted Form</span>
            <ExternalLink size={13} />
          </a>
        </div>
      </div>

      <div className="text-[11px] text-[#CBD5E1] flex flex-wrap items-center gap-2 pt-2 border-t border-white/10">
        <span>Reference ID: {AIDBASE_CONFIG.referenceID}</span>
        <span aria-hidden="true">·</span>
        <span>
          {scriptLoaded ? 'AidBase widget ready' : 'Hosted fallback active if script blocked'}
        </span>
      </div>
    </div>
  );
};

export default AidBaseTicketWidget;
