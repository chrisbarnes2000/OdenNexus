import React from 'react';
import { X } from 'lucide-react';
import { Proposal, ProjectData } from '../../types';
import { COLORS, getNodeColor } from '../../constants';

interface ProposalEditModalProps {
  proposal: Proposal | null;
  onClose: () => void;
  onSave: (proposal: Proposal) => void;
  setProposal: (proposal: Proposal | null) => void;
}

export default function ProposalEditModal({
  proposal,
  onClose,
  onSave,
  setProposal
}: ProposalEditModalProps) {
  if (!proposal) return null;

  return (
    <div className="fixed inset-0 bg-bg/80 backdrop-blur-sm flex items-center justify-center z-[100] p-4">
      <div className="bg-panel border border-border rounded-xl shadow-2xl w-full max-w-md overflow-hidden">
        <div className="p-4 border-b border-border bg-surface flex items-center justify-between">
          <h3 className="text-[14px] font-bold uppercase tracking-wider">Edit Proposal</h3>
          <button onClick={onClose} className="text-muted hover:text-text">
            <X size={18} />
          </button>
        </div>
        <div className="p-6 space-y-4">
          {proposal.type === 'create_node' && (
            <>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] uppercase text-muted font-bold mb-1">Label</label>
                  <input 
                    className="w-full bg-bg border border-border rounded px-3 py-2 text-[13px] outline-none focus:border-accent"
                    value={proposal.data.label || ''}
                    onChange={e => setProposal({ ...proposal, data: { ...proposal.data, label: e.target.value } })}
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase text-muted font-bold mb-1">Node Type</label>
                  <div className="relative flex items-center">
                    <div 
                      className="absolute left-2 w-2 h-2 rounded-full pointer-events-none" 
                      style={{ backgroundColor: getNodeColor(proposal.data.type) }} 
                    />
                    <select 
                      className="w-full bg-bg border border-border rounded pl-6 pr-2 py-2 text-[13px] outline-none focus:border-accent appearance-none"
                      value={proposal.data.type || ''}
                      onChange={e => setProposal({ ...proposal, data: { ...proposal.data, type: e.target.value } })}
                    >
                      {Object.keys(COLORS).map(t => <option key={t} value={t}>{t.toUpperCase()}</option>)}
                    </select>
                  </div>
                </div>
              </div>
              <div>
                <label className="block text-[10px] uppercase text-muted font-bold mb-1">Description</label>
                <textarea 
                  className="w-full bg-bg border border-border rounded px-3 py-2 text-[13px] outline-none focus:border-accent min-h-[100px]"
                  value={proposal.data.description || ''}
                  onChange={e => setProposal({ ...proposal, data: { ...proposal.data, description: e.target.value } })}
                />
              </div>
              <div>
                <label className="block text-[10px] uppercase text-muted font-bold mb-1">Blueprint Phase</label>
                <select 
                  className="w-full bg-bg border border-border rounded px-3 py-2 text-[13px] outline-none focus:border-accent"
                  value={proposal.data.phaseId || ''}
                  onChange={e => setProposal({ ...proposal, data: { ...proposal.data, phaseId: e.target.value } })}
                >
                  <option value="">No Phase</option>
                  <option value="ph1">Phase 1: Definition</option>
                  <option value="ph2">Phase 2: Controllers</option>
                  <option value="ph3">Phase 3: Expected Records</option>
                  <option value="ph4">Phase 4: Request Log</option>
                  <option value="ph5">Phase 5: Gap Analysis</option>
                  <option value="ph6">Phase 6: Anchors</option>
                </select>
              </div>
            </>
          )}
          {/* Add more type-specific editors as needed */}
          <div className="pt-4">
            <button 
              className="btn btn-p w-full py-3 bg-accent text-bg font-bold rounded-lg hover:bg-accent/90 transition-all shadow-lg"
              onClick={() => onSave(proposal)}
            >
              SAVE CHANGES
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
