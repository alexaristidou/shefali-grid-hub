// Research Grant Workbench Data: Theoretical Model, ERCOT vs PJM Interactive Handoff Map,
// Boundary Knowledge Matrix (Transfer / Translate / Transform), and Objectives 1-3

export const THEORETICAL_MODEL = [
  {
    step: 1,
    label: 'AI at the Handoff',
    role: 'Independent Variations',
    detail: 'AI enters the interface between grid organizations or units—varying in presence, governance (centralized vs. individual GenAI), presentation (pre-combined recommendation vs. raw info), and boundary (intra- vs. inter-org).'
  },
  {
    step: 2,
    label: 'Signals → Stated Understandings',
    role: 'Accountability Mechanism',
    detail: 'How formal rules (NERC/PUCT/FERC), organizational incentives, and AI framing shape what boundary-spanners believe is expected of them—measured directly via stated understandings.'
  },
  {
    step: 3,
    label: 'Cognitive Flexibility',
    role: 'Information Processing (5 Moves)',
    detail: 'How flexibly decision-makers process boundary information across five coded dimensions: Elaborating, Dimensionalizing, Integrating, Juxtaposing, and Matching.'
  },
  {
    step: 4,
    label: 'Handoff Action',
    role: 'Operational Outcomes',
    detail: 'Whether boundary-spanners catch a planted AI error, escalate in time before reliability thresholds fail, and calibrate appropriate reliance on AI.'
  }
];

export const COGNITIVE_FLEXIBILITY_MOVES = [
  {
    name: 'Elaborating',
    definition: 'Unpacking underlying assumptions, unstated context, or edge conditions behind a metric or AI output.',
    gridExample: 'Asking whether an AI load-shed recommendation accounts for newly commissioned gas compressors on feeder 42B.'
  },
  {
    name: 'Dimensionalizing',
    definition: 'Decomposing a bundled summary or alert into distinct physical, temporal, legal, or organizational dimensions.',
    gridExample: 'Separating thermal line rating risk from voltage stability, fuel-supply lag, and NERC EOP-011 compliance exposure.'
  },
  {
    name: 'Integrating',
    definition: 'Synthesizing heterogeneous cues across telemetry, verbal human reports, and algorithmic outputs into a coherent operational picture.',
    gridExample: 'Combining RTCA contingency output with an informal QSE phone warning about falling West Texas gas pipeline pressure.'
  },
  {
    name: 'Juxtaposing',
    definition: 'Holding conflicting signals, framings, or organizational priorities side-by-side without prematurely smoothing away tension.',
    gridExample: 'Comparing PJM’s pre-combined congestion dispatch advice against a PA Transmission Owner’s local breaker-integrity concern.'
  },
  {
    name: 'Matching',
    definition: 'Calibrating the communication mode, authority channel, and escalation speed to the specific ambiguity and stakes of the boundary.',
    gridExample: 'Moving from automated electronic messaging to a direct RC Shift Supervisor hotline call when a data center curtailment stalls.'
  }
];

export const BOUNDARY_MATRIX = [
  {
    type: 'Transfer (Syntactic)',
    condition: 'Shared language, stable meanings, aligned incentives',
    aiStrength: 'High — AI excels',
    aiStrengthLevel: 'high',
    gridExamples: '5-minute SCED basepoints, SCADA telemetry polling, structured COM-002 3-part repeat-backs, standardized interconnection checklist verification (e.g., PJM HyperQ).',
    failureMode: 'Silent data-schema drift or unflagged sensor errors propagating faster than humans notice.'
  },
  {
    type: 'Translate (Semantic)',
    condition: 'Different operational mental models, vocabularies, or local visibility',
    aiStrength: 'Weak to Moderate — high hallucination/smoothing risk',
    aiStrengthLevel: 'medium',
    gridExamples: 'Translating an ISO MW load-shed order into TOP feeder switching priorities; translating gas-pipeline "operational flow orders" into electric generator derate timelines.',
    failureMode: 'AI produces fluent, authoritative-sounding summaries that erase local caveats (illusion of shared understanding).'
  },
  {
    type: 'Transform (Pragmatic)',
    condition: 'Divergent interests, asymmetric liabilities, conflicting rate/penalty exposure',
    aiStrength: 'Very Weak — risks masking politics as math',
    aiStrengthLevel: 'low',
    gridExamples: 'Negotiating emergency export curtailments between PJM and neighboring RCs; allocating SB 6 curtailment costs between ERCOT, Oncor, and a hyperscale data center; overriding an AI tool under NERC penalty threat.',
    failureMode: 'Pre-combined AI recommendations obscure who bears financial or legal risk, triggering defensive compliance or delayed escalation.'
  }
];

