import React, { useState, useEffect } from 'react';
import { Layers, Menu, Search, X } from 'lucide-react';

interface NavbarProps {
  activeSection: string;
  signedInEmail: string | null;
  blueprintMode: boolean;
  onToggleBlueprint: () => void;
  onOpenPalette: () => void;
  onOpenSignIn: () => void;
  onSignOut: () => void;
}

const NAV_LINKS = [
  { id: 'product', label: 'Product', href: '#product' },
  { id: 'routing-lab', label: 'Routing', href: '#routing-lab' },
  { id: 'trace-studio', label: 'Trace', href: '#trace-studio' },
  { id: 'case-studies', label: 'Cases', href: '#case-studies' },
  { id: 'contact', label: 'Contact', href: '#contact' },
];

export const Navbar: React.FC<NavbarProps> = ({
  activeSection,
  signedInEmail,
  blueprintMode,
  onToggleBlueprint,
  onOpenPalette,
  onOpenSignIn,
  onSignOut,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLinkClick = () => {
    setMenuOpen(false);
  };

  return (
    <header className="fixed top-0 inset-x-0 z-40 w-full px-4 sm:px-6 pt-4 sm:pt-6 pointer-events-none">
      <div className="max-w-7xl mx-auto pointer-events-auto">
        <nav
          aria-label="Primary"
          className={`flex items-center justify-between gap-4 px-5 sm:px-6 py-2.5 rounded-full backdrop-blur-md border transition-colors duration-200 ${
            scrolled
              ? 'bg-surface-container/88 border-outline-variant/90 shadow-lg shadow-black/35'
              : 'bg-surface-container/65 border-outline-variant/70'
          }`}
        >
          {/* Brand Logo */}
          <a
            href="#home"
            onClick={handleLinkClick}
            className="flex items-center gap-2.5 text-on-surface rounded-full pr-2 shrink-0 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container"
          >
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-secondary-container border border-primary-container/40 shrink-0">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M12 3L20 19H15.5L12 12L8.5 19H4L12 3Z" fill="#F5F2F8" />
                <circle cx="12" cy="17" r="2" fill="#C084FC" />
              </svg>
            </span>
            <span className="font-title text-[16px] font-semibold tracking-tight text-on-surface">
              Aetheris
            </span>
          </a>

          {/* Desktop Navigation Links */}
          <ul className="hidden lg:flex items-center gap-7">
            {NAV_LINKS.map((link) => {
              const isActive = activeSection === link.id;
              return (
                <li key={link.id}>
                  <a
                    href={link.href}
                    className={`relative text-[14px] font-medium whitespace-nowrap shrink-0 transition-colors duration-150 ${
                      isActive
                        ? 'text-on-surface'
                        : 'text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    {link.label}
                    {isActive && (
                      <span
                        aria-hidden="true"
                        className="absolute -bottom-1.5 left-0 right-0 h-[1.5px] rounded-full bg-primary-container"
                      />
                    )}
                  </a>
                </li>
              );
            })}
          </ul>

          {/* Right Controls */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenPalette}
              aria-label="Open command palette"
              title="Command palette (Ctrl+K / Cmd+K)"
              className="hidden sm:inline-flex items-center gap-2 px-3 py-2 rounded-full bg-surface-container-low/80 border border-outline-variant text-on-surface-variant hover:text-on-surface hover:border-primary-container/60 transition-colors text-[12px] font-mono"
            >
              <Search className="w-3.5 h-3.5" aria-hidden="true" />
              <span>⌘K</span>
            </button>

            <button
              type="button"
              onClick={onToggleBlueprint}
              aria-pressed={blueprintMode}
              aria-label="Toggle Blueprint X-Ray overlay"
              title="Toggle Blueprint X-Ray mode"
              className={`hidden sm:inline-flex items-center justify-center w-9 h-9 rounded-full border transition-colors ${
                blueprintMode
                  ? 'bg-secondary-container border-primary-container text-primary-container'
                  : 'bg-surface-container-low/80 border-outline-variant text-on-surface-variant hover:text-on-surface hover:border-primary-container/60'
              }`}
            >
              <Layers className="w-4 h-4" aria-hidden="true" />
            </button>

            {signedInEmail ? (
              <div className="hidden sm:flex items-center gap-2">
                <span className="text-[13px] text-on-surface-variant max-w-[120px] truncate hidden xl:inline">
                  {signedInEmail}
                </span>
                <button
                  type="button"
                  onClick={onSignOut}
                  className="inline-flex items-center justify-center px-5 py-2 rounded-full bg-surface-container-high border border-outline-variant text-on-surface text-[14px] font-medium whitespace-nowrap shrink-0 transition-colors duration-150 hover:border-primary-container/60 hover:bg-surface-container-highest"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={onOpenSignIn}
                className="hidden sm:inline-flex items-center justify-center px-5 py-2 rounded-full bg-surface-container/70 border border-outline-variant text-on-surface text-[14px] font-medium whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-surface-container-high hover:border-primary-container/60"
              >
                Sign In
              </button>
            )}

            {/* Mobile Menu Toggle */}
            <button
              type="button"
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
              aria-controls="mobile-nav-drawer"
              onClick={() => setMenuOpen((prev) => !prev)}
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-full bg-surface-container/70 border border-outline-variant text-on-surface transition-colors duration-150 hover:bg-surface-container-high hover:border-primary-container/60"
            >
              {menuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </nav>

        {/* Mobile Navigation Drawer */}
        {menuOpen && (
          <div
            id="mobile-nav-drawer"
            className="lg:hidden mt-2.5 p-5 rounded-2xl bg-surface-container/95 backdrop-blur-md border border-outline-variant/85 shadow-xl shadow-black/50 flex flex-col gap-2.5 animate-modal-enter"
          >
            {NAV_LINKS.map((link) => {
              const isActive = activeSection === link.id;
              return (
                <a
                  key={link.id}
                  href={link.href}
                  onClick={handleLinkClick}
                  className={`py-2 text-[15px] font-medium transition-colors ${
                    isActive
                      ? 'text-primary-container'
                      : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  {link.label}
                </a>
              );
            })}
            <div className="flex items-center gap-2 pt-3 mt-1 border-t border-outline-variant/60">
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onOpenPalette();
                }}
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-surface-container-low border border-outline-variant text-on-surface text-[13px] font-medium"
              >
                <Search className="w-3.5 h-3.5" />
                Command
              </button>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onToggleBlueprint();
                }}
                className={`flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full border text-[13px] font-medium ${
                  blueprintMode
                    ? 'bg-secondary-container border-primary-container text-primary-container'
                    : 'bg-surface-container-low border-outline-variant text-on-surface'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                X-Ray
              </button>
            </div>
            <div className="pt-2">
              {signedInEmail ? (
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onSignOut();
                  }}
                  className="w-full inline-flex items-center justify-center px-6 py-2.5 rounded-full bg-surface-container-high border border-outline-variant text-on-surface text-[14px] font-medium"
                >
                  Sign Out ({signedInEmail})
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onOpenSignIn();
                  }}
                  className="w-full inline-flex items-center justify-center px-6 py-2.5 rounded-full bg-surface-container-high border border-outline-variant text-on-surface text-[14px] font-medium"
                >
                  Sign In
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
};
