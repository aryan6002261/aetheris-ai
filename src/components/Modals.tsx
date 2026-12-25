import React, { useEffect, useState } from 'react';
import { X, Eye, EyeOff, Check, Copy, Download, ArrowRight } from 'lucide-react';
import {
  CaseStudy,
  DEPLOYMENT_REGIONS,
  LegalDocument,
} from '../data/aetherisData';

interface ModalShellProps {
  onClose: () => void;
  title: string;
  maxWidth?: string;
  children: React.ReactNode;
}

const ModalShell: React.FC<ModalShellProps> = ({
  onClose,
  title,
  maxWidth = 'max-w-lg',
  children,
}) => {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/75 backdrop-blur-sm overflow-y-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`relative w-full ${maxWidth} max-h-[90vh] overflow-y-auto rounded-2xl bg-surface-container border border-outline-variant/90 shadow-2xl shadow-black/60 p-6 sm:p-8 animate-modal-enter`}
      >
        <div className="flex items-start justify-between gap-4 mb-6">
          <h2 className="font-display font-medium text-[24px] leading-[1.2] text-on-surface">
            {title}
          </h2>
          <button
            type="button"
            aria-label="Close dialog"
            onClick={onClose}
            className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-surface-container-high border border-outline-variant/80 text-on-surface-variant hover:text-on-surface hover:border-primary-container/60 transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
};

/* ---------------- Sign In Modal ---------------- */
interface SignInModalProps {
  onClose: () => void;
  onSuccess: (email: string) => void;
}

export const SignInModal: React.FC<SignInModalProps> = ({ onClose, onSuccess }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [forgotMode, setForgotMode] = useState(false);
  const [resetSent, setResetSent] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Enter a valid work email address.');
      return;
    }

    if (forgotMode) {
      setError('');
      setResetSent(true);
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setError('');
    onSuccess(email.trim());
    onClose();
  };

  return (
    <ModalShell
      onClose={onClose}
      title={forgotMode ? 'Reset workspace password' : 'Sign in to Aetheris'}
    >
      {resetSent ? (
        <div className="flex flex-col gap-5 py-2">
          <p className="text-[15px] leading-[1.6] text-on-surface-variant">
            If an account matches <span className="text-on-surface font-mono text-[13px]">{email}</span>,
            password reset instructions have been queued.
          </p>
          <button
            type="button"
            onClick={() => {
              setForgotMode(false);
              setResetSent(false);
            }}
            className="w-full py-3 rounded-full bg-primary text-on-primary text-[14px] font-medium"
          >
            Back to Sign In
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
          <p className="text-[14px] text-on-surface-variant -mt-3">
            Access your regional clusters, API keys, and usage receipts.
          </p>

          <label className="flex flex-col gap-2">
            <span className="text-[13px] font-medium text-on-surface">Work email</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@company.com"
              className="w-full px-4 py-3 rounded-xl bg-surface-container-lowest border border-outline-variant text-[14px] text-on-surface placeholder:text-outline focus:border-primary-container"
            />
          </label>

          {!forgotMode && (
            <label className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="text-[13px] font-medium text-on-surface">Password</span>
                <button
                  type="button"
                  onClick={() => {
                    setForgotMode(true);
                    setError('');
                  }}
                  className="text-[12px] text-primary-container hover:text-on-surface transition-colors"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="w-full px-4 py-3 pr-11 rounded-xl bg-surface-container-lowest border border-outline-variant text-[14px] text-on-surface placeholder:text-outline focus:border-primary-container"
                />
                <button
                  type="button"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-on-surface"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </label>
          )}

          {error && <p className="text-[13px] text-error">{error}</p>}

          <button
            type="submit"
            className="w-full py-3.5 rounded-full bg-primary text-on-primary text-[14px] font-medium transition-transform duration-150 hover:scale-[1.01] active:scale-[0.99]"
          >
            {forgotMode ? 'Send Reset Link' : 'Continue'}
          </button>

          {forgotMode ? (
            <button
              type="button"
              onClick={() => {
                setForgotMode(false);
                setError('');
              }}
              className="text-[13px] text-on-surface-variant hover:text-on-surface transition-colors"
            >
              Return to sign in
            </button>
          ) : (
            <p className="text-[12px] text-center text-on-surface-variant">
              Preview session is stored locally in your browser.
            </p>
          )}
        </form>
      )}
    </ModalShell>
  );
};

/* ---------------- Get Started Modal ---------------- */
interface GetStartedModalProps {
  onClose: () => void;
  onNotify: (msg: string) => void;
}

const TIERS = [
  {
    id: 'dedicated-cloud',
    name: 'Dedicated Cloud',
    detail: 'Managed single-tenant accelerators with 99.99% uptime SLA.',
    note: 'Starts in ~4 minutes',
  },
  {
    id: 'hybrid-vpc',
    name: 'Hybrid VPC',
    detail: 'Private network peering into AWS, GCP, or Azure with BYOK encryption.',
    note: 'Zero public transit',
  },
  {
    id: 'on-prem',
    name: 'Air-Gapped On-Premise',
    detail: 'Containerized inference stack for sovereign or classified environments.',
    note: 'Offline license bundle',
  },
];

