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
  Fingerprint
} from 'lucide-react';
import { motion } from 'motion/react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

import pkg from '../../../package.json';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function QuickStart() {
  const version = pkg.version;

  return (
    <div className="h-full w-full overflow-y-auto custom-scrollbar bg-bg selection:bg-accent/30 selection:text-text">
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
                   <h1 className="text-[32px] font-serif tracking-tight leading-none mb-1 text-text">Investigative Methodology</h1>
                   <div className="text-[11px] font-bold uppercase tracking-[4px] text-muted opacity-60">ODEN | Operational Data Extraction Nexus</div>
                </div>
             </div>
             <p className="text-[15px] text-muted font-serif leading-relaxed max-w-2xl">
                ODEN is a structural intelligence platform designed for tracing <strong>complex histories</strong>, 
                <strong>genealogical voids</strong>, and <strong>institutional silences</strong>. It is built to map the context 
                around events — identifying not just what is in the record, but where the record remains silent.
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
             <div className="flex items-center gap-6">
                <div className="flex items-center gap-2"><Globe size={12} /> Local-First Privacy</div>
                <div id="system-version-tag" className="flex items-center gap-2">
                   <Plus size={12} /> Version v{version}
                </div>
             </div>
             <div className="flex items-center gap-2 group cursor-default">
                <div className="w-1.5 h-1.5 rounded-full bg-accent/40 group-hover:bg-accent transition-colors" />
                <span className="opacity-70 group-hover:opacity-100 transition-opacity whitespace-nowrap">Designed for High-Complexity Investigation</span>
             </div>
          </footer>
       </div>
    </div>
  );
}
