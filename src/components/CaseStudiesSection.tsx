import React, { useState, useMemo } from 'react';
import { ArrowUpRight } from 'lucide-react';
import {
  CASE_STUDIES,
  CaseStudy,
  IndustryFilter,
} from '../data/aetherisData';

interface CaseStudiesSectionProps {
  onSelectCaseStudy: (study: CaseStudy) => void;
}

const FILTERS: IndustryFilter[] = [
  'All',
  'Finance',
  'Logistics',
  'Healthcare',
  'Developer Tools',
];

const CaseStudyGraphic: React.FC<{ variant: 'healthcare' | 'devtools' }> = ({
  variant,
}) => {
  if (variant === 'healthcare') {
    return (
      <div className="w-full h-full bg-[radial-gradient(ellipse_at_30%_30%,rgba(192,132,252,0.18),#100E16_70%)] flex items-center justify-center p-6">
        <svg
          viewBox="0 0 360 180"
          className="w-full h-full max-w-[320px] opacity-90"
          aria-hidden="true"
        >
          {[0, 1, 2, 3, 4].map((row) => (
            <g key={row} transform={`translate(24, ${26 + row * 30})`}>
              <rect
                x="0"
                y="0"
                width="312"
                height="16"
                rx="4"
                fill="#1E1A28"
                stroke="#2E2838"
              />
              <rect
                x="6"
                y="4"
                width={row === 2 ? 236 : row === 0 ? 190 : 120 + row * 28}
                height="8"
                rx="2"
                fill={row === 2 ? '#C084FC' : '#3C3252'}
              />
            </g>
          ))}
        </svg>
      </div>
    );
  }

  return (
    <div className="w-full h-full bg-[radial-gradient(ellipse_at_70%_30%,rgba(232,121,249,0.16),#100E16_70%)] flex items-center justify-center p-6">
      <svg
        viewBox="0 0 360 180"
        className="w-full h-full max-w-[320px] opacity-90"
        aria-hidden="true"
      >
        <path
          d="M40 120 L110 70 L180 95 L250 45 L320 75"
          fill="none"
          stroke="#C084FC"
          strokeWidth="2"
        />
        <path
          d="M40 120 L110 135 L180 95 L250 128 L320 75"
          fill="none"
          stroke="#4A3F63"
          strokeWidth="1.5"
          strokeDasharray="4 4"
        />
        {[
          [40, 120],
          [110, 70],
          [180, 95],
          [250, 45],
          [320, 75],
          [110, 135],
          [250, 128],
        ].map(([cx, cy], idx) => (
          <circle
            key={idx}
            cx={cx}
            cy={cy}
            r={idx === 3 ? 6 : 4}
            fill={idx === 3 ? '#E879F9' : '#F5F2F8'}
            stroke="#08080C"
            strokeWidth="2"
          />
        ))}
      </svg>
    </div>
  );
};

export const CaseStudiesSection: React.FC<CaseStudiesSectionProps> = ({
  onSelectCaseStudy,
}) => {
  const [filter, setFilter] = useState<IndustryFilter>('All');
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const visibleStudies = useMemo(() => {
    if (filter === 'All') return CASE_STUDIES;
    return CASE_STUDIES.filter((s) => s.industry === filter);
  }, [filter]);

  return (
    <section
      id="case-studies"
      className="relative z-20 w-full py-20 sm:py-28 px-6 border-t border-outline-variant/60 bg-surface-container-lowest/70"
    >
      <div className="max-w-7xl mx-auto flex flex-col gap-12">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <div className="max-w-2xl flex flex-col gap-4">
            <p className="text-[13px] font-medium text-primary-container tracking-[0.02em]">
              Case Studies
            </p>
            <h2 className="font-display font-medium text-[32px] sm:text-[42px] leading-[1.12] tracking-[-0.015em] text-on-surface text-balance">
              Measured outcomes in production
            </h2>
            <p className="text-[16px] leading-[1.6] text-on-surface-variant max-w-[60ch]">
              Organizations running regulated clearing, global freight routing, clinical
              compliance, and developer security on Aetheris infrastructure.
            </p>
          </div>

          {/* Interactive Industry Filter */}
          <div
            role="group"
            aria-label="Filter case studies by industry"
            className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-surface-container border border-outline-variant/80 w-fit"
          >
            {FILTERS.map((item) => {
              const active = filter === item;
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => setFilter(item)}
                  className={`px-3.5 py-2 rounded-lg text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors duration-150 ${
                    active
                      ? 'bg-primary text-on-primary'
                      : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  {item}
                </button>
              );
            })}
          </div>
        </div>

        {/* Case Study Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
          {visibleStudies.map((study) => {
            const hasImage = study.image && !failedImages[study.id];
            return (
              <article
                key={study.id}
                onClick={() => onSelectCaseStudy(study)}
                className="group cursor-pointer flex flex-col rounded-2xl overflow-hidden bg-surface-container/70 border border-outline-variant/80 transition-colors duration-150 hover:border-primary-container/60"
              >
                <div className="relative aspect-[16/9] w-full overflow-hidden border-b border-outline-variant/60 bg-surface-container-low">
                  {hasImage ? (
                    <img
                      src={study.image}
                      alt={`${study.client} — ${study.title}`}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedImages((prev) => ({ ...prev, [study.id]: true }))
                      }
                      className="w-full h-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <CaseStudyGraphic
                      variant={
                        study.visualVariant === 'healthcare' ? 'healthcare' : 'devtools'
                      }
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-transparent to-transparent" />
                  <div className="absolute bottom-4 left-5 right-5 flex items-end justify-between gap-4">
                    <div>
                      <span className="font-mono text-[28px] leading-none font-semibold text-on-surface tabular-nums">
                        {study.headlineMetric}
                      </span>
                      <p className="text-[12px] text-on-surface/85 mt-1">
                        {study.headlineMetricLabel}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex-1 flex flex-col justify-between gap-5 p-6">
                  <div className="flex flex-col gap-3">
                    <div className="flex flex-wrap items-center gap-2 text-[12px] text-on-surface-variant">
                      <span>{study.industry}</span>
                      <span aria-hidden="true">·</span>
                      <span>{study.region}</span>
                      <span aria-hidden="true">·</span>
                      <span>{study.timeframe}</span>
                    </div>

                    <h3 className="font-title text-[20px] leading-[1.3] font-semibold text-on-surface group-hover:text-primary-container transition-colors">
                      {study.title}
                    </h3>

                    <p className="text-[14px] leading-[1.6] text-on-surface-variant">
                      {study.summary}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t border-outline-variant/50">
                    <span className="text-[13px] font-medium text-on-surface">
                      {study.client}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectCaseStudy(study);
                      }}
                      className="inline-flex items-center gap-1 text-[13px] font-medium text-primary-container hover:text-on-surface transition-colors whitespace-nowrap"
                    >
                      Read case study
                      <ArrowUpRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