export const HANDOFF_LINKS = [
  {
    id: 'rc-top',
    title: 'Grid Operator (RC/ISO) ↔ Transmission Owner Control Room (TOP)',
    shortTitle: 'ISO/RC ↔ TOP',
    actors: 'ERCOT / PJM Shift Supervisor ↔ Oncor, CenterPoint, AEP TX / PECO, PPL, Duquesne, FirstEnergy PA Control Room',
    whatCrosses: 'Real-time switching directives, IROL/SOL thermal violation mitigations, voltage schedules, and EEA / Manual M-13 firm load-shed MW allocations.',
    authority: 'Formal: ISO/RC holds binding NERC IRO/TOP authority to issue Operating Instructions. Practical: TOP holds physical breaker execution and exclusive visibility into which distribution feeders power hospitals, water plants, and natural gas compressors.',
    ercotNote: 'ERCOT issues Verbal Dispatch Instructions (VDIs) and electronic hotlines to TDUs; Uri exposed fatal blind spots when critical gas facilities sat on load-shed feeders.',
    pjmNote: 'PJM coordinates with Local Control Centers (LCCs) under Manual M-13 & M-37; multi-state footprint means PA TOs balance PJM directives with PA PUC local reliability scrutiny.',
    boundaryType: 'Translate & Transform',
    aiRisk: 'If an AI decision-support tool pre-allocates load shed or congestion re-dispatch without surfacing local feeder fragility, TOP operators may defer to the ISO’s "optimized" number instead of elaborating local constraints.'
  },
  {
    id: 'iso-gen',
    title: 'Grid Operator ↔ Generators / QSEs (Fuel & Availability)',
    shortTitle: 'ISO ↔ Generators / QSEs',
    actors: 'ERCOT Dispatch ↔ QSE Desk ↔ Plant Operator | PJM Dispatch ↔ Member Generation Dispatcher',
    whatCrosses: 'Real-time dispatch basepoints, forced outage notifications, cold-weather derates, natural gas supply pressure warnings, and black-start readiness.',
    authority: 'Formal: Market dispatch obligations, NERC EOP-012 cold-weather plans, and PJM Capacity Performance penalties. Practical: Plant operators and gas buyers possess private, uncertain upstream fuel information hours before telemetry drops.',
    ercotNote: 'Mediated through Qualified Scheduling Entities (QSEs)—adding an explicit commercial/scheduling intermediary between ERCOT’s control room and physical plant personnel.',
    pjmNote: 'Winter Storm Elliott revealed that delayed generator start-up/derate reporting and gas-pipeline mismatches forced PJM’s Gas-Electric Coordination team to rely heavily on informal phone outreach.',
    boundaryType: 'Translate & Transform',
    aiRisk: 'Generators face steep penalty exposure (e.g., PJM Capacity Performance); AI forecasting tools trained on historical availability systematically under-predict correlated extreme-weather gas outages.'
  },
  {
    id: 'rc-rc',
    title: 'Reliability Coordinator ↔ Neighboring Reliability Coordinator (Seams)',
    shortTitle: 'RC ↔ Neighboring RC',
    actors: 'PJM RC Shift Supervisor ↔ MISO, NYISO, TVA, VACAR-South | ERCOT DC Tie Desk ↔ SPP / CFE',
    whatCrosses: 'Interchange schedules, emergency energy assistance requests, Transmission Loading Relief (TLR), and seams congestion relief.',
    authority: 'Formal: Joint Operating Agreements (JOAs) and NERC IRO standards. Practical: High reliance on shift-supervisor credibility and real-time judgment when both sides face simultaneous extreme weather.',
    ercotNote: 'ERCOT is electrically islanded (~1.2 GW DC ties only)—limiting synchronous rescue and making internal reserve management existential.',
    pjmNote: 'During Elliott, PJM’s ability to lean on Eastern Interconnection neighbors—and its controversial decision to curtail emergency exports to stressed southern neighbors—highlighted acute pragmatic transformation tensions.',
    boundaryType: 'Transform',
    aiRisk: 'Siloed optimization AI inside each RTO optimizes its own footprint, potentially accelerating beggar-thy-neighbor export cuts unless cross-seam signals are explicitly juxtaposed.'
  },
  {
    id: 'iso-largeload',
    title: 'Grid Operator & Utility ↔ Large-Load / Data Center Coordinator',
    shortTitle: 'Grid ↔ Hyperscale Data Center',
    actors: 'ERCOT/PJM & Utility Interconnection/Ops Coordinators ↔ Hyperscale Data Center Energy Ops',
    whatCrosses: 'Interconnection queue studies, Batch Zero MW allocations, fault ride-through telemetry (NOGRR 282), and SB 6 / PJM emergency curtailment & backup-generator transfer orders.',
    authority: 'Formal: Newly minted under Texas SB 6 (2025, ≥75 MW), PUCT 16 TAC §25.194, and PJM Board large-load frameworks. Practical: Tech firms control rapid sub-second UPS/GPU load behavior with minimal historical grid-ops socialization.',
    ercotNote: 'Under SB 6, qualifying data centers with ≥50% on-site backup generation can be ordered off the grid within ~30 minutes during emergencies—creating a brand-new real-time handoff.',
    pjmNote: 'Fierce FERC and Board battles over behind-the-meter nuclear co-location and "bring your own generation" vs. curtailable load rules across PA and VA.',
    boundaryType: 'Translate & Transform',
    aiRisk: 'Both sides are deploying AI rapidly (e.g., PJM HyperQ on queues; hyperscalers optimizing GPU workloads across regions), creating the first AI-to-AI boundary in bulk power operations.'
  },
  {
    id: 'intra-utility',
    title: 'Intra-Utility Handoffs: Control Room ↔ Planning ↔ Compliance ↔ IT/AI',
    shortTitle: 'Intra-Utility Units',
    actors: 'Real-Time Control Room (OT) ↔ Grid Planning ↔ NERC Compliance ↔ Enterprise IT / AI Team',
    whatCrosses: 'Model validation approvals, EMS/SCADA updates, seasonal operating guides, NERC CIP security exceptions, and post-event root-cause reviews.',
    authority: 'Formal: NERC CIP Electronic Security Perimeter (ESP) rules and FERC Standards of Conduct wall off real-time operators from corporate IT and commercial teams.',
    ercotNote: 'ERCOT’s new Enterprise Data & AI organization must translate governance standards across both market operations and tightly locked-down real-time control desks.',
    pjmNote: 'Holding-company utilities (Exelon/PECO, PPL, FirstEnergy) build centralized corporate AI teams whose tools must cross organizational walls into local PA control rooms.',
    boundaryType: 'Transfer & Translate',
    aiRisk: 'Because enterprise GenAI sits outside CIP perimeters, operators may use unvetted individual GenAI tools informally for procedures/planning—creating the "centralized vs. individual GenAI" contrast in Objective 3.'
  }
];

