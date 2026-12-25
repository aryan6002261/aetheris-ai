import React, { useState, useEffect } from 'react';
import { CheckCircle2, Mail, Globe, ShieldCheck } from 'lucide-react';
import { COMPLIANCE_ITEMS, DEPLOYMENT_REGIONS } from '../data/aetherisData';

interface SavedInquiry {
  name: string;
  email: string;
  company: string;
  useCase: string;
  submittedAt: string;
}

const STORAGE_KEY = 'aetheris_last_inquiry';

export const ContactSection: React.FC<{ onNotify: (msg: string) => void }> = ({
  onNotify,
}) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [useCase, setUseCase] = useState('Sub-second inference API');
  const [volume, setVolume] = useState('10M – 100M tokens / month');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState<SavedInquiry | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        setSubmitted(JSON.parse(raw) as SavedInquiry);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const validate = () => {
    const next: Record<string, string> = {};
    if (!name.trim()) next.name = 'Please enter your full name.';
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = 'Please enter a valid work email address.';
    }
    if (!company.trim()) next.company = 'Please enter your organization name.';
    if (message.trim().length < 12) {
      next.message = 'Share a short summary of your workload (at least 12 characters).';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const receipt: SavedInquiry = {
      name: name.trim(),
      email: email.trim(),
      company: company.trim(),
      useCase,
      submittedAt: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
    };

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(receipt));
    } catch {
      // Ignore storage errors
    }

    setSubmitted(receipt);
    onNotify('Inquiry received. Our solutions team will respond within one business day.');
  };

  const handleReset = () => {
    setSubmitted(null);
    setName('');
    setEmail('');
    setCompany('');
    setMessage('');
    setErrors({});
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  };

  return (
    <section
      id="contact"
      className="relative z-20 w-full py-20 sm:py-28 px-6 border-t border-outline-variant/60 bg-background"
    >
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        {/* Left Column: Direct Info & Regions */}
        <div className="lg:col-span-5 flex flex-col gap-8">
          <div className="flex flex-col gap-4">
            <p className="text-[13px] font-medium text-primary-container tracking-[0.02em]">
              Contact
            </p>
            <h2 className="font-display font-medium text-[32px] sm:text-[40px] leading-[1.12] tracking-[-0.015em] text-on-surface text-balance">
              Plan your enterprise deployment
            </h2>
            <p className="text-[15px] leading-[1.65] text-on-surface-variant max-w-[50ch]">
              Speak directly with solutions engineering to scope latency targets, VPC peering,
              regional data residency, and volume pricing.
            </p>
          </div>

          <div className="flex flex-col gap-6 pt-6 border-t border-outline-variant/60">
            <div className="flex items-start gap-3">
              <Mail className="w-4 h-4 text-primary-container mt-1 shrink-0" />
              <div>
                <p className="text-[13px] font-medium text-on-surface">Enterprise Sales</p>
                <a
                  href="mailto:enterprise@aetheris.ai"
                  className="text-[14px] text-on-surface-variant hover:text-primary-container transition-colors"
                >
                  enterprise@aetheris.ai
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Globe className="w-4 h-4 text-primary-container mt-1 shrink-0" />
              <div className="w-full">
                <p className="text-[13px] font-medium text-on-surface mb-2.5">
                  Active Inference Regions
                </p>
                <div className="grid grid-cols-2 gap-y-2.5 gap-x-4">
                  {DEPLOYMENT_REGIONS.map((region) => (
                    <div key={region.code} className="flex flex-col">
                      <span className="text-[13px] text-on-surface">{region.city}</span>
                      <span className="font-mono text-[11px] text-on-surface-variant">
                        {region.code}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <ShieldCheck className="w-4 h-4 text-primary-container mt-1 shrink-0" />
              <div>
                <p className="text-[13px] font-medium text-on-surface mb-1">
                  Compliance & Assurance
                </p>
                <p className="text-[13px] text-on-surface-variant leading-[1.6]">
                  {COMPLIANCE_ITEMS.join(' · ')}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Validated Lead Capture Form */}
        <div className="lg:col-span-7 p-6 sm:p-8 rounded-2xl bg-surface-container/75 border border-outline-variant/80">
          {submitted ? (
            <div className="py-10 flex flex-col items-center text-center gap-4">
              <CheckCircle2 className="w-10 h-10 text-primary-container" strokeWidth={1.6} />
              <h3 className="font-title text-[22px] font-semibold text-on-surface">
                Deployment inquiry logged
              </h3>
              <p className="text-[15px] leading-[1.6] text-on-surface-variant max-w-md">
                Thank you, {submitted.name}. We recorded your request for{' '}
                <span className="text-on-surface">{submitted.company}</span> regarding{' '}
                <span className="text-on-surface">{submitted.useCase}</span> on{' '}
                {submitted.submittedAt}. Confirmation copy prepared for{' '}
                <span className="font-mono text-[13px] text-on-surface">{submitted.email}</span>.
              </p>
              <button
                type="button"
                onClick={handleReset}
                className="mt-4 px-6 py-2.5 rounded-full bg-surface-container-high border border-outline-variant text-[14px] font-medium text-on-surface hover:border-primary-container/60 transition-colors"
              >
                Submit another inquiry
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <label className="flex flex-col gap-2">
                  <span className="text-[13px] font-medium text-on-surface">Full name</span>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (errors.name) setErrors((p) => ({ ...p, name: '' }));
                    }}
                    placeholder="Alex Morgan"
                    className={`w-full px-4 py-3 rounded-xl bg-surface-container-lowest border text-[14px] text-on-surface placeholder:text-outline transition-colors ${
                      errors.name ? 'border-error' : 'border-outline-variant focus:border-primary-container'
                    }`}
                  />
                  {errors.name && (
                    <span className="text-[12px] text-error">{errors.name}</span>
                  )}
                </label>

                <label className="flex flex-col gap-2">
                  <span className="text-[13px] font-medium text-on-surface">Work email</span>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (errors.email) setErrors((p) => ({ ...p, email: '' }));
                    }}
                    placeholder="alex@company.com"
                    className={`w-full px-4 py-3 rounded-xl bg-surface-container-lowest border text-[14px] text-on-surface placeholder:text-outline transition-colors ${
                      errors.email ? 'border-error' : 'border-outline-variant focus:border-primary-container'
                    }`}
                  />
                  {errors.email && (
                    <span className="text-[12px] text-error">{errors.email}</span>
                  )}
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <label className="flex flex-col gap-2">
                  <span className="text-[13px] font-medium text-on-surface">Company</span>
                  <input
                    type="text"
                    value={company}
                    onChange={(e) => {
                      setCompany(e.target.value);
                      if (errors.company) setErrors((p) => ({ ...p, company: '' }));
                    }}
                    placeholder="Northwind Holdings"
                    className={`w-full px-4 py-3 rounded-xl bg-surface-container-lowest border text-[14px] text-on-surface placeholder:text-outline transition-colors ${
                      errors.company ? 'border-error' : 'border-outline-variant focus:border-primary-container'
                    }`}
                  />
                  {errors.company && (
                    <span className="text-[12px] text-error">{errors.company}</span>
                  )}
                </label>

                <label className="flex flex-col gap-2">
                  <span className="text-[13px] font-medium text-on-surface">Primary use case</span>
                  <select
                    value={useCase}
                    onChange={(e) => setUseCase(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-surface-container-lowest border border-outline-variant text-[14px] text-on-surface focus:border-primary-container"
                  >
                    <option value="Sub-second inference API">Sub-second inference API</option>
                    <option value="Autonomous workflow runtime">Autonomous workflow runtime</option>
                    <option value="2.4M long-context analysis">2.4M long-context analysis</option>
                    <option value="Dedicated VPC / on-premise">Dedicated VPC / on-premise</option>
                  </select>
                </label>
              </div>

              <label className="flex flex-col gap-2">
                <span className="text-[13px] font-medium text-on-surface">
                  Estimated monthly volume
                </span>
                <select
                  value={volume}
                  onChange={(e) => setVolume(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-surface-container-lowest border border-outline-variant text-[14px] text-on-surface focus:border-primary-container"
                >
                  <option value="Under 10M tokens / month">Under 10M tokens / month</option>
                  <option value="10M – 100M tokens / month">10M – 100M tokens / month</option>
                  <option value="100M – 1B tokens / month">100M – 1B tokens / month</option>
                  <option value="Over 1B tokens / month">Over 1B tokens / month</option>
                </select>
              </label>

              <label className="flex flex-col gap-2">
                <span className="text-[13px] font-medium text-on-surface">Project details</span>
                <textarea
                  rows={4}
                  value={message}
                  onChange={(e) => {
                    setMessage(e.target.value);
                    if (errors.message) setErrors((p) => ({ ...p, message: '' }));
                  }}
                  placeholder="Describe your latency targets, preferred cloud region, and compliance requirements."
                  className={`w-full px-4 py-3 rounded-xl bg-surface-container-lowest border text-[14px] text-on-surface placeholder:text-outline resize-y transition-colors ${
                    errors.message ? 'border-error' : 'border-outline-variant focus:border-primary-container'
                  }`}
                />
                {errors.message && (
                  <span className="text-[12px] text-error">{errors.message}</span>
                )}
              </label>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
                <span className="text-[12px] text-on-surface-variant">
                  Zero spam. Responses within 1 business day.
                </span>
                <button
                  type="submit"
                  className="inline-flex items-center justify-center px-8 py-3.5 rounded-full bg-primary text-on-primary text-[14px] font-medium whitespace-nowrap transition-transform duration-150 hover:scale-[1.02] active:scale-[0.98]"
                >
                  Send Request
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
};
