// ============================================================
// BizLedger Pro — Central Data Store
// ============================================================


export function normalizeInvoice(invoice) {
  if (!invoice) return null;

  return {
    ...invoice,

    id: String(invoice.invoice_id ?? invoice.id ?? ""),

    invoiceNumber: invoice.invoice_number ?? "",
    invoiceType: invoice.invoice_type ?? "Tax Invoice",

    partyId: invoice.party_id
      ? String(invoice.party_id)
      : "",

    partySnapshot: {
      name: invoice.partyName ?? "",
      phone: invoice.contactNumber ?? "",
      city: invoice.city ?? "",
      gstin: invoice.gstin ?? "",
    },

    party: invoice.partyName ?? "",

    phone: invoice.contactNumber ?? "",
    city: invoice.city ?? "",
    gstin: invoice.gstin ?? "",

    date: invoice.date ?? invoice.created_at ?? "",
    dueDate: invoice.due_date ?? "",

    discountPct: Number(invoice.discount ?? 0),
    taxPct: Number(invoice.gst ?? 0),

    sub_total: Number(invoice.sub_total ?? 0),
    tax: Number(invoice.tax ?? 0),

    amount: Number(invoice.total ?? 0),
    total: Number(invoice.total ?? 0),
    paid: Number(invoice.paid ?? 0),

    status: invoice.status ?? "Pending",
  };
}
export function normalizePurchase(purchase) {
  if (!purchase) return null

  return {
    ...purchase,

    // MongoDB ID
    id: String(purchase._id ?? purchase.id),

    // Purchase identification
    billNo: purchase.billNo ?? "",
    purchaseType: purchase.purchaseType ?? "Purchase Bill",

    // Supplier / Customer
    customer: purchase.customer ?? {},

    supplier: purchase.customer?.Party ?? "",
    phone: purchase.customer?.phone ?? "",
    city: purchase.customer?.city ?? "",
    gstin: purchase.customer?.gstin ?? "",
    contactPerson: purchase.customer?.contactPerson ?? "",
    billingAddress: purchase.customer?.billingAddress ?? "",

    // Dates
    date: purchase.date ?? purchase.createdAt ?? "",
    dueDate: purchase.dueDate ?? null,

    // Items
    items: (purchase.items ?? []).map((item) => ({
      ...item,

      desc: item.desc ?? "",
      hsn: item.hsn ?? "",

      qty: Number(item.qty ?? 0),
      rate: Number(item.rate ?? 0),
      discountPct: Number(item.discountPct ?? 0),
      taxPct: Number(item.taxPct ?? 0),

      taxLabel: item.taxLabel ?? "",

      baseAmount: Number(item.baseAmount ?? 0),
      taxAmount: Number(item.taxAmount ?? 0),
      amount: Number(item.amount ?? 0),
    })),

    // Totals
    subtotal: Number(purchase.subtotal ?? 0),
    tax: Number(purchase.tax ?? 0),

    taxBreakdown: (purchase.taxBreakdown ?? []).map((row) => ({
      rate: Number(row.rate ?? 0),
      taxable: Number(row.taxable ?? 0),
    })),

    amount: Number(purchase.amount ?? 0),
    paid: Number(purchase.paid ?? 0),

    // Payment
    mode: purchase.mode ?? "Credit",

    // Payment status
    status: purchase.status ?? "Unpaid",

    // Notes
    notes: purchase.notes ?? "",

    // Mongo timestamps
    createdAt: purchase.createdAt ?? null,
    updatedAt: purchase.updatedAt ?? null,
  }
}
export function normalizeParty(party, index = 0) {
  if (!party) return null;

  return {
    // Serial Number
    sr: index + 1,

    // PostgreSQL ID
    id: String(party.party_id ?? ""),

    // Basic Party Information
    name: party.party_name ?? "",
    companyName: party.party_name ?? "",
    type: party.party_type ?? "Customer",
    accountGroup: party.account_group ?? "",
    partyCode: "",

    // Tax Information
    gstin: party.gstin ?? "",
    taxID: "",

    // Contact Information
    primaryContactName: "",
    primaryContactRole: party.contact_role ?? "",
    phone: party.contact_number ?? "",
    email: party.email ?? "",

    // Address
    address: {
      addressLine1: party.address ?? "",
      city: party.city ?? "",
      state: party.state ?? "",
      postalCode: party.postal_code ?? "",
      country: party.country ?? "",
    },

    // Payment
    paymentTerm: party.payment_terms ?? "",
    creditLimit: 0,
    currency: party.currency ?? "INR",
    discountStructure: party.discount_structure ?? "",

    // Bank
    bank: {
      bankName: party.bank_name ?? "",
      ifsc: party.ifsc ?? "",
      accountNo: party.account_no ?? "",
    },

    // Partner / Shipping
    partnerRoles: party.partner_roles
      ? [party.partner_roles]
      : [],

    shippingMethods: party.shipping_methods
      ? [party.shipping_methods]
      : [],

    // Status
    status: party.status ?? "Active",

    // Remarks
    remarks: {
      notes: party.notes ?? "",
      openingBalance: Number(party.opening_balance ?? 0),
      carrierInfo: party.carrier_info ?? "",
      supplierDetails: party.supplier_details ?? "",
    },

    // Location
    location: {
      latitude: Number(party.latitude ?? 0),
      longitude: Number(party.longitude ?? 0),
    },

    // Ledger
    balance: Number(party.balance ?? 0),
    drCr: party.dr_cr ?? "DR",

    // Timestamps
    createdAt: party.created_at ?? null,
    updatedAt: party.updated_at ?? null,
  };
}


