import React, { useState, useEffect, useCallback } from 'react';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { ProductSection } from './components/ProductSection';
import { CaseStudiesSection } from './components/CaseStudiesSection';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import {
  CaseStudyModal,
  GetStartedModal,
  LegalModal,
  SignInModal,
} from './components/Modals';
import {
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

  const showToast = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((prev) => (prev === message ? null : prev));
    }, 3400);
  }, []);

  // Scroll-spy for active navigation underline
  useEffect(() => {
    const ids = ['home', 'product', 'case-studies', 'contact'];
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
      { rootMargin: '-35% 0px -45% 0px', threshold: [0.1, 0.25, 0.5] }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const handleSelectMetric = (id: CapabilityId) => {
    setActiveCapability(id);
    const el = document.getElementById('product');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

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

  return (
    <div className="relative min-h-screen w-full bg-background text-on-background">
      {/* Subtle Grain Texture Overlay (Inline SVG Filter matching Stitch export) */}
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

        <CaseStudiesSection onSelectCaseStudy={setSelectedStudy} />

        <ContactSection onNotify={showToast} />
      </main>

      <Footer onOpenLegal={setLegalDocId} />

      {/* Modals */}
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
          onRequestSimilar={() => {
            const el = document.getElementById('contact');
            if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }}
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
