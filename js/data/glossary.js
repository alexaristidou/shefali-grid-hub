// Running Glossary of Power Grid, Regulatory, Operational, and AI Governance Terms
// Shefali can search, filter, ask Claude to explain deeper, and add her own terms.

export const INITIAL_GLOSSARY = [
  // Grid Roles & Structure
  {
    term: 'ERCOT',
    fullName: 'Electric Reliability Council of Texas',
    category: 'ERCOT & Texas',
    definition: 'The independent system operator (ISO), Balancing Authority, and Reliability Coordinator serving ~90% of Texas electric load. Electrically islanded from the rest of the U.S. grid (connected only via small DC ties), placing its wholesale market outside FERC economic jurisdiction and directly under the Public Utility Commission of Texas (PUCT).'
  },
  {
    term: 'PJM',
    fullName: 'PJM Interconnection',
    category: 'PJM & Federal',
    definition: 'The Regional Transmission Organization (RTO), Balancing Authority, and Reliability Coordinator spanning Pennsylvania, 12 other states, and Washington, D.C. Operates inside the Eastern Interconnection under FERC jurisdiction for wholesale markets and transmission tariffs.'
  },
  {
    term: 'RC',
    fullName: 'Reliability Coordinator',
    category: 'Grid Roles',
    definition: 'The highest level of real-time operational authority for bulk power reliability over a wide-area view. Holds mandatory NERC authority (IRO standards) to issue binding Operating Instructions—including ordering firm load shed—to prevent cascading blackouts.'
  },
  {
    term: 'BA',
    fullName: 'Balancing Authority',
    category: 'Grid Roles',
    definition: 'The NERC functional entity responsible for integrating resource plans ahead of time and maintaining load-interchange-generation balance in real time to hold grid frequency at 60.00 Hz.'
  },
  {
    term: 'TOP',
    fullName: 'Transmission Operator',
    category: 'Grid Roles',
    definition: 'The entity operating physical transmission facilities (lines, breakers, transformers) in real time, executing switching and load shedding in response to RC/BA directives. Typically a utility control room (e.g., Oncor, CenterPoint, PECO, PPL).'
  },
  {
    term: 'TO',
    fullName: 'Transmission Owner',
    category: 'Grid Roles',
    definition: 'The entity that owns, finances, constructs, and maintains physical transmission assets. Often the same corporate utility as the TOP, though asset planning and real-time control sit in distinct organizational units.'
  },
  {
    term: 'BES / BPS',
    fullName: 'Bulk Electric System / Bulk Power System',
    category: 'Grid Roles',
    definition: 'The high-voltage transmission grid (generally ≥100 kV) and connected generation resources required for reliable regional electricity delivery—the exact operational scope regulated by NERC standards (distinct from local neighborhood distribution lines).'
  },
  {
    term: 'Interconnection',
    fullName: 'Synchronous Grid Interconnection',
    category: 'Grid Roles',
    definition: 'A vast alternating-current (AC) electrical grid operating in synchronized 60 Hz lockstep. North America has three major interconnections in the contiguous U.S.: Eastern (includes PJM), Western, and Texas (ERCOT).'
  },
  {
    term: 'DC Tie',
    fullName: 'Direct Current Tie',
    category: 'ERCOT & Texas',
    definition: 'An asynchronous high-voltage DC converter link connecting two separate AC grids without synchronizing their frequency. ERCOT has only ~1.2 GW of DC ties to neighboring grids—too small to rescue Texas during a multi-gigawatt shortage like Uri.'
  },
  {
    term: 'QSE',
    fullName: 'Qualified Scheduling Entity',
    category: 'ERCOT & Texas',
    definition: 'An ERCOT-specific intermediary organization that submits offers, receives 5-minute dispatch instructions from ERCOT, and relays operational directives to one or more generation plants or controllable loads. Creates a key extra organizational handoff in Texas.'
  },
  {
    term: 'LCC',
    fullName: 'Local Control Center',
    category: 'PJM & Federal',
    definition: 'The real-time transmission control room operated by a PJM member Transmission Owner (e.g., PECO, PPL, Duquesne, FirstEnergy PA) that interfaces directly with PJM’s Valley Forge/Milford control centers.'
  },
  {
    term: 'IOU',
    fullName: 'Investor-Owned Utility',
    category: 'Grid Roles',
    definition: 'A privately owned, for-profit electric utility regulated by state PUCs and/or FERC (e.g., Oncor, CenterPoint, AEP Texas in TX; PECO, PPL, Duquesne, FirstEnergy PA in PA).'
  },
  {
    term: 'TDU / TDSP',
    fullName: 'Transmission & Distribution Utility / Service Provider',
    category: 'ERCOT & Texas',
    definition: 'Texas regulatory term for wires-only utilities (Oncor, CenterPoint, AEP Texas, TNMP) in competitive ERCOT territories that own and operate transmission/distribution poles and wires but cannot own generation or sell retail energy.'
  },
  {
    term: 'Muni / Co-op',
    fullName: 'Municipal Utility / Electric Cooperative',
    category: 'Grid Roles',
    definition: 'Public-power and member-owned nonprofits (e.g., Austin Energy, CPS Energy, LCRA, Brazos Electric in TX; Allegheny Electric Co-op in PA) with distinct governance boards and financing structures compared to shareholder IOUs.'
  },

  // Regulators & Institutions
  {
    term: 'FERC',
    fullName: 'Federal Energy Regulatory Commission',
    category: 'PJM & Federal',
    definition: 'Independent federal agency regulating interstate electricity transmission, wholesale markets (like PJM), and approving mandatory NERC reliability standards nationwide. Co-leads major joint grid-failure inquiries (Uri, Elliott).'
  },
  {
    term: 'NERC',
    fullName: 'North American Electric Reliability Corporation',
    category: 'NERC & Standards',
    definition: 'The FERC-certified Electric Reliability Organization (ERO) created as a mandatory enforcer after the 2003 blackout. Develops and enforces binding Reliability Standards across North America via six Regional Entities.'
  },
  {
    term: 'Texas RE',
    fullName: 'Texas Reliability Entity',
    category: 'ERCOT & Texas',
    definition: 'The NERC Regional Entity responsible for monitoring, auditing, and enforcing mandatory NERC Reliability Standards—and ERCOT Protocols/Operating Guides compliance—across the ERCOT interconnection.'
  },
  {
    term: 'ReliabilityFirst (RF)',
    fullName: 'ReliabilityFirst Corporation',
    category: 'PJM & Federal',
    definition: 'The NERC Regional Entity covering Pennsylvania, PJM’s core footprint, and parts of the Mid-Atlantic/Midwest. Conducts compliance audits, enforcement, and resilience outreach for PJM and PA utilities.'
  },
  {
    term: 'PUCT',
    fullName: 'Public Utility Commission of Texas',
    category: 'ERCOT & Texas',
    definition: 'State regulator appointed by the Texas Governor with direct statutory authority over ERCOT’s governance, budget, and market rules, as well as Texas TDU rate cases and SB 6 large-load implementation.'
  },
  {
    term: 'PA PUC',
    fullName: 'Pennsylvania Public Utility Commission',
    category: 'PJM & Federal',
    definition: 'State regulator overseeing Pennsylvania electric distribution utilities (PECO, PPL, Duquesne, FirstEnergy PA), retail electric choice, distribution reliability, and state-level siting/rate recovery.'
  },
  {
    term: 'EPRI',
    fullName: 'Electric Power Research Institute',
    category: 'AI & Large Loads',
    definition: 'Independent nonprofit R&D organization funded by electric utilities worldwide. Convenes the Open Power AI Consortium (OPAI) and develops SAFERai.power to establish industry-wide AI risk guardrails.'
  },
  {
    term: 'TERC',
    fullName: 'Texas Energy Reliability Council',
    category: 'ERCOT & Texas',
    definition: 'Inter-agency coordination body created by Texas SB 3 after Winter Storm Uri to improve formal information-sharing between electric utilities/ERCOT (PUCT) and natural gas producers/pipelines (Railroad Commission of Texas).'
  },
  {
    term: 'RRC',
    fullName: 'Railroad Commission of Texas',
    category: 'ERCOT & Texas',
    definition: 'Despite its historic name, the elected state agency regulating Texas oil and natural gas production and intrastate pipelines—a crucial cross-sector counterparty during Winter Storm Uri.'
  },

  // Control Room Operations
  {
    term: 'SCADA',
    fullName: 'Supervisory Control and Data Acquisition',
    category: 'Control Room Ops',
    definition: 'The real-time telemetry and remote-switching network polling thousands of substation sensors (voltage, current, breaker status) every 2–4 seconds into utility and ISO control rooms.'
  },
  {
    term: 'EMS',
    fullName: 'Energy Management System',
    category: 'Control Room Ops',
    definition: 'The core software suite inside a transmission or ISO control room sitting atop SCADA—housing the State Estimator, Real-Time Contingency Analysis (RTCA), and Automatic Generation Control.'
  },
  {
    term: 'State Estimator',
    fullName: 'EMS State Estimator',
    category: 'Control Room Ops',
    definition: 'A mathematical engine running every 1–5 minutes that filters noisy or missing SCADA measurements into a physically consistent snapshot of power flows and voltages across the entire bulk grid.'
  },
  {
    term: 'RTCA',
    fullName: 'Real-Time Contingency Analysis',
    category: 'Control Room Ops',
    definition: 'Automated EMS simulation that continuously tests thousands of "what-if" single-element failures (N-1) against the current grid snapshot to warn operators of potential cascading overloads.'
  },
  {
    term: 'N-1 Criterion',
    fullName: 'Single-Contingency Reliability Standard',
    category: 'Control Room Ops',
    definition: 'Foundational reliability principle: the bulk transmission system must be operated at all times so it can survive the sudden, unexpected loss of any single major transmission line, transformer, or generator without cascading outages.'
  },
  {
    term: 'SCED',
    fullName: 'Security-Constrained Economic Dispatch',
    category: 'Control Room Ops',
    definition: 'Optimization software executed every 5 minutes by ERCOT and PJM to dispatch the lowest-cost mix of power plants that satisfies both total load and transmission thermal/voltage security constraints.'
  },
  {
    term: 'EEA (1 / 2 / 3)',
    fullName: 'Energy Emergency Alert Levels 1, 2, and 3',
    category: 'Control Room Ops',
    definition: 'Standardized NERC/ERCOT emergency escalation ladder triggered as operating reserves shrink: EEA 1 (all available generation online, conservation calls), EEA 2 (interruptible loads/demand response deployed), EEA 3 (firm load shed ordered to protect grid frequency).'
  },
  {
    term: 'Firm Load Shed',
    fullName: 'Controlled Rotating Outages / Manual Load Dump',
    category: 'Control Room Ops',
    definition: 'Emergency directive by an RC/ISO ordering Transmission Operators to deliberately disconnect customer feeders to restore 60 Hz balance and prevent an uncontrolled system-wide blackout.'
  },
  {
    term: 'UFLS',
    fullName: 'Under-Frequency Load Shedding',
    category: 'Control Room Ops',
    definition: 'Automatic last-ditch substation relays programmed to trip predetermined blocks of load instantaneously if grid frequency plunges dangerously (e.g., 59.3 Hz in ERCOT) before human operators can react.'
  },
  {
    term: 'Black Start',
    fullName: 'System Restoration from Total Blackout',
    category: 'Control Room Ops',
    definition: 'The slow, delicate process of restarting a completely collapsed grid using specialized self-starting generators to gradually re-energize transmission islands—taking days or weeks if a grid collapses.'
  },
  {
    term: 'Operating Instruction',
    fullName: 'Formal NERC Operating Instruction',
    category: 'Control Room Ops',
    definition: 'A binding real-time command issued by an RC, BA, or TOP to change or preserve the state of a bulk power element. Legally triggers COM-002 3-part repeat-back communication protocols.'
  },
  {
    term: '3-Part Communication',
    fullName: 'Structured Repeat-Back Protocol (COM-002)',
    category: 'Control Room Ops',
    definition: 'Mandatory closed-loop verbal check for Operating Instructions: (1) Issuer states instruction clearly, (2) Recipient repeats it back verbatim, (3) Issuer confirms correctness—designed to eliminate syntactic mishearings.'
  },
  {
    term: 'SOL / IROL',
    fullName: 'System / Interconnection Reliability Operating Limit',
    category: 'Control Room Ops',
    definition: 'SOL is a facility limit (thermal/voltage) that must not be violated; an IROL is a critical subset of SOLs whose violation for more than 30 minutes (Tv) risks instability, uncontrolled separation, or cascading blackouts.'
  },
  {
    term: 'RCIS',
    fullName: 'Reliability Coordinator Information System',
    category: 'Control Room Ops',
    definition: 'NERC’s secure cross-regional electronic messaging system used by Reliability Coordinators (like PJM and neighboring RCs) to post real-time emergency alerts, TLRs, and system status across seams.'
  },
  {
    term: 'JOA',
    fullName: 'Joint Operating Agreement',
    category: 'PJM & Federal',
    definition: 'Formal inter-organizational contract between neighboring RTOs/RCs (e.g., PJM–MISO) specifying how seams congestion, emergency transfers, and parallel power flows are coordinated.'
  },

  // NERC Standards & Rulebooks
  {
    term: 'COM-002',
    fullName: 'NERC Standard: Operating Personnel Communications Protocols',
    category: 'NERC & Standards',
    definition: 'Mandatory NERC standard requiring RCs, BAs, TOPs, and GOPs to maintain documented communications protocols and use 3-part communication for Operating Instructions during normal and emergency ops.'
  },
  {
    term: 'EOP-011 / EOP-012',
    fullName: 'NERC Standards: Emergency Operations & Cold Weather',
    category: 'NERC & Standards',
    definition: 'EOP-011 mandates emergency operating plans (updated in EOP-011-4 to require identifying/protecting critical natural gas loads during load shed); EOP-012 mandates generator freeze-protection plans post-Uri/Elliott.'
  },
  {
    term: 'PER-005',
    fullName: 'NERC Standard: Operations Personnel Training',
    category: 'NERC & Standards',
    definition: 'Requires RCs, BAs, and TOPs to run a Systematic Approach to Training (SAT), verify operator task competence, and conduct annual emergency operations simulation drills.'
  },
  {
    term: 'IRO & TOP Families',
    fullName: 'Interconnection Reliability Ops & Transmission Ops Standards',
    category: 'NERC & Standards',
    definition: 'The core operational rulebooks defining RC wide-area authority and coordination (IRO-001 through IRO-018) and Transmission Operator real-time monitoring, planning, and data exchange (TOP-001 through TOP-003).'
  },
  {
    term: 'CIP / ESP',
    fullName: 'Critical Infrastructure Protection / Electronic Security Perimeter',
    category: 'NERC & Standards',
    definition: 'NERC’s mandatory cyber and physical security standards (CIP-002 to CIP-014) walling off BES Cyber Systems inside tightly controlled Electronic Security Perimeters (ESPs)—a major barrier against putting cloud GenAI directly inside control rooms.'
  },
  {
    term: 'PJM M-13 & M-37',
    fullName: 'PJM Manuals 13 (Emergency Ops) & 37 (Reliability Coordination)',
    category: 'PJM & Federal',
    definition: 'M-13 codifies PJM’s step-by-step emergency procedures (alerts, voltage reductions, manual load dump); M-37 defines PJM’s real-time Reliability Coordinator tools, monitoring, and coordination duties with TOs and neighbors.'
  },
  {
    term: 'NOGRR / NPRR',
    fullName: 'Nodal Operating Guide / Nodal Protocol Revision Request',
    category: 'ERCOT & Texas',
    definition: 'Formal public amendment proposals that revise ERCOT’s operational rules (NOGRR) or market rules (NPRR)—vetted through ROS, TAC, ERCOT Board, and PUCT with full public comment trails.'
  },
  {
    term: 'TAC / MRC / OC',
    fullName: 'Stakeholder Governance Committees (ERCOT & PJM)',
    category: 'Governance & Rates',
    definition: 'ERCOT’s Technical Advisory Committee (TAC) and PJM’s Markets & Reliability Committee (MRC) and Operating Committee (OC) are the primary public stakeholder bodies where utilities, generators, and consumers debate operational rule changes.'
  },

  // AI & Large Loads
  {
    term: 'Texas SB 6',
    fullName: 'Texas Senate Bill 6 (Signed June 2025)',
    category: 'AI & Large Loads',
    definition: 'Landmark Texas law regulating ≥75 MW large loads (data centers/AI campuses): mandates financial security ($50k/MW), Batch Zero interconnection audits, co-location reviews, and ERCOT authority to order emergency curtailment/transfer to on-site backup generation.'
  },
  {
    term: 'Batch Zero',
    fullName: 'ERCOT Coordinated Large-Load Batch Study',
    category: 'AI & Large Loads',
    definition: 'ERCOT’s coordinated queue-cleanup study process (finalized late 2026 under SB 6 implementation) matching financeable data center projects against real transmission upgrade capacity via Load Commissioning Plans.'
  },
  {
    term: 'NOGRR 282 / Ride-Through',
    fullName: 'Large-Load Fault Ride-Through Standard',
    category: 'AI & Large Loads',
    definition: 'Technical requirement forcing large computational loads (data centers) to stay connected ("ride through") momentary grid voltage dips instead of simultaneously tripping onto backup batteries and destabilizing system frequency.'
  },
  {
    term: 'LLAP / LLTF',
    fullName: 'NERC Large Loads Action Plan & Task Force',
    category: 'AI & Large Loads',
    definition: 'NERC’s national initiative addressing gigawatt-scale AI computational load growth via Essential Action Alerts, reliability guidelines, and expanded registration rules.'
  },
  {
    term: 'OPAI & SAFERai.power',
    fullName: 'EPRI Open Power AI Consortium & Assessment Framework',
    category: 'AI & Large Loads',
    definition: 'EPRI-led industry consortium and open operational risk framework evaluating grid AI deployments across five pillars: Safety, Accountability, Fairness, Explainability, and Reliability.'
  },
  {
    term: 'HyperQ',
    fullName: 'PJM–Google Tapestry AI Queue Tool',
    category: 'AI & Large Loads',
    definition: 'AI software deployed by PJM in partnership with Google’s Tapestry to automate review of complex generator/load interconnection queue applications and site-control proofs.'
  },
  {
    term: 'OT / HITL',
    fullName: 'Operational Technology / Human-in-the-Loop',
    category: 'AI & Large Loads',
    definition: 'OT refers to hardware/software directly monitoring or controlling physical grid equipment (SCADA/EMS/relays). CISA’s AI-in-OT guidance mandates robust HITL checkpoints and fail-safes so AI drift cannot cause physical blackouts.'
  },
  {
    term: 'Standards of Conduct',
    fullName: 'FERC Order 717 Standards of Conduct',
    category: 'Governance & Rates',
    definition: 'Federal legal firewalls barring transmission control-room personnel from sharing non-public transmission information with affiliated marketing/commercial staff—shaping intra-utility organizational silos.'
  },

  // Money, Rates & Governance
  {
    term: 'Rate Base & ROE',
    fullName: 'Regulated Utility Capital Base & Return on Equity',
    category: 'Governance & Rates',
    definition: 'Utilities earn their regulator-approved profit (ROE, ~9–10.5%) on physical Capital Expenditures (CapEx) in their rate base, whereas Operating Expenses (O&M — like training and exec ed) are passed through without markup subject to prudence review.'
  },
  {
    term: 'TCOS & Formula Rates',
    fullName: 'Transmission Cost of Service / FERC Formula Rates',
    category: 'Governance & Rates',
    definition: 'Streamlined mechanisms allowing Texas TDUs (via PUCT TCOS filings) and PJM TOs (via FERC Attachment H formula rates) to recover approved transmission infrastructure investments quickly between full base rate cases.'
  },
  {
    term: 'Capacity Performance',
    fullName: 'PJM Capacity Performance Penalty Regime',
    category: 'PJM & Federal',
    definition: 'PJM market rule imposing steep financial penalties on power plants that fail to deliver electricity during declared Performance Assessment Intervals—leading to ~$1.8B in contested charges after Winter Storm Elliott.'
  }
];