// this is mainly for gst initialization and other business details
export const BUSINESS = {
  name: 'Ram Kishore & Sons',
  gstin: '09ABCDE1234F1Z5',
  phone: '+91 9876543210',
  email: 'ramkishore@bizledger.in',
  address: 'Shop No. 14, Civil Lines, Prayagraj, UP — 211001',
  city: 'Prayagraj, UP',
  initials: 'RK',
  fy: '2024–25',
  bank: 'State Bank of India',
  account: 'XXXX XXXX 4821',
  ifsc: 'SBIN0001234',
}

export const REVENUE_DATA = [
  { month: 'Apr', current: 82000, prev: 68000 },
  { month: 'May', current: 96000, prev: 74000 },
  { month: 'Jun', current: 74000, prev: 80000 },
  { month: 'Jul', current: 110000, prev: 88000 },
  { month: 'Aug', current: 88000, prev: 76000 },
  { month: 'Sep', current: 124000, prev: 94000 },
  { month: 'Oct', current: 102000, prev: 86000 },
  { month: 'Nov', current: 118000, prev: 100000 },
  { month: 'Dec', current: 92000, prev: 82000 },
  { month: 'Jan', current: 104000, prev: 90000 },
  { month: 'Feb', current: 98000, prev: 88000 },
  { month: 'Mar', current: 124000, prev: 105000 },
]

export async function INIT_INVOICES() {
  const response = await fetch("/api/newInvoice", {
    method: "GET",
    cache: "no-store",
  })

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(
      result.message || "Failed to fetch invoices"
    )
  }

  return (result.data ?? [])
    .map(normalizeInvoice)
    .filter(Boolean)
}
export async function INIT_PARTIES() {
  const response = await fetch("/api/newParty", {
    method: "GET",
    cache: "no-store",
  });

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(
      result.message || "Failed to fetch parties"
    )
  }

  return (result.data ?? []).map((party, index) =>
    normalizeParty(party, index)
  );
}
export async function INIT_PURCHASES() {
  const response = await fetch("/api/newPurchase", {
    method: "GET",
    cache: "no-store",
  })

  const result = await response.json()

  if (!response.ok || !result.success) {
    throw new Error(
      result.message || "Failed to fetch purchases"
    )
  }

  return (result.data ?? [])
    .map(normalizePurchase)
    .filter(Boolean)
}

export async function INIT_EXPENSES() {
  const response = await fetch('/api/Expense', {
    method: 'GET',
    cache: "no-store",
  })

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Failed to fetch expenses")
  }

  return (result.data ?? []).map((expenses) => ({
    id: String(expenses.expense_id ?? expenses.id ?? ""),

    name: expenses.title ?? "",
    desc: expenses.title ?? "",
    category: expenses.category ?? "",
    amount: Number(expenses.amount ?? 0),
    date: expenses.expense_date.split('T')[0] ?? "",

    paymentMode: expenses.mode ?? 'Cash',
    notes: expenses.notes ?? '',
  }))

}

export const CASH_ENTRIES = [
  { date: '01 Apr', narration: 'Opening Balance', credit: 45200, debit: 0 },
  { date: '01 Apr', narration: 'Cash Sale – Patel', credit: 8000, debit: 0 },
  { date: '01 Apr', narration: 'Rent Paid', credit: 0, debit: 15000 },
  { date: '02 Apr', narration: 'Cash Sale – Mehta', credit: 12000, debit: 0 },
  { date: '02 Apr', narration: 'Electricity Bill', credit: 0, debit: 4200 },
  { date: '03 Apr', narration: 'Cash Purchase', credit: 0, debit: 9800 },
  { date: '03 Apr', narration: 'Cash Sale – Joshi', credit: 9800, debit: 0 },
]

export const BANK_ENTRIES = [
  { date: '01 Apr', description: 'NEFT – Gupta & Sons', credit: 10000, debit: 0 },
  { date: '01 Apr', description: 'UPI to Meridian Supplies', credit: 0, debit: 25000 },
  { date: '02 Apr', description: 'RTGS – National Dist.', credit: 0, debit: 62000 },
  { date: '03 Apr', description: 'Salary Transfer', credit: 0, debit: 65000 },
]



