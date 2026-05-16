import React from 'react';
import { Terminal, Clock, ChevronDown, ChevronRight, Activity, AlertCircle, Check, Copy } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { ProjectData } from '../../../shared/types';
import { AILog } from '../../../shared/services/geminiService';
import { cn } from '../../../shared/lib/utils';

interface DiagnosticsSettingsProps {
  project: ProjectData;
  setProject: (project: ProjectData) => void;
  logs: AILog[];
  expandedLogId: string | null;
  setExpandedLogId: (id: string | null) => void;
  handleCopy: (text: string, id: string) => void;
  copiedId: string | null;
}

export default function DiagnosticsSettings({
  project,
  setProject,
  logs,
  expandedLogId,
  setExpandedLogId,
  handleCopy,
  copiedId
}: DiagnosticsSettingsProps) {
  return (
    <div className="w-full h-full p-8 flex flex-col space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500 overflow-hidden">

      {/* Analytics */}
      <section className="space-y-4">
        <div className="flex items-center gap-3">
          <Activity size={18} className="text-accent" />
          <h3 className="text-[14px] font-bold uppercase tracking-widest text-text">Vemetric Analytics & Transparency</h3>
        </div>
        <div className="p-6 bg-panel border border-border rounded-3xl flex items-center justify-between">
          <div className="max-w-xl">
            <h4 className="text-[13px] font-bold text-text mb-1 uppercase tracking-tight">Enable Anonymous Telemetry</h4>
            <p className="text-[11px] text-muted leading-relaxed">Help improve the platform by sending anonymous usage data. No personal investigation data is ever included.</p>
          </div>
          <button
            onClick={() => setProject({ ...project, settings: { ...project.settings, analyticsEnabled: !project.settings.analyticsEnabled } })}
            className={cn("flex items-center gap-2 px-4 py-2 rounded-lg font-bold text-[10px] uppercase tracking-widest transition-all", project.settings.analyticsEnabled ? "bg-accent text-bg" : "bg-bg text-muted")}
          >
            {project.settings.analyticsEnabled ? <Check size={14} /> : 'Disabled'}
          </button>
        </div>
      </section>


      <div className="flex items-center justify-between mb-4 flex-shrink-0">
        <div>
          <h3 className="text-[16px] font-bold text-text uppercase tracking-widest">Diagnostic Ledger</h3>
          <p className="text-[11px] text-muted">Real-time stream of Nexus Engine operations, AI reasoning, and system events.</p>
        </div>
        <div className="flex items-center gap-4">
          <button
            onClick={() => setProject({
              ...project,
              settings: {
                ...project.settings,
                diagnosticsEnabled: !project.settings.diagnosticsEnabled
              }
            })}
            className={cn(
              "flex items-center gap-2 px-4 py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all",
              project.settings.diagnosticsEnabled ? "bg-accent text-bg shadow-lg shadow-accent/20" : "bg-surface border border-border text-muted"
            )}
          >
            <Terminal size={14} />
            {project.settings.diagnosticsEnabled ? 'Verbose Logs Active' : 'Enable Verbose Console'}
          </button>
          <div className="text-[10px] text-muted font-mono uppercase tracking-widest px-3 py-1 bg-surface border border-border rounded-full">
            System Health | 20 Logs Max
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-hidden min-h-0">
        {logs.length === 0 ? (
          <div className="w-full h-full flex flex-col items-center justify-center text-muted opacity-40 border-2 border-dashed border-border rounded-2xl">
            <Clock size={48} className="mb-4" />
            <p className="text-[14px] font-mono uppercase tracking-widest font-bold">No operations recorded this session</p>
            <p className="text-[10px] mt-2 uppercase tracking-[0.2em] opacity-40">Nexus Engine is idle | Waiting for activity</p>
          </div>
        ) : (
          <div className="h-full overflow-y-auto pr-2 custom-scrollbar space-y-4">
            {logs.map((log) => (
              <div key={log.id} className="border border-border rounded-xl bg-panel overflow-hidden shadow-sm hover:shadow-md transition-shadow">
                <button
                  onClick={() => setExpandedLogId(expandedLogId === log.id ? null : log.id)}
                  className="w-full flex items-center justify-between p-4 bg-panel hover:bg-bg/50 transition-colors"
                >
                  <div className="flex items-center gap-4 text-left">
                    {expandedLogId === log.id ? <ChevronDown size={14} className="text-muted" /> : <ChevronRight size={14} className="text-muted" />}
                    <div>
                      <div className="flex items-center gap-2">
                        <span className={`w-2 h-2 rounded-full ${log.error ? 'bg-[#a04040]' : log.response ? 'bg-[#40a080]' : 'bg-accent animate-pulse'}`} />
                        <h3 className="font-mono text-[12px] font-bold uppercase tracking-wider">{log.service}</h3>
                      </div>
                      <p className="text-[10px] text-muted font-mono mt-1">
                        {new Date(log.timestamp).toLocaleTimeString()} | {log.prompt.length} bytes prompt
                      </p>
                    </div>
                  </div>
                  {log.error && <AlertCircle size={14} className="text-[#a04040]" />}
                </button>

                <AnimatePresence>
                  {expandedLogId === log.id && (
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: 'auto' }}
                      exit={{ height: 0 }}
                      className="overflow-hidden border-t border-border"
                    >
                      <div className="p-4 space-y-4">
                        <section>
                          <div className="flex items-center justify-between mb-2">
                            <h4 className="text-[10px] font-bold text-muted uppercase tracking-widest">Trace Detail / Context</h4>
                            <button
                              onClick={() => handleCopy(log.prompt, `${log.id}-prompt`)}
                              className="text-muted hover:text-accent p-1 transition-colors"
                            >
                              {copiedId === `${log.id}-prompt` ? <Check size={14} /> : <Copy size={14} />}
                            </button>
                          </div>
                          <pre className="p-3 bg-bg text-[11px] font-mono text-muted/80 rounded-lg overflow-x-auto whitespace-pre-wrap border border-border/50 max-h-64">
                            {log.prompt}
                          </pre>
                        </section>

                        <section>
                          <div className="flex items-center justify-between mb-2">
                            <h4 className="text-[10px] font-bold text-muted uppercase tracking-widest">Response Output</h4>
                            <button
                              onClick={() => log.response && handleCopy(log.response, `${log.id}-res`)}
                              className="text-muted hover:text-accent p-1 transition-colors"
                              disabled={!log.response}
                            >
                              {copiedId === `${log.id}-res` ? <Check size={14} /> : <Copy size={14} />}
                            </button>
                          </div>
                          {log.error ? (
                            <div className="p-3 bg-[#a04040]/10 border border-[#a04040]/20 rounded-lg text-[#a04040] text-[11px] font-mono">
                              {log.error}
                            </div>
                          ) : log.response ? (
                            <pre className="p-3 bg-bg text-[11px] font-mono text-accent/80 rounded-lg overflow-x-auto whitespace-pre-wrap border border-border/50 max-h-64">
                              {log.response}
                            </pre>
                          ) : (
                            <div className="p-3 text-[11px] font-mono text-muted italic animate-pulse">
                              Awaiting response...
                            </div>
                          )}
                        </section>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
