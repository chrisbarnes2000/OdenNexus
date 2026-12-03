import React from 'react';
import { 
  Plus, 
  Map as MapIcon, 
  FileText, 
  Database, 
  CheckCircle, 
  FileUp,
  Sparkles,
  Search,
  BrainCircuit,
  ShieldCheck,
  Zap,
  Globe,
  Layers,
  Fingerprint,
  X,
  Bug,
  Github,
  AlertTriangle,
  Send,
  Check,
  Copy,
  ExternalLink,
  Activity
} from 'lucide-react';
import { motion } from 'motion/react';
import ReactMarkdown from 'react-markdown';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { ProjectData } from '../../shared/types';
import { AidBaseTicketWidget } from '../../shared/components/governance/AidBaseTicketWidget';

import pkg from '../../../package.json';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface QuickStartProps {
  project?: ProjectData;
  setProject?: (project: ProjectData) => void;
  onOpenOrigins?: () => void;
}

export default function QuickStart({ project, setProject, onOpenOrigins }: QuickStartProps) {
  const version = pkg.version;

  const [showChangelog, setShowChangelog] = React.useState(false);
  const [activeSubTab, setActiveSubTab] = React.useState<'changelog' | 'roadmap' | 'feedback'>('changelog');
  const [changelog, setChangelog] = React.useState<string>('');
  const [loading, setLoading] = React.useState(false);

  // Feedback form state
  const [feedbackTitle, setFeedbackTitle] = React.useState('');
  const [feedbackType, setFeedbackType] = React.useState<'bug' | 'feature' | 'methodology'>('bug');
  const [feedbackSeverity, setFeedbackSeverity] = React.useState<'low' | 'medium' | 'high' | 'critical'>('medium');
  const [feedbackDescription, setFeedbackDescription] = React.useState('');
  const [includeTrace, setIncludeTrace] = React.useState(true);
  const [copiedTrace, setCopiedTrace] = React.useState(false);

  React.useEffect(() => {
    if (showChangelog && !changelog) {
      setLoading(true);
      fetch('/api/docs/changelog')
        .then(res => res.json())
        .then(data => {
          setChangelog(data.content);
          setLoading(false);
        })
        .catch(err => {
          console.error('Failed to fetch changelog:', err);
          setLoading(false);
        });
    }
  }, [showChangelog, changelog]);

  // Telemetry trace diagnostic compiling (opt-in)
  const tracePayload = React.useMemo(() => {
    return {
      platform_version: `v${version}-proto`,
      nodes_registered: project?.nodes?.length || 0,
      edges_registered: project?.edges?.length || 0,
      documents_indexed: project?.documents?.length || 0,
      narrative_sections: project?.sections?.length || 0,
      telemetry_state: project?.settings?.analyticsEnabled ? "ACTIVE_OPT_IN" : "DISABLED_OPT_OUT",
      diagnostics_mode: project?.settings?.diagnosticsEnabled ? "VERBOSE" : "STANDARD",
      timestamp: new Date().toISOString(),
      recipient_email: "Chris.Barnes.2000@me.com",
    };
  }, [project, version]);

  const handleCopyTrace = () => {
    navigator.clipboard.writeText(JSON.stringify(tracePayload, null, 2));
    setCopiedTrace(true);
    setTimeout(() => setCopiedTrace(false), 2000);
  };

  // Compile pre-assembled GitHub Issue MD body
  const issueMarkdown = React.useMemo(() => {
    const typeLabel = feedbackType === 'bug' ? 'Bug Report' : feedbackType === 'feature' ? 'Feature Request' : 'Methodology Request';
    return `### [ODEN TICKET] ${feedbackTitle || 'Untitled Issue'}

**Type**: ${typeLabel}
**Severity**: ${feedbackSeverity.toUpperCase()}
**Timestamp**: ${new Date().toISOString()}

#### Description
${feedbackDescription || 'No description provided.'}

${includeTrace ? `#### System Trace Diagnostic (Opt-in Vemetric Payload)
\`\`\`json
${JSON.stringify(tracePayload, null, 2)}
\`\`\`
` : ''}

---
*Logged via ODEN Operational Diagnostics Console (Chris.Barnes.2000@me.com)*`;
  }, [feedbackTitle, feedbackType, feedbackSeverity, feedbackDescription, includeTrace, tracePayload]);

  // Encoded URL Link to trigger actual Issue Creation on GitHub pre-composed
  const githubIssueLink = React.useMemo(() => {
    const titleParam = encodeURIComponent(`[ODEN] ${feedbackTitle || 'Issue Summary'}`);
    const bodyParam = encodeURIComponent(issueMarkdown);
    const labelParam = encodeURIComponent(feedbackType === 'bug' ? 'bug' : feedbackType === 'feature' ? 'enhancement' : 'documentation');
    return `https://github.com/ChrisBarnes2000/OdenNexus/issues/new?title=${titleParam}&body=${bodyParam}&labels=${labelParam}`;
  }, [feedbackTitle, issueMarkdown, feedbackType]);

  return (
    <div className="h-full w-full overflow-hidden flex flex-col bg-bg selection:bg-accent/30 selection:text-text">
       {/* Changelog & Diagnostics Overlay */}
       {showChangelog && (
          <div className="fixed inset-0 z-[100] bg-bg/95 backdrop-blur-xl p-6 md:p-12 lg:p-20 overflow-y-auto custom-scrollbar animate-in fade-in duration-300">
             <div className="max-w-4xl mx-auto space-y-8 pb-20">
                <div className="flex flex-col md:flex-row md:items-center justify-between sticky top-0 bg-bg/95 py-4 z-10 border-b border-border/50 gap-4">
                   <div className="flex items-center gap-4">
                     <div className="w-10 h-10 bg-accent/10 flex items-center justify-center rounded-xl text-accent">
                       <Layers size={20} />
                     </div>
                     <div>
                       <h2 className="text-xl font-serif text-text">System Operations & Feedback</h2>
                       <p className="text-[10px] font-bold uppercase tracking-[2px] text-muted opacity-60">Maintenance Interface & Trace Diagnostics</p>
                     </div>
                   </div>
                   <div className="flex items-center gap-2">
                     <a 
                       href="https://github.com/ChrisBarnes2000/OdenNexus" 
                       target="_blank" 
                       rel="noopener noreferrer"
                       className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-surface border border-border rounded-lg text-[10px] font-bold text-muted hover:text-accent transition-colors"
                     >
                       <Github size={12} />
                       SOURCE REPO
                     </a>
                     <button 
                       onClick={() => setShowChangelog(false)}
                       className="p-2 hover:bg-surface rounded-full transition-colors text-muted hover:text-accent"
                     >
                       <X size={24} />
                     </button>
                   </div>
                </div>

                {/* Maintenance Sub-Tabs */}
                <div className="flex border-b border-border/30 gap-1 md:gap-2">
                  <button
                    onClick={() => setActiveSubTab('changelog')}
                    className={cn(
                      "px-4 py-2 text-[11px] font-bold uppercase tracking-wider border-b-2 transition-all",
                      activeSubTab === 'changelog' ? "border-accent text-accent" : "border-transparent text-muted hover:text-text"
                    )}
                  >
                    Briefing Log
                  </button>
                  <button
                    onClick={() => setActiveSubTab('roadmap')}
                    className={cn(
                      "px-4 py-2 text-[11px] font-bold uppercase tracking-wider border-b-2 transition-all",
                      activeSubTab === 'roadmap' ? "border-accent text-accent" : "border-transparent text-muted hover:text-text"
                    )}
                  >
                    Milestone Roadmap
                  </button>
                  <button
                    onClick={() => setActiveSubTab('feedback')}
                    className={cn(
                      "px-4 py-2 text-[11px] font-bold uppercase tracking-wider border-b-2 transition-all",
                      activeSubTab === 'feedback' ? "border-accent text-accent" : "border-transparent text-muted hover:text-text"
                    )}
                  >
                    QA Trace Feedback
                  </button>
                </div>

                {/* Sub-Tab contents rendering */}
                <div className="pt-4">
                   {activeSubTab === 'changelog' && (
                     <div className="space-y-6">
                       <div className="flex items-center gap-4">
                         <span className="px-2 py-0.5 bg-accent/20 border border-accent/40 rounded text-[10px] font-bold text-accent">v{version}</span>
                         <span className="text-[12px] font-bold text-muted uppercase tracking-widest italic">Current Active Deployment</span>
                       </div>
                       <div className="markdown-body max-w-none pt-2">
                         {loading ? (
                            <div className="flex items-center gap-2 py-10 opacity-50">
                               <Zap size={14} className="animate-pulse text-accent" />
                               <span className="text-[10px] font-bold uppercase tracking-widest text-muted">Retrieving latest briefings...</span>
                            </div>
                         ) : changelog ? (
                            <ReactMarkdown>{changelog}</ReactMarkdown>
                         ) : (
                            <div className="p-10 border border-dashed border-border rounded-2xl text-center">
                               <p className="text-[11px] font-bold text-muted uppercase tracking-widest">No archival record available.</p>
                            </div>
                         )}
                       </div>
                       <p className="text-[10px] text-muted opacity-40 uppercase tracking-widest text-center pt-10">— End of Briefing —</p>
                     </div>
                   )}

                   {activeSubTab === 'roadmap' && (
                     <div className="space-y-8 animate-in fade-in duration-300">
                       <div className="p-6 bg-panel/30 border border-border rounded-3xl flex flex-col md:flex-row md:items-center justify-between gap-6">
                         <div>
                           <h4 className="text-[14px] font-bold uppercase tracking-wider text-text mb-1">Interactive Development Board</h4>
                           <p className="text-[11px] text-muted max-w-xl">Review Oden Nexus's primary engineering vector, derived directly from master architecture specifications.</p>
                         </div>
                         <div className="flex items-center gap-3">
                           <div className="px-4 py-2 bg-[#7a9e7e]/10 border border-[#7a9e7e]/30 rounded-full flex items-center gap-2 text-[#7a9e7e] font-mono text-[11px] font-bold">
                             <CheckCircle size={14} />
                             System Health: 95/100
                           </div>
                         </div>
                       </div>

                       {/* Kanban Pillars */}
                       <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                         {/* Column 1 */}
                         <div className="space-y-4">
                           <div className="flex items-center justify-between border-b border-border/50 pb-2">
                             <span className="text-[10px] font-bold text-[#5a8fc4] uppercase tracking-wider">Active Sprint (0.6.x)</span>
                             <span className="w-2 h-2 rounded-full bg-[#5a8fc4] animate-pulse" />
                           </div>
                           <div className="space-y-3">
                             <div className="p-4 bg-panel/20 border border-border/60 rounded-xl space-y-1.5 hover:border-accent/40 transition-colors">
                               <h5 className="font-bold text-[11px] text-text uppercase">Trace Diagnostics Dashboard</h5>
                               <p className="text-[10px] text-muted leading-snug">In-depth trace console with dynamic tracking filters, telemetry, and live session reporting.</p>
                               <span className="text-[8px] font-mono px-1.5 py-0.5 bg-accent/10 border border-accent/20 rounded text-accent uppercase font-bold">In Verification</span>
                             </div>
                             <div className="p-4 bg-panel/20 border border-border/60 rounded-xl space-y-1.5">
                               <h5 className="font-bold text-[11px] text-text uppercase">Token Cost Estimator</h5>
                               <p className="text-[10px] text-muted leading-snug">Granular usage estimation and safety budget validation prior to initiating heavy audits.</p>
                               <span className="text-[8px] font-mono px-1.5 py-0.5 bg-accent/10 border border-accent/20 rounded text-accent uppercase font-bold">In Verification</span>
                             </div>
                             <div className="p-4 bg-panel/20 border border-border/60 rounded-xl space-y-1.5">
                               <h5 className="font-bold text-[11px] text-text uppercase">Evidence Drag & Drop</h5>
                               <p className="text-[10px] text-muted leading-snug">Initiate files smart-extraction natively by dropping archives directly into sub-tabs.</p>
                               <span className="text-[8px] font-mono px-1.5 py-0.5 bg-accent/5 border border-border rounded text-muted uppercase font-bold">Refining</span>
                             </div>
                           </div>
                         </div>

                         {/* Column 2 */}
                         <div className="space-y-4">
                           <div className="flex items-center justify-between border-b border-border/50 pb-2">
                             <span className="text-[10px] font-bold text-accent uppercase tracking-wider">Upcoming (0.7.0)</span>
                             <span className="w-2 h-2 rounded-full bg-accent/40" />
                           </div>
                           <div className="space-y-3">
                             <div className="p-4 bg-panel/20 border border-border/60 rounded-xl space-y-1.5">
                               <h5 className="font-bold text-[11px] text-text uppercase text-accent/80">Interactive Briefings</h5>
                               <p className="text-[10px] text-muted leading-snug">AI generated investigative summaries enriched with live hoverable documentation nodes.</p>
                               <span className="text-[8px] font-mono px-1.5 py-0.5 bg-[#a04040]/10 border border-[#a04040]/20 rounded text-[#a04040] uppercase font-bold">Queue Primary</span>
                             </div>
                             <div className="p-4 bg-panel/20 border border-border/60 rounded-xl space-y-1.5">
                               <h5 className="font-bold text-[11px] text-text uppercase">Scale Graph Cache</h5>
                               <p className="text-[10px] text-muted leading-snug">Offload deep visual rendering to concurrent workers to scale graph limits to 2000+ nodes.</p>
                               <span className="text-[8px] font-mono px-1.5 py-0.5 bg-[#a04040]/5 border border-border rounded text-muted uppercase font-bold">Specs Ready</span>
                             </div>
                           </div>
                         </div>

                         {/* Column 3 */}
                         <div className="space-y-4">
                           <div className="flex items-center justify-between border-b border-border/50 pb-2">
                             <span className="text-[10px] font-bold text-[#7a9e7e] uppercase tracking-wider">Future Focus</span>
                             <span className="w-2 h-2 rounded-full bg-[#7a9e7e]/50" />
                           </div>
                           <div className="space-y-3">
                             <div className="p-4 bg-panel/20 border border-border/60 rounded-xl space-y-1.5">
                               <h5 className="font-bold text-[11px] text-text uppercase">Causality Timeline Playback</h5>
                               <p className="text-[10px] text-muted leading-snug">Navigate the historical sequence of ungrounded facts using a linear temporal controller.</p>
                               <span className="text-[8px] font-mono px-1.5 py-0.5 bg-surface border border-border rounded text-muted uppercase font-bold">Researching</span>
                             </div>
                             <div className="p-4 bg-panel/20 border border-border/60 rounded-xl space-y-1.5">
                               <h5 className="font-bold text-[11px] text-text uppercase">Secure Multi-User Sync</h5>
                               <p className="text-[10px] text-muted leading-snug">Multiplayer real-time workspace with revision journals and actor permissions validation.</p>
                               <span className="text-[8px] font-mono px-1.5 py-0.5 bg-surface border border-border rounded text-muted uppercase font-bold">Researching</span>
                             </div>
                           </div>
                         </div>
                       </div>

                       {/* Roadmap Priorities audit info */}
                       <div className="p-6 bg-surface/50 border border-border rounded-2xl space-y-4">
                         <h5 className="text-[11px] font-bold text-text uppercase tracking-widest flex items-center gap-2">
                           <Activity size={12} className="text-[#a04040]" /> Core Roadmap Priorities
                         </h5>
                         <ul className="space-y-2 text-[11px] text-muted font-medium">
                           <li><span className="font-bold text-text">Priority 1 (Scale Optimization):</span> Graph Engine caching upgrades to sustain massive multi-agency datasets natively with zero FPS loss.</li>
                           <li><span className="font-bold text-text">Priority 2 (Interactive Briefings):</span> Direct generative mapping of timeline and contradiction results, empowering immediate case presentation.</li>
                           <li><span className="font-bold text-text">Priority 3 (Narrative Causality):</span> Relational linkage testing across geospatial metrics to isolate emerging gatekeeper clusters.</li>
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
                           <h4 className="text-[14px] font-bold uppercase tracking-wider text-text mb-1 flex items-center gap-2">
                             <Bug size={16} className="text-accent" /> QA Diagnostics Feedback Console
                           </h4>
                           <p className="text-[11px] text-muted leading-relaxed">Draft development requests or report structural errors. This engine compiles real-time session metadata dynamically so devs can trace your system state instantly.</p>
                         </div>

                         <div className="space-y-4 bg-panel/30 p-6 border border-border rounded-3xl">
                           <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                             {/* Selector Type */}
                             <div className="space-y-1.5">
                               <label className="text-[9px] font-bold uppercase tracking-wider text-muted">Feedback Vector</label>
                               <select
                                 value={feedbackType}
                                 onChange={e => setFeedbackType(e.target.value as any)}
                                 className="w-full bg-bg border border-border px-3 py-2 rounded-xl text-[11px] font-bold font-mono uppercase focus:outline-none focus:border-accent text-text"
                               >
                                 <option value="bug">Bug Report [Error]</option>
                                 <option value="feature">Enhancement Request</option>
                                 <option value="methodology">Methodology Rule</option>
                               </select>
                             </div>

                             {/* Priority / Severity */}
                             <div className="space-y-1.5">
                               <label className="text-[9px] font-bold uppercase tracking-wider text-muted">Priority Tier</label>
                               <select
                                 value={feedbackSeverity}
                                 onChange={e => setFeedbackSeverity(e.target.value as any)}
                                 className="w-full bg-bg border border-border px-3 py-2 rounded-xl text-[11px] font-bold font-mono uppercase focus:outline-none focus:border-accent text-text"
                               >
                                 <option value="low">Low [Cosmetic]</option>
                                 <option value="medium">Medium [Standard]</option>
                                 <option value="high">High [Severe Debt]</option>
                                 <option value="critical">Critical [Operational Halt]</option>
                               </select>
                             </div>
                           </div>

                           {/* Title */}
                           <div className="space-y-1.5">
                             <label className="text-[9px] font-bold uppercase tracking-wider text-muted">Ticket Subject</label>
                             <input
                               type="text"
                               value={feedbackTitle}
                               onChange={e => setFeedbackTitle(e.target.value)}
                               placeholder="e.g., Matrix render jitter when reloading PDF references"
                               className="w-full bg-bg border border-border px-3 py-2 rounded-xl text-[11px] focus:outline-none focus:border-accent text-text font-serif"
                             />
                           </div>

                           {/* Description */}
                           <div className="space-y-1.5">
                             <label className="text-[9px] font-bold uppercase tracking-wider text-muted">In-Depth Description</label>
                             <textarea
                               value={feedbackDescription}
                               onChange={e => setFeedbackDescription(e.target.value)}
                               rows={4}
                               placeholder="Include exact steps to reproduce, unhandled diagnostics log flags, or requested layout behaviors..."
                               className="w-full bg-bg border border-border px-3.5 py-2.5 rounded-xl text-[11px] focus:outline-none focus:border-accent text-text leading-relaxed font-serif"
                             />
                           </div>

                           {/* Opt-in Toggle */}
                           <div className="flex items-center justify-between border-t border-border/30 pt-4 mt-2">
                             <div className="max-w-[70%]">
                               <h5 className="text-[11px] font-bold text-text uppercase tracking-tight">Embed Diagnostics Trace</h5>
                               <p className="text-[10px] text-muted leading-tight">Attach anonymous system telemetry (nodes count, versions, diagnostics active) for in-depth trace support.</p>
                             </div>
                             <button
                               onClick={() => setIncludeTrace(!includeTrace)}
                               className={cn(
                                 "px-3 py-1 text-[9px] font-mono uppercase tracking-widest rounded transition-all font-bold",
                                 includeTrace ? "bg-accent/20 border border-accent/40 text-accent" : "bg-surface border border-border text-muted"
                               )}
                             >
                               {includeTrace ? 'Attach ON' : 'Attach OFF'}
                             </button>
                           </div>

                           {project && setProject && (
                             <div className="flex items-center justify-between border-t border-border/30 pt-4">
                               <div className="max-w-[70%]">
                                 <h5 className="text-[11px] font-bold text-text uppercase tracking-tight">Live Transparent Telemetry</h5>
                                 <p className="text-[10px] text-muted leading-tight mt-0.5">Vemetric Global Opt-in value. Toggling this updates user preferences globally.</p>
                               </div>
                               <button
                                 onClick={() => setProject({
                                   ...project,
                                   settings: {
                                     ...project.settings,
                                     analyticsEnabled: !project.settings.analyticsEnabled
                                   }
                                 })}
                                 className={cn(
                                   "flex items-center gap-1.5 px-3 py-1.5 rounded text-[9px] uppercase tracking-wider font-bold transition-all",
                                   project.settings.analyticsEnabled ? "bg-[#7a9e7e]/20 border border-[#7a9e7e]/40 text-[#7a9e7e]" : "bg-surface border border-border text-muted"
                                 )}
                               >
                                 {project.settings.analyticsEnabled ? <Check size={10} /> : null}
                                 {project.settings.analyticsEnabled ? 'Telemetry Active' : 'Telemetry Off'}
                               </button>
                             </div>
                           )}
                         </div>

                         {/* Direct GitHub Anchor trigger trigger */}
                         <div className="flex justify-end gap-3 pt-2">
                           <a
                             href={githubIssueLink}
                             target="_blank"
                             rel="noopener noreferrer"
                             className="flex items-center gap-2 px-6 py-3 bg-accent border border-accent/40 rounded-xl text-bg text-[11px] tracking-widest uppercase font-black transition-all hover:bg-accent/80 shadow-lg shadow-accent/15"
                           >
                             <Github size={14} />
                             Launch Github Issue Request
                             <ExternalLink size={12} />
                           </a>
                         </div>
                       </div>

                       {/* Right side Trace Preview pane */}
                       <div className="lg:col-span-5 space-y-4">
                         <div className="flex items-center justify-between">
                           <span className="text-[10px] font-bold text-muted uppercase tracking-wider">Traceback Trace payload</span>
                           <button
                             onClick={handleCopyTrace}
                             className="flex items-center gap-1.5 text-muted hover:text-accent font-mono text-[9px] uppercase tracking-wider transition-colors bg-panel border border-border px-2.5 py-1 rounded"
                           >
                             {copiedTrace ? <Check size={12} className="text-[#7a9e7e]" /> : <Copy size={12} />}
                             {copiedTrace ? 'Copied' : 'Copy Trace'}
                           </button>
                         </div>
                         <div className="p-4 bg-surface/50 border border-border rounded-3xl space-y-3 font-mono">
                           <div className="flex justify-between text-[9px] uppercase border-b border-border/30 pb-2 text-muted">
                             <span>Context key</span>
                             <span>Runtime Value</span>
                           </div>
                           <div className="space-y-1.5 text-[11px]">
                             <p className="flex justify-between"><span className="text-muted">PLATFORM_VER:</span> <span className="text-text font-bold">v{version}-proto</span></p>
                             <p className="flex justify-between"><span className="text-muted">HOST_PRIVACY:</span> <span className="text-[#7a9e7e] font-bold">LOCAL_FIRST</span></p>
                             <p className="flex justify-between"><span className="text-muted">NODES_INDEXED:</span> <span className="text-accent">{project?.nodes?.length || 0}</span></p>
                             <p className="flex justify-between"><span className="text-muted">EDGES_CONNECTED:</span> <span className="text-accent">{project?.edges?.length || 0}</span></p>
                             <p className="flex justify-between"><span className="text-muted">DOCS_REGISTERED:</span> <span className="text-accent">{project?.documents?.length || 0}</span></p>
                             <p className="flex justify-between"><span className="text-muted">TELEMETRY_OPT:</span> <span className={project?.settings?.analyticsEnabled ? "text-[#7a9e7e] font-bold" : "text-muted font-bold"}>{project?.settings?.analyticsEnabled ? "OPT_IN" : "OPT_OUT"}</span></p>
                             <p className="flex justify-between"><span className="text-muted">DIAG_CONSOLE:</span> <span className="text-text">{project?.settings?.diagnosticsEnabled ? "VERBOSE" : "STANDARD"}</span></p>
                           </div>
                           <p className="text-[8px] text-muted italic pt-2 border-t border-border/30">Trace complies with local-first parameters. No individual dossier entities or raw source files are ever included in developer traceability logs.</p>
                         </div>

                         <div className="p-4 bg-panel border border-border rounded-2xl flex gap-3">
                           <AlertTriangle size={18} className="text-accent shrink-0 mt-0.5" />
                           <div className="space-y-1">
                             <h5 className="text-[10px] font-bold text-text uppercase">Development Traceability Alignment</h5>
                             <p className="text-[9.5px] text-muted leading-relaxed font-serif">Oden Nexus processes telemetry entirely inside system memory. For active tickets, attaching diagnostic codes acts as a temporary alignment trace, significantly decreasing recovery delays.</p>
                           </div>
                         </div>
                       </div>
                       </div>
                     </div>
                   )}
                </div>
             </div>
          </div>
       )}

       <div className="flex-1 overflow-y-auto custom-scrollbar">
          <div className="max-w-[1000px] mx-auto p-12 w-full space-y-16">
          
          {/* Hero Branding */}
          <motion.header 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
             <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-accent flex items-center justify-center rounded-2xl shadow-2xl shadow-accent/20">
                   <ShieldCheck size={28} className="text-bg" />
                </div>
                <div>
                   <h1 className="text-[32px] font-serif tracking-tight leading-none mb-1.5 text-text">Investigative Methodology</h1>
                   <div className="text-[11px] font-bold tracking-[2.5px]">
                     <span className="text-accent">ODEN Nexus</span>
                     <span className="mx-2 text-muted/50">|</span>
                     <span aria-label="ODEN: Observational Diagnostic Entry Network">
                       <span className="text-[#5a8fc4]">O</span>
                       <span className="text-[#7a9e7e]">D</span>
                       <span className="text-[#d47a55]">E</span>
                       <span className="text-[#a87cc4]">N</span>
                       <span className="text-muted mr-1.5">:</span>
                       <span className="text-[#5a8fc4]">Observational</span>{' '}
                       <span className="text-[#7a9e7e]">Diagnostic</span>{' '}
                       <span className="text-[#d47a55]">Entry</span>{' '}
                       <span className="text-[#a87cc4]">Network</span>
                     </span>
                   </div>
                </div>
             </div>
             <p className="text-[15px] text-muted font-serif leading-relaxed w-full">
                ODEN Nexus (derivative &ldquo;Nexus&rdquo; designation) is an engineering enhancement built upon{' '}
                <strong className="text-text font-semibold">&ldquo;ODEN: Observational Diagnostic Entry Network&rdquo;</strong> and the{' '}
                <strong className="text-text font-semibold">&ldquo;ODEN Investigative Methodology &amp; Computational Framework.&rdquo;</strong> created by{' '}
                <a href="https://odensystem.com" target="_blank" rel="noopener noreferrer" className="text-accent hover:underline font-medium">
                  Kayla Glass (RedLotus)
                </a>
                —guided by <strong className="text-text font-semibold">&ldquo;Present, Don&apos;t Conclude!&rdquo;</strong> for tracing{' '}
                <strong className="text-text font-semibold">complex histories, structural silences, and overlooked investigations</strong>.
             </p>
          </motion.header>

          {/* Perspective Banner */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
             <div className="p-6 border border-border rounded-3xl bg-surface/30 backdrop-blur-sm group hover:border-accent/40 transition-all">
                <div className="w-10 h-10 rounded-xl bg-accent/10 flex items-center justify-center mb-4 text-accent group-hover:scale-110 transition-transform">
                   <Fingerprint size={20} />
                </div>
                <h4 className="text-[13px] font-bold uppercase tracking-widest text-text mb-2">Evidence-First</h4>
                <p className="text-[11px] text-muted leading-relaxed font-medium">Claims are secondary to anchors. Every node must be traceable to a primary source or document.</p>
             </div>
             <div className="p-6 border border-border rounded-3xl bg-surface/30 backdrop-blur-sm group hover:border-accent/40 transition-all">
                <div className="w-10 h-10 rounded-xl bg-accent/10 flex items-center justify-center mb-4 text-accent group-hover:scale-110 transition-transform">
                   <Database size={20} />
                </div>
                <h4 className="text-[13px] font-bold uppercase tracking-widest text-text mb-2">Structural Integrity</h4>
                <p className="text-[11px] text-muted leading-relaxed font-medium">Identify silence. Mapping what is missing is as critical as mapping what is present.</p>
             </div>
             <div className="p-6 border border-border rounded-3xl bg-surface/30 backdrop-blur-sm group hover:border-accent/40 transition-all">
                <div className="w-10 h-10 rounded-xl bg-accent/10 flex items-center justify-center mb-4 text-accent group-hover:scale-110 transition-transform">
                   <BrainCircuit size={20} />
                </div>
                <h4 className="text-[13px] font-bold uppercase tracking-widest text-text mb-2">Synthesis Partner</h4>
                <p className="text-[11px] text-muted leading-relaxed font-medium">AI acts as a proposal engine, suggesting patterns for human-led auditing and verification.</p>
             </div>
          </div>

          <div className="space-y-4">
             <div className="flex items-center gap-4">
                <h2 className="text-[18px] font-serif text-accent flex-shrink-0">The 3-Zone Architecture</h2>
                <div className="h-px w-full bg-border opacity-50" />
             </div>

             <div className="grid grid-cols-1 gap-12 pt-4">
                {/* ZONE 1 */}
                <section className="relative pl-12 group">
                   <div className="absolute left-0 top-0 w-8 h-8 rounded-full border border-accent/40 flex items-center justify-center text-accent text-[12px] font-bold bg-accent/5 group-hover:scale-110 transition-transform">1</div>
                   <div className="absolute left-4 top-8 bottom-0 w-px bg-border group-hover:bg-accent/20 transition-colors" />
                   
                   <div className="space-y-4">
                      <div>
                         <h3 className="text-[16px] font-bold uppercase tracking-widest text-text mb-1">Evidence Workbench</h3>
                         <div className="text-[10px] font-bold text-accent tracking-[2px] uppercase opacity-60">Primary Investigation & Data Ingestion</div>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                         <div className="p-5 border border-border rounded-2xl bg-surface/20 flex gap-4">
                            <div className="text-accent flex-shrink-0"><FileUp size={18} /></div>
                            <div>
                               <h5 className="text-[12px] font-bold text-text mb-1 uppercase">Smart Import</h5>
                               <p className="text-[11px] text-muted leading-relaxed font-medium">Batch extract entities from unstructured text, PDF records, or archival finding aids using AI-driven context detection.</p>
                            </div>
                         </div>
                         <div className="p-5 border border-border rounded-2xl bg-surface/20 flex gap-4">
                            <div className="text-accent flex-shrink-0"><FileText size={18} /></div>
                            <div>
                               <h5 className="text-[12px] font-bold text-text mb-1 uppercase">Evidence Locker</h5>
                               <p className="text-[11px] text-muted leading-relaxed font-medium">Categorize raw documents and verify their institutional source. Filter by status, institution, or legal category.</p>
                            </div>
                         </div>
                      </div>
                   </div>
                </section>

                {/* ZONE 2 */}
                <section className="relative pl-12 group">
                   <div className="absolute left-0 top-0 w-8 h-8 rounded-full border border-accent/40 flex items-center justify-center text-accent text-[12px] font-bold bg-accent/5 group-hover:scale-110 transition-transform">2</div>
                   <div className="absolute left-4 top-8 bottom-0 w-px bg-border group-hover:bg-accent/20 transition-colors" />
                   
                   <div className="space-y-4">
                      <div>
                         <h3 className="text-[16px] font-bold uppercase tracking-widest text-text mb-1">Integrity Workbench</h3>
                         <div className="text-[10px] font-bold text-accent tracking-[2px] uppercase opacity-60">Auditing, Reconciliation & Mapping</div>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                         <div className="p-5 border border-border rounded-2xl bg-surface/20 flex gap-4">
                            <div className="text-accent flex-shrink-0"><Layers size={18} /></div>
                            <div>
                               <h5 className="text-[12px] font-bold text-text mb-1 uppercase">Regulatory Blueprint</h5>
                               <div className="text-[9px] font-bold text-muted uppercase tracking-widest mb-2 italic">The Foundation</div>
                               <p className="text-[11px] text-muted leading-relaxed font-medium">Define your custom methodology. Blueprint sections train the AI on how to categorize and propose new entities.</p>
                            </div>
                         </div>
                         <div className="p-5 border border-border rounded-2xl bg-surface/20 flex gap-4">
                            <div className="text-accent flex-shrink-0"><CheckCircle size={18} /></div>
                            <div>
                               <h5 className="text-[12px] font-bold text-text mb-1 uppercase">Global Registry (Nexus)</h5>
                               <div className="text-[9px] font-bold text-muted uppercase tracking-widest mb-2 italic">Entity Auditing</div>
                               <p className="text-[11px] text-muted leading-relaxed font-medium">The source of truth for all entities. Manage identities, reconcile duplicates, and map relational "Nexus Links" across the record.</p>
                            </div>
                         </div>
                         <div className="p-5 border border-border rounded-2xl bg-surface/20 flex gap-4 md:col-span-2">
                            <div className="text-accent flex-shrink-0"><Zap size={18} /></div>
                            <div>
                               <h5 className="text-[12px] font-bold text-text mb-1 uppercase">Methodology Scan</h5>
                               <p className="text-[11px] text-muted leading-relaxed font-medium">Real-time health audit of your investigation. Identifies missing legal anchors, orphaned entities, and unlinked evidence gaps.</p>
                            </div>
                         </div>
                      </div>
                   </div>
                </section>

                {/* ZONE 3 */}
                <section className="relative pl-12 group">
                   <div className="absolute left-0 top-0 w-8 h-8 rounded-full border border-accent/40 flex items-center justify-center text-accent text-[12px] font-bold bg-accent/5 group-hover:scale-110 transition-transform">3</div>
                   
                   <div className="space-y-4">
                      <div>
                         <h3 className="text-[16px] font-bold uppercase tracking-widest text-text mb-1">Intelligence Lab</h3>
                         <div className="text-[10px] font-bold text-accent tracking-[2px] uppercase opacity-60">Visual Synthesis & Global Insights</div>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                         <div className="p-5 border border-border rounded-2xl bg-surface/20 flex gap-4">
                            <div className="text-accent flex-shrink-0"><MapIcon size={18} /></div>
                            <div>
                               <h5 className="text-[12px] font-bold text-text mb-1 uppercase">Nexus Map View</h5>
                               <p className="text-[11px] text-muted leading-relaxed font-medium">Visualize the network. Use Heatmap Mode to dim verified facts and highlight "Hunches" (Gap nodes) that require further request drafting.</p>
                            </div>
                         </div>
                         <div className="p-5 border border-border rounded-2xl bg-surface/20 flex gap-4">
                            <div className="text-accent flex-shrink-0"><Sparkles size={18} /></div>
                            <div>
                               <h5 className="text-[12px] font-bold text-text mb-1 uppercase">AI Synthesis Lab</h5>
                               <p className="text-[11px] text-muted leading-relaxed font-medium">Generate case briefings, perform contradiction scans, and visualize temporal playback to see events unfold over decades.</p>
                            </div>
                         </div>
                      </div>
                   </div>
                </section>
             </div>
          </div>

          {/* Quick Search Tip */}
          <div className="p-8 bg-surface/50 border border-dashed border-border rounded-[40px] flex flex-col md:flex-row items-center gap-8 justify-between">
             <div className="space-y-2">
                <h5 className="text-[16px] font-serif flex items-center gap-2">
                   <Search size={18} className="text-accent" /> Omni-Search Command
                </h5>
                <p className="text-[12px] text-muted max-w-sm">Press <kbd className="px-1.5 py-0.5 rounded border border-border bg-panel text-[10px] font-sans">CMD+K</kbd> anywhere to instantly find nodes, documents, or legal frameworks across your entire project.</p>
             </div>
             <div className="flex -space-x-4 opacity-40">
                <div className="w-10 h-10 rounded-full bg-[#a04040] shadow-xl border-4 border-bg" />
                <div className="w-10 h-10 rounded-full bg-[#5a8fc4] shadow-xl border-4 border-bg" />
                <div className="w-10 h-10 rounded-full bg-[#7a9e7e] shadow-xl border-4 border-bg" />
             </div>
          </div>

          <footer className="pt-8 border-t border-border flex flex-col md:flex-row justify-between gap-4 text-[10px] font-bold uppercase tracking-widest text-muted">
             <div className="flex items-center gap-6 flex-wrap">
                <div className="flex items-center gap-2"><Globe size={12} /> Local-First Privacy</div>
                <button 
                  id="system-version-tag" 
                  onClick={() => setShowChangelog(true)}
                  className="flex items-center gap-2 hover:text-accent transition-colors group/ver"
                >
                   <Plus size={12} className="group-hover/ver:rotate-90 transition-transform duration-300" /> 
                   <span className="border-b border-muted/30 group-hover:border-accent/30 transition-colors">Version v{version}</span>
                </button>
                {onOpenOrigins ? (
                  <button
                    id="quickstart-redlotus-link"
                    type="button"
                    onClick={onOpenOrigins}
                    className="flex items-center gap-1.5 text-text hover:text-accent hover:underline lowercase tracking-normal font-sans cursor-pointer"
                  >
                    <span>Original ODEN &amp; methodology by Kayla Glass (RedLotus)</span>
                  </button>
                ) : (
                  <a 
                    id="quickstart-redlotus-link"
                    href="https://odensystem.com" 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="flex items-center gap-1.5 text-text hover:text-accent hover:underline lowercase tracking-normal font-sans"
                  >
                    <span>Original ODEN &amp; methodology by Kayla Glass (RedLotus)</span>
                    <ExternalLink size={10} className="opacity-70" />
                  </a>
                )}
                <a 
                  id="quickstart-origins-static-link"
                  href="/origins.html" 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="flex items-center gap-1.5 text-muted hover:text-accent hover:underline lowercase tracking-normal font-sans"
                >
                  <span>Full History Monograph</span>
                  <ExternalLink size={10} className="opacity-70" />
                </a>
                <a 
                  id="quickstart-rapportverse-link"
                  href="https://rapprt.space" 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="flex items-center gap-1.5 text-accent hover:underline lowercase tracking-normal font-sans"
                >
                  <span>Nexus enhancements © {new Date().getFullYear()} Barnes Ventures / RapportVerse</span>
                  <ExternalLink size={10} className="opacity-70" />
                </a>
             </div>
             <div className="flex items-center gap-2 group cursor-default">
                <div className="w-1.5 h-1.5 rounded-full bg-accent/40 group-hover:bg-accent transition-colors" />
                <span className="opacity-70 group-hover:opacity-100 transition-opacity whitespace-nowrap">Designed for High-Complexity Investigation</span>
             </div>
          </footer>
        </div>
       </div>
    </div>
  );
}
