import React from 'react';
import { LegalDocument } from '../data/aetherisData';

interface FooterProps {
  onOpenLegal: (id: LegalDocument['id']) => void;
}

export const Footer: React.FC<FooterProps> = ({ onOpenLegal }) => {
  return (
    <footer className="relative z-20 w-full px-6 py-12 border-t border-outline-variant/60 bg-surface-container-lowest">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-8">
        <div className="flex flex-col gap-2">
          <a
            href="#home"
            className="inline-flex items-center gap-2.5 text-on-surface w-fit"
          >
            <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-secondary-container border border-primary-container/40">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M12 3L20 19H15.5L12 12L8.5 19H4L12 3Z" fill="#F5F2F8" />
                <circle cx="12" cy="17" r="2" fill="#C084FC" />
              </svg>
            </span>
            <span className="font-title text-[15px] font-semibold">Aetheris</span>
          </a>
          <p className="text-[13px] text-on-surface-variant">
            © {new Date().getFullYear()} Aetheris AI Inc. All rights reserved.
          </p>
        </div>

        <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-x-8 gap-y-3 text-[13px] text-on-surface-variant">
          <a href="#home" className="hover:text-on-surface transition-colors">
            Home
          </a>
          <a href="#product" className="hover:text-on-surface transition-colors">
            Product
          </a>
          <a href="#routing-lab" className="hover:text-on-surface transition-colors">
            Routing Lab
          </a>
          <a href="#trace-studio" className="hover:text-on-surface transition-colors">
            Trace Studio
          </a>
          <a href="#case-studies" className="hover:text-on-surface transition-colors">
            Case Studies
          </a>
          <a href="#contact" className="hover:text-on-surface transition-colors">
            Contact
          </a>
          <button
            type="button"
            onClick={() => onOpenLegal('privacy')}
            className="hover:text-on-surface transition-colors"
          >
            Privacy Policy
          </button>
          <button
            type="button"
            onClick={() => onOpenLegal('terms')}
            className="hover:text-on-surface transition-colors"
          >
            Terms of Service
          </button>
          <button
            type="button"
            onClick={() => onOpenLegal('security')}
            className="hover:text-on-surface transition-colors"
          >
            Security
          </button>
        </nav>
      </div>
    </footer>
  );
};