export const GRANT_OBJECTIVES = [
  {
    id: 'obj-1',
    number: 'Objective 1',
    title: 'Map the Handoffs (Archival Comparative Study)',
    timeframe: 'Years 1–2',
    description: 'Using public records from Winter Storm Uri (ERCOT, 2021) and Winter Storm Elliott (PJM, 2022), compare the formal procedures in force (ERCOT NOG, PJM M-13/M-37, NERC COM/EOP/IRO/TOP) against what organizations actually did—identifying the unwritten decision links that contained or failed to contain escalation.',
    deliverables: [
      'Side-by-side procedural baseline (ERCOT NOG Feb 2021 vs. PJM M-13/M-37 Dec 2022)',
      'Coded event-sequence database of inter-organizational handoffs during Uri & Elliott',
      'Taxonomy of unwritten decision links (gas-electric backchannels, feeder prioritization, seam curtailments)'
    ]
  },
  {
    id: 'obj-2',
    number: 'Objective 2',
    title: 'Trace Accountability & Stated Expectations',
    timeframe: 'Years 2–3',
    description: 'Compare how responsibility was assigned across organizations after Uri (islanded, PUCT/legislative accountability) vs. Elliott (multi-state, FERC/stakeholder/market-penalty accountability), and document what boundary-spanners now state is expected of them at the handoffs.',
    deliverables: [
      'Post-event attribution coding across TX legislative/PUCT transcripts and PJM/FERC dockets',
      'Semi-structured interviews with RC, TOP, QSE/generator, and large-load boundary-spanners',
      'Comparative accountability typology linking governance structure → stated expectations'
    ]
  },
  {
    id: 'obj-3',
    number: 'Objective 3',
    title: 'Test How AI Changes the Handoffs (Scenario Experiments)',
    timeframe: 'Years 3–5 (Pilots via Exec Ed)',
    description: 'In realistic control-room and executive handoff simulations (launched via Texas McCombs & Wharton executive education), vary how AI participates, measure stated understandings, code reasoning for the 5 cognitive flexibility moves, and record whether participants catch a planted AI error and escalate in time.',
    deliverables: [
      'Validated ERCOT & PJM handoff vignettes with calibrated planted AI errors',
      'Cognitive flexibility coding rubric (Elaborating, Dimensionalizing, Integrating, Juxtaposing, Matching)',
      'Empirical test of the 4 structural AI variations across operator and executive cohorts'
    ]
  }
];

