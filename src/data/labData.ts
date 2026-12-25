export interface ClusterNode {
  id: string;
  city: string;
  code: string;
  jurisdiction: 'US' | 'EU' | 'JP' | 'APAC';
  lon: number;
  lat: number;
  capacityPct: number;
  baseQueueMs: number;
  accelerators: string;
}

export interface OriginNode {
  id: string;
  city: string;
  jurisdiction: 'US' | 'EU' | 'JP' | 'APAC' | 'IN' | 'SA';
  lon: number;
  lat: number;
}

export const CLUSTER_NODES: ClusterNode[] = [
  {
    id: 'us-west-1',
    city: 'San Francisco',
    code: 'us-west-1',
    jurisdiction: 'US',
    lon: -122.42,
    lat: 37.77,
    capacityPct: 68,
    baseQueueMs: 14,
    accelerators: '512 × H200 SXM',
  },
  {
    id: 'eu-central-1',
    city: 'Frankfurt',
    code: 'eu-central-1',
    jurisdiction: 'EU',
    lon: 8.68,
    lat: 50.11,
    capacityPct: 61,
    baseQueueMs: 12,
    accelerators: '512 × H200 SXM',
  },
  {
    id: 'ap-northeast-1',
    city: 'Tokyo',
    code: 'ap-northeast-1',
    jurisdiction: 'JP',
    lon: 139.69,
    lat: 35.69,
    capacityPct: 54,
    baseQueueMs: 11,
    accelerators: '384 × H200 SXM',
  },
  {
    id: 'ap-southeast-1',
    city: 'Singapore',
    code: 'ap-southeast-1',
    jurisdiction: 'APAC',
    lon: 103.82,
    lat: 1.35,
    capacityPct: 49,
    baseQueueMs: 13,
    accelerators: '384 × H200 SXM',
  },
];

export const ORIGIN_NODES: OriginNode[] = [
  { id: 'nyc', city: 'New York', jurisdiction: 'US', lon: -74.0, lat: 40.71 },
  { id: 'ldn', city: 'London', jurisdiction: 'EU', lon: -0.12, lat: 51.51 },
  { id: 'bom', city: 'Mumbai', jurisdiction: 'IN', lon: 72.88, lat: 19.07 },
  { id: 'gru', city: 'São Paulo', jurisdiction: 'SA', lon: -46.63, lat: -23.55 },
  { id: 'syd', city: 'Sydney', jurisdiction: 'APAC', lon: 151.21, lat: -33.87 },
  { id: 'zrh', city: 'Zurich', jurisdiction: 'EU', lon: 8.54, lat: 47.37 },
];

export interface DraftToken {
  text: string;
  status: 'accepted' | 'resampled' | 'cached';
  confidence: number;
}

export interface TraceScenario {
  id: string;
  label: string;
  client: string;
  region: string;
  model: string;
  prompt: string;
  contextTokens: string;
  prefixHitPct: number;
  ttftMs: number;
  tokensPerSec: number;
  draftTokens: DraftToken[];
  policyGate: {
    triggered: boolean;
    rule: string;
    detail: string;
    exposureUsd?: number;
  };
  citations: { source: string; offset: string; snippet: string }[];
  outputJson: Record<string, unknown>;
}

