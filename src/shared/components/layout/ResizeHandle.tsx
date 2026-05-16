import React, { useState, useEffect } from 'react';
import { GripVertical } from 'lucide-react';
import { cn } from '../../lib/utils';

interface ResizeHandleProps {
  onResize: (width: number) => void;
  minWidth?: number;
  maxWidth?: number;
  side?: 'left' | 'right';
  className?: string;
  initialWidth: number;
}

export default function ResizeHandle({ 
  onResize, 
  minWidth = 300, 
  maxWidth = 1200, 
  side = 'right',
  className,
  initialWidth 
}: ResizeHandleProps) {
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    if (!isDragging) return;

    const handleMouseMove = (e: MouseEvent) => {
      let newWidth: number;
      if (side === 'right') {
        newWidth = window.innerWidth - e.clientX;
      } else {
        newWidth = e.clientX;
      }

      const clampedWidth = Math.min(maxWidth, Math.max(minWidth, newWidth));
      onResize(clampedWidth);
    };

    const handleMouseUp = () => {
      setIsDragging(false);
      document.body.style.cursor = 'default';
      document.body.style.userSelect = 'auto';
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, onResize, minWidth, maxWidth, side]);

  return (
    <div 
      onMouseDown={() => setIsDragging(true)}
      className={cn(
        "absolute top-0 bottom-0 w-1.5 cursor-col-resize hover:bg-accent/40 active:bg-accent group transition-all z-[100]",
        side === 'right' ? "left-0 -ml-0.5" : "right-0 -mr-0.5",
        isDragging && "bg-accent",
        className
      )}
    >
      <div className={cn(
        "absolute top-1/2 -translate-y-1/2 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity",
        side === 'right' ? "left-2" : "right-2"
      )}>
        <div className="bg-panel border border-border p-1 rounded shadow-xl">
          <GripVertical size={12} className="text-accent" />
        </div>
      </div>
    </div>
  );
}
