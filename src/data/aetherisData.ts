import heroWaveImage from '../assets/images/hero_3d_wave_1798197944942.jpg';
import architecturePrismImage from '../assets/images/architecture_prism_1798197945886.jpg';
import caseFinanceImage from '../assets/images/case_finance_arch_1798197946262.jpg';
import caseLogisticsImage from '../assets/images/case_logistics_aerial_1798197947346.jpg';

export type CapabilityId = 'inference' | 'uptime' | 'runtime' | 'context';

export interface HeroMetric {
  id: CapabilityId;
  value: string;
  label: string;
  icon: 'zap' | 'shield' | 'clock' | 'cpu';
}

export interface CapabilityDetail {
  id: CapabilityId;
  tabLabel: string;
  headline: string;
  summary: string;
  metricValue: string;
  metricLabel: string;
  specs: { label: string; value: string }[];
  architectureNotes: string[];
  baseLatencyMs: number;
  baseCostPerMillion: number;
  snippets: {
    curl: string;
    typescript: string;
    python: string;
  };
}

export type IndustryFilter = 'All' | 'Finance' | 'Logistics' | 'Healthcare' | 'Developer Tools';

export interface CaseStudy {
  id: string;
  industry: Exclude<IndustryFilter, 'All'>;
  client: string;
  region: string;
  timeframe: string;
  title: string;
  headlineMetric: string;
  headlineMetricLabel: string;
  summary: string;
  image?: string;
  visualVariant: 'finance' | 'logistics' | 'healthcare' | 'devtools';
  challenge: string;
  solution: string;
  outcomes: { value: string; label: string }[];
  quote: {
    text: string;
    author: string;
    role: string;
    organization: string;
  };
}

export interface LegalDocument {
  id: 'privacy' | 'terms' | 'security';
  title: string;
  updated: string;
  sections: { heading: string; body: string }[];
}

export const HERO_WAVE_IMAGE = heroWaveImage;
export const ARCHITECTURE_PRISM_IMAGE = architecturePrismImage;
export const CASE_FINANCE_IMAGE = caseFinanceImage;
export const CASE_LOGISTICS_IMAGE = caseLogisticsImage;

export const BINARY_STREAMS = [
  { text: '01001001 01000001', className: 'hidden sm:block top-[18%] left-[8%] text-primary-container/70 animate-float-slow' },
  { text: '11010110 10110010', className: 'hidden md:block top-[26%] right-[10%] text-secondary/65 animate-float-reverse' },
  { text: '00110101 01110001', className: 'hidden lg:block top-[48%] left-[5%] text-on-surface-variant/55 animate-float-reverse' },
  { text: '10101100 00101111', className: 'hidden lg:block top-[54%] right-[7%] text-primary-container/65 animate-float-slow' },
  { text: '01110110 11001001', className: 'hidden md:block bottom-[28%] left-[14%] text-secondary/60 animate-float-slow' },
  { text: '11100010 01010100', className: 'hidden sm:block bottom-[26%] right-[15%] text-on-surface-variant/55 animate-float-reverse' },
];

export const HERO_METRICS: HeroMetric[] = [
  { id: 'inference', value: '120ms', label: 'Inference Time', icon: 'zap' },
  { id: 'uptime', value: '99.99%', label: 'Platform Uptime', icon: 'shield' },
  { id: 'runtime', value: '24/7', label: 'Autonomous Runtime', icon: 'clock' },
  { id: 'context', value: '2.4M', label: 'Context Windows', icon: 'cpu' },
];

