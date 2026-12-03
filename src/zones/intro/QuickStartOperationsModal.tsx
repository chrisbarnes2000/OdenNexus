import React, { useState } from 'react';
import { Layers, X, Github, ExternalLink, CheckCircle, Bug, Copy, Check, AlertTriangle, Activity } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { ProjectData } from '../../shared/types';
import { AidBaseTicketWidget } from '../../shared/components/governance/AidBaseTicketWidget';
import { cn } from '../../shared/lib/projectUtils';

interface QuickStartOperationsModalProps {
  version: string;
  project?: ProjectData;
  setProject?: (project: ProjectData) => void;
  onClose: () => void;
}

export const QuickStartOperationsModal: React.FC<QuickStartOperationsModalProps> = ({
  version,
  project,
  setProject,
  onClose,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'changelog' | 'roadmap' | 'feedback'>('changelog');
  const [changelog, setChangelog] = useState<string>('');
  const [loading, setLoading] = useState(false);

  // Feedback form state
  const [feedbackTitle, setFeedbackTitle] = useState('');
  const [feedbackType, setFeedbackType] = useState<'bug' | 'feature' | 'methodology'>('bug');
  const [feedbackSeverity, setFeedbackSeverity] = useState<'low' | 'medium' | 'high' | 'critical'>('medium');
  const [feedbackDescription, setFeedbackDescription] = useState('');
  const [includeTrace, setIncludeTrace] = useState(true);
  const [copiedTrace, setCopiedTrace] = useState(false);

  React.useEffect(() => {
    if (!changelog) {
      setLoading(true);
      fetch('/api/docs/changelog')
        .then(res => res.json())
        .then(data => {
          setChangelog(data.content);
          setLoading(false);
        })
        .catch(() => setLoading(false));
    }
  }, [changelog]);

  const tracePayload = React.useMemo(() => {
    return {
      platform_version: `v${version}-proto`,
      nodes_registered: project?.nodes?.length || 0,
      edges_registered: project?.edges?.length || 0,
      documents_indexed: project?.documents?.length || 0,
      timestamp: new Date().toISOString(),
      recipient_email: "Chris.Barnes.2000@me.com",
    };
  }, [project, version]);

  const handleCopyTrace = () => {
    navigator.clipboard.writeText(JSON.stringify(tracePayload, null, 2));
    setCopiedTrace(true);
    setTimeout(() => setCopiedTrace(false), 2000);
  };

  const issueMarkdown = React.useMemo(() => {
    const typeLabel = feedbackType === 'bug' ? 'Bug Report' : feedbackType === 'feature' ? 'Feature Request' : 'Methodology Request';
    return `### [ODEN TICKET] ${feedbackTitle || 'Untitled Issue'}

**Type**: ${typeLabel}
**Severity**: ${feedbackSeverity.toUpperCase()}
**Timestamp**: ${new Date().toISOString()}

#### Description
${feedbackDescription || 'No description provided.'}

${includeTrace ? `#### System Trace Diagnostic
\`\`\`json
${JSON.stringify(tracePayload, null, 2)}
\`\`\`
` : ''}

---
*Logged via ODEN Operational Diagnostics Console*`;
  }, [feedbackTitle, feedbackType, feedbackSeverity, feedbackDescription, includeTrace, tracePayload]);

  const githubIssueLink = React.useMemo(() => {
    const titleParam = encodeURIComponent(`[ODEN] ${feedbackTitle || 'Issue Summary'}`);
    const bodyParam = encodeURIComponent(issueMarkdown);
    const labelParam = encodeURIComponent(feedbackType === 'bug' ? 'bug' : feedbackType === 'feature' ? 'enhancement' : 'documentation');
    return `https://github.com/ChrisBarnes2000/OdenNexus/issues/new?title=${titleParam}&body=${bodyParam}&labels=${labelParam}`;
  }, [feedbackTitle, issueMarkdown, feedbackType]);

  return (
    <div className="fixed inset-0 z-[100] bg-bg/95 backdrop-blur-xl p-6 md:p-12 lg:p-20 overflow-y-auto custom-scrollbar animate-in fade-in duration-300 font-sans">
      <div className="max-w-4xl mx-auto space-y-8 pb-20">
        <div className="flex flex-col md:flex-row md:items-center justify-between sticky top-0 bg-bg/95 py-4 z-10 border-b border-border/50 gap-4">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-accent/10 flex items-center justify-center rounded-xl text-accent">
              <Layers size={20} />
            </div>
            <div>
              <h2 className="text-xl font-serif text-text">System Operations &amp; Feedback</h2>
              <p className="text-[10px] font-bold uppercase tracking-[2px] text-muted opacity-60 font-mono">Maintenance Interface &amp; Trace Diagnostics</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <a 
              href="https://github.com/ChrisBarnes2000/OdenNexus" 
              target="_blank" 
              rel="noopener noreferrer"
              className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-surface border border-border rounded-lg text-[10px] font-bold text-muted hover:text-accent transition-colors font-mono"
            >
              <Github size={12} />
              <span>SOURCE REPO</span>
            </a>
            <button 
              type="button"
              onClick={onClose}
              className="min-h-[44px] min-w-[44px] flex items-center justify-center hover:bg-surface rounded-full transition-colors text-muted hover:text-accent cursor-pointer"
            >
              <X size={24} />
            </button>
          </div>
        </div>

        {/* Maintenance Sub-Tabs */}
        <div className="flex border-b border-border/30 gap-1 md:gap-2">
          <button
            type="button"
            onClick={() => setActiveSubTab('changelog')}
            className={cn(
              "min-h-[44px] px-4 py-2 text-[11px] font-bold uppercase tracking-wider border-b-2 transition-all cursor-pointer",
              activeSubTab === 'changelog' ? "border-accent text-accent" : "border-transparent text-muted hover:text-text"
            )}
          >
            Briefing Log
          </button>
          <button
            type="button"
            onClick={() => setActiveSubTab('roadmap')}
            className={cn(
              "min-h-[44px] px-4 py-2 text-[11px] font-bold uppercase tracking-wider border-b-2 transition-all cursor-pointer",
              activeSubTab === 'roadmap' ? "border-accent text-accent" : "border-transparent text-muted hover:text-text"
            )}
          >
            Milestone Roadmap
          </button>
          <button
            type="button"
            onClick={() => setActiveSubTab('feedback')}
            className={cn(
              "min-h-[44px] px-4 py-2 text-[11px] font-bold uppercase tracking-wider border-b-2 transition-all cursor-pointer",
              activeSubTab === 'feedback' ? "border-accent text-accent" : "border-transparent text-muted hover:text-text"
            )}
          >
            QA Trace &amp; AidBase
          </button>
        </div>

        {/* Sub-Tab contents */}
        <div className="pt-4">
          {activeSubTab === 'changelog' && (
            <div className="space-y-6">
              <div className="flex items-center gap-4">
                <span className="px-2 py-0.5 bg-accent/20 border border-accent/40 rounded text-[10px] font-bold text-accent font-mono">v{version}</span>
                <span className="text-[12px] font-bold text-muted uppercase tracking-widest italic">Current Active Deployment</span>
              </div>
              <div className="markdown-body max-w-none pt-2">
                {loading ? (
                  <div className="flex items-center gap-2 py-10 opacity-50 font-mono text-xs">
                    <span>Retrieving latest briefings...</span>
                  </div>
                ) : changelog ? (
                  <ReactMarkdown>{changelog}</ReactMarkdown>
                ) : (
                  <div className="p-10 border border-dashed border-border rounded-2xl text-center font-mono text-xs">
                    No archival record available.
                  </div>
                )}
              </div>
            </div>
          )}

          {activeSubTab === 'roadmap' && (
            <div className="space-y-8 animate-in fade-in duration-300">
              <div className="p-6 bg-panel/30 border border-border rounded-3xl flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                  <h4 className="text-[14px] font-bold uppercase tracking-wider text-text mb-1 font-mono">Interactive Development Board</h4>
                  <p className="text-[11px] text-muted max-w-xl">Review Oden Nexus's primary engineering vector, derived directly from master architecture specifications.</p>
                </div>
                <div className="px-4 py-2 bg-[#7a9e7e]/10 border border-[#7a9e7e]/30 rounded-full flex items-center gap-2 text-[#7a9e7e] font-mono text-[11px] font-bold shrink-0">
                  <CheckCircle size={14} />
                  <span>System Health: 95/100</span>
                </div>
              </div>

              {/* Roadmap Priorities audit info */}
              <div className="p-6 bg-surface/50 border border-border rounded-2xl space-y-4">
                <h5 className="text-[11px] font-bold text-text uppercase tracking-widest flex items-center gap-2 font-mono">
                  <Activity size={12} className="text-[#a04040]" /> Core Roadmap Priorities
                </h5>
                <ul className="space-y-2 text-[11px] text-muted font-medium">
                  <li><strong className="text-text">Priority 1 (Scale Optimization):</strong> Graph Engine caching upgrades to sustain massive multi-agency datasets natively with zero FPS loss.</li>
                  <li><strong className="text-text">Priority 2 (Interactive Briefings):</strong> Direct generative mapping of timeline and contradiction results, empowering immediate case presentation.</li>
                  <li><strong className="text-text">Priority 3 (Narrative Causality):</strong> Relational linkage testing across geospatial metrics to isolate emerging gatekeeper clusters.</li>
                </ul>
              </div>
            </div>
          )}

          {activeSubTab === 'feedback' && (
            <div className="space-y-8 animate-in fade-in duration-300">
              <AidBaseTicketWidget compact />

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Left side Form */}
                <div className="lg:col-span-7 space-y-6">
                  <div>
                    <h4 className="text-[14px] font-bold uppercase tracking-wider text-text mb-1 flex items-center gap-2 font-mono">
                      <Bug size={16} className="text-accent" /> QA Diagnostics Feedback Console
                    </h4>
                    <p className="text-[11px] text-muted leading-relaxed">Draft development requests or report structural errors. This engine compiles real-time session metadata dynamically.</p>
                  </div>

                  <div className="space-y-4 bg-panel/30 p-6 border border-border rounded-3xl font-mono">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-[9px] font-bold uppercase tracking-wider text-muted">Feedback Vector</label>
                        <select
                          value={feedbackType}
                          onChange={e => setFeedbackType(e.target.value as any)}
                          className="w-full min-h-[44px] bg-bg border border-border px-3 py-2 rounded-xl text-[11px] font-bold uppercase focus:outline-none focus:border-accent text-text"
                        >
                          <option value="bug">Bug Report [Error]</option>
                          <option value="feature">Enhancement Request</option>
                          <option value="methodology">Methodology Rule</option>
                        </select>
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-[9px] font-bold uppercase tracking-wider text-muted">Priority Tier</label>
                        <select
                          value={feedbackSeverity}
                          onChange={e => setFeedbackSeverity(e.target.value as any)}
                          className="w-full min-h-[44px] bg-bg border border-border px-3 py-2 rounded-xl text-[11px] font-bold uppercase focus:outline-none focus:border-accent text-text"
                        >
                          <option value="low">Low [Cosmetic]</option>
                          <option value="medium">Medium [Standard]</option>
                          <option value="high">High [Severe Debt]</option>
                          <option value="critical">Critical [Operational Halt]</option>
                        </select>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[9px] font-bold uppercase tracking-wider text-muted">Ticket Subject</label>
                      <input
                        type="text"
                        value={feedbackTitle}
                        onChange={e => setFeedbackTitle(e.target.value)}
                        placeholder="e.g., Matrix render jitter when reloading PDF references"
                        className="w-full min-h-[44px] bg-bg border border-border px-3 py-2 rounded-xl text-[11px] focus:outline-none focus:border-accent text-text font-serif"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[9px] font-bold uppercase tracking-wider text-muted">In-Depth Description</label>
                      <textarea
                        value={feedbackDescription}
                        onChange={e => setFeedbackDescription(e.target.value)}
                        rows={4}
                        placeholder="Include exact steps to reproduce..."
                        className="w-full bg-bg border border-border px-3.5 py-2.5 rounded-xl text-[11px] focus:outline-none focus:border-accent text-text leading-relaxed font-serif"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end gap-3 pt-2">
                    <a
                      href={githubIssueLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[44px] flex items-center gap-2 px-6 py-3 bg-accent border border-accent/40 rounded-xl text-bg text-[11px] tracking-widest uppercase font-black transition-all hover:bg-accent/80 shadow-lg shadow-accent/15"
                    >
                      <Github size={14} />
                      <span>Launch Github Issue Request</span>
                      <ExternalLink size={12} />
                    </a>
                  </div>
                </div>

                {/* Right side Trace Preview */}
                <div className="lg:col-span-5 space-y-4">
                  <div className="flex items-center justify-between font-mono">
                    <span className="text-[10px] font-bold text-muted uppercase tracking-wider">Traceback Trace payload</span>
                    <button
                      type="button"
                      onClick={handleCopyTrace}
                      className="min-h-[44px] flex items-center gap-1.5 text-muted hover:text-accent font-mono text-[9px] uppercase tracking-wider transition-colors bg-panel border border-border px-2.5 py-1 rounded cursor-pointer"
                    >
                      {copiedTrace ? <Check size={12} className="text-[#7a9e7e]" /> : <Copy size={12} />}
                      <span>{copiedTrace ? 'Copied' : 'Copy Trace'}</span>
                    </button>
                  </div>
                  <div className="p-4 bg-surface/50 border border-border rounded-3xl space-y-3 font-mono text-xs">
                    <div className="flex justify-between uppercase border-b border-border/30 pb-2 text-muted text-[10px]">
                      <span>Context key</span>
                      <span>Runtime Value</span>
                    </div>
                    <div className="space-y-1.5">
                      <p className="flex justify-between"><span className="text-muted">PLATFORM_VER:</span> <span className="text-text font-bold">v{version}-proto</span></p>
                      <p className="flex justify-between"><span className="text-muted">HOST_PRIVACY:</span> <span className="text-[#7a9e7e] font-bold">LOCAL_FIRST</span></p>
                      <p className="flex justify-between"><span className="text-muted">NODES_INDEXED:</span> <span className="text-accent">{project?.nodes?.length || 0}</span></p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