export const GetStartedModal: React.FC<GetStartedModalProps> = ({
  onClose,
  onNotify,
}) => {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [tier, setTier] = useState(TIERS[0].id);
  const [region, setRegion] = useState(DEPLOYMENT_REGIONS[0].code);
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  const endpointUrl = `https://${region}.api.aetheris.ai/v1/infer`;

  const handleComplete = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Enter a valid work email address.');
      return;
    }
    setError('');
    setStep(3);
    onNotify('Starter deployment configuration generated.');
  };

  const handleCopyEndpoint = async () => {
    try {
      await navigator.clipboard.writeText(endpointUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const handleDownloadConfig = () => {
    const payload = {
      workspace: email.trim(),
      deploymentTier: tier,
      primaryRegion: region,
      endpoint: endpointUrl,
      zeroRetention: true,
      targetLatencyMs: 120,
      generatedAt: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `aetheris-${region}-config.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <ModalShell
      onClose={onClose}
      title={
        step === 1
          ? 'Choose deployment topology'
          : step === 2
          ? 'Select region & owner'
          : 'Starter configuration ready'
      }
      maxWidth="max-w-xl"
    >
      <div className="flex items-center gap-2 text-[12px] text-on-surface-variant -mt-3 mb-6">
        <span className={step === 1 ? 'text-primary-container font-medium' : ''}>
          1. Topology
        </span>
        <span aria-hidden="true">/</span>
        <span className={step === 2 ? 'text-primary-container font-medium' : ''}>
          2. Region
        </span>
        <span aria-hidden="true">/</span>
        <span className={step === 3 ? 'text-primary-container font-medium' : ''}>
          3. Config
        </span>
      </div>

      {step === 1 && (
        <div className="flex flex-col gap-3">
          {TIERS.map((item) => {
            const active = tier === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTier(item.id)}
                className={`text-left p-5 rounded-xl border transition-colors ${
                  active
                    ? 'bg-surface-container-high border-primary-container'
                    : 'bg-surface-container-lowest border-outline-variant hover:border-outline'
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="text-[15px] font-semibold text-on-surface">
                    {item.name}
                  </span>
                  <span className="text-[12px] text-on-surface-variant">
                    {item.note}
                  </span>
                </div>
                <p className="text-[13px] text-on-surface-variant mt-1.5 leading-[1.5]">
                  {item.detail}
                </p>
              </button>
            );
          })}
          <div className="flex justify-end pt-4">
            <button
              type="button"
              onClick={() => setStep(2)}
              className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-primary text-on-primary text-[14px] font-medium"
            >
              Continue
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {step === 2 && (
        <form onSubmit={handleComplete} noValidate className="flex flex-col gap-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {DEPLOYMENT_REGIONS.map((item) => {
              const active = region === item.code;
              return (
                <button
                  key={item.code}
                  type="button"
                  onClick={() => setRegion(item.code)}
                  className={`text-left p-4 rounded-xl border transition-colors ${
                    active
                      ? 'bg-surface-container-high border-primary-container'
                      : 'bg-surface-container-lowest border-outline-variant hover:border-outline'
                  }`}
                >
                  <p className="text-[14px] font-medium text-on-surface">{item.city}</p>
                  <p className="font-mono text-[12px] text-on-surface-variant mt-0.5">
                    {item.code} · {item.residency}
                  </p>
                </button>
              );
            })}
          </div>

          <label className="flex flex-col gap-2">
            <span className="text-[13px] font-medium text-on-surface">
              Workspace owner email
            </span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="engineering@company.com"
              className="w-full px-4 py-3 rounded-xl bg-surface-container-lowest border border-outline-variant text-[14px] text-on-surface placeholder:text-outline focus:border-primary-container"
            />
            {error && <span className="text-[12px] text-error">{error}</span>}
          </label>

          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="px-5 py-2.5 rounded-full text-[14px] text-on-surface-variant hover:text-on-surface transition-colors"
            >
              Back
            </button>
            <button
              type="submit"
              className="px-7 py-3 rounded-full bg-primary text-on-primary text-[14px] font-medium"
            >
              Generate Config
            </button>
          </div>
        </form>
      )}

      {step === 3 && (
        <div className="flex flex-col gap-5">
          <div className="p-4 rounded-xl bg-surface-container-lowest border border-outline-variant flex flex-col gap-3">
            <div className="flex items-center justify-between text-[13px]">
              <span className="text-on-surface-variant">Assigned endpoint</span>
              <button
                type="button"
                onClick={handleCopyEndpoint}
                className="inline-flex items-center gap-1.5 text-primary-container hover:text-on-surface transition-colors"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    Copy
                  </>
                )}
              </button>
            </div>
            <code className="font-mono text-[13px] text-on-surface break-all">
              {endpointUrl}
            </code>
            <div className="pt-2 border-t border-outline-variant/60 flex flex-wrap gap-x-4 gap-y-1 text-[12px] text-on-surface-variant">
              <span>Tier: {TIERS.find((t) => t.id === tier)?.name}</span>
              <span>·</span>
              <span>Owner: {email}</span>
              <span>·</span>
              <span>Zero retention enabled</span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <button
              type="button"
              onClick={handleDownloadConfig}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-surface-container-high border border-outline-variant text-[14px] font-medium text-on-surface hover:border-primary-container/60 transition-colors"
            >
              <Download className="w-4 h-4" />
              Download JSON
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-7 py-3 rounded-full bg-primary text-on-primary text-[14px] font-medium"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </ModalShell>
  );
};

