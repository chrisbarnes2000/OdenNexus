import React from 'react';
import { Ban } from 'lucide-react';

export function AIDisabledOverlay({ message = "Enable AI in settings to unlock." }: { message?: string }) {
  return (
    <div className="absolute inset-0 z-20 bg-bg/90 backdrop-blur-sm flex flex-col items-center justify-center border border-border/20 rounded-2xl">
      <Ban size={48} className="text-[#a04040] mb-4" />
      <p className="text-text font-bold uppercase tracking-[2px] text-[12px]">Feature Disabled</p>
      <p className="text-muted text-[10px] mt-1">{message}</p>
    </div>
  );
}