export async function INIT_WORKERS() {
  const response = await fetch("/api/Worker", {
    method: "GET",
    cache: "no-store",
  })

  const result = await response.json()

  console.log("WORKER GET RESPONSE:", result)

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Failed to fetch workers")
  }

  return (result.data ?? []).map((worker) => ({
    id: String(worker._id ?? worker.id ?? ""),

    name: worker.Name ?? "",
    role: worker.Role ?? "",
    phone: worker.Phone ?? "",
    salary: Number(worker.Salary ?? 0),
    join: worker.joinDate ?? "",

    paid: Boolean(worker.paid ?? false),
    advance: Number(worker.advance ?? 0),
  }))
}
export const BACKUPS = [
  { date: '04 Apr 09:00', size: '12.4 MB', type: 'Auto', status: 'OK' },
  { date: '03 Apr 23:00', size: '12.1 MB', type: 'Auto', status: 'OK' },
  { date: '02 Apr 23:00', size: '11.9 MB', type: 'Auto', status: 'OK' },
  { date: '01 Apr 14:30', size: '11.8 MB', type: 'Manual', status: 'OK' },
]

// ── Central persisted ERP state (import + runtime mutations) ───────────────

export const ERP_STORAGE_KEY = 'bizledger.erp.state'
export const ERP_STATE_VERSION = 1

/** @typedef {object} ErpState */

export function getDefaultErpState() {
  return {
    version: ERP_STATE_VERSION,

    invoices: [],

    parties: [],
    purchases: [],
    expenses: [],
    workers: [],

    items: [],

    business: { ...BUSINESS },

    revenueData: structuredCloneSafe(REVENUE_DATA),
    cashEntries: structuredCloneSafe(CASH_ENTRIES),
    bankEntries: structuredCloneSafe(BANK_ENTRIES),
    backups: structuredCloneSafe(BACKUPS),

    importMeta: null,
  }
}
function structuredCloneSafe(value) {
  try {
    return structuredClone(value)
  } catch {
    return JSON.parse(JSON.stringify(value))
  }
}

function mergeWithDefaults(partial = {}) {
  const defaults = getDefaultErpState()
  return {
    ...defaults,
    ...partial,
    business: { ...defaults.business, ...(partial.business || {}) },
    invoices: Array.isArray(partial.invoices) ? partial.invoices : Array.isArray(partial.sales) ? partial.sales : defaults.invoices,
    parties: Array.isArray(partial.parties) ? partial.parties : defaults.parties,
    purchases: Array.isArray(partial.purchases) ? partial.purchases : defaults.purchases,
    expenses: Array.isArray(partial.expenses) ? partial.expenses : defaults.expenses,
    workers: Array.isArray(partial.workers) ? partial.workers : defaults.workers,
    items: Array.isArray(partial.items) ? partial.items : Array.isArray(partial.products) ? partial.products : defaults.items,
    revenueData: Array.isArray(partial.revenueData) ? partial.revenueData : defaults.revenueData,
    cashEntries: Array.isArray(partial.cashEntries) ? partial.cashEntries : defaults.cashEntries,
    bankEntries: Array.isArray(partial.bankEntries) ? partial.bankEntries : defaults.bankEntries,
    backups: Array.isArray(partial.backups) ? partial.backups : defaults.backups,
    importMeta: partial.importMeta ?? defaults.importMeta,
  }
}

export function loadErpState() {
  if (typeof window === 'undefined') return getDefaultErpState()
  try {
    const raw = window.localStorage.getItem(ERP_STORAGE_KEY)
    if (!raw) return getDefaultErpState()
    return mergeWithDefaults(JSON.parse(raw))
  } catch {
    return getDefaultErpState()
  }
}
// ************************************************************************This function is going to replace loadErpState()************************************************************************************
export async function initializeErpData() {
  const [
    invoices,
    parties,
    purchases,
    workers,
    expenses,
  ] = await Promise.all([
    INIT_INVOICES(),
    INIT_PARTIES(),
    INIT_PURCHASES(),
    INIT_WORKERS(),
    INIT_EXPENSES(),
  ])

  const cached = loadErpState()

  const state = {
    ...cached,
    invoices,
    parties,
    purchases,
    workers,
    expenses
  }

  saveErpState(state)

  return state
}
export function saveErpState(state) {
  if (typeof window === 'undefined' || !state) return false
  try {
    const { _importStats, ...persistable } = state
    window.localStorage.setItem(ERP_STORAGE_KEY, JSON.stringify(persistable))
    return true
  } catch {
    return false
  }
}

export function clearErpState() {
  if (typeof window === 'undefined') return
  window.localStorage.removeItem(ERP_STORAGE_KEY)
}

export async function applyImportPayloadToStore(payload, meta = {}) {
  const { mergeImportIntoErpState } = await import('./importBridge.js')
  const current = loadErpState()
  const merged = mergeImportIntoErpState(current, payload, meta)
  const { _importStats, ...persistable } = merged
  saveErpState(persistable)
  return { state: persistable, stats: _importStats }
}

