import React, { useEffect, useState } from 'react';
import { Layers, X } from 'lucide-react';

interface BlueprintHudProps {
  activeSection: string;
  onClose: () => void;
}

export const BlueprintHud: React.FC<BlueprintHudProps> = ({
  activeSection,
  onClose,
}) => {
  const [viewport, setViewport] = useState({ w: 0, h: 0 });
  const [domCount, setDomCount] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const update = () => {
      setViewport({ w: window.innerWidth, h: window.innerHeight });
      setDomCount(document.querySelectorAll('*').length);
      setReducedMotion(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    };
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, [activeSection]);

  return (
    <aside
      aria-label="Blueprint X-Ray telemetry"
      className="fixed bottom-6 left-6 z-40 hidden sm:flex items-center gap-4 px-4 py-2.5 rounded-xl bg-surface-container-lowest/95 border border-primary-container/55 shadow-2xl shadow-black/60 font-mono text-[11px] text-on-surface-variant backdrop-blur-md animate-modal-enter"
    >
      <span className="inline-flex items-center gap-1.5 text-primary-container font-medium">
        <Layers className="w-3.5 h-3.5" aria-hidden="true" />
        X-RAY
      </span>
      <span className="text-on-surface">#{activeSection}</span>
      <span aria-hidden="true" className="text-outline-variant">|</span>
      <span className="tabular-nums">
        {viewport.w}×{viewport.h}
      </span>
      <span aria-hidden="true" className="text-outline-variant">|</span>
      <span className="tabular-nums">{domCount} nodes</span>
      <span aria-hidden="true" className="text-outline-variant">|</span>
      <span>motion:{reducedMotion ? 'reduced' : 'full'}</span>
      <button
        type="button"
        onClick={onClose}
        aria-label="Exit Blueprint X-Ray mode"
        className="ml-1 inline-flex items-center justify-center w-5 h-5 rounded-md hover:bg-surface-container-high text-on-surface-variant hover:text-on-surface transition-colors"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </aside>
  );
};
