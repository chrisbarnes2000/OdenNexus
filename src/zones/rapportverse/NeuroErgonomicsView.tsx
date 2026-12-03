import React from 'react';
import { BrainCircuit, Layers, Eye } from 'lucide-react';

export const NeuroErgonomicsView: React.FC = () => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 font-sans">
      <div className="bg-panel border border-border rounded-3xl p-6 space-y-4">
        <div className="w-10 h-10 rounded-xl bg-accent/10 border border-accent/30 flex items-center justify-center text-accent">
          <BrainCircuit size={20} />
        </div>
        <h3 className="text-base font-bold text-text">Double Empathy Framework</h3>
        <p className="text-xs text-muted leading-relaxed">
          Communication breakdowns across neurotypes are bidirectional rather than deficits. Mutual contextual transparency eliminates assumption bias in investigation interviews.
        </p>
      </div>

      <div className="bg-panel border border-border rounded-3xl p-6 space-y-4">
        <div className="w-10 h-10 rounded-xl bg-sky-500/10 border border-sky-500/30 flex items-center justify-center text-sky-400">
          <Layers size={20} />
        </div>
        <h3 className="text-base font-bold text-text">Object Permanence &amp; Cadences</h3>
        <p className="text-xs text-muted leading-relaxed">
          Complex timeline investigations create cognitive overload. RapportVerse visual orbits restore object permanence for long-term relational tracking without moral guilt.
        </p>
      </div>

      <div className="bg-panel border border-border rounded-3xl p-6 space-y-4">
        <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
          <Eye size={20} />
        </div>
        <h3 className="text-base font-bold text-text">Sensory Ergonomics</h3>
        <p className="text-xs text-muted leading-relaxed">
          Low-stimulation dark palettes and customizable soft-green overlays prevent visual fatigue during prolonged data triage and evidentiary cross-examination.
        </p>
      </div>
    </div>
  );
};
