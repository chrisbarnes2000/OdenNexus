import React from 'react';
import { Sparkles, Activity, Key, RefreshCw, Eye, EyeOff } from 'lucide-react';
import { ProjectData } from '../../../shared/types';
import { cn } from '../../../shared/lib/utils';
import { keyManager } from '../../../shared/services/ai/KeyManager';
import { executeTransaction } from '../../../shared/lib/transactionUtils';

interface IntelligenceSettingsProps {
  project: ProjectData;
  setProject: React.Dispatch<React.SetStateAction<ProjectData>>;
  setToast: (toast: { message: string, type: 'success' | 'error' } | null) => void;
  tempApiKey: string;
  setTempApiKey: (key: string) => void;
  toggleAI: () => void;
}

export default function IntelligenceSettings({
  project,
  setProject,
  setToast,
  tempApiKey,
  setTempApiKey,
  toggleAI
}: IntelligenceSettingsProps) {
  return (
    <div className="w-full h-full p-8 overflow-y-auto custom-scrollbar space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
      {/* Global AI Toggle */}
      <section className="space-y-4">
         <div className="flex items-center gap-3">
            <Sparkles size={18} className="text-accent" />
            <h3 className="text-[14px] font-bold uppercase tracking-widest text-text">Intelligent Nexus Control</h3>
         </div>
         <div className="p-6 bg-surface border border-border rounded-3xl flex items-center justify-between group hover:border-accent/30 transition-all">
            <div className="max-w-xl">
               <h4 className="text-[13px] font-bold text-text mb-1 uppercase tracking-tight">Global AI Extraction & Synthesis</h4>
               <p className="text-[11px] text-muted leading-relaxed">
                  When disabled, ODEN will block all calls to Gemini APIs. This prevents Smart Import, Case Briefings, 
                  Structural Synthesis, and Contradiction Scans from functioning. Use this for 100% manual investigations or strict privacy requirements.
               </p>
            </div>
            <button 
              onClick={toggleAI}
              className={cn(
                "flex items-center gap-3 px-6 py-3 rounded-2xl font-bold text-[11px] uppercase tracking-widest transition-all shadow-lg",
                project.settings.isAIEnabled ? "bg-accent text-bg" : "bg-bg border border-border text-muted"
              )}
            >
              {project.settings.isAIEnabled ? <><Eye size={14} /> AI Active</> : <><EyeOff size={14} /> AI Dormant</>}
            </button>
         </div>
      </section>

      {/* Monthly Budget Overview */}
      {project.settings.isAIEnabled && (
        <section className="space-y-6">
          <div className="flex items-center gap-3">
            <Activity size={18} className="text-accent" />
            <h3 className="text-[14px] font-bold uppercase tracking-widest text-text mb-1">Operational Budget</h3>
          </div>
          <div className="p-6 bg-surface border border-border rounded-3xl space-y-6">
            <div className="flex items-center justify-between">
              <p className="text-[11px] text-muted max-w-xl">
                Monitors real-time API expenditure across the Gemini nexus. This encompasses tokenization for document ingestion 
                and output synthesis for analytical proposals. Hard limits prevent budget overruns while usage metrics 
                help audit the unit economics of your investigation.
              </p>
              <div className="flex items-center gap-6 text-right">
                <div className="flex flex-col items-end">
                  <span className="text-[18px] font-mono font-bold text-accent">${(project.settings?.budget?.currentUSD || 0).toFixed(2)}</span>
                  <span className="text-[8px] text-muted uppercase font-bold tracking-widest">Monthly spend</span>
                </div>
                <div className="flex flex-col items-end border-l border-border pl-6">
                  <span className="text-[18px] font-mono font-bold text-text">${(project.settings?.budget?.monthlyLimitUSD || 0).toFixed(1)}</span>
                  <span className="text-[8px] text-muted uppercase font-bold tracking-widest">Hard limit</span>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <div className="w-full h-3 bg-bg border border-border rounded-full overflow-hidden flex">
                <div 
                  className={cn(
                    "h-full transition-all duration-500",
                    project.settings?.budget?.hardCapReached ? "bg-[#a04040]" : "bg-accent"
                  )}
                  style={{ width: `${Math.min(100, ((project.settings?.budget?.currentUSD || 0) / (project.settings?.budget?.monthlyLimitUSD || 1)) * 100)}%` }}
                />
              </div>
              <div className="flex justify-between text-[9px] font-bold uppercase tracking-tighter text-muted">
                <span>Usage: {Math.round(((project.settings?.budget?.currentUSD || 0) / (project.settings?.budget?.monthlyLimitUSD || 1)) * 100)}%</span>
                <span>Next Reset: {project.settings?.budget?.lastResetDate ? new Date(new Date(project.settings.budget.lastResetDate).setMonth(new Date(project.settings.budget.lastResetDate).getMonth() + 1)).toLocaleDateString() : 'N/A'}</span>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* API Key Management (BYOK) */}
      {project.settings.isAIEnabled && (
        <section className="space-y-4">
           <div className="flex items-center gap-3">
              <Key size={18} className="text-accent" />
              <h3 className="text-[14px] font-bold uppercase tracking-widest text-text">Identity & Auth (BYOK)</h3>
           </div>
           <div className="p-6 bg-surface border border-border rounded-3xl space-y-6 group hover:border-accent/30 transition-all">
              <div className="flex items-center justify-between">
                 <div className="max-w-xl">
                    <h4 className="text-[13px] font-bold text-text mb-1 uppercase tracking-tight">Your Gemini API Key</h4>
                    <p className="text-[11px] text-muted leading-relaxed">
                       Provide your own key to remove monthly limits and use your own Google AI Studio quota. 
                       Key is encrypted locally in your browser and never leaves this session.
                    </p>
                 </div>
                 <div className="flex items-center gap-4">
                    <div className="relative">
                      <input 
                        type="password"
                        placeholder="PASTE KEY TO OVERRIDE LIMITS..."
                        value={tempApiKey}
                        onChange={(e) => setTempApiKey(e.target.value)}
                        className="bg-bg border border-border pl-10 pr-4 py-2 rounded-xl font-mono text-[11px] w-80 focus:border-accent outline-none transition-all placeholder:text-[9px]"
                      />
                      <Key className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" size={14} />
                    </div>
                    <button 
                      onClick={async () => {
                        if (!tempApiKey.trim()) {
                          keyManager.clearKey();
                          setProject(prev => executeTransaction(
                            prev,
                            p => ({ ...p, settings: { ...p.settings, customGeminiApiKey: '' } }),
                            'manual',
                            'Cleared custom Gemini API Key'
                          ));
                          setToast({ message: 'API key cleared. System limits restored.', type: 'success' });
                          return;
                        }
                        await keyManager.setKey(tempApiKey);
                        setProject(prev => executeTransaction(
                          prev,
                          p => ({ ...p, settings: { ...p.settings, customGeminiApiKey: tempApiKey, isApiKeyEncrypted: true } } as any),
                          'manual',
                          'Updated custom Gemini API Key'
                        ));
                        setToast({ message: 'API Key encrypted and active. Budget limits bypassed.', type: 'success' });
                      }}
                      className="bg-accent text-bg px-5 py-2.5 rounded-xl font-bold text-[10px] uppercase tracking-widest hover:scale-105 active:scale-95 transition-all shadow-md"
                    >
                      {tempApiKey === project.settings.customGeminiApiKey ? 'Update Key' : 'Activate Key'}
                    </button>
                 </div>
              </div>
           </div>
        </section>
      )}

      {/* AI Automation & Batching */}
      {project.settings.isAIEnabled && (
        <section className="space-y-4">
           <div className="flex items-center gap-3">
              <RefreshCw size={18} className="text-accent" />
              <h3 className="text-[14px] font-bold uppercase tracking-widest text-text">Automation & Synthesis</h3>
           </div>
           <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
             <div className="p-6 bg-surface border border-border rounded-3xl flex flex-col justify-between group hover:border-accent/30 transition-all">
                <div>
                   <h4 className="text-[13px] font-bold text-text mb-1 uppercase tracking-tight">Auto-Verification Delay</h4>
                   <p className="text-[11px] text-muted leading-relaxed">
                      Delay in seconds before triggering automatic verification for synthesized document batches.
                   </p>
                </div>
                <div className="flex items-center gap-6 mt-4">
                  <div className="flex flex-col items-center">
                    <span className="text-[18px] font-mono font-bold text-accent">{project.settings.aiAutomation?.autoBatchSeconds || 0}s</span>
                  </div>
                  <input 
                    type="range" min="0" max="120" step="5"
                    value={project.settings.aiAutomation?.autoBatchSeconds || 0}
                    onChange={(e) => {
                      const value = parseInt(e.target.value);
                      setProject(prev => ({
                        ...prev,
                        settings: {
                          ...prev.settings,
                          aiAutomation: { 
                            ...(prev.settings.aiAutomation || { autoVerifyThreshold: 0.5 }), 
                            autoBatchSeconds: value 
                          }
                        }
                      }));
                    }}
                    className="flex-1 accent-accent cursor-pointer"
                  />
                </div>
             </div>

             <div className="p-6 bg-surface border border-border rounded-3xl flex flex-col justify-between group hover:border-accent/30 transition-all">
                <div>
                   <h4 className="text-[13px] font-bold text-text mb-1 uppercase tracking-tight">Intelligence Depth</h4>
                   <p className="text-[11px] text-muted leading-relaxed">
                      Limit on entities and analytical proposals identified in a single pass.
                   </p>
                </div>
                <div className="flex items-center gap-6 mt-4">
                  <div className="flex flex-col items-center">
                    <span className="text-[18px] font-mono font-bold text-accent">{project.settings.aiExtractionLimit}</span>
                  </div>
                  <input 
                    type="range" min="4" max="20" step="1"
                    value={project.settings.aiExtractionLimit}
                    onChange={(e) => {
                      const value = parseInt(e.target.value);
                      setProject(prev => ({
                        ...prev,
                        settings: { ...prev.settings, aiExtractionLimit: value }
                      }));
                    }}
                    className="flex-1 accent-accent cursor-pointer"
                  />
                </div>
             </div>
           </div>
        </section>
      )}
    </div>
  );
}
