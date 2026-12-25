/**
 * YOPAC Hospital Management System — Frontend Mock Data Store
 * Pure UI mock data with localStorage persistence for Admin module toggles,
 * employee access permissions, and interactive demo state.
 */
(function () {
  'use strict';

  const STORAGE_MODULES = 'yopac_hms_modules_v1';
  const STORAGE_ACCESS = 'yopac_hms_access_v1';

  // Crisp inline SVG icon library (Lucide-inspired, 1.55px stroke)
  const ICONS = {
    overview: '<svg viewBox="0 0 20 20" fill="none"><rect x="3" y="3" width="6" height="6" rx="1.5" stroke="currentColor" stroke-width="1.5"/><rect x="11" y="3" width="6" height="4" rx="1.5" stroke="currentColor" stroke-width="1.5"/><rect x="11" y="9.5" width="6" height="7.5" rx="1.5" stroke="currentColor" stroke-width="1.5"/><rect x="3" y="11.5" width="6" height="5.5" rx="1.5" stroke="currentColor" stroke-width="1.5"/></svg>',
    users: '<svg viewBox="0 0 20 20" fill="none"><circle cx="8" cy="6.8" r="2.7" stroke="currentColor" stroke-width="1.5"/><path d="M2.8 15.8C3.5 13.3 5.5 11.8 8 11.8C10.5 11.8 12.5 13.3 13.2 15.8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><path d="M13 4.8C14.2 5.1 15 6.1 15 7.3C15 8.5 14.2 9.5 13 9.8M15 12.2C16.2 12.8 17 14 17.3 15.6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',
    modules: '<svg viewBox="0 0 20 20" fill="none"><rect x="3" y="3.5" width="14" height="5" rx="1.5" stroke="currentColor" stroke-width="1.5"/><rect x="3" y="11.5" width="14" height="5" rx="1.5" stroke="currentColor" stroke-width="1.5"/><circle cx="6.2" cy="6" r="1" fill="currentColor"/><circle cx="13.8" cy="14" r="1" fill="currentColor"/></svg>',
    chart: '<svg viewBox="0 0 20 20" fill="none"><path d="M3.5 15.5V4.5M3.5 15.5H16.5M7 12.5V9.5M10.5 12.5V6.5M14 12.5V8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    activity: '<svg viewBox="0 0 20 20" fill="none"><path d="M2.75 10H5.8L8 4.5L11.5 15.5L14 10H17.25" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    settings: '<svg viewBox="0 0 20 20" fill="none"><circle cx="10" cy="10" r="2.6" stroke="currentColor" stroke-width="1.5"/><path d="M10 2.5V4.2M10 15.8V17.5M2.5 10H4.2M15.8 10H17.5M4.7 4.7L5.9 5.9M14.1 14.1L15.3 15.3M15.3 4.7L14.1 5.9M5.9 14.1L4.7 15.3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',
    userPlus: '<svg viewBox="0 0 20 20" fill="none"><circle cx="8" cy="6.8" r="2.8" stroke="currentColor" stroke-width="1.5"/><path d="M2.8 16C3.5 13.4 5.5 11.8 8 11.8C10.5 11.8 12.5 13.4 13.2 16M15.5 7.5V12.5M13 10H18" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',
    search: '<svg viewBox="0 0 20 20" fill="none"><circle cx="9.2" cy="9.2" r="5.3" stroke="currentColor" stroke-width="1.5"/><path d="M13.2 13.2L16.5 16.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',
    shield: '<svg viewBox="0 0 20 20" fill="none"><path d="M10 2.75L15.75 5.25V9.5C15.75 13.1 13.3 16 10 17.25C6.7 16 4.25 13.1 4.25 9.5V5.25L10 2.75Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M7.5 10L9.2 11.7L12.7 8.2" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    calendar: '<svg viewBox="0 0 20 20" fill="none"><rect x="3" y="4.25" width="14" height="12.5" rx="2" stroke="currentColor" stroke-width="1.5"/><path d="M3 8.25H17M6.75 2.75V5.25M13.25 2.75V5.25" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',
    queue: '<svg viewBox="0 0 20 20" fill="none"><path d="M4 5.5H16M4 10H16M4 14.5H11" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><circle cx="14.5" cy="14.5" r="2" stroke="currentColor" stroke-width="1.5"/></svg>',
    file: '<svg viewBox="0 0 20 20" fill="none"><path d="M5.25 2.75H11.5L15.25 6.5V15.75C15.25 16.58 14.58 17.25 13.75 17.25H5.25C4.42 17.25 3.75 16.58 3.75 15.75V4.25C3.75 3.42 4.42 2.75 5.25 2.75Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M6.75 10H12.25M6.75 13H10.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',
    stethoscope: '<svg viewBox="0 0 20 20" fill="none"><path d="M5 3.5V8C5 10.2 6.8 12 9 12C11.2 12 13 10.2 13 8V3.5M9 12V13.5C9 15.4 10.6 17 12.5 17C14.4 17 16 15.4 16 13.5V11" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><circle cx="16" cy="9.5" r="1.6" stroke="currentColor" stroke-width="1.5"/></svg>',
    pill: '<svg viewBox="0 0 20 20" fill="none"><rect x="4" y="6.8" width="12" height="6.4" rx="3.2" transform="rotate(-45 10 10)" stroke="currentColor" stroke-width="1.5"/><path d="M7.8 7.8L12.2 12.2" stroke="currentColor" stroke-width="1.5"/></svg>',
    flask: '<svg viewBox="0 0 20 20" fill="none"><path d="M8 3.25H12M8.75 3.25V7.5L4.4 14.9C3.95 15.65 4.5 16.6 5.4 16.6H14.6C15.5 16.6 16.05 15.65 15.6 14.9L11.25 7.5V3.25" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M6.4 12.5H13.6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',
    heart: '<svg viewBox="0 0 20 20" fill="none"><path d="M10 16.5C10 16.5 3.5 12.5 3.5 7.6C3.5 5.4 5.2 3.8 7.2 3.8C8.5 3.8 9.4 4.5 10 5.5C10.6 4.5 11.5 3.8 12.8 3.8C14.8 3.8 16.5 5.4 16.5 7.6C16.5 12.5 10 16.5 10 16.5Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>',
    receipt: '<svg viewBox="0 0 20 20" fill="none"><path d="M4.5 3.25H15.5V16.75L13.25 15.25L11 16.75L8.75 15.25L6.5 16.75L4.5 15.25V3.25Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M7.25 7.25H12.75M7.25 10.25H11" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',
    creditCard: '<svg viewBox="0 0 20 20" fill="none"><rect x="2.75" y="4.75" width="14.5" height="10.5" rx="2" stroke="currentColor" stroke-width="1.5"/><path d="M2.75 8.5H17.25M6 12H8.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',
    box: '<svg viewBox="0 0 20 20" fill="none"><path d="M3.5 6.5L10 3L16.5 6.5V13.5L10 17L3.5 13.5V6.5Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M3.5 6.5L10 10L16.5 6.5M10 10V17" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>',
    alert: '<svg viewBox="0 0 20 20" fill="none"><path d="M10 3.25L17 15.75H3L10 3.25Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M10 8V11.2M10 13.6V13.7" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
    truck: '<svg viewBox="0 0 20 20" fill="none"><path d="M2.75 5.5H11.5V13.75H2.75V5.5ZM11.5 8.25H14.8L17.25 10.8V13.75H11.5V8.25Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><circle cx="6" cy="14.2" r="1.6" fill="#ffffff" stroke="currentColor" stroke-width="1.4"/><circle cx="14.2" cy="14.2" r="1.6" fill="#ffffff" stroke="currentColor" stroke-width="1.4"/></svg>',
    clock: '<svg viewBox="0 0 20 20" fill="none"><circle cx="10" cy="10" r="6.75" stroke="currentColor" stroke-width="1.5"/><path d="M10 6.25V10L12.75 11.75" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',
    check: '<svg viewBox="0 0 20 20" fill="none"><path d="M4.5 10.5L8.25 14.25L15.75 6.25" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    plus: '<svg viewBox="0 0 20 20" fill="none"><path d="M10 4.5V15.5M4.5 10H15.5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>',
    print: '<svg viewBox="0 0 20 20" fill="none"><path d="M6 7V3.5H14V7M6 14H4.25C3.56 14 3 13.44 3 12.75V8.5C3 7.81 3.56 7.25 4.25 7.25H15.75C16.44 7.25 17 7.81 17 8.5V12.75C17 13.44 16.44 14 15.75 14H14M6 11.5H14V16.75H6V11.5Z" stroke="currentColor" stroke-width="1.45" stroke-linejoin="round"/></svg>',
  };

  // Seven Dashboard Definitions (each with unique sidebar menu!)
  const DASHBOARDS = {
    admin: {
      key: 'admin',
      name: 'Hospital Admin',
      shortName: 'Hospital Admin',
      badge: 'Admin Portal',
      optional: false,
      description: 'Business metrics, invoices, orders, stock audits, cash & bank, integrations, and control center.',
      defaultUser: { name: 'Admin', initials: 'AD', role: 'Hospital Admin', empId: 'YPC-001' },
      nav: [
        { id: 'overview', label: 'Dashboard', icon: 'overview' },
        { id: 'hospital-admin', label: 'Hospital Admin', icon: 'stethoscope', badge: 'HMS' },
        {
          id: 'invoices',
          label: 'Invoices',
          icon: 'receipt',
          children: [
            { id: 'invoices-sales', label: 'Sales', icon: 'chart' },
            { id: 'invoices-purchases', label: 'Purchases', icon: 'box' },
            { id: 'invoices-sale-returns', label: 'Sale Returns', icon: 'file' },
            { id: 'invoices-purchase-returns', label: 'Purchase Returns', icon: 'receipt' },
          ],
        },
        { id: 'orders', label: 'Customer Orders', icon: 'box' },
        { id: 'orderbook', label: 'Orderbook', icon: 'file', badge: ' ', badgeClass: 'dot-only' },
        { id: 'reports', label: 'Business Reports', icon: 'chart' },
        { id: 'followups', label: 'Patient Followups', icon: 'calendar' },
        { id: 'expenses', label: 'Expenses', icon: 'creditCard' },
        {
          id: 'cashbank',
          label: 'Cash and Bank',
          icon: 'shield',
          children: [
            { id: 'cashbank-accounts', label: 'Payment Accounts', icon: 'creditCard' },
            { id: 'cashbank-cheques', label: 'Manage Cheques', icon: 'receipt' },
          ],
        },
        { id: 'transfers', label: 'Branch Transfer', icon: 'truck' },
        { id: 'audit', label: 'Stock Audit', icon: 'queue' },
        { id: 'integrations', label: 'Integrations', icon: 'activity' },
        { id: 'control', label: 'Control Center', icon: 'settings' },
        { id: 'support', label: 'Support', icon: 'alert', badge: 'NEW', badgeClass: 'new-tag' },
        { id: 'install', label: 'Install on Desktop', icon: 'plus' },
      ],
    },
    reception: {
      key: 'reception',
      name: 'Reception Dashboard',
      shortName: 'Reception',
      badge: 'Front Desk',
      optional: false,
      description: 'New patient registration, ABHA linking, UHID/OPD tokens, appointments, and waiting queue.',
      defaultUser: { name: 'Kavya Sharma', initials: 'KS', role: 'Receptionist', empId: 'YPC-014' },
      nav: [
        { section: 'Front Desk' },
        { id: 'overview', label: 'Overview', icon: 'overview' },
        { id: 'register', label: 'New Registration', icon: 'userPlus' },
        { id: 'search', label: 'Patient Search', icon: 'search' },
        { id: 'abha', label: 'ABHA Linking', icon: 'shield', badge: '5' },
        { section: 'OPD Flow' },
        { id: 'appointments', label: 'Appointments', icon: 'calendar' },
        { id: 'queue', label: 'Patient Queue', icon: 'queue', badge: '8' },
      ],
    },
    doctor: {
      key: 'doctor',
      name: 'Doctor Dashboard',
      shortName: 'Doctor',
      badge: 'Clinical OPD',
      optional: false,
      description: 'Consultation queue, medical history, ABHA records, diagnoses, prescriptions, and lab orders.',
      defaultUser: { name: 'Dr. Vikram Kulkarni', initials: 'VK', role: 'Sr. Consultant', empId: 'YPC-008' },
      nav: [
        { section: 'Clinical Workspace' },
        { id: 'overview', label: 'Overview', icon: 'overview' },
        { id: 'queue', label: "Today's Queue", icon: 'queue', badge: '6' },
        { id: 'history', label: 'Medical History', icon: 'file' },
        { id: 'abha', label: 'ABHA Records', icon: 'shield' },
        { section: 'Consultation' },
        { id: 'consult', label: 'Consult & Diagnosis', icon: 'stethoscope' },
        { id: 'prescriptions', label: 'Prescriptions', icon: 'pill' },
        { id: 'orders', label: 'Lab & Radiology', icon: 'flask' },
        { id: 'followups', label: 'Follow-ups', icon: 'calendar' },
      ],
    },
    nursing: {
      key: 'nursing',
      name: 'Nursing Dashboard',
      shortName: 'Nursing',
      badge: 'Optional · Ward',
      optional: true,
      description: 'Patient vitals (BP, Temp, Pulse, SpO2), ward monitoring, doctor instructions, and MAR.',
      defaultUser: { name: 'Sr. Meera Joseph', initials: 'MJ', role: 'Charge Nurse', empId: 'YPC-023' },
      nav: [
        { section: 'Patient Care' },
        { id: 'overview', label: 'Overview', icon: 'overview' },
        { id: 'vitals', label: 'Patient Vitals', icon: 'heart' },
        { id: 'monitoring', label: 'Patient Monitoring', icon: 'activity', badge: '2' },
        { section: 'Clinical Orders' },
        { id: 'instructions', label: 'Doctor Instructions', icon: 'stethoscope' },
        { id: 'mar', label: 'Medication (MAR)', icon: 'pill', badge: '4' },
        { id: 'notes', label: 'Nursing Notes', icon: 'file' },
      ],
    },
    laboratory: {
      key: 'laboratory',
      name: 'Laboratory Dashboard',
      shortName: 'Laboratory',
      badge: 'Diagnostics',
      optional: false,
      description: 'Incoming requests, sample tracking, CBC/LFT/Thyroid/Biopsy processing, and report publishing.',
      defaultUser: { name: 'Rohan Deshmukh', initials: 'RD', role: 'Lab Technician', empId: 'YPC-031' },
      nav: [
        { section: 'Diagnostics' },
        { id: 'overview', label: 'Overview', icon: 'overview' },
        { id: 'requests', label: 'Test Requests', icon: 'flask', badge: '7' },
        { id: 'samples', label: 'Sample Tracking', icon: 'activity' },
        { section: 'Reporting' },
        { id: 'processing', label: 'Test Processing', icon: 'clock' },
        { id: 'results', label: 'Result Entry', icon: 'file' },
        { id: 'verify', label: 'Verify & Publish', icon: 'check', badge: '2' },
      ],
    },
    billing: {
      key: 'billing',
      name: 'Treatment Billing',
      shortName: 'Treatment Billing',
      badge: 'Revenue Cycle',
      optional: false,
      description: 'OPD, lab, radiology & procedure billing, payments, invoices, refunds, and outstanding dues.',
      defaultUser: { name: 'Suresh Iyer', initials: 'SI', role: 'Billing Executive', empId: 'YPC-042' },
      nav: [
        { section: 'Billing Desk' },
        { id: 'overview', label: 'Overview', icon: 'overview' },
        { id: 'opd', label: 'OPD Consultation', icon: 'stethoscope' },
        { id: 'lab', label: 'Lab & Radiology', icon: 'flask' },
        { id: 'procedures', label: 'Procedures', icon: 'receipt' },
        { section: 'Collections' },
        { id: 'payments', label: 'Payment Collection', icon: 'creditCard' },
        { id: 'invoices', label: 'Invoices', icon: 'file' },
        { id: 'refunds', label: 'Refunds & Dues', icon: 'alert', badge: '3' },
      ],
    },
    pharmacy: {
      key: 'pharmacy',
      name: 'Pharmacy Dashboard',
      shortName: 'Pharmacy',
      badge: 'Dispensary',
      optional: false,
      description: 'Prescriptions, dispensing, separate pharmacy billing, inventory, suppliers, batch & expiry.',
      defaultUser: { name: 'Neha Patel', initials: 'NP', role: 'Pharmacist', empId: 'YPC-055' },
      nav: [
        { section: 'Dispensary' },
        { id: 'overview', label: 'Overview', icon: 'overview' },
        { id: 'prescriptions', label: 'Prescriptions', icon: 'file', badge: '5' },
        { id: 'dispensing', label: 'Dispensing', icon: 'pill' },
        { id: 'billing', label: 'Pharmacy Billing', icon: 'receipt' },
        { section: 'Inventory' },
        { id: 'inventory', label: 'Medicine Inventory', icon: 'box' },
        { id: 'batches', label: 'Batch & Expiry', icon: 'clock', badge: '3' },
        { id: 'alerts', label: 'Low-Stock Alerts', icon: 'alert', badge: '4' },
        { id: 'suppliers', label: 'Purchases & Suppliers', icon: 'truck' },
      ],
    },
  };

  function loadModuleFlags() {
    const defaults = {
      admin: true,
      reception: true,
      doctor: true,
      nursing: true, // Optional — Admin can switch OFF/ON anytime!
      laboratory: true,
      billing: true,
      pharmacy: true,
    };
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_MODULES) || 'null');
      if (saved && typeof saved === 'object') {
        return { ...defaults, ...saved, admin: true };
      }
    } catch {
      // Ignore storage errors
    }
    return defaults;
  }

  function saveModuleFlags(flags) {
    try {
      localStorage.setItem(STORAGE_MODULES, JSON.stringify({ ...flags, admin: true }));
    } catch {
      // Ignore storage errors
    }
  }

  function loadAccessMatrix() {
    const defaults = {
      'YPC-001': ['admin', 'reception', 'doctor', 'nursing', 'laboratory', 'billing', 'pharmacy'],
      'YPC-014': ['reception'],
      'YPC-008': ['doctor', 'laboratory'],
      'YPC-023': ['nursing'],
      'YPC-031': ['laboratory'],
      'YPC-042': ['billing'],
      'YPC-055': ['pharmacy'],
    };
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_ACCESS) || 'null');
      if (saved && typeof saved === 'object') {
        return { ...defaults, ...saved };
      }
    } catch {
      // Ignore storage errors
    }
    return defaults;
  }

  function saveAccessMatrix(matrix) {
    try {
      localStorage.setItem(STORAGE_ACCESS, JSON.stringify(matrix));
    } catch {
      // Ignore storage errors
    }
  }

  // Realistic sample hospital data
  const DATA = {
    moduleFlags: loadModuleFlags(),
    accessMatrix: loadAccessMatrix(),
    hospitalSettings: {
      name: 'YOPAC Multispeciality Hospital',
      branch: 'Indiranagar Main Campus, Bengaluru',
      regNo: 'KA-BLR-HOSP-2026-0842',
      phone: '+91 80 4128 9000',
      email: 'ops@yopachospital.in',
      gstin: '29AABCT8841M1Z2',
      abhaFacilityId: 'IN2910048821',
      currency: 'INR (₹)',
    },
    employees: [
      { id: 'YPC-001', name: 'Dr. Ananya Rao', role: 'Hospital Admin', dept: 'Administration', shift: 'General', status: 'Active' },
      { id: 'YPC-008', name: 'Dr. Vikram Kulkarni', role: 'Doctor', dept: 'Internal Medicine', shift: 'Morning OPD', status: 'Active' },
      { id: 'YPC-011', name: 'Dr. Shalini Menon', role: 'Doctor', dept: 'Cardiology', shift: 'Morning OPD', status: 'Active' },
      { id: 'YPC-014', name: 'Kavya Sharma', role: 'Receptionist', dept: 'Front Desk', shift: 'Morning', status: 'Active' },
      { id: 'YPC-023', name: 'Sr. Meera Joseph', role: 'Nurse', dept: 'Ward B / IPD', shift: 'Day Shift', status: 'Active' },
      { id: 'YPC-027', name: 'Nurse Deepika Nair', role: 'Nurse', dept: 'ICU / Step-Down', shift: 'Night Shift', status: 'Active' },
      { id: 'YPC-031', name: 'Rohan Deshmukh', role: 'Lab Technician', dept: 'Pathology & Core Lab', shift: 'Morning', status: 'Active' },
      { id: 'YPC-042', name: 'Suresh Iyer', role: 'Billing Executive', dept: 'Revenue Cycle', shift: 'General', status: 'Active' },
      { id: 'YPC-055', name: 'Neha Patel', role: 'Pharmacist', dept: 'Central Dispensary', shift: 'Morning', status: 'Active' },
    ],
    patients: [
      {
        uhid: 'UHID-YPC-2026-1042',
        opd: 'OPD-018',
        name: 'Arjun Menon',
        age: 42,
        gender: 'Male',
        phone: '+91 98450 22190',
        abha: '91-4582-7310-8841',
        abhaStatus: 'Linked',
        dept: 'Internal Medicine',
        doctor: 'Dr. Vikram Kulkarni',
        visitTime: '09:40 AM',
        status: 'In Consultation',
        ward: 'OPD Room 3',
        complaint: 'Persistent fatigue, mild fever for 4 days',
        history: ['Type 2 Diabetes Mellitus (2022)', 'Mild Dyslipidemia', 'No known drug allergies'],
        vitals: { bp: '132/84', temp: '100.4', pulse: '92', spo2: '98' },
      },
      {
        uhid: 'UHID-YPC-2026-1043',
        opd: 'OPD-019',
        name: 'Priya Nair',
        age: 34,
        gender: 'Female',
        phone: '+91 99012 44318',
        abha: '91-6120-9043-1127',
        abhaStatus: 'Linked',
        dept: 'Endocrinology',
        doctor: 'Dr. Vikram Kulkarni',
        visitTime: '10:05 AM',
        status: 'Waiting',
        ward: 'OPD Waiting',
        complaint: 'Thyroid follow-up, hair thinning',
        history: ['Hypothyroidism (2021)', 'Vitamin D deficiency'],
        vitals: { bp: '116/76', temp: '98.4', pulse: '74', spo2: '99' },
      },
      {
        uhid: 'UHID-YPC-2026-1044',
        opd: 'OPD-020',
        name: 'Ramesh Verma',
        age: 61,
        gender: 'Male',
        phone: '+91 98801 77420',
        abha: 'Pending KYC',
        abhaStatus: 'Pending',
        dept: 'Cardiology',
        doctor: 'Dr. Shalini Menon',
        visitTime: '10:15 AM',
        status: 'Vitals Done',
        ward: 'Ward B · Bed 204',
        complaint: 'Intermittent chest discomfort on exertion',
        history: ['Hypertension (2018)', 'Former smoker', 'Allergy: Sulfa drugs'],
        vitals: { bp: '154/96', temp: '98.7', pulse: '98', spo2: '95' },
      },
      {
        uhid: 'UHID-YPC-2026-1045',
        opd: 'OPD-021',
        name: 'Sunita Reddy',
        age: 29,
        gender: 'Female',
        phone: '+91 97400 55812',
        abha: '91-2944-6180-3305',
        abhaStatus: 'Linked',
        dept: 'General Medicine',
        doctor: 'Dr. Vikram Kulkarni',
        visitTime: '10:30 AM',
        status: 'Waiting',
        ward: 'OPD Waiting',
        complaint: 'Abdominal discomfort & nausea since yesterday',
        history: ['No chronic illnesses', 'No known allergies'],
        vitals: { bp: '110/72', temp: '99.1', pulse: '84', spo2: '99' },
      },
      {
        uhid: 'UHID-YPC-2026-1046',
        opd: 'IPD-209',
        name: 'Mohammed Siddiq',
        age: 55,
        gender: 'Male',
        phone: '+91 98441 90321',
        abha: '91-7801-3349-5612',
        abhaStatus: 'Linked',
        dept: 'Pulmonology',
        doctor: 'Dr. Shalini Menon',
        visitTime: 'Admitted',
        status: 'Observe',
        ward: 'Ward A · Bed 108',
        complaint: 'Post-pneumonia recovery & nebulization',
        history: ['Asthma', 'Controlled Hypertension'],
        vitals: { bp: '128/80', temp: '99.4', pulse: '89', spo2: '94' },
      },
      {
        uhid: 'UHID-YPC-2026-1047',
        opd: 'OPD-022',
        name: 'Anjali Deshpande',
        age: 48,
        gender: 'Female',
        phone: '+91 96111 38409',
        abha: 'Not Created',
        abhaStatus: 'Unlinked',
        dept: 'Oncology Screening',
        doctor: 'Dr. Shalini Menon',
        visitTime: '11:00 AM',
        status: 'Completed',
        ward: 'Day Care · Bed 4',
        complaint: 'Routine lump biopsy follow-up',
        history: ['Benign breast cyst (2023)'],
        vitals: { bp: '122/78', temp: '98.2', pulse: '76', spo2: '99' },
      },
    ],
    appointments: [
      { time: '09:30 AM', patient: 'Arjun Menon', uhid: 'UHID-YPC-2026-1042', doctor: 'Dr. Vikram Kulkarni', dept: 'Internal Medicine', type: 'OPD Walk-in', status: 'Checked In' },
      { time: '10:00 AM', patient: 'Priya Nair', uhid: 'UHID-YPC-2026-1043', doctor: 'Dr. Vikram Kulkarni', dept: 'Endocrinology', type: 'Follow-up', status: 'Waiting' },
      { time: '10:15 AM', patient: 'Ramesh Verma', uhid: 'UHID-YPC-2026-1044', doctor: 'Dr. Shalini Menon', dept: 'Cardiology', type: 'Priority', status: 'In Vitals' },
      { time: '10:30 AM', patient: 'Sunita Reddy', uhid: 'UHID-YPC-2026-1045', doctor: 'Dr. Vikram Kulkarni', dept: 'General Medicine', type: 'Scheduled', status: 'Waiting' },
      { time: '11:00 AM', patient: 'Karthik Rao', uhid: 'UHID-YPC-2026-1039', doctor: 'Dr. Shalini Menon', dept: 'Cardiology', type: 'Follow-up', status: 'Confirmed' },
      { time: '11:30 AM', patient: 'Lakshmi Devi', uhid: 'UHID-YPC-2026-1028', doctor: 'Dr. Vikram Kulkarni', dept: 'Internal Medicine', type: 'Teleconsult', status: 'Confirmed' },
    ],
    doctorFollowups: [
      { patient: 'Arjun Menon', uhid: 'UHID-YPC-2026-1042', date: '2026-12-31', reason: 'Review CBC & LFT report', priority: 'Normal' },
      { patient: 'Priya Nair', uhid: 'UHID-YPC-2026-1043', date: '2027-01-24', reason: 'TSH re-check post dose adjustment', priority: 'Routine' },
      { patient: 'Ramesh Verma', uhid: 'UHID-YPC-2026-1044', date: '2026-12-26', reason: 'ECG / Echo cardiology review', priority: 'High' },
    ],
    marList: [
      { id: 'MAR-1', patient: 'Ramesh Verma', bed: '204', med: 'Ecosprin 75mg', dose: '1 Tab PO', time: '09:00 AM', status: 'Given', givenAt: '09:04 AM' },
      { id: 'MAR-2', patient: 'Mohammed Siddiq', bed: '108', med: 'Budecort Nebulizer 0.5mg', dose: '2 mL Neb', time: '10:00 AM', status: 'Pending', givenAt: '' },
      { id: 'MAR-3', patient: 'Ramesh Verma', bed: '204', med: 'Telmisartan 40mg', dose: '1 Tab PO', time: '10:30 AM', status: 'Pending', givenAt: '' },
      { id: 'MAR-4', patient: 'Mohammed Siddiq', bed: '108', med: 'Ceftriaxone 1g IV', dose: '100 mL Slow IV', time: '12:00 PM', status: 'Pending', givenAt: '' },
      { id: 'MAR-5', patient: 'Anjali Deshpande', bed: 'DC-4', med: 'Pantoprazole 40mg', dose: '1 Tab IV', time: '08:30 AM', status: 'Given', givenAt: '08:33 AM' },
    ],
    doctorInstructions: [
      { id: 'INS-1', patient: 'Ramesh Verma (Bed 204)', by: 'Dr. Shalini Menon', note: 'Repeat BP & SpO₂ every 2 hours. Alert immediately if SpO₂ drops below 93%.', time: '09:20 AM', status: 'Active' },
      { id: 'INS-2', patient: 'Mohammed Siddiq (Bed 108)', by: 'Dr. Shalini Menon', note: 'Continue humidified O₂ at 2 L/min if breathless; neb BD.', time: '08:45 AM', status: 'Active' },
      { id: 'INS-3', patient: 'Anjali Deshpande (DC-4)', by: 'Dr. Vikram Kulkarni', note: 'Observe post-biopsy site for 2 hours before discharge clearance.', time: '09:50 AM', status: 'Active' },
    ],
    nursingNotes: [
      { patient: 'Ramesh Verma', bed: '204', nurse: 'Sr. Meera Joseph', time: '09:45 AM', note: 'Patient comfortable, mild exertional fatigue reported. IV cannula patent.' },
      { patient: 'Mohammed Siddiq', bed: '108', nurse: 'Nurse Deepika Nair', time: '07:30 AM', note: 'Afebrile overnight. Mild wheeze reduced post morning nebulization.' },
    ],
    labOrders: [
      {
        id: 'LAB-2601',
        sampleId: 'SMP-9041',
        patient: 'Arjun Menon',
        uhid: 'UHID-YPC-2026-1042',
        doctor: 'Dr. Vikram Kulkarni',
        test: 'CBC (Complete Blood Count)',
        category: 'Hematology',
        sampleType: 'EDTA Whole Blood',
        priority: 'Urgent',
        status: 'Result Entered',
        requestedAt: '09:48 AM',
        params: [
          { name: 'Hemoglobin', value: '13.4', unit: 'g/dL', range: '13.0–17.0', flag: 'Normal' },
          { name: 'WBC Count', value: '11,800', unit: '/µL', range: '4,000–11,000', flag: 'High' },
          { name: 'Platelets', value: '2.45', unit: 'Lakh/µL', range: '1.5–4.0', flag: 'Normal' },
        ],
      },
      {
        id: 'LAB-2602',
        sampleId: 'SMP-9042',
        patient: 'Arjun Menon',
        uhid: 'UHID-YPC-2026-1042',
        doctor: 'Dr. Vikram Kulkarni',
        test: 'LFT (Liver Function Test)',
        category: 'Biochemistry',
        sampleType: 'Serum',
        priority: 'Normal',
        status: 'Processing',
        requestedAt: '09:50 AM',
        params: [
          { name: 'SGOT (AST)', value: '', unit: 'U/L', range: '10–40', flag: 'Pending' },
          { name: 'SGPT (ALT)', value: '', unit: 'U/L', range: '10–45', flag: 'Pending' },
          { name: 'Total Bilirubin', value: '', unit: 'mg/dL', range: '0.2–1.2', flag: 'Pending' },
        ],
      },
      {
        id: 'LAB-2603',
        sampleId: 'SMP-9043',
        patient: 'Priya Nair',
        uhid: 'UHID-YPC-2026-1043',
        doctor: 'Dr. Vikram Kulkarni',
        test: 'Thyroid Profile (T3, T4, TSH)',
        category: 'Immunoassay',
        sampleType: 'Serum',
        priority: 'Normal',
        status: 'Collected',
        requestedAt: '10:12 AM',
        params: [
          { name: 'TSH', value: '', unit: 'µIU/mL', range: '0.4–4.2', flag: 'Pending' },
          { name: 'Total T3', value: '', unit: 'ng/dL', range: '80–200', flag: 'Pending' },
          { name: 'Total T4', value: '', unit: 'µg/dL', range: '5.1–14.1', flag: 'Pending' },
        ],
      },
      {
        id: 'LAB-2604',
        sampleId: 'SMP-9044',
        patient: 'Anjali Deshpande',
        uhid: 'UHID-YPC-2026-1047',
        doctor: 'Dr. Shalini Menon',
        test: 'Histopathology Biopsy',
        category: 'Pathology',
        sampleType: 'Formalin Tissue',
        priority: 'Urgent',
        status: 'Result Entered',
        requestedAt: 'Yesterday',
        params: [
          { name: 'Microscopy', value: 'Benign fibroadenoma', unit: '—', range: 'Descriptive', flag: 'Normal' },
          { name: 'Malignancy', value: 'Negative', unit: '—', range: 'Negative', flag: 'Normal' },
        ],
      },
      {
        id: 'LAB-2605',
        sampleId: 'SMP-9045',
        patient: 'Ramesh Verma',
        uhid: 'UHID-YPC-2026-1044',
        doctor: 'Dr. Shalini Menon',
        test: 'Troponin-I & Lipid Profile',
        category: 'Cardiology Lab',
        sampleType: 'Serum',
        priority: 'STAT',
        status: 'Requested',
        requestedAt: '10:22 AM',
        params: [
          { name: 'Troponin-I', value: '', unit: 'ng/mL', range: '< 0.04', flag: 'Pending' },
          { name: 'LDL Cholesterol', value: '', unit: 'mg/dL', range: '< 100', flag: 'Pending' },
        ],
      },
      {
        id: 'LAB-2606',
        sampleId: 'SMP-9038',
        patient: 'Sunita Reddy',
        uhid: 'UHID-YPC-2026-1045',
        doctor: 'Dr. Vikram Kulkarni',
        test: 'HbA1c & Fasting Glucose',
        category: 'Biochemistry',
        sampleType: 'EDTA / Fluoride',
        priority: 'Normal',
        status: 'Verified',
        requestedAt: '08:15 AM',
        params: [
          { name: 'HbA1c', value: '5.4', unit: '%', range: '4.0–5.6', flag: 'Normal' },
          { name: 'Fasting Glucose', value: '91', unit: 'mg/dL', range: '70–100', flag: 'Normal' },
        ],
      },
    ],
    invoices: [
      { id: 'INV-2026-4101', patient: 'Arjun Menon', uhid: 'UHID-YPC-2026-1042', type: 'OPD + Lab', items: 'OPD Consultation (₹700), CBC (₹450), LFT (₹850)', amount: 2000, paid: 2000, mode: 'UPI', date: '24 Dec 2026', status: 'Paid' },
      { id: 'INV-2026-4102', patient: 'Ramesh Verma', uhid: 'UHID-YPC-2026-1044', type: 'Radiology + Lab', items: 'ECG (₹600), Chest X-Ray (₹750), Troponin-I (₹1,200)', amount: 2550, paid: 1000, mode: 'Card', date: '24 Dec 2026', status: 'Partial' },
      { id: 'INV-2026-4103', patient: 'Priya Nair', uhid: 'UHID-YPC-2026-1043', type: 'OPD Consultation', items: 'Endocrinology Follow-up (₹600), Thyroid Profile (₹650)', amount: 1250, paid: 0, mode: '—', date: '24 Dec 2026', status: 'Pending' },
      { id: 'INV-2026-4104', patient: 'Anjali Deshpande', uhid: 'UHID-YPC-2026-1047', type: 'Procedure', items: 'Day-care Biopsy Procedure (₹8,500), Histopathology (₹2,200)', amount: 10700, paid: 10700, mode: 'Insurance', date: '23 Dec 2026', status: 'Paid' },
      { id: 'INV-2026-4105', patient: 'Mohammed Siddiq', uhid: 'UHID-YPC-2026-1046', type: 'Treatment', items: 'Nebulization Session x2 (₹900), O₂ Support (₹1,600)', amount: 2500, paid: 2500, mode: 'Cash', date: '23 Dec 2026', status: 'Refunded' },
    ],
    // Synthetic pharmacy formulary & supplier demo dataset
    pharmacyRx: [
      { id: 'RX-881', patient: 'Arjun Menon', uhid: 'UHID-YPC-2026-1042', doctor: 'Dr. Vikram Kulkarni', meds: 'Paracetamol 650mg (10), Azithromycin 500mg (5), Pantoprazole-D (10)', total: 342, status: 'Pending' },
      { id: 'RX-882', patient: 'Priya Nair', uhid: 'UHID-YPC-2026-1043', doctor: 'Dr. Vikram Kulkarni', meds: 'Levothyroxine 50mcg (30), Cholecalciferol 60K (4)', total: 268, status: 'Pending' },
      { id: 'RX-883', patient: 'Ramesh Verma', uhid: 'UHID-YPC-2026-1044', doctor: 'Dr. Shalini Menon', meds: 'Aspirin 75mg (30), Atorvastatin 20mg (30)', total: 410, status: 'Dispensed' },
      { id: 'RX-884', patient: 'Mohammed Siddiq', uhid: 'UHID-YPC-2026-1046', doctor: 'Dr. Shalini Menon', meds: 'Budesonide Respules (10), Montelukast-LC (15)', total: 685, status: 'Pending' },
    ],
    pharmacyBills: [
      { id: 'PHB-3091', rxId: 'RX-883', patient: 'Ramesh Verma', items: 2, amount: 410, mode: 'Card', date: '24 Dec 2026', status: 'Paid' },
      { id: 'PHB-3090', rxId: 'RX-879', patient: 'Sunita Reddy', items: 3, amount: 520, mode: 'UPI', date: '24 Dec 2026', status: 'Paid' },
      { id: 'PHB-3089', rxId: 'RX-875', patient: 'Karthik Rao', items: 2, amount: 295, mode: 'Cash', date: '23 Dec 2026', status: 'Paid' },
    ],
    inventory: [
      { code: 'MED-101', name: 'Paracetamol 650mg Tablet', batch: 'YP26A12', expiry: '2028-04', stock: 840, min: 200, mrp: 32, supplier: 'Apex Generics' },
      { code: 'MED-102', name: 'Azithromycin 500mg Tablet', batch: 'YP26C08', expiry: '2027-02', stock: 62, min: 100, mrp: 118, supplier: 'Horizon Care Pharma' },
      { code: 'MED-103', name: 'Levothyroxine 50mcg', batch: 'YP25K19', expiry: '2027-01', stock: 45, min: 80, mrp: 194, supplier: 'Vertex MedSupply' },
      { code: 'MED-104', name: 'Budesonide Respules 0.5mg', batch: 'YP26B04', expiry: '2027-01', stock: 28, min: 60, mrp: 245, supplier: 'ClearLeaf Distributors' },
      { code: 'MED-105', name: 'Pantoprazole 40mg IV', batch: 'YP26D21', expiry: '2027-09', stock: 150, min: 60, mrp: 86, supplier: 'Meridian BioCare' },
      { code: 'MED-106', name: 'Aspirin 75mg Tablet', batch: 'YP26F02', expiry: '2028-06', stock: 610, min: 150, mrp: 18, supplier: 'CardiaCare Labs' },
      { code: 'MED-107', name: 'Insulin Glargine Pen', batch: 'YP26E11', expiry: '2027-02', stock: 14, min: 30, mrp: 720, supplier: 'NovaPharm Supply' },
    ],
    suppliers: [
      { name: 'Horizon Care Pharma', category: 'Respiratory & Critical', pendingPO: 'PO-2612-08', value: '₹48,500', status: 'In Transit' },
      { name: 'Vertex MedSupply', category: 'Endocrine & General', pendingPO: 'PO-2612-09', value: '₹32,400', status: 'Approved' },
      { name: 'Meridian BioCare', category: 'IV & Hospital Formulary', pendingPO: 'PO-2612-05', value: '₹64,200', status: 'Delivered' },
    ],
    activityLogs: [
      { actor: 'Dr. Ananya Rao', role: 'Admin', action: 'Updated role permissions for Pathology Lab team', time: '09:55 AM', dot: 'navy' },
      { actor: 'Kavya Sharma', role: 'Reception', action: 'Linked ABHA ID for Arjun Menon (UHID-YPC-2026-1042)', time: '09:42 AM', dot: 'teal' },
      { actor: 'Rohan Deshmukh', role: 'Lab', action: 'Entered CBC result for SMP-9041 (WBC flagged High)', time: '10:08 AM', dot: 'amber' },
      { actor: 'Suresh Iyer', role: 'Billing', action: 'Collected ₹2,000 via UPI for INV-2026-4101', time: '10:11 AM', dot: 'teal' },
      { actor: 'Neha Patel', role: 'Pharmacy', action: 'Dispensed RX-883 for Ramesh Verma', time: '10:19 AM', dot: 'navy' },
    ],
    revenueMonthly: [
      { label: 'Jul', val: 62 },
      { label: 'Aug', val: 71 },
      { label: 'Sep', val: 68 },
      { label: 'Oct', val: 79 },
      { label: 'Nov', val: 86 },
      { label: 'Dec', val: 94 },
    ],
    deptShare: [
      { name: 'OPD Consultations', pct: 34, amount: '₹6.8L' },
      { name: 'Laboratory & Biopsy', pct: 28, amount: '₹5.6L' },
      { name: 'Radiology & Procedures', pct: 22, amount: '₹4.4L' },
      { name: 'In-Patient / Day Care', pct: 16, amount: '₹3.2L' },
    ],
    notifications: [
      { id: 'N1', title: 'STAT order: Troponin-I requested for Ramesh Verma', meta: 'Cardiology · 8 mins ago', unread: true },
      { id: 'N2', title: 'Low stock alert: Budecort Respules (28 left)', meta: 'Pharmacy · 22 mins ago', unread: true },
      { id: 'N3', title: '2 lab reports awaiting verification & publish', meta: 'Laboratory · 40 mins ago', unread: true },
      { id: 'N4', title: 'ABHA KYC pending for UHID-YPC-2026-1044', meta: 'Reception · 1 hr ago', unread: false },
    ],
    // YOPAC Admin Operational Widgets Data (100% synthetic demo dataset)
    duePaymentsCustomer: [
      { id: 'DUE-1', initials: 'KD', name: 'Kavita Deshmukh', ref: 'INV/4158', dueDate: 'Dec 21, 2026', amount: 1520, status: 'Overdue' },
      { id: 'DUE-2', initials: 'MS', name: 'Mohammed Siddiq', ref: 'INV/4159', dueDate: 'Dec 22, 2026', amount: 2050, status: 'Overdue' },
      { id: 'DUE-3', initials: 'HM', name: 'Harish Menon', ref: 'INV/4162', dueDate: 'Dec 23, 2026', amount: 1840, status: 'Overdue' },
    ],
    duePaymentsDistributor: [
      { id: 'DIST-1', initials: 'HC', name: 'Horizon Care Pharma', ref: 'PO/2612-08', dueDate: 'Dec 28, 2026', amount: 48500, status: 'Due Soon' },
      { id: 'DIST-2', initials: 'VM', name: 'Vertex MedSupply', ref: 'PO/2612-09', dueDate: 'Dec 30, 2026', amount: 32400, status: 'Pending' },
    ],
    refillReminders: [
      { id: 'REF-1', initials: 'SN', name: 'Sandeep Nair', phone: '90000 10204', lastSale: 'Dec 24, 2026', item: 'Levothyroxine 50mcg' },
      { id: 'REF-2', initials: 'PN', name: 'Priya Nair', phone: '90000 10318', lastSale: 'Dec 18, 2026', item: 'Cholecalciferol 60K' },
    ],
    paymentModes: [
      { label: 'Cash Register', amount: '₹38,400', pct: 64 },
      { label: 'UPI / QR Pay', amount: '₹54,200', pct: 92 },
      { label: 'Card Terminal', amount: '₹12,640', pct: 28 },
      { label: 'Cheque / Bank', amount: '₹4,000', pct: 12 },
    ],
    slowMoving: [
      { name: 'Vitamin B12 Injections', company: 'Meridian BioCare', qty: 2, stock: 68, lastSold: 'Nov 19, 2026' },
      { name: 'Montelukast Oral Syrup', company: 'ClearLeaf Labs', qty: 4, stock: 42, lastSold: 'Nov 28, 2026' },
      { name: 'Glimepiride 1mg Pack', company: 'Vertex MedSupply', qty: 6, stock: 95, lastSold: 'Dec 03, 2026' },
    ],
    fastMoving: [
      { name: 'Paracetamol 650mg Tab', company: 'Apex Generics', qty: 248, stock: 840, lastSold: 'Dec 24, 2026' },
      { name: 'Aspirin 75mg Tab', company: 'CardiaCare Labs', qty: 184, stock: 610, lastSold: 'Dec 24, 2026' },
      { name: 'Azithromycin 500mg Tab', company: 'Horizon Care Pharma', qty: 112, stock: 62, lastSold: 'Dec 24, 2026' },
    ],
    customerOrders: [
      { id: 'ORD-901', customer: 'Arjun Menon', channel: 'OPD Counter', items: '3 items', total: 342, status: 'Processing' },
      { id: 'ORD-902', customer: 'Priya Nair', channel: 'Patient Portal', items: '2 items', total: 268, status: 'Ready' },
      { id: 'ORD-903', customer: 'Sandeep Nair', channel: 'Refill Desk', items: '1 item', total: 194, status: 'Dispatched' },
    ],
    orderbookItems: [
      { medicine: 'Budesonide Respules 0.5mg', supplier: 'Horizon Care Pharma', qty: 100, priority: 'Urgent', status: 'In PO' },
      { medicine: 'Insulin Glargine Pen', supplier: 'Meridian BioCare', qty: 40, priority: 'Urgent', status: 'Draft' },
      { medicine: 'Levothyroxine 50mcg', supplier: 'Vertex MedSupply', qty: 120, priority: 'Normal', status: 'Approved' },
    ],
    expenses: [
      { id: 'EXP-214', category: 'Lab Reagents', vendor: 'BioCore Diagnostics', date: '23 Dec 2026', mode: 'Bank NEFT', amount: 18500, status: 'Paid' },
      { id: 'EXP-215', category: 'Utilities & Power', vendor: 'Metro Grid Corp', date: '21 Dec 2026', mode: 'UPI', amount: 14200, status: 'Paid' },
      { id: 'EXP-216', category: 'Biomedical Waste', vendor: 'GreenShield Services', date: '19 Dec 2026', mode: 'Cheque', amount: 6400, status: 'Pending' },
    ],
    branchTransfers: [
      { id: 'TRF-104', from: 'Indiranagar Main', to: 'Whitefield Clinic', items: '12 SKUs (IV & Saline)', date: '24 Dec 2026', status: 'In Transit' },
      { id: 'TRF-103', from: 'Indiranagar Main', to: 'Jayanagar Lab Hub', items: '6 Diagnostic Kits', date: '22 Dec 2026', status: 'Delivered' },
    ],
    stockAuditItems: [
      { batch: 'YP26A12', item: 'Paracetamol 650mg Tab', systemQty: 840, physicalQty: 838, variance: -2, status: 'Reviewed' },
      { batch: 'YP26B04', item: 'Budesonide Respules', systemQty: 28, physicalQty: 28, variance: 0, status: 'Matched' },
      { batch: 'YP26C08', item: 'Azithromycin 500mg', systemQty: 62, physicalQty: 60, variance: -2, status: 'Flagged' },
    ],
    // Four Invoice Transaction Sub-Pages (original YOPAC demo data)
    salesTransactions: [
      { invNo: 'YPC-S-4575', customer: 'Walk-in Cash Sale', contact: '', billedDate: '24 Dec 26', billedTime: 'at 08:15 pm', invAmt: 420.50, netProfit: 118.40, marginPct: '28.15%', adjAmt: -0.50, payable: 420.00, dueDate: '', balance: 0, status: 'Paid', statusSub: '', user: 'Desk Staff A' },
      { invNo: 'YPC-S-4574', customer: 'Meenakshi Rao', contact: '90000 11204', billedDate: '24 Dec 26', billedTime: 'at 07:22 pm', invAmt: 685.20, netProfit: 262.10, marginPct: '38.25%', adjAmt: -0.20, payable: 685.00, dueDate: '23-Jan-27', balance: 685.00, status: 'Due', statusSub: 'Due in 29 days', user: 'Desk Staff A' },
      { invNo: 'YPC-S-4573', customer: 'Walk-in Cash Sale', contact: '', billedDate: '24 Dec 26', billedTime: 'at 06:10 pm', invAmt: 215.00, netProfit: 98.50, marginPct: '45.81%', adjAmt: 0.00, payable: 215.00, dueDate: '', balance: 0, status: 'Paid', statusSub: '', user: 'Desk Staff B' },
      { invNo: 'YPC-S-4572', customer: 'Raghavendra Joshi', contact: '90000 11890', billedDate: '24 Dec 26', billedTime: 'at 05:40 pm', invAmt: 940.40, netProfit: 394.96, marginPct: '42.00%', adjAmt: -0.40, payable: 940.00, dueDate: '', balance: 0, status: 'Paid', statusSub: '', user: 'Desk Staff A' },
      { invNo: 'YPC-S-4571', customer: 'Shreya Patil', contact: '90000 12015', billedDate: '24 Dec 26', billedTime: 'at 04:55 pm', invAmt: 318.60, netProfit: 132.40, marginPct: '41.56%', adjAmt: 0.40, payable: 319.00, dueDate: '', balance: 0, status: 'Paid', statusSub: '', user: 'Desk Staff B' },
      { invNo: 'YPC-S-4570', customer: 'Walk-in Cash Sale', contact: '', billedDate: '24 Dec 26', billedTime: 'at 03:20 pm', invAmt: 560.00, netProfit: 224.00, marginPct: '40.00%', adjAmt: 0.00, payable: 560.00, dueDate: '', balance: 0, status: 'Paid', statusSub: '', user: 'Desk Staff A' },
    ],
    purchaseTransactions: [
      { invNo: 'YPC-P-1973', distributor: 'Horizon Care Pharma', gstin: '29DEMO0001A1Z5', grn: 'GRN-156', gst: 'Intrastate', billedDate: '08 Dec 26', invAmt: 19147.38, adjAmt: -0.38, payable: 19147.00, dueDate: '10-Jan-27', balance: 19147.00, status: 'Due', statusSub: 'In 16 days' },
      { invNo: 'YPC-P-1772', distributor: 'Vertex MedSupply', gstin: '29DEMO0002B1Z8', grn: 'GRN-154', gst: 'Intrastate', billedDate: '09 Nov 26', invAmt: 28029.01, adjAmt: -0.01, payable: 28032.00, dueDate: '10-Dec-26', balance: 28032.00, status: 'Overdue', statusSub: 'By 14 days' },
      { invNo: 'YPC-P-1616', distributor: 'ClearLeaf Distributors', gstin: '29DEMO0003C1Z2', grn: 'GRN-152', gst: 'Intrastate', billedDate: '09 Nov 26', invAmt: 18297.99, adjAmt: 0.01, payable: 18305.00, dueDate: '11-Dec-26', balance: 18305.00, status: 'Overdue', statusSub: 'By 13 days' },
      { invNo: 'YPC-P-1544', distributor: 'Meridian BioCare', gstin: '29DEMO0004D1Z9', grn: 'GRN-155', gst: 'Intrastate', billedDate: '07 Nov 26', invAmt: 8166.69, adjAmt: 0.31, payable: 8167.00, dueDate: '', balance: 0, status: 'Paid', statusSub: '' },
      { invNo: 'YPC-P-1468', distributor: 'MetroHealth Agencies', gstin: '29DEMO0005E1Z4', grn: 'GRN-153', gst: 'Intrastate', billedDate: '07 Nov 26', invAmt: 6879.60, adjAmt: 0.40, payable: 6880.00, dueDate: '12-Dec-26', balance: 6880.00, status: 'Overdue', statusSub: 'By 12 days' },
      { invNo: 'YPC-P-1200', distributor: 'ClearLeaf Distributors', gstin: '29DEMO0003C1Z2', grn: 'GRN-151', gst: 'Intrastate', billedDate: '21 Oct 26', invAmt: 8904.57, adjAmt: 0.43, payable: 8905.00, dueDate: '22-Nov-26', balance: 8905.00, status: 'Overdue', statusSub: 'By 32 days' },
    ],
    saleReturnTransactions: [
      { invNo: 'YPC-SR-041', customer: 'Deepak Sharma', contact: '90000 13440', billedDate: '18 Dec 26', billedTime: 'at 12:35 pm', retAmt: 370.00, adjAmt: 0.00, refund: 370.00, refundDate: '20 Dec 26', balance: 370.00, status: 'Overdue', statusSub: 'By 4 days' },
    ],
    purchaseReturnTransactions: [],
    // Synthetic demo state for additional Admin operational screens
    adminCustomerOrders: [],
    adminExpenses: [],
    adminCheques: { open: [], cleared: [] },
    adminTransfers: { received: [], sent: [], preturn: [], rreceived: [] },
    adminAudits: [],
    paymentAccounts: [
      { id: 'ACC-1', badge: 'CASH', badgeCls: 'due', name: 'Main Cash Register', branch: 'Indiranagar Desk', holder: 'Facility Treasury', ifsc: '—', balance: 430984.00, updated: '24-Dec-26', time: 'at 08:32 pm', icon: '₹', iconBg: '#dcfce7', iconColor: '#15803d' },
      { id: 'ACC-2', badge: 'POS/EDC', badgeCls: 'info', name: 'Card Settlement Terminal', branch: 'OPD Billing Desk', holder: 'Merchant Pool A', ifsc: '—', balance: 323982.00, updated: '24-Dec-26', time: 'at 12:05 pm', icon: 'POS', iconBg: '#e0e7ff', iconColor: '#3730a3' },
      { id: 'ACC-3', badge: 'WALLET', badgeCls: 'info', name: 'UPI Merchant Wallet', branch: 'Digital Collections', holder: 'yopac.demo@upi', ifsc: '—', balance: 41499.00, updated: '23-Dec-26', time: 'at 10:40 pm', icon: 'UPI', iconBg: '#ede9fe', iconColor: '#5b21b6' },
      { id: 'ACC-4', badge: 'BANK', badgeCls: 'overdue', name: 'Primary Current Account', branch: 'MG Road · Current', holder: 'YOPAC Multispeciality Hospital', subHolder: 'Acc No: 0000 1111 2222 001', ifsc: 'DEMO0001024', balance: 96650.05, updated: '15-Dec-26', time: 'at 07:43 pm', icon: 'BK', iconBg: '#fee2e2', iconColor: '#b91c1c' },
      { id: 'ACC-5', badge: 'POS/EDC', badgeCls: 'info', name: 'Pharmacy Counter POS', branch: 'Central Dispensary', holder: 'Merchant Pool B', ifsc: '—', balance: 18400.00, updated: '13-Dec-26', time: 'at 04:24 pm', icon: 'RX', iconBg: '#e0f2fe', iconColor: '#0369a1' },
    ],
    followupPatients: [
      {
        id: 'FU-1',
        initials: 'SN',
        name: 'Sandeep Nair',
        phone: '90000 10204',
        gender: 'Male',
        firstSale: '06-Dec-2026',
        lastSale: '06-Dec-26',
        followupDate: 'Dec 26, 2026',
        status: 'Arriving',
        med: 'Pantoprazole (40mg)',
        schedule: 'Rx - H',
        rate: '0.50 unit(s) consumed daily (est.)',
        lastBought: '10 units',
        nextRefill: '10 units',
        brand: 'GENERIC PANTO 40 TAB',
        unitsLeft: '1 unit',
        updates: [{ by: 'YOPAC Care Coordinator', text: 'scheduled refill reminder', when: '10 days ago' }],
      },
      {
        id: 'FU-2',
        initials: 'PN',
        name: 'Priya Nair',
        phone: '90000 10318',
        gender: 'Female',
        firstSale: '18-Nov-2026',
        lastSale: '18-Dec-26',
        followupDate: 'Jan 16, 2027',
        status: 'Arriving',
        med: 'Levothyroxine (50mcg)',
        schedule: 'Rx',
        rate: '1.00 unit consumed daily (est.)',
        lastBought: '30 units',
        nextRefill: '30 units',
        brand: 'LEVO-50 TABLETS',
        unitsLeft: '6 units',
        updates: [{ by: 'YOPAC Care Coordinator', text: 'logged follow-up check-in', when: '6 days ago' }],
      },
    ],
    businessReports: {
      sales: [
        { name: 'Sales Register', by: 'View by Invoice-wise and Date-wise', desc: 'Simplify your sales tracking and analysis, includes GST and non-GST invoices', filter: 'Filter by customer name or phone number' },
        { name: 'Sale & Return Product-Level Detail', by: 'View by Returns and Sales', desc: 'Effortlessly manage product-level details with Sale & Return', filter: 'Filter by customer name or phone number' },
        { name: 'Sales & Returns Summary', by: 'View by Product, Company, Customer, Supplier', desc: 'Comprehensive details on product sales, returns, and stock including GST', filter: 'Filter by customer name or phone number' },
        { name: 'Sales Register (Doctor-Wise)', by: 'View by Invoice-wise and Date-wise', desc: 'Track doctor-wise sales including customer details, revenue, and profits', filter: 'Filter by doctor name' },
        { name: 'Scheduled Drug Register', by: 'View by Schedule H / H1 / X', desc: 'Drug-schedule wise compliance register for pharmacy records', filter: 'Filter by drug schedules' },
        { name: 'Sales Register (Party-Wise)', by: 'View by Party Account', desc: 'Comprehensive details on product sales grouped by party accounts', filter: 'Filter by party name' },
      ],
      stock: [
        { name: 'Current Stock Valuation', by: 'MRP / Sale / Purchase Rate', desc: 'Real-time valuation across all active medicine batches', filter: 'Filter by supplier or category' },
        { name: 'Expiry & Near-Expiry Report', by: '30 / 60 / 90 Days', desc: 'Identify batches approaching expiry for timely return or clearance', filter: 'Filter by expiry window' },
        { name: 'Low-Stock Reorder Report', by: 'Below Minimum Threshold', desc: 'Products requiring immediate purchase replenishment', filter: 'Filter by brand or distributor' },
      ],
      purchase: [
        { name: 'Purchase Register', by: 'GRN & Invoice-wise', desc: 'Complete ledger of distributor purchases with GST breakup', filter: 'Filter by distributor name' },
        { name: 'Purchase Return Register', by: 'Debit Note-wise', desc: 'Track returned batches and pending supplier credit notes', filter: 'Filter by GSTIN or invoice' },
      ],
      payments: [
        { name: 'Payment Collection Summary', by: 'Cash / UPI / POS / Bank', desc: 'Day-wise reconciliation across all payment modes', filter: 'Filter by payment account' },
        { name: 'Outstanding Dues Report', by: 'Customer & Distributor Aging', desc: 'Track overdue receivables and upcoming payables', filter: 'Filter by aging bucket' },
      ],
      gst: [
        { name: 'GSTR-1 Sales Summary', by: 'HSN & Tax Slab', desc: 'Monthly outward supply summary prepared for filing', filter: 'Filter by filing month' },
        { name: 'GSTR-2B Purchase Reconciliation', by: 'ITC Match Preview', desc: 'Cross-check distributor invoices for input tax credit', filter: 'Filter by GSTIN' },
      ],
      party: [
        { name: 'Customer Ledger Statement', by: 'Account History', desc: 'Complete billing, receipts, and balance history per customer', filter: 'Filter by customer' },
        { name: 'Distributor Ledger Statement', by: 'Payables History', desc: 'Purchases, returns, and settled payments per distributor', filter: 'Filter by distributor' },
      ],
      order: [
        { name: 'Customer Order Fulfilment', by: 'Online & Offline', desc: 'Track completion rates, delays, and billing conversions', filter: 'Filter by source or status' },
        { name: 'Shortbook & PO Analysis', by: 'Orderbook Efficiency', desc: 'Monitor distributor fulfilment against shortage requests', filter: 'Filter by distributor' },
      ],
    },
    partnerIntegrations: {
      active: [
        { name: 'Online Payment Gateway', code: 'PG', desc: 'Accept UPI, card & net-banking settlements directly into facility accounts', status: 'Active Now', updated: '24-Dec-26', time: 'Demo Active' },
      ],
      payments: [
        { name: 'UPI QR Reconciliation', code: 'QR', desc: 'Match counter QR payments against issued OPD & pharmacy invoices', status: 'Available', updated: '—', time: 'Ready to link' },
        { name: 'POS Card Terminal Bridge', code: 'PT', desc: 'Sync bedside and reception card terminal receipts automatically', status: 'Available', updated: '—', time: 'Ready to link' },
      ],
      ecommerce: [
        { name: 'ABHA / ABDM Health ID', code: 'AB', desc: 'Link digital health records & patient consent (mock preview)', status: 'Available', updated: '—', time: 'Planned' },
        { name: 'YOPAC Patient Web Store', code: 'WS', desc: 'Receive online prescription refill orders directly in Customer Orders', status: 'Available', updated: '—', time: 'Planned' },
      ],
      automations: [
        { name: 'Messaging & Refill Alerts', code: 'MS', desc: 'Send digital invoices, due reminders & follow-up alerts', status: 'Available', updated: '—', time: 'Planned' },
        { name: 'HL7 Lab Analyzer Bridge', code: 'HL', desc: 'Auto-import CBC, LFT & Thyroid readings from lab instruments', status: 'Available', updated: '—', time: 'Planned' },
      ],
    },
    reportStars: {},
  };

  window.YopacHMSData = {
    ICONS,
    DASHBOARDS,
    DATA,
    saveModuleFlags,
    saveAccessMatrix,
    escapeHtml(str) {
      return String(str ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
    },
    formatINR(num) {
      return '₹' + Number(num || 0).toLocaleString('en-IN');
    },
  };
})();
