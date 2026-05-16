import React from 'react';
import { History, Download, Upload, Save, Database, Bell, AlertTriangle, ArrowLeftRight } from 'lucide-react';
import { motion } from 'motion/react';
import { ProjectData } from '../../../shared/types';
import { cn } from '../../../shared/lib/projectUtils';
import { sanitizeProject } from '../../../shared/lib/projectSanitizer';

interface PersistenceSettingsProps {
  project: ProjectData;
  setProject: (project: ProjectData) => void;
  unsavedChanges: number;
  onExport: () => void;
  onReset: () => void;
  setToast: (toast: { message: string, type: 'success' | 'error' | 'info' }) => void;
  ui: any;
}

export default function PersistenceSettings({
  project,
  setProject,
  unsavedChanges,
  onExport,
  onReset,
  setToast,
  ui
}: PersistenceSettingsProps) {
  return (
    <div className="w-full h-full p-8 overflow-y-auto custom-scrollbar space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Stats Overview */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: 'Nodes', value: project.nodes.length },
          { label: 'Edges', value: project.edges.length },
          { label: 'Sections', value: project.sections.length },
          { label: 'Docs', value: project.documents.length },
        ].map((stat, i) => (
          <div key={i} className="bg-surface border border-border p-4 rounded-xl text-center">
            <div className="text-xl font-mono font-bold text-accent">{stat.value}</div>
            <div className="text-[9px] text-muted uppercase font-bold tracking-tighter">{stat.label}</div>
          </div>
        ))}
      </div>
      
      {/* Status Card */}
      <div className={`p-6 rounded-2xl border-2 flex items-center gap-6 transition-all ${unsavedChanges > 0 ? 'bg-accent/5 border-accent/30 shadow-[0_0_40px_rgba(var(--color-accent),0.05)]' : 'bg-surface border-border opacity-70'}`}>
        <div className="w-16 h-16 rounded-full flex items-center justify-center bg-bg shadow-inner border border-border relative">
          <History size={28} className={unsavedChanges > 0 ? 'text-accent' : 'text-muted'} />
          {unsavedChanges > 0 && (
            <motion.div 
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="absolute -top-1 -right-1 w-6 h-6 bg-[#a04040] text-white text-[10px] font-bold rounded-full flex items-center justify-center border-2 border-bg"
            >
              !
            </motion.div>
          )}
        </div>
        <div className="flex-1">
          <h3 className={`text-[16px] font-bold uppercase tracking-wider mb-1 ${unsavedChanges > 0 ? 'text-text' : 'text-muted'}`}>
            {unsavedChanges > 0 ? 'Pending Unbacked Changes' : 'All Changes Exported'}
          </h3>
          <p className="text-[12px] text-muted">
            {unsavedChanges > 0 
            ? `You have ${unsavedChanges} structural updates since your last file export. We recommend downloading a backup.`
            : 'Your project is currently current with your last export.'}
          </p>
        </div>
        {unsavedChanges > 0 && (
          <button 
            onClick={onExport}
            className="bg-accent text-bg px-6 py-3 rounded-xl font-bold text-[12px] uppercase tracking-widest hover:scale-105 active:scale-95 transition-all shadow-lg"
          >
            Backup Now
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Export Card */}
        <div className="bg-panel border border-border rounded-2xl p-6 hover:shadow-xl transition-all group">
          <div className="w-12 h-12 bg-accent/10 rounded-xl flex items-center justify-center text-accent mb-4 group-hover:scale-110 transition-transform">
            <Download size={24} />
          </div>
          <h4 className="text-[14px] font-bold uppercase tracking-widest mb-2">Export .ODEN File</h4>
          <p className="text-[11px] text-muted mb-6 leading-relaxed">
            Download a complete snapshot of your investigation. This includes all nodes, edges, narrative sections, and uploaded documents.
          </p>
          <button 
            onClick={onExport}
            className="w-full bg-surface border border-border hover:border-accent hover:text-accent p-3 rounded-lg text-[11px] font-bold uppercase tracking-widest transition-all flex items-center justify-center gap-2"
          >
            <Save size={14} /> Download Snapshot
          </button>
        </div>

        {/* Import Card */}
        <div className="bg-panel border border-border rounded-2xl p-6 hover:shadow-xl transition-all group">
          <div className="w-12 h-12 bg-accent/10 rounded-xl flex items-center justify-center text-accent mb-4 group-hover:scale-110 transition-transform">
            <Upload size={24} />
          </div>
          <h4 className="text-[14px] font-bold uppercase tracking-widest mb-2">Restore Session</h4>
          <p className="text-[11px] text-muted mb-6 leading-relaxed">
            Upload an existing .ODEN file to restore your work. This will overwrite any current session data.
          </p>
          <label className="w-full bg-surface border border-border hover:border-accent hover:text-accent p-3 rounded-lg text-[11px] font-bold uppercase tracking-widest transition-all flex items-center justify-center gap-2 cursor-pointer">
            <Upload size={14} /> Select File
            <input 
              type="file" 
              className="hidden" 
              accept=".oden,.json"
              onChange={e => {
                const file = e.target.files?.[0];
                if (!file) return;
                const reader = new FileReader();
                reader.onload = (event) => {
                  try {
                    const rawData = JSON.parse(event.target?.result as string);
                    const sanitizedData = sanitizeProject(rawData);
                    
                    // If project has substantial data, ask for confirmation
                    const hasData = project.nodes.length > 3 || project.documents.length > 0;
                    
                    if (hasData) {
                      ui.setPendingImportData(sanitizedData);
                      ui.setShowImportConfirm(true);
                    } else {
                      setProject(sanitizedData);
                      setToast({ message: 'Investigation restored successfully.', type: 'success' });
                    }
                  } catch (err) {
                    setToast({ message: 'Failed to restore. Invalid file format.', type: 'error' });
                  }
                };
                reader.readAsText(file);
                // Reset value so same file can be selection twice
                e.target.value = '';
              }}
            />
          </label>
        </div>
      </div>

      {/* Notification Protocols */}
      <section className="space-y-4">
         <div className="flex items-center gap-3">
            <Bell size={18} className="text-accent" />
            <h3 className="text-[14px] font-bold uppercase tracking-widest text-text">Notification Protocols</h3>
         </div>
         <div className="p-6 bg-surface border border-border rounded-3xl group hover:border-accent/30 transition-all">
            <div className="mb-6">
               <h4 className="text-[13px] font-bold text-text mb-1 uppercase tracking-tight">Save Alert customization</h4>
               <p className="text-[11px] text-muted leading-relaxed">Define the visual indicator used to remind you of pending unbacked changes in the project nexus.</p>
            </div>
            <div className="grid grid-cols-4 gap-4">
              {[
                { id: 'alert', icon: AlertTriangle, label: 'Warning' },
                { id: 'save', icon: Save, label: 'Disk' },
                { id: 'database', icon: Database, label: 'Host' },
                { id: 'bell', icon: Bell, label: 'Signal' },
              ].map((opt) => (
                <button 
                  key={opt.id}
                  onClick={() => setProject({
                    ...project,
                    settings: {
                      ...project.settings,
                      saveReminderIcon: opt.id as any
                    }
                  })}
                  className={cn(
                    "p-4 rounded-2xl border flex flex-col items-center gap-3 transition-all",
                    project.settings.saveReminderIcon === opt.id 
                      ? "bg-accent/10 border-accent text-accent shadow-lg shadow-accent/5" 
                      : "bg-panel border-border text-muted hover:border-accent/40"
                  )}
                >
                   <opt.icon size={20} />
                   <span className="text-[9px] font-bold uppercase tracking-widest">{opt.label}</span>
                </button>
              ))}
            </div>
         </div>
      </section>

      {/* System Learning */}
      <section className="space-y-4">
         <div className="flex items-center gap-3">
            <History size={18} className="text-accent" />
            <h3 className="text-[14px] font-bold uppercase tracking-widest text-text">System Learning</h3>
         </div>
         <div className="p-6 border border-dashed border-border rounded-3xl flex items-center justify-between">
            <div>
              <h4 className="text-[12px] font-bold text-text mb-1 uppercase">Repeat Onboarding Journey</h4>
              <p className="text-[11px] text-muted">Trigger the system walkthrough and spotlight tutorial again on next load.</p>
            </div>
            <button 
              onClick={() => {
                setProject({ ...project, settings: { ...project.settings, hasSeenOnboarding: false } });
                setToast({ message: 'Onboarding reset. Journey will begin on next application load.', type: 'success' });
              }}
              className="border border-border hover:border-accent hover:text-accent px-5 py-2.5 rounded-xl font-bold text-[10px] uppercase tracking-widest transition-all"
            >
              Reset Journey
            </button>
         </div>
      </section>

      {/* Danger Zone */}
      <div className="bg-[#a04040]/5 border border-[#a04040]/20 rounded-2xl p-6 flex items-center justify-between">
        <div>
          <h4 className="text-[14px] font-bold text-[#a04040] uppercase tracking-widest mb-1">Structural Resets</h4>
          <p className="text-[11px] text-muted max-w-md">
            Permanently clear all nodes, documents, and analysis. This action cannot be undone unless you have a backup file.
          </p>
        </div>
        <button 
          onClick={onReset}
          className="bg-[#a04040]/10 border border-[#a04040]/30 hover:bg-[#a04040] hover:text-white text-[#a04040] px-6 py-3 rounded-xl font-bold text-[11px] uppercase tracking-widest transition-all"
        >
          Reset System
        </button>
      </div>
    </div>
  );
}
