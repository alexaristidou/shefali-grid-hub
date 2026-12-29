// 12-Module Domain Curriculum tailored for an Organizational & Accountability Scholar
// Scope: Transmission & System Operations | Geography: ERCOT (TX) & PJM (PA) first

export const CURRICULUM_MODULES = [
  {
    id: 'grid-structure',
    order: 1,
    phase: 'Foundations',
    title: 'Grid Structure & Functional Roles',
    subtitle: 'Why ERCOT and PJM are structurally different worlds—and who holds reliability authority',
    estMinutes: 25,
    prerequisites: [],
    grantLinks: ['Obj 1: Governance Baseline', 'Obj 2: Accountability Architecture'],
    summary: 'Establishes the physics of real-time power balancing, the constitutional split between ERCOT (islanded, Texas PUC) and PJM (multi-state, FERC), and the four NERC functional roles that anchor inter-organizational handoffs.',
    firstPrinciples: [
      {
        heading: 'The Physics Constraint Driving All Grid Organizations',
        body: 'Electricity cannot be stored cheaply at bulk transmission scale: across an AC synchronous interconnection, total generation must match total demand plus line losses second-by-second. The physical proxy for balance is frequency (60.00 Hz in North America). If generation drops below load, frequency falls; below roughly 59.4 Hz, protective relays automatically trip power plants offline to save turbine hardware—turning a shortage into cascading blackouts within minutes. Every institutional rule and inter-organizational handoff in this sector exists to keep frequency and transmission line thermal/voltage limits inside narrow survival bands.'
      },
      {
        heading: 'The Four Core NERC Functional Roles (Transmission & System Ops)',
        bullets: [
          'Reliability Coordinator (RC): Highest level of real-time operational authority over a wide area. Monitors bulk transmission limits, holds statutory authority under NERC IRO standards to issue binding Operating Instructions—including ordering load shed—to prevent cascading outages. Both ERCOT and PJM serve as their own RC.',
          'Balancing Authority (BA): Responsible for maintaining real-time load-resource balance and 60 Hz frequency inside its metered footprint. ERCOT is a single BA for ~90% of Texas load; PJM is a single BA across 13 states + DC.',
          'Transmission Operator (TOP): Operates the physical high-voltage lines, transformers, and breakers in real time—executing switching, voltage control, and load shedding. Crucially, in both ERCOT and PJM, the ISO/RTO does NOT own wires or flip physical breakers; utility TOPs (e.g., Oncor, PECO) do.',
          'Transmission Owner (TO): Owns, builds, finances, and maintains the physical poles, towers, substations, and right-of-way. Often the same corporate entity as the TOP, though asset-management and control-room units sit in separate organizational silos.'
        ]
      }
    ],
    orgGovernanceLens: 'Comparing ERCOT and PJM is a natural quasi-experiment in accountability regimes. Both consolidate RC and BA functions inside an independent nonprofit operator while leaving physical actuation (TO/TOP) and generation ownership decentralized across investor-owned utilities, co-ops, munis, and merchant firms. Yet ERCOT answers vertically to a single state regulator (PUCT) and legislature without federal economic jurisdiction, whereas PJM operates inside polycentric federal-state tension (FERC wholesale authority + 13 state PUCs + multi-state stakeholder governance). This divergence shapes how post-event blame, formal authority, and informal escalation expectations form at the exact same technical handoff.',
    ercotVsPjm: {
      ercot: 'Electrically islanded synchronous interconnection (only ~1.2 GW of DC ties to neighbors, preventing synchronous rescue). Not subject to FERC economic/market jurisdiction (Federal Power Act §201), though subject to NERC mandatory reliability standards overseen by Texas RE. Overseen directly by the Public Utility Commission of Texas (PUCT) and Texas Legislature. Energy-only market (no forward capacity market).',
      pjm: 'Part of the massive Eastern Interconnection (synchronously connected to MISO, NYISO, SERC, etc., allowing instantaneous inertial support and emergency energy imports across seams). Multi-state RTO (PA, NJ, MD, DE, VA, OH, etc.) regulated by FERC for wholesale markets, transmission tariffs, and reliability (with ReliabilityFirst as NERC regional entity), while state PUCs (like PA PUC) regulate retail utilities and siting.'
    },
    keyTerms: ['ERCOT', 'PJM', 'RC', 'BA', 'TOP', 'TO', 'BES', 'Interconnection', 'DC Tie'],
    primarySources: [
      { label: 'NERC Functional Model (Roles & Responsibilities)', url: 'https://www.nerc.com/pa/Stand/Pages/FunctionalModel.aspx' },
      { label: 'ERCOT Quick Facts & Governance Overview', url: 'https://www.ercot.com/news/mediakit/maps' },
      { label: 'PJM Learning Center — Grid Basics & RTO Structure', url: 'https://learn.pjm.com/' }
    ],
    reflectionPrompt: 'Because neither ERCOT nor PJM directly owns transmission switches or power plants, every high-stakes reliability directive must cross an organizational boundary. Where do formal authority (NERC RC mandate) and practical execution power (utility TOP/generator control) diverge most sharply?'
  },
  {
    id: 'whos-who',
    order: 2,
    phase: 'Foundations',
    title: 'Who’s Who in Texas & Pennsylvania',
    subtitle: 'Mapping utilities, co-ops, munis, regulators, and research consortia across both footprints',
    estMinutes: 20,
    prerequisites: ['grid-structure'],
    grantLinks: ['Obj 1: Actor Mapping', 'Exec Ed: Buyer & Stakeholder Map'],
    summary: 'Maps the exact organizational ecosystem you will study and teach: major Texas and Pennsylvania IOUs, public power and cooperatives, dual-layer reliability regulators, and EPRI.',
    firstPrinciples: [
      {
        heading: 'Major Investor-Owned Utilities (IOUs) — Wires & Transmission Operators',
        bullets: [
          'Texas (ERCOT TDU / Transmission & Distribution Utilities): Oncor Electric Delivery (largest TX wires company; DFW, West/North TX; Sempra majority-owned), CenterPoint Energy Houston Electric (Greater Houston; major post-Beryl & Uri scrutiny), AEP Texas (South & West Texas; American Electric Power subsidiary). In Texas’s deregulated ERCOT market, these IOUs are "wires-only" TDUs—barred from owning generation or selling retail electricity.',
          'Pennsylvania (PJM Transmission Owners / EDCs): PECO Energy (Greater Philadelphia; Exelon subsidiary), PPL Electric Utilities (Central & Eastern PA; PPL Corp.), Duquesne Light Company (Pittsburgh metro; privately held infrastructure utility), FirstEnergy Pennsylvania (consolidated legacy Met-Ed, Penelec, Penn Power, West Penn Power across much of PA). PA utilities are also distribution/transmission focused post-restructuring, operating inside PJM’s transmission tariff.'
        ]
      },
      {
        heading: 'Cooperatives & Municipal Utilities (Public Power)',
        body: 'Not all grid participants are investor-owned. Electric cooperatives (member-owned nonprofits like Brazos Electric—which filed bankruptcy after Uri—LCRA Transmission Services Corp., and Rayburn Country in TX; Allegheny Electric Cooperative in PA) and municipal utilities (city-owned systems like Austin Energy and CPS Energy in San Antonio, which remained vertically integrated inside ERCOT) have distinct governance boards, risk tolerances, and financing models compared to shareholder-owned IOUs.'
      },
      {
        heading: 'Regulators, Reliability Monitors & EPRI',
        bullets: [
          'FERC (Federal Energy Regulatory Commission): Federal economic & reliability regulator. Approves NERC standards nationwide, regulates PJM’s tariff and wholesale market, and conducts joint post-event inquiries (Uri, Elliott) even into ERCOT reliability.',
          'NERC (North American Electric Reliability Corporation): The Electric Reliability Organization (ERO) certified by FERC under EPAct 2005. Writes and enforces mandatory Reliability Standards across North America via six Regional Entities.',
          'Texas RE (Texas Reliability Entity) & ReliabilityFirst (RF): The two NERC Regional Entities auditing compliance and enforcing penalties in ERCOT (Texas RE) and PJM/Pennsylvania (ReliabilityFirst).',
          'PUCT (Public Utility Commission of Texas) & PA PUC (Pennsylvania Public Utility Commission): State economic regulators setting retail/wires rates, approving utility capital recovery, and—crucially in Texas—holding direct statutory oversight of ERCOT’s budget, board, and market rules.',
          'EPRI (Electric Power Research Institute): Independent nonprofit R&D consortium funded by utilities globally; pivotal neutral convener for AI governance (Open Power AI Consortium, SAFERai.power) and operator training research.'
        ]
      }
    ],
    orgGovernanceLens: 'Notice the layered institutional environment: a single utility TOP control room answers simultaneously to its ISO/RTO in real time (ERCOT/PJM), its NERC Regional Entity in compliance audits (Texas RE / RF), its state PUC in rate-case capital recovery (PUCT / PA PUC), and its corporate board/investors (or city council/co-op members). Multiple principals create competing accountability signals—especially when compliance penalties, financial exposure, and physical reliability pull in different directions.',
    ercotVsPjm: {
      ercot: 'Wires-only IOUs (Oncor, CenterPoint, AEP Texas) coexist with vertically integrated public power (CPS Energy, Austin Energy, LCRA). Single state regulator (PUCT) + Texas RE. EPRI and Texas Energy Reliability Council (TERC, created post-Uri) serve as cross-sector coordination bodies.',
      pjm: 'PA IOUs (PECO, PPL, Duquesne, FirstEnergy PA) operate under FERC-regulated PJM transmission tariffs AND PA PUC state rate cases. ReliabilityFirst enforces NERC standards. Utility executives regularly rotate through PJM stakeholder committees (Markets & Reliability Committee, Operating Committee).'
    },
    keyTerms: ['IOU', 'TDU', 'FERC', 'NERC', 'Texas RE', 'ReliabilityFirst', 'PUCT', 'PA PUC', 'EPRI', 'Muni', 'Co-op'],
    primarySources: [
      { label: 'Texas RE (ERCOT Regional Entity) Compliance Portal', url: 'https://www.texasre.org/' },
      { label: 'ReliabilityFirst (PJM Region) Oversight & News', url: 'https://www.rfirst.org/' },
      { label: 'PUCT — Electric Industry Oversight', url: 'https://www.puc.texas.gov/' },
      { label: 'PA PUC — Electricity & Utility Regulation', url: 'https://www.puc.pa.gov/' }
    ],
    reflectionPrompt: 'How might an operator’s "stated understanding" of what is expected of them differ between a shareholder-owned wires utility (Oncor or PECO) and a city-owned vertically integrated utility (CPS Energy or Austin Energy) during an identical ERCOT/PJM emergency?'
  },
  {
    id: 'how-ops-work',
    order: 3,
    phase: 'Operations & Rules',
    title: 'How Operations Work Inside the Control Room',
    subtitle: 'SCADA/EMS, dispatch, emergency alerts, firm load shed, operating instructions, and certification',
    estMinutes: 30,
    prerequisites: ['grid-structure'],
    grantLinks: ['Obj 1: Written vs. Actual Ops', 'Obj 3: Control Room Vignettes'],
    summary: 'Demystifies what actually happens minute-by-minute inside a grid control room: telemetry, economic dispatch vs. reliability intervention, EEA escalation ladders, mandatory 3-part communication, and NERC operator licensing.',
    firstPrinciples: [
      {
        heading: 'Inside the Control Room: Eyes, Brains, and Hands',
        body: 'Operators monitor the grid through SCADA (Supervisory Control and Data Acquisition — raw telemetry polling thousands of substations every 2–4 seconds) feeding into an EMS (Energy Management System). Inside the EMS runs a State Estimator (a mathematical filter that reconciles noisy/missing sensor data into a coherent snapshot of the grid) and Real-Time Contingency Analysis (RTCA), which continuously simulates "N-1" failures—asking every few minutes: if any single major line or generator trips right now, will another line overload and trigger a cascade?'
      },
      {
        heading: 'Normal Dispatch vs. Emergency Escalation (EEA 1–3)',
        bullets: [
          'Normal Economic Dispatch (SCED): Every 5 minutes, software solves a Security-Constrained Economic Dispatch to pick the cheapest generation mix that respects transmission thermal and voltage limits.',
          'Emergency Escalation: When reserves shrink below threshold, the RC/BA climbs structured alert levels—in ERCOT, Energy Emergency Alert (EEA) Levels 1, 2, and 3; in PJM, Cold/Hot Weather Alerts → Maximum Generation Alerts → Emergency Actions → Voltage Reduction → Manual Load Dump.',
          'Firm Load Shed (Controlled Outages): The last resort before frequency collapses. Crucially, the ISO/RTO calculates a megawatt reduction target (e.g., "shed 1,500 MW immediately") and allocates pro-rata shares to Transmission Operators (TOPs). The TOP control room then opens specific distribution feeders—trying to spare critical infrastructure (hospitals, water, gas compressors) while rotating outages.'
        ]
      },
      {
        heading: 'Operating Instructions & Operator Certification',
        body: 'Under NERC standards, a formal "Operating Instruction" is a legally binding verbal or electronic directive issued by an RC, BA, or TOP during normal or emergency operations requiring structured 3-part communication (Sender states directive → Receiver repeats back verbatim → Sender confirms accuracy). Every real-time system operator on the desk must hold active NERC System Operator Certification (renewed via Continuing Education Hours, including mandatory annual emergency simulation drills under PER-005).'
      }
    ],
    orgGovernanceLens: 'Notice the sharp epistemic boundary inside emergency control: ERCOT/PJM sees the bulk transmission topology and reserve margin, whereas the TOP (e.g., Oncor, CenterPoint, PECO) sees which distribution circuits carry hospitals, water pumps, or natural gas compressor stations. When an RC issues a binding load-shed order under time compression, the two control rooms possess asymmetric situational awareness—making the handoff a classic site of translation and potential misinterpretation.',
    ercotVsPjm: {
      ercot: 'Uses 5-minute SCED and communicates dispatch to Qualified Scheduling Entities (QSEs) and transmission directives to Transmission Operators (TOPs) via hotline/VDI (Verbal Dispatch Instruction). EEA 1 (<2,500 MW reserves), EEA 2 (<2,000 MW), EEA 3 (<1,500 MW or frequency <59.91 Hz → firm load shed).',
      pjm: 'Operates dual control rooms (Valley Forge & Milford, PA) running Real-Time SCED, synchronized with Member Transmission Owner control centers via All-Call hotline and electronic messaging (RCIS / PJM Emergency Procedures tool). Follows PJM Manual M-13 emergency ladder, including Voltage Reductions (5%) before Manual Load Dump.'
    },
    keyTerms: ['SCADA', 'EMS', 'State Estimator', 'RTCA', 'N-1', 'SCED', 'EEA', 'Firm Load Shed', 'Operating Instruction', '3-Part Communication'],
    primarySources: [
      { label: 'NERC System Operator Certification Program', url: 'https://www.nerc.com/pa/Train/SysOpCert/Pages/default.aspx' },
      { label: 'ERCOT Emergency Operations & EEA Overview', url: 'https://www.ercot.com/gridinfo/resource' },
      { label: 'PJM Training & Operator Certification Resources', url: 'https://www.pjm.com/training' }
    ],
    reflectionPrompt: 'RTCA and State Estimators are already deterministic algorithmic mediators in the control room. What changes qualitatively for human accountability and error-catching when probabilistic AI/ML models enter alongside or upstream of these deterministic tools?'
  },
  {
    id: 'boundary-handoffs',
    order: 4,
    phase: 'Operations & Rules',
    title: 'Who Sits at the Handoffs (Boundary-Spanning Roles)',
    subtitle: 'Mapping the exact people, roles, authority, and unwritten links between organizations',
    estMinutes: 30,
    prerequisites: ['whos-who', 'how-ops-work'],
    grantLinks: ['Core Grant Question', 'Obj 1: Unwritten Decision Links', 'Obj 3: Role Design'],
    summary: 'Zooms directly into your core level of analysis: the human boundary-spanners who pass directives, forecasts, outage status, and constraints across organizational lines—and where formal authority runs out.',
    firstPrinciples: [
      {
        heading: 'The Five Critical Inter-Organizational Handoffs',
        bullets: [
          '1. ISO/RTO Shift Supervisor ↔ Transmission Owner (TOP) Control Room Operator: Passes real-time switching requests, IROL/SOL thermal violation mitigations, voltage directives, and EEA load-shed MW allocations. Formal authority: RC/ISO holds NERC statutory override; TOP holds physical breaker control and local feeder visibility.',
          '2. ISO/RTO Operations ↔ Qualified Scheduling Entities (QSEs in ERCOT) / Generation Dispatchers (MOCs in PJM): Passes real-time dispatch basepoints, forced outage reports, fuel-availability warnings, and cold-weather readiness updates. Crucial asymmetry: generators know real fuel/gas-pipeline fragility hours before the ISO’s telemetry shows a trip.',
          '3. Reliability Coordinator (RC) ↔ Neighboring RC Liaison (PJM ↔ MISO/NYISO/SERC; ERCOT DC Tie Desk): Coordinates seams congestion, emergency energy transfers, and TLR (Transmission Loading Relief). Formalized via Joint Operating Agreements (JOAs), yet highly dependent on trust and informal desk-to-desk calls during multi-region storms.',
          '4. Large-Load Interconnection Coordinator (ISO/Utility Planning) ↔ Hyperscale Data Center Operator: Emerging, high-friction handoff. Passes load ramp schedules, study deposits, telemetry requirements, and—under Texas SB 6 and PJM’s new rules—emergency curtailment/backup-generator transfer signals.',
          '5. Intra-Utility Handoffs (Operations ↔ Planning ↔ Compliance ↔ IT/OT Cyber): Inside a utility (e.g., Oncor or PECO), control-room operators sit behind strict NERC CIP air-gaps and FERC Standards of Conduct walls separating them from commercial/planning teams and enterprise IT/AI teams.'
        ]
      }
    ],
    orgGovernanceLens: 'This is the exact terrain of Carlile’s (2004) syntactic (transfer), semantic (translate), and pragmatic (transform) boundaries. Routine telemetry and 5-minute dispatch basepoints are syntactic transfers—where AI excels. Ambiguous fuel-supply risk, critical-load circuit priorities, or partial data-center curtailment are semantic (different operational vocabularies and mental models) and pragmatic (divergent financial liabilities, rate-recovery risks, and regulatory penalties). When an AI system pre-packages a recommendation across a pragmatic boundary, it can mask underlying conflicts of interest as neutral technical output.',
    ercotVsPjm: {
      ercot: 'Unique institutional intermediary: the Qualified Scheduling Entity (QSE). ERCOT does not communicate dispatch instructions directly to individual power plants; it communicates with QSEs (which aggregate one or many generators/loads), adding an organizational layer between the system operator and physical plant staff.',
      pjm: 'Uses Member Generation Dispatchers and Local Control Centers (LCCs / Transmission Owners). Plus, unlike islanded ERCOT, PJM’s Reliability Coordinator Shift Supervisors constantly manage seams handoffs with neighboring Eastern Interconnection RCs (MISO, TVA, NYISO, VACAR-South).'
    },
    keyTerms: ['QSE', 'LCC', 'RCIS', 'JOA', 'IROL', 'SOL', 'Standards of Conduct', 'Boundary Spanner'],
    primarySources: [
      { label: 'PJM Manual M-37 (Reliability Coordination)', url: 'https://www.pjm.com/library/manuals' },
      { label: 'ERCOT Nodal Operating Guides — Section 2 (System Operations)', url: 'https://www.ercot.com/mktrules/noprocedures/nog' }
    ],
    reflectionPrompt: 'In an ERCOT QSE-mediated handoff vs. a PJM TO Local Control Center handoff, which boundary-spanner is structurally best positioned to catch a plausible-but-wrong AI recommendation—and who faces the highest career or legal penalty for escalating a false alarm?'
  },
  {
    id: 'the-rulebook',
    order: 5,
    phase: 'Operations & Rules',
    title: 'The Rulebook: NERC Standards, PJM Manuals & ERCOT Guides',
    subtitle: 'Decoding the mandatory reliability codes and how operational procedures actually get revised',
    estMinutes: 30,
    prerequisites: ['how-ops-work'],
    grantLinks: ['Obj 1: Procedures in Force vs. Practice', 'Obj 2: Formal Accountability Rules'],
    summary: 'A scholar’s decoder ring for the exact technical standards and manuals that govern grid handoffs, emergency communications, operator training, cybersecurity, and procedural rulemaking.',
    firstPrinciples: [
      {
        heading: 'The Six Essential NERC Standard Families',
        bullets: [
          'COM-002 (Operating Personnel Communications Protocols): Mandates documented communication protocols and 3-part repeat-back verification for Operating Instructions—born directly from ambiguity failures during the 2003 blackout.',
          'EOP-011 & EOP-012 (Emergency Operations & Extreme Cold Weather): EOP-011 requires TOPs and BAs to maintain emergency operating plans (including EOP-011-4 protections to avoid shedding power to critical natural gas infrastructure). EOP-012 mandates generator freeze-protection plans post-Uri/Elliott.',
          'PER-005 (Operations Personnel Training): Requires a Systematic Approach to Training (SAT) for real-time operators—task lists, annual emergency training hours, and verification of operator capability.',
          'IRO Family (Interconnection Reliability Operations): Grants Reliability Coordinators wide-area situational awareness (IRO-018), operating authority (IRO-001), and IROL mitigation coordination (IRO-008/009).',
          'TOP Family (Transmission Operations): Mirrors IRO at the Transmission Operator level—real-time monitoring (TOP-001), operational planning (TOP-002), and data specification/exchange (TOP-003).',
          'CIP Family (Critical Infrastructure Protection, CIP-002 to CIP-014): Strict cybersecurity and physical security rules for BES Cyber Systems (control centers, substations). Huge practical constraint on AI adoption: cloud-hosted generative AI cannot legally touch CIP-protected Electronic Security Perimeters (ESPs).'
        ]
      },
      {
        heading: 'Regional Operating Manuals & Revision Governance',
        bullets: [
          'PJM Manual M-13 (Emergency Operations) & Manual M-37 (Reliability Coordination): M-13 is the exact playbook for capacity/transmission emergencies, alerts, voltage reductions, and load dumps. M-37 specifies PJM’s RC tools, data exchange, and coordination protocols with TOs and neighboring RCs. Revisions go through PJM’s stakeholder Operating Committee (OC) and Markets & Reliability Committee (MRC).',
          'ERCOT Nodal Operating Guides (NOG) & Revision Requests: ERCOT’s operational bible. Changes move through formal Nodal Operating Guide Revision Requests (NOGRRs) — alongside market-rule NPRRs — vetted by the Reliability and Operations Subcommittee (ROS), Technical Advisory Committee (TAC), ERCOT Board, and finally approved by the PUCT.'
        ]
      }
    ],
    orgGovernanceLens: 'Pay close attention to rulemaking as an empirical window into institutional accountability: NOGRR comment letters (ERCOT) and PJM Operating Committee ballots (PJM) are public transcripts of organizations negotiating where their liability stops and another organization’s begins. Notice also that NERC CIP creates a structural "two-tier AI" dynamic—separating enterprise GenAI tools outside the control room perimeter from sanctioned, auditable OT software inside it—directly informing your Objective 3 experimental variation (centralized AI vs. individual GenAI).',
    ercotVsPjm: {
      ercot: 'NOGRR/NPRR process is extraordinarily transparent: every redline, stakeholder comment from Oncor/CenterPoint/generators, impact analysis, and TAC/Board vote is posted publicly, culminating in PUCT final approval.',
      pjm: 'Manual M-13 and M-37 revisions flow through the Operating Committee (OC) and MRC via sector-weighted stakeholder voting (Transmission Owners, Generation Owners, Electric Distributors, Other Suppliers, End-Use Customers), with FERC reviewing tariff-level changes.'
    },
    keyTerms: ['COM-002', 'EOP-011', 'EOP-012', 'PER-005', 'IRO', 'TOP', 'CIP', 'ESP', 'M-13', 'M-37', 'NOGRR', 'NPRR'],
    primarySources: [
      { label: 'NERC One-Stop Shop — Mandatory Reliability Standards', url: 'https://www.nerc.com/pa/Stand/Pages/ReliabilityStandards.aspx' },
      { label: 'PJM Manuals Library (M-13, M-37)', url: 'https://www.pjm.com/library/manuals' },
      { label: 'ERCOT Nodal Operating Guides & Active NOGRRs', url: 'https://www.ercot.com/mktrules/noprocedures/nog' }
    ],
    reflectionPrompt: 'NERC COM-002 enforces syntactic fidelity (3-part repeat-back) on Operating Instructions. Why can an organization achieve 100% COM-002 compliance and still suffer a catastrophic handoff failure?'
  },
  {
    id: 'history-lessons',
    order: 6,
    phase: 'Events & Records',
    title: 'History & Institutional Lessons (2003, Uri, Elliott)',
    subtitle: 'Three defining crises—and how each rewired grid oversight, rules, and coordination',
    estMinutes: 30,
    prerequisites: ['the-rulebook'],
    grantLinks: ['Obj 1: Historical Comparison', 'Obj 2: Post-Event Accountability Shifts'],
    summary: 'Traces the institutional evolution of North American grid reliability through the 2003 Northeast Blackout, Winter Storm Uri (2021), and Winter Storm Elliott (2022).',
    firstPrinciples: [
      {
        heading: '2003 Northeast Blackout — Birth of Mandatory Reliability Governance',
        body: 'On August 14, 2003, a localized software alarm bug in FirstEnergy’s Ohio control room combined with untrimmed trees touching 345 kV lines and a breakdown in situational awareness between FirstEnergy (TOP) and MISO (its RC). Operators didn’t realize lines had tripped, failed to communicate across the RC-TOP boundary, and within hours 50 million people across the U.S. and Canada lost power. Institutional outcome: Congress passed the Energy Policy Act of 2005, transforming NERC from a voluntary industry club into a federally backed mandatory enforcement regime with million-dollar-per-day penalty authority—directly spawning COM-002, TOP/IRO standards, and PER-005.'
      },
      {
        heading: 'Winter Storm Uri (Feb 2021, ERCOT) — Cascading Interdependencies & Islanded Vulnerability',
        body: 'Sustained sub-freezing temperatures knocked out ~52,000 MW of ERCOT generation (gas plants, wellheads, wind, coal, and one nuclear unit). At 1:51 AM on Feb 15, grid frequency plunged to 59.4 Hz—4 minutes and 37 seconds away from a total grid collapse that could have taken weeks to black-start. ERCOT ordered up to 20,000 MW of firm load shed lasting days, leaving 4.5M+ Texans without power and causing 246+ deaths. Crucially, some TDUs inadvertently shed power to natural gas processing/compressor stations not registered as critical loads, starving gas power plants of fuel in a deadly feedback loop. Outcome: Texas SB 3, wholesale overhaul of ERCOT’s Board and PUCT leadership, creation of the Texas Energy Reliability Council (TERC), mandatory weatherization inspections, and NERC EOP-011-4 / EOP-012.'
      },
      {
        heading: 'Winter Storm Elliott (Dec 2022, PJM & Eastern Interconnect) — Multi-State Stress & Non-Performance',
        body: 'An explosive bomb cyclone hit over Christmas 2022. Across PJM, nearly 46,000 MW (~23% of total capacity) failed to perform when called, alongside severe natural gas pipeline pressure drops and sudden load forecast errors. PJM avoided firm load shed (unlike TVA and Duke Energy Carolinas), narrowly surviving by invoking emergency procedures, leaning on Eastern Interconnection neighbors, and slashing exports—though PJM levied ~$1.8 billion in Capacity Performance non-performance penalties (later partially settled at ~$1.2B). Outcome: FERC-NERC Elliott Inquiry (Nov 2023), PJM capacity accreditation & risk-modeling overhaul, and heightened focus on gas-electric coordination and real-time generator status visibility.'
      }
    ],
    orgGovernanceLens: 'Look at the structural contrast for Objective 2: After Uri, accountability was intensely political and centralized in Austin—the ERCOT CEO was fired, the entire ERCOT board resigned, PUCT commissioners resigned, and the Texas Legislature directly rewrote grid governance (SB 3). After Elliott, PJM avoided rolling blackouts inside its footprint, so accountability played out largely through FERC administrative proceedings, NERC compliance dockets, stakeholder committee debates, and billion-dollar market penalty settlements. Same physical threat (cold-weather gas-electric cascade); radically different accountability channels.',
    ercotVsPjm: {
      ercot: 'Uri (2021): Total islanding meant zero synchronous neighbors to lean on. Near-collapse triggered rapid legislative intervention, executive turnover, and strict state-level weatherization + critical natural gas facility mapping.',
      pjm: 'Elliott (2022): Synchronous interconnection let PJM survive without firm load shed, but exposed massive generator non-performance, day-ahead load forecasting blind spots, gas-pipeline communication gaps, and multi-jurisdictional friction over curtailed exports to neighbors.'
    },
    keyTerms: ['Black Start', 'UFLS', 'Gas-Electric Coordination', 'Capacity Performance', 'SB 3', 'TERC'],
    primarySources: [
      { label: 'U.S.-Canada 2003 Blackout Final Report (DOE)', url: 'https://www.energy.gov/oe/articles/blackout-2003-final-report-implementation-task-force' },
      { label: 'FERC-NERC Final Report on Winter Storm Uri (Nov 2021)', url: 'https://www.ferc.gov/media/february-2021-cold-weather-outages-texas-and-south-central-united-states-ferc-nerc-and' },
      { label: 'FERC-NERC Final Report on Winter Storm Elliott (Nov 2023)', url: 'https://www.ferc.gov/media/winter-storm-elliott-report-inquiry-bulk-power-system-operations-during-december-2022' }
    ],
    reflectionPrompt: 'In 2003, a silent software alarm bug in FirstEnergy’s EMS prevented operators from detecting line trips—an early prototype of automation-induced situational blindness. How does that failure mode compare to an AI model hallucinating or over-smoothing an extreme weather load forecast during a Uri or Elliott event?'
  },
  {
    id: 'event-records',
    order: 7,
    phase: 'Events & Records',
    title: 'Event Records & After-Action Archives',
    subtitle: 'How to mine FERC-NERC inquiries, Texas investigations, and PJM Elliott analyses for Objective 1',
    estMinutes: 25,
    prerequisites: ['history-lessons'],
    grantLinks: ['Obj 1: Empirical Text Corpus', 'Obj 2: Blame & Attribution Coding'],
    summary: 'A research-methods roadmap to the primary post-mortem documents from Uri and Elliott, highlighting exactly where inter-organizational handoff breakdowns and unwritten decision links are documented.',
    firstPrinciples: [
      {
        heading: 'Core Empirical Archives for Objective 1 & 2',
        bullets: [
          'FERC-NERC-Regional Entity Uri Report (Nov 2021, ~316 pp.): Minute-by-minute timeline of ERCOT, SPP, and MISO operations Feb 8–20, 2021. Rich documentation of generator outage reporting lags, gas-electric coordination blind spots, and TOP load-shed execution constraints (e.g., overlapping UFLS circuits and critical-load circuits).',
          'UT Austin Energy Institute Uri Review (July 2021) & Texas Legislative Hearings (Feb–Mar 2021): Unusually candid sworn testimony from ERCOT CEO Bill Magness, PUCT Chair DeAnn Walker, Oncor, CenterPoint, CPS Energy, and Railroad Commission (RRC) officials—ideal for coding "stated understandings" of who thought who was responsible for what.',
          'FERC-NERC-Regional Entity Elliott Report (Nov 2023, ~160 pp.): Documents PJM, TVA, Duke, and neighboring BAs during Dec 21–26, 2022. Contains crucial evidence on load forecast errors, generator start-up notification gaps, and inter-RC emergency export curtailments.',
          'PJM’s Own Winter Storm Elliott Event Analysis & Recommendation Report (July 2023): PJM’s internal/stakeholder retrospective detailing exactly where Manual M-13 triggers lagged fast-moving real-time conditions, how PJM operators communicated with generator dispatchers, and why PJM’s Gas-Electric Coordination team became an informal lifeline.'
        ]
      }
    ],
    orgGovernanceLens: 'For archival organizational coding (Obj 1 & 2), triangulate THREE document layers for the same timestamp: (1) the formal rulebook in force that week (ERCOT NOG / PJM M-13 as of Feb 2021 or Dec 2022), (2) the operational timeline in the FERC-NERC technical report (what happened), and (3) sworn testimony or stakeholder post-mortems (how leaders and operators accounted for their decisions afterward). The delta between Layer 1 and Layer 2 surfaces unwritten decision links; Layer 3 surfaces accountability attribution and stated expectations.',
    ercotVsPjm: {
      ercot: 'Richer adversarial public testimony (Texas House State Affairs & Senate Business & Commerce committees, PUCT Open Meetings, plus litigation discovery from Brazos bankruptcy and Uri tort cases).',
      pjm: 'Richer technical/stakeholder committee records (PJM Operating Committee, Markets & Reliability Committee, PJM Elliott Report, plus FERC formal complaint dockets over the $1.8B Capacity Performance penalties).'
    },
    keyTerms: ['After-Action Review', 'RRC', 'FERC Docket', 'Load Shed Rotation', 'Critical Load Registry'],
    primarySources: [
      { label: 'PJM Winter Storm Elliott Event Analysis Report (July 2023)', url: 'https://www.pjm.com/-/media/library/reports-notices/special-reports/2023/20230717-winter-storm-elliott-event-analysis-and-recommendation-report.ashx' },
      { label: 'UT Austin Energy Institute — Timeline & Events of Feb 2021 TX Blackout', url: 'https://energy.utexas.edu/ercot-blackout-2021' },
      { label: 'PUCT Project 51812 (Uri Emergency Orders & Filings)', url: 'https://interchange.puc.texas.gov/' }
    ],
    reflectionPrompt: 'In both Uri and Elliott, informal phone calls between grid operators and natural gas pipeline/utility contacts filled gaps where formal procedures fell silent. How can you systematically identify and code these "unwritten decision links" across the two corpora?'
  },
  {
    id: 'public-transcripts',
    order: 8,
    phase: 'Events & Records',
    title: 'Public Transcripts & Meeting Archives',
    subtitle: 'Where ERCOT, PJM, PUCT, and legislative meetings live—and how complete the records are',
    estMinutes: 20,
    prerequisites: ['event-records'],
    grantLinks: ['Obj 1 & 2: Live Discourse Corpus', 'News Flag: New Public Records'],
    summary: 'A practical data-collection guide to every public recording, webcast, transcript, and filing portal across ERCOT, PJM, Texas PUC, PA PUC, and state legislatures—including completeness caveats.',
    firstPrinciples: [
      {
        heading: 'Where the Recordings & Transcripts Live (and Completeness Assessment)',
        bullets: [
          'ERCOT Board, TAC & Reliability/Operations (ROS) Meetings: Archived video webcasts hosted via Swagit on ercot.com/calendar alongside full slide decks, agendas, and voting records. Completeness: High for Board & TAC (video + detailed minutes); moderate for working groups (slide decks & summaries, occasional audio; verbatim official transcripts are rare, so automated speech-to-text from Swagit video is the gold standard for discourse research).',
          'Public Utility Commission of Texas (PUCT): Every Open Meeting and workshop is archived on AdminMonitor (adminmonitor.com/tx/puct) with downloadable video/audio, paired with the PUCT Interchange docket filing system (interchange.puc.texas.gov) containing every written comment and order. Completeness: Very High.',
          'Texas Legislature Hearings: Texas House (house.texas.gov/video-audio) and Senate (senate.texas.gov/av-archive.php) maintain multi-year video archives of State Affairs and Business & Commerce committee hearings (including 2021 Uri hearings and 2025 SB 6 data center hearings). Completeness: High video availability; transcripts require transcription or legislative bill-analysis extraction.',
          'PJM Stakeholder & Board Materials: PJM posts comprehensive written meeting materials, minutes, and issue-tracking matrices for the Markets & Reliability Committee (MRC), Operating Committee (OC), and Board letters on pjm.com/committees-and-groups. Selected technical workshops and GridAdvance summits have recordings. Completeness: High for structured minutes/voting & FERC filings (eLibrary); lower for verbatim video of routine committee debates compared to ERCOT/PUCT.',
          'PA PUC & FERC eLibrary: FERC Open Meetings have full video + official written transcripts on ferc.gov; FERC eLibrary holds every tariff filing, protest, and order. PA PUC archives public meeting livestreams and docket filings on puc.pa.gov.'
        ]
      }
    ],
    orgGovernanceLens: 'As an empirical researcher, notice the transparency asymmetry between your two sites: Texas’s Open Meetings Act + ERCOT’s Swagit archive gives you verbatim spoken discourse (tone, hesitation, framing of expectations), whereas PJM’s governance archive is heavier on formal written comments, FERC legal pleadings, and committee minutes. Designing a coding protocol that stays methodologically comparable across spoken-transcript data (ERCOT/PUCT) and formal written-filing data (PJM/FERC) is a major grant-proposal strength.',
    ercotVsPjm: {
      ercot: 'Open-record rich: ERCOT Swagit videos + PUCT AdminMonitor + PUCT Interchange + TX Legislature video archives. Exceptional source for live spoken statements of role expectations.',
      pjm: 'Docket rich: PJM Committee packets/minutes + FERC eLibrary formal pleadings + FERC technical conference transcripts (e.g., FERC Large Loads / Co-location technical conferences) + PA PUC dockets.'
    },
    keyTerms: ['Swagit', 'AdminMonitor', 'PUCT Interchange', 'FERC eLibrary', 'TAC', 'MRC', 'OC'],
    primarySources: [
      { label: 'ERCOT Meeting Calendar & Swagit Webcast Archives', url: 'https://www.ercot.com/calendar' },
      { label: 'PUCT Open Meeting Video Archive (AdminMonitor)', url: 'https://www.adminmonitor.com/tx/puct/' },
      { label: 'PJM Committees & Stakeholder Meeting Archives', url: 'https://www.pjm.com/committees-and-groups' },
      { label: 'FERC eLibrary (Orders, Transcripts & Filings)', url: 'https://elibrary.ferc.gov/' }
    ],
    reflectionPrompt: 'Which specific recurring forum (e.g., ERCOT TAC, PUCT Open Meetings, PJM Operating Committee, or FERC Technical Conferences) is most likely to capture candid debate over who owns responsibility when an AI tool is wrong?'
  },
  {
    id: 'current-pressures',
    order: 9,
    phase: 'Frontiers & Practice',
    title: 'Current Pressures: Data Centers & Large-Load Growth',
    subtitle: 'Hyperscale computational load, Texas SB 6, NERC’s Large Loads Action Plan, and queue strain',
    estMinutes: 25,
    prerequisites: ['grid-structure', 'the-rulebook'],
    grantLinks: ['New Handoff Actor: Hyperscalers', 'Exec Ed: Urgent Utility Pain Point'],
    summary: 'Explains why AI data centers are simultaneously creating the fastest load growth in decades and forcing grid operators to invent brand-new inter-organizational handoffs with tech companies.',
    firstPrinciples: [
      {
        heading: 'Why Computational Load Breaks Traditional Grid Planning',
        body: 'For two decades, U.S. electricity demand grew <1% per year. AI training and hyperscale data centers flipped that overnight: individual campuses now request 300 MW to 1+ GW (the size of a mid-sized city behind a single substation), with 24/7 flat load factors AND sudden power-electronic voltage sensitivity (if a grid fault causes a 1 GW cluster of data centers to simultaneously trip to UPS/backup batteries, system frequency spikes violently).'
      },
      {
        heading: 'Texas SB 6 (Signed June 2025) & ERCOT’s Large-Load Overhaul',
        bullets: [
          '75 MW Threshold: Applies to large-load facilities ≥75 MW, turning data centers from passive retail customers into regulated active grid participants.',
          'Financial Filters & Batch Zero: Enforces $100k study fees, $50k/MW refundable security deposits, and coordinated "Batch Zero" study audits (finalized late 2026) to purge speculative ghost requests from ERCOT’s 400+ GW interconnection queue.',
          'Emergency Curtailment & Backup Transfer: Authorizes ERCOT to order qualifying large loads (with on-site backup generation covering ≥50% of load) to switch off the grid onto backup power on short notice during emergencies, plus NOGRR 282 fault ride-through requirements.'
        ]
      },
      {
        heading: 'NERC Large Loads Action Plan & PJM’s Board Framework',
        body: 'At the national level, NERC’s Large Loads Task Force and Large Loads Action Plan (LLAP) are revising reliability guidelines and registration rules to bring gigawatt computational loads under bulk-power oversight. In PJM—home to Northern Virginia ("Data Center Alley") and rapidly growing Pennsylvania data center corridors (including co-location debates like Talen/Amazon Susquehanna nuclear)—PJM’s Board of Managers advanced reliability frameworks requiring large new loads to either bring dedicated generation capacity or accept localized emergency curtailment, alongside dramatic PJM capacity auction price spikes.'
      }
    ],
    orgGovernanceLens: 'AI data centers introduce a completely new organizational species into the grid handoff: hyperscale tech firms (AWS, Microsoft, Google, Meta) whose speed, risk appetite, confidentiality norms, and engineering culture clash sharply with 100-year-old regulated utilities. When ERCOT orders a 500 MW data center to transfer to backup generators within 30 minutes under SB 6, that is a brand-new inter-organizational handoff with zero decades of shared culture—and high pragmatic stakes.',
    ercotVsPjm: {
      ercot: 'Texas SB 6 (2025) + PUCT rules (16 TAC §25.194) + ERCOT Batch Zero & NOGRR 282 create explicit statutory authority for large-load curtailment, co-location review, and transmission cost allocation.',
      pjm: 'Centered on FERC co-location proceedings, PJM capacity market price signals, transmission build-out across PA/VA/OH, and PJM Board directives pairing large loads with "bring your own generation" or curtailable service.'
    },
    keyTerms: ['Large Load', 'SB 6', 'Batch Zero', 'LLAP', 'Co-location', 'Ride-Through', 'Resource Adequacy', 'Interconnection Queue'],
    primarySources: [
      { label: 'ERCOT Large Load Integration & Queue Resources', url: 'https://www.ercot.com/services/rq/large-load-integration' },
      { label: 'NERC Large Loads Task Force (LLTF)', url: 'https://www.nerc.com/comm/RSTC/Pages/LLTF.aspx' },
      { label: 'PJM Resource Adequacy & Large Load Initiatives', url: 'https://www.pjm.com/' }
    ],
    reflectionPrompt: 'Under Texas SB 6 and PJM’s emerging curtailment rules, a hyperscaler’s data center operations center becomes a real-time counterparty to the grid operator. What signals must pass across that handoff—and what happens when both sides deploy AI agents to optimize their own side of the transfer?'
  },
  {
    id: 'ai-in-grid-ops',
    order: 10,
    phase: 'Frontiers & Practice',
    title: 'AI in Grid Operations & Governance Frameworks',
    subtitle: 'NERC AI/ML white paper, ERCOT AI Strategy, EPRI SAFERai.power, PJM HyperQ, CISA OT & DOE',
    estMinutes: 30,
    prerequisites: ['the-rulebook', 'current-pressures'],
    grantLinks: ['Core Grant Question', 'Obj 3: AI Design Variations', 'Wharton Accountable AI Lab'],
    summary: 'Maps the exact state of AI adoption and governance in North American grid operations today—distinguishing where AI is already deployed (planning/queues/forecasting) from where it is cautiously approaching real-time control rooms.',
    firstPrinciples: [
      {
        heading: 'Where AI Is Entering Today (The Operational Gradient)',
        bullets: [
          'Tier 1 — Planning, Queues & Documentation (Active Now): PJM partnered with Google’s Tapestry on HyperQ to review thousands of interconnection queue filings and site-control proofs; utilities use GenAI to summarize NERC standards, draft outage reports, and search manuals.',
          'Tier 2 — Forecasting & Decision Support (Expanding Rapidly): ML-enhanced load forecasting (weather + DER + data center swings), wind/solar ramp prediction, transformer anomaly detection, and outage restoration prediction—sitting adjacent to the EMS.',
          'Tier 3 — Real-Time Control Room Advisory & Handoff Mediation (Emerging Frontier): AI copilots recommending congestion re-dispatch, drafting operator shift handoff logs, or synthesizing multi-source emergency alerts. Fully closed-loop autonomous AI switching remains largely off-limits due to determinism and NERC CIP constraints.'
        ]
      },
      {
        heading: 'The Six Landmark Governance & Policy Pillars',
        bullets: [
          'NERC AI/ML White Paper & Reliability Assessments: Flags model drift, training-data gaps during rare tail-risk storms (like Uri/Elliott), explainability deficits, and human-automation over-reliance when ML enters real-time operational boundaries.',
          'ERCOT Enterprise Data & AI Organization / Strategic Plan: Formalized data governance, data product management, and enterprise AI guardrails so ERCOT can deploy analytics safely for forecasting, market monitoring, and large-load integration.',
          'EPRI Open Power AI Consortium (OPAI) & SAFERai.power: Cross-industry consortium (utilities + Microsoft/NVIDIA/RTOs). SAFERai.power translates NIST AI RMF and NERC reliability norms into an open operational risk assessment across five pillars: Safety, Accountability, Fairness, Explainability, and Reliability.',
          'PJM AI Tools & GridAdvance Summit: PJM’s public roadmap ("Applying AI to the RTO") combining Tapestry HyperQ queue acceleration with internal operational analytics and stakeholder governance discussions.',
          'CISA Guidance — Principles for the Secure Integration of AI in Operational Technology (OT): Four binding security principles: (1) Understand AI failure modes, (2) Weigh AI benefit against OT determinism/safety, (3) Establish continuous governance/drift monitoring, (4) Embed human-in-the-loop (HITL) and physical fail-safes.',
          'DOE AI for Energy & Grid Reports: Department of Energy roadmap funding grid-scale foundation models, interconnection automation, and national lab (PNNL, NREL, Argonne) validation testbeds.'
        ]
      }
    ],
    orgGovernanceLens: 'Notice the glaring gap across ALL six frameworks: NERC, EPRI SAFERai.power, and CISA focus overwhelmingly on intra-organizational model risk (accuracy, cybersecurity, single-operator HITL). Almost none of them theorize what happens when AI sits AT OR ACROSS an inter-organizational handoff—where Organization A generates an AI-synthesized forecast or alert and passes it to Organization B, who cannot audit A’s model, doesn’t know its training distribution, and faces asymmetric liability if they override it. That white space IS your 5-year grant.',
    ercotVsPjm: {
      ercot: 'Building centralized internal capacity via its Enterprise Data & AI organization, balancing rapid large-load/forecasting pressure against intense public/legislative scrutiny of any operational misstep.',
      pjm: 'Pioneering visible external tech partnerships (e.g., Google Tapestry HyperQ for interconnection queues) and hosting industry-wide AI forums (GridAdvance) while navigating multi-state stakeholder skepticism.'
    },
    keyTerms: ['OPAI', 'SAFERai.power', 'HyperQ', 'HITL', 'OT', 'Model Drift', 'Automation Bias', 'NIST AI RMF'],
    primarySources: [
      { label: 'EPRI Open Power AI Consortium & SAFERai.power', url: 'https://www.epri.com/open-power-ai' },
      { label: 'CISA: Principles for Secure Integration of AI in OT', url: 'https://www.cisa.gov/resources-tools/resources/principles-secure-integration-artificial-intelligence-operational-technology' },
      { label: 'DOE: AI for Energy & Grid Operations Reports', url: 'https://www.energy.gov/ai' }
    ],
    reflectionPrompt: 'CISA’s Principle 4 mandates "human-in-the-loop (HITL)" checkpoints in OT. Under what organizational conditions does HITL actually improve error-catching—and under what accountability signals does it collapse into a rubber-stamp "moral crumple zone"?'
  },
  {
    id: 'money-decisions',
    order: 11,
    phase: 'Frontiers & Practice',
    title: 'Money, Rate Cases & Executive Education Economics',
    subtitle: 'How utilities budget for training and reliability, recover costs in rate cases, and buy exec ed',
    estMinutes: 20,
    prerequisites: ['whos-who'],
    grantLinks: ['Exec Ed Strategy (McCombs & Wharton)', 'Grant Sustainability'],
    summary: 'Explains the financial plumbing of regulated utilities—CapEx vs. O&M rate recovery—and identifies exactly who holds budget authority to sponsor McCombs and Wharton executive education.',
    firstPrinciples: [
      {
        heading: 'The Regulated Utility Business Model: CapEx vs. O&M',
        body: 'Investor-owned transmission/distribution utilities (Oncor, CenterPoint, AEP Texas, PECO, PPL, Duquesne, FirstEnergy PA) do NOT earn a profit margin on operating expenses (O&M — salaries, training, software subscriptions, executive education). O&M is passed through dollar-for-dollar in periodic state PUC rate cases (subject to "prudence review" by intervenors and consumer advocates). Utilities earn their regulated Return on Equity (ROE, typically ~9–10.5%) almost exclusively on Capital Expenditures (CapEx — poles, wires, substations, owned EMS hardware) added to their "rate base."'
      },
      {
        heading: 'How Training, Compliance & Reliability Get Funded',
        bullets: [
          'Compliance & Mandatory Operator Training (PER-005): Protected O&M budget because failing a NERC audit carries direct financial penalties and reputational catastrophe. Usually controlled by the VP of System Operations / Chief Reliability Officer.',
          'Grid Modernization & AI Capitalization Tension: Cloud AI/SaaS is normally O&M (no ROE), which historically slowed utility software adoption—though FERC and several PUCs now allow capitalization of certain cloud/AI implementation costs or regulatory asset deferral.',
          'ISO/RTO Budgets (ERCOT & PJM): Nonprofits funded via a tiny per-MWh administrative fee charged to market participants, approved annually by the PUCT (ERCOT) or FERC/Board (PJM).'
        ]
      },
      {
        heading: 'Who Buys Executive Education at Texas McCombs & Wharton',
        bullets: [
          'C-Suite & SVP Sponsors: Chief Operating Officer (COO), Chief Reliability Officer / SVP Transmission Operations, Chief Information/AI Officer (CIO/CAIO), Chief Risk & Compliance Officer, and Chief Human Resources Officer (CHRO / Leadership Development).',
          'Why They Buy Now: Boards of Directors are pressing utility executives on two simultaneous anxieties—(1) AI governance & operational liability, and (2) extreme-weather / data-center reliability. Framing exec ed around "Accountable AI & Inter-Organizational Handoffs in High-Reliability Grid Operations" directly serves board-level risk mandates AND justifies prudent O&M spend.',
          'Institutional Conveners: EPRI, EEI (Edison Electric Institute), APPA (public power), NRECA (co-ops), and RTO stakeholder councils can co-sponsor or seed cohorts—creating a direct pipeline for Objective 3 scenario exercises.'
        ]
      }
    ],
    orgGovernanceLens: 'Understanding the CapEx/O&M divide explains an otherwise puzzling organizational behavior: utilities will gladly spend $500M on steel transmission towers yet hesitate over $2M for cross-organizational training or AI governance staff unless it is tied to mandatory reliability compliance (NERC) or post-crisis regulatory directives (PUCT/PA PUC). Designing your McCombs/Wharton exec-ed modules as measurable risk-mitigation & decision-readiness exercises speaks directly to how utility buyers justify spend in rate cases and boardrooms.',
    ercotVsPjm: {
      ercot: 'Texas utilities (Oncor, CenterPoint, AEP TX) recover transmission CapEx rapidly via interim Transmission Cost of Service (TCOS) filings with the PUCT; O&M faces intense post-Uri/post-Beryl prudence scrutiny, making demonstrable reliability-leadership ROI essential.',
      pjm: 'PA utilities recover transmission via FERC formula rates (Attachment H of PJM tariff) and distribution via PA PUC base rate cases. Multi-state parent companies (Exelon, PPL, FirstEnergy) often pool executive leadership budgets at the corporate holding-company level—high fit for Wharton.'
    },
    keyTerms: ['Rate Base', 'ROE', 'CapEx', 'O&M', 'Rate Case', 'TCOS', 'Formula Rate', 'Prudence Review'],
    primarySources: [
      { label: 'EEI — Rate Regulation & Transmission Investment Primers', url: 'https://www.eei.org/' },
      { label: 'NARUC — Utility Regulatory Accounting & Cloud/AI Cost Recovery', url: 'https://www.naruc.org/' }
    ],
    reflectionPrompt: 'If you pitch a 2-day executive seminar at McCombs (targeting ERCOT/TX utilities) and Wharton (targeting PJM/PA utilities), what single deliverable can participants take back to their Board Audit & Risk Committee to justify the O&M budget?'
  },
  {
    id: 'cognitive-flexibility-bridge',
    order: 12,
    phase: 'Frontiers & Practice',
    title: 'Theoretical Bridge: Handoffs, Signals & Cognitive Flexibility',
    subtitle: 'Operationalizing your 5-year research model inside ERCOT and PJM control-room scenarios',
    estMinutes: 25,
    prerequisites: ['boundary-handoffs', 'ai-in-grid-ops'],
    grantLinks: ['Full Theoretical Model', 'Obj 3: Scenario Design & Coding'],
    summary: 'Connects every piece of grid operations directly back to your core theoretical model—mapping signals, the five cognitive flexibility moves, boundary knowledge (transfer/translate/transform), and your Objective 3 experimental matrix.',
    firstPrinciples: [
      {
        heading: 'From Theoretical Model to Observable Grid Behavior',
        bullets: [
          '1. AI at the Handoff (Independent Variable): Varies across (a) AI present vs. absent, (b) centralized RTO/utility AI tool vs. individual ad-hoc GenAI use, (c) pre-combined recommendation vs. raw decomposed inputs, and (d) intra-organizational vs. inter-organizational handoff.',
          '2. Signals → Stated Understandings (Mediator 1): What participants articulate is expected of them at the boundary ("My job is to pass ERCOT’s number cleanly," vs. "My job is to stress-test whether this load-shed allocation hits a gas compressor," vs. "If I override the centralized AI tool and I’m wrong, compliance will crucify me").',
          '3. Cognitive Flexibility (Mediator 2 — 5 Coded Reasoning Moves): (i) Elaborating (unpacking underlying grid assumptions behind an AI number), (ii) Dimensionalizing (separating thermal, voltage, fuel-supply, and legal-liability dimensions), (iii) Integrating (synthesizing telemetry + verbal pipeline warnings + AI output), (iv) Juxtaposing (holding conflicting organizational signals in view without premature closure), and (v) Matching (calibrating escalation actions to the specific boundary type).',
          '4. Operational Outcomes (Dependent Variables): Catching a planted, plausible AI error (e.g., an AI model under-estimating cold-weather gas-generator derates or misclassifying a critical load circuit), escalating before the reliability threshold passes, and demonstrating calibrated reliance (neither blind automation bias nor knee-jerk algorithm aversion).'
        ]
      },
      {
        heading: 'Working Hypothesis: Transfer vs. Translate vs. Transform',
        body: 'Current grid AI excels at syntactic TRANSFER (moving clean SCADA readings, queue PDF checklists, or standardized COM-002 phrasing faster across boundaries). It is structurally brittle at semantic TRANSLATION (reconciling how an RTO shift supervisor, a gas-plant QSE, and a hyperscale data center engineer interpret "imminent curtailment risk") and pragmatic TRANSFORMATION (navigating conflicting financial, legal, and rate-recovery incentives during an emergency). Worse, pre-combined AI recommendations can create an illusion of syntactic consensus—suppressing the exact elaborating and juxtaposing moves needed to catch errors.'
      }
    ],
    orgGovernanceLens: 'This synthesis is your distinctive academic edge: most energy-engineering AI papers treat operators as isolated cognitive processors interacting with a model, while most AI-governance papers stay at abstract ethics principles. By situating AI inside real inter-organizational power-grid handoffs—comparing ERCOT vs. PJM governance regimes and testing real operators/executives via McCombs & Wharton exec ed—you bridge micro-level cognitive flexibility with macro-level institutional accountability.',
    ercotVsPjm: {
      ercot: 'Ideal testbed for single-jurisdiction vertical accountability, QSE-mediated generation handoffs, and brand-new SB 6 large-load curtailment handoffs.',
      pjm: 'Ideal testbed for multi-state polycentric accountability, RC-to-RC seams handoffs, and FERC-regulated TO Local Control Center handoffs.'
    },
    keyTerms: ['Transfer / Translate / Transform', 'Cognitive Flexibility', 'Stated Understandings', 'Planted Error Vignette', 'Calibrated Reliance'],
    primarySources: [
      { label: 'Carlile (2004) — Transferring, Translating, and Transforming Knowledge Across Boundaries', url: 'https://pubsonline.informs.org/doi/10.1287/orsc.1040.0094' },
      { label: 'Wharton Accountable AI Lab', url: 'https://ai-analytics.wharton.upenn.edu/' }
    ],
    reflectionPrompt: 'Which of the four Objective 3 experimental contrasts (AI present/absent, centralized/individual GenAI, pre-combined/raw info, intra-/inter-org) should you pilot FIRST in your inaugural executive-education session to generate the strongest pilot data for your 5-year grant proposal?'
  }
];