export const CAPABILITIES: CapabilityDetail[] = [
  {
    id: 'inference',
    tabLabel: 'Inference',
    headline: 'Sub-second speculative decoding across regional clusters',
    summary:
      'Dedicated inference pipelines execute quantized reasoning graphs with hardware-pinned KV caches, delivering predictable time-to-first-token under concurrent enterprise load.',
    metricValue: '120ms',
    metricLabel: 'Median Time to First Token (p50)',
    baseLatencyMs: 118,
    baseCostPerMillion: 1.4,
    specs: [
      { label: 'p99 Latency Envelope', value: '245ms' },
      { label: 'Max Burst Throughput', value: '18,400 tok/s' },
      { label: 'Routing Protocol', value: 'Geo-Affinity Anycast' },
      { label: 'Precision Support', value: 'FP8 / BF16 Dynamic' },
    ],
    architectureNotes: [
      'Prefix caching cuts repeat system prompt compute overhead by up to 74%.',
      'Zero cold-start container pools held warm across Frankfurt, Tokyo, and San Francisco.',
      'Deterministic JSON schema enforcement compiles grammar masks directly at logit sampling.',
    ],
    snippets: {
      curl: `curl https://api.aetheris.ai/v1/infer \\
  -H "Authorization: Bearer $AETHERIS_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "model": "aetheris-reason-large",
    "region": "auto-nearest",
    "latency_target_ms": 120,
    "messages": [
      { "role": "user", "content": "Summarize Q4 FX settlement anomalies." }
    ]
  }'`,
      typescript: `import { AetherisClient } from "@aetheris/sdk";

const client = new AetherisClient({
  apiKey: process.env.AETHERIS_KEY,
  region: "auto-nearest",
});

const response = await client.infer({
  model: "aetheris-reason-large",
  latencyTargetMs: 120,
  messages: [
    { role: "user", content: "Summarize Q4 FX settlement anomalies." },
  ],
});

console.log(response.output, response.timing.ttftMs);`,
      python: `from aetheris import AetherisClient

client = AetherisClient(region="auto-nearest")

response = client.infer(
    model="aetheris-reason-large",
    latency_target_ms=120,
    messages=[
        {"role": "user", "content": "Summarize Q4 FX settlement anomalies."}
    ],
)

print(response.output, response.timing.ttft_ms)`,
    },
  },
  {
    id: 'uptime',
    tabLabel: 'Reliability',
    headline: 'Multi-region failover built for regulated workloads',
    summary:
      'Active-active clusters replicate routing state and health signals continuously. Automatic circuit breaking isolates degraded accelerators before caller latency breaches SLA thresholds.',
    metricValue: '99.99%',
    metricLabel: 'Contracted Annual Availability',
    baseLatencyMs: 132,
    baseCostPerMillion: 1.85,
    specs: [
      { label: 'Annual Downtime Budget', value: '52.6 min/yr' },
      { label: 'Failover Recovery Time', value: '< 1.8 sec' },
      { label: 'Data Retention Default', value: 'Zero Retention' },
      { label: 'Compliance Posture', value: 'SOC 2 II / ISO 27001' },
    ],
    architectureNotes: [
      'Regional data residency pins prompts, embeddings, and logs strictly within chosen jurisdictions.',
      'Dedicated VPC peering removes public internet transit between your data warehouse and inference nodes.',
      'Cryptographic audit receipts sign every model invocation for internal risk verification.',
    ],
    snippets: {
      curl: `curl https://eu.api.aetheris.ai/v1/infer \\
  -H "Authorization: Bearer $AETHERIS_KEY" \\
  -H "X-Aetheris-Failover": "eu-central-2" \\
  -d '{
    "model": "aetheris-enterprise-core",
    "zero_retention": true,
    "audit_receipt": true
  }'`,
      typescript: `const response = await client.infer({
  model: "aetheris-enterprise-core",
  residency: "eu-central",
  failoverRegions: ["eu-central-2", "eu-west-1"],
  zeroRetention: true,
  auditReceipt: true,
});

console.log(response.receipt.signature);`,
      python: `response = client.infer(
    model="aetheris-enterprise-core",
    residency="eu-central",
    failover_regions=["eu-central-2", "eu-west-1"],
    zero_retention=True,
    audit_receipt=True,
)

print(response.receipt.signature)`,
    },
  },
  {
    id: 'runtime',
    tabLabel: 'Autonomous Runtime',
    headline: 'Continuous workflow execution with policy guardrails',
    summary:
      'Long-running autonomous workers orchestrate tool calls, retry transient API faults, and pause gracefully for human sign-off whenever actions cross monetary or compliance thresholds.',
    metricValue: '24/7',
    metricLabel: 'Unattended Orchestration Runtime',
    baseLatencyMs: 146,
    baseCostPerMillion: 2.1,
    specs: [
      { label: 'Max Durable Execution', value: '14 Days' },
      { label: 'Checkpoint Granularity', value: 'Per Tool Step' },
      { label: 'Approval Webhooks', value: 'Signed HMAC-SHA256' },
      { label: 'State Persistence', value: 'Encrypted Snapshot' },
    ],
    architectureNotes: [
      'Deterministic replay lets engineers inspect every reasoning branch and external API response.',
      'Built-in rate limiting and idempotency keys guard downstream ERP, CRM, and billing systems.',
      'Role-scoped tool credentials expire immediately upon workflow termination.',
    ],
    snippets: {
      curl: `curl https://api.aetheris.ai/v1/workflows/run \\
  -H "Authorization: Bearer $AETHERIS_KEY" \\
  -d '{
    "workflow": "supply-chain-reroute",
    "policy": { "require_approval_above_usd": 25000 },
    "idempotency_key": "evt_982104_a"
  }'`,
      typescript: `const run = await client.workflows.start({
  workflow: "supply-chain-reroute",
  idempotencyKey: "evt_982104_a",
  policy: {
    requireApprovalAboveUsd: 25_000,
    maxRetries: 3,
  },
});

console.log(run.id, run.status);`,
      python: `run = client.workflows.start(
    workflow="supply-chain-reroute",
    idempotency_key="evt_982104_a",
    policy={
        "require_approval_above_usd": 25_000,
        "max_retries": 3,
    },
)

print(run.id, run.status)`,
    },
  },
  {
    id: 'context',
    tabLabel: 'Context Memory',
    headline: '2.4M token windows without needle-in-haystack drift',
    summary:
      'Ingest complete codebases, multi-year financial filings, or clinical trial dossiers inside a single coherent reasoning window with structured citation grounding.',
    metricValue: '2.4M',
    metricLabel: 'Active Context Token Capacity',
    baseLatencyMs: 164,
    baseCostPerMillion: 1.95,
    specs: [
      { label: 'Retrieval Recall (2.4M)', value: '99.4%' },
      { label: 'Supported Modalities', value: 'Text / Code / Tables' },
      { label: 'Cache TTL Window', value: 'Up to 24 Hours' },
      { label: 'Citation Granularity', value: 'Byte & Line Offset' },
    ],
    architectureNotes: [
      'Sparse ring attention maintains uniform recall fidelity across the entire 2.4M token span.',
      'Warm context snapshots let teams ask dozens of analytical questions against one pinned upload.',
      'Native table parser preserves multi-page financial statement alignment without OCR collapse.',
    ],
    snippets: {
      curl: `curl https://api.aetheris.ai/v1/context/query \\
  -H "Authorization: Bearer $AETHERIS_KEY" \\
  -d '{
    "snapshot_id": "ctx_fy26_filings_01",
    "cite_offsets": true,
    "question": "Compare covenant EBITDA triggers across all 14 debt agreements."
  }'`,
      typescript: `const answer = await client.context.query({
  snapshotId: "ctx_fy26_filings_01",
  citeOffsets: true,
  question: "Compare covenant EBITDA triggers across all 14 debt agreements.",
});

console.log(answer.text, answer.citations);`,
      python: `answer = client.context.query(
    snapshot_id="ctx_fy26_filings_01",
    cite_offsets=True,
    question="Compare covenant EBITDA triggers across all 14 debt agreements.",
)

print(answer.text, answer.citations)`,
    },
  },
];

