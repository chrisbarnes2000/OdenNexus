import React from 'react';
import { ProjectData } from '../../types';

interface SearchResultsProps {
  query: string;
  project: ProjectData;
  onSelect: (type: string, id: string) => void;
}

export const SearchResults = ({ query, project, onSelect }: SearchResultsProps) => {
  const q = (query || "").toLowerCase();

  const results = {
    nodes: project.nodes.filter(n => (n.id || "").toLowerCase().includes(q) || (n.label || "").toLowerCase().includes(q) || (n.description || "").toLowerCase().includes(q)),
    docs: project.documents.filter(d => (d.title || "").toLowerCase().includes(q) || (d.description || "").toLowerCase().includes(q) || d.originalContent?.toLowerCase()?.includes(q)),
    sources: project.sources.filter(s => (s.title || "").toLowerCase().includes(q) || (s.notes || "").toLowerCase().includes(q) || (s.url || "").toLowerCase().includes(q)),
    sections: project.sections.filter(s => (s.heading || "").toLowerCase().includes(q) || (s.body || "").toLowerCase().includes(q))
  };

  const matchesRapport = "rapportverse".includes(q) || "rapport".includes(q) || "trust".includes(q) || "bridge".includes(q);
  const matchesOrigins = "origins".includes(q) || "history".includes(q) || "kayla".includes(q) || "redlotus".includes(q) || "attribution".includes(q) || "lineage".includes(q);

  const total = results.nodes.length + results.docs.length + results.sources.length + results.sections.length + (matchesRapport ? 1 : 0) + (matchesOrigins ? 1 : 0);

  if (total === 0) {
    return (
      <div className="p-8 text-center text-muted text-[12px]">
        NO MATCHES FOUND FOR "{query.toUpperCase()}"
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {matchesOrigins && (
        <div id="search-results-origins">
          <div className="px-2 py-1 text-[10px] text-accent uppercase font-bold tracking-tighter border-b border-border/30 mb-1">Origins &amp; Attribution</div>
          <button 
            id="search-result-origins-portal" 
            onClick={() => onSelect('origins', 'monograph')} 
            className="w-full text-left p-2 hover:bg-white/5 transition-colors group bg-accent/5 rounded border border-accent/20"
          >
            <div className="flex items-center justify-between">
              <span className="text-[13px] font-bold text-accent">Origins, History &amp; Lineage Monograph</span>
              <span className="text-[10px] text-accent/80 uppercase font-mono">PROVENANCE RECORD</span>
            </div>
            <div className="text-[11px] text-muted line-clamp-1">Kayla Glass (RedLotus) ODEN foundations, March 2026 OSINT/trafficking history &amp; Nexus extensions</div>
          </button>
        </div>
      )}
      {matchesRapport && (
        <div id="search-results-rapportverse">
          <div className="px-2 py-1 text-[10px] text-accent uppercase font-bold tracking-tighter border-b border-border/30 mb-1">Partner Alignment Bridge</div>
          <button 
            id="search-result-rapportverse-portal" 
            onClick={() => onSelect('rapportverse', 'portal')} 
            className="w-full text-left p-2 hover:bg-white/5 transition-colors group bg-accent/5 rounded border border-accent/20"
          >
            <div className="flex items-center justify-between">
              <span className="text-[13px] font-bold text-accent">RapportVerse Trust Bridge</span>
              <span className="text-[10px] text-accent/80 uppercase font-mono">SOVEREIGN PORTAL</span>
            </div>
            <div className="text-[11px] text-muted line-clamp-1">Launch concentric trust radar, Maister equation & neurodivergent topology sync</div>
          </button>
        </div>
      )}
      {results.nodes.length > 0 && (
        <div id="search-results-nodes">
          <div className="px-2 py-1 text-[10px] text-muted uppercase font-bold tracking-tighter border-b border-border/30 mb-1">Nodes ({results.nodes.length})</div>
          {results.nodes.map(n => (
            <button key={n.id} id={`search-result-node-${n.id}`} onClick={() => onSelect('node', n.id)} className="w-full text-left p-2 hover:bg-white/5 transition-colors group">
              <div className="flex items-center justify-between">
                <span className="text-[13px] font-bold text-text group-hover:text-accent">{n.label}</span>
                <span className="text-[10px] text-muted uppercase">{n.type}</span>
              </div>
              <div className="text-[11px] text-muted line-clamp-1">{n.description}</div>
            </button>
          ))}
        </div>
      )}

      {results.docs.length > 0 && (
        <div id="search-results-docs">
          <div className="px-2 py-1 text-[10px] text-muted uppercase font-bold tracking-tighter border-b border-border/30 mb-1">Documents ({results.docs.length})</div>
          {results.docs.map(d => (
            <button key={d.id} id={`search-result-doc-${d.id}`} onClick={() => onSelect('doc', d.id)} className="w-full text-left p-2 hover:bg-white/5 transition-colors group">
              <div className="flex items-center justify-between">
                <span className="text-[13px] font-bold text-text group-hover:text-accent">{d.title}</span>
                <span className="text-[10px] text-muted uppercase">{d.category}</span>
              </div>
              <div className="text-[11px] text-muted line-clamp-1">{d.description}</div>
            </button>
          ))}
        </div>
      )}

      {results.sections.length > 0 && (
        <div id="search-results-sections">
          <div className="px-2 py-1 text-[10px] text-muted uppercase font-bold tracking-tighter border-b border-border/30 mb-1">Narrative Sections ({results.sections.length})</div>
          {results.sections.map(s => (
            <button key={s.id} id={`search-result-section-${s.id}`} onClick={() => onSelect('section', s.id)} className="w-full text-left p-2 hover:bg-white/5 transition-colors group">
              <div className="flex items-center justify-between">
                <span className="text-[13px] font-bold text-text group-hover:text-accent">{s.heading}</span>
                <span className="text-[10px] text-muted uppercase">{s.category}</span>
              </div>
              <div className="text-[11px] text-muted line-clamp-1">{s.body}</div>
            </button>
          ))}
        </div>
      )}

      {results.sources.length > 0 && (
        <div id="search-results-sources">
          <div className="px-2 py-1 text-[10px] text-muted uppercase font-bold tracking-tighter border-b border-border/30 mb-1">Sources ({results.sources.length})</div>
          {results.sources.map(s => (
            <button key={s.id} id={`search-result-source-${s.id}`} onClick={() => onSelect('source', s.id)} className="w-full text-left p-2 hover:bg-white/5 transition-colors group">
              <div className="flex items-center justify-between">
                <span className="text-[13px] font-bold text-text group-hover:text-accent">{s.title}</span>
                <span className="text-[10px] text-muted uppercase">{s.type}</span>
              </div>
              <div className="text-[11px] text-muted line-clamp-1">{s.notes}</div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
