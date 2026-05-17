import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Trash2, 
  Edit2, 
  Link as LinkIcon, 
  X, 
  Maximize2, 
  Minimize2, 
  Search, 
  Shield, 
  Lock, 
  Unlock, 
  CheckCircle,
  FileText,
  Clock,
  ChevronDown
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { ProjectData, ContextSection, NodeData } from '../../../shared/types';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface NarrativeContextProps {
  project: ProjectData;
  setProject: React.Dispatch<React.SetStateAction<ProjectData>>;
  onSelectNode: (id: string) => void;
  onSwitchToMap: () => void;
  initialSectionId?: string | null;
}

export default function NarrativeContext({ project, setProject, onSelectNode, onSwitchToMap, initialSectionId }: NarrativeContextProps) {
  const [activeSecId, setActiveSecId] = useState<string | null>(initialSectionId || null);
  const [newSecCat, setNewSecCat] = useState('');
  const [newSecHdg, setNewSecHdg] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [isSidebarExpanded, setIsSidebarExpanded] = useState(true);
  const [isFullEdit, setIsFullEdit] = useState(false);
  const [mobileView, setMobileView] = useState<'list' | 'editor'>('list');
  const [toast, setToast] = useState<{ message: string, type: 'success' | 'error' } | null>(null);
  const [confirmAction, setConfirmAction] = useState<{ message: string, onConfirm: () => void } | null>(null);

  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  useEffect(() => {
    if (initialSectionId) {
      setActiveSecId(initialSectionId);
      setIsEditing(false);
      setMobileView('editor');
    }
  }, [initialSectionId]);

  const activeSection = project.sections.find(s => s.id === activeSecId);

  const filteredSections = project.sections.filter(s => 
    (s.heading || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
    (s.category || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
    (s.body || "").toLowerCase().includes(searchQuery.toLowerCase())
  );

  const addSection = () => {
    if (!newSecHdg.trim()) return;
    const newSec: ContextSection = {
      id: crypto.randomUUID(),
      category: newSecCat.toUpperCase() || 'SECTION',
      heading: newSecHdg,
      body: '',
      linkedNodeIds: [],
    };
    setProject(prev => ({
      ...prev,
      sections: [...prev.sections, newSec],
    }));
    setNewSecCat('');
    setNewSecHdg('');
    setActiveSecId(newSec.id);
    setIsEditing(true);
  };

  const updateBody = (body: string) => {
    if (!activeSecId || activeSection?.isLocked) return;
    setProject(prev => ({
      ...prev,
      sections: prev.sections.map(s => s.id === activeSecId ? { ...s, body } : s),
    }));
  };

  const updateHeading = (heading: string) => {
    if (!activeSecId || activeSection?.isLocked) return;
    setProject(prev => ({
      ...prev,
      sections: prev.sections.map(s => s.id === activeSecId ? { ...s, heading } : s),
    }));
  };

  const updateCategory = (category: string) => {
    if (!activeSecId || activeSection?.isLocked) return;
    setProject(prev => ({
      ...prev,
      sections: prev.sections.map(s => s.id === activeSecId ? { ...s, category } : s),
    }));
  };

  const updateStatus = (status: 'draft' | 'verified' | 'final') => {
    if (!activeSecId) return;
    setProject(prev => ({
      ...prev,
      sections: prev.sections.map(s => s.id === activeSecId ? { ...s, status } : s),
    }));
  };

  const toggleLock = () => {
    if (!activeSecId) return;
    setProject(prev => ({
      ...prev,
      sections: prev.sections.map(s => s.id === activeSecId ? { ...s, isLocked: !s.isLocked } : s),
    }));
    if (!activeSection?.isLocked) setIsEditing(false);
  };

  const deleteSection = (id: string) => {
    setConfirmAction({
      message: 'Delete this section?',
      onConfirm: () => {
        setProject(prev => ({
          ...prev,
          sections: prev.sections.filter(s => s.id !== id),
          nodes: prev.nodes.map(n => n.sectionId === id ? { ...n, sectionId: undefined } : n),
        }));
        if (activeSecId === id) setActiveSecId(null);
        setToast({ message: 'Section deleted successfully.', type: 'success' });
      }
    });
  };

  const linkNode = (nodeId: string) => {
    if (!activeSecId) return;
    setProject(prev => ({
      ...prev,
      sections: prev.sections.map(s => 
        s.id === activeSecId 
          ? { ...s, linkedNodeIds: Array.from(new Set([...s.linkedNodeIds, nodeId])) } 
          : s
      ),
      nodes: prev.nodes.map(n => n.id === nodeId ? { ...n, sectionId: activeSecId } : n),
    }));
  };

  const unlinkNode = (nodeId: string) => {
    if (!activeSecId) return;
    setProject(prev => ({
      ...prev,
      sections: prev.sections.map(s => 
        s.id === activeSecId 
          ? { ...s, linkedNodeIds: s.linkedNodeIds.filter(id => id !== nodeId) } 
          : s
      ),
      nodes: prev.nodes.map(n => n.id === nodeId ? { ...n, sectionId: undefined } : n),
    }));
  };

  return (
    <div className="flex flex-col h-full overflow-hidden relative">
      {/* Mobile Toggle */}
      <div className="flex md:hidden bg-panel border-b border-border shrink-0">
        <button 
          onClick={() => setMobileView('list')}
          className={cn(
            "flex-1 py-3 text-[10px] font-bold tracking-[2px] uppercase transition-colors",
            mobileView === 'list' ? "text-accent bg-white/5 border-b-2 border-accent" : "text-muted"
          )}
        >
          Sections
        </button>
        <button 
          onClick={() => setMobileView('editor')}
          className={cn(
            "flex-1 py-3 text-[10px] font-bold tracking-[2px] uppercase transition-colors",
            mobileView === 'editor' ? "text-accent bg-white/5 border-b-2 border-accent" : "text-muted"
          )}
        >
          Narrative
        </button>
      </div>

      <div className="flex flex-1 overflow-hidden relative">
        {/* Left Sidebar: Section List */}
        <div className={cn(
          "flex-shrink-0 border-r border-border overflow-y-auto p-5 transition-all duration-300 bg-panel",
          isFullEdit ? "w-0 p-0 border-none opacity-0" : (isSidebarExpanded ? "w-full md:w-[380px]" : "w-0 p-0 border-none opacity-0"),
          "md:block",
          mobileView === 'list' ? "block" : "hidden"
        )}>
          <div className="flex justify-between items-center mb-4">
            <div className="font-serif text-[16px] text-accent">Add Section</div>
          </div>
          <div className="frow">
            <label>Category Label</label>
            <input 
              type="text" 
              placeholder="e.g. BURDEN OF PROOF" 
              value={newSecCat || ''}
              onChange={e => setNewSecCat(e.target.value)}
            />
          </div>
          <div className="frow">
            <label>Section Heading</label>
            <input 
              type="text" 
              placeholder="e.g. The Institutional Access Problem" 
              value={newSecHdg || ''}
              onChange={e => setNewSecHdg(e.target.value)}
            />
          </div>
          <button className="btn w-full mb-8" onClick={addSection}>ADD SECTION</button>

          <div className="flex flex-col gap-2 mb-6">
            <div className="relative">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
              <input 
                type="text"
                placeholder="Filter narrative..."
                className="w-full bg-bg border border-border p-2 pl-9 rounded-lg text-[11px] outline-none focus:border-accent"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          <div className="text-[13px] text-muted tracking-[1px] mb-2.5 border-b border-border pb-1.5 uppercase flex justify-between items-center">
            <span>Sections ({filteredSections.length})</span>
            {searchQuery && <button onClick={() => setSearchQuery('')} className="text-[9px] hover:text-accent">CLEAR</button>}
          </div>
          <div className="space-y-3.5">
            {filteredSections.map(s => (
              <div 
                key={s.id}
                onClick={() => { setActiveSecId(s.id); setIsEditing(false); setMobileView('editor'); }}
                className={cn(
                  "border border-border p-4 cursor-pointer transition-all hover:border-border2 group",
                  activeSecId === s.id && "border-accent bg-accent/5 shadow-sm"
                )}
              >
                <div className="flex justify-between items-start mb-1">
                  <div className="text-[9px] tracking-[2px] text-muted uppercase font-bold">{s.category || 'ANALYSIS'}</div>
                  <div className={cn(
                    "px-1.5 py-0.5 rounded text-[8px] font-bold uppercase tracking-widest",
                    s.status === 'final' ? "bg-green-500/10 text-green-500 border border-green-500/20" :
                    s.status === 'verified' ? "bg-blue-500/10 text-blue-500 border border-blue-500/20" :
                    "bg-orange-500/10 text-orange-500 border border-orange-500/20"
                  )}>
                    {s.status || 'draft'}
                  </div>
                </div>
                <div className="font-serif text-[14px] text-text leading-tight mb-2 group-hover:text-accent transition-colors">{s.heading}</div>
                
                {s.body && (
                  <div className="text-[11px] text-muted/60 leading-relaxed line-clamp-2 italic mb-3">
                    {s.body.substring(0, 100)}...
                  </div>
                )}

                <div className="mt-2 flex items-center justify-between pt-2 border-t border-border/40">
                  <div className="flex items-center gap-2">
                    <span className="text-[9px] text-muted/50 flex items-center gap-1">
                      <LinkIcon size={10} /> {s.linkedNodeIds.length}
                    </span>
                    {s.isLocked && <Lock size={10} className="text-muted/40" />}
                  </div>
                  <button 
                    onClick={(e) => { e.stopPropagation(); deleteSection(s.id); }}
                    className="text-muted/30 hover:text-[#a04040] opacity-0 group-hover:opacity-100 transition-all"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              </div>
            ))}
            {filteredSections.length === 0 && (
              <div className="text-muted italic text-center py-5">
                {searchQuery ? 'No sections match your filter.' : 'No sections yet.'}
              </div>
            )}
          </div>
        </div>

        {/* Sidebar Toggle Button */}
        {!isFullEdit && (
          <button 
            onClick={() => setIsSidebarExpanded(!isSidebarExpanded)}
            className={cn(
              "absolute top-1/2 -translate-y-1/2 z-20 bg-panel border border-border p-1.5 rounded-r-md hover:text-accent transition-all",
              isSidebarExpanded ? "left-[380px]" : "left-0"
            )}
          >
            {isSidebarExpanded ? <X size={14} /> : <Plus size={14} />}
          </button>
        )}

        {/* Right Content: Editor */}
        <div className={cn(
          "flex-1 overflow-y-auto p-8 bg-bg",
          "md:block",
          mobileView === 'editor' ? "block" : "hidden",
          isFullEdit && "w-full"
        )}>
          {!activeSection ? (
            <div className="flex flex-col items-center justify-center h-full text-center max-w-sm mx-auto">
              <div className="text-[28px] mb-4 opacity-30">≡</div>
              <div className="font-serif text-[15px] text-text mb-3">Your writing goes here</div>
              <div className="text-[12px] text-muted leading-relaxed">
                Create a section using the form on the left, then <strong className="text-accent">click its title</strong> to open the writing area.
              </div>
            </div>
          ) : (
            <div className="max-w-3xl">
              <div className="flex justify-between items-start mb-6">
                <div className="flex-1 mr-4">
                  {isEditing ? (
                    <div className="space-y-2">
                       <input 
                        type="text"
                        className="text-[11px] tracking-[2px] text-accent uppercase bg-transparent border-b border-accent/20 w-full outline-none focus:border-accent"
                        value={activeSection.category}
                        onChange={e => updateCategory(e.target.value)}
                        placeholder="CATEGORY"
                      />
                      <input 
                        type="text"
                        className="font-serif text-[24px] text-accent bg-transparent border-b border-accent/20 w-full outline-none focus:border-accent"
                        value={activeSection.heading}
                        onChange={e => updateHeading(e.target.value)}
                        placeholder="SECTION HEADING"
                      />
                    </div>
                  ) : (
                    <>
                      <div className="text-[11px] tracking-[2px] text-muted uppercase mb-2">{activeSection.category}</div>
                      <h3 className="font-serif text-[24px] text-accent">{activeSection.heading}</h3>
                    </>
                  )}
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <div className="flex items-center gap-1 mr-4">
                    {(['draft', 'verified', 'final'] as const).map((st) => (
                      <button
                        key={st}
                        onClick={() => updateStatus(st)}
                        className={cn(
                          "px-2 py-1 text-[8px] font-bold uppercase rounded border transition-all",
                          activeSection.status === st || (!activeSection.status && st === 'draft')
                            ? "bg-accent/10 border-accent text-accent"
                            : "border-border text-muted hover:border-muted"
                        )}
                      >
                        {st}
                      </button>
                    ))}
                  </div>

                  <button 
                    onClick={toggleLock}
                    className={cn(
                      "p-1.5 rounded-lg border transition-all",
                      activeSection.isLocked ? "bg-orange-500/10 border-orange-500/30 text-orange-500" : "bg-panel border-border text-muted hover:text-accent"
                    )}
                    title={activeSection.isLocked ? "Unlock Section" : "Lock Section"}
                  >
                    {activeSection.isLocked ? <Lock size={16} /> : <Unlock size={16} />}
                  </button>

                  <div className="w-[1px] h-4 bg-border mx-1" />
                  
                  <button 
                    onClick={() => setIsFullEdit(!isFullEdit)}
                    className="flex items-center gap-2 text-muted hover:text-accent p-1 transition-colors"
                    title={isFullEdit ? "Exit Full Screen" : "Full Screen Mode"}
                  >
                    <span className="text-[10px] font-bold uppercase tracking-widest hidden sm:inline">{isFullEdit ? "Minimize" : "Maximize"}</span>
                    {isFullEdit ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
                  </button>
                  <div className="w-[1px] h-4 bg-border mx-1" />
                  <button 
                    className={cn("btn btn-sm", activeSection.isLocked && "opacity-50 cursor-not-allowed")}
                    onClick={() => !activeSection.isLocked && setIsEditing(!isEditing)}
                    disabled={activeSection.isLocked}
                  >
                    {isEditing ? 'VIEW MODE' : 'EDIT MODE'}
                  </button>
                </div>
              </div>
              
              {isEditing ? (
                <div className="space-y-4">
                  <textarea 
                    className="w-full bg-bg border border-border text-text font-serif text-[15px] p-8 min-h-[500px] outline-none focus:border-accent leading-[1.8] shadow-inner"
                    placeholder="Write your section content here..."
                    value={activeSection.body || ''}
                    onChange={e => updateBody(e.target.value)}
                    autoFocus
                  />
                  <div className="flex items-center justify-between text-[10px] text-muted tracking-widest uppercase font-bold">
                    <div className="flex items-center gap-2">
                       <Clock size={12} /> Auto-saving to project history
                    </div>
                    <div>{activeSection.body?.length || 0} characters</div>
                  </div>
                </div>
              ) : (
                <div className="bg-surface border border-border p-12 min-h-[400px] overflow-y-auto custom-scrollbar shadow-sm rounded-xl">
                  {activeSection.isLocked && (
                    <div className="mb-8 flex items-center gap-3 bg-orange-500/5 border border-orange-500/20 p-3 rounded-lg text-[10px] uppercase font-bold text-orange-500 tracking-widest">
                       <Shield size={14} /> This section is locked as a verified archive terminal state.
                    </div>
                  )}
                  <SmartText 
                    text={activeSection.body} 
                    project={project} 
                    onSelectNode={(id) => { onSelectNode(id); onSwitchToMap(); }} 
                  />
                </div>
              )}

              <div className="mt-8 border-t border-border pt-8">
                <div className="text-[13px] text-muted tracking-[1px] mb-4 uppercase">Linked Nodes ({activeSection.linkedNodeIds.length})</div>
                <div className="flex gap-4 mb-4">
                  <select 
                    className="flex-1 bg-surface border border-border text-text font-mono text-[12px] p-2 outline-none focus:border-accent"
                    onChange={e => e.target.value && linkNode(e.target.value)}
                    value=""
                  >
                    <option value="">— link a node to this section —</option>
                    {project.nodes
                      .filter(n => !activeSection.linkedNodeIds.includes(n.id))
                      .map(n => (
                        <option key={n.id} value={n.id}>{n.label}</option>
                      ))}
                  </select>
                </div>

                <div className="space-y-2">
                  {activeSection.linkedNodeIds.map(nid => {
                    const node = project.nodes.find(n => n.id === nid);
                    if (!node) return null;
                    return (
                      <div key={nid} className="flex items-center gap-3 bg-surface border border-border p-2 text-[12px]">
                        <div className="w-2 h-2 rounded-full" style={{ backgroundColor: '#c8923f' }} />
                        <span className="flex-1">{node.label}</span>
                        <button onClick={() => unlinkNode(nid)} className="text-muted hover:text-[#a04040]">
                          <X size={14} />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Confirmation Modal */}
      {confirmAction && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-bg/80 backdrop-blur-sm">
          <div className="bg-panel border border-border p-8 rounded-xl shadow-2xl max-w-sm w-full text-center">
            <h3 className="text-[18px] font-serif text-text mb-2">Are you sure?</h3>
            <p className="text-[13px] text-muted mb-8 leading-relaxed">
              {confirmAction.message}
            </p>
            <div className="flex gap-3">
              <button 
                className="btn btn-m flex-1"
                onClick={() => setConfirmAction(null)}
              >
                CANCEL
              </button>
              <button 
                className="btn btn-d flex-1"
                onClick={() => {
                  confirmAction.onConfirm();
                  setConfirmAction(null);
                }}
              >
                CONFIRM
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <div 
          className={cn(
            "fixed bottom-6 left-1/2 -translate-x-1/2 z-[300] px-6 py-3 rounded-full shadow-2xl flex items-center gap-3 border text-[12px] font-bold uppercase tracking-widest bg-bg",
            toast.type === 'success' ? "border-[#7a9e7e] text-[#7a9e7e]" : "border-[#a04040] text-[#a04040]"
          )}
        >
          {toast.message}
        </div>
      )}
    </div>
  );
}

function SmartText({ text, project, onSelectNode }: { text: string, project: ProjectData, onSelectNode: (id: string) => void }) {
  const processedText = React.useMemo(() => {
    if (!text) return '';
    let result = text;
    
    // Sort nodes by label length descending to handle overlapping labels correctly
    const sortedNodes = [...project.nodes]
      .filter(n => n.label && n.label.trim().length > 2)
      .sort((a, b) => b.label.length - a.label.length);

    // This is a naive replacement, but it works for basic linking
    // We replace labels with a unique marker to avoid double-processing
    const replacements: { marker: string, label: string, id: string }[] = [];
    
    sortedNodes.forEach((node, idx) => {
      const escapedLabel = node.label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(`\\b(${escapedLabel})\\b`, 'gi');
      
      if (regex.test(result)) {
        const marker = `___NODE_LINK_${idx}___`;
        replacements.push({ marker, label: node.label, id: node.id });
        result = result.replace(regex, marker);
      }
    });

    // Replace markers with markdown links
    replacements.forEach(rep => {
      const markerRegex = new RegExp(rep.marker, 'g');
      result = result.replace(markerRegex, `[${rep.label}](node:${rep.id})`);
    });
    
    return result;
  }, [text, project.nodes]);

  return (
    <div className="markdown-body">
      <ReactMarkdown
        components={{
          a: ({ href, children }) => {
            if (href?.startsWith('node:')) {
              const nodeId = href.split(':')[1];
              return (
                <button 
                  onClick={(e) => {
                    e.preventDefault();
                    onSelectNode(nodeId);
                  }}
                  className="text-accent hover:underline font-bold transition-all cursor-pointer inline p-0 m-0 border-none bg-transparent"
                >
                  {children}
                </button>
              );
            }
            return (
              <a href={href} target="_blank" rel="noopener noreferrer" className="text-accent hover:underline font-bold">
                {children}
              </a>
            );
          }
        }}
      >
        {processedText}
      </ReactMarkdown>
    </div>
  );
}
