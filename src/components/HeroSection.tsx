import React, { useState } from 'react';
import { ArrowDownRight, Zap, ShieldCheck, Clock, Cpu } from 'lucide-react';
import {
  BINARY_STREAMS,
  CapabilityId,
  HERO_METRICS,
  HERO_WAVE_IMAGE,
} from '../data/aetherisData';
import { NeuralLatticeCanvas } from './NeuralLatticeCanvas';

interface HeroSectionProps {
  onGetStarted: () => void;
  onSelectMetric: (id: CapabilityId) => void;
}

const MetricIcon: React.FC<{ name: 'zap' | 'shield' | 'clock' | 'cpu' }> = ({ name }) => {
  const cls = 'w-5 h-5 text-primary-container shrink-0';
  switch (name) {
    case 'zap':
      return <Zap className={cls} strokeWidth={1.8} aria-hidden="true" />;
    case 'shield':
      return <ShieldCheck className={cls} strokeWidth={1.8} aria-hidden="true" />;
    case 'clock':
      return <Clock className={cls} strokeWidth={1.8} aria-hidden="true" />;
    case 'cpu':
      return <Cpu className={cls} strokeWidth={1.8} aria-hidden="true" />;
  }
};

export const HeroSection: React.FC<HeroSectionProps> = ({
  onGetStarted,
  onSelectMetric,
}) => {
  const [imgError, setImgError] = useState(false);

  return (
    <section
      id="home"
      className="relative min-h-screen w-full overflow-hidden flex flex-col justify-between bg-background pt-28 sm:pt-32"
    >
      {/* Hero 3D Abstract Pink-Purple Wave Background */}
      <div
        className="pointer-events-none absolute inset-0 z-0 flex items-center justify-center overflow-hidden"
        aria-hidden="true"
      >
        {!imgError ? (
          <img
            src={HERO_WAVE_IMAGE}
            alt=""
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="w-full max-w-7xl h-full object-cover object-center mix-blend-screen animate-wave-breath opacity-80"
          />
        ) : (
          <div className="w-full h-full bg-[radial-gradient(ellipse_70%_50%_at_50%_45%,rgba(192,132,252,0.28),rgba(232,121,249,0.14)_40%,transparent_75%)]" />
        )}
        {/* Contrast scrim preserving headline legibility over luminous wave */}
        <div className="absolute inset-0 bg-gradient-to-b from-background/85 via-background/58 to-background" />
      </div>

      {/* Interactive Optical Lattice */}
      <NeuralLatticeCanvas />

      {/* Subtle Floating Binary Sequences (matching Stitch export) */}
      <div
        className="pointer-events-none absolute inset-0 z-10 overflow-hidden select-none"
        aria-hidden="true"
      >
        {BINARY_STREAMS.map((stream) => (
          <span
            key={stream.text}
            className={`absolute font-mono text-[12px] tracking-[0.04em] tabular-nums ${stream.className}`}
          >
            {stream.text}
          </span>
        ))}
      </div>

      {/* Hero Centerpiece */}
      <div className="relative z-20 flex-1 flex items-center justify-center px-6 py-16 sm:py-20">
        <div className="max-w-4xl mx-auto text-center flex flex-col items-center gap-6">
          <h1 className="font-display font-semibold text-[40px] leading-[1.06] sm:text-[60px] lg:text-[72px] tracking-[-0.025em] text-on-surface text-balance">
            Intelligence Designed To Evolve
          </h1>

          <p className="font-body text-[16px] sm:text-[18px] leading-[1.6] text-on-surface/88 max-w-[62ch] text-pretty">
            Enterprise foundation models built for sub-second reasoning, autonomous
            execution, and continuous adaptation across your global infrastructure.
          </p>

          <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={onGetStarted}
              className="inline-flex items-center justify-center px-8 py-4 rounded-full bg-primary text-on-primary text-[14px] font-medium whitespace-nowrap transition-transform duration-150 hover:scale-[1.02] hover:bg-on-surface active:scale-[0.98]"
            >
              Get Started
            </button>
            <a
              href="#trace-studio"
              className="inline-flex items-center justify-center gap-2 px-7 py-4 rounded-full bg-surface-container/75 border border-outline-variant text-on-surface text-[14px] font-medium whitespace-nowrap backdrop-blur-md transition-colors duration-150 hover:border-primary-container/70 hover:bg-surface-container-high"
            >
              Replay Live Trace
              <ArrowDownRight className="w-4 h-4 text-primary-container" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>

      {/* Bottom Key Metrics Grid */}
      <div className="relative z-20 w-full px-6 pb-8 sm:pb-10">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
            {HERO_METRICS.map((metric) => (
              <button
                key={metric.id}
                type="button"
                onClick={() => onSelectMetric(metric.id)}
                className="group text-left h-full flex flex-col justify-between gap-3 p-6 rounded-2xl bg-surface-container/60 backdrop-blur-md border border-outline-variant/80 transition-all duration-150 hover:border-primary-container/60 hover:bg-surface-container/80"
              >
                <div className="w-full flex items-center justify-between gap-3">
                  <span className="font-mono text-[28px] leading-[34px] font-semibold tracking-[-0.02em] text-on-surface tabular-nums">
                    {metric.value}
                  </span>
                  <MetricIcon name={metric.icon} />
                </div>
                <span className="font-body text-[13px] leading-[20px] text-on-surface-variant group-hover:text-on-surface transition-colors">
                  {metric.label}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
