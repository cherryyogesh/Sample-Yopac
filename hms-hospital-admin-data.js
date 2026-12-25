/**
 * YOPAC Hospital Administration & Control Centre — Structured Mock Data
 * Pure frontend demo state (100% synthetic original YOPAC data).
 */
(function () {
  'use strict';

  window.YopacHospitalAdminData = {
    staff: [
      { id: 'YPC-101', username: 'ananya.rao', name: 'Dr. Ananya Rao', dept: 'Administration', designation: 'Medical Superintendent', role: 'Hospital Admin', dashboards: ['Admin', 'Reports'], status: 'Active', lastActive: '2 mins ago', log: 'Updated lab price catalogue approval rule' },
      { id: 'YPC-108', username: 'vikram.k', name: 'Dr. Vikram Kulkarni', dept: 'Internal Medicine', designation: 'Sr. Consultant Physician', role: 'Doctor', dashboards: ['Doctor', 'Lab'], status: 'Active', lastActive: '14 mins ago', log: 'Signed off OPD consultation notes' },
      { id: 'YPC-111', username: 'shalini.m', name: 'Dr. Shalini Menon', dept: 'Cardiology', designation: 'Consultant Cardiologist', role: 'Doctor', dashboards: ['Doctor'], status: 'Active', lastActive: '25 mins ago', log: 'Ordered Colour Doppler & ECG' },
      { id: 'YPC-114', username: 'kavya.s', name: 'Kavya Sharma', dept: 'Front Desk', designation: 'Patient Coordinator', role: 'Receptionist', dashboards: ['Reception'], status: 'Active', lastActive: '8 mins ago', log: 'Registered UHID-YPC-2026-1047' },
      { id: 'YPC-123', username: 'meera.j', name: 'Sr. Meera Joseph', dept: 'Ward B / IPD', designation: 'Charge Nurse', role: 'Nurse', dashboards: ['Nursing'], status: 'Active', lastActive: '31 mins ago', log: 'Updated vitals for Bed 204' },
      { id: 'YPC-131', username: 'rohan.d', name: 'Rohan Deshmukh', dept: 'Core Laboratory', designation: 'Senior Lab Technologist', role: 'Lab Technician', dashboards: ['Laboratory'], status: 'Active', lastActive: '5 mins ago', log: 'Entered CBC result for LAB-2601' },
      { id: 'YPC-142', username: 'suresh.i', name: 'Suresh Iyer', dept: 'Revenue Cycle', designation: 'Senior Billing Executive', role: 'Billing Executive', dashboards: ['Treatment Billing'], status: 'Active', lastActive: '19 mins ago', log: 'Settled invoice INV-2026-4101' },
      { id: 'YPC-155', username: 'neha.p', name: 'Neha Patel', dept: 'Central Pharmacy', designation: 'Chief Pharmacist', role: 'Pharmacist', dashboards: ['Pharmacy'], status: 'Active', lastActive: '11 mins ago', log: 'Adjusted minimum stock for Budesonide' },
      { id: 'YPC-162', username: 'kiran.s', name: 'Kiran Shetty', dept: 'Radiology', designation: 'Imaging Technician', role: 'Lab Technician', dashboards: ['Laboratory'], status: 'Inactive', lastActive: '12 days ago', log: 'Account deactivated (on sabbatical)' },
    ],

    labCatalogue: [
      { code: 'LAB-CBC', name: 'CBC (Complete Blood Count)', dept: 'Pathology', category: 'Hematology', sample: 'EDTA Whole Blood', tat: '4 hrs', mode: 'In-House', cost: 160, price: 450, effective: '01 Dec 2026', status: 'Active' },
      { code: 'LAB-LFT', name: 'LFT (Liver Function Test)', dept: 'Pathology', category: 'Biochemistry', sample: 'Serum', tat: '6 hrs', mode: 'In-House', cost: 310, price: 850, effective: '01 Dec 2026', status: 'Active' },
      { code: 'LAB-THY', name: 'Thyroid Profile (T3, T4, TSH)', dept: 'Pathology', category: 'Immunoassay', sample: 'Serum', tat: '8 hrs', mode: 'In-House', cost: 240, price: 650, effective: '15 Nov 2026', status: 'Active' },
      { code: 'LAB-ELC', name: 'Electrolytes (Na, K, Cl)', dept: 'Pathology', category: 'Biochemistry', sample: 'Serum / Heparin', tat: '3 hrs', mode: 'In-House', cost: 190, price: 520, effective: '01 Dec 2026', status: 'Active' },
      { code: 'LAB-MAL', name: 'Malaria Antigen (Pf / Pv)', dept: 'Pathology', category: 'Microbiology', sample: 'EDTA Whole Blood', tat: '2 hrs', mode: 'In-House', cost: 120, price: 380, effective: '10 Oct 2026', status: 'Active' },
      { code: 'LAB-BIO', name: 'Histopathology Biopsy', dept: 'Pathology', category: 'Histopathology', sample: 'Formalin Tissue', tat: '72 hrs', mode: 'Outsourced', cost: 1150, price: 2200, effective: '01 Nov 2026', status: 'Active' },
      { code: 'RAD-XRY', name: 'X-Ray (Chest PA View)', dept: 'Radiology', category: 'Digital Radiography', sample: 'Imaging', tat: '1 hr', mode: 'In-House', cost: 210, price: 600, effective: '01 Dec 2026', status: 'Active' },
      { code: 'RAD-USG', name: 'Ultrasound (Whole Abdomen)', dept: 'Radiology', category: 'Sonography', sample: 'Imaging', tat: '2 hrs', mode: 'In-House', cost: 520, price: 1450, effective: '01 Dec 2026', status: 'Active' },
      { code: 'RAD-CDP', name: 'Colour Doppler Study', dept: 'Radiology', category: 'Vascular Imaging', sample: 'Imaging', tat: '3 hrs', mode: 'In-House', cost: 980, price: 2600, effective: '01 Nov 2026', status: 'Active' },
    ],

    doctors: [
      { id: 'DOC-01', name: 'Dr. Vikram Kulkarni', spec: 'Internal Medicine', qualification: 'MD (Gen Med)', newFee: 700, followupFee: 400, commType: 'percentage', commValue: 40, newCount: 148, followupCount: 92, revenue: 140400, settled: 42000 },
      { id: 'DOC-02', name: 'Dr. Shalini Menon', spec: 'Cardiology', qualification: 'DM (Cardiology)', newFee: 1100, followupFee: 650, commType: 'percentage', commValue: 45, newCount: 96, followupCount: 54, revenue: 140700, settled: 48000 },
      { id: 'DOC-03', name: 'Dr. Arvind Nair', spec: 'Orthopedics', qualification: 'MS (Ortho)', newFee: 850, followupFee: 450, commType: 'fixed', commValue: 320, newCount: 74, followupCount: 41, revenue: 81350, settled: 29400 },
      { id: 'DOC-04', name: 'Dr. Meera Iyer', spec: 'Obstetrics & Gynecology', qualification: 'MD (OBG)', newFee: 900, followupFee: 500, commType: 'percentage', commValue: 42, newCount: 108, followupCount: 68, revenue: 131200, settled: 39800 },
    ],

    settlements: [
      { id: 'SET-2612-01', doctor: 'Dr. Shalini Menon', period: '01–15 Dec 2026', type: 'Weekly', gross: 68200, commission: 30690, mode: 'Bank NEFT', date: '18 Dec 2026', status: 'Settled' },
      { id: 'SET-2612-02', doctor: 'Dr. Vikram Kulkarni', period: '01–15 Dec 2026', type: 'Weekly', gross: 71500, commission: 28600, mode: 'Bank NEFT', date: '18 Dec 2026', status: 'Settled' },
      { id: 'SET-2611-04', doctor: 'Dr. Arvind Nair', period: 'Nov 2026', type: 'Monthly', gross: 162400, commission: 61800, mode: 'Bank NEFT', date: '03 Dec 2026', status: 'Settled' },
      { id: 'SET-2612-03', doctor: 'Dr. Meera Iyer', period: '16–24 Dec 2026', type: 'Weekly', gross: 54900, commission: 23058, mode: 'Pending', date: '—', status: 'Pending' },
    ],

    medicines: [
      {
        id: 'MM-101', generic: 'Paracetamol', brand: 'ParaCare 650', salt: 'Paracetamol IP 650mg',
        manufacturer: 'Apex Generics', form: 'Tablet', purchasePrice: 18, mrp: 34, sellingPrice: 30,
        tabsPerStrip: 15, stripsPerBox: 10, manualOverride: false,
        batch: 'YP26A12', expiry: '2028-04', supplier: 'Apex Generics', stock: 840, minStock: 200, gst: 12, hsn: '30049099',
      },
      {
        id: 'MM-102', generic: 'Azithromycin', brand: 'AzithroMax 500', salt: 'Azithromycin IP 500mg',
        manufacturer: 'Horizon Care Pharma', form: 'Tablet', purchasePrice: 74, mrp: 125, sellingPrice: 118,
        tabsPerStrip: 5, stripsPerBox: 10, manualOverride: false,
        batch: 'YP26C08', expiry: '2027-02', supplier: 'Horizon Care Pharma', stock: 62, minStock: 100, gst: 12, hsn: '30042099',
      },
      {
        id: 'MM-103', generic: 'Pantoprazole', brand: 'PantoRelief 40', salt: 'Pantoprazole Sodium 40mg',
        manufacturer: 'ClearLeaf Labs', form: 'Capsule', purchasePrice: 52, mrp: 98, sellingPrice: 90,
        tabsPerStrip: 10, stripsPerBox: 10, manualOverride: true, manualUnitPrice: 9.50,
        batch: 'YP26D21', expiry: '2027-09', supplier: 'Meridian BioCare', stock: 150, minStock: 60, gst: 12, hsn: '30049039',
      },
      {
        id: 'MM-104', generic: 'Levothyroxine', brand: 'LevoBalance 50', salt: 'Levothyroxine Sodium 50mcg',
        manufacturer: 'Vertex MedSupply', form: 'Tablet', purchasePrice: 112, mrp: 198, sellingPrice: 185,
        tabsPerStrip: 30, stripsPerBox: 6, manualOverride: false,
        batch: 'YP25K19', expiry: '2027-01', supplier: 'Vertex MedSupply', stock: 45, minStock: 80, gst: 5, hsn: '30043919',
      },
      {
        id: 'MM-105', generic: 'Atorvastatin', brand: 'CardiaStat 20', salt: 'Atorvastatin Calcium 20mg',
        manufacturer: 'CardiaCare Labs', form: 'Tablet', purchasePrice: 68, mrp: 132, sellingPrice: 120,
        tabsPerStrip: 10, stripsPerBox: 10, manualOverride: false,
        batch: 'YP26F02', expiry: '2028-06', supplier: 'CardiaCare Labs', stock: 310, minStock: 100, gst: 12, hsn: '30049099',
      },
    ],

    billingConfig: {
      treatment: {
        opdEnabled: true, opdDefaultTax: 0,
        labEnabled: true, labDefaultTax: 0,
        radiologyEnabled: true, radDefaultTax: 0,
        proceduresEnabled: true, maxDiscountPct: 10,
        invoicePrefix: 'YPC-TRT-', rounding: 'Nearest ₹1',
      },
      pharmacy: {
        looseTabletSales: true,
        stripBoxSales: true,
        returnsWindowDays: 14,
        maxDiscountPct: 15,
        defaultGstPct: 12,
        invoicePrefix: 'YPC-PHM-',
      },
    },

    roles: [
      { name: 'Hospital Admin', protected: true, perms: { view: true, create: true, edit: true, approve: true, archive: true, export: true } },
      { name: 'Doctor', protected: false, perms: { view: true, create: true, edit: true, approve: true, archive: false, export: true } },
      { name: 'Receptionist', protected: false, perms: { view: true, create: true, edit: true, approve: false, archive: false, export: false } },
      { name: 'Nurse', protected: false, perms: { view: true, create: true, edit: true, approve: false, archive: false, export: false } },
      { name: 'Lab Technician', protected: false, perms: { view: true, create: true, edit: true, approve: false, archive: false, export: true } },
      { name: 'Billing Executive', protected: false, perms: { view: true, create: true, edit: true, approve: false, archive: false, export: true } },
      { name: 'Pharmacist', protected: false, perms: { view: true, create: true, edit: true, approve: false, archive: false, export: true } },
    ],

    priceHistory: [
      { id: 'PH-101', item: 'LAB-CBC · CBC', type: 'Lab Test', oldPrice: 400, newPrice: 450, by: 'Dr. Ananya Rao', at: '01 Dec 2026, 10:15 AM', reason: 'Annual reagent cost revision', status: 'Approved' },
      { id: 'PH-102', item: 'RAD-CDP · Colour Doppler', type: 'Radiology', oldPrice: 2400, newPrice: 2600, by: 'Dr. Ananya Rao', at: '01 Nov 2026, 04:40 PM', reason: 'Probe maintenance tariff update', status: 'Approved' },
      { id: 'PH-103', item: 'MM-103 · PantoRelief 40', type: 'Pharmacy', oldPrice: 86, newPrice: 90, by: 'Neha Patel', at: '22 Dec 2026, 11:20 AM', reason: 'Supplier batch revision', status: 'Pending Approval' },
    ],

    invoiceSnapshots: [
      { invNo: 'INV-2026-4101', patient: 'Arjun Menon', item: 'CBC (Complete Blood Count)', billedPrice: 400, currentMasterPrice: 450, date: '28 Nov 2026', note: 'Original billed price preserved' },
      { invNo: 'INV-2026-4104', patient: 'Anjali Deshpande', item: 'Histopathology Biopsy', billedPrice: 2200, currentMasterPrice: 2200, date: '23 Dec 2026', note: 'Matches current master' },
      { invNo: 'PHB-3089', patient: 'Karthik Rao', item: 'PantoRelief 40 (Strip)', billedPrice: 86, currentMasterPrice: 90, date: '19 Dec 2026', note: 'Original billed price preserved' },
    ],

    stockAdjustments: [
      { id: 'SA-411', item: 'Budesonide Respules 0.5mg', batch: 'YP26B04', change: '-2 units', reason: 'Damaged ampoule write-off', by: 'Neha Patel', at: '23 Dec 2026, 05:10 PM' },
      { id: 'SA-410', item: 'Paracetamol 650mg Tab', batch: 'YP26A12', change: '+150 units', reason: 'Physical audit correction', by: 'Rohan Deshmukh', at: '20 Dec 2026, 02:30 PM' },
    ],
  };
})();