export const OBJ3_VARIATIONS = [
  {
    dimension: '1. AI Presence',
    conditionA: 'AI Absent (Human / Deterministic Baseline)',
    conditionB: 'AI Present at Handoff',
    hypothesis: 'AI presence shifts stated expectations toward verification/compliance and compresses time spent elaborating raw boundary cues.'
  },
  {
    dimension: '2. AI Governance Form',
    conditionA: 'Centralized Institutional AI Tool',
    conditionB: 'Individual Ad-Hoc Generative AI Use',
    hypothesis: 'Centralized tools signal institutional endorsement (raising deference/automation bias); individual GenAI creates shadow translation gaps across organizations.'
  },
  {
    dimension: '3. Information Packaging',
    conditionA: 'Pre-Combined AI Recommendation',
    conditionB: 'Raw / Decomposed Information Inputs',
    hypothesis: 'Pre-combined recommendations suppress dimensionalizing and juxtaposing, lowering planted-error detection at pragmatic boundaries.'
  },
  {
    dimension: '4. Organizational Boundary',
    conditionA: 'Intra-Organizational Handoff (Within Utility)',
    conditionB: 'Inter-Organizational Handoff (ISO ↔ TO / Large Load)',
    hypothesis: 'Inter-organizational boundaries amplify pragmatic stakes and hesitation to challenge a counterparty’s AI-backed directive, delaying timely escalation.'
  }
];
