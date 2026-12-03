import React, { useState } from 'react';
import { Share2, Download, FileJson, Send } from 'lucide-react';
import { useMemberGate } from '../../shared/context/MemberGateContext';

interface TopologyExportViewProps {
  exportPayload: any;
}

export const TopologyExportView: React.FC<TopologyExportViewProps> = ({ exportPayload }) => {
  const memberGate = useMemberGate();
  const [copied, setCopied] = useState(false);
  const [syncingBridge, setSyncingBridge] = useState(false);
  const [bridgeResult, setBridgeResult] = useState<string | null>(null);

  const handleCopyPayload = () => {
    if (!memberGate.verified) {
      memberGate.openGateModal('RapportVerse community topology sync requires 16+ Member Verification.');
      return;
    }
    navigator.clipboard.writeText(JSON.stringify(exportPayload, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleDownloadPayload = () => {
    if (!memberGate.verified) {
      memberGate.openGateModal('RapportVerse community topology export requires 16+ Member Verification.');
      return;
    }
    const blob = new Blob([JSON.stringify(exportPayload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `oden-rapportverse-sync-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleSyncToBridge = async () => {
    if (!memberGate.verified) {
      memberGate.openGateModal('RapportVerse live bridge sync requires 16+ Member Verification.');
      return;
    }
    setSyncingBridge(true);
    setBridgeResult(null);
    try {
      const res = await fetch('/api/ventures/rapportverse-sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(exportPayload),
      });
      const data = await res.json();
      if (res.ok) {
        setBridgeResult(data.message || 'Topology successfully synchronized with RapportVerse bridge.');
      } else {
        setBridgeResult(data.error || 'Bridge synchronization failed.');
      }
    } catch {
      setBridgeResult('Network error connecting to RapportVerse bridge proxy.');
    } finally {
      setSyncingBridge(false);
    }
  };

  return (
    <div className="bg-panel border border-border rounded-3xl p-6 sm:p-8 space-y-6 font-sans">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-4">
        <div>
          <h2 className="text-lg font-bold text-text">RapportVerse Sovereign Sync Pipeline</h2>
          <p className="text-xs text-muted">
            Export case entity topologies directly into RapportVerse's visualizer format with verified Maister trust parameters.
          </p>
        </div>
        <div className="flex items-center gap-3 flex-wrap">
          <button
            type="button"
            onClick={handleSyncToBridge}
            disabled={syncingBridge}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-[#38BDF8] text-[#060E1E] text-xs font-bold hover:bg-[#7DD3FC] transition-all inline-flex items-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <Send size={13} />
            <span>{syncingBridge ? 'Syncing...' : 'Dispatch to Bridge API'}</span>
          </button>
          <button
            type="button"
            onClick={handleCopyPayload}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-surface border border-border text-xs font-bold hover:bg-white/5 transition-all inline-flex items-center gap-2 text-text cursor-pointer"
          >
            <Share2 size={13} className="text-accent" />
            <span>{copied ? 'Copied!' : 'Copy JSON'}</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadPayload}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-accent text-bg text-xs font-bold hover:opacity-90 transition-all inline-flex items-center gap-2 cursor-pointer"
          >
            <Download size={13} />
            <span>Download Payload</span>
          </button>
        </div>
      </div>

      {bridgeResult && (
        <div className="p-4 rounded-xl bg-surface border border-accent/30 text-xs font-mono text-accent">
          {bridgeResult}
        </div>
      )}

      <div className="space-y-2">
        <div className="text-xs font-bold uppercase text-muted tracking-wider flex items-center gap-2 font-mono">
          <FileJson size={14} className="text-accent" />
          Live Topology Synchronization Preview
        </div>
        <pre className="p-4 rounded-2xl bg-black/80 border border-border/80 text-[11px] font-mono text-emerald-400 overflow-x-auto max-h-[360px] leading-relaxed">
          {JSON.stringify(exportPayload, null, 2)}
        </pre>
      </div>
    </div>
  );
};
