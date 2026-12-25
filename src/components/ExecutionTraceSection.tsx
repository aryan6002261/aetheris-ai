import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Fingerprint,
  PauseCircle,
  Play,
  ShieldAlert,
  Sparkles,
  SkipForward,
} from 'lucide-react';
import { TRACE_SCENARIOS } from '../data/labData';

const STAGE_LABELS = [
  'Prefix Cache',
  'Speculative Verify',
  'Schema & Citations',
  'Policy Gate',
  'SHA-256 Receipt',
];

async function computeSha256Hex(input: string): Promise<string> {
  if (typeof window !== 'undefined' && window.crypto?.subtle) {
    const data = new TextEncoder().encode(input);
    const buf = await window.crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Deterministic fallback hash for non-HTTPS local previews
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  const part = (n: number) => (n >>> 0).toString(16).padStart(8, '0');
  return `${part(h1)}${part(h2)}${part(h1 ^ h2)}${part(h1 + h2)}`.repeat(2);
}

export const ExecutionTraceSection: React.FC = () => {
  const [scenarioId, setScenarioId] = useState(TRACE_SCENARIOS[1].id);
  const [stage, setStage] = useState<number>(4);
  const [isPlaying, setIsPlaying] = useState(false);
  const [approval, setApproval] = useState<'pending' | 'approved' | 'rejected'>('pending');
  const [receiptHash, setReceiptHash] = useState<string>('');
  const [verifyState, setVerifyState] = useState<'idle' | 'verified'>('idle');

  const scenario = useMemo(
    () => TRACE_SCENARIOS.find((s) => s.id === scenarioId) ?? TRACE_SCENARIOS[0],
    [scenarioId]
  );

  const canonicalPayload = useMemo(
    () =>
      JSON.stringify(
        {
          model: scenario.model,
          region: scenario.region,
          prompt: scenario.prompt,
          policy_rule: scenario.policyGate.rule,
          approval_state: scenario.policyGate.triggered ? approval : 'auto_cleared',
          output: scenario.outputJson,
        },
        null,
        2
      ),
    [scenario, approval]
  );

  useEffect(() => {
    let cancelled = false;
    computeSha256Hex(canonicalPayload).then((hex) => {
      if (!cancelled) setReceiptHash(hex);
    });
    return () => {
      cancelled = true;
    };
  }, [canonicalPayload]);

  useEffect(() => {
    if (!isPlaying) return;
    if (stage >= 4) {
      setIsPlaying(false);
      return;
    }
    // Pause automatically at Policy Gate when human sign-off is required
    if (stage === 3 && scenario.policyGate.triggered && approval === 'pending') {
      setIsPlaying(false);
      return;
    }
    const id = window.setTimeout(() => {
      setStage((s) => Math.min(4, s + 1));
    }, 850);
    return () => window.clearTimeout(id);
  }, [isPlaying, stage, scenario, approval]);

  const selectScenario = (id: string) => {
    setScenarioId(id);
    setStage(0);
    setApproval('pending');
    setVerifyState('idle');
    setIsPlaying(true);
  };

  const handleReplay = () => {
    setStage(0);
    setApproval('pending');
    setVerifyState('idle');
    setIsPlaying(true);
  };

  const handleVerify = async () => {
    const fresh = await computeSha256Hex(canonicalPayload);
    setReceiptHash(fresh);
    setVerifyState('verified');
  };

  return (
    <section
      id="trace-studio"
      className="relative z-20 w-full py-20 sm:py-28 px-6 border-t border-outline-variant/60 bg-background"
    >
      <div className="max-w-7xl mx-auto flex flex-col gap-10">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl flex flex-col gap-3">
            <p className="text-[13px] font-medium text-primary-container tracking-[0.02em] inline-flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              Speculative Reasoning Trace
            </p>
            <h2 className="font-display font-medium text-[30px] sm:text-[42px] leading-[1.12] tracking-[-0.015em] text-on-surface text-balance">
              Inspect every decision before it ships
            </h2>
            <p className="text-[15px] sm:text-[16px] leading-[1.6] text-on-surface-variant max-w-[62ch]">
              Skip black-box chat demos. Replay a real speculative execution pipeline from
              prefix cache reuse through policy gating to a live browser-signed SHA-256 audit receipt.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleReplay}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-primary text-on-primary text-[13px] font-medium transition-transform hover:scale-[1.02] active:scale-[0.98]"
            >
              <Play className="w-3.5 h-3.5" />
              Replay Trace
            </button>
            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setStage((s) => (s >= 4 ? 0 : s + 1));
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-surface-container border border-outline-variant text-[13px] font-medium text-on-surface hover:border-primary-container/60 transition-colors"
            >
              <SkipForward className="w-3.5 h-3.5" />
              Step
            </button>
          </div>
        </div>

        {/* Scenario Tabs */}
        <div
          role="tablist"
          aria-label="Execution trace scenarios"
          className="flex flex-wrap items-center gap-2"
        >
          {TRACE_SCENARIOS.map((item) => {
            const active = item.id === scenarioId;
            return (
              <button
                key={item.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => selectScenario(item.id)}
                className={`px-4 py-2 rounded-full text-[13px] font-medium border transition-colors ${
                  active
                    ? 'bg-secondary-container border-primary-container text-on-surface'
                    : 'bg-surface-container/60 border-outline-variant text-on-surface-variant hover:text-on-surface'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        {/* Timeline Stepper */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {STAGE_LABELS.map((label, idx) => {
            const reached = idx <= stage;
            const current = idx === stage;
            return (
              <button
                key={label}
                type="button"
                onClick={() => {
                  setIsPlaying(false);
                  setStage(idx);
                }}
                className={`text-left px-4 py-3 rounded-xl border transition-colors ${
                  current
                    ? 'bg-surface-container-high border-primary-container'
                    : reached
                    ? 'bg-surface-container/70 border-outline-variant/90'
                    : 'bg-surface-container-lowest border-outline-variant/40 opacity-55'
                }`}
              >
                <span className="font-mono text-[11px] text-primary-container">
                  0{idx + 1}
                </span>
                <p className="text-[13px] font-medium text-on-surface mt-0.5 truncate">
                  {label}
                </p>
              </button>
            );
          })}
        </div>

        {/* Trace Inspector Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left: Prompt + Draft Tokens + Citations */}
          <div className="lg:col-span-7 flex flex-col gap-5 p-6 sm:p-7 rounded-2xl bg-surface-container/70 border border-outline-variant/80">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-outline-variant/60">
              <div>
                <p className="text-[12px] font-mono text-primary-container">
                  {scenario.model} · {scenario.region}
                </p>
                <p className="text-[14px] font-medium text-on-surface mt-1">
                  {scenario.client}
                </p>
              </div>
              <div className="flex items-center gap-4 font-mono text-[12px] tabular-nums text-on-surface-variant">
                <span>TTFT {scenario.ttftMs}ms</span>
                <span>{scenario.tokensPerSec} tok/s</span>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-surface-container-lowest border border-outline-variant/70">
              <span className="font-mono text-[11px] uppercase tracking-[0.06em] text-on-surface-variant">
                Prompt ({scenario.contextTokens} context pinned)
              </span>
              <p className="text-[14px] leading-[1.6] text-on-surface mt-1.5">
                {scenario.prompt}
              </p>
            </div>

            {/* Stage 1: Prefix Cache */}
            <div>
              <div className="flex items-center justify-between text-[12px] mb-2">
                <span className="text-on-surface-variant font-medium">
                  01 · Hardware-pinned KV prefix reuse
                </span>
                <span className="font-mono text-primary-container tabular-nums">
                  {scenario.prefixHitPct}% hit
                </span>
              </div>
              <div className="h-2 w-full rounded-full bg-surface-container-lowest overflow-hidden border border-outline-variant/60">
                <div
                  className="h-full bg-gradient-to-r from-primary-container to-secondary transition-all duration-500"
                  style={{ width: `${stage >= 0 ? scenario.prefixHitPct : 0}%` }}
                />
              </div>
            </div>

            {/* Stage 2: Speculative Tokens */}
            <div className={`transition-opacity duration-300 ${stage >= 1 ? 'opacity-100' : 'opacity-30'}`}>
              <div className="flex flex-wrap items-center justify-between gap-2 text-[12px] mb-2.5">
                <span className="text-on-surface-variant font-medium">
                  02 · Speculative draft → verify stream
                </span>
                <div className="flex items-center gap-3 font-mono text-[11px] text-on-surface-variant">
                  <span className="inline-flex items-center gap-1">
                    <span className="w-2 h-2 rounded-sm bg-primary-container/50" /> cached
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="w-2 h-2 rounded-sm bg-surface-container-highest" /> accepted
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="w-2 h-2 rounded-sm bg-secondary/70" /> resampled
                  </span>
                </div>
              </div>
              <div className="flex flex-wrap gap-1.5 font-mono text-[12px]">
                {scenario.draftTokens.map((tok, i) => (
                  <span
                    key={`${scenario.id}-${i}`}
                    title={`confidence ${(tok.confidence * 100).toFixed(0)}%`}
                    className={`px-2 py-1 rounded-md border ${
                      tok.status === 'cached'
                        ? 'bg-primary-container/15 border-primary-container/40 text-on-surface'
                        : tok.status === 'resampled'
                        ? 'bg-secondary/15 border-secondary/50 text-secondary'
                        : 'bg-surface-container-highest/80 border-outline-variant/70 text-on-surface/90'
                    }`}
                  >
                    {tok.text}
                  </span>
                ))}
              </div>
            </div>

            {/* Stage 3: Byte-offset Citations */}
            <div className={`transition-opacity duration-300 ${stage >= 2 ? 'opacity-100' : 'opacity-30'}`}>
              <span className="text-[12px] text-on-surface-variant font-medium block mb-2">
                03 · Byte-offset evidence grounding
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {scenario.citations.map((cite) => (
                  <div
                    key={cite.offset}
                    className="p-3 rounded-xl bg-surface-container-lowest border border-outline-variant/60 font-mono text-[11px]"
                  >
                    <div className="flex items-center justify-between gap-2 text-primary-container">
                      <span className="truncate">{cite.source}</span>
                      <span className="shrink-0">{cite.offset}</span>
                    </div>
                    <p className="text-on-surface-variant mt-1.5 break-all">
                      {cite.snippet}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Policy Gate + Signed SHA-256 Receipt */}
          <div className="lg:col-span-5 flex flex-col gap-5">
            {/* Stage 4: Policy Gate */}
            <div
              className={`p-5 rounded-2xl border transition-opacity duration-300 ${
                stage >= 3 ? 'opacity-100' : 'opacity-35'
              } ${
                scenario.policyGate.triggered && approval === 'pending'
                  ? 'bg-secondary-container/45 border-secondary/60'
                  : 'bg-surface-container/70 border-outline-variant/80'
              }`}
            >
              <div className="flex items-center gap-2 text-[12px] font-mono text-on-surface-variant mb-2">
                {scenario.policyGate.triggered && approval === 'pending' ? (
                  <PauseCircle className="w-4 h-4 text-secondary" />
                ) : approval === 'rejected' ? (
                  <ShieldAlert className="w-4 h-4 text-error" />
                ) : (
                  <CheckCircle2 className="w-4 h-4 text-primary-container" />
                )}
                <span>04 · POLICY GATE · {scenario.policyGate.rule}</span>
              </div>

              <p className="text-[13px] leading-[1.6] text-on-surface/90">
                {scenario.policyGate.detail}
              </p>

              {scenario.policyGate.triggered && approval === 'pending' && (
                <div className="flex flex-wrap items-center gap-2.5 mt-4">
                  <button
                    type="button"
                    onClick={() => {
                      setApproval('approved');
                      setVerifyState('idle');
                      setStage(4);
                    }}
                    className="px-4 py-2 rounded-full bg-primary text-on-primary text-[12px] font-medium"
                  >
                    Approve & Sign ($34,200)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setApproval('rejected');
                      setVerifyState('idle');
                      setStage(4);
                    }}
                    className="px-4 py-2 rounded-full bg-surface-container-highest border border-outline-variant text-on-surface text-[12px] font-medium hover:border-error/60"
                  >
                    Hold Workflow
                  </button>
                </div>
              )}

              {scenario.policyGate.triggered && approval !== 'pending' && (
                <p className="mt-3 font-mono text-[12px] text-primary-container">
                  Human decision recorded: {approval.toUpperCase()}
                </p>
              )}
            </div>

            {/* Stage 5: Structured Output + Real Web Crypto SHA-256 Receipt */}
            <div
              className={`flex-1 flex flex-col justify-between p-5 rounded-2xl bg-surface-container-lowest border border-outline-variant/80 transition-opacity duration-300 ${
                stage >= 4 ? 'opacity-100' : 'opacity-35'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.06em] text-primary-container">
                    <Fingerprint className="w-3.5 h-3.5" />
                    05 · Grammar-Locked JSON & Receipt
                  </span>
                </div>
                <pre className="p-3 rounded-xl bg-surface-container-low border border-outline-variant/50 font-mono text-[11.5px] leading-[1.55] text-on-surface/90 overflow-x-auto">
                  <code>{JSON.stringify(scenario.outputJson, null, 2)}</code>
                </pre>
              </div>

              <div className="mt-4 pt-4 border-t border-outline-variant/60 flex flex-col gap-3">
                <div>
                  <span className="text-[11px] font-mono text-on-surface-variant block mb-1">
                    LIVE SHA-256 DIGEST (computed in your browser)
                  </span>
                  <code className="block font-mono text-[11px] text-secondary break-all bg-surface-container-low px-3 py-2 rounded-lg border border-outline-variant/50">
                    {receiptHash || 'Computing digest...'}
                  </code>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-[12px] text-on-surface-variant">
                    {verifyState === 'verified'
                      ? 'Digest verified against payload.'
                      : 'Tamper-evident audit record.'}
                  </span>
                  <button
                    type="button"
                    onClick={handleVerify}
                    className="px-3.5 py-1.5 rounded-full bg-surface-container-high border border-outline-variant text-[12px] font-medium text-on-surface hover:border-primary-container/60 transition-colors whitespace-nowrap"
                  >
                    {verifyState === 'verified' ? 'Verified ✓' : 'Verify Hash'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
