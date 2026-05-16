import React from 'react';
import { 
  Globe, 
  ExternalLink, 
  ShieldCheck, 
  FileText, 
  Link2 
} from 'lucide-react';
import { SourceData } from '../../types';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface SourceCardProps {
  source: SourceData;
  isLinked?: boolean;
  onToggleLink?: () => void;
  onClick?: () => void;
}

export default function SourceCard({ source, isLinked, onToggleLink, onClick }: SourceCardProps) {
  return (
    <div className={cn(
      "group bg-bg/40 border border-border rounded-xl p-4 transition-all hover:border-accent/40 hover:shadow-lg hover:shadow-accent/5",
      isLinked && "border-accent/30 bg-accent/5"
    )}>
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className={cn(
            "w-8 h-8 rounded-lg flex items-center justify-center transition-colors",
            isLinked ? "bg-accent/20 text-accent" : "bg-panel text-muted group-hover:text-accent"
          )}>
            <Globe size={16} />
          </div>
          <div>
            <h4 className="text-[13px] font-bold text-text truncate max-w-[180px]">{source.title}</h4>
            <div className="text-[10px] text-muted font-mono truncate max-w-[150px] opacity-60 uppercase tracking-tighter">
              {new URL(source.url || 'http://unknown').hostname}
            </div>
          </div>
        </div>
        {onToggleLink && (
          <button 
            onClick={onToggleLink}
            className={cn(
              "p-1.5 rounded-lg border transition-all",
              isLinked 
                ? "bg-accent border-accent text-bg" 
                : "border-border text-muted hover:border-accent hover:text-accent"
            )}
          >
            {isLinked ? <ShieldCheck size={14} /> : <Link2 size={14} />}
          </button>
        )}
      </div>

      {source.snippet && (
        <p className="text-[11px] text-muted italic font-serif leading-relaxed line-clamp-2 mb-4 opacity-80">
          "{source.snippet}"
        </p>
      )}

      <div className="flex items-center justify-between pt-3 border-t border-border/50">
        <div className="flex items-center gap-2">
          {source.category && (
            <span className="text-[8px] px-1.5 py-0.5 bg-panel border border-border text-muted rounded uppercase font-bold tracking-widest leading-none">
              {source.category}
            </span>
          )}
        </div>
        <a 
          href={source.url} 
          target="_blank" 
          rel="noopener noreferrer"
          className="text-accent hover:underline flex items-center gap-1.5 p-1 -mr-1"
          onClick={e => e.stopPropagation()}
        >
          <span className="text-[10px] font-bold uppercase tracking-widest">Access Source</span>
          <ExternalLink size={12} />
        </a>
      </div>
    </div>
  );
}