/* ---------------- Case Study Modal ---------------- */
interface CaseStudyModalProps {
  study: CaseStudy;
  onClose: () => void;
  onRequestSimilar: () => void;
}

export const CaseStudyModal: React.FC<CaseStudyModalProps> = ({
  study,
  onClose,
  onRequestSimilar,
}) => {
  return (
    <ModalShell onClose={onClose} title={study.client} maxWidth="max-w-2xl">
      <div className="flex flex-wrap items-center gap-2 text-[12px] text-on-surface-variant -mt-3 mb-5">
        <span>{study.industry}</span>
        <span aria-hidden="true">·</span>
        <span>{study.region}</span>
        <span aria-hidden="true">·</span>
        <span>{study.timeframe}</span>
      </div>

      <h3 className="font-title text-[22px] font-semibold leading-[1.3] text-on-surface mb-6">
        {study.title}
      </h3>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-5 border-y border-outline-variant/60 mb-6">
        {study.outcomes.map((o) => (
          <div key={o.label} className="flex flex-col gap-1">
            <span className="font-mono text-[24px] font-semibold text-on-surface tabular-nums">
              {o.value}
            </span>
            <span className="text-[12px] text-on-surface-variant leading-[1.4]">
              {o.label}
            </span>
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-5 text-[14px] leading-[1.65] text-on-surface-variant mb-6">
        <div>
          <h4 className="text-[13px] font-semibold text-on-surface mb-1.5">
            Challenge
          </h4>
          <p>{study.challenge}</p>
        </div>
        <div>
          <h4 className="text-[13px] font-semibold text-on-surface mb-1.5">
            Deployment Architecture
          </h4>
          <p>{study.solution}</p>
        </div>
      </div>

      <blockquote className="p-5 rounded-xl bg-surface-container-lowest border border-outline-variant/70 mb-6">
        <p className="text-[14px] leading-[1.65] text-on-surface/95 mb-3">
          “{study.quote.text}”
        </p>
        <footer className="text-[12px] text-on-surface-variant">
          <span className="text-on-surface font-medium">{study.quote.author}</span>
          {' · '}
          {study.quote.role}, {study.quote.organization}
        </footer>
      </blockquote>

      <div className="flex flex-wrap items-center justify-end gap-3">
        <button
          type="button"
          onClick={onClose}
          className="px-5 py-2.5 rounded-full text-[14px] text-on-surface-variant hover:text-on-surface"
        >
          Close
        </button>
        <button
          type="button"
          onClick={() => {
            onClose();
            onRequestSimilar();
          }}
          className="px-6 py-2.5 rounded-full bg-primary text-on-primary text-[14px] font-medium"
        >
          Plan a similar deployment
        </button>
      </div>
    </ModalShell>
  );
};

/* ---------------- Legal Modal ---------------- */
interface LegalModalProps {
  doc: LegalDocument;
  onClose: () => void;
}

export const LegalModal: React.FC<LegalModalProps> = ({ doc, onClose }) => {
  return (
    <ModalShell onClose={onClose} title={doc.title} maxWidth="max-w-xl">
      <p className="text-[12px] text-on-surface-variant -mt-3 mb-6">
        {doc.updated}
      </p>
      <div className="flex flex-col gap-5">
        {doc.sections.map((section) => (
          <div key={section.heading}>
            <h3 className="text-[15px] font-semibold text-on-surface mb-1.5">
              {section.heading}
            </h3>
            <p className="text-[14px] leading-[1.65] text-on-surface-variant">
              {section.body}
            </p>
          </div>
        ))}
      </div>
      <div className="flex justify-end pt-6 mt-6 border-t border-outline-variant/60">
        <button
          type="button"
          onClick={onClose}
          className="px-6 py-2.5 rounded-full bg-surface-container-high border border-outline-variant text-[14px] font-medium text-on-surface hover:border-primary-container/60"
        >
          Close
        </button>
      </div>
    </ModalShell>
  );
};