export const TRACE_SCENARIOS: TraceScenario[] = [
  {
    id: 'fx-clearing',
    label: 'FX Exception Triage',
    client: 'Nordic Clearing Group',
    region: 'eu-central-1',
    model: 'aetheris-reason-large',
    prompt: 'Reconcile SWIFT MT202 ref #88412-EUR against ISO 20022 settlement ledger and flag cutoff risk.',
    contextTokens: '142K',
    prefixHitPct: 78,
    ttftMs: 114,
    tokensPerSec: 184,
    draftTokens: [
      { text: 'Matched', status: 'cached', confidence: 0.99 },
      { text: ' remittance', status: 'cached', confidence: 0.98 },
      { text: ' #88412-EUR', status: 'accepted', confidence: 0.99 },
      { text: ' against', status: 'accepted', confidence: 0.97 },
      { text: ' pacs.009', status: 'accepted', confidence: 0.96 },
      { text: ' batch', status: 'accepted', confidence: 0.94 },
      { text: ' 04B:', status: 'resampled', confidence: 0.72 },
      { text: ' rounding', status: 'accepted', confidence: 0.95 },
      { text: ' delta', status: 'accepted', confidence: 0.98 },
      { text: ' €0.04', status: 'accepted', confidence: 0.99 },
      { text: ' within', status: 'accepted', confidence: 0.97 },
      { text: ' auto-clear', status: 'accepted', confidence: 0.96 },
      { text: ' tolerance.', status: 'accepted', confidence: 0.99 },
    ],
    policyGate: {
      triggered: false,
      rule: 'eu-clearing-auto-limit',
      detail: 'Variance (€0.04) is below the €500.00 manual escalation threshold. Auto-release permitted.',
    },
    citations: [
      {
        source: 'swift_mt202_88412.xml',
        offset: 'L42:B1180–B1246',
        snippet: ':32A:261225EUR4829100,04',
      },
      {
        source: 'iso20022_batch_04b.json',
        offset: 'L189:B6412–B6488',
        snippet: '"intrBkSttlmAmt": 4829100.00, "ccy": "EUR"',
      },
    ],
    outputJson: {
      decision: 'AUTO_RECONCILE',
      reference: '88412-EUR',
      delta_eur: 0.04,
      reason_code: 'FX_ROUNDING_MINOR',
      cutoff_risk: 'LOW',
      residency: 'eu-central-1',
      zero_retention: true,
    },
  },
  {
    id: 'port-reroute',
    label: 'Maritime Reroute Gate',
    client: 'Meridian Maritime',
    region: 'ap-southeast-1',
    model: 'aetheris-runtime-v3',
    prompt: 'North Sea storm advisory closed Berth 7. Evaluate alternate Rotterdam → Antwerp discharge cost.',
    contextTokens: '318K',
    prefixHitPct: 71,
    ttftMs: 138,
    tokensPerSec: 162,
    draftTokens: [
      { text: 'Diverting', status: 'cached', confidence: 0.98 },
      { text: ' MV', status: 'accepted', confidence: 0.99 },
      { text: ' Solis', status: 'accepted', confidence: 0.97 },
      { text: ' to', status: 'accepted', confidence: 0.99 },
      { text: ' Antwerp', status: 'accepted', confidence: 0.98 },
      { text: ' Terminal', status: 'accepted', confidence: 0.95 },
      { text: ' 4', status: 'resampled', confidence: 0.68 },
      { text: ' saves', status: 'accepted', confidence: 0.96 },
      { text: ' 41h', status: 'accepted', confidence: 0.94 },
      { text: ' demurrage;', status: 'accepted', confidence: 0.97 },
      { text: ' net', status: 'accepted', confidence: 0.98 },
      { text: ' delta', status: 'accepted', confidence: 0.96 },
      { text: ' +$34,200.', status: 'accepted', confidence: 0.99 },
    ],
    policyGate: {
      triggered: true,
      rule: 'require_approval_above_usd: 25000',
      detail: 'Projected carrier amendment ($34,200) exceeds automated authority. Awaiting signed human approval.',
      exposureUsd: 34200,
    },
    citations: [
      {
        source: 'rotterdam_advisory_2612.txt',
        offset: 'L14:B310–B402',
        snippet: 'Berth 7 crane suspension extended through 2026-12-27T06:00Z',
      },
      {
        source: 'antwerp_tariff_q4.csv',
        offset: 'L88:B2210–B2294',
        snippet: 'feeder_surcharge_usd=34200,eta_delta_hours=-41',
      },
    ],
    outputJson: {
      workflow: 'supply-chain-reroute',
      vessel: 'MV Solis',
      alternate_port: 'BE-ANR-T4',
      demurrage_avoided_usd: 118500,
      amendment_cost_usd: 34200,
      status: 'PAUSED_FOR_APPROVAL',
    },
  },
  {
    id: 'clinical-dossier',
    label: 'Phase III Protocol Diff',
    client: 'Helvetia Clinical',
    region: 'eu-central-1',
    model: 'aetheris-context-2.4m',
    prompt: 'Cross-check dosage amendment v4.2 across all 1,840 pages for EU/FDA table inconsistencies.',
    contextTokens: '1.92M',
    prefixHitPct: 84,
    ttftMs: 162,
    tokensPerSec: 149,
    draftTokens: [
      { text: 'Scanned', status: 'cached', confidence: 0.99 },
      { text: ' 1,840', status: 'cached', confidence: 0.99 },
      { text: ' pages:', status: 'cached', confidence: 0.98 },
      { text: ' 1', status: 'accepted', confidence: 0.96 },
      { text: ' discrepancy', status: 'accepted', confidence: 0.98 },
      { text: ' detected', status: 'accepted', confidence: 0.97 },
      { text: ' between', status: 'accepted', confidence: 0.98 },
      { text: ' Appendix', status: 'accepted', confidence: 0.96 },
      { text: ' C.4', status: 'resampled', confidence: 0.75 },
      { text: ' (150mg)', status: 'accepted', confidence: 0.99 },
      { text: ' and', status: 'accepted', confidence: 0.99 },
      { text: ' Table 12', status: 'accepted', confidence: 0.97 },
      { text: ' (125mg).', status: 'accepted', confidence: 0.99 },
    ],
    policyGate: {
      triggered: false,
      rule: 'sovereign-swiss-read-only',
      detail: 'Read-only citation extraction inside pinned CH/EU memory tier. Zero external payload persistence.',
    },
    citations: [
      {
        source: 'amendment_v4_2_appendix_c.pdf',
        offset: 'p.412:B198042–B198119',
        snippet: 'Cohort B maintenance dose adjusted to 150 mg QD (day 28+)',
      },
      {
        source: 'fda_summary_table12.pdf',
        offset: 'p.1194:B812440–B812512',
        snippet: 'Cohort B maintenance row still lists 125 mg QD',
      },
    ],
    outputJson: {
      dossier_id: 'HLV-P3-2026-09',
      pages_indexed: 1840,
      tokens_active: 1920000,
      discrepancies_found: 1,
      severity: 'HIGH_REGULATORY',
      recall_confidence: 0.994,
    },
  },
];
