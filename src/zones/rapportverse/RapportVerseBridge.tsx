import React, { useState, useMemo } from 'react';
import { motion } from 'motion/react';
import { 
  Shield, 
  ExternalLink, 
  Compass, 
  Sparkles, 
  Users, 
  Share2, 
  Download, 
  Sliders, 
  HelpCircle, 
  CheckCircle2, 
  Radio, 
  HeartHandshake, 
  BrainCircuit, 
  ArrowRight,
  Eye,
  FileJson,
  Layers,
  Zap,
  Info
} from 'lucide-react';
import { ProjectData, NodeData } from '../../shared/types';
import { cn } from '../../shared/lib/projectUtils';

interface RapportVerseBridgeProps {
  project: ProjectData;
  setProject: React.Dispatch<React.SetStateAction<ProjectData>>;
  onSelectNode: (id: string) => void;
  ui: any;
}

export const RapportVerseBridge: React.FC<RapportVerseBridgeProps> = ({
  project,
  setProject,
  onSelectNode,
  ui
}) => {
  const [selectedEntityId, setSelectedEntityId] = useState<string>(
    project.nodes[0]?.id || ''
  );
  const [activeSubTab, setActiveSubTab] = useState<'radar' | 'trust_equation' | 'export_bridge' | 'neuro_ergonomics'>('radar');
  const [copied, setCopied] = useState(false);

  // Maister Trust Equation parameters (1-10 scales)
  const [credibility, setCredibility] = useState<number>(7);
  const [reliability, setReliability] = useState<number>(8);
  const [intimacy, setIntimacy] = useState<number>(6);
  const [selfOrientation, setSelfOrientation] = useState<number>(3);

  // Soft green reading filter for sensory calm
  const [sensoryFilter, setSensoryFilter] = useState<boolean>(false);

  const selectedNode = useMemo(() => {
    return project.nodes.find(n => n.id === selectedEntityId) || project.nodes[0];
  }, [project.nodes, selectedEntityId]);

  // Calculate Maister Trust Score: (C + R + I) / S
  const trustScore = useMemo(() => {
    const denominator = Math.max(1, selfOrientation);
    const raw = (credibility + reliability + intimacy) / denominator;
    return Math.min(10, Math.max(0, raw)).toFixed(2);
  }, [credibility, reliability, intimacy, selfOrientation]);

  // Qualitative tier calculation
  const trustTier = useMemo(() => {
    const score = parseFloat(trustScore);
    if (score >= 6.5) return { name: 'Inner Ally (High Trust)', color: 'text-emerald-400', ring: 'Intimates / Core' };
    if (score >= 4.0) return { name: 'Collaborative Ally', color: 'text-amber-400', ring: 'Close Partners' };
    if (score >= 2.0) return { name: 'Verified Network', color: 'text-sky-400', ring: 'Extended Circle' };
    return { name: 'Vetting Required / High Friction', color: 'text-rose-400', ring: 'Periphery' };
  }, [trustScore]);

  // Build RapportVerse-compatible export payload
  const exportPayload = useMemo(() => {
    return {
      source: "ODEN Nexus",
      version: "1.0.0",
      exportDate: new Date().toISOString(),
      partner: "RapportVerse (https://rapprt.space)",
      topology: {
        totalEntities: project.nodes.length,
        totalRelationships: project.edges.length,
        contacts: project.nodes.map(n => ({
          id: n.id,
          name: n.label,
          category: n.type,
          description: n.description || '',
          trustMetrics: {
            credibilityScore: credibility,
            reliabilityScore: reliability,
            intimacyScore: intimacy,
            selfOrientation: selfOrientation,
            calculatedTrustQuotient: trustScore
          },
          tags: [n.type, "ODEN-Bridge"],
          connectedEntities: project.edges
            .filter(e => e.from === n.id || e.to === n.id)
            .map(e => (e.from === n.id ? e.to : e.from))
        }))
      }
    };
  }, [project.nodes, project.edges, credibility, reliability, intimacy, selfOrientation, trustScore]);

  const handleCopyPayload = () => {
    navigator.clipboard.writeText(JSON.stringify(exportPayload, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleDownloadPayload = () => {
    const blob = new Blob([JSON.stringify(exportPayload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `oden-rapportverse-sync-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div 
      id="rapportverse-bridge-zone" 
      className={cn(
        "h-full flex flex-col bg-bg text-text overflow-y-auto font-mono p-4 sm:p-8 transition-colors duration-300 relative",
        sensoryFilter && "bg-[#0d1611] text-[#d6ede0]"
      )}
    >
      {/* Sensory Calm Overlay */}
      {sensoryFilter && (
        <div className="pointer-events-none fixed inset-0 bg-emerald-950/15 mix-blend-color z-10" />
      )}

      {/* Header Alignment Banner */}
      <div className="max-w-7xl mx-auto w-full mb-8">
        <div className="bg-panel border border-border rounded-3xl p-6 sm:p-8 shadow-2xl relative overflow-hidden flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <div className="w-16 h-16 rounded-2xl bg-accent/10 border border-accent/30 flex items-center justify-center text-accent flex-shrink-0 shadow-inner">
              <HeartHandshake size={34} />
            </div>
            <div>
              <div className="flex items-center gap-3 flex-wrap">
                <span className="text-[11px] font-bold uppercase tracking-[2px] bg-accent/15 text-accent border border-accent/30 px-3 py-0.5 rounded-full">
                  Partner Alignment Hub
                </span>
                <span className="text-[10px] uppercase tracking-[1.5px] text-muted flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  Sovereign Trust Bridge
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight mt-1 text-text">
                ODEN <span className="text-muted font-normal">×</span> RapportVerse
              </h1>
              <p className="text-xs sm:text-sm text-muted mt-1 max-w-2xl font-sans">
                Connecting deterministic evidentiary graphs with qualitative trust-mapping, neurodivergent-affirming communication cadences, and Maister Trust Equation algorithms.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            <button
              id="sensory-calm-toggle"
              onClick={() => setSensoryFilter(!sensoryFilter)}
              className={cn(
                "px-3.5 py-2 rounded-xl text-xs font-bold border transition-all flex items-center gap-2",
                sensoryFilter 
                  ? "bg-emerald-500/20 border-emerald-500/50 text-emerald-300" 
                  : "bg-surface border-border text-muted hover:text-text"
              )}
              title="Toggle sensory calm soft green palette for reading ease"
            >
              <Eye size={14} />
              {sensoryFilter ? 'Sensory Calm Active' : 'Sensory Calm'}
            </button>
            <a
              id="external-rapportverse-btn"
              href="https://rapprt.space"
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 rounded-xl bg-accent text-bg font-bold text-xs uppercase tracking-wider flex items-center gap-2 hover:opacity-90 shadow-lg transition-all"
            >
              <span>rapprt.space</span>
              <ExternalLink size={13} />
            </a>
          </div>
        </div>

        {/* Sub-Tabs Navigation */}
        <div className="flex items-center gap-2 mt-6 border-b border-border pb-3 overflow-x-auto">
          {[
            { id: 'radar', label: 'Trust Orbit Radar', icon: Compass },
            { id: 'trust_equation', label: 'Trust Equation Calculator', icon: Sliders },
            { id: 'neuro_ergonomics', label: 'Neurodiversity & Empathy', icon: BrainCircuit },
            { id: 'export_bridge', label: 'Topology Sync & Export', icon: Share2 }
          ].map(tab => {
            const Icon = tab.icon;
            const isActive = activeSubTab === tab.id;
            return (
              <button
                key={tab.id}
                id={`rapportverse-subtab-${tab.id}`}
                onClick={() => setActiveSubTab(tab.id as any)}
                className={cn(
                  "px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-all whitespace-nowrap",
                  isActive
                    ? "bg-accent/15 text-accent border border-accent/30 shadow-sm"
                    : "text-muted hover:text-text hover:bg-white/5"
                )}
              >
                <Icon size={14} />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Content Area */}
      <div className="max-w-7xl mx-auto w-full pb-16">
        {/* TAB 1: RADAR ORBITS */}
        {activeSubTab === 'radar' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left: Interactive Radial Radar */}
            <div className="lg:col-span-8 bg-panel border border-border rounded-3xl p-6 sm:p-8 flex flex-col items-center justify-center relative min-h-[480px]">
              <div className="absolute top-6 left-6 text-xs text-muted uppercase font-bold tracking-widest flex items-center gap-2">
                <Radio size={14} className="text-accent animate-pulse" />
                Concentric Trust Orbit Projection
              </div>

              {/* SVG Radar Visualizer */}
              <svg viewBox="0 0 400 400" className="w-full max-w-[380px] h-auto my-4 select-none">
                {/* Concentric Trust Orbit Rings */}
                <circle cx="200" cy="200" r="170" fill="none" stroke="#262626" strokeWidth="1" strokeDasharray="4 4" />
                <circle cx="200" cy="200" r="125" fill="none" stroke="#333333" strokeWidth="1" />
                <circle cx="200" cy="200" r="80" fill="none" stroke="#444444" strokeWidth="1" />
                <circle cx="200" cy="200" r="35" fill="rgba(245, 158, 11, 0.08)" stroke="#f59e0b" strokeWidth="1.5" />

                {/* Radar Grid Axes */}
                <line x1="200" y1="20" x2="200" y2="380" stroke="#1f1f1f" strokeWidth="1" />
                <line x1="20" y1="200" x2="380" y2="200" stroke="#1f1f1f" strokeWidth="1" />

                {/* Orbit Tier Labels */}
                <text x="204" y="50" fill="#666666" fontSize="9" letterSpacing="1">PERIPHERY</text>
                <text x="204" y="95" fill="#888888" fontSize="9" letterSpacing="1">NETWORK</text>
                <text x="204" y="140" fill="#aaaaaa" fontSize="9" letterSpacing="1">ALLIES</text>
                <text x="204" y="185" fill="#f59e0b" fontSize="8" fontWeight="bold" letterSpacing="1">INTIMATES</text>

                {/* Center Observer / Investigator Anchor */}
                <circle cx="200" cy="200" r="8" fill="#f59e0b" stroke="#0a0a0a" strokeWidth="2" />
                <circle cx="200" cy="200" r="3" fill="#ffffff" />

                {/* Render Mapped Case Nodes on Concentric Rings */}
                {project.nodes.slice(0, 16).map((node, i) => {
                  // Distribute on radial angles
                  const count = Math.min(16, project.nodes.length);
                  const angle = (i / count) * 2 * Math.PI - Math.PI / 2;
                  
                  // Distance based on node index or type
                  const baseRadius = node.type === 'victim' || node.type === 'witness' ? 75 :
                                     node.type === 'institution' ? 120 :
                                     node.type === 'suspect' ? 160 : 100;
                  const radius = baseRadius + ((i % 3) * 12 - 6);

                  const nx = 200 + radius * Math.cos(angle);
                  const ny = 200 + radius * Math.sin(angle);
                  const isSelected = node.id === selectedEntityId;

                  return (
                    <g 
                      key={node.id} 
                      className="cursor-pointer transition-transform hover:scale-110"
                      onClick={() => {
                        setSelectedEntityId(node.id);
                        onSelectNode(node.id);
                      }}
                    >
                      {/* Connecting Strut to center */}
                      {isSelected && (
                        <line 
                          x1="200" y1="200" x2={nx} y2={ny} 
                          stroke="#f59e0b" strokeWidth="1.5" strokeDasharray="3 3"
                        />
                      )}
                      
                      <circle 
                        cx={nx} cy={ny} 
                        r={isSelected ? 10 : 7} 
                        fill={isSelected ? '#f59e0b' : '#222222'} 
                        stroke={isSelected ? '#ffffff' : '#555555'} 
                        strokeWidth={isSelected ? 2 : 1} 
                      />
                      <text 
                        x={nx} y={ny + 16} 
                        fill={isSelected ? '#fbbf24' : '#888888'} 
                        fontSize="9" 
                        textAnchor="middle" 
                        fontWeight={isSelected ? 'bold' : 'normal'}
                      >
                        {node.label.slice(0, 12)}
                      </text>
                    </g>
                  );
                })}
              </svg>

              <div className="text-[11px] text-muted flex items-center gap-4 text-center mt-2">
                <span>Click any radar entity to inspect qualitative trust metrics</span>
              </div>
            </div>

            {/* Right: Selected Node Details & Rapport Context */}
            <div className="lg:col-span-4 space-y-4">
              <div className="bg-panel border border-border rounded-3xl p-6 shadow-xl space-y-4">
                <div className="flex items-center justify-between border-b border-border pb-3">
                  <span className="text-xs font-bold uppercase text-muted tracking-wider">Entity Focus</span>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-surface border border-border text-accent uppercase">
                    {selectedNode?.type || 'entity'}
                  </span>
                </div>

                <div>
                  <h3 className="text-lg font-bold text-text">{selectedNode?.label || 'No Node Selected'}</h3>
                  <p className="text-xs text-muted mt-1 line-clamp-3">
                    {selectedNode?.description || 'No description assigned in active evidentiary ledger.'}
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-surface border border-border space-y-2">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-muted">Trust Placement</div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-muted">Calculated Tier:</span>
                    <span className={cn("text-xs font-bold", trustTier.color)}>{trustTier.name}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-muted">Radar Orbit:</span>
                    <span className="text-xs font-bold text-text">{trustTier.ring}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-muted">Quotient:</span>
                    <span className="text-sm font-black text-accent">{trustScore} / 10</span>
                  </div>
                </div>

                <div className="pt-2 flex flex-col gap-2">
                  <button
                    onClick={() => setActiveSubTab('trust_equation')}
                    className="w-full py-2.5 rounded-xl bg-surface hover:bg-white/5 border border-border text-xs font-bold text-text flex items-center justify-center gap-2 transition-all"
                  >
                    <Sliders size={14} className="text-accent" />
                    Adjust Trust Equation
                  </button>
                  <button
                    onClick={() => {
                      ui.setActiveTab('map');
                      ui.setSelectedNodeIds(new Set([selectedNode.id]));
                    }}
                    className="w-full py-2.5 rounded-xl bg-accent/15 hover:bg-accent/20 border border-accent/30 text-xs font-bold text-accent flex items-center justify-center gap-2 transition-all"
                  >
                    <ArrowRight size={14} />
                    Locate on Spatial Map
                  </button>
                </div>
              </div>

              {/* RapportVerse Philosophy Quote */}
              <div className="bg-surface/50 border border-border/80 rounded-3xl p-5 text-xs text-muted space-y-2">
                <div className="flex items-center gap-2 text-accent font-bold uppercase text-[10px] tracking-wider">
                  <Sparkles size={12} />
                  RapportVerse Alignment
                </div>
                <p className="italic leading-relaxed font-sans">
                  "Build connections that matter, not just contacts. See your network clearly and nurture trusted allies through transparent, consent-first intelligence."
                </p>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: TRUST EQUATION CALCULATOR */}
        {activeSubTab === 'trust_equation' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-8 bg-panel border border-border rounded-3xl p-6 sm:p-8 space-y-6">
              <div className="flex items-center justify-between border-b border-border pb-4">
                <div>
                  <h2 className="text-lg font-bold text-text">David Maister's Universal Trust Equation</h2>
                  <p className="text-xs text-muted font-sans">
                    Quantifying qualitative relationship fidelity: <span className="font-mono text-accent">T = (Credibility + Reliability + Intimacy) / Self-Orientation</span>
                  </p>
                </div>
                <div className="text-right">
                  <div className="text-3xl font-black text-accent">{trustScore}</div>
                  <div className="text-[10px] uppercase tracking-wider text-muted">Trust Quotient</div>
                </div>
              </div>

              {/* Sliders Grid */}
              <div className="space-y-6 pt-2">
                {/* 1. Credibility */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-text flex items-center gap-2">
                      <Shield size={14} className="text-sky-400" />
                      Credibility (Words & Evidence Accuracy)
                    </span>
                    <span className="font-mono text-sky-400 font-bold">{credibility} / 10</span>
                  </div>
                  <input
                    type="range" min="1" max="10" value={credibility}
                    onChange={(e) => setCredibility(Number(e.target.value))}
                    className="w-full accent-sky-400 cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-muted">
                    <span>Unverified claims</span>
                    <span>Rigorous, verifiable truth</span>
                  </div>
                </div>

                {/* 2. Reliability */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-text flex items-center gap-2">
                      <CheckCircle2 size={14} className="text-emerald-400" />
                      Reliability (Actions & Consistency)
                    </span>
                    <span className="font-mono text-emerald-400 font-bold">{reliability} / 10</span>
                  </div>
                  <input
                    type="range" min="1" max="10" value={reliability}
                    onChange={(e) => setReliability(Number(e.target.value))}
                    className="w-full accent-emerald-400 cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-muted">
                    <span>Erratic or unpredictable</span>
                    <span>Flawless execution follow-through</span>
                  </div>
                </div>

                {/* 3. Intimacy */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-text flex items-center gap-2">
                      <HeartHandshake size={14} className="text-amber-400" />
                      Intimacy (Emotional Safety & Candor)
                    </span>
                    <span className="font-mono text-amber-400 font-bold">{intimacy} / 10</span>
                  </div>
                  <input
                    type="range" min="1" max="10" value={intimacy}
                    onChange={(e) => setIntimacy(Number(e.target.value))}
                    className="w-full accent-amber-400 cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-muted">
                    <span>Defensive / Guarded</span>
                    <span>High psychological safety</span>
                  </div>
                </div>

                {/* 4. Self-Orientation (Denominator) */}
                <div className="space-y-2 p-4 rounded-2xl bg-rose-950/20 border border-rose-900/40">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-rose-300 flex items-center gap-2">
                      <Zap size={14} className="text-rose-400" />
                      Self-Orientation (Ego & Ulterior Motives - Denominator)
                    </span>
                    <span className="font-mono text-rose-400 font-bold">{selfOrientation} / 10</span>
                  </div>
                  <input
                    type="range" min="1" max="10" value={selfOrientation}
                    onChange={(e) => setSelfOrientation(Number(e.target.value))}
                    className="w-full accent-rose-500 cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-rose-300/70">
                    <span>1 = Completely mission/other-focused</span>
                    <span>10 = Purely extractive / high self-interest</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Metric Explanation & Qualitative Verdict */}
            <div className="lg:col-span-4 space-y-4">
              <div className="bg-panel border border-border rounded-3xl p-6 space-y-4">
                <h3 className="text-sm font-bold uppercase tracking-wider text-muted border-b border-border pb-2">
                  Qualitative Assessment
                </h3>
                <div className="p-4 rounded-2xl bg-surface border border-border space-y-2">
                  <div className="text-xs text-muted">Overall Alignment:</div>
                  <div className={cn("text-lg font-black", trustTier.color)}>{trustTier.name}</div>
                  <p className="text-xs text-muted font-sans leading-relaxed">
                    {parseFloat(trustScore) > 5.0
                      ? "High trust quotient. Low self-orientation amplifies credibility and creates durable alliance resilience."
                      : "Caution indicated. High self-orientation severely degrades trust, even when individual credibility is elevated."}
                  </p>
                </div>

                <div className="space-y-2 text-xs text-muted font-sans">
                  <div className="font-bold text-text">The Asymmetry Principle:</div>
                  <p>
                    Trust builds through consistent increments over months, but collapses abruptly upon single acts of deception.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: NEURODIVERSITY & ERGONOMICS */}
        {activeSubTab === 'neuro_ergonomics' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="bg-panel border border-border rounded-3xl p-6 space-y-4">
              <div className="w-10 h-10 rounded-xl bg-accent/10 border border-accent/30 flex items-center justify-center text-accent">
                <BrainCircuit size={20} />
              </div>
              <h3 className="text-base font-bold text-text">Double Empathy Framework</h3>
              <p className="text-xs text-muted leading-relaxed font-sans">
                Communication breakdowns across neurotypes are bidirectional rather than deficits. Mutual contextual transparency eliminates assumption bias in investigation interviews.
              </p>
            </div>

            <div className="bg-panel border border-border rounded-3xl p-6 space-y-4">
              <div className="w-10 h-10 rounded-xl bg-sky-500/10 border border-sky-500/30 flex items-center justify-center text-sky-400">
                <Layers size={20} />
              </div>
              <h3 className="text-base font-bold text-text">Object Permanence & Cadences</h3>
              <p className="text-xs text-muted leading-relaxed font-sans">
                Complex timeline investigations create cognitive overload. RapportVerse visual orbits restore object permanence for long-term relational tracking without moral guilt.
              </p>
            </div>

            <div className="bg-panel border border-border rounded-3xl p-6 space-y-4">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                <Eye size={20} />
              </div>
              <h3 className="text-base font-bold text-text">Sensory Ergonomics</h3>
              <p className="text-xs text-muted leading-relaxed font-sans">
                Low-stimulation dark palettes and customizable soft-green overlays prevent visual fatigue during prolonged data triage and evidentiary cross-examination.
              </p>
            </div>
          </div>
        )}

        {/* TAB 4: TOPOLOGY SYNC & EXPORT */}
        {activeSubTab === 'export_bridge' && (
          <div className="bg-panel border border-border rounded-3xl p-6 sm:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-border pb-4">
              <div>
                <h2 className="text-lg font-bold text-text">RapportVerse Sovereign Sync Pipeline</h2>
                <p className="text-xs text-muted font-sans">
                  Export case entity topologies directly into RapportVerse's visualizer format with verified trust parameters.
                </p>
              </div>
              <div className="flex items-center gap-3">
                <button
                  id="copy-rapportverse-payload-btn"
                  onClick={handleCopyPayload}
                  className="px-4 py-2 rounded-xl bg-surface border border-border text-xs font-bold hover:bg-white/5 transition-all flex items-center gap-2 text-text"
                >
                  <Share2 size={13} className="text-accent" />
                  {copied ? 'Copied to Clipboard!' : 'Copy JSON'}
                </button>
                <button
                  id="download-rapportverse-payload-btn"
                  onClick={handleDownloadPayload}
                  className="px-4 py-2 rounded-xl bg-accent text-bg text-xs font-bold hover:opacity-90 transition-all flex items-center gap-2"
                >
                  <Download size={13} />
                  Download Payload
                </button>
              </div>
            </div>

            {/* JSON Schema Preview */}
            <div className="space-y-2">
              <div className="text-xs font-bold uppercase text-muted tracking-wider flex items-center gap-2">
                <FileJson size={14} className="text-accent" />
                Live Topology Synchronization Preview
              </div>
              <pre className="p-4 rounded-2xl bg-black/80 border border-border/80 text-[11px] font-mono text-emerald-400/90 overflow-x-auto max-h-[360px] leading-relaxed">
                {JSON.stringify(exportPayload, null, 2)}
              </pre>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default RapportVerseBridge;
