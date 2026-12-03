import React, { useState, useMemo } from 'react';
import { 
  Compass, 
  Sliders, 
  Share2, 
  BrainCircuit, 
  ExternalLink, 
  HeartHandshake, 
  Eye, 
  ArrowRight 
} from 'lucide-react';
import { ProjectData } from '../../shared/types';
import { cn } from '../../shared/lib/projectUtils';
import { executeTransaction } from '../../shared/lib/transactionUtils';
import { useMemberGate } from '../../shared/context/MemberGateContext';
import { MemberGateBanner } from '../../shared/components/governance/MemberGateBanner';
import { TrustRadarView } from './TrustRadarView';
import { TrustEquationCalculator } from './TrustEquationCalculator';
import { NeuroErgonomicsView } from './NeuroErgonomicsView';
import { TopologyExportView } from './TopologyExportView';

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
  ui,
}) => {
  const memberGate = useMemberGate();
  const [selectedEntityId, setSelectedEntityId] = useState<string>(
    project.nodes[0]?.id || ''
  );
  const [activeSubTab, setActiveSubTab] = useState<'radar' | 'trust_equation' | 'export_bridge' | 'neuro_ergonomics'>('radar');
  const [sensoryFilter, setSensoryFilter] = useState<boolean>(false);

  const selectedNode = useMemo(() => {
    return project.nodes.find(n => n.id === selectedEntityId) || project.nodes[0];
  }, [project.nodes, selectedEntityId]);

  // Maister Trust Equation parameters (1-10 scales) loaded from selectedNode.trustMetrics or defaults
  const currentMetrics = selectedNode?.trustMetrics || {
    credibility: 7,
    reliability: 8,
    intimacy: 6,
    selfOrientation: 3,
  };

  const [credibility, setCredibility] = useState<number>(currentMetrics.credibility);
  const [reliability, setReliability] = useState<number>(currentMetrics.reliability);
  const [intimacy, setIntimacy] = useState<number>(currentMetrics.intimacy);
  const [selfOrientation, setSelfOrientation] = useState<number>(currentMetrics.selfOrientation);

  // Sync local sliders when selected entity changes
  React.useEffect(() => {
    if (selectedNode?.trustMetrics) {
      setCredibility(selectedNode.trustMetrics.credibility);
      setReliability(selectedNode.trustMetrics.reliability);
      setIntimacy(selectedNode.trustMetrics.intimacy);
      setSelfOrientation(selectedNode.trustMetrics.selfOrientation);
    }
  }, [selectedEntityId, selectedNode?.trustMetrics]);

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

  const handleSaveMetrics = () => {
    if (!selectedNode) return;
    setProject(prev => executeTransaction(
      prev,
      p => ({
        ...p,
        nodes: p.nodes.map(n => n.id === selectedNode.id ? {
          ...n,
          trustMetrics: {
            credibility,
            reliability,
            intimacy,
            selfOrientation,
            updatedAt: new Date().toISOString()
          }
        } : n)
      }),
      'manual',
      `Saved Maister Trust metrics for entity: ${selectedNode.label}`
    ));
    ui.setToast?.({ message: `Trust metrics saved for ${selectedNode.label}.`, type: 'success' });
  };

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
          trustMetrics: n.trustMetrics || { credibility: 7, reliability: 8, intimacy: 6, selfOrientation: 3 },
          tags: [n.type, "ODEN-Bridge"],
          connectedEntities: project.edges
            .filter(e => e.from === n.id || e.to === n.id)
            .map(e => (e.from === n.id ? e.to : e.from))
        }))
      }
    };
  }, [project.nodes, project.edges]);

  return (
    <div 
      id="rapportverse-bridge-zone" 
      className={cn(
        "h-full flex flex-col bg-bg text-text overflow-y-auto font-mono p-4 sm:p-8 transition-colors duration-300 relative",
        sensoryFilter && "bg-[#0d1611] text-[#d6ede0]"
      )}
    >
      {sensoryFilter && (
        <div className="pointer-events-none fixed inset-0 bg-emerald-950/15 mix-blend-color z-10" />
      )}

      {/* Header Alignment Banner */}
      <div className="max-w-7xl mx-auto w-full mb-8 space-y-4">
        {!memberGate.verified && (
          <MemberGateBanner featureName="RapportVerse Community Trust Bridge" />
        )}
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
                Connecting deterministic evidentiary graphs with qualitative trust-mapping, neurodivergent-affirming communication cadences, and persisted Maister Trust Equation algorithms.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            <button
              id="sensory-calm-toggle"
              type="button"
              onClick={() => setSensoryFilter(!sensoryFilter)}
              className={cn(
                "min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-bold border transition-all flex items-center gap-2 cursor-pointer",
                sensoryFilter 
                  ? "bg-emerald-500/20 border-emerald-500/50 text-emerald-300" 
                  : "bg-surface border-border text-muted hover:text-text"
              )}
              title="Toggle sensory calm soft green palette for reading ease"
            >
              <Eye size={14} />
              <span>{sensoryFilter ? 'Sensory Calm Active' : 'Sensory Calm'}</span>
            </button>
            <a
              id="external-rapportverse-btn"
              href="https://rapprt.space"
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] px-4 py-2 rounded-xl bg-accent text-bg font-bold text-xs uppercase tracking-wider flex items-center gap-2 hover:opacity-90 shadow-lg transition-all"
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
                type="button"
                onClick={() => setActiveSubTab(tab.id as any)}
                className={cn(
                  "min-h-[44px] px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-all whitespace-nowrap cursor-pointer",
                  isActive
                    ? "bg-accent/15 text-accent border border-accent/30 shadow-sm"
                    : "text-muted hover:text-text hover:bg-white/5"
                )}
              >
                <Icon size={14} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Content Area */}
      <div className="max-w-7xl mx-auto w-full pb-16">
        {activeSubTab === 'radar' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-8">
              <TrustRadarView
                project={project}
                selectedEntityId={selectedEntityId}
                onSelectEntity={(id) => {
                  setSelectedEntityId(id);
                  onSelectNode(id);
                }}
                onSelectNodeInMap={(id) => {
                  ui.setActiveTab('map');
                  ui.setSelectedNodeIds(new Set([id]));
                }}
              />
            </div>

            <div className="lg:col-span-4 space-y-4">
              <div className="bg-panel border border-border rounded-3xl p-6 shadow-xl space-y-4 font-sans">
                <div className="flex items-center justify-between border-b border-border pb-3 font-mono">
                  <span className="text-xs font-bold uppercase text-muted tracking-wider">Entity Focus</span>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-surface border border-border text-accent uppercase">
                    {selectedNode?.type || 'entity'}
                  </span>
                </div>

                <div>
                  <h3 className="text-lg font-bold text-text font-serif">{selectedNode?.label || 'No Node Selected'}</h3>
                  <p className="text-xs text-muted mt-1 line-clamp-3">
                    {selectedNode?.description || 'No description assigned in active evidentiary ledger.'}
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-surface border border-border space-y-2 font-mono">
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

                <div className="pt-2 flex flex-col gap-2 font-mono">
                  <button
                    type="button"
                    onClick={() => setActiveSubTab('trust_equation')}
                    className="min-h-[44px] w-full py-2.5 rounded-xl bg-surface hover:bg-white/5 border border-border text-xs font-bold text-text flex items-center justify-center gap-2 transition-all cursor-pointer"
                  >
                    <Sliders size={14} className="text-accent" />
                    <span>Adjust Trust Equation</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      ui.setActiveTab('map');
                      ui.setSelectedNodeIds(new Set([selectedNode.id]));
                    }}
                    className="min-h-[44px] w-full py-2.5 rounded-xl bg-accent/15 hover:bg-accent/20 border border-accent/30 text-xs font-bold text-accent flex items-center justify-center gap-2 transition-all cursor-pointer"
                  >
                    <ArrowRight size={14} />
                    <span>Locate on Spatial Map</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeSubTab === 'trust_equation' && (
          <TrustEquationCalculator
            selectedNode={selectedNode}
            credibility={credibility}
            setCredibility={setCredibility}
            reliability={reliability}
            setReliability={setReliability}
            intimacy={intimacy}
            setIntimacy={setIntimacy}
            selfOrientation={selfOrientation}
            setSelfOrientation={setSelfOrientation}
            trustScore={trustScore}
            trustTier={trustTier}
            onSaveMetrics={handleSaveMetrics}
          />
        )}

        {activeSubTab === 'neuro_ergonomics' && <NeuroErgonomicsView />}

        {activeSubTab === 'export_bridge' && <TopologyExportView exportPayload={exportPayload} />}
      </div>
    </div>
  );
};

export default RapportVerseBridge;
