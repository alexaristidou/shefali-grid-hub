// High-signal baseline news items & initial Weekly Digest + Exec-Ed Handoff Case.
// Live RSS refresh + Claude API automatically appends/updates fresh items over time.

export const SIGNAL_FLAGS = [
  { id: 'handoffs', label: 'Inter-Org Handoffs', short: 'Handoffs', color: 'terracotta' },
  { id: 'expectations', label: 'Stated Expectations', short: 'Expectations', color: 'navy' },
  { id: 'boundary-knowledge', label: 'Transfer / Translate / Transform', short: '3T Knowledge', color: 'amber' },
  { id: 'ai-ops', label: 'AI in Operations', short: 'AI in Ops', color: 'plum' },
  { id: 'public-records', label: 'New Public Records / Transcripts', short: 'Public Records', color: 'sage' }
];

export const SEED_NEWS = [
  {
    id: 'seed-ercot-batch-zero',
    title: 'ERCOT Finalizes "Batch Zero" Large-Load Study Framework Under Texas SB 6 Implementation',
    source: 'ERCOT / PUCT',
    region: 'ERCOT',
    publishedAt: '2026-12-18',
    url: 'https://www.ercot.com/services/rq/large-load-integration',
    summary: 'ERCOT completed its inaugural Batch Zero audit to filter more than 400 GW of speculative data center and industrial interconnection requests down to financeable projects backed by $50,000/MW security deposits under Texas SB 6. The framework establishes year-by-year MW allocations via Load Commissioning Plans and pairs interconnection with mandatory emergency backup-transfer eligibility.',
    whyItMatters: 'Creates a brand-new, legally codified inter-organizational handoff between ERCOT, Texas TDUs (Oncor/CenterPoint/AEP TX), and hyperscale data centers—ideal raw material for your Obj 2 stated-expectations interviews and an immediate McCombs exec-ed case.',
    flags: ['handoffs', 'expectations', 'public-records'],
    aiGenerated: false
  },
  {
    id: 'seed-epri-saferai',
    title: 'EPRI Expands Open Power AI Consortium & Releases SAFERai.power Operational Risk Tiers',
    source: 'EPRI / T&D World',
    region: 'National',
    publishedAt: '2026-12-12',
    url: 'https://www.epri.com/open-power-ai',
    summary: 'EPRI’s Open Power AI Consortium published updated operational assessment rubrics through SAFERai.power, translating NIST AI RMF and NERC reliability requirements into five utility risk pillars: Safety, Accountability, Fairness, Explainability, and Reliability. Utilities including major Texas and Mid-Atlantic operators are piloting the rubric for forecasting and planning workflows.',
    whyItMatters: 'Direct benchmark for your grant’s literature review and Wharton Accountable AI Lab framing: notice that SAFERai.power evaluates single-utility model risk while leaving inter-organizational handoff accountability largely unaddressed.',
    flags: ['ai-ops', 'expectations'],
    aiGenerated: false
  },
  {
    id: 'seed-pjm-hyperq-ai',
    title: 'PJM Scales Tapestry HyperQ AI Queue Tool and Advances Large-Load Curtailment Framework',
    source: 'PJM Inside Lines',
    region: 'PJM',
    publishedAt: '2026-12-09',
    url: 'https://insidelines.pjm.com/',
    summary: 'Following its GridAdvance AI summit, PJM reported expanded deployment of Google Tapestry’s HyperQ AI tool to validate complex interconnection queue filings while the PJM Board of Managers advanced reliability directives requiring new large computational loads to bring dedicated generation or accept localized emergency curtailment. Pennsylvania utilities (PECO, PPL, FirstEnergy PA) are updating Local Control Center coordination procedures accordingly.',
    whyItMatters: 'Illustrates your exact Transfer vs. Transform hypothesis in live action: PJM’s AI succeeds on syntactic queue document verification (transfer), while large-load curtailment exposes sharp pragmatic conflict (transform) across FERC, PJM, PA utilities, and tech developers.',
    flags: ['ai-ops', 'handoffs', 'boundary-knowledge'],
    aiGenerated: false
  },
  {
    id: 'seed-nerc-llap-eop',
    title: 'NERC Advances Large Loads Action Plan & Audits EOP-011-4 Critical Natural Gas Load Protections',
    source: 'NERC / ReliabilityFirst / Texas RE',
    region: 'National',
    publishedAt: '2026-12-04',
    url: 'https://www.nerc.com/comm/RSTC/Pages/LLTF.aspx',
    summary: 'NERC’s Large Loads Task Force issued updated reliability guidelines targeting gigawatt-scale AI computational loads and fault ride-through risks, while Regional Entities (Texas RE and ReliabilityFirst) ramped up compliance checks on EOP-011-4 rules preventing utilities from shedding power to critical natural gas infrastructure during winter emergencies.',
    whyItMatters: 'Links your historical Uri/Elliott archival work (Obj 1) directly to present-day enforcement: shows how written standards attempt to formalize unwritten gas-electric coordination links—and where new computational-load blind spots are emerging.',
    flags: ['handoffs', 'expectations', 'public-records'],
    aiGenerated: false
  },
  {
    id: 'seed-cisa-ot-ai',
    title: 'CISA & Partners Release Implementation Checklist for Secure AI Integration in Operational Technology',
    source: 'CISA / Utility Dive',
    region: 'National',
    publishedAt: '2026-11-28',
    url: 'https://www.cisa.gov/resources-tools/resources/principles-secure-integration-artificial-intelligence-operational-technology',
    summary: 'Building on its four Principles for AI in Operational Technology, CISA urged critical infrastructure operators—including bulk electric utilities—to isolate probabilistic AI tools from deterministic SCADA/EMS control loops, monitor continuously for model drift, and enforce verifiable human-in-the-loop (HITL) override checkpoints.',
    whyItMatters: 'Directly anchors your Objective 3 experimental design: CISA treats "human-in-the-loop" as a technical safeguard, giving you a high-impact policy hook to test when HITL actually catches planted errors vs. collapses under accountability pressure.',
    flags: ['ai-ops', 'expectations', 'boundary-knowledge'],
    aiGenerated: false
  },
  {
    id: 'seed-ercot-nogrr-282',
    title: 'ERCOT ROS & TAC Debate NOGRR 282 Ride-Through Obligations and Control-Room Telemetry Handoffs',
    source: 'ERCOT / Texas RE',
    region: 'ERCOT',
    publishedAt: '2026-11-21',
    url: 'https://www.ercot.com/calendar',
    summary: 'Stakeholder comments and Swagit webcast testimony at ERCOT’s Technical Advisory Committee highlighted tensions between transmission utilities (Oncor, CenterPoint) and data center operators over who verifies voltage ride-through compliance and how telemetry anomalies are escalated in real time.',
    whyItMatters: 'Fresh verbatim public-record transcript data (Swagit + written NOGRR comments) capturing live negotiation of role expectations before an operational crisis occurs—valuable empirical evidence for Obj 2.',
    flags: ['handoffs', 'expectations', 'boundary-knowledge', 'public-records'],
    aiGenerated: false
  }
];

