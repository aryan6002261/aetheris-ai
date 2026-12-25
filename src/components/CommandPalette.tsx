import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Compass,
  FileText,
  Layers,
  Lock,
  Search,
  Sparkles,
  Terminal,
} from 'lucide-react';

export interface CommandItem {
  id: string;
  label: string;
  group: 'Navigate' | 'Actions' | 'Capabilities' | 'Case Studies';
  hint?: string;
  keywords?: string;
  icon: 'navigate' | 'sparkles' | 'layers' | 'terminal' | 'file' | 'lock';
  onSelect: () => void;
}

interface CommandPaletteProps {
  open: boolean;
  items: CommandItem[];
  onClose: () => void;
}

const PaletteIcon: React.FC<{ name: CommandItem['icon'] }> = ({ name }) => {
  const cls = 'w-4 h-4 text-primary-container shrink-0';
  switch (name) {
    case 'navigate':
      return <Compass className={cls} aria-hidden="true" />;
    case 'sparkles':
      return <Sparkles className={cls} aria-hidden="true" />;
    case 'layers':
      return <Layers className={cls} aria-hidden="true" />;
    case 'terminal':
      return <Terminal className={cls} aria-hidden="true" />;
    case 'file':
      return <FileText className={cls} aria-hidden="true" />;
    case 'lock':
      return <Lock className={cls} aria-hidden="true" />;
  }
};

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  open,
  items,
  onClose,
}) => {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter((item) => {
      const hay = `${item.label} ${item.group} ${item.hint ?? ''} ${item.keywords ?? ''}`.toLowerCase();
      return hay.includes(q);
    });
  }, [items, query]);

  useEffect(() => {
    if (!open) return;
    setQuery('');
    setActiveIndex(0);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const focusTimer = window.setTimeout(() => inputRef.current?.focus(), 10);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.clearTimeout(focusTimer);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((prev) => (filtered.length ? (prev + 1) % filtered.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((prev) =>
          filtered.length ? (prev - 1 + filtered.length) % filtered.length : 0
        );
      } else if (e.key === 'Enter' && filtered[activeIndex]) {
        e.preventDefault();
        filtered[activeIndex].onSelect();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, filtered, activeIndex, onClose]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-start justify-center pt-[12vh] px-4 bg-black/75 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl rounded-2xl bg-surface-container border border-outline-variant shadow-2xl shadow-black/70 overflow-hidden animate-modal-enter"
      >
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-outline-variant/70">
          <Search className="w-4 h-4 text-on-surface-variant shrink-0" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to a section, toggle Blueprint X-Ray, inspect a trace..."
            className="w-full bg-transparent text-[14px] text-on-surface placeholder:text-outline focus:outline-none"
          />
          <kbd className="hidden sm:inline-flex px-2 py-0.5 rounded-md bg-surface-container-highest border border-outline-variant/70 font-mono text-[11px] text-on-surface-variant shrink-0">
            ESC
          </kbd>
        </div>

        <ul className="max-h-[55vh] overflow-y-auto p-2 flex flex-col gap-0.5">
          {filtered.length === 0 ? (
            <li className="px-4 py-8 text-center text-[13px] text-on-surface-variant">
              No matching commands for “{query}”.
            </li>
          ) : (
            filtered.map((item, idx) => {
              const isSelected = idx === activeIndex;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={() => {
                      item.onSelect();
                      onClose();
                    }}
                    className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl text-left transition-colors ${
                      isSelected
                        ? 'bg-surface-container-high text-on-surface'
                        : 'text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <PaletteIcon name={item.icon} />
                      <div className="min-w-0">
                        <p className="text-[13.5px] font-medium truncate text-on-surface">
                          {item.label}
                        </p>
                        <p className="text-[11px] text-on-surface-variant truncate">
                          {item.group}
                          {item.hint ? ` · ${item.hint}` : ''}
                        </p>
                      </div>
                    </div>
                    <ArrowRight
                      className={`w-3.5 h-3.5 shrink-0 transition-opacity ${
                        isSelected ? 'opacity-100 text-primary-container' : 'opacity-0'
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                </li>
              );
            })
          )}
        </ul>

        <div className="flex items-center justify-between px-4 py-2.5 border-t border-outline-variant/60 bg-surface-container-lowest/80 text-[11px] font-mono text-on-surface-variant">
          <span>↑↓ navigate · ↵ run</span>
          <span>Aetheris Command Surface</span>
        </div>
      </div>
    </div>
  );
};
