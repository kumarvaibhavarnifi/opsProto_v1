/**
 * Arnifi Internal Ops Platform — Demo Data Seed
 * --------------------------------------------------------------------------
 * Defines window.seedDemoData(state) which populates an empty state object
 * with realistic Arnifi data. Called by app-state.js on first load (or after
 * a manual reset). All data is consistent with what the static screens show
 * — same client names, order ids, vendors, etc. — so live and static views
 * align.
 *
 * Design notes:
 *   - Reference dates are anchored to today = 2026-01-28 (matches existing
 *     screen copy like "Tue, Jan 28").
 *   - All ids are predictable strings (e.g., 'SO-00148', 'lead_001') so
 *     flow handlers and journey selectors can target them deterministically.
 *   - Relations: subOrders.salesOrderId, stages.subOrderId, leads.clientId,
 *     etc. — composed so referential integrity holds at seed time.
 *   - This file is purely data + a single seed function. No side effects.
 */
(function () {
  'use strict';

  // ---------------------------------------------------------------------------
  // Date helpers — anchor to a fixed "today" so the demo is reproducible.
  // ---------------------------------------------------------------------------
  const TODAY = new Date('2026-01-28T09:00:00Z');

  function daysFromToday(n) {
    const d = new Date(TODAY);
    d.setUTCDate(d.getUTCDate() + n);
    return d.toISOString();
  }

  function hoursFromToday(n) {
    const d = new Date(TODAY);
    d.setUTCHours(d.getUTCHours() + n);
    return d.toISOString();
  }

  // ---------------------------------------------------------------------------
  // Vendors (15) — mix of medical, attestation, visa stamping, accounting,
  // legal, and KSA-side providers. Names match the brand preamble.
  // ---------------------------------------------------------------------------
  const vendors = [
    { id: 'v_bab',    name: 'Bab Al Falah',              categories: ['Medical', 'Visa'],         contractEnd: '2026-12-31', isActive: true },
    { id: 'v_tmg',    name: 'Top Mark Global',           categories: ['Attestation', 'Legal'],    contractEnd: '2026-09-30', isActive: true },
    { id: 'v_baraa',  name: 'Baraa Global',              categories: ['Attestation'],             contractEnd: '2026-06-30', isActive: true },
    { id: 'v_twaiba', name: 'Twaiba',                    categories: ['Visa', 'Emirates ID'],     contractEnd: '2027-03-31', isActive: true },
    { id: 'v_wadi',   name: 'Wadi Ascent',               categories: ['Translation'],             contractEnd: '2026-08-31', isActive: true },
    { id: 'v_ahram',  name: 'Al-Ahram',                  categories: ['Translation', 'Attestation'], contractEnd: '2026-11-15', isActive: true },
    { id: 'v_maf',    name: 'MAF',                       categories: ['Insurance'],               contractEnd: '2026-12-31', isActive: true },
    { id: 'v_cosmo',  name: 'Cosmo',                     categories: ['Visa Stamping'],           contractEnd: '2026-10-31', isActive: true },
    { id: 'v_fort',   name: 'Fort Gate',                 categories: ['Visa', 'Mainland'],        contractEnd: '2026-07-31', isActive: true },
    { id: 'v_saqlain',name: 'Saqlain',                   categories: ['Documentation'],           contractEnd: '2026-05-31', isActive: true },
    { id: 'v_alyah',  name: 'Alyah',                     categories: ['Translation', 'Notary'],   contractEnd: '2026-09-15', isActive: true },
    { id: 'v_billi',  name: 'Billimoria',                categories: ['Tax', 'Audit', 'VAT'],     contractEnd: '2026-12-31', isActive: true },
    { id: 'v_west',   name: 'Western Valuers',           categories: ['Asset Valuation'],         contractEnd: '2026-08-31', isActive: true },
    { id: 'v_alt',    name: 'ALTAMIMI',                  categories: ['Legal Counsel'],           contractEnd: '2027-02-28', isActive: true },
    { id: 'v_best',   name: 'Best Attestation Services', categories: ['Attestation'],             contractEnd: '2026-04-30', isActive: true }
  ];

  // ---------------------------------------------------------------------------
  // Vendor items (30) — atomic priced services that compose into combos.
  // unitCost is what Arnifi pays the vendor; price is what's quoted to client.
  // ---------------------------------------------------------------------------
  const vendorItems = [
    // --- Attestation ---
    { id: 'vi_001', name: 'MOFA Attestation - Personal Documents', vendorId: 'v_best',  category: 'Attestation', currency: 'AED', unitCost: 280,  price: 450,  slaDays: '2-3',   jurisdiction: 'UAE', isActive: true },
    { id: 'vi_002', name: 'MEA Attestation',                       vendorId: 'v_tmg',   category: 'Attestation', currency: 'INR', unitCost: 4200, price: 6800, slaDays: '6-7',   jurisdiction: 'India', isActive: true },
    { id: 'vi_003', name: 'UAE Embassy Attestation',               vendorId: 'v_baraa', category: 'Attestation', currency: 'AED', unitCost: 320,  price: 520,  slaDays: '2-3',   jurisdiction: 'UAE', isActive: true },
    { id: 'vi_004', name: 'Notary Attestation - MOJ',              vendorId: 'v_alyah', category: 'Legal',       currency: 'AED', unitCost: 180,  price: 320,  slaDays: '1',     jurisdiction: 'UAE', isActive: true },
    { id: 'vi_005', name: 'Translation - Arabic (per page)',       vendorId: 'v_wadi',  category: 'Translation', currency: 'AED', unitCost: 35,   price: 75,   slaDays: '1',     jurisdiction: 'UAE', isActive: true },

    // --- Visa ---
    { id: 'vi_006', name: 'Entry Permit (eVisa)',                  vendorId: 'v_bab',   category: 'Visa',        currency: 'AED', unitCost: 920,  price: 1450, slaDays: '2-3',   jurisdiction: 'UAE', isActive: true },
    { id: 'vi_007', name: 'Status Change - Employee',              vendorId: 'v_cosmo', category: 'Visa',        currency: 'AED', unitCost: 640,  price: 980,  slaDays: '1-2',   jurisdiction: 'UAE', isActive: true },
    { id: 'vi_008', name: 'Medical Test (Bab Al Falah)',           vendorId: 'v_bab',   category: 'Medical',     currency: 'AED', unitCost: 385,  price: 580,  slaDays: '1',     jurisdiction: 'UAE', isActive: true },
    { id: 'vi_009', name: 'Biometrics',                            vendorId: 'v_twaiba',category: 'Visa',        currency: 'AED', unitCost: 220,  price: 380,  slaDays: '1',     jurisdiction: 'UAE', isActive: true },
    { id: 'vi_010', name: 'Visa Stamping - Employee (Cosmo)',      vendorId: 'v_cosmo', category: 'Visa',        currency: 'AED', unitCost: 480,  price: 760,  slaDays: '1',     jurisdiction: 'UAE', isActive: true },
    { id: 'vi_011', name: 'Emirates ID Application (Twaiba)',      vendorId: 'v_twaiba',category: 'Emirates ID', currency: 'AED', unitCost: 340,  price: 540,  slaDays: '4',     jurisdiction: 'UAE', isActive: true },

    // --- Company Setup ---
    { id: 'vi_012', name: 'IFZA Annual License Registration Fee', vendorId: null,      category: 'Company Setup', currency: 'AED', unitCost: 12500, price: 14800, slaDays: '4-5', jurisdiction: 'UAE', isActive: true, internal: true },
    { id: 'vi_013', name: 'RAKEZ License Registration',           vendorId: null,      category: 'Company Setup', currency: 'AED', unitCost: 11800, price: 14000, slaDays: '6-7', jurisdiction: 'UAE', isActive: true, internal: true },
    { id: 'vi_014', name: 'SHAMS Standard License',               vendorId: null,      category: 'Company Setup', currency: 'AED', unitCost: 10500, price: 12500, slaDays: '4-5', jurisdiction: 'UAE', isActive: true, internal: true },
    { id: 'vi_015', name: 'ANCFZ Business Registration',          vendorId: null,      category: 'Company Setup', currency: 'AED', unitCost: 13800, price: 16500, slaDays: '6-7', jurisdiction: 'UAE', isActive: true, internal: true },
    { id: 'vi_016', name: 'Dubai Mainland Activity License',      vendorId: 'v_fort',  category: 'Company Setup', currency: 'AED', unitCost: 14200, price: 17500, slaDays: '9-10', jurisdiction: 'UAE', isActive: true },
    { id: 'vi_017', name: 'DMCC License Setup',                   vendorId: null,      category: 'Company Setup', currency: 'AED', unitCost: 18500, price: 22500, slaDays: '6-7', jurisdiction: 'UAE', isActive: true, internal: true },
    { id: 'vi_018', name: 'MEYDAN FZ License',                    vendorId: null,      category: 'Company Setup', currency: 'AED', unitCost: 15800, price: 18900, slaDays: '4-5', jurisdiction: 'UAE', isActive: true, internal: true },
    { id: 'vi_019', name: 'JAFZA Trading License',                vendorId: null,      category: 'Company Setup', currency: 'AED', unitCost: 19500, price: 23800, slaDays: '9-10', jurisdiction: 'UAE', isActive: true, internal: true },
    { id: 'vi_020', name: 'ADGM SPV Setup',                       vendorId: null,      category: 'Company Setup', currency: 'AED', unitCost: 16200, price: 19800, slaDays: '6-7', jurisdiction: 'UAE', isActive: true, internal: true },

    // --- KSA ---
    { id: 'vi_021', name: 'IQAMA Issuance - Employment',          vendorId: 'v_saqlain', category: 'KSA',       currency: 'SAR', unitCost: 4200, price: 6500, slaDays: '4-5', jurisdiction: 'KSA', isActive: true },
    { id: 'vi_022', name: 'MISA Foreign Investment License',      vendorId: 'v_saqlain', category: 'KSA',       currency: 'SAR', unitCost: 28500, price: 38000, slaDays: '19-21', jurisdiction: 'KSA', isActive: true },
    { id: 'vi_023', name: 'GOSI Registration',                    vendorId: 'v_saqlain', category: 'KSA',       currency: 'SAR', unitCost: 1200, price: 2200, slaDays: '2-3', jurisdiction: 'KSA', isActive: true },

    // --- Legal ---
    { id: 'vi_024', name: 'Power of Attorney - MOJ Notary',       vendorId: 'v_alyah', category: 'Legal',       currency: 'AED', unitCost: 380,  price: 750,  slaDays: '1-2',   jurisdiction: 'UAE', isActive: true },
    { id: 'vi_025', name: 'NDA Drafting',                         vendorId: null,      category: 'Legal',       currency: 'AED', unitCost: 850,  price: 1500, slaDays: '2-3',   jurisdiction: 'UAE', isActive: true, internal: true },
    { id: 'vi_026', name: 'Service Agreement Drafting',           vendorId: null,      category: 'Legal',       currency: 'AED', unitCost: 1200, price: 2200, slaDays: '2-3',   jurisdiction: 'UAE', isActive: true, internal: true },
    { id: 'vi_027', name: 'Trade Mark Registration',              vendorId: 'v_alt',   category: 'Legal',       currency: 'AED', unitCost: 4500, price: 6800, slaDays: '25-28', jurisdiction: 'UAE', isActive: true },

    // --- Accounting ---
    { id: 'vi_028', name: 'VAT Filing - Small Company',           vendorId: 'v_billi', category: 'Accounting',  currency: 'AED', unitCost: 1800, price: 3200, slaDays: '4-5',   jurisdiction: 'UAE', isActive: true },
    { id: 'vi_029', name: 'Corporate Tax Filing - Small',         vendorId: 'v_billi', category: 'Accounting',  currency: 'AED', unitCost: 2400, price: 4200, slaDays: '4-5',   jurisdiction: 'UAE', isActive: true },
    { id: 'vi_030', name: 'Bookkeeping - Monthly Cycle',          vendorId: 'v_billi', category: 'Accounting',  currency: 'AED', unitCost: 1200, price: 2200, slaDays: '4-5',   jurisdiction: 'UAE', isActive: true }
  ];

  // ---------------------------------------------------------------------------
  // Stage templates (6) — reusable stage sequences. SLA is in days.
  // ---------------------------------------------------------------------------
  const stageTemplates = [
    {
      id: 'tpl_visa_outside', name: 'IFZA Employment Visa Outside', usedBy: 4,
      stages: [
        { name: 'Entry Permit (eVisa)',    sla: '2-3' },
        { name: 'Status Change',           sla: '1-2' },
        { name: 'Medical Test',            sla: '1'   },
        { name: 'Biometrics',              sla: '1'   },
        { name: 'Visa Stamping',           sla: '1'   },
        { name: 'Emirates ID Processing',  sla: '4'   }
      ]
    },
    {
      id: 'tpl_visa_inside', name: 'IFZA Employment Visa Inside', usedBy: 3,
      stages: [
        { name: 'Status Change',           sla: '1-2' },
        { name: 'Medical Test',            sla: '1'   },
        { name: 'Biometrics',              sla: '1'   },
        { name: 'Visa Stamping',           sla: '1'   },
        { name: 'Emirates ID Processing',  sla: '4'   }
      ]
    },
    {
      id: 'tpl_attestation_in_ae', name: 'Attestation India → UAE', usedBy: 2,
      stages: [
        { name: 'Notary Attestation',      sla: '1'   },
        { name: 'Home Department Attest.', sla: '2-3' },
        { name: 'MEA Attestation',         sla: '6-7' },
        { name: 'UAE Embassy Attestation', sla: '2-3' },
        { name: 'MOFA Attestation',        sla: '2-3' }
      ]
    },
    {
      id: 'tpl_liquidation_ded', name: 'Liquidation DED', usedBy: 1,
      stages: [
        { name: 'Liquidator Report',       sla: '4-5' },
        { name: 'Publication Notice',      sla: '19-21' },
        { name: 'Final Submission',        sla: '4-5' },
        { name: 'License Cancellation',    sla: '2-3' }
      ]
    },
    {
      id: 'tpl_company_setup', name: 'Company Setup Standard', usedBy: 5,
      stages: [
        { name: 'Application Submission',  sla: '1'   },
        { name: 'KYC',                     sla: '1-2' },
        { name: 'Initial Approval',        sla: '2-3' },
        { name: 'License Issuance',        sla: '4-5' }
      ]
    },
    {
      id: 'tpl_ksa_standard', name: 'KSA Service Standard', usedBy: 2,
      stages: [
        { name: 'Application Submission',  sla: '1'   },
        { name: 'Initial Approval',        sla: '4-5' },
        { name: 'License Issuance',        sla: '4-5' }
      ]
    }
  ];

  // ---------------------------------------------------------------------------
  // Services (10) — combos and atomics. Composition is the ordered list of
  // vendorItem ids that make up the service (sub-orders run in parallel).
  // computedSla is the MAX of items' SLAs (parallel rule), price is the sum.
  // ---------------------------------------------------------------------------
  const services = [
    { id: 'svc_001', name: 'IFZA Business License - 1 Visa - 1 Year', type: 'combo',  jurisdiction: 'IFZA',     currency: 'AED', stageTemplateId: 'tpl_visa_outside', composition: ['vi_012','vi_006','vi_007','vi_008','vi_009','vi_010','vi_011'], isActive: true },
    { id: 'svc_002', name: 'MEYDAN FZ Business License - 0 Visa',     type: 'atomic', jurisdiction: 'MEYDAN',   currency: 'AED', stageTemplateId: 'tpl_company_setup', composition: ['vi_018'], isActive: true },
    { id: 'svc_003', name: 'ADGM SPV - 0 Visa - 1 Year',              type: 'atomic', jurisdiction: 'ADGM',     currency: 'AED', stageTemplateId: 'tpl_company_setup', composition: ['vi_020'], isActive: true },
    { id: 'svc_004', name: 'RAKEZ Biz Saver Plus One - 1 Visa',       type: 'combo',  jurisdiction: 'RAKEZ',    currency: 'AED', stageTemplateId: 'tpl_visa_outside', composition: ['vi_013','vi_006','vi_007','vi_008','vi_009','vi_010','vi_011'], isActive: true },
    { id: 'svc_005', name: 'SHAMS Standard Package - 1 Visa',         type: 'combo',  jurisdiction: 'SHAMS',    currency: 'AED', stageTemplateId: 'tpl_visa_inside',  composition: ['vi_014','vi_007','vi_008','vi_009','vi_010','vi_011'], isActive: true },
    { id: 'svc_006', name: 'DMCC Jump Start Package',                 type: 'combo',  jurisdiction: 'DMCC',     currency: 'AED', stageTemplateId: 'tpl_company_setup', composition: ['vi_017','vi_006','vi_008','vi_010','vi_011'], isActive: true },
    { id: 'svc_007', name: 'ANCFZ Business License - 2 Visa - 1 Year',type: 'combo',  jurisdiction: 'ANCFZ',    currency: 'AED', stageTemplateId: 'tpl_visa_outside', composition: ['vi_015','vi_006','vi_006','vi_008','vi_008','vi_010','vi_010','vi_011','vi_011'], isActive: true },
    { id: 'svc_008', name: 'JAFZA Trading License - 0 Visa',          type: 'atomic', jurisdiction: 'JAFZA',    currency: 'AED', stageTemplateId: 'tpl_company_setup', composition: ['vi_019'], isActive: true },
    { id: 'svc_009', name: 'NDA Drafting',                            type: 'atomic', jurisdiction: 'UAE',      currency: 'AED', stageTemplateId: null,                composition: ['vi_025'], isActive: true },
    { id: 'svc_010', name: 'VAT Filing for Small Company',            type: 'atomic', jurisdiction: 'UAE',      currency: 'AED', stageTemplateId: null,                composition: ['vi_028'], isActive: true }
  ];

  // ---------------------------------------------------------------------------
  // Clients (20)
  // ---------------------------------------------------------------------------
  const clients = [
    { id: 'cl_techflow',     name: 'TechFlow LLC',               jurisdiction: 'IFZA',           nationality: 'Indian',    contactName: 'Aarav Sharma',     email: 'founder@techflow.io',     phone: '+971 50 442 8810' },
    { id: 'cl_mehta',        name: 'Mehta Holdings',             jurisdiction: 'DMCC',           nationality: 'Indian',    contactName: 'Rajiv Mehta',      email: 'rajiv@mehtaholdings.ae',  phone: '+971 55 218 4290' },
    { id: 'cl_almaktoum',    name: 'Al Maktoum Trading',         jurisdiction: 'KSA',            nationality: 'Saudi',     contactName: 'Faisal Al Maktoum',email: 'faisal@almaktoum.sa',     phone: '+966 50 318 4920' },
    { id: 'cl_olivia',       name: 'Olivia Carter Consulting',   jurisdiction: 'RAKEZ',          nationality: 'British',   contactName: 'Olivia Carter',    email: 'olivia@carterconsulting.uk', phone: '+44 7700 982 110' },
    { id: 'cl_noor',         name: 'Noor Capital',               jurisdiction: 'DMCC',           nationality: 'Emirati',   contactName: 'Noor Al Hashimi',  email: 'noor@noorcapital.ae',     phone: '+971 56 218 9412' },
    { id: 'cl_vivek',        name: 'Vivek Sethi & Associates',   jurisdiction: 'RAKEZ',          nationality: 'Indian',    contactName: 'Vivek Sethi',      email: 'vivek@sethipartners.com', phone: '+971 55 712 8240' },
    { id: 'cl_allen',        name: 'Allen Wake Studios',         jurisdiction: 'IFZA',           nationality: 'American',  contactName: 'Allen Wake',       email: 'allen@wakestudios.com',   phone: '+1 415 220 9100' },
    { id: 'cl_maliketh',     name: 'Maliketh Industries',        jurisdiction: 'Mainland UAE',   nationality: 'Indian',    contactName: 'Mahesh Iyer',      email: 'mahesh@maliketh.in',      phone: '+971 50 480 1240' },
    { id: 'cl_aurora',       name: 'Aurora Designs FZE',         jurisdiction: 'ANCFZ',          nationality: 'Egyptian',  contactName: 'Hala Saad',        email: 'hala@auroradesigns.ae',   phone: '+971 56 740 1100' },
    { id: 'cl_brightpath',   name: 'Bright Path Logistics',      jurisdiction: 'JAFZA',          nationality: 'Pakistani', contactName: 'Imran Qureshi',    email: 'imran@brightpath.ae',     phone: '+971 55 902 4180' },
    { id: 'cl_crescent',     name: 'Crescent Bay Capital',       jurisdiction: 'SHAMS',          nationality: 'Lebanese',  contactName: 'Karim Najjar',     email: 'karim@crescentbay.ae',    phone: '+971 50 290 8810' },
    { id: 'cl_falcon',       name: 'Falcon Heights Trading',     jurisdiction: 'Innovation City', nationality: 'Emirati',  contactName: 'Hessa Al Marri',   email: 'hessa@falconheights.ae',  phone: '+971 56 412 8290' },
    { id: 'cl_rohan',        name: 'Rohan Mehta Ventures',       jurisdiction: 'KSA',            nationality: 'Indian',    contactName: 'Rohan Mehta',      email: 'rohan@rmventures.in',     phone: '+966 53 184 2900' },
    { id: 'cl_saif',         name: 'Saif Al Suwaidi Holdings',   jurisdiction: 'DMCC',           nationality: 'Emirati',   contactName: 'Saif Al Suwaidi',  email: 'saif@suwaidiholdings.ae', phone: '+971 50 318 4040' },
    { id: 'cl_khaleej',      name: 'Khaleej Trading',            jurisdiction: 'Mainland UAE',   nationality: 'Iraqi',     contactName: 'Yousef Al Saadi',  email: 'yousef@khaleejtrading.ae',phone: '+971 55 401 3210' },
    { id: 'cl_nexus',        name: 'Nexus Group',                jurisdiction: 'IFZA',           nationality: 'British',   contactName: 'Owen Bennett',     email: 'owen@nexusgroup.uk',      phone: '+44 20 7946 0123' },
    { id: 'cl_pearl',        name: 'Pearl Coast Ventures',       jurisdiction: 'SHAMS',          nationality: 'Sri Lankan',contactName: 'Dilani Perera',    email: 'dilani@pearlcoast.ae',    phone: '+971 56 808 4400' },
    { id: 'cl_aria',         name: 'Aria Investments',           jurisdiction: 'ADGM',           nationality: 'Iranian',   contactName: 'Aria Sadeghi',     email: 'aria@ariainvestments.ae', phone: '+971 50 728 9012' },
    { id: 'cl_bluewave',     name: 'BlueWave Solutions',         jurisdiction: 'RAKEZ',          nationality: 'Filipino',  contactName: 'Marie Santos',     email: 'marie@bluewave.ae',       phone: '+971 56 102 4480' },
    { id: 'cl_sandvalley',   name: 'Sand Valley Ltd',            jurisdiction: 'KSA',            nationality: 'Saudi',     contactName: 'Khalid Al Otaibi', email: 'khalid@sandvalley.sa',    phone: '+966 56 408 1240' }
  ];

  // ---------------------------------------------------------------------------
  // Staff (12) — internal users. The currentUser default is Ripon Islam (Ops
  // Exec); any persona switch should update appState.currentUser to a row
  // from this array.
  // ---------------------------------------------------------------------------
  const staff = [
    { id: 'u_ri', name: 'Ripon Islam',        role: 'Operations Executive',     persona: 'ops-exec',    avatar: 'RI', color: '#1E1B4B' },
    { id: 'u_ps', name: 'Priyanka Sharma',    role: 'Service Operations Manager', persona: 'svc-ops-mgr', avatar: 'PS', color: '#1E1B4B' },
    { id: 'u_ah', name: 'Ahmed Hassan',       role: 'Operations Executive',     persona: 'ops-exec',    avatar: 'AH', color: '#047857' },
    { id: 'u_sk', name: 'Sana Khan',          role: 'Sales Executive',          persona: 'sales-exec',  avatar: 'SK', color: '#BE185D' },
    { id: 'u_vj', name: 'Vikram Joshi',       role: 'Operations Manager',       persona: 'ops-mgr',     avatar: 'VJ', color: '#4338CA' },
    { id: 'u_lr', name: 'Layla Rahman',       role: 'Visa Executive',           persona: 'visa-exec',   avatar: 'LR', color: '#0E7490' },
    { id: 'u_km', name: 'Karthik Menon',      role: 'Legal Executive',          persona: 'legal-exec',  avatar: 'KM', color: '#6B21A8' },
    { id: 'u_fa', name: 'Fatima Al Bloushi',  role: 'Director of Operations',   persona: 'top-mgmt',    avatar: 'FA', color: '#1F2937' },
    { id: 'u_ap', name: 'Anya Patel',         role: 'Sales Executive',          persona: 'sales-exec',  avatar: 'AP', color: '#B45309' },
    { id: 'u_os', name: 'Omar Sheikh',        role: 'Sales Executive',          persona: 'sales-exec',  avatar: 'OS', color: '#6B21A8' },
    { id: 'u_rk', name: 'Rajesh Kumar',       role: 'Finance Executive',        persona: 'fin-exec',    avatar: 'RK', color: '#B45309' },
    { id: 'u_ma', name: 'Mira Al Zaabi',      role: 'Finance Executive',        persona: 'fin-exec',    avatar: 'MA', color: '#065F46' }
  ];

  // ---------------------------------------------------------------------------
  // Leads (12) — distributed across pipeline stages. Brief calls for 12 with
  // some at-risk markers. Each lead has a clientId, assigned salesPocId, age,
  // estimated value, service interest, source, and required-fields checklist.
  // ---------------------------------------------------------------------------
  const leads = [
    // --- New (3) ---
    { id: 'lead_001', clientId: 'cl_techflow',  stage: 'new',         salesPocId: 'u_sk', source: 'Inbound Website', serviceInterest: 'IFZA 1 Visa Package', estValue: 21450, currency: 'AED', createdAt: daysFromToday(-1), ageDays: 1,  required: { contactName: true, email: true, phone: true, nationality: true, serviceInterest: true, passport: false, addressProof: false } },
    { id: 'lead_002', clientId: 'cl_olivia',    stage: 'new',         salesPocId: 'u_sk', source: 'Referral',         serviceInterest: 'RAKEZ 1 Visa',         estValue: 15800, currency: 'AED', createdAt: hoursFromToday(-12), ageDays: 0, required: { contactName: true, email: true, phone: true, nationality: true, serviceInterest: true, passport: false, addressProof: false } },
    { id: 'lead_003', clientId: 'cl_brightpath',stage: 'new',         salesPocId: 'u_ap', source: 'Direct',           serviceInterest: 'JAFZA Trading License', estValue: 23800, currency: 'AED', createdAt: hoursFromToday(-4),  ageDays: 0, required: { contactName: true, email: true, phone: true, nationality: false, serviceInterest: true, passport: false, addressProof: false } },

    // --- Contacted (4) ---
    { id: 'lead_004', clientId: 'cl_crescent',  stage: 'contacted',   salesPocId: 'u_sk', source: 'Marketing campaign', serviceInterest: 'SHAMS Standard',     estValue: 17900, currency: 'AED', createdAt: daysFromToday(-3), ageDays: 3, required: { contactName: true, email: true, phone: true, nationality: true,  serviceInterest: true, passport: false, addressProof: false } },
    { id: 'lead_005', clientId: 'cl_falcon',    stage: 'contacted',   salesPocId: 'u_ap', source: 'Inbound Website',    serviceInterest: 'Innovation City Seed', estValue: 19950, currency: 'AED', createdAt: daysFromToday(-2), ageDays: 2, required: { contactName: true, email: true, phone: true, nationality: true,  serviceInterest: true, passport: false, addressProof: false } },
    { id: 'lead_006', clientId: 'cl_vivek',     stage: 'contacted',   salesPocId: 'u_os', source: 'Referral',           serviceInterest: 'RAKEZ Biz Saver',    estValue: 14650, currency: 'AED', createdAt: daysFromToday(-4), ageDays: 4, required: { contactName: true, email: true, phone: true, nationality: true,  serviceInterest: true, passport: true,  addressProof: false } },
    { id: 'lead_007', clientId: 'cl_maliketh',  stage: 'contacted',   salesPocId: 'u_sk', source: 'Direct',             serviceInterest: 'Mainland License',   estValue: 28400, currency: 'AED', createdAt: daysFromToday(-2), ageDays: 2, required: { contactName: true, email: true, phone: true, nationality: true,  serviceInterest: true, passport: false, addressProof: false } },

    // --- Qualified (2) ---
    { id: 'lead_008', clientId: 'cl_mehta',     stage: 'qualified',   salesPocId: 'u_sk', source: 'Referral - Allen Wake', serviceInterest: 'IFZA 1 Visa',     estValue: 21450, currency: 'AED', createdAt: daysFromToday(-14), ageDays: 14, required: { contactName: true, email: true, phone: true, nationality: true, serviceInterest: true, passport: false, addressProof: false } },
    { id: 'lead_009', clientId: 'cl_aurora',    stage: 'qualified',   salesPocId: 'u_ap', source: 'Marketing campaign', serviceInterest: 'ANCFZ 2 Visa',       estValue: 38750, currency: 'AED', createdAt: daysFromToday(-9),  ageDays: 9, required: { contactName: true, email: true, phone: true, nationality: true, serviceInterest: true, passport: true,  addressProof: false } },

    // --- Quote sent (3) ---
    { id: 'lead_010', clientId: 'cl_allen',     stage: 'quote_sent',  salesPocId: 'u_sk', source: 'Inbound Website',    serviceInterest: 'IFZA 1 Visa',        estValue: 21450, currency: 'AED', createdAt: daysFromToday(-7),  ageDays: 7, atRisk: true,  estimateId: 'EST-00033', estimateAmount: 21450, required: { contactName: true, email: true, phone: true, nationality: true, serviceInterest: true, passport: true, addressProof: true } },
    { id: 'lead_011', clientId: 'cl_noor',      stage: 'quote_sent',  salesPocId: 'u_sk', source: 'Direct',             serviceInterest: 'DMCC Jump Start',     estValue: 32500, currency: 'AED', createdAt: daysFromToday(-3),  ageDays: 3, estimateId: 'EST-00034', estimateAmount: 32500, required: { contactName: true, email: true, phone: true, nationality: true, serviceInterest: true, passport: true, addressProof: false } },
    { id: 'lead_012', clientId: 'cl_almaktoum', stage: 'quote_sent',  salesPocId: 'u_os', source: 'Referral',           serviceInterest: 'MISA + IQAMA',        estValue: 45000, currency: 'SAR', createdAt: daysFromToday(-2),  ageDays: 2, estimateId: 'EST-00035', estimateAmount: 45000, required: { contactName: true, email: true, phone: true, nationality: true, serviceInterest: true, passport: true, addressProof: false } }
  ];

  // ---------------------------------------------------------------------------
  // Sales orders (5) — orders that already came from prior won leads. The
  // marquee one is SO-00148 (TechFlow LLC) which carries the breached stage.
  // ---------------------------------------------------------------------------
  const salesOrders = [
    { id: 'SO-00148', clientId: 'cl_techflow',  serviceId: 'svc_001', amount: 21450, currency: 'AED', orderDate: daysFromToday(-10), originalEta: daysFromToday(15),  projectedEta: daysFromToday(17),  status: 'in_progress', orderType: 'client-facing', priority: 'standard', salesPocId: 'u_sk', opsPocId: 'u_ri', notes: 'Client wants license issued before Feb 5. Series A meeting; needs documents for due diligence. Visa for founder (in India). Outside-country processing.' },
    { id: 'SO-00149', clientId: 'cl_maliketh',  serviceId: 'svc_002', amount: 28400, currency: 'AED', orderDate: daysFromToday(-7),  originalEta: daysFromToday(9),   projectedEta: daysFromToday(9),   status: 'in_progress', orderType: 'client-facing', priority: 'standard', salesPocId: 'u_ap', opsPocId: 'u_ah', notes: 'Mainland license, no visas requested.' },
    { id: 'SO-00150', clientId: 'cl_crescent',  serviceId: 'svc_005', amount: 17900, currency: 'AED', orderDate: daysFromToday(-12), originalEta: daysFromToday(2),   projectedEta: daysFromToday(2),   status: 'in_progress', orderType: 'client-facing', priority: 'standard', salesPocId: 'u_sk', opsPocId: 'u_ri', notes: 'Standard SHAMS package. On track.' },
    { id: 'SO-00151', clientId: 'cl_vivek',     serviceId: 'svc_010', amount:  4200, currency: 'AED', orderDate: daysFromToday(-3),  originalEta: daysFromToday(5),   projectedEta: daysFromToday(5),   status: 'in_progress', orderType: 'client-facing', priority: 'standard', salesPocId: 'u_os', opsPocId: 'u_ri', notes: 'Recurring monthly VAT filing.' },
    { id: 'SO-00152', clientId: 'cl_falcon',    serviceId: 'svc_006', amount: 19950, currency: 'AED', orderDate: daysFromToday(-25), originalEta: daysFromToday(-3),  projectedEta: daysFromToday(-3),  status: 'completed',   orderType: 'client-facing', priority: 'standard', salesPocId: 'u_sk', opsPocId: 'u_ah', notes: 'Closed and delivered.' }
  ];

  // ---------------------------------------------------------------------------
  // Sub-orders — children of sales orders. Run in parallel within their parent.
  // Each has a name, status, vendorId (if applicable), and computed sla bucket.
  // ---------------------------------------------------------------------------
  const subOrders = [
    // SO-00148 (TechFlow) — 6 sub-orders (matches 26 Order Detail layout)
    { id: 'sub_148_1', salesOrderId: 'SO-00148', seq: 1, name: 'IFZA Annual License Registration Fee', status: 'completed', vendorId: null,        completedAt: daysFromToday(-8) },
    { id: 'sub_148_2', salesOrderId: 'SO-00148', seq: 2, name: 'Visa Allocation',                       status: 'completed', vendorId: null,        completedAt: daysFromToday(-7) },
    { id: 'sub_148_3', salesOrderId: 'SO-00148', seq: 3, name: 'Immigration Card',                      status: 'completed', vendorId: null,        completedAt: daysFromToday(-6) },
    { id: 'sub_148_4', salesOrderId: 'SO-00148', seq: 4, name: 'IFZA Employment Visa Outside',          status: 'in_progress', vendorId: null,      slaBucket: 'breached' },
    { id: 'sub_148_5', salesOrderId: 'SO-00148', seq: 5, name: 'Medical Test (Standalone)',             status: 'pending',     vendorId: 'v_bab',   slaBucket: 'at_risk_today' },
    { id: 'sub_148_6', salesOrderId: 'SO-00148', seq: 6, name: 'Emirates ID Application',               status: 'pending',     vendorId: 'v_twaiba' },
    // SO-00149 (Maliketh)
    { id: 'sub_149_1', salesOrderId: 'SO-00149', seq: 1, name: 'Mainland License Setup',                status: 'in_progress', vendorId: 'v_fort',  slaBucket: 'on_track' },
    { id: 'sub_149_2', salesOrderId: 'SO-00149', seq: 2, name: 'Notary Attestation',                    status: 'pending',     vendorId: 'v_alyah' },
    // SO-00150 (Crescent Bay)
    { id: 'sub_150_1', salesOrderId: 'SO-00150', seq: 1, name: 'SHAMS License Issuance',                status: 'completed',   vendorId: null,      completedAt: daysFromToday(-5) },
    { id: 'sub_150_2', salesOrderId: 'SO-00150', seq: 2, name: 'Employment Visa Inside',                status: 'in_progress', vendorId: null,      slaBucket: 'at_risk_today' },
    { id: 'sub_150_3', salesOrderId: 'SO-00150', seq: 3, name: 'Emirates ID',                           status: 'pending',     vendorId: 'v_twaiba' },
    // SO-00151 (Vivek)
    { id: 'sub_151_1', salesOrderId: 'SO-00151', seq: 1, name: 'VAT Filing Q4 2025',                    status: 'in_progress', vendorId: 'v_billi', slaBucket: 'on_track' },
    // SO-00152 (Falcon Heights — completed)
    { id: 'sub_152_1', salesOrderId: 'SO-00152', seq: 1, name: 'Innovation City License Seed',          status: 'completed',   vendorId: null,      completedAt: daysFromToday(-5) },
    { id: 'sub_152_2', salesOrderId: 'SO-00152', seq: 2, name: 'Employment Visa',                       status: 'completed',   vendorId: 'v_cosmo', completedAt: daysFromToday(-3) }
  ];

  // ---------------------------------------------------------------------------
  // Stages — children of sub-orders, run sequentially. ~50 stages with mixed
  // states distributed to drive the My Stages grouping (Breached / At Risk /
  // On Track / Blocked / Ready / Completed Today).
  // ---------------------------------------------------------------------------
  const stages = [
    // ===== SO-00148 sub_148_4 (IFZA Visa Outside) — the marquee 6-stage flow
    { id: 'stg_148_4_1', subOrderId: 'sub_148_4', seq: 1, name: 'Entry Permit (eVisa)',     vendorItemId: 'vi_006', vendorId: 'v_bab',   assigneeId: 'u_ri', status: 'completed',   completedAt: daysFromToday(-8) },
    { id: 'stg_148_4_2', subOrderId: 'sub_148_4', seq: 2, name: 'Status Change',            vendorItemId: 'vi_007', vendorId: 'v_cosmo', assigneeId: 'u_ri', status: 'completed',   completedAt: daysFromToday(-6) },
    { id: 'stg_148_4_3', subOrderId: 'sub_148_4', seq: 3, name: 'Medical Test',             vendorItemId: 'vi_008', vendorId: 'v_bab',   assigneeId: 'u_ri', status: 'in_progress', slaBucket: 'breached', startedAt: daysFromToday(-5), deadline: daysFromToday(-4), overdueText: '2d 4h overdue' },
    { id: 'stg_148_4_4', subOrderId: 'sub_148_4', seq: 4, name: 'Biometrics',               vendorItemId: 'vi_009', vendorId: 'v_twaiba',assigneeId: 'u_ri', status: 'blocked',     blockedReason: 'Waiting on Stage 3 (Medical Test)' },
    { id: 'stg_148_4_5', subOrderId: 'sub_148_4', seq: 5, name: 'Visa Stamping',            vendorItemId: 'vi_010', vendorId: 'v_cosmo', assigneeId: 'u_ri', status: 'pending' },
    { id: 'stg_148_4_6', subOrderId: 'sub_148_4', seq: 6, name: 'Emirates ID Processing',   vendorItemId: 'vi_011', vendorId: 'v_twaiba',assigneeId: 'u_ri', status: 'pending' },

    // ===== SO-00149 sub_149_1 (Mainland License)
    { id: 'stg_149_1_1', subOrderId: 'sub_149_1', seq: 1, name: 'Application Submission',   vendorItemId: 'vi_016', vendorId: 'v_fort',  assigneeId: 'u_ah', status: 'completed',   completedAt: daysFromToday(-5) },
    { id: 'stg_149_1_2', subOrderId: 'sub_149_1', seq: 2, name: 'KYC',                      vendorItemId: 'vi_016', vendorId: 'v_fort',  assigneeId: 'u_ah', status: 'completed',   completedAt: daysFromToday(-4) },
    { id: 'stg_149_1_3', subOrderId: 'sub_149_1', seq: 3, name: 'Initial Approval',         vendorItemId: 'vi_016', vendorId: null,      assigneeId: 'u_ah', status: 'in_progress', slaBucket: 'at_risk_week', startedAt: daysFromToday(-1), deadline: daysFromToday(3) },
    { id: 'stg_149_1_4', subOrderId: 'sub_149_1', seq: 4, name: 'License Issuance',         vendorItemId: 'vi_016', vendorId: null,      assigneeId: 'u_ah', status: 'pending' },

    // ===== Other breached / at-risk stages spread across orders
    { id: 'stg_X_001', subOrderId: 'sub_148_5', seq: 1, name: 'Medical Test',                vendorItemId: 'vi_008', vendorId: 'v_bab',    assigneeId: 'u_ri', status: 'in_progress', slaBucket: 'at_risk_today', startedAt: daysFromToday(0), deadline: hoursFromToday(3), overdueText: '3h left' },
    { id: 'stg_X_002', subOrderId: 'sub_150_2', seq: 1, name: 'Visa Stamping',               vendorItemId: 'vi_010', vendorId: 'v_cosmo',  assigneeId: 'u_ri', status: 'in_progress', slaBucket: 'at_risk_today', startedAt: hoursFromToday(-12), deadline: hoursFromToday(4), overdueText: '4h left', clientId: 'cl_olivia' },
    { id: 'stg_X_003', subOrderId: 'sub_150_2', seq: 2, name: 'Biometrics',                  vendorItemId: 'vi_009', vendorId: 'v_twaiba', assigneeId: 'u_lr', status: 'in_progress', slaBucket: 'at_risk_today', startedAt: hoursFromToday(-6),  deadline: hoursFromToday(6), overdueText: '6h left', clientId: 'cl_vivek' },
    { id: 'stg_X_004', subOrderId: 'sub_150_3', seq: 1, name: 'Emirates ID Processing',      vendorItemId: 'vi_011', vendorId: 'v_twaiba', assigneeId: 'u_ri', status: 'in_progress', slaBucket: 'at_risk_today', deadline: daysFromToday(1), overdueText: 'Tomorrow 10am', clientId: 'cl_noor' },
    { id: 'stg_X_005', subOrderId: 'sub_150_2', seq: 3, name: 'Entry Permit (eVisa)',        vendorItemId: 'vi_006', vendorId: 'v_bab',    assigneeId: 'u_lr', status: 'in_progress', slaBucket: 'at_risk_today', deadline: daysFromToday(1), overdueText: 'Tomorrow 5pm', clientId: 'cl_aurora' },

    // Breach #2 — Mehta MEA Attestation
    { id: 'stg_X_010', subOrderId: 'sub_148_6', seq: 1, name: 'MEA Attestation',             vendorItemId: 'vi_002', vendorId: 'v_tmg',    assigneeId: 'u_ah', status: 'in_progress', slaBucket: 'breached', startedAt: daysFromToday(-9), deadline: daysFromToday(-1), overdueText: '1d overdue', clientId: 'cl_mehta' },

    // Breach #3 — Al Maktoum License Issuance
    { id: 'stg_X_011', subOrderId: 'sub_149_1', seq: 5, name: 'License Issuance',            vendorItemId: 'vi_018', vendorId: null,       assigneeId: 'u_ri', status: 'in_progress', slaBucket: 'breached', startedAt: daysFromToday(-7), deadline: daysFromToday(-3), overdueText: '3d overdue', clientId: 'cl_almaktoum' },

    // ===== At Risk This Week (3 representative)
    { id: 'stg_X_020', subOrderId: 'sub_150_2', seq: 4, name: 'Status Change',               vendorItemId: 'vi_007', vendorId: 'v_cosmo',  assigneeId: 'u_ri', status: 'in_progress', slaBucket: 'at_risk_week', deadline: daysFromToday(2), overdueText: '2d left', clientId: 'cl_allen' },
    { id: 'stg_X_021', subOrderId: 'sub_148_6', seq: 2, name: 'Notary Attestation',          vendorItemId: 'vi_004', vendorId: 'v_tmg',    assigneeId: 'u_ah', status: 'in_progress', slaBucket: 'at_risk_week', deadline: daysFromToday(3), overdueText: '3d left', clientId: 'cl_maliketh' },
    { id: 'stg_X_022', subOrderId: 'sub_149_1', seq: 6, name: 'Initial Approval',            vendorItemId: 'vi_016', vendorId: null,       assigneeId: 'u_ri', status: 'in_progress', slaBucket: 'at_risk_week', deadline: daysFromToday(4), overdueText: '4d left', clientId: 'cl_brightpath' },

    // ===== On Track (3 representative + the rest implied by + 12 more link)
    { id: 'stg_X_030', subOrderId: 'sub_150_2', seq: 5, name: 'Visa Stamping',               vendorItemId: 'vi_010', vendorId: 'v_cosmo',  assigneeId: 'u_ri', status: 'in_progress', slaBucket: 'on_track', deadline: daysFromToday(5), overdueText: '5d left', clientId: 'cl_crescent' },
    { id: 'stg_X_031', subOrderId: 'sub_148_3', seq: 1, name: 'Application Submission',      vendorItemId: 'vi_019', vendorId: null,       assigneeId: 'u_ri', status: 'in_progress', slaBucket: 'on_track', deadline: daysFromToday(6), overdueText: '6d left', clientId: 'cl_falcon' },
    { id: 'stg_X_032', subOrderId: 'sub_151_1', seq: 1, name: 'VAT Filing for Small Company',vendorItemId: 'vi_028', vendorId: 'v_billi',  assigneeId: 'u_ri', status: 'in_progress', slaBucket: 'on_track', deadline: daysFromToday(1), overdueText: '1d left', clientId: 'cl_techflow' },

    // ===== Blocked (3)
    { id: 'stg_X_040', subOrderId: 'sub_150_2', seq: 6, name: 'Visa Stamping',               vendorItemId: 'vi_010', vendorId: 'v_cosmo',  assigneeId: 'u_ri', status: 'blocked', blockedReason: 'Biometrics not complete', clientId: 'cl_olivia' },
    { id: 'stg_X_041', subOrderId: 'sub_150_3', seq: 2, name: 'Emirates ID',                 vendorItemId: 'vi_011', vendorId: 'v_twaiba', assigneeId: 'u_ri', status: 'blocked', blockedReason: 'Visa Stamping not complete', clientId: 'cl_noor' },
    { id: 'stg_X_042', subOrderId: 'sub_148_6', seq: 3, name: 'Final Submission',            vendorItemId: 'vi_004', vendorId: 'v_tmg',    assigneeId: 'u_ri', status: 'blocked', blockedReason: 'Awaiting client signature', clientId: 'cl_mehta' },

    // ===== Ready to Start (3)
    { id: 'stg_X_050', subOrderId: 'sub_148_6', seq: 4, name: 'Entry Permit (eVisa)',        vendorItemId: 'vi_006', vendorId: null,       assigneeId: 'u_ri', status: 'ready', clientId: 'cl_brightpath' },
    { id: 'stg_X_051', subOrderId: 'sub_148_6', seq: 5, name: 'Notary Attestation',          vendorItemId: 'vi_004', vendorId: null,       assigneeId: 'u_ri', status: 'ready' },
    { id: 'stg_X_052', subOrderId: 'sub_151_1', seq: 2, name: 'VAT Registration',            vendorItemId: 'vi_028', vendorId: 'v_billi',  assigneeId: 'u_ri', status: 'ready', clientId: 'cl_maliketh' },

    // ===== Completed Today (4 sample)
    { id: 'stg_X_060', subOrderId: 'sub_148_4', seq: 7, name: 'Document Upload',             vendorItemId: null,     vendorId: null,       assigneeId: 'u_ri', status: 'completed', completedAt: hoursFromToday(-2), clientId: 'cl_techflow' },
    { id: 'stg_X_061', subOrderId: 'sub_149_1', seq: 7, name: 'Application Submission',      vendorItemId: 'vi_016', vendorId: null,       assigneeId: 'u_ri', status: 'completed', completedAt: hoursFromToday(-4), clientId: 'cl_brightpath' },
    { id: 'stg_X_062', subOrderId: 'sub_150_1', seq: 1, name: 'KYC',                         vendorItemId: 'vi_014', vendorId: null,       assigneeId: 'u_ri', status: 'completed', completedAt: hoursFromToday(-6) },
    { id: 'stg_X_063', subOrderId: 'sub_150_2', seq: 7, name: 'Final Document Issuance',     vendorItemId: null,     vendorId: null,       assigneeId: 'u_ri', status: 'completed', completedAt: hoursFromToday(-1) }
  ];

  // ---------------------------------------------------------------------------
  // Invoices, Proformas, Cash Collections — finance side
  // ---------------------------------------------------------------------------
  const invoices = [
    { id: 'INV-00118', salesOrderId: 'SO-00148', clientId: 'cl_techflow', amount: 21450, currency: 'AED', status: 'awaiting_payment', dueDate: daysFromToday(2),  createdAt: daysFromToday(-10) },
    { id: 'INV-00109', salesOrderId: 'SO-00149', clientId: 'cl_mehta',    amount: 24200, currency: 'AED', status: 'overdue',          dueDate: daysFromToday(-5), createdAt: daysFromToday(-15), assigneeId: 'u_rk' },
    { id: 'INV-00110', salesOrderId: 'SO-00150', clientId: 'cl_noor',     amount: 32500, currency: 'AED', status: 'reconciled',       dueDate: daysFromToday(-6), createdAt: daysFromToday(-20), reconciledAt: daysFromToday(-5) },
    { id: 'INV-00115', salesOrderId: 'SO-00150', clientId: 'cl_aurora',   amount: 38750, currency: 'AED', status: 'awaiting_payment', dueDate: daysFromToday(11), createdAt: daysFromToday(-3) },
    { id: 'INV-00121', salesOrderId: 'SO-00150', clientId: 'cl_crescent', amount:  8400, currency: 'AED', status: 'draft',            dueDate: daysFromToday(7),  createdAt: daysFromToday(-3), notSent: true }
  ];

  const proformaInvoices = [
    { id: 'PI-00021', salesOrderId: 'SO-00148', clientId: 'cl_techflow', amount: 21450, currency: 'AED', status: 'paid',             sentAt: daysFromToday(-10), paidAt: daysFromToday(-10) },
    { id: 'PI-00033', salesOrderId: null,        clientId: 'cl_allen',    amount: 18750, currency: 'AED', status: 'paid',             sentAt: daysFromToday(-5),  paidAt: daysFromToday(-4) },
    { id: 'PI-00029', salesOrderId: null,        clientId: 'cl_mehta',    amount: 12200, currency: 'AED', status: 'awaiting_payment', sentAt: daysFromToday(-8) },
    { id: 'PI-00031', salesOrderId: null,        clientId: 'cl_aurora',   amount: 11400, currency: 'AED', status: 'awaiting_payment', sentAt: daysFromToday(-9) },
    { id: 'PI-00037', salesOrderId: null,        clientId: 'cl_rohan',    amount: 18500, currency: 'SAR', status: 'paid',             sentAt: daysFromToday(-2),  paidAt: daysFromToday(-1) }
  ];

  const cashCollections = [
    { id: 'CCR-00037', amount: 12300, currency: 'AED', receivedAt: daysFromToday(-6), bankRef: '4456-2231', status: 'orphan',     matchedToId: null },
    { id: 'CCR-00038', amount: 18500, currency: 'AED', receivedAt: daysFromToday(-4), bankRef: '4456-3318', status: 'orphan',     matchedToId: null },
    { id: 'CCR-00035', amount: 21450, currency: 'AED', receivedAt: daysFromToday(-10), bankRef: '4456-1098', status: 'matched',   matchedToId: 'PI-00021' },
    { id: 'CCR-00036', amount: 18750, currency: 'AED', receivedAt: daysFromToday(-4), bankRef: '4456-2987',  status: 'matched',   matchedToId: 'PI-00033' }
  ];

  // ---------------------------------------------------------------------------
  // Escalations (8) — surfaces in Leadership Console + Top Mgmt audit trail
  // ---------------------------------------------------------------------------
  const escalations = [
    { id: 'ESC-00041', severity: 'critical', title: 'Vendor Bab Al Falah unresponsive — 5 days, 3 follow-ups',          ownerId: 'u_vj', ageDays: 5, status: 'action_needed', affectedOrders: ['SO-00148','SO-00150'], createdAt: daysFromToday(-5) },
    { id: 'ESC-00042', severity: 'critical', title: 'Client TechFlow LLC threatening cancellation',                       ownerId: 'u_sk', ageDays: 2, status: 'action_needed', affectedOrders: ['SO-00148'],            createdAt: daysFromToday(-2) },
    { id: 'ESC-00043', severity: 'critical', title: 'Compliance breach risk on Olivia Carter file — Emirates ID conflict', ownerId: 'u_km', ageDays: 1, status: 'in_review',     affectedOrders: ['SO-00150'],            createdAt: daysFromToday(-1) },
    { id: 'ESC-00044', severity: 'warning',  title: 'Allen Wake Studios — handoff disputed by Visa team',                  ownerId: 'u_lr', ageDays: 2, status: 'aging',          affectedOrders: [],                       createdAt: daysFromToday(-2) },
    { id: 'ESC-00045', severity: 'warning',  title: '2 orphaned Cash Collections — Finance investigating',                 ownerId: 'u_ma', ageDays: 0, status: 'in_review',     affectedOrders: [],                       createdAt: hoursFromToday(-18) },
    { id: 'ESC-00046', severity: 'warning',  title: 'Mehta Holdings — overdue invoice, threatening service pause',         ownerId: 'u_rk', ageDays: 3, status: 'aging',          affectedOrders: ['SO-00149'],            createdAt: daysFromToday(-3) },
    { id: 'ESC-00047', severity: 'warning',  title: 'Workload imbalance — Sana Khan at 11 stages, capacity exceeded',      ownerId: 'u_vj', ageDays: 0, status: 'in_review',     affectedOrders: [],                       createdAt: hoursFromToday(-6) },
    { id: 'ESC-00048', severity: 'warning',  title: 'Vivek Sethi VAT exception — input VAT mismatch flagged by Billimoria',ownerId: 'u_ma', ageDays: 1, status: 'in_review',     affectedOrders: ['SO-00151'],            createdAt: daysFromToday(-1) }
  ];

  // ---------------------------------------------------------------------------
  // Visa orders (12) + Passports (8) — drive files 17/18/19
  // ---------------------------------------------------------------------------
  const visaOrders = [
    { id: 'VO-00031', clientId: 'cl_techflow',  type: 'employment_outside', visaHolder: 'Aarav Sharma',     status: 'breached',  jurisdiction: 'IFZA', salesPocId: 'u_sk', visaPocId: 'u_lr', infoComplete: false },
    { id: 'VO-00032', clientId: 'cl_olivia',    type: 'employment_inside',  visaHolder: 'Olivia Carter',    status: 'at_risk',   jurisdiction: 'IFZA', salesPocId: 'u_sk', visaPocId: 'u_lr', infoComplete: true },
    { id: 'VO-00033', clientId: 'cl_vivek',     type: 'employment_outside', visaHolder: 'Vivek Sethi',      status: 'at_risk',   jurisdiction: 'RAKEZ',salesPocId: 'u_os', visaPocId: 'u_lr', infoComplete: true },
    { id: 'VO-00034', clientId: 'cl_noor',      type: 'employment_inside',  visaHolder: 'Noor Al Hashimi',  status: 'at_risk',   jurisdiction: 'Mainland UAE', salesPocId: 'u_sk', visaPocId: 'u_lr', infoComplete: true },
    { id: 'VO-00035', clientId: 'cl_aurora',    type: 'employment_outside', visaHolder: 'Hala Saad',        status: 'at_risk',   jurisdiction: 'ANCFZ',salesPocId: 'u_ap', visaPocId: 'u_lr', infoComplete: false },
    { id: 'VO-00036', clientId: 'cl_crescent',  type: 'employment_inside',  visaHolder: 'Karim Najjar',     status: 'on_track',  jurisdiction: 'SHAMS',salesPocId: 'u_sk', visaPocId: 'u_lr', infoComplete: true },
    { id: 'VO-00037', clientId: 'cl_allen',     type: 'investor',           visaHolder: 'Allen Wake',       status: 'on_track',  jurisdiction: 'IFZA', salesPocId: 'u_sk', visaPocId: 'u_lr', infoComplete: true },
    { id: 'VO-00038', clientId: 'cl_mehta',     type: 'investor',           visaHolder: 'Rajiv Mehta',      status: 'on_track',  jurisdiction: 'DMCC', salesPocId: 'u_sk', visaPocId: 'u_lr', infoComplete: true },
    { id: 'VO-00039', clientId: 'cl_almaktoum', type: 'iqama',              visaHolder: 'Faisal Al Maktoum',status: 'renewal',   jurisdiction: 'KSA',  salesPocId: 'u_os', visaPocId: 'u_lr', infoComplete: true },
    { id: 'VO-00040', clientId: 'cl_rohan',     type: 'iqama',              visaHolder: 'Rohan Mehta',      status: 'renewal',   jurisdiction: 'KSA',  salesPocId: 'u_os', visaPocId: 'u_lr', infoComplete: true },
    { id: 'VO-00041', clientId: 'cl_brightpath',type: 'employment_outside', visaHolder: 'Imran Qureshi',    status: 'on_track',  jurisdiction: 'JAFZA',salesPocId: 'u_sk', visaPocId: 'u_lr', infoComplete: true },
    { id: 'VO-00042', clientId: 'cl_falcon',    type: 'employment_outside', visaHolder: 'Hessa Al Marri',   status: 'on_track',  jurisdiction: 'Innovation City', salesPocId: 'u_sk', visaPocId: 'u_lr', infoComplete: true }
  ];

  const passports = [
    { id: 'pp_001', clientId: 'cl_techflow',  visaHolder: 'Aarav Sharma',     country: 'India',     expiry: daysFromToday(28),  status: 'urgent', daysUntil: 28 },
    { id: 'pp_002', clientId: 'cl_mehta',     visaHolder: 'Rajiv Mehta',      country: 'India',     expiry: daysFromToday(25),  status: 'urgent', daysUntil: 25 },
    { id: 'pp_003', clientId: 'cl_olivia',    visaHolder: 'Olivia Carter',    country: 'UK',        expiry: daysFromToday(29),  status: 'urgent', daysUntil: 29 },
    { id: 'pp_004', clientId: 'cl_almaktoum', visaHolder: 'Faisal Al Maktoum',country: 'KSA',       expiry: daysFromToday(48),  status: 'soon',   daysUntil: 48 },
    { id: 'pp_005', clientId: 'cl_vivek',     visaHolder: 'Vivek Sethi',      country: 'India',     expiry: daysFromToday(52),  status: 'soon',   daysUntil: 52 },
    { id: 'pp_006', clientId: 'cl_noor',      visaHolder: 'Noor Al Hashimi',  country: 'UAE',       expiry: daysFromToday(58),  status: 'soon',   daysUntil: 58 },
    { id: 'pp_007', clientId: 'cl_brightpath',visaHolder: 'Imran Qureshi',    country: 'Pakistan',  expiry: daysFromToday(72),  status: 'monitor',daysUntil: 72 },
    { id: 'pp_008', clientId: 'cl_falcon',    visaHolder: 'Hessa Al Marri',   country: 'UAE',       expiry: daysFromToday(85),  status: 'monitor',daysUntil: 85 }
  ];

  // ---------------------------------------------------------------------------
  // Handoff issues — initially empty (created via Flow G).
  // ---------------------------------------------------------------------------
  const handoffIssues = [];

  // ---------------------------------------------------------------------------
  // Notifications (5) — power the topbar bell dropdown.
  // ---------------------------------------------------------------------------
  const notifications = [
    { id: 'n_001', title: 'SLA breach — Medical Test (TechFlow LLC)', body: 'Stage 3 of Sub-order 4 is 2d overdue. Auto-escalated to Vikram Joshi.', severity: 'critical', read: false, link: '07 Stage Drawer - Breached.html', createdAt: hoursFromToday(-2) },
    { id: 'n_002', title: 'New escalation assigned',                  body: 'ESC-00043 — Compliance risk on Olivia Carter file (Karthik Menon)',     severity: 'warning',  read: false, link: '23 Leadership Console.html',     createdAt: hoursFromToday(-6) },
    { id: 'n_003', title: 'Payment received',                         body: 'PI-00037 from Rohan Mehta Ventures — SAR 18,500',                       severity: 'info',     read: false, link: '21 Finance Desk - General WIP.html', createdAt: hoursFromToday(-12) },
    { id: 'n_004', title: 'New lead assigned',                        body: 'Crescent Bay Capital — round-robin assignment',                         severity: 'info',     read: true,  link: '10 My Pipeline.html',           createdAt: daysFromToday(-1) },
    { id: 'n_005', title: 'Comment mention',                          body: 'Priyanka Sharma mentioned you on SO-00148',                             severity: 'info',     read: true,  link: '26 Order Detail.html',          createdAt: daysFromToday(-1) }
  ];

  // ---------------------------------------------------------------------------
  // Seed function — exposed globally and called by app-state.js on init when
  // no saved state is found in localStorage.
  // ---------------------------------------------------------------------------
  function seedDemoData(state) {
    state.vendors        = vendors.slice();
    state.vendorItems    = vendorItems.slice();
    state.stageTemplates = stageTemplates.slice();
    state.services       = services.slice();
    state.clients        = clients.slice();
    state.staff          = staff.slice();
    state.leads          = leads.slice();
    state.salesOrders    = salesOrders.slice();
    state.subOrders      = subOrders.slice();
    state.stages         = stages.slice();
    state.invoices       = invoices.slice();
    state.proformaInvoices = proformaInvoices.slice();
    state.cashCollections  = cashCollections.slice();
    state.escalations    = escalations.slice();
    state.visaOrders     = visaOrders.slice();
    state.passports      = passports.slice();
    state.handoffIssues  = handoffIssues.slice();
    state.notifications  = notifications.slice();

    // Set default current user from staff list
    const ripon = staff.find(s => s.id === 'u_ri');
    if (ripon) state.currentUser = { name: ripon.name, role: ripon.role, persona: ripon.persona, avatar: ripon.avatar };
  }

  window.seedDemoData = seedDemoData;
})();
