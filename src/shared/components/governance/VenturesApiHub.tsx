import React from 'react';
import { Sparkles, Activity, Key, Globe, ShieldCheck, CheckCircle2, RefreshCw } from 'lucide-react';
import { BARNES_VENTURES_SYNC_VERSION, BARNES_VENTURES_URLS } from '../../config/barnesVenturesSync';

interface VenturesApiHubProps {
  memberGateVerified: boolean;
  onOpenGate: () => void;
}

export const VenturesApiHub: React.FC<VenturesApiHubProps> = ({ memberGateVerified, onOpenGate }) => {
  const [gateStatus, setGateStatus] = React.useState<{ configured: boolean; origin: string } | null>(null);
  const [manifestResult, setManifestResult] = React.useState<any>(null);
  const [syncingManifest, setSyncingManifest] = React.useState(false);
  const [syncMessage, setSyncMessage] = React.useState<string | null>(null);

  React.useEffect(() => {
    fetch('/api/ventures/gate-status')
      .then(res => res.json())
      .then(data => setGateStatus(data))
      .catch(() => setGateStatus({ configured: false, origin: BARNES_VENTURES_URLS.hub }));
  }, []);

  const handleFetchManifest = async () => {
    if (!memberGateVerified) {
      onOpenGate();
      return;
    }
    setSyncingManifest(true);
    setSyncMessage(null);
    try {
      const res = await fetch('/api/ventures/sync-manifest');
      const data = await res.json();
      if (res.ok) {
        setManifestResult(data);
        setSyncMessage('GoldenSource manifest sync successful.');
      } else {
        setSyncMessage(data.error || 'Manifest sync returned an error.');
      }
    } catch {
      setSyncMessage('Network error connecting to GoldenSource sync-manifest endpoint.');
    } finally {
      setSyncingManifest(false);
    }
  };

  return (
    <div className="space-y-6 font-sans">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-4">
        <div>
          <div className="text-xs font-mono text-[#38BDF8]">GoldenSource &amp; Bridge API Integration</div>
          <h3 className="text-lg font-semibold text-white">Ecosystem Sync &amp; Verification</h3>
          <p className="text-xs text-[#CBD5E1] mt-0.5">
            Real-time proxy diagnostics connecting ODEN Nexus with BarnesVentures GoldenSource ({BARNES_VENTURES_SYNC_VERSION}).
          </p>
        </div>
        <button
          type="button"
          onClick={handleFetchManifest}
          disabled={syncingManifest}
          className="min-h-[44px] px-4 py-2.5 rounded-lg bg-[#38BDF8] text-[#060E1E] text-xs font-semibold inline-flex items-center gap-2 hover:bg-[#7DD3FC] disabled:opacity-50 transition-colors cursor-pointer shrink-0"
        >
          <RefreshCw size={14} className={syncingManifest ? 'animate-spin' : ''} />
          <span>{syncingManifest ? 'Syncing Manifest...' : 'Sync Live Manifest'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* GoldenSource Gateway Card */}
        <div className="bg-[#0B1528] border border-white/10 rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono uppercase text-[#38BDF8]">GoldenSource Gateway</span>
            <span
              className={`px-2.5 py-0.5 rounded text-[10px] font-mono font-bold uppercase ${
                gateStatus?.configured
                  ? 'bg-[#10B981]/20 text-[#10B981] border border-[#10B981]/40'
                  : 'bg-amber-950/50 text-amber-300 border border-amber-500/30'
              }`}
            >
              {gateStatus?.configured ? 'Key Configured' : 'Key Unconfigured'}
            </span>
          </div>

          <div className="space-y-2 text-xs text-[#CBD5E1]">
            <div className="flex justify-between items-center">
              <span className="text-slate-400">Upstream Origin:</span>
              <span className="font-mono text-white truncate max-w-[220px]">
                {gateStatus?.origin || BARNES_VENTURES_URLS.hub}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-400">16+ Member Gate:</span>
              <span className="font-mono text-emerald-400">Active Proxy (/api/ventures/confirm-member)</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-400">Secret Storage:</span>
              <span className="font-mono text-amber-300">Server-Side process.env</span>
            </div>
          </div>
        </div>

        {/* RapportVerse Bridge API Card */}
        <div className="bg-[#0B1528] border border-white/10 rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono uppercase text-[#10B981]">RapportVerse Bridge API</span>
            <span className="px-2.5 py-0.5 rounded text-[10px] font-mono font-bold uppercase bg-[#10B981]/20 text-[#10B981] border border-[#10B981]/40">
              Ready / Simulated
            </span>
          </div>

          <div className="space-y-2 text-xs text-[#CBD5E1]">
            <div className="flex justify-between items-center">
              <span className="text-slate-400">Bridge Target:</span>
              <span className="font-mono text-white truncate max-w-[220px]">https://rapprt.space</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-400">Handoff Endpoint:</span>
              <span className="font-mono text-white">/api/ventures/rapportverse-sync</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-400">Trust Calculations:</span>
              <span className="font-mono text-emerald-400">Maister Equation (Persistent)</span>
            </div>
          </div>
        </div>
      </div>

      {syncMessage && (
        <div className="p-4 rounded-xl bg-surface border border-border text-xs text-text font-mono flex items-center gap-3">
          <Globe size={16} className="text-accent shrink-0" />
          <span>{syncMessage}</span>
        </div>
      )}

      {manifestResult && (
        <div className="space-y-2">
          <div className="text-xs font-mono uppercase text-muted">Manifest Sync Payload Response</div>
          <pre className="p-4 rounded-xl bg-black/80 border border-border text-[11px] font-mono text-emerald-400 overflow-x-auto max-h-[240px]">
            {JSON.stringify(manifestResult, null, 2)}
          </pre>
        </div>
      )}
    </div>
  );
};

export default VenturesApiHub;