export const CASE_STUDIES: CaseStudy[] = [
  {
    id: 'nordic-clearing',
    industry: 'Finance',
    client: 'Nordic Clearing Group',
    region: 'Frankfurt & Stockholm',
    timeframe: 'Q1–Q3 2026',
    title: 'Real-time settlement exception triage across 14 currencies',
    headlineMetric: '-68%',
    headlineMetricLabel: 'Manual Exception Resolution Time',
    summary:
      'Replaced legacy rule trees with sub-second Aetheris reasoning nodes inside their European VPC, reconciling SWIFT message mismatches before market cutoff.',
    image: CASE_FINANCE_IMAGE,
    visualVariant: 'finance',
    challenge:
      'Cross-border settlement exceptions spiked during volatile FX sessions, forcing 42 operations analysts to manually cross-check PDF remittance notes against ISO 20022 ledgers under a 15-minute clearing window.',
    solution:
      'Deployed two active-active Aetheris VPC clusters pinned to Frankfurt and Stockholm with zero data retention, deterministic JSON extraction, and cryptographic receipts logged to the internal risk warehouse.',
    outcomes: [
      { value: '-68%', label: 'Resolution Time in 6 Months' },
      { value: '114ms', label: 'p50 Inference Latency' },
      { value: '99.994%', label: 'Observed Annual Uptime' },
      { value: '$3.8M', label: 'Annual Operational Savings' },
    ],
    quote: {
      text: 'Before Aetheris, our late-afternoon settlement queue threatened cutoff penalties every week. Now 81% of mismatches resolve automatically with full line-level citations our auditors trust.',
      author: 'Henrik Lindholm',
      role: 'VP of Clearing Infrastructure',
      organization: 'Nordic Clearing Group',
    },
  },
  {
    id: 'meridian-freight',
    industry: 'Logistics',
    client: 'Meridian Maritime Logistics',
    region: 'Rotterdam & Singapore',
    timeframe: '2025–2026',
    title: 'Autonomous disruption rerouting across 38 deep-water ports',
    headlineMetric: '-41%',
    headlineMetricLabel: 'Demurrage Penalties YoY',
    summary:
      'Continuous 24/7 autonomous workers parse port advisories, carrier manifests, and customs amendments to propose re-routed bookings with human approval thresholds.',
    image: CASE_LOGISTICS_IMAGE,
    visualVariant: 'logistics',
    challenge:
      'Weather closures and berth congestion created cascading container delays across Asia–Europe trade lanes. Dispatchers relied on fragmented emails and spreadsheets to calculate alternate port costs.',
    solution:
      'Integrated Aetheris Autonomous Runtime with EDI feeds and customs broker APIs. Whenever projected reroute cost exceeds $25,000, workflows pause cleanly and dispatch signed approval cards to regional leads.',
    outcomes: [
      { value: '-41%', label: 'Demurrage Penalties (12 Mo)' },
      { value: '24/7', label: 'Continuous Advisory Ingestion' },
      { value: '4.2 min', label: 'Alert-to-Plan Turnaround' },
      { value: '14,600', label: 'Containers Re-Routed' },
    ],
    quote: {
      text: 'During the Q2 North Sea storm disruption, our dispatch team evaluated three weeks of vessel manifests in four minutes instead of two days. That speed paid for the entire deployment in one quarter.',
      author: 'Priya Subramanian',
      role: 'Head of Global Network Operations',
      organization: 'Meridian Maritime Logistics',
    },
  },
  {
    id: 'helvetia-clinical',
    industry: 'Healthcare',
    client: 'Helvetia Clinical Research',
    region: 'Basel & Zurich',
    timeframe: '2026',
    title: '2.4M-token protocol compliance reviews for Phase III trials',
    headlineMetric: '5.4x',
    headlineMetricLabel: 'Faster Regulatory Dossier Review',
    summary:
      'Synthesizes multi-year clinical study reports, site amendment logs, and safety tables inside a single pinned context window with byte-level source citations.',
    visualVariant: 'healthcare',
    challenge:
      'Regulatory medical writers spent weeks cross-referencing 1,800-page trial dossiers for subtle dosage discrepancies across regional submissions, creating launch bottlenecks across EU and US filings.',
    solution:
      'Utilized Aetheris 2.4M Context Memory snapshots pinned strictly inside Swiss sovereign infrastructure. Every generated summary flags exact table cells and page offsets for rapid medical director verification.',
    outcomes: [
      { value: '5.4x', label: 'Faster Review Cycles' },
      { value: '99.4%', label: 'Cross-Reference Recall' },
      { value: '1.9M', label: 'Avg. Tokens Per Dossier' },
      { value: '0', label: 'External Data Retention' },
    ],
    quote: {
      text: 'Other models lost track of amendment tables past 100 pages. Keeping an entire Phase III dossier active inside one verifiable window fundamentally changed how our medical review boards prepare submissions.',
      author: 'Dr. Sabine Keller',
      role: 'Director of Regulatory Systems',
      organization: 'Helvetia Clinical Research',
    },
  },
  {
    id: 'kestrel-systems',
    industry: 'Developer Tools',
    client: 'Kestrel Cloud Systems',
    region: 'San Francisco & Tokyo',
    timeframe: '2026',
    title: 'Repository-wide security patch planning for monorepo teams',
    headlineMetric: '-57%',
    headlineMetricLabel: 'Mean Time to Remediate CVEs',
    summary:
      'Loads full microservice dependency graphs and test suites into warm context snapshots to propose minimal, test-verified patches with inline diff reasoning.',
    visualVariant: 'devtools',
    challenge:
      'Security engineers faced a backlog of transitive dependency alerts across 600+ services. Automated PR bots generated brittle upgrades that broke internal build pipelines and wasted developer review cycles.',
    solution:
      'Connected Aetheris inference endpoints to CI build logs and internal code indices, producing verified patch plans with blast-radius summaries before opening pull requests.',
    outcomes: [
      { value: '-57%', label: 'Mean Time to Remediate' },
      { value: '89%', label: 'First-Pass CI Success Rate' },
      { value: '128ms', label: 'Median Patch Query Latency' },
      { value: '620+', label: 'Services Protected' },
    ],
    quote: {
      text: 'Developers stopped ignoring security tickets because the suggested diffs actually passed unit tests on the first run and stayed strictly scoped to the vulnerable interface.',
      author: 'Marcus Takahashi',
      role: 'Staff Platform Architect',
      organization: 'Kestrel Cloud Systems',
    },
  },
];

