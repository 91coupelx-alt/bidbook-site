(() => {
  'use strict';

  /* ---------- STICKY NAV, SCROLL PROGRESS & ACCESSIBLE MOBILE DRAWER ---------- */
  const topbar = document.getElementById('topbar');
  const heroEl = document.getElementById('top');
  const heroTitleWrap = document.getElementById('heroTitleWrap');
  const heroDisplay = document.querySelector('.hero-display');
  const heroUi = document.querySelector('.hero-ui');
  const heroBgImg = document.querySelector('.hero-bg .hero-img');
  const heroFgImg = document.querySelector('.hero-fg .hero-img');
  const scrollProgress = document.getElementById('scrollProgress');
  const navToggle = document.getElementById('navToggle');
  const mobileDrawer = document.getElementById('mobileDrawer');
  const drawerBackdrop = document.getElementById('drawerBackdrop');
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));
  const spySections = ['top', 'modules', 'sandbox', 'pipeline', 'editions']
    .map(id => document.getElementById(id))
    .filter(Boolean);
  const reducedMotion = Boolean(
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );

  function updateScrollChrome(y) {
    if (topbar) topbar.classList.toggle('is-scrolled', y > 36);
    if (scrollProgress) {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const pct = Math.max(0, Math.min(1, y / maxScroll));
      scrollProgress.style.transform = `scaleX(${pct.toFixed(4)})`;
    }
    let activeId = 'top';
    const probe = y + window.innerHeight * 0.34;
    for (const sec of spySections) {
      if (sec.offsetTop <= probe) activeId = sec.id;
    }
    navLinks.forEach(a => a.classList.toggle('is-active', a.getAttribute('href') === `#${activeId}`));
  }

  function setDrawerOpen(open, restoreFocus) {
    if (!mobileDrawer || !navToggle) return;
    if (open) {
      mobileDrawer.removeAttribute('hidden');
      if (drawerBackdrop) drawerBackdrop.removeAttribute('hidden');
      navToggle.setAttribute('aria-expanded', 'true');
    } else {
      mobileDrawer.setAttribute('hidden', '');
      if (drawerBackdrop) drawerBackdrop.setAttribute('hidden', '');
      navToggle.setAttribute('aria-expanded', 'false');
      if (restoreFocus) navToggle.focus();
    }
  }

  if (navToggle && mobileDrawer) {
    navToggle.addEventListener('click', () => {
      const open = mobileDrawer.hasAttribute('hidden');
      setDrawerOpen(open, false);
    });
    mobileDrawer.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => setDrawerOpen(false, false));
    });
    if (drawerBackdrop) {
      drawerBackdrop.addEventListener('click', () => setDrawerOpen(false, false));
    }
    document.addEventListener('click', e => {
      if (mobileDrawer.hasAttribute('hidden')) return;
      if (topbar && !topbar.contains(e.target)) setDrawerOpen(false, false);
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && !mobileDrawer.hasAttribute('hidden')) {
        setDrawerOpen(false, true);
      }
    });
    window.addEventListener('resize', () => {
      if (window.innerWidth > 780 && !mobileDrawer.hasAttribute('hidden')) {
        setDrawerOpen(false, false);
      }
    }, { passive: true });
  }

  /* ---------- STAGGERED SCROLL REVEAL + 208 WEEKS COUNTER ---------- */
  const reveals = document.querySelectorAll('.reveal');
  let counterStarted = false;
  function runWeekCounter() {
    if (counterStarted) return;
    counterStarted = true;
    const firstVal = document.querySelector('.telemetry-cell .telemetry-val');
    if (!firstVal || reducedMotion) return;
    const start = performance.now();
    const dur = 1050;
    function step(now) {
      const p = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      firstVal.textContent = `${Math.round(eased * 208)} WEEKS`;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  if ('IntersectionObserver' in window && !reducedMotion) {
    document.documentElement.classList.add('js-reveal');
    document.querySelectorAll('.telemetry-grid, .editions-grid').forEach(grid => {
      Array.from(grid.children).forEach((child, idx) => {
        child.style.transitionDelay = `${idx * 90}ms`;
      });
    });
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add('is-visible');
          if (e.target.classList.contains('telemetry-cell')) runWeekCounter();
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -20px 0px' });
    reveals.forEach(el => {
      const r = el.getBoundingClientRect();
      if (r.top < window.innerHeight * 0.96) {
        el.classList.add('is-visible');
        if (el.classList.contains('telemetry-cell')) runWeekCounter();
      } else {
        io.observe(el);
      }
    });
  } else {
    reveals.forEach(el => el.classList.add('is-visible'));
  }

  /* ---------- PASS B INTERACTIVE MODULE EXPLORER + HERO SYNC ---------- */
  const MASTER_13_TABS = [
    { name: 'Info', role: 'Job Metadata & Escalation', detail: 'Captures project number, shift differentials, wrench-time factor, and 4-year escalation parameters.' },
    { name: 'Summary', role: 'Executive Bid Rollup', detail: 'Links straight-time/OT/DT labor, 7 scope adders, ST&C, contingency, and Goal-Seek OH&P margin.' },
    { name: 'HeadCount', role: '208-Week Staffing Grid', detail: 'Allocates 1st & 2nd shift Pipe Fitters, Welders, and non-manual staff across 4×52 weekly columns.' },
    { name: 'Tables', role: 'Burden & Rate Lookup', detail: 'Reads your imported .xlsx wage sheets cleanly while letting hand-edited estimator overrides win.' },
    { name: 'T&M Rate Sheet', role: '4-Year Compound Billing', detail: 'Generates client-ready straight, overtime, and double-time T&M schedules with equipment rates.' },
    { name: 'Cashflow', role: 'Spend & APR Carrying Cost', detail: 'Spreads craft payroll and non-labor materials/subs over job weeks to model peak cashflow & APR cost.' },
    { name: 'Materials', role: 'Pipe, Valves & Supports BOM', detail: 'Packs structural shapes, concrete anchors, pipe, flanges, and alloy weld consumables within row limits.' },
    { name: 'Equipment', role: 'Shop vs. Field Split', detail: 'Separates fab-shop welders/cranes from field rigging, test pumps, and induction preheat rigs.' },
    { name: 'Subcontractors', role: 'NDE, Scaffold & Coating', detail: 'Routes subcontracts for NDE RT/UT, coating/galv, pipe insulation, and core-drilling scopes.' },
    { name: 'Indirects&Misc', role: 'Per Diem, Mob & Rad PPE', detail: 'Carries per diem, mob/demob, freight loads, WPQ welder testing, and ALARA/decon indirect allowances.' },
    { name: 'Staffing Chart', role: 'Visual Craft Histogram', detail: 'Auto-drives Excel stacked craft headcount charts across the full 208-week project horizon.' },
    { name: 'WBS_Labels', role: 'WBS Code Dictionary', detail: 'Standardizes area, system, and support/piping WBS tags across workbook tabs and CSV exports.' },
    { name: 'Milestone Payments', role: 'Progress Billing Schedule', detail: 'Maps mobilization, fab release, hydro test packs, and closeout milestones against Cashflow.' }
  ];

  const MODULES = {
    supports: {
      index: '01 / 04',
      caption: 'Operator vs. deposition hours, 54+ AISC/WT shapes & concrete anchors behind a Weld Gate.',
      badge: 'CALCULATOR · FEEDS 13-TAB MASTER',
      testing: false,
      title: 'Steel Support Calculator',
      body: 'Prices pipe supports, structural frames, and field stanchions directly from member geometry and weld inches—separating operator hours (cut, clean, layout, fit-up) from weld deposition hours across 54+ AISC/WT shapes, Chrome-Moly alloys, concrete anchors, and wrench-time factors.',
      bullets: [
        '54+ AISC, WT & pipe stanchion shapes with 1G–6G & CJP/PJP groove weld geometry',
        'Operator vs. deposition hour split with Pipe Fitter crew sizing, wrench-time & shift diff',
        'Chrome-Moly/alloy multipliers (P11/P22/P91/Duplex/Inconel) plus concrete anchors, rebar scans, pull tests, core-drill & grout',
        'Weld Gate and Checks before filling preflight checks hold unconfirmed rows outside bid totals'
      ],
      img: 'assets/card-supports.jpg',
      thumbAlt: 'Structural steel pipe supports and beams',
      sheets: [
        {
          id: 'support-calc',
          name: 'Support Calc',
          feed: true,
          scriptBadge: 'engine.js · calcSupportRow()',
          kicker: 'OPERATOR VS. DEPOSITION SPLIT',
          subTitle: 'Pipe Fitter Support Takeoff & Shift Diff',
          subNote: 'Separates fit-up/operator craft time from arc weld deposition with wrench-time scaling.',
          type: 'table',
          kpis: [
            { label: 'Shape Catalog', val: '54+ AISC / WT' },
            { label: 'Wrench-Time Factor', val: '0.82 Applied' },
            { label: 'Shift Basis', val: '1st / +$3.50 2nd' }
          ],
          headers: ['Support Tag', 'Member & Weld', 'Operator / Dep.', 'Total Hrs'],
          rows: [
            ['SUP-104-A', 'W6×15 · All-around 1/4" 2G', '2.4 / 1.9 hrs', '4.3 hrs'],
            ['SUP-118-C', 'WT 5×11 · CJP Groove 5G', '1.8 / 2.2 hrs', '4.0 hrs'],
            ['SUP-205-B', '4" Sch 80 Stanchion · Base', '1.6 / 1.3 hrs', '2.9 hrs'],
            ['SUP-219-D', 'C8×11.5 Brace · Flanges', '1.1 / 0.8 hrs', '1.9 hrs']
          ]
        },
        {
          id: 'anchors-shapes',
          name: 'Anchors & Shapes',
          feed: true,
          scriptBadge: 'aisc.js · alloyMult() + anchorOps()',
          kicker: 'ALLOYS, GROOVE WELDS & CONCRETE PREP',
          subTitle: '54+ Shapes, Chrome-Moly & Field Anchors',
          subNote: 'Applies alloy factors and prices concrete expansion anchors, rebar scans, pull tests, core-drill & grout.',
          type: 'table',
          kpis: [
            { label: 'Groove Positions', val: '1G–6G · CJP/PJP' },
            { label: 'Alloy Multipliers', val: 'P11 / P22 / P91' },
            { label: 'Exotics', val: 'Duplex / Inconel' }
          ],
          headers: ['Scope / Spec', 'Engineering Basis', 'Factor / Qty', 'Result'],
          rows: [
            ['P91 Chrome-Moly', 'Alloy weld & preheat factor', '1.75× Dep.', 'ACTIVE'],
            ['Duplex / Inconel', 'Low-heat input & purge mult', '1.90× Dep.', 'ACTIVE'],
            ['Concrete Anchors', 'Rebar scan + 4× 3/4" Wedge', '1.8 Pipe Fitter hr', '2.4 hrs'],
            ['Pull Test & Core', 'Proof load + 3" core-drill/grout', 'Per baseplate', '3.1 hrs']
          ]
        },
        {
          id: 'weld-review',
          name: 'Weld Review',
          feed: false,
          scriptBadge: 'weldgate.js · gateUnconfirmed()',
          kicker: 'GATED ESTIMATOR REVIEW',
          subTitle: 'BOM Notes Separated From Held Welds',
          subNote: 'Unconfirmed drawing callouts never leak into live master totals until cleared.',
          type: 'table',
          kpis: [
            { label: 'Cleared Rows', val: '18 Supports' },
            { label: 'Held at Gate', val: '2 Unverified' },
            { label: 'Notes Excluded', val: '100% Isolated' }
          ],
          headers: ['Row / Tag', 'Gate Finding', 'Action', 'State'],
          rows: [
            ['SUP-104-A', 'AISC W6×15 leg size confirmed', 'Included in bid', 'PASS'],
            ['SUP-312-X', 'Missing fillet leg size on PDF', 'Held outside bid', 'HELD'],
            ['NOTE-07', 'Paint / galv note text only', 'Non-priced info', 'ISOLATED'],
            ['SUP-401-B', 'CJP groove verified 6G', 'Cleared to master', 'PASS']
          ]
        },
        {
          id: 'checks-before',
          name: 'Checks before filling',
          feed: false,
          scriptBadge: 'preflight.js · runChecksBeforeFilling()',
          kicker: 'PREFLIGHT VALIDATION GATE',
          subTitle: 'Checks Before Filling Master Workbook',
          subNote: 'Blocks workbook export whenever rate tabs, wrench-time, or Weld Gate items need attention.',
          type: 'preflight',
          checks: [
            { title: 'Master .xlsx Template & 13 Tabs Detected', meta: 'Info through Milestone Payments mapped', status: 'PASS', pass: true },
            { title: 'Rate Sheet Burden & Shift Differentials Loaded', meta: 'Zero hardcoded company rates; overrides flagged', status: 'PASS', pass: true },
            { title: 'Pipe Fitter Whole-Craft Shift Rounding', meta: 'Whole craft per shift across active job weeks', status: 'PASS', pass: true },
            { title: 'Weld Gate Unconfirmed Support Count', meta: '2 unverified rows held pending estimator sign-off', status: 'HOLD', pass: false }
          ]
        }
      ]
    },
    piping: {
      index: '02 / 04',
      caption: 'ASME B36.10 wall & ft² surface area, B16.5 flanges, B31.3 preheat/PWHT & all 7 scope adders.',
      badge: 'CALCULATOR · UNIT RATE ENGINE',
      testing: false,
      title: 'Piping Unit Rate Calc',
      body: 'Line-for-line industrial piping takeoff for Carbon, Stainless, and alloy runs. Computes Shop vs. Field equipment splits, ASME B36.10 OD/wall thickness, ft² surface area KPIs, ASME B16.5 flange bolt-ups, valve setting, hydro/pneumatic test packs, ASME B31.1/B31.3 preheat/PWHT, and all 7 Master-aligned scope adders.',
      bullets: [
        'Starts new piping jobs on Day Shift by default (toggle 2nd shift cleanly when schedule demands)',
        'Shop vs. Field equipment split, ft² pipe surface area KPIs & process-aware consumables',
        'ASME B16.5 flange bolt-up, valve setting, hydro/pneumatic test packs & B31.1/B31.3 preheat/PWHT',
        'All 7 Master-aligned scope adders: Coating/Galv, Pipe Insulation, Scaffolding, Demo/Tie-In & Freeze-Plugs, NDE/WPQ, Freight & ALARA'
      ],
      img: 'assets/card-piping.jpg',
      thumbAlt: 'Industrial process piping manifold and flanged elbows',
      sheets: [
        {
          id: 'unit-rate-calc',
          name: 'Unit Rate Calc',
          feed: true,
          scriptBadge: 'piping.js · pipeCalcLine()',
          kicker: 'SHOP / FIELD SPLIT & SURFACE AREA KPI',
          subTitle: 'ASME B36.10 Line Takeoff · Day Shift Default',
          subNote: 'New piping estimates default to Day Shift; 2nd shift toggles on demand per area.',
          type: 'table',
          kpis: [
            { label: 'Default Shift', val: 'Day Shift Only' },
            { label: 'Pipe Surface Area', val: '1,480 ft²' },
            { label: 'Equipment Split', val: 'Shop 38% / Field 62%' }
          ],
          headers: ['Line Spec', 'Location / Split', 'Qty & Area', 'Craft Hrs'],
          rows: [
            ['6" Sch 40 CS', 'Field Butt · Day Shift', '14 welds · 485 ft²', '54.2 hrs'],
            ['4" Sch 40S SS316L', 'Shop Fab + Argon Purge', '9 welds · 260 ft²', '41.8 hrs'],
            ['8" Sch 80 P22', 'Field Butt · TIG/SMAW', '6 welds · 510 ft²', '68.6 hrs'],
            ['2" Sch 80 CS', 'Shop Socket · 1.09× Leg', '18 welds · 225 ft²', '22.4 hrs']
          ]
        },
        {
          id: 'flanges-valves',
          name: 'Flanges & Valves',
          feed: true,
          scriptBadge: 'b16_5.js · flangeAndTestPacks()',
          kicker: 'BOLT-UP, VALVES & HYDRO / PNEUMATIC PACKS',
          subTitle: 'ASME B16.5 Flanges, Valves & Test Packs',
          subNote: 'Prices stud torque sequence, heavy valve rigging, blind installation, fill, hold & drain.',
          type: 'table',
          kpis: [
            { label: 'Flange Standard', val: 'ASME B16.5' },
            { label: 'Classes Covered', val: '#150 to #1500' },
            { label: 'Test Packs', val: 'Hydro / Pneumatic' }
          ],
          headers: ['Component / Pack', 'Basis / Class', 'Pipe Fitter / Rig', 'Hrs'],
          rows: [
            ['6" #300 WN Flange', '12-bolt cross-torque + gasket', 'Pipe Fitter crew', '2.1 hrs'],
            ['8" #600 Gate Valve', 'Chainfall set + flange bolt-up', 'Rig + Fit-up', '6.4 hrs'],
            ['4" Control Valve', 'Spool remove / reinstall QA', 'Instrument fit', '4.8 hrs'],
            ['Hydro Test Pack #04', 'Blinds, fill, 1.5× MAWP hold, dry', '280 LF loop', '18.5 hrs']
          ]
        },
        {
          id: 'preheat-pwht',
          name: 'Preheat & PWHT',
          feed: true,
          scriptBadge: 'b31.js · thermalAndConsumables()',
          kicker: 'ASME B31.1 / B31.3 THERMAL ENGINE',
          subTitle: 'Preheat, PWHT & Process-Aware Consumables',
          subNote: 'Triggers mandatory preheat/PWHT gates by wall & P-number while sizing rods, wire & purge.',
          type: 'table',
          kpis: [
            { label: 'Code Basis', val: 'ASME B31.1 / B31.3' },
            { label: 'Consumables', val: 'Process-Aware' },
            { label: 'Purge Gas', val: 'Argon CFH Calc' }
          ],
          headers: ['Material / Wall', 'Preheat Gate', 'PWHT Gate', 'Consumables'],
          rows: [
            ['CS (<0.75" wall)', 'Ambient (>50°F)', 'Exempt (<0.75")', 'ER70S-2 + 7018'],
            ['CS (>=0.75" wall)', '175°F Min Strip', 'Required @ 1150°F', 'FCAW / 7018-H4R'],
            ['P11 / P22 Alloy', '300°F Min', 'Required @ 1275°F', 'ER80S-B2 + E8018'],
            ['P91 High-Alloy', '400°F + Hold', 'Mandatory 1380°F', 'ER90S-B9 + Ar']
          ]
        },
        {
          id: 'scope-adders',
          name: '7 Scope Adders',
          feed: false,
          scriptBadge: 'adders.js · mapToMasterIndirects()',
          kicker: 'ALL 7 MASTER-ALIGNED SCOPE ADDERS',
          subTitle: 'Structured Adders Mapped to Master Tabs',
          subNote: 'Every adder feeds directly into Materials, Equipment, Subcontractors, or Indirects&Misc.',
          type: 'adders',
          adders: [
            { title: '01 · Coating / Galv', detail: 'Driven by ft² pipe & structural surface area KPI' },
            { title: '02 · Pipe Insulation', detail: 'Lineal ft, NPS jacket & valve box count' },
            { title: '03 · Scaffolding', detail: 'Elevated rack access, erection & dismantle hrs' },
            { title: '04 · Demo / Tie-In & Freeze-Plugs', detail: 'Hot-tie isolation, cut-out & freeze-plug hold' },
            { title: '05 · NDE Minimums & Welder Qual (WPQ)', detail: 'RT/UT/PT/MT percentages + WPQ coupon test' },
            { title: '06 · Freight Loads', detail: 'Flatbed & rigging haul count to Materials/Indirects' },
            { title: '07 · ALARA / Rad PPE & Decon', detail: 'Radiological dress-out productivity & decon time' }
          ]
        }
      ]
    },
    drawings: {
      index: '03 / 04',
      caption: 'Single-pass API or zero-key Claude chat workflow—honestly in testing against hand takeoffs.',
      badge: 'STRUCTURED AI · IN TESTING',
      testing: true,
      title: 'AI Drawing Reader',
      body: 'Reads support sketches and piping isometric PDFs into structured BOM and weld takeoff rows. Still in testing: accuracy is actively scored against real hand takeoffs, missing dimensions are flagged instead of guessed, and teams without an API key can run drawings in their own Claude chat.',
      bullets: [
        'Single structured-output API call with drawing coordinate citations for auditable extraction',
        'No API key? Read a drawing with your own Claude chat using the built-in schema prompt',
        'Never guesses blank dimensions—missing weld legs or lengths enter Weld Review flagged',
        'Honestly in testing: every reader run is benchmarked against verified hand takeoffs before pricing'
      ],
      img: 'assets/card-drawings.jpg',
      thumbAlt: 'Engineering isometric drawings and calipers on drafting table',
      sheets: [
        {
          id: 'api-call',
          name: 'Structured API Call',
          feed: true,
          scriptBadge: 'pdf_takeoff.py · extractSinglePass()',
          kicker: 'SINGLE STRUCTURED-OUTPUT CALL',
          subTitle: 'Cited Extraction With Zero Guessing',
          subNote: 'Transcribes only proved drawing geometry; blank fields emit explicit FLAGGED holds.',
          type: 'table',
          kpis: [
            { label: 'Call Pattern', val: 'Single JSON Pass' },
            { label: 'Hallucination Guard', val: 'Flag Blanks Only' },
            { label: 'Status', val: 'In Testing' }
          ],
          headers: ['Drawing Line', 'Extracted Field', 'Citation', 'Gate'],
          rows: [
            ['SHT-01 · SUP-104', 'W6×15 × 4.5 ft, 1/4" fillet', 'Detail A / BOM #2', 'REVIEW'],
            ['SHT-01 · SUP-109', 'Weld leg size missing', 'Detail B blank', 'FLAGGED'],
            ['ISO-204 · 6" CS', '4× Butt welds, 2× #300 WN', 'Spool BOM #1–4', 'REVIEW'],
            ['SHT-02 · NOTE-4', 'Field verify beam elevation', 'General Note 4', 'ISOLATED']
          ]
        },
        {
          id: 'claude-chat',
          name: 'Claude Chat No-Key Flow',
          feed: false,
          scriptBadge: 'no_key_prompt.js · importClaudeJson()',
          kicker: 'ZERO-KEY WORKFLOW',
          subTitle: 'No API Key? Read a Drawing With Your Own Claude Chat',
          subNote: 'Copy BidBook schema prompt, attach the PDF in your own Claude chat, and paste structured JSON back.',
          type: 'claude',
          steps: [
            { num: '01', title: 'Copy BidBook Structured Prompt', desc: 'Includes exact JSON keys for AISC shapes, pipe NPS, welds & flag rules.', tag: '1-CLICK COPY' },
            { num: '02', title: 'Upload Drawing in Your Own Claude Chat', desc: 'Works with any Claude Pro/Team chat—no Anthropic API key required.', tag: 'ZERO KEY' },
            { num: '03', title: 'Paste JSON Result Into BidBook', desc: 'Schema validator checks types and flags any blank or uncertain dimensions.', tag: 'AUTO-PARSE' },
            { num: '04', title: 'Estimator Sign-Off in Weld Review', desc: 'Human estimator verifies every row against the PDF before bid pricing.', tag: 'MANDATORY' }
          ]
        },
        {
          id: 'scoreboard',
          name: 'Scoreboard Gate',
          feed: false,
          scriptBadge: 'scoreboard.py · gradeVsHandTakeoff()',
          kicker: 'BENCHMARKED AGAINST HAND TAKEOFFS',
          subTitle: 'Honest Reader Testing & Accuracy Scoreboard',
          subNote: 'Every reader prompt or model tweak is scored against real hand takeoffs before rollout.',
          type: 'table',
          kpis: [
            { label: 'Test Cohort', val: 'Hand Takeoffs' },
            { label: 'Blank Policy', val: 'Flagged, Not Guessed' },
            { label: 'Release Gate', val: 'In Testing' }
          ],
          headers: ['Benchmark Check', 'Hand Baseline', 'Reader Policy', 'Status'],
          rows: [
            ['Member Tag & Size', '100% hand match req.', 'Exact string cite', 'IN TESTING'],
            ['Missing Weld Leg', 'Hold for RFI / review', 'Emits FLAGGED', 'VERIFIED'],
            ['BOM Notes Separation', 'Zero accidental hrs', 'Isolated from math', 'VERIFIED'],
            ['Estimator Override', 'Manual edit wins', 'Audit log tracked', 'ACTIVE']
          ]
        }
      ]
    },
    master: {
      index: '04 / 04',
      caption: 'All 13 Master tabs, Goal-Seek GM%/Price solver, APR cashflow & csvexport.js parity.',
      badge: 'MASTER PARITY · 13-TAB .XLSX',
      testing: false,
      title: 'Master Workbook Parity',
      body: 'Mirrors all 13 exact tabs of the industrial estimating master workbook: 208-week HeadCount, T&M Rate Sheet, What-If Sensitivity, Goal-Seek GM%/Price solver, non-labor Cashflow spend & APR carrying cost, and formula-live Excel filling alongside clean CSV exports across Job, Supports, and Piping.',
      bullets: [
        'All 13 Master tabs filled cleanly with live Excel formulas preserved—never alters your original template',
        'What-If Sensitivity matrix & Goal-Seek GM% / Target Price solver built straight into Summary',
        'Cashflow spreads labor + non-labor spend (Materials, Subs, Indirects) with APR carrying cost',
        'csvexport.js exports clean RFC-4180 CSVs across Job, Supports, and Piping views'
      ],
      img: 'assets/card-master.jpg',
      thumbAlt: 'Monumental steel industrial structure at twilight',
      sheets: [
        {
          id: 'all-13-tabs',
          name: 'All 13 Tabs',
          feed: true,
          scriptBadge: 'masterfill.js · preserveAll13Tabs()',
          kicker: 'EXACT 13-TAB WORKBOOK TOPOLOGY',
          subTitle: 'Click Any Master Tab to Inspect Parity',
          subNote: 'Every tab name matches the master workbook verbatim with Excel formulas intact.',
          type: 'tabs13'
        },
        {
          id: 'csv-export',
          name: 'CSV Export',
          feed: true,
          scriptBadge: 'csvexport.js · Job / Supports / Piping',
          kicker: 'RFC-4180 AUDIT EXPORTS',
          subTitle: 'Clean CSV Parity Across All 3 Scopes',
          subNote: 'Download flat, auditable CSVs for BI dashboards, client submittals, or peer checks.',
          type: 'csv',
          exports: [
            { scope: 'Job Summary CSV', cols: '24 cols · WBS, ST/OT/DT, Burden, Adders, OH&P, Bid Total', tag: 'csvexport.js' },
            { scope: 'Supports Takeoff CSV', cols: '18 cols · Tag, AISC/WT Shape, Alloy, Weld In, Op/Dep Hrs', tag: 'csvexport.js' },
            { scope: 'Piping Lines CSV', cols: '21 cols · NPS, B36.10 Wall, ft², B16.5, Preheat/PWHT, Purge CFH', tag: 'csvexport.js' }
          ]
        },
        {
          id: 'goal-seek',
          name: 'Goal-Seek & Cashflow',
          feed: true,
          scriptBadge: 'goalseek.js + cashflow.js',
          kicker: 'SENSITIVITY, GOAL-SEEK & APR CARRYING COST',
          subTitle: 'What-If Margins & Non-Labor Cashflow',
          subNote: 'Solve directly for Target Gross Margin % or Target Sell Price and model working capital APR.',
          type: 'table',
          kpis: [
            { label: 'Goal-Seek Solver', val: 'GM% ↔ Target Price' },
            { label: 'What-If Matrix', val: '±10% Prod / Wage' },
            { label: 'Cashflow APR', val: 'Non-Labor + Payroll' }
          ],
          headers: ['Executive Control', 'Input / Assumption', 'Computed Output', 'State'],
          rows: [
            ['Goal-Seek GM%', 'Target 18.0% Gross Margin', 'Solves OH&P @ 14.2%', 'SOLVED'],
            ['What-If Sensitivity', 'Craft PI -10% / Wage +5%', 'Delta +$48,400 impact', 'LIVE'],
            ['Non-Labor Cashflow', 'Materials + Subs + Indirects', 'Peak deficit Wk 14', 'SPREAD'],
            ['APR Carrying Cost', '8.5% annual financing basis', '+$6,180 carrying cost', 'PRICED']
          ]
        }
      ]
    }
  };

  const MODULE_ORDER = ['supports', 'piping', 'drawings', 'master'];
  let activeModuleKey = 'supports';
  let activeModuleIdx = 0;
  let activeSubSheetIdx = 0;
  let activeExcelTabIdx = 1; // Summary highlighted by default in All 13 Tabs view

  const heroCards = Array.from(document.querySelectorAll('.hero-card'));
  const modTabs = Array.from(document.querySelectorAll('.mod-tab'));
  const captionEl = document.getElementById('heroCardCaption');
  const moduleCopy = document.getElementById('moduleCopy');
  const moduleVisual = document.getElementById('moduleVisual');

  function renderModuleVisualOnly(m, sheetIdx) {
    if (!moduleVisual || !m) return;
    const sheet = m.sheets[sheetIdx] || m.sheets[0];
    const sheetPos = `VIEW ${sheetIdx + 1} OF ${m.sheets.length}`;

    let bodyHtml = '';
    if (sheet.type === 'table') {
      const kpiHtml = sheet.kpis ? `
        <div class="vis-kpi-strip">
          ${sheet.kpis.map(k => `<div class="vis-mini-kpi"><span>${k.label}</span><strong>${k.val}</strong></div>`).join('')}
        </div>
      ` : '';
      bodyHtml = `
        ${kpiHtml}
        <div class="vis-table-scroll">
          <table class="vis-table">
            <thead>
              <tr>
                <th>${sheet.headers[0]}</th>
                <th>${sheet.headers[1]}</th>
                <th>${sheet.headers[2]}</th>
                <th style="text-align:right">${sheet.headers[3]}</th>
              </tr>
            </thead>
            <tbody>
              ${sheet.rows.map(r => {
                const v = r[3];
                const cls = /PASS|ACTIVE|PARITY|EXACT|LIVE|READY|SOLVED|VERIFIED|PRICED|SPREAD/.test(v)
                  ? 'ok'
                  : /HELD|FLAGGED|TESTING|ISOLATED|REVIEW/.test(v)
                    ? 'warn'
                    : 'num';
                return `
                  <tr>
                    <td>${r[0]}</td>
                    <td>${r[1]}</td>
                    <td>${r[2]}</td>
                    <td class="${cls}">${v}</td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      `;
    } else if (sheet.type === 'preflight') {
      bodyHtml = `
        <div class="preflight-list">
          ${sheet.checks.map(c => `
            <div class="preflight-row">
              <div>
                <strong>${c.title}</strong>
                <span>${c.meta}</span>
              </div>
              <span class="status-pill ${c.pass ? 'is-pass' : 'is-hold'}">${c.status}</span>
            </div>
          `).join('')}
        </div>
        <div class="vis-banner-note">Preflight runs automatically before masterfill.js writes a single Excel cell.</div>
      `;
    } else if (sheet.type === 'adders') {
      bodyHtml = `
        <div class="adders-grid">
          ${sheet.adders.map(a => `
            <div class="adder-card">
              <strong>${a.title}</strong>
              <span>${a.detail}</span>
            </div>
          `).join('')}
        </div>
      `;
    } else if (sheet.type === 'claude') {
      bodyHtml = `
        <div class="claude-flow">
          ${sheet.steps.map(s => `
            <div class="claude-step">
              <div class="claude-step-num">${s.num}</div>
              <div>
                <strong>${s.title}</strong>
                <span>${s.desc}</span>
              </div>
              <span class="status-pill is-pass">${s.tag}</span>
            </div>
          `).join('')}
        </div>
      `;
    } else if (sheet.type === 'tabs13') {
      const activeTab = MASTER_13_TABS[activeExcelTabIdx] || MASTER_13_TABS[1];
      bodyHtml = `
        <div class="excel-tab-strip" role="group" aria-label="13 Master Workbook Tabs">
          ${MASTER_13_TABS.map((t, idx) => `
            <button type="button" class="excel-tab${idx === activeExcelTabIdx ? ' is-active' : ''}" data-xtab="${idx}" aria-pressed="${idx === activeExcelTabIdx}">${t.name}</button>
          `).join('')}
        </div>
        <div class="excel-readout" id="excelTabReadout">
          <div class="excel-readout-head">
            <span>TAB ${String(activeExcelTabIdx + 1).padStart(2, '0')} / 13 · ${activeTab.name}</span>
            <span>FORMULA-LIVE · masterfill.js</span>
          </div>
          <div><strong>${activeTab.role}</strong></div>
          <div class="excel-readout-desc">${activeTab.detail}</div>
        </div>
        <div class="vis-banner-note">Click any of the 13 Master tabs above. Originals stay untouched; BidBook outputs a clean copy.</div>
      `;
    } else if (sheet.type === 'csv') {
      bodyHtml = `
        <div class="csv-cards">
          ${sheet.exports.map(ex => `
            <div class="csv-card">
              <div>
                <strong>${ex.scope}</strong>
                <span>${ex.cols}</span>
              </div>
              <span class="status-pill is-pass">${ex.tag}</span>
            </div>
          `).join('')}
        </div>
        <div class="vis-banner-note">Try live RFC-4180 CSV export right now in the 3-tab Sandbox below.</div>
      `;
    }

    moduleVisual.classList.remove('module-swap');
    void moduleVisual.offsetWidth;
    moduleVisual.classList.add('module-swap');
    moduleVisual.innerHTML = `
      <div class="vis-window">
        <div class="vis-win-bar">
          <div class="vis-win-dots" aria-hidden="true"><span></span><span></span><span></span></div>
          <span class="vis-script-badge">${sheet.scriptBadge}</span>
          <span class="vis-view-chip">${sheetPos}</span>
        </div>
        <div class="vis-win-header">
          <div class="vis-thumb-badge">
            <img src="${m.img}" alt="${m.thumbAlt}">
          </div>
          <div class="vis-subhead">
            <span class="vis-subhead-kicker">${sheet.kicker}</span>
            <strong class="vis-subhead-title">${sheet.subTitle}</strong>
            <span class="vis-subhead-note">${sheet.subNote}</span>
          </div>
        </div>
        <div class="vis-win-body">
          ${bodyHtml}
        </div>
      </div>
    `;

    if (sheet.type === 'tabs13') {
      moduleVisual.querySelectorAll('.excel-tab').forEach(btn => {
        btn.addEventListener('click', () => {
          activeExcelTabIdx = Number(btn.dataset.xtab);
          renderModuleVisualOnly(m, sheetIdx);
        });
      });
    }
  }

  function renderModule(key, subIdx) {
    const m = MODULES[key];
    if (!m) return;
    activeModuleKey = key;
    activeModuleIdx = MODULE_ORDER.indexOf(key);
    activeSubSheetIdx = typeof subIdx === 'number' ? subIdx : 0;

    heroCards.forEach(c => {
      const on = c.dataset.module === key;
      c.classList.toggle('is-active', on);
      c.setAttribute('aria-pressed', String(on));
    });

    modTabs.forEach(t => {
      const on = t.dataset.panel === key;
      t.classList.toggle('is-active', on);
      t.setAttribute('aria-selected', String(on));
    });

    if (captionEl) {
      captionEl.innerHTML = `<span class="caption-tag">${m.index}</span><span class="caption-text">${m.caption}</span>`;
    }

    if (moduleCopy) {
      moduleCopy.classList.remove('module-swap');
      void moduleCopy.offsetWidth;
      moduleCopy.classList.add('module-swap');
      const launchLabels = {
        supports: 'Open Steel Support Calculator in BidBook →',
        piping: 'Open Piping Calculator in BidBook →',
        drawings: 'Open Drawing Reader in BidBook →',
        master: 'Open Master Workbook in BidBook →'
      };
      moduleCopy.innerHTML = `
        <div>
          <span class="mod-badge${m.testing ? ' is-testing' : ''}">${m.badge}</span>
          <h3>${m.title}</h3>
          <p>${m.body}</p>
          <ul class="mod-bullets">
            ${m.bullets.map(b => `<li>${b}</li>`).join('')}
          </ul>
        </div>
        <div class="sheet-strip-wrap">
          <span class="sheet-strip-hint">Inspect Live App Views (Click or Arrow Keys)</span>
          <div class="sheet-strip" role="tablist" aria-label="${m.title} views">
            ${m.sheets.map((s, idx) => `
              <button type="button" class="sheet-pill${s.feed ? ' is-feed' : ''}${idx === activeSubSheetIdx ? ' is-active' : ''}" data-sidx="${idx}" role="tab" aria-selected="${idx === activeSubSheetIdx}">${s.name}</button>
            `).join('')}
          </div>
          <div class="mod-launch-row">
            <a href="app/?sheet=${encodeURIComponent(key)}" class="btn-primary btn-sm">${launchLabels[key] || 'Open in BidBook →'}</a>
          </div>
        </div>
      `;

      const pills = Array.from(moduleCopy.querySelectorAll('.sheet-pill'));
      const activateSubSheet = (idx, focusBtn) => {
        activeSubSheetIdx = idx;
        pills.forEach((p, i) => {
          const on = i === idx;
          p.classList.toggle('is-active', on);
          p.setAttribute('aria-selected', String(on));
        });
        if (focusBtn && pills[idx]) pills[idx].focus();
        renderModuleVisualOnly(m, idx);
      };

      pills.forEach((pill, idx) => {
        pill.addEventListener('click', () => activateSubSheet(idx, false));
        pill.addEventListener('keydown', e => {
          let next = null;
          if (e.key === 'ArrowRight') next = (idx + 1) % pills.length;
          else if (e.key === 'ArrowLeft') next = (idx - 1 + pills.length) % pills.length;
          else if (e.key === 'Home') next = 0;
          else if (e.key === 'End') next = pills.length - 1;
          if (next !== null) {
            e.preventDefault();
            activateSubSheet(next, true);
          }
        });
      });
    }

    renderModuleVisualOnly(m, activeSubSheetIdx);
  }

  heroCards.forEach(card => {
    card.addEventListener('click', () => {
      renderModule(card.dataset.module, 0);
      const modulesSec = document.getElementById('modules');
      if (modulesSec) {
        modulesSec.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
      }
    });
  });

  modTabs.forEach((tab, idx) => {
    tab.addEventListener('click', () => renderModule(tab.dataset.panel, 0));
    tab.addEventListener('keydown', e => {
      let next = null;
      if (e.key === 'ArrowRight') next = (idx + 1) % modTabs.length;
      else if (e.key === 'ArrowLeft') next = (idx - 1 + modTabs.length) % modTabs.length;
      else if (e.key === 'Home') next = 0;
      else if (e.key === 'End') next = modTabs.length - 1;
      if (next !== null) {
        e.preventDefault();
        renderModule(modTabs[next].dataset.panel, 0);
        modTabs[next].focus();
      }
    });
  });

  document.getElementById('cardPrev')?.addEventListener('click', () => {
    const nextIdx = (activeModuleIdx - 1 + MODULE_ORDER.length) % MODULE_ORDER.length;
    renderModule(MODULE_ORDER[nextIdx], 0);
  });

  document.getElementById('cardNext')?.addEventListener('click', () => {
    const nextIdx = (activeModuleIdx + 1) % MODULE_ORDER.length;
    renderModule(MODULE_ORDER[nextIdx], 0);
  });

  renderModule('supports', 0);

  /* ---------- 3-TAB INTERACTIVE LIVE MATH SANDBOX ---------- */
  const sbModes = Array.from(document.querySelectorAll('.sb-mode'));
  const sbPanels = {
    schedule: document.getElementById('sbSchedule'),
    weld: document.getElementById('sbWeld'),
    piping: document.getElementById('sbPiping')
  };
  let activeSandboxTab = 'schedule';

  function switchSandboxTab(mode, focusTab) {
    activeSandboxTab = mode;
    sbModes.forEach(b => {
      const on = b.dataset.sb === mode;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-selected', String(on));
      if (on && focusTab) b.focus();
    });
    Object.keys(sbPanels).forEach(k => {
      const panel = sbPanels[k];
      if (!panel) return;
      const on = k === mode;
      panel.classList.toggle('is-active', on);
      if (on) panel.removeAttribute('hidden');
      else panel.setAttribute('hidden', '');
    });
  }

  sbModes.forEach((btn, idx) => {
    btn.addEventListener('click', () => switchSandboxTab(btn.dataset.sb, false));
    btn.addEventListener('keydown', e => {
      let next = null;
      if (e.key === 'ArrowRight') next = (idx + 1) % sbModes.length;
      else if (e.key === 'ArrowLeft') next = (idx - 1 + sbModes.length) % sbModes.length;
      else if (e.key === 'Home') next = 0;
      else if (e.key === 'End') next = sbModes.length - 1;
      if (next !== null) {
        e.preventDefault();
        switchSandboxTab(sbModes[next].dataset.sb, true);
      }
    });
  });

  /* ---------- SANDBOX 1: SCHEDULE SPLIT & 12-WEEK FATIGUE CURVE ---------- */
  const MASTER_SCHED = {
    A: { days: 5, h: [40, 0, 0], label: 'A · 5×8s' },
    B: { days: 5, h: [40, 10, 0], label: 'B · 5×10s' },
    C: { days: 6, h: [40, 20, 0], label: 'C · 6×10s' },
    D: { days: 6, h: [40, 32, 0], label: 'D · 6×12s' },
    E: { days: 7, h: [40, 32, 12], label: 'E · 7×12s' }
  };

  // Illustrative 12-week cumulative fatigue model for sandbox visualization
  const OT_PI_TABLE = {
    40: [1.00, 1.00, 1.00, 1.00, 1.00, 1.00, 1.00, 1.00, 1.00, 1.00, 1.00, 1.00],
    50: [0.97, 0.95, 0.93, 0.91, 0.89, 0.87, 0.85, 0.83, 0.81, 0.80, 0.79, 0.78],
    60: [0.94, 0.90, 0.86, 0.83, 0.80, 0.77, 0.75, 0.73, 0.71, 0.70, 0.69, 0.68],
    72: [0.90, 0.85, 0.80, 0.76, 0.72, 0.68, 0.65, 0.62, 0.60, 0.58, 0.56, 0.55],
    84: [0.85, 0.79, 0.74, 0.69, 0.65, 0.61, 0.58, 0.55, 0.52, 0.50, 0.47, 0.44]
  };

  function otProdLoss(wkHrs, weeks) {
    if (wkHrs <= 40 || weeks <= 0) {
      return { pi: 1, outputLossPct: 0, laborAddPct: 0, suggestedPct: 0 };
    }
    const wkAt = (arr, wk) => {
      const c = Math.max(1, Math.min(arr.length, wk));
      const lo = Math.floor(c) - 1;
      const hi = Math.ceil(c) - 1;
      return lo === hi ? arr[lo] : arr[lo] + (arr[hi] - arr[lo]) * (c - 1 - lo);
    };
    const br = [40, 50, 60, 72, 84];
    let pi;
    if (wkHrs >= 84) {
      pi = wkAt(OT_PI_TABLE[84], weeks);
    } else {
      const i = br.findIndex(x => wkHrs <= x);
      const h0 = br[i - 1], h1 = br[i];
      const p0 = wkAt(OT_PI_TABLE[h0], weeks);
      const p1 = wkAt(OT_PI_TABLE[h1], weeks);
      pi = p0 + (p1 - p0) * ((wkHrs - h0) / (h1 - h0));
    }
    return {
      pi: Math.round(pi * 1000) / 1000,
      outputLossPct: Math.round((1 - pi) * 1000) / 10,
      laborAddPct: Math.round((1 / pi - 1) * 1000) / 10,
      suggestedPct: Math.round((1 / pi - 1) * 200) / 2
    };
  }

  let curSched = 'C';
  let lastScheduleSnap = {};
  const crewRange = document.getElementById('crewRange');
  const weeksRange = document.getElementById('weeksRange');
  const rateRange = document.getElementById('rateRange');
  const rateInput = document.getElementById('rateInput');

  function updateScheduleSandbox() {
    if (!crewRange || !weeksRange || !rateRange) return;
    const s = MASTER_SCHED[curSched];
    const crew = Number(crewRange.value);
    const weeks = Number(weeksRange.value);
    const stRate = Math.max(40, Math.min(250, Number(rateRange.value) || 100));
    const otRate = stRate * 1.42;
    const dtRate = stRate * 1.84;

    document.getElementById('schedBadge').textContent = s.label;
    document.getElementById('crewVal').textContent = `${crew} craft`;
    document.getElementById('weeksVal').textContent = `${weeks} ${weeks === 1 ? 'wk' : 'wks'}`;

    const wkTotal = s.h[0] + s.h[1] + s.h[2];
    const stHrs = s.h[0] * crew * weeks;
    const otHrs = s.h[1] * crew * weeks;
    const dtHrs = s.h[2] * crew * weeks;
    const paidHrs = stHrs + otHrs + dtHrs;

    const directLabor = stHrs * stRate + otHrs * otRate + dtHrs * dtRate;
    const stc = directLabor * 0.04;
    const baseSub = directLabor + stc;
    const cont = baseSub * 0.08;
    const ohp = (baseSub + cont) * 0.12;
    const totalBid = baseSub + cont + ohp;

    const loss = otProdLoss(wkTotal, weeks);

    document.getElementById('outPaidHrs').textContent = paidHrs.toLocaleString('en-US');
    document.getElementById('outHrsSplit').textContent = `${stHrs.toLocaleString('en-US')} ST · ${otHrs.toLocaleString('en-US')} OT · ${dtHrs.toLocaleString('en-US')} DT`;
    document.getElementById('outPi').textContent = `${loss.pi.toFixed(2)} PI`;
    document.getElementById('outLaborAdd').textContent = loss.suggestedPct > 0
      ? `+${loss.suggestedPct.toFixed(1)}% suggested labor add`
      : 'No overtime fatigue loss';
    document.getElementById('outBidTotal').textContent = `$${Math.round(totalBid).toLocaleString('en-US')}`;
    document.getElementById('outWkTotal').textContent = `${wkTotal} hrs / wk`;
    document.getElementById('outLossPct').textContent = `${loss.outputLossPct.toFixed(1)}% output loss`;

    const pSt = (s.h[0] / wkTotal) * 100;
    const pOt = (s.h[1] / wkTotal) * 100;
    const pDt = (s.h[2] / wkTotal) * 100;
    const segSt = document.getElementById('segSt');
    const segOt = document.getElementById('segOt');
    const segDt = document.getElementById('segDt');

    segSt.style.width = `${pSt}%`;
    segSt.textContent = `ST ${s.h[0]}h`;
    segOt.style.width = `${pOt}%`;
    segOt.textContent = s.h[1] > 0 ? `OT ${s.h[1]}h` : '';
    segDt.style.width = `${pDt}%`;
    segDt.textContent = s.h[2] > 0 ? `DT ${s.h[2]}h` : '';

    lastScheduleSnap = {
      schedule: s.label,
      wkTotal,
      crew,
      weeks,
      stRate,
      stHrs,
      otHrs,
      dtHrs,
      paidHrs,
      pi: loss.pi,
      outputLossPct: loss.outputLossPct,
      suggestedAddPct: loss.suggestedPct,
      totalBid: Math.round(totalBid)
    };

    drawMcaaChart(wkTotal, weeks);
  }

  function drawMcaaChart(wkTotal, activeWeek) {
    const svg = document.getElementById('mcaaChart');
    if (!svg) return;
    const W = 540, H = 186, padL = 52, padR = 18, padT = 18, padB = 38;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const xOf = wk => padL + ((wk - 1) / 11) * plotW;
    const yOf = pi => padT + ((1.05 - pi) / 0.65) * plotH;

    const pts = [];
    for (let w = 1; w <= 12; w++) {
      pts.push({ w, pi: otProdLoss(wkTotal, w).pi });
    }
    const linePath = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${xOf(p.w).toFixed(1)},${yOf(p.pi).toFixed(1)}`).join(' ');
    const areaPath = `${linePath} L${xOf(12).toFixed(1)},${(padT + plotH).toFixed(1)} L${xOf(1).toFixed(1)},${(padT + plotH).toFixed(1)} Z`;

    const clampW = Math.min(12, Math.max(1, activeWeek));
    const curPi = otProdLoss(wkTotal, clampW).pi;
    const cx = xOf(clampW), cy = yOf(curPi);

    const gridYs = [1.0, 0.85, 0.70, 0.55, 0.40].map(val => {
      const y = yOf(val).toFixed(1);
      return `<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="rgba(255,255,255,0.09)" stroke-dasharray="3 4"/>
              <text x="${padL - 8}" y="${Number(y) + 3}" text-anchor="end" fill="#8fa4c2" font-family="JetBrains Mono, monospace" font-size="10">${val.toFixed(2)}</text>`;
    }).join('');

    const xTicks = [1, 2, 4, 6, 8, 10, 12].map(w => {
      const x = xOf(w).toFixed(1);
      return `<text x="${x}" y="${padT + plotH + 14}" text-anchor="middle" fill="#8fa4c2" font-family="JetBrains Mono, monospace" font-size="10">W${w}</text>`;
    }).join('');

    const yAxisMid = (padT + plotH / 2).toFixed(1);
    const xAxisMid = (padL + plotW / 2).toFixed(1);
    const calloutX = Math.max(padL + 2, Math.min(cx - 33, W - 82)).toFixed(1);
    const calloutY = Math.max(4, cy - 28).toFixed(1);

    svg.innerHTML = `
      <defs>
        <linearGradient id="piFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#ec5b17" stop-opacity="0.34"/>
          <stop offset="100%" stop-color="#ec5b17" stop-opacity="0.01"/>
        </linearGradient>
      </defs>
      ${gridYs}
      ${xTicks}
      <text x="12" y="${yAxisMid}" text-anchor="middle" transform="rotate(-90 12 ${yAxisMid})" fill="#8fa4c2" font-family="JetBrains Mono, monospace" font-size="9" letter-spacing="0.08em">PRODUCTIVITY INDEX (PI)</text>
      <text x="${xAxisMid}" y="${H - 4}" text-anchor="middle" fill="#8fa4c2" font-family="JetBrains Mono, monospace" font-size="9" letter-spacing="0.08em">CONSECUTIVE WEEKS ON SCHEDULE (W1–W12)</text>
      <path d="${areaPath}" fill="url(#piFill)"/>
      <path d="${linePath}" fill="none" stroke="#ff712c" stroke-width="2.6"/>
      <line x1="${cx.toFixed(1)}" y1="${padT}" x2="${cx.toFixed(1)}" y2="${padT + plotH}" stroke="rgba(255,255,255,0.22)" stroke-dasharray="2 3"/>
      <circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="5.5" fill="#ff712c" stroke="#ffffff" stroke-width="2"/>
      <rect x="${calloutX}" y="${calloutY}" width="66" height="19" rx="3" fill="#101b2e" stroke="#ff712c" stroke-width="1"/>
      <text x="${(Number(calloutX) + 33).toFixed(1)}" y="${(Number(calloutY) + 13).toFixed(1)}" text-anchor="middle" fill="#ffffff" font-family="JetBrains Mono, monospace" font-size="10" font-weight="600">${curPi.toFixed(2)} PI</text>
    `;
  }

  document.querySelectorAll('#schedPills button').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#schedPills button').forEach(b => {
        const on = b === btn;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-pressed', String(on));
      });
      curSched = btn.dataset.sched;
      updateScheduleSandbox();
    });
  });

  if (rateRange && rateInput) {
    rateRange.addEventListener('input', () => {
      rateInput.value = rateRange.value;
      updateScheduleSandbox();
    });
    rateInput.addEventListener('input', () => {
      const val = Number(rateInput.value);
      if (!Number.isNaN(val) && val >= 40 && val <= 250) {
        rateRange.value = String(val);
        updateScheduleSandbox();
      }
    });
    const clampRateInput = () => {
      let val = Number(rateInput.value);
      if (Number.isNaN(val) || val < 40) val = 40;
      if (val > 250) val = 250;
      val = Math.round(val);
      rateInput.value = String(val);
      rateRange.value = String(val);
      updateScheduleSandbox();
    };
    rateInput.addEventListener('change', clampRateInput);
    rateInput.addEventListener('blur', clampRateInput);
  }

  [crewRange, weeksRange].forEach(el => el?.addEventListener('input', updateScheduleSandbox));
  updateScheduleSandbox();

  /* ---------- SANDBOX 2: AISC STRUCTURAL WELD GEOMETRY ---------- */
  const AISC_DATA = {
    'W6X15':     { kind: 'wideflange', d: 5.99, bf: 5.99, tw: 0.230, tf: 0.260 },
    'W8X18':     { kind: 'wideflange', d: 8.14, bf: 5.25, tw: 0.230, tf: 0.330 },
    'W10X33':    { kind: 'wideflange', d: 9.73, bf: 7.96, tw: 0.290, tf: 0.435 },
    'C8X11.5':   { kind: 'channel',    d: 8.00, bf: 2.26, tw: 0.220, tf: 0.390 },
    'C6X8.2':    { kind: 'channel',    d: 6.00, bf: 1.92, tw: 0.200, tf: 0.343 },
    'TS4X4X1/4': { kind: 'tube',       d: 4.00, bf: 4.00, tw: 0.250, tf: 0.250 },
    'L3X3X1/4':  { kind: 'angle',      d: 3.00, bf: 3.00, tw: 0.250, tf: 0.250 }
  };

  let curWeldMode = 'all-around';
  let curQa = 1.0;
  let lastWeldSnap = {};

  const aiscSelect = document.getElementById('aiscSelect');
  const supportQty = document.getElementById('supportQty');
  const weldModeNote = document.getElementById('weldModeNote');
  const weldModeButtons = Array.from(document.querySelectorAll('#weldModePills button'));

  function syncWeldModeAvailability(kind) {
    const allAroundOnly = kind === 'tube' || kind === 'angle';
    if (weldModeNote) {
      if (allAroundOnly) weldModeNote.removeAttribute('hidden');
      else weldModeNote.setAttribute('hidden', '');
    }
    if (allAroundOnly) curWeldMode = 'all-around';

    weldModeButtons.forEach(btn => {
      const m = btn.dataset.wmode;
      const shouldDisable = allAroundOnly && (m === 'flanges' || m === 'web');
      btn.disabled = shouldDisable;
      btn.setAttribute('aria-disabled', String(shouldDisable));
      btn.classList.toggle('is-disabled', shouldDisable);
      const isActive = m === curWeldMode;
      btn.classList.toggle('is-active', isActive);
      btn.setAttribute('aria-pressed', String(isActive));
    });
  }

  function calcAiscLength(key, mode) {
    const g = AISC_DATA[key];
    if (g.kind === 'tube' || g.kind === 'angle') {
      return {
        inches: Math.round(2 * (g.d + g.bf) * 100) / 100,
        basis: `All-around perimeter of ${key}`,
        effectiveMode: 'all-around'
      };
    }
    if (mode === 'flanges') {
      return {
        inches: Math.round(2 * g.bf * 100) / 100,
        basis: `Both flange outer toes of ${key}`,
        effectiveMode: 'flanges'
      };
    }
    if (mode === 'web') {
      return {
        inches: Math.round(2 * (g.d - 2 * g.tf) * 100) / 100,
        basis: `Both sides of clear web on ${key}`,
        effectiveMode: 'web'
      };
    }
    return {
      inches: Math.round((4 * g.bf + 2 * g.d - 2 * g.tw) * 100) / 100,
      basis: `All-around perimeter of ${key}`,
      effectiveMode: 'all-around'
    };
  }

  function drawAiscSvg(key, mode) {
    const svg = document.getElementById('aiscSvg');
    if (!svg) return;
    const g = AISC_DATA[key];
    const steel = '#1c2b43';
    const steelStroke = '#5d779d';
    const weld = '#ec5b17';
    let body = '';

    if (g.kind === 'wideflange') {
      const shape = 'M62,32 H198 V54 H142 V166 H198 V188 H62 V166 H118 V54 H62 Z';
      let highlights = '';
      if (mode === 'all-around') {
        highlights = `<path d="${shape}" fill="none" stroke="${weld}" stroke-width="5" stroke-linejoin="round" filter="url(#weldGlow)"/>`;
      } else if (mode === 'flanges') {
        highlights = `
          <line x1="62" y1="32" x2="198" y2="32" stroke="${weld}" stroke-width="5.5" filter="url(#weldGlow)"/>
          <line x1="62" y1="188" x2="198" y2="188" stroke="${weld}" stroke-width="5.5" filter="url(#weldGlow)"/>`;
      } else {
        highlights = `
          <line x1="118" y1="54" x2="118" y2="166" stroke="${weld}" stroke-width="5.5" filter="url(#weldGlow)"/>
          <line x1="142" y1="54" x2="142" y2="166" stroke="${weld}" stroke-width="5.5" filter="url(#weldGlow)"/>`;
      }
      body = `<path d="${shape}" fill="${steel}" stroke="${steelStroke}" stroke-width="1.5"/>${highlights}`;
    } else if (g.kind === 'channel') {
      const shape = 'M88,32 H178 V54 H114 V166 H178 V188 H88 Z';
      let highlights = '';
      if (mode === 'all-around') {
        highlights = `<path d="${shape}" fill="none" stroke="${weld}" stroke-width="5" stroke-linejoin="round" filter="url(#weldGlow)"/>`;
      } else if (mode === 'flanges') {
        highlights = `
          <line x1="88" y1="32" x2="178" y2="32" stroke="${weld}" stroke-width="5.5" filter="url(#weldGlow)"/>
          <line x1="88" y1="188" x2="178" y2="188" stroke="${weld}" stroke-width="5.5" filter="url(#weldGlow)"/>`;
      } else {
        highlights = `
          <line x1="88" y1="54" x2="88" y2="166" stroke="${weld}" stroke-width="5.5" filter="url(#weldGlow)"/>
          <line x1="114" y1="54" x2="114" y2="166" stroke="${weld}" stroke-width="5.5" filter="url(#weldGlow)"/>`;
      }
      body = `<path d="${shape}" fill="${steel}" stroke="${steelStroke}" stroke-width="1.5"/>${highlights}`;
    } else if (g.kind === 'tube') {
      body = `
        <rect x="64" y="44" width="132" height="132" rx="10" fill="${steel}" stroke="${weld}" stroke-width="5" filter="url(#weldGlow)"/>
        <rect x="86" y="66" width="88" height="88" rx="4" fill="#0a111d" stroke="${steelStroke}" stroke-width="1.5"/>`;
    } else {
      const shape = 'M72,42 H98 V152 H188 V178 H72 Z';
      body = `<path d="${shape}" fill="${steel}" stroke="${steelStroke}" stroke-width="1.5"/>
              <path d="${shape}" fill="none" stroke="${weld}" stroke-width="5" stroke-linejoin="round" filter="url(#weldGlow)"/>`;
    }

    svg.innerHTML = `
      <defs>
        <filter id="weldGlow" x="-25%" y="-25%" width="150%" height="150%">
          <feDropShadow dx="0" dy="0" stdDeviation="3.5" flood-color="#ec5b17" flood-opacity="0.75"/>
        </filter>
      </defs>
      <rect x="10" y="10" width="240" height="200" fill="none" stroke="rgba(255,255,255,0.06)" stroke-dasharray="4 4"/>
      ${body}
    `;
  }

  function updateWeldSandbox() {
    if (!aiscSelect || !supportQty) return;
    const key = aiscSelect.value;
    const qty = Number(supportQty.value);
    const g = AISC_DATA[key];
    syncWeldModeAvailability(g.kind);
    const res = calcAiscLength(key, curWeldMode);
    const totalIn = res.inches * qty;
    // Operator vs. Deposition hour split (Pipe Fitters cut/clean/layout/fit-up; welders deposit fillet)
    const opHrs = (qty * 1.45 + totalIn * 0.018) * curQa;
    const depHrs = (totalIn * 0.048) * curQa;
    const totalHrs = opHrs + depHrs;

    document.getElementById('supportQtyVal').textContent = `${qty} ${qty === 1 ? 'joint' : 'joints'}`;
    document.getElementById('weldShapeTag').textContent = `${key} · ${res.effectiveMode.toUpperCase()}`;
    document.getElementById('weldBasisText').textContent = res.basis;
    document.getElementById('outWeldPer').textContent = `${res.inches.toFixed(2)} in`;
    document.getElementById('outSectionDims').textContent = `d ${g.d.toFixed(2)}" · bf ${g.bf.toFixed(2)}" · tw ${g.tw.toFixed(3)}"`;
    document.getElementById('outWeldTotal').textContent = `${totalIn.toFixed(1)} in`;
    document.getElementById('outWeldFt').textContent = `${(totalIn / 12).toFixed(1)} linear ft across ${qty} joints`;
    document.getElementById('outWeldHrs').textContent = `${totalHrs.toFixed(1)} hrs`;
    document.getElementById('outWeldSplit').textContent = `${opHrs.toFixed(1)} Operator · ${depHrs.toFixed(1)} Deposition (1/4" fillet)`;

    lastWeldSnap = {
      member: key,
      mode: res.effectiveMode,
      qty,
      qaMult: curQa,
      weldPerJointIn: Number(res.inches.toFixed(2)),
      totalWeldIn: Number(totalIn.toFixed(1)),
      totalLinearFt: Number((totalIn / 12).toFixed(1)),
      operatorHrs: Number(opHrs.toFixed(1)),
      depositionHrs: Number(depHrs.toFixed(1)),
      totalHrs: Number(totalHrs.toFixed(1))
    };

    drawAiscSvg(key, res.effectiveMode);
  }

  weldModeButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      if (btn.disabled) return;
      curWeldMode = btn.dataset.wmode;
      weldModeButtons.forEach(b => {
        const on = b === btn;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-pressed', String(on));
      });
      updateWeldSandbox();
    });
  });

  document.querySelectorAll('#qaPills button').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#qaPills button').forEach(b => {
        const on = b === btn;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-pressed', String(on));
      });
      curQa = Number(btn.dataset.qa);
      updateWeldSandbox();
    });
  });

  aiscSelect?.addEventListener('change', updateWeldSandbox);
  supportQty?.addEventListener('input', updateWeldSandbox);
  updateWeldSandbox();

  /* ---------- SANDBOX 3: PIPING ISO · WELD, ALLOY & PURGE (ASME B36.10M) ---------- */
  const PIPE_B36_10 = {
    '2':  { od: 2.375,  walls: { STD: 0.154, '40': 0.154, XS: 0.218, '80': 0.218, '160': 0.343 } },
    '3':  { od: 3.500,  walls: { STD: 0.216, '40': 0.216, XS: 0.300, '80': 0.300, '160': 0.438 } },
    '4':  { od: 4.500,  walls: { STD: 0.237, '40': 0.237, XS: 0.337, '80': 0.337, '160': 0.531 } },
    '6':  { od: 6.625,  walls: { STD: 0.280, '40': 0.280, XS: 0.432, '80': 0.432, '160': 0.719 } },
    '8':  { od: 8.625,  walls: { STD: 0.322, '40': 0.322, XS: 0.500, '80': 0.500, '160': 0.906 } },
    '10': { od: 10.750, walls: { STD: 0.365, '40': 0.365, XS: 0.500, '80': 0.594, '160': 1.125 } },
    '12': { od: 12.750, walls: { STD: 0.375, '40': 0.406, XS: 0.500, '80': 0.688, '160': 1.312 } },
    '16': { od: 16.000, walls: { STD: 0.375, '40': 0.500, XS: 0.500, '80': 0.844, '160': 1.594 } },
    '20': { od: 20.000, walls: { STD: 0.375, '40': 0.594, XS: 0.500, '80': 1.031, '160': 1.969 } },
    '24': { od: 24.000, walls: { STD: 0.375, '40': 0.688, XS: 0.500, '80': 1.219, '160': 2.344 } }
  };

  const PIPE_ALLOYS = {
    cs: {
      code: 'CS',
      name: 'Carbon Steel (CS)',
      mult: 1.00,
      density: 0.284,
      purge: false,
      color: '#ff712c',
      preheat: w => (w >= 0.75 ? '175°F min' : 'Ambient (>50°F)'),
      pwht: w => (w >= 0.75 ? 'Required (>=0.75")' : 'Not Req. (<0.75")')
    },
    ss: {
      code: 'SS316L',
      name: '304/316L Stainless',
      mult: 1.28,
      density: 0.289,
      purge: true,
      color: '#38bdf8',
      preheat: () => 'None (350°F max interpass)',
      pwht: () => 'Not Req. (B31.3)'
    },
    p22: {
      code: 'P11/P22',
      name: 'P11 / P22 Chrome-Moly',
      mult: 1.48,
      density: 0.284,
      purge: true,
      color: '#fbbf24',
      preheat: () => '300°F min',
      pwht: () => 'Required (1275–1350°F)'
    },
    p91: {
      code: 'P91',
      name: 'P91 High-Alloy',
      mult: 1.75,
      density: 0.281,
      purge: true,
      color: '#c084fc',
      preheat: () => '400°F + Hold',
      pwht: () => 'Mandatory (1380–1420°F)'
    },
    inconel: {
      code: 'DUP/INC',
      name: 'Duplex / Inconel',
      mult: 1.90,
      density: 0.300,
      purge: true,
      color: '#34d399',
      preheat: () => '250°F max interpass',
      pwht: () => 'Spec / Solution Anneal'
    }
  };

  const PIPE_POS_MULT = { '1G': 0.85, '2G': 1.05, '5G': 1.15, '6G': 1.32 };

  let curPipeSched = '40';
  let curPipePos = '5G';
  let lastPipingSnap = {};

  const pipeNpsSelect = document.getElementById('pipeNps');
  const pipeAlloySelect = document.getElementById('pipeAlloy');
  const pipeJointsRange = document.getElementById('pipeJoints');

  function drawPipeSvg(od, wall, alloy) {
    const svg = document.getElementById('pipeSvg');
    if (!svg) return;
    const cx = 130, cy = 108;
    const rOuter = 68;
    const ratio = Math.min(0.42, Math.max(0.09, (wall / od) * 2.15));
    const rInner = rOuter * (1 - ratio);
    const weldColor = alloy.color;
    const purgeFill = alloy.purge ? 'rgba(56, 189, 248, 0.20)' : '#070c14';
    const purgeLabel = alloy.purge ? 'ARGON PURGE' : 'OPEN BORE';
    const purgeTextFill = alloy.purge ? '#7dd3fc' : '#8fa4c2';

    svg.innerHTML = `
      <defs>
        <filter id="pipeWeldGlow" x="-25%" y="-25%" width="150%" height="150%">
          <feDropShadow dx="0" dy="0" stdDeviation="3.5" flood-color="${weldColor}" flood-opacity="0.72"/>
        </filter>
        <radialGradient id="purgeGlow" cx="50%" cy="50%" r="55%">
          <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.34"/>
          <stop offset="100%" stop-color="#38bdf8" stop-opacity="0.06"/>
        </radialGradient>
      </defs>
      <rect x="10" y="10" width="240" height="200" fill="none" stroke="rgba(255,255,255,0.06)" stroke-dasharray="4 4"/>
      <circle cx="${cx}" cy="${cy}" r="${rOuter + 4}" fill="none" stroke="${weldColor}" stroke-width="3.2" stroke-dasharray="7 4" filter="url(#pipeWeldGlow)"/>
      <circle cx="${cx}" cy="${cy}" r="${rOuter}" fill="#1c2b43" stroke="#6c88b0" stroke-width="1.6"/>
      <circle cx="${cx}" cy="${cy}" r="${rInner.toFixed(1)}" fill="${alloy.purge ? 'url(#purgeGlow)' : purgeFill}" stroke="#8fa4c2" stroke-width="1.3"/>
      <line x1="${cx - rOuter}" y1="${cy - rOuter - 14}" x2="${cx + rOuter}" y2="${cy - rOuter - 14}" stroke="#8fa4c2" stroke-width="1"/>
      <line x1="${cx - rOuter}" y1="${cy - rOuter - 18}" x2="${cx - rOuter}" y2="${cy - rOuter - 10}" stroke="#8fa4c2" stroke-width="1"/>
      <line x1="${cx + rOuter}" y1="${cy - rOuter - 18}" x2="${cx + rOuter}" y2="${cy - rOuter - 10}" stroke="#8fa4c2" stroke-width="1"/>
      <text x="${cx}" y="${cy - rOuter - 19}" text-anchor="middle" fill="#dce7f7" font-family="JetBrains Mono, monospace" font-size="9.5">OD ${od.toFixed(3)}"</text>
      <line x1="${cx + rInner}" y1="${cy}" x2="${cx + rOuter}" y2="${cy}" stroke="#ff712c" stroke-width="2.4"/>
      <text x="${cx + rOuter + 8}" y="${cy + 3}" text-anchor="start" fill="#ff9854" font-family="JetBrains Mono, monospace" font-size="9.5">t ${wall.toFixed(3)}"</text>
      <text x="${cx}" y="${cy + 3}" text-anchor="middle" fill="${purgeTextFill}" font-family="JetBrains Mono, monospace" font-size="9.5" font-weight="600">${purgeLabel}</text>
      <text x="${cx}" y="${cy + rOuter + 24}" text-anchor="middle" fill="#8fa4c2" font-family="JetBrains Mono, monospace" font-size="9.5">37.5° SINGLE-V BEVEL · B36.10M</text>
    `;
  }

  function updatePipingSandbox() {
    if (!pipeNpsSelect || !pipeAlloySelect || !pipeJointsRange) return;
    const nps = pipeNpsSelect.value;
    const alloyKey = pipeAlloySelect.value;
    const joints = Number(pipeJointsRange.value);
    const geom = PIPE_B36_10[nps];
    const wall = geom.walls[curPipeSched];
    const od = geom.od;
    const id = od - 2 * wall;
    const circ = Math.PI * od;
    const meanCirc = Math.PI * (od - wall);
    const alloy = PIPE_ALLOYS[alloyKey];
    const posMult = PIPE_POS_MULT[curPipePos] || 1.15;

    // 37.5 deg single-V bevel area (1/16" root gap + 1/16" root face + cap reinforcement)
    const rootGap = 0.0625;
    const rootFace = 0.0625;
    const bevelDepth = Math.max(0.05, wall - rootFace);
    const tan375 = Math.tan(37.5 * Math.PI / 180);
    const topWidth = rootGap + 2 * bevelDepth * tan375;
    const bevelArea = rootGap * wall + bevelDepth * bevelDepth * tan375 + 0.04 * topWidth;

    const fillerPerJoint = bevelArea * meanCirc * alloy.density * 1.15;
    const totalFillerLbs = fillerPerJoint * joints;
    const passesPerJoint = Math.max(2, Math.ceil(wall / 0.11) + (wall > 0.5 ? 2 : 0));

    const welderPerJoint = (0.38 + 0.14 * od + 2.4 * bevelArea * od * 0.20) * alloy.mult * posMult;
    const fitterPerJoint = (0.48 + 0.16 * od + (wall > 0.5 ? 0.65 : 0.22)) * (0.95 + (alloy.mult - 1) * 0.40);
    const welderHrs = welderPerJoint * joints;
    const fitterHrs = fitterPerJoint * joints;
    const totalCraftHrs = welderHrs + fitterHrs;

    const purgeCfh = alloy.purge ? Math.round(Math.max(12, Math.min(60, od * 3.2))) : 0;
    const purgeLabel = alloy.purge ? `${purgeCfh} CFH Argon` : '0 CFH (None)';
    const preheatTxt = alloy.preheat(wall);
    const pwhtTxt = alloy.pwht(wall);

    document.getElementById('pipeSchedTag').textContent = `SCH ${curPipeSched}`;
    document.getElementById('pipeJointsVal').textContent = `${joints} ${joints === 1 ? 'joint' : 'joints'}`;
    document.getElementById('pipeSpecTag').textContent = `${nps}" SCH ${curPipeSched} · ${alloy.code} · ${curPipePos}`;
    document.getElementById('pipeBasisText').textContent = `ID ${id.toFixed(3)}" · Circumference ${circ.toFixed(2)}"`;
    document.getElementById('outPipeWall').textContent = `${wall.toFixed(3)} in`;
    document.getElementById('outPipeGeom').textContent = `OD ${od.toFixed(3)}" · 37.5° Bevel ${bevelArea.toFixed(3)} in²`;
    document.getElementById('outPipeFiller').textContent = `${totalFillerLbs.toFixed(1)} lbs`;
    document.getElementById('outPipePasses').textContent = `${passesPerJoint} passes / joint · ${joints} joints`;
    document.getElementById('outPipeHrs').textContent = `${totalCraftHrs.toFixed(1)} hrs`;
    document.getElementById('outPipeSplit').textContent = `${welderHrs.toFixed(1)} Welder · ${fitterHrs.toFixed(1)} Pipe Fitter (Day Shift)`;
    document.getElementById('outPipePurge').textContent = purgeLabel;
    document.getElementById('outPipePreheat').textContent = preheatTxt;
    document.getElementById('outPipePwht').textContent = pwhtTxt;

    lastPipingSnap = {
      nps: `${nps}"`,
      schedule: curPipeSched,
      odIn: od,
      wallIn: wall,
      idIn: Number(id.toFixed(3)),
      alloy: alloy.name,
      position: curPipePos,
      joints,
      bevelAreaIn2: Number(bevelArea.toFixed(3)),
      passesPerJoint,
      fillerLbs: Number(totalFillerLbs.toFixed(1)),
      welderHrs: Number(welderHrs.toFixed(1)),
      fitterHrs: Number(fitterHrs.toFixed(1)),
      totalCraftHrs: Number(totalCraftHrs.toFixed(1)),
      purgeCfh: purgeLabel,
      preheat: preheatTxt,
      pwht: pwhtTxt
    };

    drawPipeSvg(od, wall, alloy);
  }

  document.querySelectorAll('#pipeSchedPills button').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#pipeSchedPills button').forEach(b => {
        const on = b === btn;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-pressed', String(on));
      });
      curPipeSched = btn.dataset.psched;
      updatePipingSandbox();
    });
  });

  document.querySelectorAll('#pipePosPills button').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#pipePosPills button').forEach(b => {
        const on = b === btn;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-pressed', String(on));
      });
      curPipePos = btn.dataset.ppos;
      updatePipingSandbox();
    });
  });

  pipeNpsSelect?.addEventListener('change', updatePipingSandbox);
  pipeAlloySelect?.addEventListener('change', updatePipingSandbox);
  pipeJointsRange?.addEventListener('input', updatePipingSandbox);
  updatePipingSandbox();

  /* ---------- SANDBOX CSV EXPORT (csvexport.js PARITY) ---------- */
  const exportCsvBtn = document.getElementById('exportSampleCsv');
  const csvExportStatus = document.getElementById('csvExportStatus');

  function csvEscape(val) {
    const str = String(val === undefined || val === null ? '' : val);
    if (/[",\r\n]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  }

  function toCsvString(headers, rows) {
    const lines = [headers.map(csvEscape).join(',')];
    rows.forEach(row => lines.push(row.map(csvEscape).join(',')));
    return `${lines.join('\r\n')}\r\n`;
  }

  exportCsvBtn?.addEventListener('click', () => {
    let filename = 'bidbook-sample-schedule.csv';
    let csvContent = '';

    if (activeSandboxTab === 'schedule') {
      filename = 'bidbook-sample-schedule.csv';
      const s = lastScheduleSnap;
      csvContent = toCsvString(
        ['Scope', 'Schedule', 'Crew_Craft', 'Weeks', 'ST_Plan_Rate_USD', 'ST_Hrs', 'OT_Hrs', 'DT_Hrs', 'Total_Paid_Hrs', 'Productivity_Index', 'Output_Loss_Pct', 'Suggested_Add_Pct', 'Illustrative_Bid_Total_USD'],
        [['Job Schedule Baseline', s.schedule, s.crew, s.weeks, s.stRate, s.stHrs, s.otHrs, s.dtHrs, s.paidHrs, s.pi, s.outputLossPct, s.suggestedAddPct, s.totalBid]]
      );
    } else if (activeSandboxTab === 'weld') {
      filename = 'bidbook-sample-supports.csv';
      const w = lastWeldSnap;
      csvContent = toCsvString(
        ['Scope', 'AISC_Member', 'Weld_Mode', 'Support_Joints', 'QA_Multiplier', 'Weld_In_Per_Joint', 'Total_Weld_In', 'Total_Linear_Ft', 'Operator_Hrs', 'Deposition_Hrs', 'Total_Craft_Hrs'],
        [['Steel Supports Sample', w.member, w.mode, w.qty, w.qaMult, w.weldPerJointIn, w.totalWeldIn, w.totalLinearFt, w.operatorHrs, w.depositionHrs, w.totalHrs]]
      );
    } else {
      filename = 'bidbook-sample-piping.csv';
      const p = lastPipingSnap;
      csvContent = toCsvString(
        ['Scope', 'NPS', 'Schedule', 'OD_In', 'Wall_In', 'ID_In', 'Alloy_Spec', 'Position', 'Butt_Joints', 'Bevel_Area_In2', 'Passes_Per_Joint', 'Filler_Metal_Lbs', 'Welder_Hrs', 'Pipe_Fitter_Hrs', 'Total_Craft_Hrs', 'Argon_Purge', 'Preheat_Gate', 'PWHT_Gate'],
        [['Piping ISO Sample', p.nps, p.schedule, p.odIn, p.wallIn, p.idIn, p.alloy, p.position, p.joints, p.bevelAreaIn2, p.passesPerJoint, p.fillerLbs, p.welderHrs, p.fitterHrs, p.totalCraftHrs, p.purgeCfh, p.preheat, p.pwht]]
      );
    }

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 1000);

    if (csvExportStatus) {
      csvExportStatus.textContent = `Downloaded ${filename}`;
    }
  });

  /* ---------- ASYMMETRIC PIPELINE INTERACTIVE RAIL ---------- */
  const PIPELINE_STAGES = [
    {
      num: 'STAGE 01 / 04',
      title: 'Load Your Rate Sheet',
      modules: ['ratesheet.js', 'Tables Tab', 'Zero Hardcoded Rates'],
      summary: 'Drop your own company .xlsx rate workbook directly into the browser or desktop app. BidBook reads craft/non-manual wages, burdens, shift differentials, per diem, and equipment rates cleanly—never baking proprietary numbers into code.',
      guards: [
        { k: 'OVERRIDE PRIORITY', v: 'Hand-edited wages win and flag themselves' },
        { k: 'RATE HYGIENE', v: 'Regression tests enforce zero baked company sheets' }
      ],
      trace: `ratesheet.loadWorkbook("company-rates.xlsx")\n  -> Craft: Pipe Fitter, Welder, Rigging mapped to Tables tab\n  -> Shift Diffs: 1st Shift baseline | 2nd Shift +$diff/hr\n  -> Manual Override: Welder ST edited -> [FLAGGED: USER_WIN]`
    },
    {
      num: 'STAGE 02 / 04',
      title: 'Read Drawings & Takeoffs',
      modules: ['pdf_takeoff.py', 'iso_takeoff.py', 'Claude Chat No-Key Flow'],
      summary: 'Type lines, import BOMs, run a single structured-output API call, or use the built-in zero-key prompt in your own Claude chat. Still in testing against hand takeoffs—any missing weld leg or member length emits a FLAGGED hold instead of guessing.',
      guards: [
        { k: 'NO API KEY OPTION', v: 'Read a drawing with your own Claude chat' },
        { k: 'HONEST TESTING', v: 'Scored vs. hand takeoffs + mandatory Weld Review' }
      ],
      trace: `takeoff.ingestDrawing("ISO-204.pdf", mode="single-structured")\n  -> BOM Notes: isolated cleanly from priced rows\n  -> SUP-312-X: weld_leg_in = null -> [HELD: WELD_GATE]\n  -> Scoreboard: awaiting estimator sign-off before bid rollup`
    },
    {
      num: 'STAGE 03 / 04',
      title: 'Price Tiers 1–3 & 7 Adders',
      modules: ['engine.js', 'piping.js', 'adders.js'],
      summary: 'Price Steel Supports (54+ AISC/WT shapes, Chrome-Moly alloys, concrete anchors, operator vs. deposition split) and Piping ISOs (Day Shift default, B16.5 flanges, valves, test packs, B31.1/B31.3 preheat & PWHT, and all 7 Master scope adders).',
      guards: [
        { k: '7 SCOPE ADDERS', v: 'Coating, Insulation, Scaffold, Demo/Freeze, NDE/WPQ, Freight, ALARA' },
        { k: 'PREFLIGHT GATE', v: 'Checks before filling verifies zero silent zeros' }
      ],
      trace: `engine.priceBid(supports, piping, schedule="C·6x10s")\n  -> Supports: Operator + Deposition split -> Pipe Fitter headcount\n  -> Piping: Shop/Field equip split | 1,480 ft² surface area\n  -> Adders: Coating/Galv, Pipe Insulation, Scaffolding, NDE/WPQ, ALARA`
    },
    {
      num: 'STAGE 04 / 04',
      title: 'Fill 13-Tab Master & Export CSV',
      modules: ['masterfill.js', 'goalseek.js', 'cashflow.js', 'csvexport.js'],
      summary: 'Run What-If Sensitivity, solve directly for target GM% or Sell Price with Goal-Seek, review 208-week labor + non-labor Cashflow & APR carrying cost, fill all 13 exact Master tabs with Excel formulas live, and export clean CSVs across Job, Supports, and Piping.',
      guards: [
        { k: 'ALL 13 MASTER TABS', v: 'Info, Summary, HeadCount, Tables, T&M, Cashflow ... Milestone Payments' },
        { k: 'TEMPLATE SAFETY', v: 'Writes a new formula-live .xlsx copy—never alters originals' }
      ],
      trace: `masterfill.exportCopy("Estimate_Master_13Tab.xlsx")\n  -> Preserved formulas across all 13 tabs + Staffing Chart\n  -> Goal-Seek: Solved OH&P for 18.0% Target Gross Margin\n  -> csvexport.js: Ready for Job, Supports & Piping CSV export`
    }
  ];

  const pipeBtns = Array.from(document.querySelectorAll('.pipe-step-btn'));
  const pipelineTrace = document.getElementById('pipelineTrace');

  function renderPipelineStage(idx) {
    const st = PIPELINE_STAGES[idx];
    if (!st || !pipelineTrace) return;
    pipeBtns.forEach((b, i) => {
      const on = i === idx;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-pressed', String(on));
    });
    pipelineTrace.innerHTML = `
      <div class="trace-header">
        <div>
          <span class="trace-kicker">${st.num}</span>
          <h3>${st.title}</h3>
        </div>
        <div class="trace-modules">
          ${st.modules.map(mod => `<span class="trace-mod-tag">${mod}</span>`).join('')}
        </div>
      </div>
      <p class="trace-summary">${st.summary}</p>
      <div class="trace-guards">
        ${st.guards.map(g => `<div class="trace-guard-item"><span>${g.k}</span>${g.v}</div>`).join('')}
      </div>
      <div class="trace-code">${st.trace}</div>
    `;
  }

  pipeBtns.forEach((btn, idx) => {
    btn.addEventListener('click', () => renderPipelineStage(idx));
  });
  renderPipelineStage(0);

  /* ---------- DEMAND-DRIVEN rAF PARALLAX & SCROLL CHOREOGRAPHY ---------- */
  const pipelineSec = document.getElementById('pipeline');
  const pipelineTrackFill = document.getElementById('pipelineTrackFill');
  const closingSec = document.querySelector('.closing-cta');
  const closingWatermark = document.querySelector('.closing-watermark');

  const clamp01 = v => Math.max(0, Math.min(1, v));

  let ptrTargetX = 0, ptrTargetY = 0, ptrX = 0, ptrY = 0;
  let smoothY = window.scrollY || 0;
  let lastAppliedY = -1;
  let lastPtrX = 999, lastPtrY = 999;
  let rafId = 0;

  function applyHeroParallax(p) {
    if (!heroEl || reducedMotion) return;

    if (heroBgImg) {
      const bgY = -p * 8;
      const bgScale = 1 + p * 0.035;
      const blurPx = (p * 2.2).toFixed(2);
      const bright = (1 - p * 0.15).toFixed(3);
      heroBgImg.style.transform = `translate3d(0, ${bgY.toFixed(2)}px, 0) scale(${bgScale.toFixed(4)})`;
      heroBgImg.style.filter = `blur(${blurPx}px) brightness(${bright})`;
    }

    if (heroTitleWrap) {
      const titleY = p * 165;
      const titleScale = 1 - p * 0.08;
      const titleOp = Math.max(0.28, 1 - p * 0.65);
      heroTitleWrap.style.transform = `translate3d(0, ${titleY.toFixed(2)}px, 0) scale(${titleScale.toFixed(4)})`;
      heroTitleWrap.style.opacity = titleOp.toFixed(3);
    }

    if (heroFgImg) {
      const fgY = -p * 28 - ptrY * (3 / 7);
      const fgX = -ptrX * (6 / 13);
      const fgScale = 1 + p * 0.115;
      heroFgImg.style.transform = `translate3d(${fgX.toFixed(2)}px, ${fgY.toFixed(2)}px, 0) scale(${fgScale.toFixed(4)})`;
    }

    if (heroUi) {
      const uiY = -p * 28;
      const fadeT = clamp01((p - 0.72) / 0.28);
      const uiOp = 1 - fadeT * 0.65;
      heroUi.style.transform = `translate3d(0, ${uiY.toFixed(2)}px, 0)`;
      heroUi.style.opacity = uiOp.toFixed(3);
    }
  }

  function applyScrollMotion(y) {
    const vh = window.innerHeight || 900;
    updateScrollChrome(y);
    if (reducedMotion) return;

    if (heroEl) {
      const heroH = Math.max(1, heroEl.offsetHeight);
      const p = clamp01(y / heroH);
      applyHeroParallax(p);
    }

    if (pipelineSec && pipelineTrackFill) {
      const r = pipelineSec.getBoundingClientRect();
      const prog = clamp01((vh * 0.78 - r.top) / Math.max(1, r.height * 0.65));
      pipelineTrackFill.style.transform = `scaleX(${prog.toFixed(4)})`;
    }

    if (closingSec && closingWatermark) {
      const r = closingSec.getBoundingClientRect();
      const prog = clamp01((vh - r.top) / (vh + r.height));
      const driftX = (prog - 0.5) * 140;
      closingWatermark.style.transform = `translate(calc(-50% + ${driftX.toFixed(1)}px), -52%)`;
    }
  }

  function tick() {
    rafId = 0;
    const targetY = window.scrollY || 0;
    const dy = targetY - smoothY;
    smoothY = Math.abs(dy) < 0.25 ? targetY : smoothY + dy * 0.14;

    let ptrMoved = false;
    if (heroDisplay && !reducedMotion) {
      ptrX += (ptrTargetX - ptrX) * 0.10;
      ptrY += (ptrTargetY - ptrY) * 0.10;
      if (Math.abs(ptrTargetX - ptrX) < 0.05) ptrX = ptrTargetX;
      if (Math.abs(ptrTargetY - ptrY) < 0.05) ptrY = ptrTargetY;
      if (Math.abs(ptrX - lastPtrX) >= 0.02 || Math.abs(ptrY - lastPtrY) >= 0.02) {
        heroDisplay.style.transform = `translate3d(${ptrX.toFixed(2)}px, ${ptrY.toFixed(2)}px, 0)`;
        lastPtrX = ptrX;
        lastPtrY = ptrY;
        ptrMoved = true;
      }
    }

    if (Math.abs(smoothY - lastAppliedY) >= 0.05 || ptrMoved) {
      applyScrollMotion(smoothY);
      lastAppliedY = smoothY;
    }

    const scrollPending = Math.abs(targetY - smoothY) >= 0.25;
    const ptrPending = Boolean(
      heroDisplay &&
      !reducedMotion &&
      (Math.abs(ptrTargetX - ptrX) >= 0.05 || Math.abs(ptrTargetY - ptrY) >= 0.05)
    );
    if (scrollPending || ptrPending) {
      rafId = requestAnimationFrame(tick);
    }
  }

  function ensureTick() {
    if (!rafId) rafId = requestAnimationFrame(tick);
  }

  if (heroEl && heroDisplay && !reducedMotion && window.matchMedia && window.matchMedia('(pointer: fine)').matches) {
    heroEl.addEventListener('pointermove', e => {
      const r = heroEl.getBoundingClientRect();
      ptrTargetX = ((e.clientX - r.left) / r.width - 0.5) * -26;
      ptrTargetY = ((e.clientY - r.top) / r.height - 0.5) * -14;
      ensureTick();
    });
    heroEl.addEventListener('pointerleave', () => {
      ptrTargetX = 0;
      ptrTargetY = 0;
      ensureTick();
    });
  }

  window.addEventListener('scroll', ensureTick, { passive: true });
  window.addEventListener('resize', ensureTick, { passive: true });

  // Hero entrance animation on first paint
  if (!reducedMotion && heroDisplay) {
    heroDisplay.animate(
      [
        { opacity: 0, transform: 'translate3d(0, 44px, 0) scale(0.96)' },
        { opacity: 1, transform: 'translate3d(0, 0, 0) scale(1)' }
      ],
      { duration: 880, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'backwards' }
    );
    document.querySelectorAll('.hero-card').forEach((card, i) => {
      card.animate(
        [
          { opacity: 0, transform: 'translate3d(0, 32px, 0)' },
          { opacity: 1, transform: 'translate3d(0, 0, 0)' }
        ],
        { duration: 680, delay: 140 + i * 70, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'backwards' }
      );
    });
  }

  applyScrollMotion(smoothY);
})();
