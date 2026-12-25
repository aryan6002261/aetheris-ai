import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { ProductSection } from './components/ProductSection';
import { RoutingLabSection } from './components/RoutingLabSection';
import { ExecutionTraceSection } from './components/ExecutionTraceSection';
import { CaseStudiesSection } from './components/CaseStudiesSection';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { CommandItem, CommandPalette } from './components/CommandPalette';
import { BlueprintHud } from './components/BlueprintHud';
import {
  CaseStudyModal,
  GetStartedModal,
  LegalModal,
  SignInModal,
} from './components/Modals';
import {
  CAPABILITIES,
  CASE_STUDIES,
  CapabilityId,
  CaseStudy,
  LEGAL_DOCUMENTS,
  LegalDocument,
} from './data/aetherisData';

const AUTH_STORAGE_KEY = 'aetheris_signed_in_email';

export default function App() {
  const [activeSection, setActiveSection] = useState('home');
  const [activeCapability, setActiveCapability] = useState<CapabilityId>('inference');
  const [signInOpen, setSignInOpen] = useState(false);
  const [getStartedOpen, setGetStartedOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [blueprintMode, setBlueprintMode] = useState(false);
  const [selectedStudy, setSelectedStudy] = useState<CaseStudy | null>(null);
  const [legalDocId, setLegalDocId] = useState<LegalDocument['id'] | null>(null);
  const [signedInEmail, setSignedInEmail] = useState<string | null>(() => {
    try {
      return localStorage.getItem(AUTH_STORAGE_KEY);
    } catch {
      return null;
    }
  });
  const [toast, setToast] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 3400);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  // Global Cmd/Ctrl+K shortcut for Command Palette
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Toggle Blueprint X-Ray mode class on <body>
  useEffect(() => {
    document.body.classList.toggle('blueprint-mode', blueprintMode);
    return () => {
      document.body.classList.remove('blueprint-mode');
    };
  }, [blueprintMode]);

  // Scroll-spy for active navigation underline
  useEffect(() => {
    const ids = ['home', 'product', 'routing-lab', 'trace-studio', 'case-studies', 'contact'];
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (!elements.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveSection(visible[0].target.id);
        }
      },
      { rootMargin: '-30% 0px -45% 0px', threshold: [0.08, 0.2, 0.4] }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const scrollToSection = useCallback((id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const handleSelectMetric = useCallback(
    (id: CapabilityId) => {
      setActiveCapability(id);
      scrollToSection('product');
    },
    [scrollToSection]
  );

  const handleToggleBlueprint = useCallback(() => {
    setBlueprintMode((prev) => {
      const next = !prev;
      showToast(
        next
          ? 'Blueprint X-Ray mode enabled. Inspecting live layout geometry.'
          : 'Blueprint X-Ray mode disabled.'
      );
      return next;
    });
  }, [showToast]);

  const handleSignInSuccess = (email: string) => {
    setSignedInEmail(email);
    try {
      localStorage.setItem(AUTH_STORAGE_KEY, email);
    } catch {
      // Ignore storage errors
    }
    showToast(`Signed in as ${email}`);
  };

  const handleSignOut = () => {
    setSignedInEmail(null);
    try {
      localStorage.removeItem(AUTH_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
    showToast('Signed out of workspace preview.');
  };

  const commandItems = useMemo<CommandItem[]>(
    () => [
      {
        id: 'nav-routing',
        label: 'Open Global Routing & Failover Lab',
        group: 'Navigate',
        hint: 'Simulate regional outages & EU residency pin',
        keywords: 'map cluster failover outage latency eu',
        icon: 'navigate',
        onSelect: () => scrollToSection('routing-lab'),
      },
      {
        id: 'nav-trace',
        label: 'Open Speculative Reasoning Trace Studio',
        group: 'Navigate',
        hint: 'Replay tokens, policy gates & SHA-256 receipts',
        keywords: 'trace replay sha256 receipt speculative tokens',
        icon: 'sparkles',
        onSelect: () => scrollToSection('trace-studio'),
      },
      {
        id: 'act-blueprint',
        label: blueprintMode ? 'Disable Blueprint X-Ray Mode' : 'Enable Blueprint X-Ray Mode',
        group: 'Actions',
        hint: 'Overlay architectural grid & DOM telemetry',
        keywords: 'xray grid debug overlay inspect',
        icon: 'layers',
        onSelect: handleToggleBlueprint,
      },
      {
        id: 'act-get-started',
        label: 'Configure Starter Deployment',
        group: 'Actions',
        hint: 'Choose topology, region & download JSON',
        keywords: 'deploy setup vpc config json',
        icon: 'terminal',
        onSelect: () => setGetStartedOpen(true),
      },
      {
        id: 'act-security',
        label: 'View Security Overview',
        group: 'Actions',
        hint: 'SOC 2 Type II · ISO 27001 · Zero retention',
        keywords: 'security privacy compliance gdpr soc2',
        icon: 'lock',
        onSelect: () => setLegalDocId('security'),
      },
      ...CAPABILITIES.map((cap) => ({
        id: `cap-${cap.id}`,
        label: `Capability: ${cap.tabLabel}`,
        group: 'Capabilities' as const,
        hint: cap.metricValue,
        keywords: cap.headline,
        icon: 'terminal' as const,
        onSelect: () => handleSelectMetric(cap.id),
      })),
      ...CASE_STUDIES.map((study) => ({
        id: `cs-${study.id}`,
        label: study.client,
        group: 'Case Studies' as const,
        hint: `${study.industry} · ${study.headlineMetric}`,
        keywords: study.title,
        icon: 'file' as const,
        onSelect: () => setSelectedStudy(study),
      })),
    ],
    [blueprintMode, handleSelectMetric, handleToggleBlueprint, scrollToSection]
  );

  return (
    <div className="relative min-h-screen w-full bg-background text-on-background">
      {/* Subtle Grain Texture Overlay */}
      <svg
        className="pointer-events-none fixed inset-0 w-full h-full z-30 opacity-[0.04]"
        aria-hidden="true"
      >
        <filter id="aetheris-grain">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.82"
            numOctaves="3"
            stitchTiles="stitch"
          />
        </filter>
        <rect width="100%" height="100%" filter="url(#aetheris-grain)" />
      </svg>

      <Navbar
        activeSection={activeSection}
        signedInEmail={signedInEmail}
        blueprintMode={blueprintMode}
        onToggleBlueprint={handleToggleBlueprint}
        onOpenPalette={() => setPaletteOpen(true)}
        onOpenSignIn={() => setSignInOpen(true)}
        onSignOut={handleSignOut}
      />

      <main>
        <HeroSection
          onGetStarted={() => setGetStartedOpen(true)}
          onSelectMetric={handleSelectMetric}
        />

        <ProductSection
          activeCapability={activeCapability}
          onSelectCapability={setActiveCapability}
          onOpenGetStarted={() => setGetStartedOpen(true)}
        />

        <RoutingLabSection />

        <ExecutionTraceSection />

        <CaseStudiesSection onSelectCaseStudy={setSelectedStudy} />

        <ContactSection onNotify={showToast} />
      </main>

      <Footer onOpenLegal={setLegalDocId} />

      {/* Modals & Overlays */}
      <CommandPalette
        open={paletteOpen}
        items={commandItems}
        onClose={() => setPaletteOpen(false)}
      />

      {blueprintMode && (
        <BlueprintHud
          activeSection={activeSection}
          onClose={() => setBlueprintMode(false)}
        />
      )}

      {signInOpen && (
        <SignInModal
          onClose={() => setSignInOpen(false)}
          onSuccess={handleSignInSuccess}
        />
      )}

      {getStartedOpen && (
        <GetStartedModal
          onClose={() => setGetStartedOpen(false)}
          onNotify={showToast}
        />
      )}

      {selectedStudy && (
        <CaseStudyModal
          study={selectedStudy}
          onClose={() => setSelectedStudy(null)}
          onRequestSimilar={() => scrollToSection('contact')}
        />
      )}

      {legalDocId && (
        <LegalModal
          doc={LEGAL_DOCUMENTS[legalDocId]}
          onClose={() => setLegalDocId(null)}
        />
      )}

      {/* Subtle Toast Feedback */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-50 max-w-sm px-5 py-3 rounded-xl bg-surface-container-high border border-primary-container/50 shadow-xl shadow-black/40 text-[13px] text-on-surface animate-modal-enter"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
