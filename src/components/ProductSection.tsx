import React, { useState, useMemo } from 'react';
import { Check, Copy, ArrowRight } from 'lucide-react';
import {
  ARCHITECTURE_PRISM_IMAGE,
  CAPABILITIES,
  CapabilityId,
} from '../data/aetherisData';

interface ProductSectionProps {
  activeCapability: CapabilityId;
  onSelectCapability: (id: CapabilityId) => void;
  onOpenGetStarted: () => void;
}

type CodeLang = 'curl' | 'typescript' | 'python';

export const ProductSection: React.FC<ProductSectionProps> = ({
  activeCapability,
  onSelectCapability,
  onOpenGetStarted,
}) => {
  const [codeLang, setCodeLang] = useState<CodeLang>('typescript');
  const [copied, setCopied] = useState(false);
  const [imgError, setImgError] = useState(false);

  // Interactive Inference & Capacity Estimator controls
  const [contextK, setContextK] = useState(64);
  const [dailyRequestsK, setDailyRequestsK] = useState(250);
  const [dedicatedCluster, setDedicatedCluster] = useState(true);

  const current = useMemo(
    () => CAPABILITIES.find((c) => c.id === activeCapability) ?? CAPABILITIES[0],
    [activeCapability]
  );

  const estimate = useMemo(() => {
    const contextFactor = Math.log2(Math.max(contextK, 4) / 4) * 14;
    const regionDiscount = dedicatedCluster ? 0.86 : 1.0;
    const p50 = Math.round((current.baseLatencyMs + contextFactor) * regionDiscount);
    const p99 = Math.round(p50 * 1.94 + (dedicatedCluster ? 12 : 48));
    const monthlyMillionsTokens = (dailyRequestsK * 1000 * 30 * (contextK * 18)) / 1_000_000;
    const effectiveRate = current.baseCostPerMillion * (dedicatedCluster ? 0.82 : 1);
    const monthlyCost = Math.round(monthlyMillionsTokens * effectiveRate * 0.045);
    const peakRps = Math.max(12, Math.round((dailyRequestsK * 1000) / 86400 * 3.8));
    return { p50, p99, monthlyCost, peakRps };
  }, [current, contextK, dailyRequestsK, dedicatedCluster]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(current.snippets[codeLang]);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section
      id="product"
      className="relative z-20 w-full py-20 sm:py-28 px-6 border-t border-outline-variant/60 bg-background"
    >
      <div className="max-w-7xl mx-auto flex flex-col gap-12">
        {/* Section Header + Interactive Capability Switcher */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <div className="max-w-2xl flex flex-col gap-4">
            <p className="text-[13px] font-medium text-primary-container tracking-[0.02em]">
              Platform Architecture
            </p>
            <h2 className="font-display font-medium text-[32px] sm:text-[42px] leading-[1.12] tracking-[-0.015em] text-on-surface text-balance">
              Engineered for predictable production scale
            </h2>
            <p className="text-[16px] leading-[1.6] text-on-surface-variant max-w-[60ch]">
              Inspect each layer of the Aetheris execution stack. Select any capability
              below or click a metric card above to compare specifications and request shapes.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Platform capabilities"
            className="flex flex-wrap sm:flex-nowrap items-center gap-1 p-1 rounded-xl bg-surface-container border border-outline-variant/80 w-fit"
          >
            {CAPABILITIES.map((cap) => {
              const isActive = cap.id === activeCapability;
              return (
                <button
                  key={cap.id}
                  role="tab"
                  type="button"
                  aria-selected={isActive}
                  onClick={() => onSelectCapability(cap.id)}
                  className={`px-4 py-2 rounded-lg text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors duration-150 ${
                    isActive
                      ? 'bg-primary text-on-primary'
                      : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  {cap.tabLabel}
                </button>
              );
            })}
          </div>
        </div>

        {/* Main 2-Column Interactive Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left Column: Capability Spec & Architecture Details */}
          <div className="lg:col-span-7 flex flex-col justify-between gap-8 p-6 sm:p-8 rounded-2xl bg-surface-container/75 border border-outline-variant/80">
            <div className="flex flex-col gap-5">
              <div className="flex flex-wrap items-baseline justify-between gap-4 pb-5 border-b border-outline-variant/60">
                <span className="font-mono text-[40px] sm:text-[48px] leading-none font-semibold text-on-surface tabular-nums">
                  {current.metricValue}
                </span>
                <span className="text-[13px] text-on-surface-variant">
                  {current.metricLabel}
                </span>
              </div>

              <h3 className="font-title text-[22px] sm:text-[26px] leading-[1.28] font-semibold tracking-[-0.015em] text-on-surface text-balance">
                {current.headline}
              </h3>

              <p className="text-[15px] leading-[1.65] text-on-surface-variant">
                {current.summary}
              </p>

              {/* Spec Table */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4 pt-2">
                {current.specs.map((spec) => (
                  <div
                    key={spec.label}
                    className="flex flex-col gap-1 pb-3 border-b border-outline-variant/50"
                  >
                    <span className="text-[12px] text-on-surface-variant">
                      {spec.label}
                    </span>
                    <span className="font-mono text-[15px] font-medium text-on-surface tabular-nums">
                      {spec.value}
                    </span>
                  </div>
                ))}
              </div>

              {/* Technical Notes */}
              <ul className="flex flex-col gap-2.5 pt-2">
                {current.architectureNotes.map((note) => (
                  <li
                    key={note}
                    className="flex items-start gap-3 text-[14px] leading-[1.55] text-on-surface/90"
                  >
                    <span
                      aria-hidden="true"
                      className="mt-2 w-1.5 h-1.5 rounded-full bg-primary-container shrink-0"
                    />
                    <span>{note}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-outline-variant/60">
              <span className="text-[13px] text-on-surface-variant">
                Available in us-west-1 · eu-central-1 · ap-northeast-1
              </span>
              <button
                type="button"
                onClick={onOpenGetStarted}
                className="inline-flex items-center gap-2 text-[14px] font-medium text-primary-container hover:text-on-surface transition-colors whitespace-nowrap"
              >
                Configure deployment
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Right Column: Optical Visual + SDK Snippet */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            <div className="relative overflow-hidden rounded-2xl border border-outline-variant/80 bg-surface-container-low aspect-[4/3]">
              {!imgError ? (
                <img
                  src={ARCHITECTURE_PRISM_IMAGE}
                  alt="Layered smoked obsidian optical glass planes with soft lavender rim lighting representing Aetheris compute tiers"
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="w-full h-full object-cover object-center"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-[radial-gradient(circle_at_60%_40%,rgba(192,132,252,0.22),#100E16_70%)]">
                  <span className="font-mono text-[13px] text-on-surface-variant">
                    Optical Compute Fabric
                  </span>
                </div>
              )}
              <div className="absolute inset-x-0 bottom-0 p-5 bg-gradient-to-t from-background/95 via-background/70 to-transparent">
                <p className="text-[13px] font-medium text-on-surface">
                  Isolated optical inference fabric
                </p>
                <p className="text-[12px] text-on-surface-variant mt-0.5">
                  Hardware-pinned weights · Zero multi-tenant cache bleed
                </p>
              </div>
            </div>

            {/* Interactive SDK Quickstart */}
            <div className="flex-1 flex flex-col rounded-2xl bg-surface-container-lowest border border-outline-variant/80 overflow-hidden">
              <div className="flex items-center justify-between gap-2 px-4 py-2.5 border-b border-outline-variant/70 bg-surface-container-low">
                <div className="flex items-center gap-1">
                  {(['typescript', 'python', 'curl'] as CodeLang[]).map((lang) => {
                    const active = codeLang === lang;
                    const label = lang === 'curl' ? 'cURL' : lang === 'typescript' ? 'TypeScript' : 'Python';
                    return (
                      <button
                        key={lang}
                        type="button"
                        onClick={() => setCodeLang(lang)}
                        className={`px-2.5 py-1 rounded-md text-[12px] font-medium transition-colors whitespace-nowrap ${
                          active
                            ? 'bg-surface-container-highest text-on-surface'
                            : 'text-on-surface-variant hover:text-on-surface'
                        }`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
                <button
                  type="button"
                  onClick={handleCopy}
                  aria-label="Copy code snippet"
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[12px] font-medium text-on-surface-variant hover:text-on-surface transition-colors whitespace-nowrap"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-primary-container" />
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
              <pre className="p-4 overflow-x-auto font-mono text-[12px] leading-[1.6] text-on-surface/90 flex-1">
                <code>{current.snippets[codeLang]}</code>
              </pre>
            </div>
          </div>
        </div>

        {/* Interactive Latency & Capacity Estimator */}
        <div className="p-6 sm:p-8 rounded-2xl bg-surface-container/60 border border-outline-variant/80">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5 flex flex-col gap-5">
              <div>
                <h3 className="font-title text-[20px] font-semibold text-on-surface">
                  Latency & capacity estimator
                </h3>
                <p className="text-[14px] text-on-surface-variant mt-1">
                  Adjust expected request profile to model median envelope and dedicated spend.
                </p>
              </div>

              <div className="flex flex-col gap-4">
                <label className="flex flex-col gap-2">
                  <div className="flex items-center justify-between text-[13px]">
                    <span className="text-on-surface-variant">Average context window</span>
                    <span className="font-mono text-on-surface tabular-nums">
                      {contextK >= 1000 ? `${(contextK / 1000).toFixed(1)}M` : `${contextK}K`} tokens
                    </span>
                  </div>
                  <input
                    type="range"
                    min={8}
                    max={1200}
                    step={8}
                    value={contextK}
                    onChange={(e) => setContextK(Number(e.target.value))}
                    className="w-full accent-[#C084FC]"
                  />
                </label>

                <label className="flex flex-col gap-2">
                  <div className="flex items-center justify-between text-[13px]">
                    <span className="text-on-surface-variant">Daily inference calls</span>
                    <span className="font-mono text-on-surface tabular-nums">
                      {dailyRequestsK >= 1000
                        ? `${(dailyRequestsK / 1000).toFixed(2)}M`
                        : `${dailyRequestsK}K`} / day
                    </span>
                  </div>
                  <input
                    type="range"
                    min={25}
                    max={2000}
                    step={25}
                    value={dailyRequestsK}
                    onChange={(e) => setDailyRequestsK(Number(e.target.value))}
                    className="w-full accent-[#C084FC]"
                  />
                </label>

                <div className="flex items-center justify-between pt-1">
                  <span className="text-[13px] text-on-surface-variant">Deployment topology</span>
                  <div className="flex items-center gap-1 p-1 rounded-lg bg-surface-container-low border border-outline-variant/70">
                    <button
                      type="button"
                      onClick={() => setDedicatedCluster(true)}
                      className={`px-3 py-1 rounded-md text-[12px] font-medium transition-colors whitespace-nowrap ${
                        dedicatedCluster
                          ? 'bg-surface-container-highest text-on-surface'
                          : 'text-on-surface-variant hover:text-on-surface'
                      }`}
                    >
                      Dedicated VPC
                    </button>
                    <button
                      type="button"
                      onClick={() => setDedicatedCluster(false)}
                      className={`px-3 py-1 rounded-md text-[12px] font-medium transition-colors whitespace-nowrap ${
                        !dedicatedCluster
                          ? 'bg-surface-container-highest text-on-surface'
                          : 'text-on-surface-variant hover:text-on-surface'
                      }`}
                    >
                      On-Demand
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-4 lg:pl-6 lg:border-l border-outline-variant/60">
              <div className="flex flex-col gap-1.5 py-2">
                <span className="text-[12px] text-on-surface-variant">Est. p50 Latency</span>
                <span className="font-mono text-[26px] sm:text-[28px] font-semibold text-on-surface tabular-nums">
                  {estimate.p50}ms
                </span>
                <span className="text-[12px] text-on-surface-variant">First token</span>
              </div>
              <div className="flex flex-col gap-1.5 py-2">
                <span className="text-[12px] text-on-surface-variant">Est. p99 Envelope</span>
                <span className="font-mono text-[26px] sm:text-[28px] font-semibold text-on-surface tabular-nums">
                  {estimate.p99}ms
                </span>
                <span className="text-[12px] text-on-surface-variant">Under peak burst</span>
              </div>
              <div className="flex flex-col gap-1.5 py-2">
                <span className="text-[12px] text-on-surface-variant">Peak Throughput</span>
                <span className="font-mono text-[26px] sm:text-[28px] font-semibold text-on-surface tabular-nums">
                  {estimate.peakRps}
                </span>
                <span className="text-[12px] text-on-surface-variant">Requests / sec</span>
              </div>
              <div className="flex flex-col gap-1.5 py-2">
                <span className="text-[12px] text-on-surface-variant">Modeled Monthly</span>
                <span className="font-mono text-[26px] sm:text-[28px] font-semibold text-primary-container tabular-nums">
                  ${estimate.monthlyCost.toLocaleString()}
                </span>
                <span className="text-[12px] text-on-surface-variant">Illustrative estimate</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