export const DEPLOYMENT_REGIONS = [
  { city: 'San Francisco', code: 'us-west-1', residency: 'United States' },
  { city: 'Frankfurt', code: 'eu-central-1', residency: 'European Union' },
  { city: 'Tokyo', code: 'ap-northeast-1', residency: 'Japan' },
  { city: 'Singapore', code: 'ap-southeast-1', residency: 'Asia-Pacific' },
];

export const COMPLIANCE_ITEMS = [
  'SOC 2 Type II',
  'ISO/IEC 27001',
  'GDPR DPA Ready',
  'Zero Data Retention',
];

export const LEGAL_DOCUMENTS: Record<LegalDocument['id'], LegalDocument> = {
  privacy: {
    id: 'privacy',
    title: 'Privacy Policy',
    updated: 'Updated November 12, 2026',
    sections: [
      {
        heading: 'Zero Customer Data Training',
        body: 'Prompts, context snapshots, embeddings, and completions processed through Aetheris enterprise endpoints are never used to train, fine-tune, or evaluate shared foundation models.',
      },
      {
        heading: 'Data Residency & Retention',
        body: 'Enterprise workspaces default to zero payload retention in memory-only execution tiers. When audit logging is enabled by workspace administrators, encrypted logs remain pinned strictly inside the designated deployment region.',
      },
      {
        heading: 'Subprocessors & Contact',
        body: 'We maintain an up-to-date registry of infrastructure providers with 30 days advance notice prior to any material change. Inquiries may be directed to privacy@aetheris.ai.',
      },
    ],
  },
  terms: {
    id: 'terms',
    title: 'Terms of Service',
    updated: 'Updated October 28, 2026',
    sections: [
      {
        heading: 'Enterprise Service Level Agreement',
        body: 'Dedicated cloud and hybrid VPC plans include a financially backed 99.99% monthly availability commitment measured across redundant regional inference endpoints.',
      },
      {
        heading: 'Acceptable Use & Safety',
        body: 'Customers retain full ownership of inputs and generated outputs and agree not to deploy Aetheris services for unlawful surveillance, unauthorized network intrusion, or regulated medical advice without licensed oversight.',
      },
      {
        heading: 'Termination & Data Export',
        body: 'Workspace owners may export audit receipts and revoke API keys at any time. Upon contract termination, cryptographic keys associated with customer snapshots are permanently purged.',
      },
    ],
  },
  security: {
    id: 'security',
    title: 'Security Overview',
    updated: 'Updated December 1, 2026',
    sections: [
      {
        heading: 'Encryption & Network Isolation',
        body: 'All traffic is protected via TLS 1.3 in transit and AES-256-GCM at rest with optional customer-managed KMS keys (BYOK). Private VPC peering eliminates public internet exposure.',
      },
      {
        heading: 'Independent Audits',
        body: 'Aetheris undergoes annual SOC 2 Type II and ISO/IEC 27001 audits performed by accredited independent assessors, alongside quarterly red-team penetration testing.',
      },
      {
        heading: 'Responsible Disclosure',
        body: 'Security researchers may report potential vulnerabilities securely to security@aetheris.ai. Our incident engineering team acknowledges verified reports within 4 business hours.',
      },
    ],
  },
};