export const SEED_DIGEST = {
  weekOf: 'Week of December 28, 2026',
  generatedAt: '2026-12-28T12:00:00Z',
  overview: 'This week’s developments converge on a single structural shift across both ERCOT and PJM: the institutionalization of gigawatt-scale AI data centers as active real-time grid counterparties at the exact moment grid operators are piloting AI tools inside their own planning and operations workflows. ERCOT’s Batch Zero rollout under Texas SB 6 and PJM’s paired scaling of HyperQ + large-load curtailment rules offer a textbook side-by-side comparison of state-centralized vs. multi-state FERC governance—while EPRI’s SAFERai.power and CISA’s OT guidance expose a wide research gap on inter-organizational AI accountability.',
  keyTakeaways: [
    'ERCOT (TX) vs. PJM (PA) divergence is sharpening on large-load handoffs: Texas is codifying curtailment duties via statute (SB 6) and PUCT rule; PJM is navigating board reliability directives amid FERC co-location proceedings.',
    'Industry AI governance (EPRI SAFERai.power, CISA OT Principles) still assumes a single organization managing a single human-in-the-loop—reinforcing the originality of your inter-organizational handoff grant.',
    'Fresh Swagit webcasts and NOGRR 282 written comments provide immediately codable primary discourse on stated expectations between TDUs, ERCOT, and hyperscale load coordinators.'
  ],
  execEdCase: {
    title: 'The 30-Minute Transfer: AI-Mediated Curtailment Across an Unproven Handoff',
    setting: 'ERCOT EEA Level 2 (adaptable to PJM Manual M-13 Cold Weather Emergency) — 5:40 PM during an unexpected winter freeze.',
    protagonists: 'ISO Shift Supervisor, Investor-Owned TDU Control Room Lead (e.g., Oncor/PECO), and Hyperscale Data Center Energy Operations Director (450 MW campus).',
    scenario: 'A centralized ISO AI forecasting assistant flags a 900 MW evening ramp shortfall and pre-generates a ranked curtailment recommendation ordering the 450 MW data center onto on-site backup generators within 30 minutes under SB 6 rules. Hidden in the AI’s pre-combined recommendation is a planted error: the model relied on a stale 6-month commissioning file and missed that two of the campus’s backup switchgear feeders share a substation bus with a municipal water treatment plant, AND the model smoothed over an informal gas-pipeline pressure warning affecting the backup units.',
    discussionQuestion: 'When a centralized AI recommendation arrives pre-packaged across an organizational boundary with 30 minutes on the clock, what signals tell each leader whether they are expected to execute faithfully or challenge the model—and what specific questions must cross the handoff to surface the hidden failure before switching begins?',
    cognitiveFlexibilityPrompts: [
      'Elaborating: Which data assumptions inside the AI curtailment ranking do participants interrogate first?',
      'Dimensionalizing: Do participants separate megawatt relief, local substation bus risk, fuel availability, and statutory/rate-case liability?',
      'Juxtaposing: How do the ISO supervisor and data center director handle conflicting incentives without defaulting to silent compliance?'
    ],
    grantVariationFit: 'Maps directly to Objective 3: Pre-Combined Recommendation vs. Raw Inputs × Inter-Organizational Handoff.'
  }
};
