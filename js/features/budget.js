/* Day Rhythm Hub v4.6.0 — Budget, PNC/Cash App Meta, Brass Gauges, Procurement & Pay Calendar */
"use strict";

// =======================================================================
// BUDGET & PAYCHECK CALCULATOR MODULE (localStorage: day_rhythm_budget_v2)
// =======================================================================
const BUDGET_STORAGE_KEY = "day_rhythm_budget_v8";

const BUDGET_CATEGORIES = [
  { key: "non_negotiable", label: "Non-Negotiable", emoji: "🛡️", color: "#f8de8c", border: "rgba(248, 222, 140, 0.52)" },
  { key: "bills",          label: "Bills & Subscriptions", emoji: "📄", color: "#7dd3fc", border: "rgba(125, 211, 252, 0.46)" },
  { key: "pets_health",    label: "Pets & Health", emoji: "🐾", color: "#6ee7b7", border: "rgba(110, 231, 183, 0.48)" },
  { key: "savings",        label: "Savings & Goals", emoji: "🏦", color: "#34d399", border: "rgba(52, 211, 153, 0.52)" },
  { key: "car",            label: "Car & Maintenance", emoji: "🚗", color: "#fdba74", border: "rgba(253, 186, 116, 0.48)" },
  { key: "work",           label: "Work", emoji: "🏭", color: "#fbbf24", border: "rgba(251, 191, 36, 0.48)" },
  { key: "personal",       label: "Personal / Discretionary", emoji: "✨", color: "#fda4af", border: "rgba(253, 164, 175, 0.46)" }
];

function inferBudgetCategory(ex) {
  if (ex && ex.cat && BUDGET_CATEGORIES.some((c) => c.key === ex.cat)) return ex.cat;
  const n = String((ex && ex.name) || "").toLowerCase();
  if (/^(rent|gas|food|service|giving|christian giving)\b/.test(n)) return "non_negotiable";
  if (/progressive|public storage|vca|spotify|amazon|prime|straight talk|phone|sezzle|gemini|faithgpt/.test(n)) return "bills";
  if (/annie|doctor|vet|meds|heart/.test(n)) return "pets_health";
  if (/savings|wrap/.test(n)) return "savings";
  if (/oil|engine|cooling|radiator|trunk rack|rearview|mirror cam|center cap|tint|interior|emblem|flowmaster|cornering|transmission|actuator|strut|spring|vinyl|second car/.test(n)) return "car";
  return "personal";
}

function getBudgetCatMeta(catKey) {
  return BUDGET_CATEGORIES.find((c) => c.key === catKey) || BUDGET_CATEGORIES[BUDGET_CATEGORIES.length - 1];
}

function makeBaseline(pcId, prefix) {
  return [
    { id: prefix + "_rent", emoji: "🏠", name: "Rent", amount: 310, due: "", note: "Biweekly", cat: "non_negotiable", paycheckId: pcId, paid: false },
    { id: prefix + "_giv",  emoji: "💙", name: "Giving (Service)", amount: 80, spent: 0, due: "", note: "Per check", cat: "non_negotiable", paycheckId: pcId, paid: false },
    { id: prefix + "_food", emoji: "🥩", name: "Food", amount: 50, spent: 0, due: "", note: "Per check", cat: "non_negotiable", paycheckId: pcId, paid: false },
    { id: prefix + "_gas",  emoji: "⛽", name: "Gas", amount: 50, spent: 0, due: "", note: "Per check", cat: "non_negotiable", paycheckId: pcId, paid: false },
    { id: prefix + "_sav",  emoji: "🤑", name: "Savings", amount: 50, due: "", note: "Per check", cat: "savings", paycheckId: pcId, paid: false }
  ];
}

function defaultBudgetState() {
  return {
    activePaycheckId: "pc_dec18",
    migratedPendingBacklogV1: true,
    migratedCalendarAlignV4625: true,
    migratedAllocationSlidersV4626: true,
    paychecks: [
      { id: "pc_dec18", name: "Dec 18", payDate: "2026-12-18", rate: 18.09, hours: 80, otHours: 16.23, diff50: 11.30, diff25: 35.05, bonus: 169.47, taxPct: 15.7, deduct: 61.97, override: 1622.55, isActual: true },
      { id: "pc_jan1",  name: "Jan 1",  payDate: "2027-01-01", rate: 18.09, hours: 80, otHours: 16, diff50: 0, diff25: 0, bonus: 0, taxPct: 14.5, deduct: 61.97, override: "" },
      { id: "pc_jan15", name: "Jan 15", payDate: "2027-01-15", rate: 18.09, hours: 80, otHours: 16, diff50: 0, diff25: 0, bonus: 0, taxPct: 14.5, deduct: 61.97, override: "" },
      { id: "pc_jan29", name: "Jan 29", payDate: "2027-01-29", rate: 18.09, hours: 80, otHours: 16, diff50: 0, diff25: 0, bonus: 0, taxPct: 14.5, deduct: 61.97, override: "" },
      { id: "pc_feb12", name: "Feb 12", payDate: "2027-02-12", rate: 18.09, hours: 80, otHours: 16, diff50: 0, diff25: 0, bonus: 0, taxPct: 14.5, deduct: 61.97, override: "" },
      { id: "pc_feb26", name: "Feb 26", payDate: "2027-02-26", rate: 18.09, hours: 80, otHours: 16, diff50: 0, diff25: 0, bonus: 0, taxPct: 14.5, deduct: 61.97, override: "" },
      { id: "pc_mar12", name: "Mar 12", payDate: "2027-03-12", rate: 18.09, hours: 80, otHours: 16, diff50: 0, diff25: 0, bonus: 0, taxPct: 14.5, deduct: 61.97, override: "" },
      { id: "pc_mar26", name: "Mar 26", payDate: "2027-03-26", rate: 18.09, hours: 80, otHours: 16, diff50: 0, diff25: 0, bonus: 0, taxPct: 14.5, deduct: 61.97, override: "" }
    ],
    expenses: [
      // Dec 18 (Active — Food/Gas/Savings $50 each + Rent $310 + Gemini Pro $21.31 = $1,091.31)
      { id: "d18_food", emoji: "🥩", name: "Food", amount: 50, spent: 0, due: "", note: "Per check", paycheckId: "pc_dec18", paid: false },
      { id: "d18_gas", emoji: "⛽", name: "Gas", amount: 50, spent: 0, due: "", note: "Per check", paycheckId: "pc_dec18", paid: false },
      { id: "d18_sav", emoji: "🤑", name: "Savings", amount: 50, due: "", note: "Per check", paycheckId: "pc_dec18", paid: false },
      { id: "d18_rent", emoji: "🏠", name: "Rent", amount: 310, due: "Dec 18", dueDate: "2026-12-18", dueDay: 18, note: "Biweekly", cat: "non_negotiable", paycheckId: "pc_dec18", paid: false },
      { id: "d18_1", emoji: "🐾", name: "Annie's UT Adrenal Panel", amount: 550, due: "", note: "Veterinary care", paycheckId: "pc_dec18", paid: false },
      { id: "d18_2", emoji: "💚", name: "Doctor Refund", amount: 120, due: "", note: "Credit back", paycheckId: "pc_dec18", paid: false, isCredit: true },
      { id: "d18_3", emoji: "🎁", name: "Christmas Presents", amount: 90, due: "", note: "$25 Sezzle down payment • Mom, Jacob, Grandma, and Grandpa", paycheckId: "pc_dec18", paid: false },
      { id: "d18_4", emoji: "📦", name: "Amazon", amount: 50, due: "", note: "Order", paycheckId: "pc_dec18", paid: false },
      { id: "d18_6", emoji: "🛒", name: "Walmart", amount: 40, due: "", note: "Errands", paycheckId: "pc_dec18", paid: false },
      { id: "d18_7", emoji: "🎨", name: "Practice Vinyl", amount: 0, due: "", note: "Amount TBD", paycheckId: "pc_dec18", paid: false },
      { id: "d18_gem", emoji: "✨", name: "Gemini Pro", amount: 21.31, due: "26th", note: "Google AI Pro 5 TB • PNC", dueDay: 26, paycheckId: "pc_dec18", paid: false },

      // Jan 1, 2027 (NO Savings $50; Rent $310 + Dec 25 Progressive PAID Dec 28 + Amazon Prime PAID Dec 30 + Sezzle $20; FaithGPT moved to Jan 16)
      { id: "j1_food", emoji: "🥩", name: "Food", amount: 50, spent: 0, due: "", note: "Per check", cat: "non_negotiable", paycheckId: "pc_jan1", paid: false },
      { id: "j1_gas", emoji: "⛽", name: "Gas", amount: 50, spent: 0, due: "", note: "Per check", cat: "non_negotiable", paycheckId: "pc_jan1", paid: false },
      { id: "j1_piss", emoji: "🧪", name: "Piss", amount: 17, due: "", note: "As needed • Alien Smoke and Vape", cat: "personal", tripStore: "Alien Smoke and Vape", store: "Alien Smoke and Vape", isOneOff: true, paycheckId: "pc_jan1", paid: false },
      { id: "j1_giv", emoji: "💙", name: "Giving (Service)", amount: 80, spent: 0, due: "", note: "Per check", cat: "non_negotiable", paycheckId: "pc_jan1", paid: false },
      { id: "j1_rent", emoji: "🏠", name: "Rent", amount: 310, due: "Jan 1", dueDate: "2027-01-01", dueDay: 1, note: "Biweekly", cat: "non_negotiable", paycheckId: "pc_jan1", paid: false },
      { id: "j1_prog", emoji: "🚘", name: "Progressive", amount: 126.91, due: "Dec 25", note: "Auto insurance • Paid Dec 28 (PNC ••4689)", dueDate: "2026-12-25", dueDay: 25, paycheckId: "pc_jan1", paid: true, paidPriorCheck: true, paidAt: "2026-12-28T18:00:00Z" },
      { id: "j1_stor", emoji: "📦", name: "Public Storage", amount: 42, due: "Jan 1", note: "Monthly bill • Calendar: Jan 1", dueDate: "2027-01-01", dueDay: 1, cat: "bills", paycheckId: "pc_jan1", paid: false },
      { id: "j1_vca", emoji: "❤️", name: "VCA Care Club", amount: 84, due: "Dec 29", note: "Pet wellness plan • Calendar: Dec 29", dueDate: "2026-12-29", dueDay: 29, cat: "bills", paycheckId: "pc_jan1", paid: false },
      { id: "j1_sez", emoji: "💳", name: "Sezzle Anywhere", amount: 20, due: "Jan 11", note: "Subscription", dueDate: "2027-01-11", dueDay: 11, cat: "bills", paycheckId: "pc_jan1", paid: false },
      { id: "j1_prime", emoji: "📦", name: "Amazon Prime", amount: 14, due: "Dec 30", note: "Membership • Paid Dec 30 (Cash App)", dueDate: "2026-12-30", dueDay: 30, cat: "bills", paycheckId: "pc_jan1", paid: true, paidPriorCheck: true, paidAt: "2026-12-30T13:00:00Z" },
      { id: "j1_phone", emoji: "📱", name: "Straight Talk", amount: 45, due: "Jan 13", note: "Phone plan • Calendar: Jan 13", dueDate: "2027-01-13", dueDay: 13, cat: "bills", paycheckId: "pc_jan1", paid: false },
      { id: "j1_wrap", emoji: "✨", name: "Wrap — First Half", amount: 450, due: "", note: "Savings set-aside", paycheckId: "pc_jan1", paid: false },
      { id: "j1_bud", emoji: "🌿", name: "Bud", amount: 200, due: "", note: "Monthly", paycheckId: "pc_jan1", paid: false },
      { id: "j1_rack", emoji: "🚗", name: "Trunk Rack Down Payment", amount: 50, due: "", note: "Cadillac", paycheckId: "pc_jan1", paid: false },
      { id: "j1_annie", emoji: "🐾", name: "Annie's Heart Meds", amount: 100, due: "", note: "Initial refill (recurring starts Jan 15)", cat: "pets_health", paycheckId: "pc_jan1", paid: false },

      // Jan 15, 2027 (Rent $310; FaithGPT Jan 16 $20 + Spotify Jan 18 $14 + Gemini Pro Jan 26 $21.31)
      ...makeBaseline("pc_jan15", "j15"),
      { id: "j15_fgpt", emoji: "✝️", name: "FaithGPT", amount: 20, due: "Jan 16", note: "Monthly subscription", dueDate: "2027-01-16", dueDay: 16, cat: "bills", expenseBucket: "core", paycheckId: "pc_jan15", paid: false },
      { id: "j15_spot", emoji: "🎵", name: "Spotify", amount: 14, due: "Jan 18", note: "Subscription • Calendar: Jan 18", dueDate: "2027-01-18", dueDay: 18, cat: "bills", paycheckId: "pc_jan15", paid: false },
      { id: "j15_annie", emoji: "🐾", name: "Annie's Meds", amount: 100, due: "", note: "Monthly recurring • opposite Bud check", cat: "pets_health", paycheckId: "pc_jan15", paid: false },
      { id: "j15_gem", emoji: "✨", name: "Gemini Pro", amount: 21.31, due: "Jan 26", note: "Google AI Pro 5 TB ($19.99+tax) • First charge Jan 26 • PNC", dueDate: "2027-01-26", dueDay: 26, cat: "bills", paycheckId: "pc_jan15", paid: false },
      { id: "j15_amz", emoji: "📦", name: "Amazon", amount: 16, due: "24th", note: "Monthly bill", dueDay: 24, paycheckId: "pc_jan15", paid: false },
      { id: "j15_wrap2", emoji: "✨", name: "Wrap — Second Half", amount: 450, due: "", note: "Savings set-aside", paycheckId: "pc_jan15", paid: false },
      { id: "j15_oil", emoji: "🛢️", name: "Oil Change", amount: 80, due: "", note: "Maintenance", paycheckId: "pc_jan15", paid: false },
      { id: "j15_cam", emoji: "📹", name: "Rearview Mirror Camera", amount: 130, due: "", note: "Upgrade", paycheckId: "pc_jan15", paid: false },
      { id: "j15_eng", emoji: "🔧", name: "Engine & Cooling Parts", amount: 150, due: "", note: "Upper radiator hose, coolant tensioner, water pump belt, valve cover gasket, and torque strut mounts", paycheckId: "pc_jan15", paid: false },

      // Jan 29, 2027 (Core incl. Rent $310 + Jan 25 Progressive + Jan 29 VCA $84 + Sezzle $20 + Amazon Prime Jan 30; Planned $1,250)
      ...makeBaseline("pc_jan29", "j29"),
      { id: "j29_prog", emoji: "🚘", name: "Progressive", amount: 126, due: "Jan 25", note: "Auto insurance", dueDate: "2027-01-25", dueDay: 25, paycheckId: "pc_jan29", paid: false },
      { id: "j29_stor", emoji: "📦", name: "Public Storage", amount: 42, due: "1st", note: "Monthly bill", dueDay: 1, paycheckId: "pc_jan29", paid: false },
      { id: "j29_sez", emoji: "💳", name: "Sezzle Anywhere", amount: 20, due: "11th", note: "Subscription", dueDay: 11, paycheckId: "pc_jan29", paid: false },
      { id: "j29_prime", emoji: "📦", name: "Amazon Prime", amount: 14, due: "Jan 30", dueDate: "2027-01-30", note: "Membership • Cash App", dueDay: 30, cat: "bills", paycheckId: "pc_jan29", paid: false },
      { id: "j29_vca", emoji: "❤️", name: "VCA Care Club", amount: 84, due: "Jan 29", note: "Pet wellness plan • Calendar: Jan 29", dueDate: "2027-01-29", dueDay: 29, cat: "bills", paycheckId: "pc_jan29", paid: false },
      { id: "j29_pix", emoji: "📱", name: "Unlocked Pixel 7 Pro or Better + Case", amount: 250, due: "", note: "Planned • Sezzle Mobile", paycheckId: "pc_jan29", paid: false, isPlanned: true, held: false },
      { id: "j29_caps", emoji: "🛞", name: "4 Center Caps", amount: 350, due: "", note: "Planned", paycheckId: "pc_jan29", paid: false, isPlanned: true, held: false },
      { id: "j29_tint", emoji: "🕶️", name: "Windshield Tint Kit", amount: 50, due: "", note: "Planned • Windshield only", paycheckId: "pc_jan29", paid: false, isPlanned: true, held: false },
      { id: "j29_int", emoji: "⚜️", name: "Interior & Emblems", amount: 150, due: "", note: "Planned", paycheckId: "pc_jan29", paid: false, isPlanned: true, held: false },
      { id: "j29_flow", emoji: "🔊", name: "Flowmasters", amount: 300, due: "", note: "Planned", paycheckId: "pc_jan29", paid: false, isPlanned: true, held: false },
      { id: "j29_lamp", emoji: "💡", name: "Cornering Lamps", amount: 100, due: "", note: "Planned", paycheckId: "pc_jan29", paid: false, isPlanned: true, held: false },
      { id: "j29_trns", emoji: "⚙️", name: "Transmission Fluid", amount: 50, due: "", note: "Planned", paycheckId: "pc_jan29", paid: false, isPlanned: true, held: false },

      // Feb 12 (Gemini Pro moved to Feb 26 check)
      ...makeBaseline("pc_feb12", "f12"),
      { id: "f12_phone", emoji: "📱", name: "Straight Talk", amount: 45, due: "13th", note: "Phone plan", dueDay: 13, paycheckId: "pc_feb12", paid: false },
      { id: "f12_annie", emoji: "🐾", name: "Annie's Meds", amount: 100, due: "", note: "Monthly recurring • opposite Bud check", cat: "pets_health", paycheckId: "pc_feb12", paid: false },
      { id: "f12_fgpt", emoji: "✝️", name: "FaithGPT", amount: 20, due: "Feb 16", dueDate: "2027-02-16", note: "Monthly subscription", dueDay: 16, cat: "bills", expenseBucket: "core", paycheckId: "pc_feb12", paid: false },
      { id: "f12_spot", emoji: "🎵", name: "Spotify", amount: 14, due: "18th", note: "Subscription", dueDay: 18, paycheckId: "pc_feb12", paid: false },
      { id: "f12_amz", emoji: "📦", name: "Amazon", amount: 16, due: "24th", note: "Monthly bill", dueDay: 24, paycheckId: "pc_feb12", paid: false },
      { id: "f12_car2", emoji: "🚗", name: "Second Car", amount: 0, due: "", note: "Amount TBD", paycheckId: "pc_feb12", paid: false },

      // Feb 26 (includes Feb 25 Progressive + Feb 26 Gemini Pro $21.31 + Feb 28 VCA $84 + Sezzle $20 + Amazon Prime Feb 28)
      ...makeBaseline("pc_feb26", "f26"),
      { id: "f26_prog", emoji: "🚘", name: "Progressive", amount: 126, due: "Feb 25", note: "Auto insurance", dueDate: "2027-02-25", dueDay: 25, paycheckId: "pc_feb26", paid: false },
      { id: "f26_gem", emoji: "✨", name: "Gemini Pro", amount: 21.31, due: "26th", note: "Google AI Pro 5 TB • PNC", dueDay: 26, paycheckId: "pc_feb26", paid: false },
      { id: "f26_stor", emoji: "📦", name: "Public Storage", amount: 42, due: "1st", note: "Monthly bill", dueDay: 1, paycheckId: "pc_feb26", paid: false },
      { id: "f26_sez", emoji: "💳", name: "Sezzle Anywhere", amount: 20, due: "11th", note: "Subscription", dueDay: 11, paycheckId: "pc_feb26", paid: false },
      { id: "f26_prime", emoji: "📦", name: "Amazon Prime", amount: 14, due: "Feb 28", dueDate: "2027-02-28", note: "Membership • Cash App (Feb 28)", dueDay: 30, cat: "bills", paycheckId: "pc_feb26", paid: false },
      { id: "f26_vca", emoji: "❤️", name: "VCA Care Club", amount: 84, due: "Feb 28", note: "Pet wellness plan • Calendar: Feb 28 (clamped from 29th)", dueDate: "2027-02-28", dueDay: 29, cat: "bills", paycheckId: "pc_feb26", paid: false },

      // Mar 12 (Gemini Pro moved to Mar 26 check)
      ...makeBaseline("pc_mar12", "m12"),
      { id: "m12_phone", emoji: "📱", name: "Straight Talk", amount: 45, due: "13th", note: "Phone plan", dueDay: 13, paycheckId: "pc_mar12", paid: false },
      { id: "m12_annie", emoji: "🐾", name: "Annie's Meds", amount: 100, due: "", note: "Monthly recurring • opposite Bud check", cat: "pets_health", paycheckId: "pc_mar12", paid: false },
      { id: "m12_fgpt", emoji: "✝️", name: "FaithGPT", amount: 20, due: "Mar 16", dueDate: "2027-03-16", note: "Monthly subscription", dueDay: 16, cat: "bills", expenseBucket: "core", paycheckId: "pc_mar12", paid: false },
      { id: "m12_spot", emoji: "🎵", name: "Spotify", amount: 14, due: "18th", note: "Subscription", dueDay: 18, paycheckId: "pc_mar12", paid: false },
      { id: "m12_amz", emoji: "📦", name: "Amazon", amount: 16, due: "24th", note: "Monthly bill", dueDay: 24, paycheckId: "pc_mar12", paid: false },

      // Mar 26 (covers Mar 25 Progressive $126 + Mar 26 Gemini Pro $21.31 + Mar 29 VCA $84 + Mar 30 Amazon Prime + Apr 1 Public Storage; Apr 9 check covers Apr 11 Sezzle + Apr 16 FaithGPT)
      ...makeBaseline("pc_mar26", "m26"),
      { id: "m26_gem", emoji: "✨", name: "Gemini Pro", amount: 21.31, due: "26th", note: "Google AI Pro 5 TB • PNC", dueDay: 26, paycheckId: "pc_mar26", paid: false },
      { id: "m26_stor", emoji: "📦", name: "Public Storage", amount: 42, due: "1st", note: "Monthly bill", dueDay: 1, paycheckId: "pc_mar26", paid: false },
      { id: "m26_prog", emoji: "🚘", name: "Progressive", amount: 126, due: "Mar 25", note: "Auto insurance", dueDate: "2027-03-25", dueDay: 25, cat: "bills", paycheckId: "pc_mar26", paid: false },
      { id: "m26_prime", emoji: "📦", name: "Amazon Prime", amount: 14, due: "Mar 30", dueDate: "2027-03-30", note: "Membership • Cash App", dueDay: 30, cat: "bills", paycheckId: "pc_mar26", paid: false },
      { id: "m26_vca", emoji: "❤️", name: "VCA Care Club", amount: 84, due: "Mar 29", note: "Pet wellness plan • Calendar: Mar 29", dueDate: "2027-03-29", dueDay: 29, cat: "bills", paycheckId: "pc_mar26", paid: false }
    ]
  };
}

function loadBudgetState() {
  try {
    const raw = window.localStorage.getItem(BUDGET_STORAGE_KEY);
    if (!raw) return defaultBudgetState();
    const p = JSON.parse(raw);
    if (!p || !Array.isArray(p.paychecks) || !p.paychecks.length || !Array.isArray(p.expenses)) {
      return defaultBudgetState();
    }
    p.expenses.forEach((ex) => {
      if (ex && typeof ex.note === "string" && /visa[\s-]*8133/i.test(ex.note)) {
        ex.note = ex.note.replace(/visa[\s-]*8133/ig, "PNC");
      }
    });
    const defChecks = defaultBudgetState().paychecks;
    p.paychecks.forEach((pc) => {
      const def = defChecks.find((d) => d.id === pc.id);
      if (!def) return;
      const isBlank = (pc.rate === "" || pc.rate === undefined) && (pc.hours === "" || pc.hours === undefined) && (pc.override === "" || pc.override === undefined);
      if (isBlank && def.rate !== "") {
        Object.assign(pc, {
          rate: def.rate, hours: def.hours, otHours: def.otHours,
          diff50: def.diff50, diff25: def.diff25, bonus: def.bonus,
          taxPct: def.taxPct, deduct: def.deduct, override: def.override,
          isActual: def.isActual || false
        });
      }
    });
    // Migrate legacy p_1, p_3, p_4 out of pc_pending so Procurement is the single source of truth (zero duplicates)
    p.expenses = p.expenses.filter((e) => !(e.paycheckId === "pc_pending" && (e.id === "p_1" || e.id === "p_3" || e.id === "p_4")));
    return p;
  } catch (err) {
    return defaultBudgetState();
  }
}

// === V4.6.0: Persistent per-bill Payment Mode & Card/Source (cached, PNC + Cash App) ===
const BILL_PAY_META_KEY = "day_rhythm_bill_payment_meta_v1";
const BILL_SOURCE_PRESETS = ["PNC", "Cash App", "Debit", "Sezzle", "Cash", "Bank / ACH"];
let activeSourcePickerExpId = null;
let _billPayMetaCache = null;

function normalizeBillMetaKey(name) {
  return String(name || "")
    .toLowerCase()
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, " ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function getBillSourceSlug(src) {
  const s = String(src || "").trim().toLowerCase();
  if (s === "pnc" || /^visa[\s-]*8133$/i.test(s)) return "pnc";
  if (s === "cash app" || s === "cashapp") return "cash_app";
  return "";
}

function loadBillPayMetaMap() {
  if (_billPayMetaCache) return _billPayMetaCache;
  try {
    const raw = window.localStorage.getItem(BILL_PAY_META_KEY);
    if (!raw) { _billPayMetaCache = {}; return _billPayMetaCache; }
    const parsed = JSON.parse(raw);
    const map = (parsed && typeof parsed === "object" && !Array.isArray(parsed)) ? parsed : {};
    let migrated = false;
    Object.keys(map).forEach((k) => {
      const entry = map[k];
      if (entry && typeof entry.source === "string" && /visa[\s-]*8133/i.test(entry.source)) {
        entry.source = "PNC";
        migrated = true;
      }
    });
    _billPayMetaCache = map;
    if (migrated) saveBillPayMetaMap(map);
    return _billPayMetaCache;
  } catch (e) {
    _billPayMetaCache = {};
    return _billPayMetaCache;
  }
}

function saveBillPayMetaMap(map) {
  _billPayMetaCache = map || {};
  try {
    window.localStorage.setItem(BILL_PAY_META_KEY, JSON.stringify(_billPayMetaCache));
  } catch (e) {}
}

function inferExplicitBillSource(ex) {
  if (!ex) return "";
  const combined = String(ex.name || "") + " " + String(ex.note || "");
  if (/\bpnc\b|visa[\s-]*8133/i.test(combined)) return "PNC";
  if (/cash\s*app/i.test(combined)) return "Cash App";
  if (/\bsezzle\b/i.test(combined)) return "Sezzle";
  return "";
}

function getBillPayMeta(ex) {
  const key = normalizeBillMetaKey(ex && ex.name);
  const map = loadBillPayMetaMap();
  const saved = (key && map[key] && typeof map[key] === "object") ? map[key] : null;
  const mode = (saved && (saved.mode === "auto" || saved.mode === "manual")) ? saved.mode : "";
  let source = "";
  if (saved && saved.sourceTouched) {
    source = String(saved.source || "").trim();
  } else if (saved && saved.source) {
    source = String(saved.source).trim();
  } else {
    source = inferExplicitBillSource(ex);
  }
  return { key, mode, source };
}

function setBillPayMode(billName, nextMode) {
  const key = normalizeBillMetaKey(billName);
  if (!key) return;
  const map = loadBillPayMetaMap();
  const cur = (map[key] && typeof map[key] === "object") ? { ...map[key] } : {};
  cur.mode = (nextMode === "auto" || nextMode === "manual") ? nextMode : "";
  map[key] = cur;
  saveBillPayMetaMap(map);
}

function cycleBillPayMode(billName) {
  const key = normalizeBillMetaKey(billName);
  if (!key) return "";
  const map = loadBillPayMetaMap();
  const curMode = (map[key] && (map[key].mode === "auto" || map[key].mode === "manual")) ? map[key].mode : "";
  const nextMode = curMode === "" ? "auto" : (curMode === "auto" ? "manual" : "");
  setBillPayMode(billName, nextMode);
  return nextMode;
}

function setBillPaySource(billName, nextSource) {
  const key = normalizeBillMetaKey(billName);
  if (!key) return;
  const map = loadBillPayMetaMap();
  const cur = (map[key] && typeof map[key] === "object") ? { ...map[key] } : {};
  cur.source = String(nextSource || "").trim().slice(0, 32);
  cur.sourceTouched = true;
  map[key] = cur;
  saveBillPayMetaMap(map);
}

const budgetState = loadBudgetState();
window.__dayRhythmBudgetApi = {
  storageKey: BUDGET_STORAGE_KEY,
  ensureState: function () {
    if (!budgetState || typeof budgetState !== "object") return loadBudgetState();
    if (!Array.isArray(budgetState.paychecks) || !budgetState.paychecks.length || !Array.isArray(budgetState.expenses)) {
      const fresh = loadBudgetState();
      if (fresh && typeof fresh === "object") {
        budgetState.activePaycheckId = budgetState.activePaycheckId || fresh.activePaycheckId;
        budgetState.paychecks = Array.isArray(fresh.paychecks) ? fresh.paychecks : [];
        budgetState.expenses = Array.isArray(fresh.expenses) ? fresh.expenses : [];
      }
    }
    if (!budgetState.activePaycheckId && budgetState.paychecks.length) {
      budgetState.activePaycheckId = budgetState.paychecks[0].id;
    }
    return budgetState;
  },
  save: function () {
    if (typeof saveBudgetState === "function") saveBudgetState();
    else {
      try { window.localStorage.setItem(BUDGET_STORAGE_KEY, JSON.stringify(budgetState)); } catch (e) {}
    }
  },
  render: function () {
    if (typeof renderBudgetScreen === "function") renderBudgetScreen();
    if (typeof renderBudgetMonthCal === "function") renderBudgetMonthCal();
  },
  getTodayISO: function () {
    return (typeof getTodayISO === "function") ? getTodayISO() : "";
  }
};
(function migrateAuditBillsToPaychecksV1() {
  if (!budgetState || !Array.isArray(budgetState.paychecks) || !Array.isArray(budgetState.expenses)) return;
  if (budgetState.migratedAuditBillsToPaychecksV1) return;
  const pcs = budgetState.paychecks
    .filter((p) => p && p.payDate)
    .map((p) => ({ pc: p, dt: new Date(p.payDate + "T00:00:00") }))
    .filter((x) => !isNaN(x.dt.getTime()))
    .sort((a, b) => a.dt.getTime() - b.dt.getTime());
  const auditDefs = [
    { key: "prime", rx: /amazon\s*prime|\bprime\b/i, emoji: "📦", name: "Amazon Prime", amount: 14, due: "30th", note: "Membership • Cash App", dueDay: 30 },
    { key: "phone", rx: /straight\s*talk|\bphone\b/i, emoji: "📱", name: "Straight Talk", amount: 45, due: "13th", note: "Phone plan", dueDay: 13 }
  ];
  pcs.forEach((entry, idx) => {
    const startDt = entry.dt;
    const endDt = idx + 1 < pcs.length
      ? new Date(pcs[idx + 1].dt.getTime() - 86400000)
      : new Date(startDt.getTime() + 13 * 86400000);
    auditDefs.forEach((bill) => {
      // Check if bill.dueDay falls within [startDt, endDt]
      let hits = false;
      const cur = new Date(startDt.getTime());
      while (cur.getTime() <= endDt.getTime()) {
        if (cur.getDate() === bill.dueDay) { hits = true; break; }
        cur.setDate(cur.getDate() + 1);
      }
      if (!hits) return;
      const exists = budgetState.expenses.some((ex) => ex.paycheckId === entry.pc.id && bill.rx.test(String(ex.name || "")));
      if (!exists) {
        budgetState.expenses.push({
          id: "aud_" + bill.key + "_" + entry.pc.id,
          emoji: bill.emoji,
          name: bill.name,
          amount: bill.amount,
          due: bill.due,
          note: bill.note,
          dueDay: bill.dueDay,
          paycheckId: entry.pc.id,
          paid: false
        });
      }
    });
  });
  budgetState.migratedAuditBillsToPaychecksV1 = true;
  try { window.localStorage.setItem(BUDGET_STORAGE_KEY, JSON.stringify(budgetState)); } catch (e) {}
})();

(function migrateGeminiDue26V452() {
  if (!budgetState || !Array.isArray(budgetState.paychecks) || !Array.isArray(budgetState.expenses)) return;
  if (budgetState.migratedGeminiDue26V452) return;
  const gemRx = /gemini pro|google ai pro/i;
  const pcs = budgetState.paychecks
    .filter((p) => p && p.payDate)
    .map((p) => ({ pc: p, dt: new Date(p.payDate + "T00:00:00") }))
    .filter((x) => !isNaN(x.dt.getTime()))
    .sort((a, b) => a.dt.getTime() - b.dt.getTime());

  function windowContainsDay(startDt, endDt, dayNum) {
    const cur = new Date(startDt.getTime());
    while (cur.getTime() <= endDt.getTime()) {
      if (cur.getDate() === dayNum) return true;
      cur.setDate(cur.getDate() + 1);
    }
    return false;
  }

  const pcWindows = pcs.map((entry, idx) => ({
    pc: entry.pc,
    startDt: entry.dt,
    endDt: idx + 1 < pcs.length
      ? new Date(pcs[idx + 1].dt.getTime() - 86400000)
      : new Date(entry.dt.getTime() + 13 * 86400000)
  }));
  const winById = new Map(pcWindows.map((w) => [w.pc.id, w]));

  const toRemoveIds = new Set();
  budgetState.expenses.forEach((ex) => {
    if (!ex || !gemRx.test(String(ex.name || "") + " " + String(ex.note || ""))) return;
    if (String(ex.due || "").trim() === "23rd" || Number(ex.dueDay) === 23) {
      ex.due = "26th";
      ex.dueDay = 26;
    }
    if (typeof ex.dueDate === "string" && /-23$/.test(ex.dueDate)) {
      ex.dueDate = ex.dueDate.replace(/-23$/, "-26");
    }
    if (ex.paid) return;
    const curWin = winById.get(ex.paycheckId);
    if (!curWin) return;
    if (!windowContainsDay(curWin.startDt, curWin.endDt, 26)) {
      // Find the next paycheck window (e.g., Feb 26 / Mar 26) that contains the 26th
      const curIdx = pcWindows.findIndex((w) => w.pc.id === ex.paycheckId);
      const nextWin = curIdx >= 0 ? pcWindows[curIdx + 1] : null;
      if (nextWin && windowContainsDay(nextWin.startDt, nextWin.endDt, 26)) {
        const dupExists = budgetState.expenses.some(
          (other) => other !== ex && other.paycheckId === nextWin.pc.id && gemRx.test(String(other.name || "") + " " + String(other.note || ""))
        );
        if (dupExists) {
          toRemoveIds.add(ex.id);
        } else {
          ex.paycheckId = nextWin.pc.id;
        }
      }
    }
  });
  if (toRemoveIds.size > 0) {
    budgetState.expenses = budgetState.expenses.filter((ex) => !toRemoveIds.has(ex.id));
  }
  budgetState.migratedGeminiDue26V452 = true;
  try { window.localStorage.setItem(BUDGET_STORAGE_KEY, JSON.stringify(budgetState)); } catch (e) {}
})();

(function migrateAuditBaselineBillsV4610() {
  if (!budgetState || !Array.isArray(budgetState.paychecks) || !Array.isArray(budgetState.expenses)) return;
  if (budgetState.migratedAuditBaselineBillsV4610) return;

  const monsShort = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  let mutated = false;

  function shortDateLabel(iso) {
    const m = String(iso || "").match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!m) return "";
    return (monsShort[parseInt(m[2], 10) - 1] || m[2]) + " " + parseInt(m[3], 10);
  }

  // 1) Guarantee Rent ($310) exists on every paycheck and is tagged non_negotiable with payday dueDate
  budgetState.paychecks.forEach((pc) => {
    if (!pc || !pc.id) return;
    const existingRent = budgetState.expenses.find((ex) => ex && ex.paycheckId === pc.id && /\brent\b/i.test(String(ex.name || "")));
    const pd = String(pc.payDate || "");
    const pdLbl = shortDateLabel(pd);
    const pdDay = /^\d{4}-\d{2}-(\d{2})$/.test(pd) ? parseInt(pd.slice(8, 10), 10) : null;
    if (!existingRent) {
      budgetState.expenses.unshift({
        id: pc.id + "_rent_mig4610",
        emoji: "🏠",
        name: "Rent",
        amount: 310,
        due: pdLbl,
        dueDate: pd || undefined,
        dueDay: pdDay || undefined,
        note: "Biweekly",
        cat: "non_negotiable",
        paycheckId: pc.id,
        paid: false
      });
      mutated = true;
    } else {
      if (!existingRent.cat) { existingRent.cat = "non_negotiable"; mutated = true; }
      if (!existingRent.dueDate && pd) { existingRent.dueDate = pd; mutated = true; }
      if (!existingRent.due && pdLbl) { existingRent.due = pdLbl; mutated = true; }
      if (!existingRent.dueDay && pdDay) { existingRent.dueDay = pdDay; mutated = true; }
    }
  });

  // 2) Guarantee core baseline non-negotiables exist on every paycheck (do NOT force Savings onto Jan 1)
  budgetState.paychecks.forEach((pc) => {
    if (!pc || !pc.id) return;
    const coreSpecs = [
      { key: "food", rx: /^food\b/i, emoji: "🥩", name: "Food", amount: 50, note: "Per check", cat: "non_negotiable" },
      { key: "gas",  rx: /^gas\b/i,  emoji: "⛽", name: "Gas",  amount: 50, note: "Per check", cat: "non_negotiable" }
    ];
    if (pc.id !== "pc_dec18") {
      coreSpecs.push({ key: "giv", rx: /^(giving|christian giving)\b/i, emoji: "💙", name: "Giving (Service)", amount: 80, note: "Per check", cat: "non_negotiable" });
    }
    coreSpecs.forEach((cs) => {
      const exists = budgetState.expenses.some((ex) => ex && ex.paycheckId === pc.id && cs.rx.test(String(ex.name || "").trim()));
      if (!exists) {
        budgetState.expenses.push({
          id: pc.id + "_" + cs.key + "_mig4610",
          emoji: cs.emoji,
          name: cs.name,
          amount: cs.amount,
          due: "",
          note: cs.note,
          cat: cs.cat,
          paycheckId: pc.id,
          paid: false
        });
        mutated = true;
      }
    });
  });

  // 3) Reconcile Calendar-verified Jan 1 & Jan 15 bills (never overwrite user-edited amounts or paid states)
  const verifiedBills = [
    { pcId: "pc_jan1",  key: "prog",  rx: /progressive/i,     emoji: "🚘", name: "Progressive",     amount: 126,   due: "Dec 25", dueDate: "2026-12-25", dueDay: 25, note: "Auto insurance", cat: "bills" },
    { pcId: "pc_jan1",  key: "vca",   rx: /vca/i,             emoji: "❤️", name: "VCA Care Club",   amount: 84,    due: "Dec 29", dueDate: "2026-12-29", dueDay: 29, note: "Pet wellness plan • Calendar: Dec 29", cat: "bills", syncDueIfLegacy: "11th" },
    { pcId: "pc_jan1",  key: "stor",  rx: /public storage/i,  emoji: "📦", name: "Public Storage",  amount: 42,    due: "Jan 1",  dueDate: "2027-01-01", dueDay: 1,  note: "Monthly bill • Calendar: Jan 1", cat: "bills" },
    { pcId: "pc_jan15", key: "fgpt",  rx: /faithgpt/i,        emoji: "✝️", name: "FaithGPT",        amount: 20,    due: "Jan 16", dueDate: "2027-01-16", dueDay: 16, note: "Monthly subscription", cat: "bills" },
    { pcId: "pc_jan1",  key: "prime", rx: /amazon\s*prime/i, emoji: "📦", name: "Amazon Prime",    amount: 14,    due: "Dec 30", dueDate: "2026-12-30", dueDay: 30, note: "Membership • Paid Dec 30 (Cash App)", cat: "bills" },
    { pcId: "pc_jan1",  key: "sez",   rx: /sezzle anywhere/i, emoji: "💳", name: "Sezzle Anywhere", amount: 20,    due: "Jan 11", dueDate: "2027-01-11", dueDay: 11, note: "Subscription", cat: "bills" },
    { pcId: "pc_jan1",  key: "phone", rx: /straight talk|\bphone\b/i, emoji: "📱", name: "Straight Talk", amount: 45, due: "Jan 13", dueDate: "2027-01-13", dueDay: 13, note: "Phone plan • Calendar: Jan 13", cat: "bills" },
    { pcId: "pc_jan15", key: "spot",  rx: /spotify/i,         emoji: "🎵", name: "Spotify",         amount: 14,    due: "Jan 18", dueDate: "2027-01-18", dueDay: 18, note: "Subscription • Calendar: Jan 18", cat: "bills" },
    { pcId: "pc_jan15", key: "gem",   rx: /gemini pro|google ai pro/i, emoji: "✨", name: "Gemini Pro", amount: 21.31, due: "Jan 26", dueDate: "2027-01-26", dueDay: 26, note: "Google AI Pro 5 TB ($19.99+tax) • First charge Jan 26 • PNC", cat: "bills" }
  ];

  verifiedBills.forEach((vb) => {
    if (!budgetState.paychecks.some((p) => p && p.id === vb.pcId)) return;
    const match = budgetState.expenses.find((ex) => ex && ex.paycheckId === vb.pcId && vb.rx.test(String(ex.name || "")));
    if (!match) {
      budgetState.expenses.push({
        id: vb.pcId + "_" + vb.key + "_mig4610",
        emoji: vb.emoji,
        name: vb.name,
        amount: vb.amount,
        due: vb.due,
        dueDate: vb.dueDate,
        dueDay: vb.dueDay,
        note: vb.note,
        cat: vb.cat,
        paycheckId: vb.pcId,
        paid: false
      });
      mutated = true;
    } else if (!match.paid) {
      if (vb.syncDueIfLegacy && String(match.due || "").trim() === vb.syncDueIfLegacy && !match.dueDate) {
        match.due = vb.due;
        match.dueDate = vb.dueDate;
        match.dueDay = vb.dueDay;
        if (vb.note && String(match.note || "").indexOf("Calendar:") === -1) match.note = vb.note;
        mutated = true;
      } else if (!match.dueDate && vb.dueDate) {
        match.dueDate = vb.dueDate;
        if (vb.due && /^\d+(st|nd|rd|th)$/i.test(String(match.due || "").trim())) match.due = vb.due;
        mutated = true;
      }
      if (!match.cat && vb.cat) { match.cat = vb.cat; mutated = true; }
    }
  });

  budgetState.migratedAuditBaselineBillsV4610 = true;
  try { window.localStorage.setItem(BUDGET_STORAGE_KEY, JSON.stringify(budgetState)); } catch (e) {}
})();

(function migratePissOneOffV4612() {
  if (!budgetState || !Array.isArray(budgetState.expenses)) return;
  if (budgetState.migratedPissOneOffV4612) return;
  let mutated = false;
  const pissItems = budgetState.expenses.filter((ex) => ex && /^piss$/i.test(String(ex.name || "").trim()));
  if (pissItems.length) {
    // Keep j1_piss or the earliest/paid entry; remove auto-propagated unpaid future duplicates
    const keep = pissItems.find((ex) => ex.id === "j1_piss") || pissItems.find((ex) => ex.paid) || pissItems[0];
    const removeIds = new Set();
    pissItems.forEach((ex) => {
      if (ex === keep) return;
      if (!ex.paid && (/_piss$/i.test(String(ex.id || "")) || /^(core expense|per check)$/i.test(String(ex.note || "").trim()))) {
        removeIds.add(ex.id);
      }
    });
    if (removeIds.size > 0) {
      budgetState.expenses = budgetState.expenses.filter((ex) => !removeIds.has(ex.id));
      mutated = true;
    }
    budgetState.expenses.forEach((ex) => {
      if (!ex || !/^piss$/i.test(String(ex.name || "").trim())) return;
      ex.isOneOff = true;
      ex.isRecurring = false;
      ex.isBiweekly = false;
      if (!ex.tripStore) ex.tripStore = "Alien Smoke and Vape";
      if (!ex.store) ex.store = "Alien Smoke and Vape";
      if (!ex.cat || ex.cat === "non_negotiable") ex.cat = "personal";
      const curNote = String(ex.note || "").trim();
      if (!curNote || /^(core expense|per check|biweekly)$/i.test(curNote)) {
        ex.note = "As needed • Alien Smoke and Vape";
      } else if (/per check|core expense/i.test(curNote)) {
        ex.note = curNote.replace(/\b(per check|core expense)\b/ig, "As needed").replace(/\s*•\s*$/,"").trim();
        if (!/alien smoke/i.test(ex.note)) ex.note = (ex.note ? ex.note + " • " : "") + "Alien Smoke and Vape";
      } else if (!/alien smoke/i.test(curNote)) {
        ex.note = curNote + " • Alien Smoke and Vape";
      }
      mutated = true;
    });
  }
  budgetState.migratedPissOneOffV4612 = true;
  try { window.localStorage.setItem(BUDGET_STORAGE_KEY, JSON.stringify(budgetState)); } catch (e) {}
})();

(function migratePaymentsV4616() {
  if (!budgetState || !Array.isArray(budgetState.expenses)) return;
  if (budgetState.migratedPaymentsV4616) return;
  const prog = budgetState.expenses.find((ex) =>
    ex && (ex.id === "j1_prog" || (ex.paycheckId === "pc_jan1" && /progressive/i.test(String(ex.name || ""))))
  );
  if (prog && !prog.paid) {
    prog.paid = true;
    prog.paidPriorCheck = true;
    prog.paidAt = "2026-12-28T18:00:00Z";
    if (!prog.amount || Number(prog.amount) === 126) prog.amount = 126.91;
    const curNote = String(prog.note || "").trim();
    if (!/paid dec 28/i.test(curNote)) {
      prog.note = curNote ? (curNote + " • Paid Dec 28 (PNC ••4689)") : "Auto insurance • Paid Dec 28 (PNC ••4689)";
    }
  }
  budgetState.migratedPaymentsV4616 = true;
  try { window.localStorage.setItem(BUDGET_STORAGE_KEY, JSON.stringify(budgetState)); } catch (e) {}
})();

(function migrateAmazonPrimeV4620() {
  if (!budgetState || !Array.isArray(budgetState.expenses)) return;
  if (budgetState.migratedAmazonPrimeV4620) return;
  const isPrime = (ex) => ex && /amazon\s*prime/i.test(String(ex.name || ""));

  // Reconcile Jan 1 paycheck's Amazon Prime to Dec 30 (Paid via Cash App prior to check)
  const j1Prime = budgetState.expenses.find((ex) => isPrime(ex) && (ex.id === "j1_prime" || ex.paycheckId === "pc_jan1"));
  if (j1Prime) {
    j1Prime.due = "Dec 30";
    j1Prime.dueDate = "2026-12-30";
    j1Prime.dueDay = 30;
    j1Prime.paid = true;
    j1Prime.paidPriorCheck = true;
    if (!j1Prime.paidAt) j1Prime.paidAt = "2026-12-30T13:00:00Z";
    j1Prime.cat = j1Prime.cat || "bills";
    j1Prime.note = "Membership • Paid Dec 30 (Cash App)";
  }

  // Reconcile Jan 29 paycheck (covers Jan 30, 2027)
  const j29Prime = budgetState.expenses.find((ex) => isPrime(ex) && (ex.id === "j29_prime" || ex.paycheckId === "pc_jan29"));
  if (j29Prime && !j29Prime.paid) {
    j29Prime.due = "Jan 30";
    j29Prime.dueDate = "2027-01-30";
    j29Prime.dueDay = 30;
    j29Prime.cat = j29Prime.cat || "bills";
    j29Prime.note = "Membership • Cash App";
  }

  // Reconcile Feb 26 paycheck (covers Feb 28, 2027)
  const f26Prime = budgetState.expenses.find((ex) => isPrime(ex) && (ex.id === "f26_prime" || ex.paycheckId === "pc_feb26"));
  if (f26Prime && !f26Prime.paid) {
    f26Prime.due = "Feb 28";
    f26Prime.dueDate = "2027-02-28";
    f26Prime.dueDay = 30;
    f26Prime.cat = f26Prime.cat || "bills";
    f26Prime.note = "Membership • Cash App (Feb 28)";
  }

  // Ensure Mar 26 paycheck covers Mar 30, 2027
  if (Array.isArray(budgetState.paychecks) && budgetState.paychecks.some((p) => p && p.id === "pc_mar26")) {
    const m26Prime = budgetState.expenses.find((ex) => isPrime(ex) && (ex.id === "m26_prime" || ex.paycheckId === "pc_mar26"));
    if (!m26Prime) {
      budgetState.expenses.push({
        id: "m26_prime",
        emoji: "📦",
        name: "Amazon Prime",
        amount: 14,
        due: "Mar 30",
        dueDate: "2027-03-30",
        dueDay: 30,
        note: "Membership • Cash App",
        cat: "bills",
        paycheckId: "pc_mar26",
        paid: false
      });
    } else if (!m26Prime.paid) {
      m26Prime.due = "Mar 30";
      m26Prime.dueDate = "2027-03-30";
      m26Prime.dueDay = 30;
      m26Prime.note = "Membership • Cash App";
    }
  }

  // Drop stale unpaid 9th-of-month Amazon Prime entries on auto-rolled future checks so 30th mapping takes over
  budgetState.expenses = budgetState.expenses.filter((ex) => {
    if (!isPrime(ex)) return true;
    if (ex.paid) return true;
    if (String(ex.paycheckId || "").startsWith("pc_roll_") && Number(ex.dueDay) === 9) return false;
    return true;
  });

  if (typeof setBillPaySource === "function") {
    try { setBillPaySource("Amazon Prime", "Cash App"); } catch (e) {}
  }

  budgetState.migratedAmazonPrimeV4620 = true;
  try { window.localStorage.setItem(BUDGET_STORAGE_KEY, JSON.stringify(budgetState)); } catch (e) {}
})();

// === v4.6.21: THREE-TAB PAYCHECK EXPENSE BUCKETS (CORE / ADDITIONAL / UNPLANNED) ===
const EXPENSE_BUCKET_META = {
  core:       { key: "core",       short: "Core",      label: "Core Bills",       emptyMsg: "No core bills on this paycheck yet." },
  additional: { key: "additional", short: "Add'l",     label: "Additional Bills", emptyMsg: "No additional bills on this paycheck yet." },
  unplanned:  { key: "unplanned",  short: "Unplanned", label: "Unplanned",        emptyMsg: "No unplanned expenses on this paycheck — nice work staying on plan!" }
};

function getExpenseBucket(ex) {
  if (!ex || typeof ex !== "object") return "core";
  if (ex.expenseBucket === "core" || ex.expenseBucket === "additional" || ex.expenseBucket === "unplanned") {
    return ex.expenseBucket;
  }
  if (typeof isOriginatingBill === "function" && isOriginatingBill(ex)) return "core";
  return "additional";
}
window.getExpenseBucket = getExpenseBucket;

function computePaycheckBucketStats(expenses, paycheckId) {
  const stats = {
    core:       { count: 0, total: 0, items: [] },
    additional: { count: 0, total: 0, items: [] },
    unplanned:  { count: 0, total: 0, items: [] }
  };
  const list = Array.isArray(expenses) ? expenses : [];
  list.forEach((ex) => {
    if (!ex) return;
    if (paycheckId !== undefined && ex.paycheckId !== paycheckId) return;
    const bk = getExpenseBucket(ex);
    const slot = stats[bk] || stats.core;
    slot.items.push(ex);
    slot.count += 1;
    if (!ex.held && !(ex.paid && ex.paidPriorCheck)) {
      const amt = Number(ex.amount) || 0;
      slot.total += ex.isCredit ? -amt : amt;
    }
  });
  return stats;
}
window.computePaycheckBucketStats = computePaycheckBucketStats;

function getActiveBudgetBucketTab() {
  const cur = budgetState && budgetState.activeBucketTab;
  if (cur === "core" || cur === "additional" || cur === "unplanned") return cur;
  return "core";
}

function setActiveBudgetBucketTab(bucketKey) {
  if (bucketKey !== "core" && bucketKey !== "additional" && bucketKey !== "unplanned") return;
  if (!budgetState) return;
  budgetState.activeBucketTab = bucketKey;
  saveBudgetState();
  const addBucketSel = document.getElementById("budgetAddBucket");
  if (addBucketSel) addBucketSel.value = bucketKey;
  renderBudgetScreen();
}
window.setActiveBudgetBucketTab = setActiveBudgetBucketTab;

(function migrateExpenseBucketsV4621() {
  if (!budgetState || !Array.isArray(budgetState.expenses)) return;
  if (budgetState.migratedExpenseBucketsV4621) return;
  budgetState.expenses.forEach((ex) => {
    if (!ex || typeof ex !== "object") return;
    if (ex.expenseBucket === "core" || ex.expenseBucket === "additional" || ex.expenseBucket === "unplanned") return;
    ex.expenseBucket = getExpenseBucket(ex);
  });
  if (!budgetState.activeBucketTab) budgetState.activeBucketTab = "core";
  budgetState.migratedExpenseBucketsV4621 = true;
  try { window.localStorage.setItem(BUDGET_STORAGE_KEY, JSON.stringify(budgetState)); } catch (e) {}
})();

// === v4.6.22: RECONCILE FAITHGPT TO 16TH OF EVERY MONTH ===
(function migrateFaithGptV4622() {
  if (!budgetState || !Array.isArray(budgetState.expenses)) return;
  if (budgetState.migratedFaithGptV4622) return;

  const isFaithGpt = (ex) => ex && (
    /faith\s*gpt/i.test(String(ex.name || "")) ||
    /(^|_)fgpt(_|$)/i.test(String(ex.id || ""))
  );

  // Preserve any custom user-edited FaithGPT amount if present
  const existingUnpaid = budgetState.expenses.find((ex) => isFaithGpt(ex) && !ex.paid && Number(ex.amount) > 0);
  const fgptAmount = existingUnpaid ? Number(existingUnpaid.amount) : 20;

  // Remove stale unpaid 1st-of-month FaithGPT entries on wrong paychecks (never touch paid entries)
  const staleCheckIds = new Set(["pc_jan1", "pc_jan29", "pc_feb26", "pc_mar26"]);
  budgetState.expenses = budgetState.expenses.filter((ex) => {
    if (!isFaithGpt(ex)) return true;
    if (ex.paid) return true;
    const pcId = String(ex.paycheckId || "");
    if (staleCheckIds.has(pcId)) return false;
    if (pcId.startsWith("pc_roll_") && (Number(ex.dueDay) === 1 || /^1st$/i.test(String(ex.due || "").trim()))) {
      return false;
    }
    return true;
  });

  // Ensure covering mid-month paychecks (Jan 15, Feb 12, Mar 12) carry FaithGPT on the 16th
  const coveringChecks = [
    { pcId: "pc_jan15", id: "j15_fgpt", due: "Jan 16", dueDate: "2027-01-16" },
    { pcId: "pc_feb12", id: "f12_fgpt", due: "Feb 16", dueDate: "2027-02-16" },
    { pcId: "pc_mar12", id: "m12_fgpt", due: "Mar 16", dueDate: "2027-03-16" }
  ];
  const pcList = Array.isArray(budgetState.paychecks) ? budgetState.paychecks : [];
  coveringChecks.forEach((cc) => {
    if (!pcList.some((p) => p && p.id === cc.pcId)) return;
    const match = budgetState.expenses.find((ex) => isFaithGpt(ex) && ex.paycheckId === cc.pcId);
    if (!match) {
      budgetState.expenses.push({
        id: cc.id,
        emoji: "✝️",
        name: "FaithGPT",
        amount: fgptAmount,
        due: cc.due,
        dueDate: cc.dueDate,
        dueDay: 16,
        note: "Monthly subscription",
        cat: "bills",
        expenseBucket: "core",
        paycheckId: cc.pcId,
        paid: false
      });
    } else if (!match.paid) {
      match.due = cc.due;
      match.dueDate = cc.dueDate;
      match.dueDay = 16;
      match.cat = match.cat || "bills";
      match.expenseBucket = match.expenseBucket || "core";
      if (!match.note || /est\.?\s*date|estimated/i.test(String(match.note))) {
        match.note = "Monthly subscription";
      }
    }
  });

  // Re-seed FaithGPT on any already-generated rolled paycheck whose 14-day window includes the 16th
  const mons = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  pcList.forEach((pc) => {
    if (!pc || !String(pc.id || "").startsWith("pc_roll_") || !pc.payDate) return;
    const startDt = (typeof parseISODate === "function") ? parseISODate(pc.payDate) : null;
    if (!startDt) return;
    let hitDt = null;
    for (let offset = 0; offset <= 13; offset++) {
      const d = new Date(startDt.getFullYear(), startDt.getMonth(), startDt.getDate() + offset);
      if (d.getDate() === 16) { hitDt = d; break; }
    }
    if (!hitDt) return;
    const existing = budgetState.expenses.find((ex) => isFaithGpt(ex) && ex.paycheckId === pc.id);
    const dueStr = mons[hitDt.getMonth()] + " 16";
    const dueIso = hitDt.getFullYear() + "-" + String(hitDt.getMonth() + 1).padStart(2, "0") + "-16";
    if (!existing) {
      budgetState.expenses.push({
        id: pc.id + "_fgpt",
        emoji: "✝️",
        name: "FaithGPT",
        amount: fgptAmount,
        due: dueStr,
        dueDate: dueIso,
        dueDay: 16,
        note: "Monthly subscription",
        cat: "bills",
        expenseBucket: "core",
        paycheckId: pc.id,
        paid: false
      });
    } else if (!existing.paid) {
      existing.due = dueStr;
      existing.dueDate = dueIso;
      existing.dueDay = 16;
      existing.cat = existing.cat || "bills";
      existing.expenseBucket = existing.expenseBucket || "core";
    }
  });

  budgetState.migratedFaithGptV4622 = true;
  try { window.localStorage.setItem(BUDGET_STORAGE_KEY, JSON.stringify(budgetState)); } catch (e) {}
})();

// v4.6.25: Align VCA Care Club ($84) to the 29th (clamped to Feb 28 in Feb 2027) & ensure Mar 25 Progressive on pc_mar26
(function migrateCalendarAlignV4625() {
  if (!budgetState || !Array.isArray(budgetState.expenses)) return;
  if (budgetState.migratedCalendarAlignV4625) return;

  // Carry over any paid/custom state if legacy f12_vca/m12_vca had been edited or marked paid
  const legacyVcaMap = {};
  const removeLegacyIds = [];
  budgetState.expenses.forEach((ex) => {
    if (!ex || !/vca/i.test(String(ex.name || ""))) return;
    if ((ex.paycheckId === "pc_feb12" || ex.paycheckId === "pc_mar12") &&
        (Number(ex.dueDay) === 11 || String(ex.due || "").trim().toLowerCase() === "11th" || ex.id === "f12_vca" || ex.id === "m12_vca")) {
      const targetPc = ex.paycheckId === "pc_feb12" ? "pc_feb26" : "pc_mar26";
      legacyVcaMap[targetPc] = {
        paid: Boolean(ex.paid),
        paidAt: ex.paidAt || "",
        paidPriorCheck: Boolean(ex.paidPriorCheck),
        amount: Number(ex.amount) > 0 ? Number(ex.amount) : 84,
        note: String(ex.note || "").trim()
      };
      removeLegacyIds.push(ex.id);
    }
  });
  if (removeLegacyIds.length) {
    const dropSet = new Set(removeLegacyIds);
    budgetState.expenses = budgetState.expenses.filter((ex) => ex && !dropSet.has(ex.id));
  }

  const vcaTargets = [
    { pcId: "pc_jan1",  id: "j1_vca",  due: "Dec 29", dueDate: "2026-12-29", dueDay: 29, note: "Pet wellness plan • Calendar: Dec 29" },
    { pcId: "pc_jan29", id: "j29_vca", due: "Jan 29", dueDate: "2027-01-29", dueDay: 29, note: "Pet wellness plan • Calendar: Jan 29" },
    { pcId: "pc_feb26", id: "f26_vca", due: "Feb 28", dueDate: "2027-02-28", dueDay: 29, note: "Pet wellness plan • Calendar: Feb 28 (clamped from 29th)" },
    { pcId: "pc_mar26", id: "m26_vca", due: "Mar 29", dueDate: "2027-03-29", dueDay: 29, note: "Pet wellness plan • Calendar: Mar 29" }
  ];
  vcaTargets.forEach((t) => {
    if (Array.isArray(budgetState.paychecks) && !budgetState.paychecks.some((p) => p && p.id === t.pcId)) return;
    const existing = budgetState.expenses.find((ex) => ex && ex.paycheckId === t.pcId && /vca/i.test(String(ex.name || "")));
    const carried = legacyVcaMap[t.pcId];
    if (existing) {
      if (!existing.dueDay || Number(existing.dueDay) === 11) existing.dueDay = t.dueDay;
      if (!existing.due || String(existing.due).trim().toLowerCase() === "11th") existing.due = t.due;
      if (!existing.dueDate) existing.dueDate = t.dueDate;
      if (!existing.cat) existing.cat = "bills";
      if (carried && carried.paid && !existing.paid) {
        existing.paid = true;
        if (carried.paidAt) existing.paidAt = carried.paidAt;
        if (carried.paidPriorCheck) existing.paidPriorCheck = true;
      }
    } else {
      const entry = {
        id: t.id,
        emoji: "❤️",
        name: "VCA Care Club",
        amount: (carried && carried.amount) ? carried.amount : 84,
        due: t.due,
        note: (carried && carried.note && carried.note !== "Monthly plan") ? carried.note : t.note,
        dueDate: t.dueDate,
        dueDay: t.dueDay,
        cat: "bills",
        paycheckId: t.pcId,
        paid: Boolean(carried && carried.paid)
      };
      if (carried && carried.paidAt) entry.paidAt = carried.paidAt;
      if (carried && carried.paidPriorCheck) entry.paidPriorCheck = true;
      budgetState.expenses.push(entry);
    }
  });

  // Ensure missing Mar 25 Progressive occurrence on pc_mar26 (leave j1_prog untouched)
  if (!Array.isArray(budgetState.paychecks) || budgetState.paychecks.some((p) => p && p.id === "pc_mar26")) {
    const hasMar26Prog = budgetState.expenses.some((ex) =>
      ex && ex.paycheckId === "pc_mar26" && /progressive/i.test(String(ex.name || ""))
    );
    if (!hasMar26Prog) {
      budgetState.expenses.push({
        id: "m26_prog",
        emoji: "🚘",
        name: "Progressive",
        amount: 126,
        due: "Mar 25",
        note: "Auto insurance",
        dueDate: "2027-03-25",
        dueDay: 25,
        cat: "bills",
        paycheckId: "pc_mar26",
        paid: false
      });
    }
  }

  budgetState.migratedCalendarAlignV4625 = true;
  try { window.localStorage.setItem(BUDGET_STORAGE_KEY, JSON.stringify(budgetState)); } catch (e) {}
})();

// v4.6.26: Decoupled Spent vs. Remaining Tracker helpers for Food / Gas / Giving
// Budgeted `amount` stays FIXED in paycheck Out/Net & Analyzer totals; `spent` tracks usage only.
function isAllocationSliderExpense(ex) {
  if (!ex || ex.isCredit) return false;
  const n = String(ex.name || "").toLowerCase();
  return /\bgas\b|\bfuel\b|\bfood\b|\bgrocer|\bgiving\b|\bservice\b|\btithe\b/.test(n);
}

function getAllocationBudget(ex) {
  const raw = Number(ex && ex.amount);
  if (!Number.isFinite(raw) || raw < 0) return 0;
  return Math.round(raw * 100) / 100;
}

function getAllocationSpent(ex) {
  const raw = Number(ex && ex.spent);
  if (!Number.isFinite(raw) || raw < 0) return 0;
  return Math.round(raw * 100) / 100;
}

function getAllocationRemaining(ex) {
  return Math.round((getAllocationBudget(ex) - getAllocationSpent(ex)) * 100) / 100;
}

function formatAllocDollar(val) {
  const n = Math.abs(Number(val) || 0);
  const rounded = Math.round(n * 100) / 100;
  const isInt = Math.abs(rounded - Math.round(rounded)) < 0.001;
  return "$" + rounded.toLocaleString("en-US", {
    minimumFractionDigits: isInt ? 0 : 2,
    maximumFractionDigits: 2
  });
}

function formatAllocationTrackerText(ex) {
  const budget = getAllocationBudget(ex);
  const spent = getAllocationSpent(ex);
  const remaining = getAllocationRemaining(ex);
  if (remaining < 0) {
    return formatAllocDollar(spent) + " spent · " + formatAllocDollar(Math.abs(remaining)) + " over " + formatAllocDollar(budget);
  }
  return formatAllocDollar(spent) + " spent · " + formatAllocDollar(remaining) + " left of " + formatAllocDollar(budget);
}

function setAllocationSpent(ex, nextSpent) {
  if (!ex) return { budget: 0, spent: 0, remaining: 0, isDepleted: false, isOver: false };
  const parsed = Number(nextSpent);
  const cleanSpent = (!Number.isFinite(parsed) || parsed < 0) ? 0 : (Math.round(parsed * 100) / 100);
  // STRICT: Only update ex.spent — NEVER mutate ex.amount (budgeted allocation)!
  ex.spent = cleanSpent;
  const budget = getAllocationBudget(ex);
  const remaining = Math.round((budget - cleanSpent) * 100) / 100;
  return {
    budget,
    spent: cleanSpent,
    remaining,
    isDepleted: budget > 0 && remaining <= 0,
    isOver: remaining < 0
  };
}

// v4.6.26: Idempotent migration initializing `spent: 0` on existing Food / Gas / Giving rows
// NEVER alters existing budgeted `amount` values!
function migrateAllocationSlidersV4626(stateObj) {
  const st = stateObj || budgetState;
  if (!st || !Array.isArray(st.expenses)) return false;
  if (st.migratedAllocationSlidersV4626) return false;
  st.expenses.forEach((ex) => {
    if (!ex) return;
    if (isAllocationSliderExpense(ex)) {
      if (typeof ex.spent !== "number" || !Number.isFinite(ex.spent) || ex.spent < 0) {
        ex.spent = 0;
      }
    }
  });
  st.migratedAllocationSlidersV4626 = true;
  if (st === budgetState) {
    try { window.localStorage.setItem(BUDGET_STORAGE_KEY, JSON.stringify(budgetState)); } catch (e) {}
  }
  return true;
}
migrateAllocationSlidersV4626(budgetState);



(function syncRollingBudgetFourMonthHorizon() {
  if (!budgetState || !Array.isArray(budgetState.paychecks) || !Array.isArray(budgetState.expenses)) return;
  const todayIso = (typeof getTodayISO === "function") ? getTodayISO() : "";
  const horizonIso = (typeof getFourMonthHorizonISO === "function") ? getFourMonthHorizonISO() : "";
  if (!todayIso || !horizonIso) return;
  const todayDt = parseISODate(todayIso);
  const horizonDt = parseISODate(horizonIso);
  if (!todayDt || !horizonDt) return;

  let mutated = false;
  const mons = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

  // 2a. Auto-prune closed past paychecks older than today - 14 days (never prune if any unpaid bill remains)
  const pruneCutoff = new Date(todayDt.getFullYear(), todayDt.getMonth(), todayDt.getDate() - 14);
  const pruneCutoffIso = toISODate(pruneCutoff);
  if (budgetState.paychecks.length > 2) {
    const keepPcs = [];
    const removedIds = new Set();
    budgetState.paychecks.forEach((pc) => {
      if (!pc || !pc.payDate || pc.payDate >= pruneCutoffIso) {
        keepPcs.push(pc);
        return;
      }
      const hasUnpaid = budgetState.expenses.some((ex) => ex.paycheckId === pc.id && !ex.paid && !ex.held);
      if (hasUnpaid) keepPcs.push(pc);
      else removedIds.add(pc.id);
    });
    if (removedIds.size > 0 && keepPcs.length > 0) {
      budgetState.paychecks = keepPcs;
      budgetState.expenses = budgetState.expenses.filter((ex) => !removedIds.has(ex.paycheckId));
      if (removedIds.has(budgetState.activePaycheckId)) {
        budgetState.activePaycheckId = keepPcs[0].id;
      }
      mutated = true;
    }
  }

  // 2b. Auto-extend biweekly Friday paychecks forward to cover today .. today + 4 months
  const sortedPcs = budgetState.paychecks
    .filter((p) => p && p.payDate && parseISODate(p.payDate))
    .sort((a, b) => a.payDate.localeCompare(b.payDate));
  if (sortedPcs.length) {
    let lastDt = parseISODate(sortedPcs[sortedPcs.length - 1].payDate);
    let guard = 0;
    while (lastDt && toISODate(lastDt) < horizonIso && guard < 28) {
      guard++;
      const nextDt = new Date(lastDt.getFullYear(), lastDt.getMonth(), lastDt.getDate() + 14);
      const nextIso = toISODate(nextDt);
      if (!budgetState.paychecks.some((p) => p.payDate === nextIso)) {
        const pName = mons[nextDt.getMonth()] + " " + nextDt.getDate();
        const pcId = "pc_roll_" + nextIso.replace(/-/g, "");
        budgetState.paychecks.push({
          id: pcId,
          name: pName,
          payDate: nextIso,
          rate: 18.09,
          hours: 80,
          otHours: 16,
          diff50: 0,
          diff25: 0,
          bonus: 0,
          taxPct: 14.5,
          deduct: 61.97,
          override: ""
        });
        // Seed baseline items for newly rolled paycheck
        const baseItems = [
          { id: pcId + "_food", emoji: "🥩", name: "Food", amount: 50, spent: 0, due: "", note: "Per check", paycheckId: pcId, paid: false },
          { id: pcId + "_gas",  emoji: "⛽", name: "Gas",  amount: 50, spent: 0, due: "", note: "Per check", paycheckId: pcId, paid: false },
          { id: pcId + "_giv",  emoji: "💙", name: "Giving (Service)", amount: 80, spent: 0, due: "", note: "Per check", cat: "non_negotiable", paycheckId: pcId, paid: false },
          { id: pcId + "_sav",  emoji: "🤑", name: "Savings", amount: 50, due: "", note: "Per check", paycheckId: pcId, paid: false },
          { id: pcId + "_rent", emoji: "🏠", name: "Rent", amount: 310, due: pName, dueDate: nextIso, dueDay: nextDt.getDate(), note: "Biweekly", cat: "non_negotiable", paycheckId: pcId, paid: false }
        ];
        baseItems.forEach((bi) => budgetState.expenses.push(bi));

        // Auto-map monthly recurring bills whose dueDay falls in [nextDt .. nextDt + 13d]
        const winEnd = new Date(nextDt.getFullYear(), nextDt.getMonth(), nextDt.getDate() + 13);
        const recList = [
          { key: "stor",  rx: /public storage/i,  emoji: "📦", name: "Public Storage",  amount: 42,    due: "1st",  dueDay: 1,  note: "Monthly bill" },
          { key: "prime", rx: /amazon\s*prime/i,  emoji: "📦", name: "Amazon Prime",    amount: 14,    due: "30th", dueDay: 30, note: "Membership • Cash App" },
          { key: "vca",   rx: /vca care club/i,   emoji: "❤️", name: "VCA Care Club",   amount: 84,    due: "29th", dueDay: 29, note: "Pet wellness plan" },
          { key: "sez",   rx: /sezzle anywhere/i, emoji: "💳", name: "Sezzle Anywhere", amount: 20,    due: "11th", dueDay: 11, note: "Subscription" },
          { key: "phone", rx: /straight talk/i,   emoji: "📱", name: "Straight Talk",   amount: 45,    due: "13th", dueDay: 13, note: "Phone plan" },
          { key: "fgpt",  rx: /faithgpt/i,        emoji: "✝️", name: "FaithGPT",        amount: 20,    due: "16th", dueDay: 16, note: "Monthly subscription" },
          { key: "spot",  rx: /spotify/i,         emoji: "🎵", name: "Spotify",         amount: 14,    due: "18th", dueDay: 18, note: "Subscription" },
          { key: "amz",   rx: /^amazon$/i,        emoji: "📦", name: "Amazon",          amount: 16,    due: "24th", dueDay: 24, note: "Monthly bill" },
          { key: "prog",  rx: /progressive/i,     emoji: "🚘", name: "Progressive",     amount: 126,   due: "25th", dueDay: 25, note: "Auto insurance" },
          { key: "gem",   rx: /gemini pro|google ai pro/i, emoji: "✨", name: "Gemini Pro", amount: 21.31, due: "26th", dueDay: 26, note: "Google AI Pro 5 TB • PNC" }
        ];
        recList.forEach((rb) => {
          let hits = false;
          const c = new Date(nextDt.getTime());
          while (c.getTime() <= winEnd.getTime()) {
            const lastDom = new Date(c.getFullYear(), c.getMonth() + 1, 0).getDate();
            const effDue = Math.min(rb.dueDay, lastDom);
            if (c.getDate() === effDue) { hits = true; break; }
            c.setDate(c.getDate() + 1);
          }
          if (!hits) return;
          if (!budgetState.expenses.some((ex) => ex.paycheckId === pcId && rb.rx.test(String(ex.name || "")))) {
            budgetState.expenses.push({
              id: pcId + "_" + rb.key,
              emoji: rb.emoji,
              name: rb.name,
              amount: rb.amount,
              due: rb.due,
              note: rb.note,
              dueDay: rb.dueDay,
              paycheckId: pcId,
              paid: false
            });
          }
        });
        mutated = true;
      }
      lastDt = nextDt;
    }
  }
  if (mutated) {
    try { window.localStorage.setItem(BUDGET_STORAGE_KEY, JSON.stringify(budgetState)); } catch (e) {}
  }
})();
let editingExpenseId = null;

function saveBudgetState() {
  try { window.localStorage.setItem(BUDGET_STORAGE_KEY, JSON.stringify(budgetState)); } catch (err) {}
  if (typeof refreshHubStats === "function") refreshHubStats();
}

function fmtMoney(n) {
  const val = Number(n) || 0;
  return (val < 0 ? "-" : "") + "$" + Math.abs(val).toFixed(2);
}

function computePaycheckDetails(pc) {
  if (!pc) return { gross: 0, k401: 0, fixedDed: 0, taxes: 0, net: 0, sutton: 0, pnc: 0, isOverride: false };
  const r = Number(pc.rate) || 0;
  const h = Number(pc.hours) || 0;
  const ot = Number(pc.otHours) || 0;
  const d50 = Number(pc.diff50) || 0;
  const d25 = Number(pc.diff25) || 0;
  const b = Number(pc.bonus) || 0;
  const fixedDed = Number(pc.deduct) || 0;
  const taxPct = Number(pc.taxPct) || 0;

  const otRate = r > 0 ? (r + Math.max(9.11, r * 0.5036)) : 0;
  const estGross = r * h + ot * otRate + d50 * 0.50 + d25 * 0.25 + b;
  const k401 = estGross * 0.03;
  const estTaxes = estGross * (taxPct / 100);
  const estNet = Math.max(0, estGross - k401 - fixedDed - estTaxes);

  const hasOverride = pc.override !== "" && pc.override !== null && pc.override !== undefined && !isNaN(Number(pc.override));
  const net = hasOverride ? Number(pc.override) : estNet;
  const sutton = net >= 150 ? 150 : (net > 0 ? net : 0);
  const pnc = Math.max(0, net - sutton);

  return {
    gross: pc.id === "pc_dec18" && hasOverride && Number(pc.override) === 1622.55 ? 2072.79 : estGross,
    k401: pc.id === "pc_dec18" && hasOverride && Number(pc.override) === 1622.55 ? 62.18 : k401,
    fixedDed,
    taxes: pc.id === "pc_dec18" && hasOverride && Number(pc.override) === 1622.55 ? 326.09 : estTaxes,
    net,
    sutton,
    pnc,
    isOverride: hasOverride
  };
}

function getPaycheckGross(pc) {
  return computePaycheckDetails(pc).net;
}

function parsePaycheckDateObj(pc) {
  if (!pc) return null;
  if (pc.payDate && /^\d{4}-\d{2}-\d{2}$/.test(pc.payDate)) {
    const [y, m, d] = pc.payDate.split("-").map(Number);
    return new Date(y, m - 1, d);
  }
  const m = String(pc.name || "").match(/^(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+(\d{1,2})/i);
  if (!m) return null;
  const months = { jan:0, feb:1, mar:2, apr:3, may:4, jun:5, jul:6, aug:7, sep:8, oct:9, nov:10, dec:11 };
  const mo = months[m[1].toLowerCase()];
  const yr = mo === 11 ? 2026 : 2027;
  return new Date(yr, mo, Number(m[2]));
}

function resolveExpenseDueDateForCheck(ex, refPc) {
  if (!ex) return null;
  if (ex.originDueDate && /^\d{4}-\d{2}-\d{2}$/.test(ex.originDueDate)) {
    const [y, m, d] = ex.originDueDate.split("-").map(Number);
    return new Date(y, m - 1, d);
  }
  if (ex.dueDate && /^\d{4}-\d{2}-\d{2}$/.test(ex.dueDate)) {
    const [y, m, d] = ex.dueDate.split("-").map(Number);
    return new Date(y, m - 1, d);
  }
  const refDt = refPc ? parsePaycheckDateObj(refPc) : null;
  if (!refDt) return null;

  let dueStr = String(ex.due || "").trim();
  if (!dueStr && Array.isArray(MONTHLY_RECURRING_BILLS) && ex.name) {
    const normName = String(ex.name || "").trim().toLowerCase();
    const matchedRec = MONTHLY_RECURRING_BILLS.find((rb) => rb.due && String(rb.name || "").trim().toLowerCase() === normName);
    if (matchedRec) dueStr = String(matchedRec.due).trim();
  }

  const monMap = { jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5, jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11 };
  const monMatch = dueStr.match(/\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+(\d{1,2})\b/i);
  if (monMatch) {
    const mo = monMap[monMatch[1].slice(0, 3).toLowerCase()];
    const dy = parseInt(monMatch[2], 10);
    if (mo !== undefined && dy >= 1 && dy <= 31) {
      const y = refDt.getFullYear();
      let best = null;
      let bestDiff = Infinity;
      for (const yr of [y - 1, y, y + 1]) {
        const cand = new Date(yr, mo, Math.min(dy, new Date(yr, mo + 1, 0).getDate()));
        const diff = Math.abs(refDt.getTime() - cand.getTime());
        if (diff < bestDiff) { bestDiff = diff; best = cand; }
      }
      return best;
    }
  }

  let dueDay = Number(ex.dueDay) || 0;
  if (!dueDay) {
    const m = (dueStr + " " + String(ex.name || "")).match(/\b(\d{1,2})(?:st|nd|rd|th)\b/i);
    if (m) dueDay = Number(m[1]);
  }
  if (!dueDay && /^\d{1,2}$/.test(dueStr)) dueDay = Number(dueStr);
  if (!dueDay || dueDay < 1 || dueDay > 31) return null;

  const y = refDt.getFullYear();
  const mo = refDt.getMonth();
  let bestDue = null;
  let bestDiff = Infinity;
  for (const offset of [-1, 0, 1]) {
    const maxD = new Date(y, mo + offset + 1, 0).getDate();
    const cand = new Date(y, mo + offset, Math.min(dueDay, maxD));
    const diff = Math.abs(refDt.getTime() - cand.getTime());
    if (diff < bestDiff) {
      bestDiff = diff;
      bestDue = cand;
    }
  }
  return bestDue;
}

function isExpenseLate(ex, pc) {
  if (!ex || !pc || pc.id === "pc_pending") return false;
  if (ex.paid) return false;
  const payDt = parsePaycheckDateObj(pc);
  if (!payDt) return false;
  const dueDt = resolveExpenseDueDateForCheck(ex, pc);
  if (!dueDt) return false;
  const payMid = new Date(payDt.getFullYear(), payDt.getMonth(), payDt.getDate()).getTime();
  const dueMid = new Date(dueDt.getFullYear(), dueDt.getMonth(), dueDt.getDate()).getTime();
  return payMid > dueMid;
}

function getPaycheckAssignedNet(pcId) {
  // Expenses subtract (skipping held planned items and items already paid before this paycheck); credit items reduce net outflow
  return budgetState.expenses
    .filter((ex) => ex.paycheckId === pcId && !ex.held && !(ex.paid && ex.paidPriorCheck))
    .reduce((sum, ex) => sum + (ex.isCredit ? -(Number(ex.amount) || 0) : (Number(ex.amount) || 0)), 0);
}

const budgetModeBtns = Array.from(document.querySelectorAll("[data-budget-mode]"));
const budgetPaychecksView = document.getElementById("budgetPaychecksView");
const budgetProcurementView = document.getElementById("budgetProcurementView");
const budgetWishlistView = document.getElementById("budgetWishlistView");

function switchBudgetMode(mode) {
  const normMode = (mode === "procurement" || mode === "store_trips") ? "store_trips" : mode;
  budgetModeBtns.forEach((b) => {
    const bm = (b.dataset.budgetMode === "procurement") ? "store_trips" : b.dataset.budgetMode;
    b.classList.toggle("active", bm === normMode);
  });
  if (budgetPaychecksView) budgetPaychecksView.classList.toggle("hidden", normMode !== "paychecks");
  if (budgetProcurementView) budgetProcurementView.classList.toggle("hidden", normMode !== "store_trips");
  if (budgetWishlistView) budgetWishlistView.classList.toggle("hidden", normMode !== "wishlist");
  if (normMode === "wishlist") renderWishlist();
  else if (normMode === "store_trips") {
    if (typeof window.renderStoreTripsView === "function") window.renderStoreTripsView();
    else renderProcurementView();
  }
  else renderBudgetScreen();
}
window.switchBudgetMode = switchBudgetMode;
window.setBudgetSubView = switchBudgetMode;

budgetModeBtns.forEach((btn) => {
  btn.addEventListener("click", () => switchBudgetMode(btn.dataset.budgetMode));
});

const MONTHLY_TAB_ID = "__monthly__";
const MONTHLY_RECURRING_BILLS = [
  { emoji: "📦", name: "Public Storage", due: "1st", note: "Monthly bill", amount: 42, isSub: false },
  { emoji: "📦", name: "Amazon Prime", due: "30th", note: "Membership • Cash App", amount: 14, isSub: false },
  { emoji: "❤️", name: "VCA Care Club", due: "29th", note: "Pet wellness plan", amount: 84, isSub: false },
  { emoji: "💳", name: "Sezzle Anywhere", due: "11th", note: "Subscription", amount: 20, isSub: true },
  { emoji: "📱", name: "Straight Talk", due: "13th", note: "Phone plan", amount: 45, isSub: false },
  { emoji: "✝️", name: "FaithGPT", due: "16th", note: "Monthly subscription", amount: 20, isSub: true },
  { emoji: "🎵", name: "Spotify", due: "18th", note: "Subscription", amount: 14, isSub: false },
  { emoji: "🛒", name: "Amazon", due: "24th", note: "Monthly bill", amount: 16, isSub: false },
  { emoji: "🚘", name: "Progressive", due: "25th", note: "Auto insurance", amount: 126, isSub: false },
  { emoji: "✨", name: "Gemini Pro", due: "26th", note: "Google AI Pro 5 TB • PNC", amount: 21.31, isSub: true }
];
const MONTHLY_BASELINE_ITEMS = [
  { emoji: "🏠", name: "Rent", note: "$310 × 2 checks", cat: "non_negotiable", amount: 620 },
  { emoji: "💙", name: "Giving (Service)", note: "$80 × 2 checks", cat: "non_negotiable", amount: 160 },
  { emoji: "🥩", name: "Food", note: "$50 × 2 checks", cat: "non_negotiable", amount: 100 },
  { emoji: "⛽", name: "Gas", note: "$50 × 2 checks", cat: "non_negotiable", amount: 100 },
  { emoji: "🐾", name: "Annie's Meds", note: "1 check / month (opposite Bud: Jan 15, Feb 12, Mar 12)", cat: "pets_health", amount: 100 },
  { emoji: "🤑", name: "Savings", note: "$50 × 2 checks", cat: "savings", amount: 100 },
  { emoji: "🌿", name: "Bud", note: "1 check / month", cat: "personal", amount: 200 }
];
let MONTHLY_RECURRING_TOTAL = MONTHLY_RECURRING_BILLS.reduce((s, x) => s + x.amount, 0);
let MONTHLY_SUBS_TOTAL = MONTHLY_RECURRING_BILLS.filter((x) => x.isSub).reduce((s, x) => s + x.amount, 0);
let MONTHLY_BASELINE_TOTAL = MONTHLY_BASELINE_ITEMS.reduce((s, x) => s + x.amount, 0);
let MONTHLY_GRAND_TOTAL = MONTHLY_RECURRING_TOTAL + MONTHLY_BASELINE_TOTAL;

const EXPENSES_DRAWER_STORAGE_KEY = "day_rhythm_expenses_drawer_v1";
function defaultExpensesDrawerState() {
  return {
    everyCheck: [
      { id: "ec_1", emoji: "🏠", name: "Rent", note: "", amount: 310 },
      { id: "ec_2", emoji: "💙", name: "Service", note: "", amount: 80 },
      { id: "ec_3", emoji: "🥩", name: "Food", note: "", amount: 50 },
      { id: "ec_4", emoji: "⛽", name: "Gas", note: "", amount: 50 },
      { id: "ec_5", emoji: "🤑", name: "Savings", note: "", amount: 50 },
      { id: "ec_6", emoji: "🌿", name: "Bud", note: "(1 check/mo)", amount: 200 },
      { id: "ec_7", emoji: "🐾", name: "Annie's Meds", note: "(1 check/mo)", amount: 100 },
      { id: "ec_8", emoji: "🔎", name: "Hidden Costs", note: "(subs/check)", amount: Number((MONTHLY_SUBS_TOTAL / 2).toFixed(2)) }
    ],
    monthly: MONTHLY_RECURRING_BILLS.map((b, idx) => ({
      id: "mb_" + (idx + 1),
      emoji: b.emoji || "📄",
      name: b.name,
      due: b.due || "",
      note: b.note || "Monthly bill",
      amount: Number(b.amount) || 0,
      isSub: Boolean(b.isSub)
    }))
  };
}
function loadExpensesDrawerState() {
  try {
    const raw = window.localStorage.getItem(EXPENSES_DRAWER_STORAGE_KEY);
    if (!raw) return defaultExpensesDrawerState();
    const p = JSON.parse(raw);
    if (!p || !Array.isArray(p.everyCheck) || !Array.isArray(p.monthly)) return defaultExpensesDrawerState();
    return p;
  } catch (err) {
    return defaultExpensesDrawerState();
  }
}
const expensesDrawerState = loadExpensesDrawerState();
(function migrateExpensesDrawerGeminiDue26V452() {
  if (!expensesDrawerState || !Array.isArray(expensesDrawerState.monthly)) return;
  if (expensesDrawerState.migratedGeminiDue26V452) return;
  const gemRx = /gemini pro|google ai pro/i;
  expensesDrawerState.monthly.forEach((m) => {
    if (!m || !gemRx.test(String(m.name || "") + " " + String(m.note || ""))) return;
    if (String(m.due || "").trim() === "23rd" || /23/.test(String(m.due || ""))) {
      m.due = "26th";
    }
  });
  expensesDrawerState.migratedGeminiDue26V452 = true;
  try { window.localStorage.setItem(EXPENSES_DRAWER_STORAGE_KEY, JSON.stringify(expensesDrawerState)); } catch (err) {}
})();
function syncLiveMonthlyTotals() {
  MONTHLY_RECURRING_BILLS.length = 0;
  expensesDrawerState.monthly.forEach((m) => {
    MONTHLY_RECURRING_BILLS.push({
      emoji: m.emoji || "📄",
      name: m.name,
      due: m.due || "",
      note: m.note || "Monthly bill",
      amount: Number(m.amount) || 0,
      isSub: Boolean(m.isSub)
    });
  });
  MONTHLY_RECURRING_TOTAL = MONTHLY_RECURRING_BILLS.reduce((s, x) => s + (Number(x.amount) || 0), 0);
  MONTHLY_SUBS_TOTAL = MONTHLY_RECURRING_BILLS.filter((x) => x.isSub).reduce((s, x) => s + (Number(x.amount) || 0), 0);
  MONTHLY_GRAND_TOTAL = MONTHLY_RECURRING_TOTAL + MONTHLY_BASELINE_TOTAL;
}
function saveExpensesDrawerState() {
  try { window.localStorage.setItem(EXPENSES_DRAWER_STORAGE_KEY, JSON.stringify(expensesDrawerState)); } catch (err) {}
  syncLiveMonthlyTotals();
}
syncLiveMonthlyTotals();
const VALID_PILL_TIERS = new Set(["non_neg", "essential", "savings", "sub", "flex"]);
function inferBudgetPillTier(itemObj, section) {
  if (itemObj && VALID_PILL_TIERS.has(itemObj.pillTier)) return itemObj.pillTier;
  const name = String((itemObj && itemObj.name) || "").trim();
  const note = String((itemObj && itemObj.note) || "").trim();
  const combined = name + " " + note;
  if (/\b(food|gas)\b/i.test(name)) return "essential";
  if (/\b(savings|reserve|set-aside|giving)\b/i.test(combined)) return "savings";
  if (/\b(rent|service|annie|meds|adrenal|vet|doctor|court|legal|ticket|fine|progressive|insurance|public storage|storage|straight talk|phone)\b/i.test(combined)) return "non_neg";
  if ((itemObj && itemObj.isSub) || /\b(hidden costs|spotify|gemini|faithgpt|sezzle|prime|subscription|vca|netflix|hulu|icloud|youtube|membership|monthly bill|monthly plan)\b/i.test(combined) || section === "monthly") return "sub";
  return "flex";
}

let editingExpenseRef = null; // { section: "every_check"|"monthly", id: string|null }

function openExpenseDrawerEditor(section, itemObj) {
  const ed = document.getElementById("budgetLeaderEditor");
  const titleEl = document.getElementById("budgetLeaderEdTitle");
  const nameIn = document.getElementById("budgetLeaderEdName");
  const secSel = document.getElementById("budgetLeaderEdSection");
  const amtIn = document.getElementById("budgetLeaderEdAmt");
  const noteIn = document.getElementById("budgetLeaderEdNote");
  const tierSel = document.getElementById("budgetLeaderEdTier");
  const delBtn = document.getElementById("budgetLeaderEdDel");
  if (!ed || !nameIn || !secSel || !amtIn || !noteIn) return;
  editingExpenseRef = { section: section, id: itemObj ? itemObj.id : null };
  titleEl.textContent = itemObj ? "Edit Expense" : ("Add " + (section === "monthly" ? "Monthly" : "Every Check") + " Expense");
  nameIn.value = itemObj ? (itemObj.name || "") : "";
  secSel.value = section;
  amtIn.value = itemObj ? String(itemObj.amount ?? "") : "";
  noteIn.value = itemObj ? (section === "monthly" ? (itemObj.due || "") : (itemObj.note || "")) : "";
  if (tierSel) tierSel.value = itemObj ? inferBudgetPillTier(itemObj, section) : (section === "monthly" ? "sub" : "non_neg");
  if (delBtn) delBtn.classList.toggle("hidden", !itemObj);
  ed.classList.remove("hidden");
  setTimeout(() => nameIn.focus(), 0);
}

function closeExpenseDrawerEditor() {
  const ed = document.getElementById("budgetLeaderEditor");
  if (ed) ed.classList.add("hidden");
  editingExpenseRef = null;
}

function renderBudgetLeaderSummary() {
  const everyEl = document.getElementById("budgetEveryCheckList");
  const everyMeta = document.getElementById("budgetEveryCheckMeta");
  const monthlyEl = document.getElementById("budgetMonthlySummaryList");
  const monthlyMeta = document.getElementById("budgetMonthlySummaryMeta");
  const fmtCompact = (amt) => {
    const n = Number(amt) || 0;
    return Number.isInteger(n) ? ("$" + n) : ("$" + n.toFixed(2));
  };
  const buildRow = (section, itemObj, noteDisplay) => {
    const li = document.createElement("li");
    li.className = "budget-leader-row";
    const left = document.createElement("span");
    left.className = "budget-leader-left";
    const em = document.createElement("span");
    em.className = "budget-leader-emoji";
    em.textContent = itemObj.emoji || "📄";
    const nm = document.createElement("span");
    nm.textContent = itemObj.name;
    left.append(em, nm);
    const pillTierVal = inferBudgetPillTier(itemObj, section);
    if (pillTierVal === "non_neg") {
      const nnTag = document.createElement("span");
      nnTag.className = "non-neg-red-tag";
      nnTag.innerHTML = '<span class="non-neg-red-dot" aria-hidden="true"></span>Non-Neg';
      left.appendChild(nnTag);
    }
    if (noteDisplay) {
      const nt = document.createElement("span");
      nt.className = "budget-leader-note";
      nt.textContent = noteDisplay;
      left.appendChild(nt);
    }
    const line = document.createElement("span");
    line.className = "budget-leader-line";
    line.setAttribute("aria-hidden", "true");
    const pill = document.createElement("span");
    pill.className = "budget-leader-pill";
    pill.dataset.pillTier = inferBudgetPillTier(itemObj, section);
    pill.textContent = fmtCompact(itemObj.amount);
    const editBtn = document.createElement("button");
    editBtn.type = "button";
    editBtn.className = "budget-leader-edit-btn";
    editBtn.title = "Edit " + itemObj.name;
    editBtn.setAttribute("aria-label", "Edit " + itemObj.name);
    editBtn.textContent = "✎";
    editBtn.addEventListener("click", (ev) => {
      ev.stopPropagation();
      openExpenseDrawerEditor(section, itemObj);
    });
    li.append(left, line, pill, editBtn);
    return li;
  };

  if (everyEl) {
    everyEl.innerHTML = "";
    expensesDrawerState.everyCheck.forEach((r) => {
      everyEl.appendChild(buildRow("every_check", r, r.due ? ("• Due " + String(r.due).replace(/^due\s+/i, "")) : (r.note || "")));
    });
  }
  if (everyMeta) {
    const ecTotal = expensesDrawerState.everyCheck.reduce((s, r) => s + (Number(r.amount) || 0), 0);
    everyMeta.textContent = fmtCompact(ecTotal) + " listed";
  }
  if (monthlyEl) {
    monthlyEl.innerHTML = "";
    expensesDrawerState.monthly.forEach((b) => {
      const dueNote = b.due ? ("• Due " + String(b.due).replace(/^due\s+/i, "")) : "";
      monthlyEl.appendChild(buildRow("monthly", b, dueNote));
    });
  }
  if (monthlyMeta) {
    monthlyMeta.textContent = fmtCompact(MONTHLY_RECURRING_TOTAL) + "/mo";
  }
}

(function bindBudgetExpensesDrawer() {
  const wrap = document.getElementById("budgetExpensesDrawerWrap");
  const trigger = document.getElementById("budgetExpensesTrigger");
  const panel = document.getElementById("budgetLeaderSummaryBox");
  if (!wrap || !trigger || !panel) return;

  let isOpen = false;
  let touchStartY = null;
  let suppressNextClick = false;

  function setOpen(next) {
    isOpen = Boolean(next);
    panel.classList.toggle("is-open", isOpen);
    panel.setAttribute("aria-hidden", String(!isOpen));
    trigger.setAttribute("aria-expanded", String(isOpen));
  }

  trigger.addEventListener("click", (ev) => {
    ev.stopPropagation();
    if (suppressNextClick) {
      suppressNextClick = false;
      return;
    }
    setOpen(!isOpen);
  });

  trigger.addEventListener("touchstart", (ev) => {
    if (ev.touches && ev.touches.length === 1) {
      touchStartY = ev.touches[0].clientY;
    }
  }, { passive: true });

  trigger.addEventListener("touchend", (ev) => {
    if (touchStartY === null || !ev.changedTouches || !ev.changedTouches.length) return;
    const dy = ev.changedTouches[0].clientY - touchStartY;
    touchStartY = null;
    if (dy > 20 && !isOpen) {
      suppressNextClick = true;
      setOpen(true);
    } else if (dy < -20 && isOpen) {
      suppressNextClick = true;
      setOpen(false);
    }
  }, { passive: true });

  let panelTouchStartY = null;
  panel.addEventListener("touchstart", (ev) => {
    if (ev.touches && ev.touches.length === 1) {
      panelTouchStartY = ev.touches[0].clientY;
    }
  }, { passive: true });

  panel.addEventListener("touchend", (ev) => {
    if (panelTouchStartY === null || !ev.changedTouches || !ev.changedTouches.length) return;
    const dy = ev.changedTouches[0].clientY - panelTouchStartY;
    panelTouchStartY = null;
    if (dy < -28 && panel.scrollTop <= 2 && isOpen) {
      setOpen(false);
    }
  }, { passive: true });

  document.addEventListener("click", (ev) => {
    if (isOpen && !wrap.contains(ev.target)) {
      setOpen(false);
    }
  });

  const addEveryBtn = document.getElementById("budgetAddEveryCheckBtn");
  const addMonthlyBtn = document.getElementById("budgetAddMonthlyBtn");
  const edSaveBtn = document.getElementById("budgetLeaderEdSave");
  const edCancelBtn = document.getElementById("budgetLeaderEdCancel");
  const edDelBtn = document.getElementById("budgetLeaderEdDel");
  const edNameIn = document.getElementById("budgetLeaderEdName");
  const edSecSel = document.getElementById("budgetLeaderEdSection");
  const edAmtIn = document.getElementById("budgetLeaderEdAmt");
  const edNoteIn = document.getElementById("budgetLeaderEdNote");
  const edTierSel = document.getElementById("budgetLeaderEdTier");

  panel.addEventListener("click", (ev) => ev.stopPropagation());
  if (addEveryBtn) addEveryBtn.addEventListener("click", (ev) => { ev.stopPropagation(); openExpenseDrawerEditor("every_check", null); });
  if (addMonthlyBtn) addMonthlyBtn.addEventListener("click", (ev) => { ev.stopPropagation(); openExpenseDrawerEditor("monthly", null); });
  if (edCancelBtn) edCancelBtn.addEventListener("click", (ev) => { ev.stopPropagation(); closeExpenseDrawerEditor(); });

  if (edSaveBtn) {
    edSaveBtn.addEventListener("click", (ev) => {
      ev.stopPropagation();
      const name = (edNameIn ? edNameIn.value : "").trim();
      if (!name) { if (edNameIn) edNameIn.focus(); return; }
      const targetSec = (edSecSel && edSecSel.value === "monthly") ? "monthly" : "every_check";
      const amount = Math.max(0, Number(edAmtIn ? edAmtIn.value : 0) || 0);
      const noteVal = (edNoteIn ? edNoteIn.value : "").trim();
      const pillTier = (edTierSel && VALID_PILL_TIERS.has(edTierSel.value)) ? edTierSel.value : inferBudgetPillTier({ name, note: noteVal }, targetSec);
      const em = typeof autoContextEmoji === "function" ? autoContextEmoji(name, targetSec === "monthly" ? "📄" : "💵") : "💵";

      if (editingExpenseRef && editingExpenseRef.id) {
        const oldArr = editingExpenseRef.section === "monthly" ? expensesDrawerState.monthly : expensesDrawerState.everyCheck;
        const idx = oldArr.findIndex((x) => x.id === editingExpenseRef.id);
        const existing = idx >= 0 ? oldArr[idx] : null;
        if (editingExpenseRef.section === targetSec && existing) {
          existing.name = name;
          existing.emoji = em;
          existing.amount = amount;
          existing.pillTier = pillTier;
          if (targetSec === "monthly") existing.due = noteVal;
          else existing.note = noteVal;
        } else {
          if (idx >= 0) oldArr.splice(idx, 1);
          const newArr = targetSec === "monthly" ? expensesDrawerState.monthly : expensesDrawerState.everyCheck;
          if (targetSec === "monthly") {
            newArr.push({ id: "mb_" + Date.now(), emoji: em, name, due: noteVal, note: "Monthly bill", amount, isSub: pillTier === "sub", pillTier });
          } else {
            newArr.push({ id: "ec_" + Date.now(), emoji: em, name, note: noteVal, amount, pillTier });
          }
        }
      } else {
        if (targetSec === "monthly") {
          expensesDrawerState.monthly.push({ id: "mb_" + Date.now(), emoji: em, name, due: noteVal, note: "Monthly bill", amount, isSub: pillTier === "sub", pillTier });
        } else {
          expensesDrawerState.everyCheck.push({ id: "ec_" + Date.now(), emoji: em, name, note: noteVal, amount, pillTier });
        }
      }
      saveExpensesDrawerState();
      closeExpenseDrawerEditor();
      renderBudgetScreen();
    });
  }

  if (edDelBtn) {
    edDelBtn.addEventListener("click", (ev) => {
      ev.stopPropagation();
      if (!editingExpenseRef || !editingExpenseRef.id) return;
      const arr = editingExpenseRef.section === "monthly" ? expensesDrawerState.monthly : expensesDrawerState.everyCheck;
      const idx = arr.findIndex((x) => x.id === editingExpenseRef.id);
      if (idx >= 0) arr.splice(idx, 1);
      saveExpensesDrawerState();
      closeExpenseDrawerEditor();
      renderBudgetScreen();
    });
  }

  document.addEventListener("keydown", (ev) => {
    if (ev.key === "Escape" && isOpen) {
      closeExpenseDrawerEditor();
      setOpen(false);
    }
  });
})();

const kpiActiveBillsLabel = document.getElementById("kpiActiveBillsLabel");
const kpiActiveCheckLabel = document.getElementById("kpiActiveCheckLabel");
const kpiActiveRemLabel = document.getElementById("kpiActiveRemLabel");
const kpiActiveBills = document.getElementById("kpiActiveBills");
const kpiActiveCheck = document.getElementById("kpiActiveCheck");
const kpiActiveRem = document.getElementById("kpiActiveRem");
const kpiAllTabsBills = document.getElementById("kpiAllTabsBills");
const budgetPrevTabBtn = document.getElementById("budgetPrevTabBtn");
const budgetNextTabBtn = document.getElementById("budgetNextTabBtn");
const budgetSwipeLabel = document.getElementById("budgetSwipeLabel");
const budgetSwipeTitle = document.getElementById("budgetSwipeTitle");
const budgetSwipeSub = document.getElementById("budgetSwipeSub");
const budgetCalcSection = document.getElementById("budgetCalcSection");
const budgetCalcToggleBtn = document.getElementById("budgetCalcToggleBtn");
const budgetCalcToggleIcon = document.getElementById("budgetCalcToggleIcon");
const budgetCalcDrawer = document.getElementById("budgetCalcDrawer");
if (budgetCalcToggleBtn && budgetCalcDrawer) {
  budgetCalcToggleBtn.addEventListener("click", () => {
    const isOpen = !budgetCalcDrawer.classList.toggle("hidden");
    budgetCalcToggleBtn.setAttribute("aria-expanded", String(isOpen));
    const lbl = budgetCalcToggleBtn.querySelector("span");
    if (lbl) lbl.textContent = isOpen ? "🧮 Hide Paycheck Calculator" : "🧮 Edit Paycheck / Calculator";
    if (budgetCalcToggleIcon) budgetCalcToggleIcon.textContent = isOpen ? "▴" : "▾";
  });
}
const paycheckTabsRow = document.getElementById("paycheckTabsRow");
const calcRate = document.getElementById("calcRate");
const calcHours = document.getElementById("calcHours");
const calcOtHours = document.getElementById("calcOtHours");
const calcDiff50 = document.getElementById("calcDiff50");
const calcDiff25 = document.getElementById("calcDiff25");
const calcBonus = document.getElementById("calcBonus");
const calcTaxPct = document.getElementById("calcTaxPct");
const calcDeduct = document.getElementById("calcDeduct");
const calcOverride = document.getElementById("calcOverride");
const kpiCheckTapBtn = document.getElementById("kpiCheckTapBtn");
if (kpiCheckTapBtn) {
  kpiCheckTapBtn.addEventListener("click", () => {
    if (typeof isMonthlyOverviewActive === "function" && isMonthlyOverviewActive()) return;
    if (budgetCalcDrawer && budgetCalcDrawer.classList.contains("hidden")) {
      budgetCalcDrawer.classList.remove("hidden");
      if (budgetCalcToggleBtn) budgetCalcToggleBtn.setAttribute("aria-expanded", "true");
      const ic = document.getElementById("budgetCalcToggleIcon");
      if (ic) ic.textContent = "▴";
    }
    if (calcOverride) {
      try {
        calcOverride.scrollIntoView({ behavior: "smooth", block: "center" });
        setTimeout(() => { calcOverride.focus(); calcOverride.select(); }, 120);
      } catch (e) {}
    }
  });
}
const paycheckSplitNote = document.getElementById("paycheckSplitNote");
const paycheckReadout = document.getElementById("paycheckReadout");
const paycheckMath = document.getElementById("paycheckMath");
const paycheckRemainingVal = document.getElementById("paycheckRemainingVal");
const overBudgetBadge = document.getElementById("overBudgetBadge");
const renamePaycheckBtn = document.getElementById("renamePaycheckBtn");
const deletePaycheckBtn = document.getElementById("deletePaycheckBtn");
const budgetExpensesContainer = document.getElementById("budgetExpensesContainer");
const budgetAddForm = document.getElementById("budgetAddForm");
const budgetAddName = document.getElementById("budgetAddName");
const budgetAddAmt = document.getElementById("budgetAddAmt");
const budgetAddDue = document.getElementById("budgetAddDue");
const budgetAddAssign = document.getElementById("budgetAddAssign");
const budgetResetPaidBtn = document.getElementById("budgetResetPaidBtn");

function isMonthlyOverviewActive() {
  return budgetState.activePaycheckId === MONTHLY_TAB_ID;
}

function getBudgetTabOrder() {
  return [...budgetState.paychecks.map((p) => p.id), MONTHLY_TAB_ID];
}

function getActivePaycheck() {
  if (isMonthlyOverviewActive()) return null;
  let pc = budgetState.paychecks.find((p) => p.id === budgetState.activePaycheckId);
  if (!pc && budgetState.paychecks.length) {
    pc = budgetState.paychecks[0];
    budgetState.activePaycheckId = pc.id;
  }
  return pc;
}

function getEstimatedMonthlyNet() {
  const stdCheck = budgetState.paychecks.find((p) => p.id === "pc_jan1")
    || budgetState.paychecks.find((p) => p.id !== "pc_pending" && getPaycheckGross(p) > 0);
  return stdCheck ? getPaycheckGross(stdCheck) * 2 : 0;
}

function switchBudgetTab(targetId, swipeDir) {
  const order = getBudgetTabOrder();
  if (!order.includes(targetId)) return;
  budgetState.activePaycheckId = targetId;
  editingExpenseId = null;
  saveBudgetState();
  renderBudgetScreen();
  if (!document.body.classList.contains("reduce-motion") && !document.body.classList.contains("motion-paused")) {
    const cls = swipeDir === "right"
      ? "budget-swipe-anim-right"
      : (swipeDir === "left" ? "budget-swipe-anim-left" : "budget-swipe-anim-fade");
    [budgetCalcSection, budgetExpensesContainer].filter(Boolean).forEach((el) => {
      el.classList.remove("budget-swipe-anim-right", "budget-swipe-anim-left", "budget-swipe-anim-fade");
      void el.offsetWidth;
      el.classList.add(cls);
    });
  }
  const activeBtn = document.getElementById("pcTab-" + targetId);
  if (activeBtn && activeBtn.scrollIntoView) {
    activeBtn.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "nearest" });
  }
}

function stepBudgetTab(delta) {
  const order = getBudgetTabOrder();
  const idx = order.indexOf(budgetState.activePaycheckId);
  const cur = idx >= 0 ? idx : 0;
  const nextIdx = cur + delta;
  if (nextIdx < 0 || nextIdx >= order.length) return;
  switchBudgetTab(order[nextIdx], delta > 0 ? "right" : "left");
}

function syncBudgetReadoutsOnly() {
  const isMonthly = isMonthlyOverviewActive();
  const activePc = getActivePaycheck();
  const allOutflow = budgetState.expenses.filter((e) => !e.held).reduce((s, e) => s + (e.isCredit ? -(Number(e.amount) || 0) : (Number(e.amount) || 0)), 0);
  if (kpiAllTabsBills) kpiAllTabsBills.textContent = fmtMoney(allOutflow);

  if (isMonthly) {
    const estMoNet = getEstimatedMonthlyNet();
    const moRem = estMoNet - MONTHLY_GRAND_TOTAL;
    const isOver = moRem < 0;
    if (kpiActiveBillsLabel) kpiActiveBillsLabel.textContent = "Bills";
    if (kpiActiveCheckLabel) kpiActiveCheckLabel.textContent = "Mo. Net";
    if (kpiActiveRemLabel) kpiActiveRemLabel.textContent = "Left";
    const _srcTagMo = document.getElementById("kpiCheckSourceTag");
    if (_srcTagMo) { _srcTagMo.textContent = "Est."; _srcTagMo.classList.remove("is-stub"); }
    kpiActiveBills.textContent = fmtMoney(MONTHLY_GRAND_TOTAL);
    kpiActiveCheck.textContent = fmtMoney(estMoNet);
    kpiActiveRem.textContent = fmtMoney(moRem);
    kpiActiveRem.classList.toggle("is-neg", isOver);
    kpiActiveRem.classList.toggle("is-good", !isOver && estMoNet > 0);
  } else if (activePc) {
    if (kpiActiveBillsLabel) kpiActiveBillsLabel.textContent = "Bills";
    if (kpiActiveCheckLabel) kpiActiveCheckLabel.textContent = "Check";
    if (kpiActiveRemLabel) kpiActiveRemLabel.textContent = "Left";
    const gross = getPaycheckGross(activePc);
    const assigned = getPaycheckAssignedNet(activePc.id);
    const rem = gross - assigned;
    const isOver = rem < 0;

    kpiActiveBills.textContent = fmtMoney(assigned);
    kpiActiveCheck.textContent = fmtMoney(gross);
    kpiActiveRem.textContent = fmtMoney(rem);
    kpiActiveRem.classList.toggle("is-neg", isOver);
    kpiActiveRem.classList.toggle("is-good", !isOver && gross > 0);

    const d = computePaycheckDetails(activePc);
    const _srcTagPc = document.getElementById("kpiCheckSourceTag");
    if (_srcTagPc) {
      const isStubOrOverride = Boolean(activePc.isActual || (d && d.isOverride));
      _srcTagPc.textContent = isStubOrOverride ? "Stub" : "Est.";
      _srcTagPc.classList.toggle("is-stub", isStubOrOverride);
    }
    const _pcDateEl = document.getElementById("paycheckDateLabel");
    if (_pcDateEl) _pcDateEl.textContent = activePc.name;
    const _pcNetEl = document.getElementById("pcNetVal");
    const _pcBillsEl = document.getElementById("pcBillsVal");
    const _pcSrcTag = document.getElementById("pcNetSourceTag");
    const _pcBillsPill = document.getElementById("pcBillsMiniPill");
    if (_pcNetEl) _pcNetEl.textContent = fmtMoney(gross);
    if (_pcBillsEl) _pcBillsEl.textContent = fmtMoney(assigned);
    const _isVerifiedStub = Boolean(activePc.id === "pc_dec18" && d && d.isOverride && Number(activePc.override) === 1622.55);
    const _isStubNet = Boolean(activePc.isActual || _isVerifiedStub);
    const _isManualNet = Boolean(d && d.isOverride && !_isStubNet);
    if (_pcSrcTag) {
      _pcSrcTag.textContent = _isStubNet ? "Stub" : (_isManualNet ? "Manual" : "Est.");
      _pcSrcTag.classList.toggle("is-stub-net", _isStubNet || _isManualNet);
    }
    if (_pcBillsPill) {
      const _pct = gross > 0 ? Math.round((assigned / gross) * 100) : 0;
      _pcBillsPill.textContent = isOver ? ("(" + _pct + "% • Over)") : ("(" + _pct + "%)");
      _pcBillsPill.classList.toggle("is-over", isOver);
    }
    const _isZeroRem = Math.abs(rem) < 0.005;
    paycheckRemainingVal.textContent = _isZeroRem ? "$0.00" : (rem > 0 ? ("+" + fmtMoney(rem)) : fmtMoney(rem));
    paycheckRemainingVal.classList.toggle("is-pos", !_isZeroRem && rem > 0);
    paycheckRemainingVal.classList.toggle("is-neg", !_isZeroRem && rem < 0);
    paycheckRemainingVal.classList.toggle("is-zero", _isZeroRem);
    if (paycheckSplitNote) {
      if (gross > 0 && d) {
        paycheckSplitNote.innerHTML =
          '<span class="pc-uni-dd-chip">Sutton ••8520 <strong>' + fmtMoney(d.sutton) + '</strong></span>' +
          '<span class="pc-uni-sep" aria-hidden="true">•</span>' +
          '<span class="pc-uni-dd-chip">PNC ••4689 <strong>' + fmtMoney(d.pnc) + '</strong></span>';
        paycheckSplitNote.classList.remove("hidden");
        paycheckSplitNote.style.display = "";
      } else {
        paycheckSplitNote.innerHTML = "";
        paycheckSplitNote.classList.add("hidden");
      }
    }
    paycheckReadout.classList.toggle("is-over-budget", isOver);
    overBudgetBadge.classList.toggle("hidden", !isOver);
  }

  budgetState.paychecks.forEach((pc) => {
    const balEl = document.getElementById("pcBal-" + pc.id);
    const tabEl = document.getElementById("pcTab-" + pc.id);
    const rem = getPaycheckGross(pc) - getPaycheckAssignedNet(pc.id);
    if (balEl) {
      balEl.textContent = fmtMoney(rem);
      balEl.classList.toggle("is-neg", rem < 0);
    }
    if (tabEl) tabEl.classList.toggle("is-over", rem < 0);
  });
}

function formatDateObjToISO(dt) {
  if (!dt || isNaN(dt.getTime())) return "";
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, "0");
  const d = String(dt.getDate()).padStart(2, "0");
  return y + "-" + m + "-" + d;
}

function getBudgetDateWindowBounds() {
  const checks = (typeof budgetState !== "undefined" && budgetState && Array.isArray(budgetState.paychecks)) ? budgetState.paychecks : [];
  let minTs = Infinity;
  let maxTs = -Infinity;
  checks.forEach((pc) => {
    const dt = (typeof parsePaycheckDateObj === "function") ? parsePaycheckDateObj(pc) : null;
    if (dt && !isNaN(dt.getTime())) {
      const t = dt.getTime();
      if (t < minTs) minTs = t;
      if (t > maxTs) maxTs = t;
    }
  });
  if (!isFinite(minTs) || !isFinite(maxTs)) return { min: "", max: "" };
  const minDt = new Date(minTs - 14 * 86400000);
  const maxDt = new Date(maxTs + 60 * 86400000);
  return { min: formatDateObjToISO(minDt), max: formatDateObjToISO(maxDt) };
}
window.getBudgetDateWindowBounds = getBudgetDateWindowBounds;

function sortBudgetExpensesByDueDate(list, refPc) {
  if (!Array.isArray(list) || list.length <= 1) return list ? list.slice() : [];
  return list
    .map((ex, idx) => {
      const dt = (typeof resolveExpenseDueDateForCheck === "function")
        ? resolveExpenseDueDateForCheck(ex, refPc)
        : null;
      const isLate = (typeof isExpenseLate === "function")
        ? Boolean(isExpenseLate(ex, refPc))
        : false;
      const hasDate = Boolean(dt && !isNaN(dt.getTime()));
      const ts = hasDate ? dt.getTime() : Number.POSITIVE_INFINITY;
      return { ex, idx, isLate, hasDate, ts };
    })
    .sort((a, b) => {
      if (a.hasDate !== b.hasDate) return a.hasDate ? -1 : 1;
      if (a.hasDate && b.hasDate && a.ts !== b.ts) return a.ts - b.ts;
      return a.idx - b.idx;
    })
    .map((w) => w.ex);
}

function buildExpenseRow(ex) {
  const row = document.createElement("div");
  row.className = "expense-row" + (ex.paid ? " is-paid" : "") + (ex.held ? " is-held" : "");

  if (editingExpenseId === ex.id) {
    const editRow = document.createElement("div");
    editRow.className = "inline-edit-row is-v467-edit";
    const nInp = document.createElement("input");
    nInp.type = "text"; nInp.className = "inline-edit-input"; nInp.value = ex.name;
    const aInp = document.createElement("input");
    aInp.type = "number"; aInp.step = "0.01"; aInp.min = "0"; aInp.className = "inline-edit-input"; aInp.style.maxWidth = "88px"; aInp.value = ex.amount;

    const dInp = document.createElement("input");
    dInp.type = "date";
    dInp.className = "inline-edit-input budget-date-picker";
    dInp.setAttribute("aria-label", "Due date");
    const _bounds = getBudgetDateWindowBounds();
    if (_bounds.min) dInp.min = _bounds.min;
    if (_bounds.max) dInp.max = _bounds.max;
    const _editPc = budgetState.paychecks.find((p) => p.id === ex.paycheckId) || getActivePaycheck();
    const _curDt = (typeof resolveExpenseDueDateForCheck === "function") ? resolveExpenseDueDateForCheck(ex, _editPc) : null;
    if (_curDt && !isNaN(_curDt.getTime())) {
      dInp.value = formatDateObjToISO(_curDt);
    } else if (ex.dueDate && /^\d{4}-\d{2}-\d{2}$/.test(ex.dueDate)) {
      dInp.value = ex.dueDate;
    }

    const saveBtn = document.createElement("button");
    saveBtn.type = "button"; saveBtn.className = "inline-save-btn"; saveBtn.textContent = "Save";
    saveBtn.addEventListener("click", () => {
      if (nInp.value.trim()) ex.name = nInp.value.trim();
      ex.amount = Math.max(0, Number(aInp.value) || 0);
      if (typeof getBudgetGaugeType === "function" && getBudgetGaugeType(ex)) {
        ex.budgetMax = ex.amount;
        if (typeof ex.spent !== "number" || !Number.isFinite(ex.spent) || ex.spent < 0) ex.spent = 0;
      }
      const pickedIso = String(dInp.value || "").trim();
      if (pickedIso && /^\d{4}-\d{2}-\d{2}$/.test(pickedIso)) {
        const [, mm, dd] = pickedIso.split("-").map(Number);
        const monsShort = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
        ex.dueDate = pickedIso;
        ex.due = (monsShort[mm - 1] ? (monsShort[mm - 1] + " " + dd) : pickedIso);
        ex.dueDay = dd;
        delete ex.originDueDate;
        if (ex.isSplitPay && ex.splitLoanId && (ex.splitInstId || ex.splitInstallmentId) && typeof window.onSplitPayExpenseDueDateChanged === "function") {
          window.onSplitPayExpenseDueDateChanged(ex.splitLoanId, ex.splitInstId || ex.splitInstallmentId, pickedIso);
        }
      } else {
        delete ex.dueDate;
        delete ex.dueDay;
        delete ex.originDueDate;
        ex.due = "";
      }
      if (bSel && !bSel.disabled) {
        ex.expenseBucket = bSel.value;
      }
      editingExpenseId = null;
      saveBudgetState();
      renderBudgetScreen();
      if (typeof renderBudgetMonthCal === "function") renderBudgetMonthCal();
      if (typeof renderBudgetAnalyzer === "function" && typeof activeScreen !== "undefined" && activeScreen === "analyzer") {
        renderBudgetAnalyzer();
      }
    });
    const cancelBtn = document.createElement("button");
    cancelBtn.type = "button"; cancelBtn.className = "inline-cancel-btn"; cancelBtn.textContent = "Cancel";
    cancelBtn.addEventListener("click", () => { editingExpenseId = null; renderBudgetScreen(); });
    const bSel = document.createElement("select");
    bSel.className = "inline-edit-select budget-edit-bucket-sel";
    bSel.setAttribute("aria-label", "Expense bucket");
    const curBk = getExpenseBucket(ex);
    [
      { val: "core", lbl: "🔒 Core" },
      { val: "additional", lbl: "📌 Add'l" },
      { val: "unplanned", lbl: "⚡ Unplanned" }
    ].forEach((opt) => {
      const o = document.createElement("option");
      o.value = opt.val;
      o.textContent = opt.lbl;
      if (opt.val === curBk) o.selected = true;
      bSel.appendChild(o);
    });
    if (ex.isSplitPay) {
      bSel.disabled = true;
      bSel.title = "Split-to-Pay installment locked to Core";
    }
    editRow.append(nInp, aInp, dInp, bSel, saveBtn, cancelBtn);
    row.appendChild(editRow);
    return row;
  }

  const paidBtn = document.createElement("button");
  paidBtn.type = "button";
  paidBtn.className = "expense-paid-btn";
  paidBtn.textContent = ex.paid ? "✓" : "";
  paidBtn.title = ex.paid ? "Mark unpaid" : "Mark paid";
  paidBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    const _wasPaid = Boolean(ex.paid || ex.paidPriorCheck);
    ex.paid = !_wasPaid;
    if (!ex.paid) ex.paidPriorCheck = false;
    if (ex.procurementId && typeof syncProcurementFromPaycheckExpense === "function") {
      syncProcurementFromPaycheckExpense(ex, "paid");
    }
    if (ex.isSplitPay && typeof window.onSplitPayExpensePaidChanged === "function") {
      window.onSplitPayExpensePaidChanged(ex.splitLoanId, ex.splitInstallmentId, ex.paid);
    }
    if (ex.isStoreRunProjection && ex.tripStore && typeof window.toggleStoreRunPlannedChecked === "function") {
      window.toggleStoreRunPlannedChecked(ex.tripStore, ex.paid);
    }
    saveBudgetState();
    row.classList.toggle("is-paid", ex.paid);
    paidBtn.textContent = ex.paid ? "✓" : "";
    if (ex.paid) triggerGlobalEmojiCheckAnim(row, ex.emoji || "💵");
    syncBudgetReadoutsOnly();
  });

  const emojiWrap = document.createElement("span");
  emojiWrap.className = "item-emoji";
  emojiWrap.style.width = "26px";
  emojiWrap.style.height = "26px";
  const _rowProcLink = (ex.procurementId && typeof procurementState !== "undefined" && procurementState && Array.isArray(procurementState.items))
    ? procurementState.items.find((p) => p && p.id === ex.procurementId)
    : null;
  const _rowStoreName = ex.tripStore || (_rowProcLink && _rowProcLink.store) || "";
  const _rowStoreMeta = (typeof window.getBudgetCompanyLogoMeta === "function")
    ? window.getBudgetCompanyLogoMeta({ name: ex.name, note: ex.note, tripStore: _rowStoreName, splitService: ex.splitService })
    : ((_rowStoreName && typeof getShopStoreMeta === "function") ? getShopStoreMeta(_rowStoreName) : null);
  if (_rowStoreMeta && _rowStoreMeta.cardBg && typeof applyStoreThemeVars === "function") {
    row.classList.add("is-store-themed");
    applyStoreThemeVars(row, _rowStoreMeta);
  }
  if (_rowStoreMeta && _rowStoreMeta.logo && typeof window.buildFixedLogoBox === "function") {
    emojiWrap.classList.add("has-company-logo");
    emojiWrap.appendChild(window.buildFixedLogoBox(_rowStoreMeta, _rowStoreName || ex.name, 26));
  } else if (_rowStoreMeta && _rowStoreMeta.logo && typeof buildStoreLogoNode === "function") {
    emojiWrap.classList.add("has-company-logo");
    emojiWrap.appendChild(buildStoreLogoNode(_rowStoreMeta, "is-md", _rowStoreName || ex.name));
  } else {
    const emojiGlyph = document.createElement("span");
    emojiGlyph.className = "item-emoji-glyph";
    emojiGlyph.textContent = ex.emoji || "💵";
    emojiWrap.appendChild(emojiGlyph);
  }

  const info = document.createElement("div");
  info.className = "expense-info";
  const cleanTitle = String(ex.name || "").replace(/^(?:\(Late\)\s*)?\d{1,2}(?:st|nd|rd|th)\s+/i, "").trim();
  const nameEl = document.createElement("span");
  nameEl.className = "expense-name";
  nameEl.textContent = cleanTitle || ex.name;
  const _exPillTier = (!ex.isCredit && typeof inferBudgetPillTier === "function") ? inferBudgetPillTier(ex, "paycheck") : "";

  if (ex.isSplitPay) {
    row.classList.add("is-split-pay-row", ex.splitService === "afterpay" ? "is-split-afterpay" : "is-split-sezzle");
    info.style.cursor = "pointer";
    info.title = "Tap for Split-to-Pay details, Move to Check, or Mark Paid";
    info.addEventListener("click", (e) => {
      if (e.target.closest("button, select, input")) return;
      if (typeof window.openSplitInstallmentModal === "function") {
        window.openSplitInstallmentModal(ex.splitLoanId, ex.splitInstallmentId);
      }
    });
  } else if ((ex.isStoreRunProjection || ex.tripStore) && !ex.isCredit) {
    row.classList.add("is-store-run-row");
    info.style.cursor = "pointer";
    info.title = "Tap to open Persistent Store Drawer for " + (ex.tripStore || ex.name);
    info.addEventListener("click", (e) => {
      if (e.target.closest("button, select, input")) return;
      if (typeof window.openStoreListDrawer === "function") {
        window.openStoreListDrawer(ex.tripStore || ex.store || ex.name);
      }
    });
  }

  const metaEl = document.createElement("div");
  metaEl.className = "expense-meta";

  const formatDueOrdinal = (n) => {
    const num = parseInt(n, 10);
    if (!num || num < 1 || num > 31) return "";
    const mod100 = num % 100;
    if (mod100 >= 11 && mod100 <= 13) return num + "th";
    const mod10 = num % 10;
    return num + (mod10 === 1 ? "st" : (mod10 === 2 ? "nd" : (mod10 === 3 ? "rd" : "th")));
  };
  const formatIsoShort = (isoStr) => {
    const m = String(isoStr || "").match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!m) return "";
    const mons = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
    const mo = parseInt(m[2], 10) - 1;
    const dy = parseInt(m[3], 10);
    return (mons[mo] ? mons[mo] + " " + dy : "");
  };
  const rawDueText = String(ex.due || "").trim();
  let resolvedDue = "";
  if (rawDueText && /^(?:\d{1,2}(?:st|nd|rd|th)|(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+\d{1,2})/i.test(rawDueText)) {
    resolvedDue = rawDueText;
  } else if (rawDueText && /^\d{1,2}$/.test(rawDueText)) {
    resolvedDue = formatDueOrdinal(rawDueText);
  } else if (ex.dueDate) {
    resolvedDue = formatIsoShort(ex.dueDate) || String(ex.dueDate).trim();
  } else if (ex.dueDay) {
    resolvedDue = formatDueOrdinal(ex.dueDay);
  } else if (Array.isArray(MONTHLY_RECURRING_BILLS) && ex.name) {
    const normName = String(ex.name || "").trim().toLowerCase();
    const matchedRec = MONTHLY_RECURRING_BILLS.find((rb) => rb.due && String(rb.name || "").trim().toLowerCase() === normName);
    if (matchedRec) resolvedDue = String(matchedRec.due).trim();
  }
  const dueText = resolvedDue || rawDueText;
  const hasDueDate = Boolean(resolvedDue);
  const assignedPcForDue = budgetState.paychecks.find((p) => p.id === ex.paycheckId);
  let compactDueLabel = "";
  let dueBadgeMon = "";
  let dueBadgeDay = "";
  if (hasDueDate) {
    const monsShort = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
    const resolvedDt = (typeof resolveExpenseDueDateForCheck === "function")
      ? resolveExpenseDueDateForCheck(ex, assignedPcForDue)
      : null;
    if (resolvedDt && !isNaN(resolvedDt.getTime())) {
      const moName = monsShort[resolvedDt.getMonth()];
      const dyNum = resolvedDt.getDate();
      dueBadgeMon = moName.toUpperCase();
      dueBadgeDay = String(dyNum).padStart(2, "0");
      compactDueLabel = moName + " " + dyNum;
    } else {
      compactDueLabel = resolvedDue;
      const mdMatch = String(resolvedDue || "").match(/^([A-Za-z]{3})[a-z]*\s+(\d{1,2})$/);
      const ordMatch = String(resolvedDue || "").match(/^(\d{1,2})(?:st|nd|rd|th)?$/i);
      if (mdMatch) {
        dueBadgeMon = mdMatch[1].toUpperCase();
        dueBadgeDay = String(parseInt(mdMatch[2], 10)).padStart(2, "0");
      } else if (ordMatch) {
        dueBadgeMon = "DUE";
        dueBadgeDay = String(parseInt(ordMatch[1], 10)).padStart(2, "0");
      } else {
        dueBadgeMon = "DUE";
        dueBadgeDay = String(resolvedDue).slice(0, 4).toUpperCase();
      }
    }
  }
  let dueInlineEl = null;
  if (compactDueLabel && dueBadgeMon && dueBadgeDay) {
    dueInlineEl = document.createElement("span");
    dueInlineEl.className = "expense-due-inline expense-due-badge";
    dueInlineEl.title = "Due " + compactDueLabel;
    dueInlineEl.setAttribute("aria-label", "Due " + compactDueLabel);
    const monEl = document.createElement("span");
    monEl.className = "expense-due-mon";
    monEl.textContent = dueBadgeMon;
    const dayEl = document.createElement("span");
    dayEl.className = "expense-due-day";
    dayEl.textContent = dueBadgeDay;
    dueInlineEl.append(monEl, dayEl);
  }
  if (ex.isSplitPay) {
    const spStep = document.createElement("span");
    spStep.className = "sp-row-step-pill";
    spStep.textContent = (ex.splitIndex || 1) + " of " + (ex.splitTotal || 4);
    metaEl.appendChild(spStep);
    const spFund = document.createElement("span");
    spFund.className = "sp-fund-badge is-mini " + (ex.splitFundingKey === "cashapp" || ex.splitService === "afterpay" ? "is-cashapp" : "is-pnc");
    spFund.textContent = ex.splitFunding || (ex.splitService === "afterpay" ? "Cash App" : "PNC ••4689");
    metaEl.appendChild(spFund);
  }

  const assignedPc = budgetState.paychecks.find((p) => p.id === ex.paycheckId);
  const _isExLate = isExpenseLate(ex, assignedPc);
  if (_isExLate) {
    const lateBadge = document.createElement("span");
    lateBadge.className = "expense-late-badge";
    lateBadge.textContent = "LATE";
    lateBadge.title = "Paycheck date is after this bill's due date";
    metaEl.appendChild(lateBadge);
  }

  if (_exPillTier === "non_neg") {
    const nnTag = document.createElement("span");
    nnTag.className = "non-neg-red-tag";
    nnTag.innerHTML = '<span class="non-neg-red-dot" aria-hidden="true"></span>Non-Neg';
    metaEl.appendChild(nnTag);
  }

  if (ex.originalPaycheckId && ex.originalPaycheckName && ex.paycheckId && ex.paycheckId !== ex.originalPaycheckId) {
    const movedPill = document.createElement("span");
    movedPill.className = "expense-moved-pill";
    movedPill.textContent = "Moved from " + ex.originalPaycheckName;
    movedPill.title = "Originally assigned to " + ex.originalPaycheckName + " paycheck";
    metaEl.appendChild(movedPill);
  }

  // v4.1.8: redundant section-header category pills removed on Budget rows

  const _linkedProcItem = (ex.procurementId && typeof procurementState !== "undefined" && procurementState && Array.isArray(procurementState.items))
    ? procurementState.items.find((p) => p && p.id === ex.procurementId)
    : null;
  const _isShopTripExpense = Boolean(
    ex.isShoppingTripItem ||
    ex.isStoreRunProjection ||
    ex.tripStore ||
    (_linkedProcItem && _linkedProcItem.store)
  );
  if (_isShopTripExpense && _rowStoreName) {
    const stPill = document.createElement("span");
    stPill.className = "budget-store-bracket-pill";
    if (_rowStoreMeta && _rowStoreMeta.logo) {
      const pImg = document.createElement("img");
      pImg.className = "budget-store-bracket-logo";
      pImg.src = _rowStoreMeta.logo;
      pImg.alt = "";
      pImg.loading = "lazy";
      pImg.decoding = "async";
      stPill.appendChild(pImg);
    }
    const pTxt = document.createElement("span");
    pTxt.textContent = _rowStoreName;
    stPill.appendChild(pTxt);
    if (_rowStoreMeta) {
      if (_rowStoreMeta.bg) stPill.style.background = _rowStoreMeta.bg;
      if (_rowStoreMeta.color) stPill.style.borderColor = _rowStoreMeta.color;
      if (_rowStoreMeta.text) stPill.style.color = _rowStoreMeta.text;
    }
    metaEl.appendChild(stPill);
  }
  const _isFoodGasGiving = Boolean(typeof getBudgetGaugeType === "function" && getBudgetGaugeType(ex));
  if (!ex.isCredit && !_isShopTripExpense && !_isFoodGasGiving) {
    const payMeta = getBillPayMeta(ex);

    const modeBtn = document.createElement("button");
    modeBtn.type = "button";
    modeBtn.className = "expense-paymode-pill" + (payMeta.mode === "auto" ? " is-auto" : (payMeta.mode === "manual" ? " is-manual" : " is-unset"));
    modeBtn.textContent = payMeta.mode === "auto" ? "Auto-Pay" : (payMeta.mode === "manual" ? "Manual" : "+ Mode");
    modeBtn.title = "Tap to toggle Auto-Pay / Manual (persists across all paychecks for this bill)";
    modeBtn.addEventListener("click", (ev) => {
      ev.stopPropagation();
      cycleBillPayMode(ex.name);
      renderBudgetScreen();
    });
    metaEl.appendChild(modeBtn);

    const srcBtn = document.createElement("button");
    srcBtn.type = "button";
    srcBtn.className = "expense-source-pill" + (payMeta.source ? " is-set" : " is-unset");
    const _srcSlug = getBillSourceSlug(payMeta.source);
    if (_srcSlug) srcBtn.dataset.src = _srcSlug;
    srcBtn.textContent = payMeta.source ? payMeta.source : "+ Source";
    srcBtn.title = "Tap to set Card / Payment Source (persists across all paychecks for this bill)";
    srcBtn.addEventListener("click", (ev) => {
      ev.stopPropagation();
      activeSourcePickerExpId = (activeSourcePickerExpId === ex.id) ? null : ex.id;
      renderBudgetScreen();
    });
    metaEl.appendChild(srcBtn);
  }

  if (_isFoodGasGiving && !ex.isCredit) {
    const _budgetVal = getAllocationBudget(ex);
    const _spentVal = getAllocationSpent(ex);
    const _remVal = getAllocationRemaining(ex);
    const _isOver = _remVal < 0;
    const _isDepleted = _budgetVal > 0 && _remVal <= 0;
    const _pctFill = _budgetVal > 0 ? Math.max(0, Math.min(100, (_spentVal / _budgetVal) * 100)) : 0;

    const allocWrap = document.createElement("div");
    allocWrap.className = "alloc-tracker-wrap";
    allocWrap.addEventListener("click", (ev) => ev.stopPropagation());

    const readoutBtn = document.createElement("button");
    readoutBtn.type = "button";
    readoutBtn.className = "alloc-tracker-readout" + (_isOver ? " is-over" : (_isDepleted ? " is-depleted" : ""));
    readoutBtn.textContent = formatAllocationTrackerText(ex);
    readoutBtn.title = "Spent vs. Remaining tracker (budget stays fixed at " + formatAllocDollar(_budgetVal) + ") • Tap for vertical gauge";
    readoutBtn.addEventListener("click", (ev) => {
      ev.stopPropagation();
      openBudgetGaugeModal(ex, getBudgetGaugeType(ex));
    });

    const inlineRange = document.createElement("input");
    inlineRange.type = "range";
    inlineRange.className = "alloc-inline-slider" + (_isOver ? " is-over" : (_isDepleted ? " is-depleted" : ""));
    inlineRange.min = "0";
    inlineRange.max = String(Math.max(1, Math.round(_budgetVal)));
    inlineRange.step = "1";
    inlineRange.value = String(Math.max(0, Math.min(Math.max(1, Math.round(_budgetVal)), Math.round(_spentVal))));
    inlineRange.style.setProperty("--alloc-pct", _pctFill.toFixed(1) + "%");
    inlineRange.setAttribute("aria-label", ex.name + " amount spent of " + formatAllocDollar(_budgetVal) + " budget");
    inlineRange.addEventListener("pointerdown", (ev) => ev.stopPropagation());
    inlineRange.addEventListener("click", (ev) => ev.stopPropagation());

    const syncInlineTracker = (persist) => {
      const res = setAllocationSpent(ex, Number(inlineRange.value));
      const pct = res.budget > 0 ? Math.max(0, Math.min(100, (res.spent / res.budget) * 100)) : 0;
      inlineRange.style.setProperty("--alloc-pct", pct.toFixed(1) + "%");
      inlineRange.classList.toggle("is-over", res.isOver);
      inlineRange.classList.toggle("is-depleted", !res.isOver && res.isDepleted);
      readoutBtn.textContent = formatAllocationTrackerText(ex);
      readoutBtn.classList.toggle("is-over", res.isOver);
      readoutBtn.classList.toggle("is-depleted", !res.isOver && res.isDepleted);
      if (persist) saveBudgetState();
    };
    inlineRange.addEventListener("input", () => syncInlineTracker(false));
    inlineRange.addEventListener("change", () => syncInlineTracker(true));

    allocWrap.append(readoutBtn, inlineRange);
    metaEl.appendChild(allocWrap);
  }

  const cleanBudgetNote = (raw) => {
    const s = String(raw || "").trim();
    if (!s) return "";
    const REDUNDANT_EXACT = /^(?:per check|biweekly|monthly|monthly bill|monthly plan|monthly recurring|subscription|membership|estimated date|est\.?\s*date|core expense|auto insurance|phone plan|pet wellness plan|veterinary care|order|errands|amount tbd|savings set-aside|maintenance|upgrade|cadillac|planned|credit back)$/i;
    const parts = s.split(/\s*•\s*/).map((p) => p.trim()).filter((p) => p && !REDUNDANT_EXACT.test(p));
    return parts.join(" • ");
  };
  const noteParts = [];
  const usefulNote = cleanBudgetNote(ex.note);
  if (usefulNote) noteParts.push(usefulNote);
  else if (dueText && !hasDueDate) {
    const cleanDueFallback = cleanBudgetNote(dueText);
    if (cleanDueFallback) noteParts.push(cleanDueFallback);
  }
  if (ex.paid) noteParts.push("Paid");
  const _exQuestRef = (typeof resolveHobbyRefForItem === "function") ? resolveHobbyRefForItem(ex) : null;
  if (_exQuestRef && typeof createSideQuestJumpPill === "function") {
    metaEl.appendChild(createSideQuestJumpPill(_exQuestRef, true));
  }
  if (noteParts.length) {
    const noteSpan = document.createElement("span");
    noteSpan.className = "expense-note-text";
    noteSpan.textContent = noteParts.join(" • ");
    metaEl.appendChild(noteSpan);
  }
  info.append(nameEl, metaEl);
  if (!ex.isCredit && activeSourcePickerExpId === ex.id) {
    const payMetaPop = getBillPayMeta(ex);
    const pop = document.createElement("div");
    pop.className = "bill-source-picker";
    pop.addEventListener("click", (ev) => ev.stopPropagation());

    const chipsRow = document.createElement("div");
    chipsRow.className = "bill-source-chips";
    BILL_SOURCE_PRESETS.forEach((preset) => {
      const cb = document.createElement("button");
      cb.type = "button";
      cb.className = "bill-source-chip" + (payMetaPop.source.toLowerCase() === preset.toLowerCase() ? " is-active" : "");
      const _cSlug = getBillSourceSlug(preset);
      if (_cSlug) cb.dataset.src = _cSlug;
      cb.textContent = preset;
      cb.addEventListener("click", (ev) => {
        ev.stopPropagation();
        setBillPaySource(ex.name, preset);
        activeSourcePickerExpId = null;
        renderBudgetScreen();
      });
      chipsRow.appendChild(cb);
    });
    pop.appendChild(chipsRow);

    const inputRow = document.createElement("div");
    inputRow.className = "bill-source-input-row";
    const inp = document.createElement("input");
    inp.type = "text";
    inp.className = "bill-source-input";
    inp.placeholder = "Custom card or source…";
    inp.maxLength = 32;
    inp.value = payMetaPop.source || "";
    inp.addEventListener("click", (ev) => ev.stopPropagation());
    inp.addEventListener("keydown", (ev) => {
      ev.stopPropagation();
      if (ev.key === "Enter") {
        ev.preventDefault();
        setBillPaySource(ex.name, inp.value);
        activeSourcePickerExpId = null;
        renderBudgetScreen();
      } else if (ev.key === "Escape") {
        activeSourcePickerExpId = null;
        renderBudgetScreen();
      }
    });

    const saveBtn = document.createElement("button");
    saveBtn.type = "button";
    saveBtn.className = "bill-source-save-btn";
    saveBtn.textContent = "Save";
    saveBtn.addEventListener("click", (ev) => {
      ev.stopPropagation();
      setBillPaySource(ex.name, inp.value);
      activeSourcePickerExpId = null;
      renderBudgetScreen();
    });

    const clearBtn = document.createElement("button");
    clearBtn.type = "button";
    clearBtn.className = "bill-source-clear-btn";
    clearBtn.textContent = "Clear";
    clearBtn.addEventListener("click", (ev) => {
      ev.stopPropagation();
      setBillPaySource(ex.name, "");
      activeSourcePickerExpId = null;
      renderBudgetScreen();
    });

    const closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "bill-source-close-btn";
    closeBtn.textContent = "✕";
    closeBtn.title = "Close";
    closeBtn.addEventListener("click", (ev) => {
      ev.stopPropagation();
      activeSourcePickerExpId = null;
      renderBudgetScreen();
    });

    inputRow.append(inp, saveBtn, clearBtn, closeBtn);
    pop.appendChild(inputRow);
    info.appendChild(pop);
  }

  const gaugeType = !ex.isCredit ? getBudgetGaugeType(ex) : null;
  let amtEl;
  if (gaugeType) {
    amtEl = document.createElement("button");
    amtEl.type = "button";
    amtEl.className = "expense-amt is-gauge-trigger";
    amtEl.dataset.gaugeType = gaugeType;
    amtEl.title = "Budgeted " + fmtMoney(ex.amount) + " (fixed) • Tap to track spent vs. remaining";
    amtEl.setAttribute("aria-label", "Track " + ex.name + " spent vs. remaining of " + fmtMoney(ex.amount) + " budget");
    amtEl.innerHTML = '<span>' + (ex.amount >= 0 ? fmtMoney(ex.amount) : "TBD") + '</span><span class="expense-amt-gauge-cue" aria-hidden="true">⇕</span>';
    amtEl.addEventListener("click", (ev) => {
      ev.stopPropagation();
      openBudgetGaugeModal(ex, gaugeType);
    });
  } else {
    amtEl = document.createElement("span");
    amtEl.className = "expense-amt" + (ex.isCredit ? " is-credit" : "");
    amtEl.textContent = ex.amount > 0 ? ((ex.isCredit ? "+" : "") + fmtMoney(ex.amount)) : "TBD";
  }
  if (!ex.isCredit && typeof inferBudgetPillTier === "function") {
    amtEl.dataset.pillTier = inferBudgetPillTier(ex, "paycheck");
  }
  if (!ex.isCredit && _isExLate) {
    amtEl.classList.add("is-late-amt");
  }

  const controls = document.createElement("div");
  controls.className = "expense-controls";

  if (_exPillTier === "non_neg") {
    const lockPill = document.createElement("span");
    lockPill.className = "expense-locked-pill";
    lockPill.textContent = "🔒 Locked";
    lockPill.title = "Non-Negotiable bill — locked to this paycheck";
    controls.appendChild(lockPill);
  } else {
    const _isOrigBill = (typeof isOriginatingBill === "function") ? isOriginatingBill(ex) : false;
    const sel = document.createElement("select");
    sel.className = "expense-assign-select";
    sel.setAttribute("aria-label", "Move " + ex.name + " to paycheck");
    sel.title = _isOrigBill ? "Move bill between paychecks" : "Move to paycheck";
    if (!_isOrigBill) {
      const unOpt = document.createElement("option");
      unOpt.value = ""; unOpt.textContent = "Unassigned";
      if (!ex.paycheckId) unOpt.selected = true;
      sel.appendChild(unOpt);
    }
    budgetState.paychecks.forEach((pc) => {
      const o = document.createElement("option");
      o.value = pc.id; o.textContent = pc.name;
      if (ex.paycheckId === pc.id) o.selected = true;
      sel.appendChild(o);
    });
    sel.addEventListener("change", () => {
      if (_isOrigBill && !sel.value) return;
      if (ex.isSplitPay && ex.splitLoanId && ex.splitInstId && typeof window.onSplitPayExpenseMovedCheck === "function") {
        window.onSplitPayExpenseMovedCheck(ex.splitLoanId, ex.splitInstId, sel.value);
        return;
      }
      const prevPc = budgetState.paychecks.find((p) => p.id === ex.paycheckId);
      if (!ex.originalPaycheckId && prevPc) {
        ex.originalPaycheckId = prevPc.id;
        ex.originalPaycheckName = prevPc.name;
      }
      if (!ex.originDueDate && prevPc && typeof resolveExpenseDueDateForCheck === "function") {
        const origDue = resolveExpenseDueDateForCheck(ex, prevPc);
        if (origDue) {
          const yy = origDue.getFullYear();
          const mm = String(origDue.getMonth() + 1).padStart(2, "0");
          const dd = String(origDue.getDate()).padStart(2, "0");
          ex.originDueDate = yy + "-" + mm + "-" + dd;
        }
      }
      ex.paycheckId = sel.value || null;
      if (ex.originalPaycheckId && ex.paycheckId === ex.originalPaycheckId) {
        delete ex.originalPaycheckId;
        delete ex.originalPaycheckName;
      }
      const nextPc = budgetState.paychecks.find((p) => p.id === ex.paycheckId);
      if (nextPc && ex.originDueDate && !isExpenseLate(ex, nextPc)) {
        const nextPay = parsePaycheckDateObj(nextPc);
        const [oy, om, od] = ex.originDueDate.split("-").map(Number);
        const origDt = new Date(oy, om - 1, od);
        if (nextPay && nextPay.getTime() <= origDt.getTime()) {
          // Keep originDueDate intact until user edits due date; LATE clears automatically via isExpenseLate()
        }
      }
      if (ex.procurementId && typeof syncProcurementFromPaycheckExpense === "function") {
        syncProcurementFromPaycheckExpense(ex, "assign");
      }
      saveBudgetState();
      renderBudgetScreen();
      if (typeof renderBudgetMonthCal === "function") renderBudgetMonthCal();
      if (typeof renderBudgetAnalyzer === "function" && typeof activeScreen !== "undefined" && activeScreen === "analyzer") {
        renderBudgetAnalyzer();
      }
    });
    controls.appendChild(sel);
  }

  const editBtn = document.createElement("button");
  editBtn.type = "button"; editBtn.className = "icon-mini-btn"; editBtn.textContent = "✎";
  editBtn.addEventListener("click", () => { editingExpenseId = ex.id; renderBudgetScreen(); });

  const delBtn = document.createElement("button");
  delBtn.type = "button"; delBtn.className = "icon-mini-btn danger"; delBtn.textContent = "×";
  delBtn.setAttribute("aria-label", "Delete " + (ex.name || "item"));
  delBtn.addEventListener("click", (ev) => {
    if (ev && ev.stopPropagation) ev.stopPropagation();
    if (ex.isStoreRunProjection && (ex.tripStore || ex.store) && typeof window.assignStoreToPaycheck === "function") {
      window.assignStoreToPaycheck(ex.tripStore || ex.store, "");
      if (typeof showActionToast === "function") {
        showActionToast("Removed " + (ex.tripStore || ex.store) + " from paycheck (kept in Store Trips)", null, null);
      }
      return;
    }
    if (typeof pushToRecycleBin === "function") {
      const _rbPc = budgetState.paychecks.find((p) => p.id === ex.paycheckId);
      const _rbAmt = (typeof fmtMoney === "function") ? (" (" + fmtMoney(ex.amount) + ")") : "";
      pushToRecycleBin({
        kind: "budget_expense",
        title: (ex.name || "Budget Bill") + _rbAmt,
        originLabel: "Budget • " + (_rbPc ? (_rbPc.name + " Check") : "Unassigned"),
        payload: ex,
        meta: { paycheckId: ex.paycheckId || null }
      });
    }
    if (ex.procurementId && typeof syncProcurementFromPaycheckExpense === "function") {
      syncProcurementFromPaycheckExpense(ex, "delete");
    }
    budgetState.expenses = budgetState.expenses.filter((x) => x.id !== ex.id);
    saveBudgetState();
    renderBudgetScreen();
  });

  if (ex.isPlanned) {
    const holdBtn = document.createElement("button");
    holdBtn.type = "button";
    holdBtn.className = "expense-hold-btn" + (ex.held ? " is-held" : "");
    holdBtn.textContent = ex.held ? "+ Include" : "Hold";
    holdBtn.title = ex.held ? "Include this planned item in paycheck total" : "Hold / exclude from this paycheck total";
    holdBtn.addEventListener("click", () => {
      ex.held = !ex.held;
      saveBudgetState();
      renderBudgetScreen();
    });
    controls.appendChild(holdBtn);
  }

  if (hasDueDate && !ex.isCredit) {
    const billGcalBtn = document.createElement("button");
    billGcalBtn.type = "button";
    billGcalBtn.className = "icon-mini-btn exp-gcal-btn";
    billGcalBtn.textContent = "📅";
    billGcalBtn.title = "Add bill due date to Google Calendar";
    billGcalBtn.setAttribute("aria-label", "Add " + ex.name + " to Google Calendar");
    billGcalBtn.addEventListener("click", (ev) => {
      ev.stopPropagation();
      const iso = resolveBillIsoDate(ex, assignedPc);
      const amtTxt = Number(ex.amount) > 0 ? (" (" + fmtMoney(ex.amount) + ")") : "";
      openGoogleCalendarTemplate("💳 Bill Due: " + (cleanTitle || ex.name) + amtTxt, iso, "Budget Bill from Day Rhythm Hub" + (assignedPc ? (" • Paycheck: " + assignedPc.name) : ""));
    });
    controls.appendChild(billGcalBtn);
  }

  const _canDeferToProcurement = !ex.paid && !ex.isCredit && !(typeof isOriginatingBill === "function" && isOriginatingBill(ex)) && (typeof isPhysicalExpenseItem === "function" && isPhysicalExpenseItem(ex));
  if (_canDeferToProcurement) {
    const deferBtn = document.createElement("button");
    deferBtn.type = "button";
    deferBtn.className = "icon-mini-btn defer-btn";
    deferBtn.textContent = "↷";
    deferBtn.title = "Move physical item to Store Trips (Miscellaneous)";
    deferBtn.setAttribute("aria-label", "Move " + ex.name + " to Store Trips");
    deferBtn.addEventListener("click", (ev) => {
      ev.stopPropagation();
      if (typeof deferPaycheckExpense === "function") deferPaycheckExpense(ex.id);
    });
    const billNoteKey = (typeof getBillNoteKey === "function") ? getBillNoteKey(ex) : ("exp:" + ex.id);
    const billNoteBtn = (typeof createItemNoteButton === "function") ? createItemNoteButton(billNoteKey, ex.name || "Bill") : null;
    if (billNoteBtn) controls.append(billNoteBtn, deferBtn, editBtn, delBtn);
    else controls.append(deferBtn, editBtn, delBtn);
  } else {
    const billNoteKey2 = (typeof getBillNoteKey === "function") ? getBillNoteKey(ex) : ("exp:" + ex.id);
    const billNoteBtn2 = (typeof createItemNoteButton === "function") ? createItemNoteButton(billNoteKey2, ex.name || "Bill") : null;
    if (billNoteBtn2) controls.append(billNoteBtn2, editBtn, delBtn);
    else controls.append(editBtn, delBtn);
  }
  const isNonNeg = inferBudgetCategory(ex) === "non_negotiable";
  if (isNonNeg) row.classList.add("is-non-neg");
  // v4.2.6: strict 2x2 opposite-corners segregated Budget line-item layout (zero spillover)
  row.classList.add("is-v426-grid");
  const openPicker = info.querySelector(".bill-source-picker");
  if (openPicker && openPicker.parentNode) openPicker.parentNode.removeChild(openPicker);

  // Top row: Top-Left (Checkbox + Emoji + Title) | Top-Right (Dollar Amount)
  const topCornerRow = document.createElement("div");
  topCornerRow.className = "exp-v426-top";

  const topLeft = document.createElement("div");
  topLeft.className = "exp-v426-tl";
  if (dueInlineEl) {
    if (_isExLate) dueInlineEl.classList.add("is-late-due");
    topLeft.append(paidBtn, emojiWrap, dueInlineEl, nameEl);
  } else {
    topLeft.append(paidBtn, emojiWrap, nameEl);
  }

  const topRight = document.createElement("div");
  topRight.className = "exp-v426-tr";
  topRight.append(amtEl);

  topCornerRow.append(topLeft, topRight);

  // Bottom row: Bottom-Left (Compact Pills) | Bottom-Right (Compact Action Buttons)
  const botCornerRow = document.createElement("div");
  botCornerRow.className = "exp-v426-bot";

  const botLeft = document.createElement("div");
  botLeft.className = "exp-v426-bl";
  botLeft.append(metaEl);

  const botRight = document.createElement("div");
  botRight.className = "exp-v426-br";
  botRight.append(controls);

  botCornerRow.append(botLeft, botRight);

  row.append(topCornerRow, botCornerRow);
  if (openPicker) row.append(openPicker);
  return row;
}

function renderMonthlyOverviewContent() {
  const wrap = document.createElement("div");
  wrap.className = "monthly-overview-wrap";

  // 1. Monthly Recurring Bills + Subscriptions (Hidden Costs folded in)
  const recCard = document.createElement("div");
  recCard.className = "monthly-card";
  const billsOnly = MONTHLY_RECURRING_TOTAL - MONTHLY_SUBS_TOTAL;
  let recHtml =
    '<div class="monthly-card-head">' +
      '<span>📅 Monthly Recurring Bills &amp; Subscriptions</span>' +
      '<span>' + fmtMoney(MONTHLY_RECURRING_TOTAL) + '/mo</span>' +
    '</div>';
  // v4.1.2: Redundant individual monthly line items trimmed (managed in Paychecks view)
  recHtml +=
    '<div class="monthly-subtotal">' +
      '<span>Recurring (' + fmtMoney(billsOnly) + ') + Hidden Costs Subs (' + fmtMoney(MONTHLY_SUBS_TOTAL) + '/mo = $30.66/check)</span>' +
      '<span>' + fmtMoney(MONTHLY_RECURRING_TOTAL) + '/mo</span>' +
    '</div>';
  recCard.innerHTML = recHtml;
  wrap.appendChild(recCard);

  // 2. Biweekly Baseline (2x checks + Bud)
  const baseCard = document.createElement("div");
  baseCard.className = "monthly-card";
  let baseHtml =
    '<div class="monthly-card-head">' +
      '<span>⚖️ Monthly Essentials, Pets &amp; Baseline</span>' +
      '<span>' + fmtMoney(MONTHLY_BASELINE_TOTAL) + '/mo</span>' +
    '</div>';
  // v4.1.2: Redundant individual baseline line items trimmed (managed in Paychecks view)
  baseHtml +=
    '<div class="monthly-subtotal">' +
      '<span>Biweekly Baseline Subtotal</span>' +
      '<span>' + fmtMoney(MONTHLY_BASELINE_TOTAL) + '/mo</span>' +
    '</div>';
  baseCard.innerHTML = baseHtml;
  wrap.appendChild(baseCard);

  // 3. Combined Monthly Total vs Est. Monthly Net
  const estMoNet = getEstimatedMonthlyNet();
  const moCushion = estMoNet - MONTHLY_GRAND_TOTAL;
  const grandBox = document.createElement("div");
  grandBox.className = "monthly-grand-box";
  grandBox.innerHTML =
    '<div class="monthly-grand-line"><span>Recurring Bills &amp; Subscriptions</span><strong>' + fmtMoney(MONTHLY_RECURRING_TOTAL) + '</strong></div>' +
    '<div class="monthly-grand-line"><span>Biweekly Baseline (2× Checks + Bud)</span><strong>' + fmtMoney(MONTHLY_BASELINE_TOTAL) + '</strong></div>' +
    '<div class="monthly-grand-line is-total"><span>Total Monthly Fixed + Baseline</span><span>' + fmtMoney(MONTHLY_GRAND_TOTAL) + '/mo</span></div>' +
    '<div class="monthly-grand-line"><span>Est. Monthly Net (2× Standard Check)</span><strong>' + fmtMoney(estMoNet) + '</strong></div>' +
    '<div class="monthly-grand-line"><span>Est. Monthly Cushion (Car / Extras)</span><strong style="color:' + (moCushion >= 0 ? '#7ee2a8' : '#ff6b72') + ';">' + fmtMoney(moCushion) + '</strong></div>';
  wrap.appendChild(grandBox);

  // 4. Tappable Paycheck-by-Paycheck Rollup
  const rollupCard = document.createElement("div");
  rollupCard.className = "monthly-card";
  const rHead = document.createElement("div");
  rHead.className = "monthly-card-head";
  rHead.innerHTML = '<span>💵 Paycheck &amp; Backlog Rollup</span><span>Tap to open ↗</span>';
  rollupCard.appendChild(rHead);

  budgetState.paychecks.forEach((pc) => {
    const net = getPaycheckGross(pc);
    const bills = getPaycheckAssignedNet(pc.id);
    const rem = net - bills;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "monthly-check-btn";
    btn.innerHTML =
      '<div><strong>' + pc.name + '</strong><span class="monthly-row-meta">' +
        (net > 0 ? ('Net ' + fmtMoney(net) + ' • ') : '') + 'Assigned ' + fmtMoney(bills) +
      '</span></div>' +
      '<strong style="color:' + (rem < 0 ? '#ff6b72' : '#7ee2a8') + ';">' + fmtMoney(rem) + ' ›</strong>';
    btn.addEventListener("click", () => switchBudgetTab(pc.id, "left"));
    rollupCard.appendChild(btn);
  });
  wrap.appendChild(rollupCard);
  return wrap;
}


/* =======================================================================
   VERTICAL 1940s BRASS GAUGE MODAL FOR GAS, FOOD & GIVING
   Seamless art-integrated layout, dynamic $0..rowMax range, painterly Food SVG
   ======================================================================= */
function getBudgetGaugeType(ex) {
  const n = String((ex && ex.name) || "").toLowerCase();
  if (/\bgas\b|\bfuel\b/.test(n)) return "gas";
  if (/\bfood\b|\bgrocer/.test(n)) return "food";
  if (/\bgiving\b|\bservice\b|\btithe\b/.test(n)) return "giving";
  return null;
}

// Cohesive warm-toned painterly SVG food items (5 sandwiches + 10 grounded market foods, 100x32 natural aspect)
const PAINTERLY_SANDWICH_SVGS = [
  // 0: Classic Sourdough Club Sandwich
  '<svg class="bgauge-sandwich-svg" viewBox="0 0 100 32" preserveAspectRatio="xMidYMax meet"><path d="M10,27 L90,27 C92,27 93,25 91,23 L9,23 C7,25 8,27 10,27 Z" fill="#9d6d3b" stroke="#452b13" stroke-width="1.2"/><rect x="11" y="19.5" width="78" height="4" rx="1.8" fill="#8b4d38" stroke="#3f2015" stroke-width="0.9"/><path d="M10,19.5 Q18,16.8 26,19.5 T42,19.5 T58,19.5 T74,19.5 T90,19.5" fill="#6d7c46" stroke="#333c1e" stroke-width="0.9"/><rect x="13" y="15.5" width="74" height="3.2" rx="1.2" fill="#d1ab5d" stroke="#5a4319" stroke-width="0.8"/><rect x="15" y="12.5" width="70" height="3" rx="1.2" fill="#a24e3b" stroke="#4a2016" stroke-width="0.8"/><path d="M8,13 C8,6 22,3 50,3 C78,3 92,6 92,13 Z" fill="#bd8b52" stroke="#4a2f15" stroke-width="1.3"/><path d="M22,7 Q50,4.5 78,7" stroke="#e8c896" stroke-width="1.1" fill="none" opacity="0.55"/></svg>',
  // 1: Wrapped Burrito (parchment/foil wrap + toasted flour tortilla end)
  '<svg class="bgauge-sandwich-svg" viewBox="0 0 100 32" preserveAspectRatio="xMidYMax meet"><rect x="10" y="9" width="80" height="19" rx="9" fill="#d4be96" stroke="#523f24" stroke-width="1.3"/><path d="M36,9 L82,9 C87,9 90,13 90,18.5 C90,24 87,28 82,28 L36,28 Z" fill="#b7a483" stroke="#4d3d26" stroke-width="1.2"/><path d="M36,9 L44,28 M52,9 L48,28 M68,9 L72,28" stroke="#857355" stroke-width="0.9" opacity="0.55"/><ellipse cx="19" cy="18.5" rx="6" ry="7" fill="#7d4330" stroke="#472216" stroke-width="1"/><circle cx="18" cy="16" r="2.2" fill="#c9a14e"/><circle cx="21" cy="20" r="2" fill="#6b7a44"/></svg>',
  // 2: Crusty Artisan Bread Loaf
  '<svg class="bgauge-sandwich-svg" viewBox="0 0 100 32" preserveAspectRatio="xMidYMax meet"><path d="M10,27 C10,12 22,5 50,5 C78,5 90,12 90,27 C90,29 84,30 50,30 C16,30 10,29 10,27 Z" fill="#b8844c" stroke="#4a2e14" stroke-width="1.4"/><path d="M14,25 C14,27 26,28 50,28 C74,28 86,27 86,25" stroke="#7d5327" stroke-width="1.4" fill="none" opacity="0.6"/><path d="M28,13 Q36,9 42,15 M46,11 Q54,7 60,14 M64,13 Q71,9 76,15" stroke="#e8c896" stroke-width="1.5" stroke-linecap="round" fill="none" opacity="0.82"/></svg>',
  // 3: Warm Brioche Roast Beef Sandwich
  '<svg class="bgauge-sandwich-svg" viewBox="0 0 100 32" preserveAspectRatio="xMidYMax meet"><path d="M11,27 L89,27 C91,27 92,24.5 90,22.5 L10,22.5 C8,24.5 9,27 11,27 Z" fill="#926336" stroke="#422912" stroke-width="1.2"/><rect x="12" y="17.5" width="76" height="5" rx="2" fill="#784232" stroke="#361b13" stroke-width="0.9"/><path d="M13,17.5 L87,17.5 L84,14 L16,14 Z" fill="#dfd0a8" stroke="#5e5236" stroke-width="0.8"/><path d="M11,14 Q22,11.5 34,14 T58,14 T89,14" fill="#77844c" stroke="#363e1f" stroke-width="0.9"/><path d="M9,12.5 C10,5.5 24,2.5 50,2.5 C76,2.5 90,5.5 91,12.5 Z" fill="#c69150" stroke="#4b2f14" stroke-width="1.3"/></svg>',
  // 4: Warm Bowl of Soup / Chili
  '<svg class="bgauge-sandwich-svg" viewBox="0 0 100 32" preserveAspectRatio="xMidYMax meet"><ellipse cx="50" cy="11" rx="34" ry="6.5" fill="#9c422c" stroke="#4a1e13" stroke-width="1.2"/><ellipse cx="50" cy="11" rx="26" ry="3.8" fill="#b35334" opacity="0.85"/><path d="M40,10.5 Q50,8.2 60,11" stroke="#e8d6b0" stroke-width="1.4" stroke-linecap="round" fill="none" opacity="0.78"/><circle cx="38" cy="12" r="1.6" fill="#6b7a44"/><circle cx="61" cy="10.5" r="1.5" fill="#6b7a44"/><path d="M16,11 C18,24 30,29 50,29 C70,29 82,24 84,11 C74,15 26,15 16,11 Z" fill="#7c563b" stroke="#382417" stroke-width="1.3"/></svg>',
  // 5: Seasoned Taco
  '<svg class="bgauge-sandwich-svg" viewBox="0 0 100 32" preserveAspectRatio="xMidYMax meet"><path d="M18,16 Q34,8 50,11 Q66,8 82,16 Z" fill="#6e7c45" stroke="#31391c" stroke-width="1"/><circle cx="36" cy="13" r="3" fill="#a24c3a"/><circle cx="54" cy="12" r="2.8" fill="#d4ae5e"/><circle cx="66" cy="13.5" r="2.6" fill="#a24c3a"/><path d="M12,26 C12,11 28,6 50,6 C72,6 88,11 88,26 C88,28 84,29 50,29 C16,29 12,28 12,26 Z" fill="#cf9f4e" stroke="#543c16" stroke-width="1.3"/><circle cx="30" cy="21" r="1.2" fill="#8f6324" opacity="0.55"/><circle cx="52" cy="19" r="1.3" fill="#8f6324" opacity="0.55"/><circle cx="70" cy="22" r="1.1" fill="#8f6324" opacity="0.55"/></svg>',
  // 6: Rustic Rye Deli Sandwich
  '<svg class="bgauge-sandwich-svg" viewBox="0 0 100 32" preserveAspectRatio="xMidYMax meet"><rect x="10" y="22.5" width="80" height="4.5" rx="2" fill="#7d5634" stroke="#382311" stroke-width="1.2"/><rect x="12" y="17" width="76" height="5.5" rx="1.8" fill="#8f4939" stroke="#3f1e16" stroke-width="0.9"/><rect x="15" y="14.2" width="70" height="3" rx="1.2" fill="#c89f4c" stroke="#543f16" stroke-width="0.8"/><rect x="18" y="11.8" width="64" height="2.6" rx="1" fill="#687a42" stroke="#2f3a1b" stroke-width="0.8"/><path d="M10,12 C11,6.5 24,4 50,4 C76,4 89,6.5 90,12 Z" fill="#8e653f" stroke="#3c2613" stroke-width="1.3"/></svg>',
  // 7: Heirloom Red Apple (pair resting cleanly on base)
  '<svg class="bgauge-sandwich-svg" viewBox="0 0 100 32" preserveAspectRatio="xMidYMax meet"><path d="M36,7 Q41,3 46,6" stroke="#593c21" stroke-width="1.4" fill="none" stroke-linecap="round"/><path d="M39,7 C44,3 50,4 48,9 C44,10 40,9 39,7 Z" fill="#6b7a44" stroke="#30381c" stroke-width="0.9"/><path d="M24,18 C24,10 31,7 38,9 C45,7 52,10 52,18 C52,26 45,29 38,28 C31,29 24,26 24,18 Z" fill="#9e4134" stroke="#471a14" stroke-width="1.3"/><path d="M29,14 Q31,11 35,11" stroke="#e2a58d" stroke-width="1.3" stroke-linecap="round" fill="none" opacity="0.55"/><path d="M51,19 C51,12 57,9 63,11 C69,9 75,12 75,19 C75,26 69,29 63,28 C57,29 51,26 51,19 Z" fill="#8c3b30" stroke="#421812" stroke-width="1.2"/><path d="M63,10 L65,6" stroke="#593c21" stroke-width="1.3" stroke-linecap="round"/></svg>',
  // 8: Wedge of Aged Farmhouse Cheese
  '<svg class="bgauge-sandwich-svg" viewBox="0 0 100 32" preserveAspectRatio="xMidYMax meet"><path d="M14,27 L86,27 L86,12 L46,5 Z" fill="#d4b064" stroke="#543f18" stroke-width="1.3" stroke-linejoin="round"/><path d="M14,27 L86,27 L86,18 L14,19 Z" fill="#b88f42" opacity="0.58"/><circle cx="38" cy="22" r="2.6" fill="#8a6525" opacity="0.65"/><circle cx="62" cy="19" r="3" fill="#8a6525" opacity="0.6"/><circle cx="74" cy="23" r="2" fill="#8a6525" opacity="0.58"/></svg>',
  // 9: Artisan Ciabatta Melt Sandwich
  '<svg class="bgauge-sandwich-svg" viewBox="0 0 100 32" preserveAspectRatio="xMidYMax meet"><rect x="9" y="22" width="82" height="5" rx="2.2" fill="#a87c4b" stroke="#472f17" stroke-width="1.2"/><path d="M12,18 L88,18 L85,22 L15,22 Z" fill="#cfa452" stroke="#594218" stroke-width="0.9"/><rect x="13" y="14.5" width="74" height="3.8" rx="1.5" fill="#9c563f" stroke="#472419" stroke-width="0.9"/><path d="M12,14.5 Q24,12 38,14.5 T64,14.5 T88,14.5" fill="#748249" stroke="#343c1d" stroke-width="0.85"/><path d="M9,13 C9,7.5 18,4.5 50,4.5 C82,4.5 91,7.5 91,13 Z" fill="#c49762" stroke="#4c3318" stroke-width="1.3"/></svg>',
  // 10: Brown-Bagged Milk Carton (resting horizontally on stack)
  '<svg class="bgauge-sandwich-svg" viewBox="0 0 100 32" preserveAspectRatio="xMidYMax meet"><path d="M14,10 L72,10 L86,16 L86,24 L72,28 L14,28 Z" fill="#a87e52" stroke="#47311a" stroke-width="1.3" stroke-linejoin="round"/><rect x="20" y="13" width="44" height="12" rx="2" fill="#dfd2b8" stroke="#6b583d" stroke-width="0.9"/><line x1="72" y1="10" x2="72" y2="28" stroke="#593d20" stroke-width="1.1"/><path d="M72,16 L86,16" stroke="#593d20" stroke-width="1"/></svg>',
  // 11: Loaded Baked Potato (russet skin split with cream butter & chives)
  '<svg class="bgauge-sandwich-svg" viewBox="0 0 100 32" preserveAspectRatio="xMidYMax meet"><ellipse cx="50" cy="19" rx="37" ry="10.5" fill="#87613c" stroke="#3d2916" stroke-width="1.3"/><path d="M24,15 Q50,7 76,15 Q50,21 24,15 Z" fill="#e2d0a8" stroke="#6e5735" stroke-width="1"/><rect x="43" y="11" width="14" height="6" rx="1.8" fill="#dfb95c" stroke="#6b521d" stroke-width="0.9"/><circle cx="36" cy="15" r="1.4" fill="#63733d"/><circle cx="62" cy="14.5" r="1.4" fill="#63733d"/><circle cx="51" cy="13" r="1.3" fill="#63733d"/></svg>',
  // 12: Farmhouse Baguette Sub Sandwich
  '<svg class="bgauge-sandwich-svg" viewBox="0 0 100 32" preserveAspectRatio="xMidYMax meet"><path d="M8,26.5 L92,26.5 C94,26.5 94,23.5 92,22 L8,22 C6,23.5 6,26.5 8,26.5 Z" fill="#a37440" stroke="#462d14" stroke-width="1.2"/><rect x="11" y="18" width="78" height="4" rx="1.6" fill="#c9ae84" stroke="#57452a" stroke-width="0.85"/><rect x="13" y="14.8" width="74" height="3.2" rx="1.2" fill="#a3513e" stroke="#4a2117" stroke-width="0.85"/><path d="M10,14.8 Q20,12 30,14.8 T50,14.8 T70,14.8 T90,14.8" fill="#6a7943" stroke="#31391c" stroke-width="0.85"/><path d="M7,12.5 C8,6 22,3.5 50,3.5 C78,3.5 92,6 93,12.5 Z" fill="#bd8c52" stroke="#4a2f15" stroke-width="1.3"/></svg>',
  // 13: Roasted Drumstick (glazed golden-brown with parchment bone end)
  '<svg class="bgauge-sandwich-svg" viewBox="0 0 100 32" preserveAspectRatio="xMidYMax meet"><path d="M66,16 L84,16 C87,13 91,15 89,18.5 C91,22 87,24 84,21 L66,21 Z" fill="#dfd2b4" stroke="#594a32" stroke-width="1.2"/><path d="M14,19 C14,10 28,6 47,9 C60,11 68,14 68,18.5 C68,23 60,26 47,28 C28,31 14,27 14,19 Z" fill="#a66434" stroke="#472710" stroke-width="1.3"/><path d="M24,13 Q38,10 52,13" stroke="#e0ad76" stroke-width="1.4" stroke-linecap="round" fill="none" opacity="0.6"/></svg>',
  // 14: Warm Lattice Slice of Pie
  '<svg class="bgauge-sandwich-svg" viewBox="0 0 100 32" preserveAspectRatio="xMidYMax meet"><path d="M14,27 L84,27 L84,14 L14,21 Z" fill="#8f4a2e" stroke="#421e10" stroke-width="1.2"/><path d="M12,21 L82,9 L88,15 L14,23 Z" fill="#c99552" stroke="#4d3113" stroke-width="1.3" stroke-linejoin="round"/><path d="M78,9 C84,8 89,12 88,17 C88,22 86,27 82,27 L78,27 Z" fill="#b57f3e" stroke="#4a2e12" stroke-width="1.2"/><path d="M30,19 L42,15 M46,17 L58,13 M62,14 L74,11" stroke="#e6c48c" stroke-width="1.1" stroke-linecap="round" opacity="0.7"/></svg>'
];

// Wide organic painterly $5 milestone markers (150x30 natural aspect, protruding cleanly past both sides)
const PAINTERLY_FOOD_MILESTONE_SVGS = [
  // 0: Wide Ruffled Olive-Green Lettuce Leaf
  '<svg class="bgauge-sandwich-svg" viewBox="0 0 150 30" preserveAspectRatio="xMidYMax meet"><path d="M4,18 C6,10 15,8 24,12 C32,6 45,6 55,11 C66,5 84,5 95,11 C105,6 118,6 126,12 C135,8 144,10 146,18 C144,24 134,26 122,23 C110,27 94,26 75,24 C56,26 40,27 28,23 C16,26 6,24 4,18 Z" fill="#6b7e43" stroke="#2d3818" stroke-width="1.4"/><path d="M16,17 Q75,13 134,17" stroke="#99ab6a" stroke-width="1.6" stroke-linecap="round" fill="none" opacity="0.72"/><path d="M44,16 L36,11 M62,15 L56,10 M88,15 L94,10 M106,16 L114,11" stroke="#99ab6a" stroke-width="1" stroke-linecap="round" opacity="0.58"/></svg>',
  // 1: Long Crusty Artisan Baguette / Hero Sub
  '<svg class="bgauge-sandwich-svg" viewBox="0 0 150 30" preserveAspectRatio="xMidYMax meet"><path d="M5,20 C5,10 18,6 75,6 C132,6 145,10 145,20 C145,25 136,27 75,27 C14,27 5,25 5,20 Z" fill="#bf8b4e" stroke="#472d12" stroke-width="1.4"/><path d="M12,23 C28,25 122,25 138,23" stroke="#855827" stroke-width="1.3" fill="none" opacity="0.6"/><path d="M24,10 L35,16 M48,9 L59,15 M72,9 L83,15 M96,9 L107,15 M118,10 L128,16" stroke="#ecd09e" stroke-width="1.6" stroke-linecap="round" opacity="0.82"/></svg>',
  // 2: Wide Rustic Wooden Serving Slab with Folded Deli Wax-Paper Overhang
  '<svg class="bgauge-sandwich-svg" viewBox="0 0 150 30" preserveAspectRatio="xMidYMax meet"><path d="M3,17 L18,12 L132,12 L147,17 L140,25 L10,25 Z" fill="#dfd0b2" stroke="#6b583a" stroke-width="1.2" stroke-linejoin="round"/><rect x="12" y="16" width="126" height="10" rx="3.5" fill="#7d5432" stroke="#362111" stroke-width="1.4"/><line x1="22" y1="20" x2="128" y2="20" stroke="#a6794d" stroke-width="1" opacity="0.52"/><circle cx="18" cy="21" r="1.5" fill="#362111" opacity="0.7"/><circle cx="132" cy="21" r="1.5" fill="#362111" opacity="0.7"/></svg>'
];

const bgaugeModal = document.getElementById("budgetGaugeModal");
const bgaugeTitle = document.getElementById("bgaugeTitle");
const bgaugeSub = document.getElementById("bgaugeSub");
const bgaugeVal = document.getElementById("bgaugeVal");
const bgaugeStage = document.getElementById("bgaugeStage");
const bgaugeScale = document.getElementById("bgaugeScale");
const bgaugeGasFill = document.getElementById("bgaugeGasFill");
const bgaugeGasMotes = document.getElementById("bgaugeGasMotes");
const bgaugeGasTicks = document.getElementById("bgaugeGasTicks");
const bgaugeFoodGlow = document.getElementById("bgaugeFoodGlow");
const bgaugeFoodStack = document.getElementById("bgaugeFoodStack");
const bgaugeGivingBeamWrap = document.getElementById("bgaugeGivingBeamWrap");
const bgaugeGivingMotes = document.getElementById("bgaugeGivingMotes");
const bgaugeNeedleKnob = document.getElementById("bgaugeNeedleKnob");
const bgaugeCancelBtn = document.getElementById("bgaugeCancelBtn");
const bgaugeApplyBtn = document.getElementById("bgaugeApplyBtn");
const bgaugeSpentInput = document.getElementById("bgaugeSpentInput");

const gaugeSession = {
  expenseId: null,
  type: "gas",
  min: 0,
  max: 50,
  budget: 50,
  spent: 0,
  initialSpent: 0,
  value: 50,
  foodSeq: [],
  dragging: false,
};

function seedGaugeMotesOnce() {
  if (bgaugeGasMotes && !bgaugeGasMotes.childElementCount) {
    for (let i = 0; i < 11; i++) {
      const m = document.createElement("span");
      m.className = "bgauge-gas-mote";
      const sz = 3.5 + (i % 4) * 1.8;
      m.style.width = sz + "px";
      m.style.height = sz + "px";
      m.style.left = (12 + ((i * 19) % 76)) + "%";
      m.style.setProperty("--m-dur", (2.5 + (i % 5) * 0.45).toFixed(2) + "s");
      m.style.setProperty("--m-del", ((i * 0.37) % 2.8).toFixed(2) + "s");
      m.style.setProperty("--m-drift", ((i % 2 === 0 ? 1 : -1) * (4 + (i % 4) * 2)) + "px");
      bgaugeGasMotes.appendChild(m);
    }
  }
  if (bgaugeGivingMotes && !bgaugeGivingMotes.childElementCount) {
    for (let i = 0; i < 14; i++) {
      const m = document.createElement("span");
      m.className = "bgauge-giving-mote";
      const sz = 3.5 + (i % 3) * 2.2;
      m.style.width = sz + "px";
      m.style.height = sz + "px";
      m.style.left = (18 + ((i * 19) % 64)) + "%";
      m.style.setProperty("--g-dur", (3.0 + (i % 5) * 0.52).toFixed(2) + "s");
      m.style.setProperty("--g-del", ((i * 0.38) % 3.2).toFixed(2) + "s");
      m.style.setProperty("--g-drift", ((i % 2 === 0 ? -1 : 1) * (5 + (i % 4) * 3)) + "px");
      bgaugeGivingMotes.appendChild(m);
    }
  }
}

function makeRandomFoodSlot(dollarIdx, prevIdx, prevMilestoneIdx) {
  const isMilestone5 = ((dollarIdx + 1) % 5 === 0);
  if (isMilestone5) {
    const mTotal = PAINTERLY_FOOD_MILESTONE_SVGS.length;
    let svgIdx = Math.floor(Math.random() * mTotal);
    if (svgIdx === prevMilestoneIdx) svgIdx = (svgIdx + 1) % mTotal;
    const jitterX = ((Math.random() - 0.5) * 6).toFixed(1);
    const rotDeg = ((Math.random() - 0.5) * 7).toFixed(1);
    return { isMilestone5: true, svgIdx, jitterX, rotDeg };
  }
  const total = PAINTERLY_SANDWICH_SVGS.length;
  let svgIdx = Math.floor(Math.random() * total);
  if (svgIdx === prevIdx) svgIdx = (svgIdx + 1) % total;
  const jitterX = ((Math.random() - 0.5) * 12).toFixed(1);
  const rotDeg = ((Math.random() - 0.5) * 14).toFixed(1);
  return { isMilestone5: false, svgIdx, jitterX, rotDeg };
}

function buildGaugeFoodSequence(maxCount) {
  const seq = [];
  let lastIdx = -1;
  let lastMIdx = -1;
  for (let i = 0; i < maxCount; i++) {
    const slot = makeRandomFoodSlot(i, lastIdx, lastMIdx);
    if (slot.isMilestone5) lastMIdx = slot.svgIdx;
    else lastIdx = slot.svgIdx;
    seq.push(slot);
  }
  return seq;
}

function renderGaugeScaleTicks() {
  if (!bgaugeScale) return;
  bgaugeScale.innerHTML = "";
  const maxV = Math.max(1, gaugeSession.max);
  // Pick crisp human-friendly tick spacing strictly within $0..maxV
  let majorStep = 10;
  let minorStep = 2;
  if (maxV <= 10) { majorStep = 2; minorStep = 1; }
  else if (maxV <= 25) { majorStep = 5; minorStep = 1; }
  else if (maxV <= 60) { majorStep = 10; minorStep = 2; }
  else if (maxV <= 120) { majorStep = 20; minorStep = 5; }
  else { majorStep = 25; minorStep = 5; }

  const labeled = new Set([0, maxV]);
  for (let v = majorStep; v < maxV; v += majorStep) {
    if ((maxV - v) / maxV >= 0.09) labeled.add(v);
  }

  for (let v = 0; v <= maxV; v += minorStep) {
    const isMajor = labeled.has(v);
    const pct = (v / maxV) * 100;
    const t = document.createElement("div");
    t.className = "bgauge-tick " + (isMajor ? "is-major" : "is-minor");
    t.style.bottom = pct + "%";
    if (isMajor) {
      t.innerHTML = '<span class="bgauge-tick-label">$' + v + '</span><span class="bgauge-tick-line"></span>';
    } else {
      t.innerHTML = '<span class="bgauge-tick-line"></span>';
    }
    bgaugeScale.appendChild(t);
  }
  if (maxV % minorStep !== 0) {
    const tTop = document.createElement("div");
    tTop.className = "bgauge-tick is-major";
    tTop.style.bottom = "100%";
    tTop.innerHTML = '<span class="bgauge-tick-label">$' + maxV + '</span><span class="bgauge-tick-line"></span>';
    bgaugeScale.appendChild(tTop);
  }

  // Gas in-tube graduations: clear $5 ticks + crisp red $10 lines directly inside LaVerne's glass tube
  if (bgaugeGasTicks) {
    bgaugeGasTicks.innerHTML = "";
    for (let v = 5; v <= maxV; v += 5) {
      const isTen = (v % 10 === 0);
      const pct = (v / maxV) * 100;
      const row = document.createElement("div");
      row.className = "bgauge-gas-tick " + (isTen ? "is-10" : "is-5");
      row.style.bottom = pct + "%";
      row.innerHTML = '<span class="bgauge-gas-tick-bar"></span>' +
        (isTen ? '<span class="bgauge-gas-tick-lbl">$' + v + '</span>' : '');
      bgaugeGasTicks.appendChild(row);
    }
  }
}

function syncFoodStackToValue(val) {
  if (!bgaugeFoodStack) return;
  const targetCount = Math.max(0, Math.round(val));
  const curCount = bgaugeFoodStack.childElementCount;
  const maxV = Math.max(1, gaugeSession.max);
  if (targetCount > curCount) {
    while (gaugeSession.foodSeq.length < targetCount) {
      const nextIdx = gaugeSession.foodSeq.length;
      const prevSlot = nextIdx ? gaugeSession.foodSeq[nextIdx - 1] : null;
      gaugeSession.foodSeq.push(makeRandomFoodSlot(nextIdx, prevSlot && !prevSlot.isMilestone5 ? prevSlot.svgIdx : -1, prevSlot && prevSlot.isMilestone5 ? prevSlot.svgIdx : -1));
    }
    for (let i = curCount; i < targetCount; i++) {
      const slot = gaugeSession.foodSeq[i];
      const layer = document.createElement("div");
      layer.className = "bgauge-sandwich-layer" + (slot.isMilestone5 ? " is-milestone-5" : "");
      const bottomFrac = maxV <= 1 ? 0 : (i / maxV);
      layer.style.bottom = "calc(" + (bottomFrac * 100).toFixed(3) + "% - " + (bottomFrac * 22).toFixed(1) + "px)";
      layer.style.zIndex = String(i + 1);
      layer.style.setProperty("--sw-x", slot.jitterX + "px");
      layer.style.setProperty("--sw-rot", slot.rotDeg + "deg");
      layer.innerHTML = slot.isMilestone5
        ? PAINTERLY_FOOD_MILESTONE_SVGS[slot.svgIdx % PAINTERLY_FOOD_MILESTONE_SVGS.length]
        : PAINTERLY_SANDWICH_SVGS[slot.svgIdx % PAINTERLY_SANDWICH_SVGS.length];
      bgaugeFoodStack.appendChild(layer);
    }
  } else if (targetCount < curCount) {
    for (let i = curCount; i > targetCount; i--) {
      if (bgaugeFoodStack.lastElementChild) bgaugeFoodStack.lastElementChild.remove();
    }
  }
}

function updateGaugeVisuals() {
  const budget = Math.max(0, Number(gaugeSession.budget) || 0);
  const spent = Math.max(0, Math.round((Number(gaugeSession.spent) || 0) * 100) / 100);
  gaugeSession.spent = spent;
  const exactRem = Math.round((budget - spent) * 100) / 100;
  const visualRem = Math.max(gaugeSession.min, Math.min(gaugeSession.max, Math.round(exactRem)));
  gaugeSession.value = visualRem;
  const span = Math.max(1, gaugeSession.max - gaugeSession.min);
  const pct = ((visualRem - gaugeSession.min) / span) * 100;
  const isOver = exactRem < 0;
  const isDepleted = budget > 0 && exactRem <= 0;

  if (bgaugeVal) {
    bgaugeVal.textContent = isOver
      ? (formatAllocDollar(Math.abs(exactRem)) + " over")
      : (formatAllocDollar(exactRem) + " left");
    bgaugeVal.classList.toggle("is-over", isOver);
    bgaugeVal.classList.toggle("is-depleted", !isOver && isDepleted);
  }
  if (bgaugeSub) {
    bgaugeSub.textContent = formatAllocDollar(spent) + " spent · of " + formatAllocDollar(budget) + " budget";
  }
  if (bgaugeSpentInput && document.activeElement !== bgaugeSpentInput) {
    bgaugeSpentInput.value = String(spent);
  }
  if (bgaugeApplyBtn) {
    bgaugeApplyBtn.textContent = "Save " + formatAllocDollar(spent) + " spent";
  }
  if (bgaugeStage) bgaugeStage.setAttribute("aria-valuenow", String(visualRem));
  if (bgaugeNeedleKnob) bgaugeNeedleKnob.style.bottom = pct + "%";

  if (gaugeSession.type === "gas" && bgaugeGasFill) {
    bgaugeGasFill.style.height = pct + "%";
  } else if (gaugeSession.type === "food") {
    if (bgaugeFoodGlow) bgaugeFoodGlow.style.height = pct + "%";
    syncFoodStackToValue(visualRem);
  } else if (gaugeSession.type === "giving" && bgaugeGivingBeamWrap) {
    bgaugeGivingBeamWrap.style.height = pct <= 0 ? "0%" : ("calc(" + pct + "% - 14px)");
    bgaugeGivingBeamWrap.style.opacity = pct <= 0 ? "0" : "1";
  }
}

function setGaugeValueFromClientY(clientY) {
  if (!bgaugeStage) return;
  const rect = bgaugeStage.getBoundingClientRect();
  const rel = 1 - ((clientY - rect.top) / Math.max(1, rect.height));
  const clamped = Math.max(0, Math.min(1, rel));
  const nextRem = Math.round(gaugeSession.min + clamped * (gaugeSession.max - gaugeSession.min));
  const nextSpent = Math.max(0, Math.round((gaugeSession.budget - nextRem) * 100) / 100);
  if (nextSpent !== gaugeSession.spent) {
    gaugeSession.spent = nextSpent;
    updateGaugeVisuals();
  }
}

function openBudgetGaugeModal(ex, type) {
  if (!bgaugeModal || !ex) return;
  seedGaugeMotesOnce();
  const budgetAmt = getAllocationBudget(ex);
  const spentAmt = getAllocationSpent(ex);
  const rowMax = Math.max(1, Math.round(budgetAmt || 1));

  gaugeSession.expenseId = ex.id;
  gaugeSession.type = type;
  gaugeSession.min = 0;
  gaugeSession.max = rowMax;
  gaugeSession.budget = budgetAmt;
  gaugeSession.spent = spentAmt;
  gaugeSession.initialSpent = spentAmt;
  gaugeSession.value = Math.max(0, Math.min(rowMax, Math.round(budgetAmt - spentAmt)));
  gaugeSession.foodSeq = buildGaugeFoodSequence(Math.max(40, rowMax + 4));

  bgaugeModal.dataset.gauge = type;
  if (bgaugeStage) bgaugeStage.setAttribute("aria-valuemax", String(rowMax));
  if (bgaugeSpentInput) bgaugeSpentInput.value = String(spentAmt);

  const pc = budgetState.paychecks.find((p) => p.id === ex.paycheckId);
  const pcLabel = pc ? pc.name : "Budget";
  if (bgaugeTitle) bgaugeTitle.textContent = ex.name + " • " + pcLabel;

  if (bgaugeFoodStack) {
    bgaugeFoodStack.innerHTML = "";
    bgaugeFoodStack.dataset.itemCount = "0";
  }
  renderGaugeScaleTicks();
  updateGaugeVisuals();

  bgaugeModal.classList.add("is-open");
  bgaugeModal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}

function closeBudgetGaugeModal() {
  if (!bgaugeModal) return;
  bgaugeModal.classList.remove("is-open");
  bgaugeModal.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
  gaugeSession.dragging = false;
}

if (bgaugeStage) {
  bgaugeStage.addEventListener("pointerdown", (ev) => {
    gaugeSession.dragging = true;
    try { bgaugeStage.setPointerCapture(ev.pointerId); } catch (_) {}
    setGaugeValueFromClientY(ev.clientY);
  });
  bgaugeStage.addEventListener("pointermove", (ev) => {
    if (!gaugeSession.dragging) return;
    setGaugeValueFromClientY(ev.clientY);
  });
  const stopDrag = (ev) => {
    if (!gaugeSession.dragging) return;
    gaugeSession.dragging = false;
    try { bgaugeStage.releasePointerCapture(ev.pointerId); } catch (_) {}
  };
  bgaugeStage.addEventListener("pointerup", stopDrag);
  bgaugeStage.addEventListener("pointercancel", stopDrag);
  bgaugeStage.addEventListener("keydown", (ev) => {
    if (ev.key === "ArrowUp" || ev.key === "ArrowRight") {
      ev.preventDefault();
      // More remaining = less spent
      gaugeSession.spent = Math.max(0, Math.round((gaugeSession.spent - (ev.shiftKey ? 5 : 1)) * 100) / 100);
      updateGaugeVisuals();
    } else if (ev.key === "ArrowDown" || ev.key === "ArrowLeft") {
      ev.preventDefault();
      // Less remaining = more spent
      gaugeSession.spent = Math.max(0, Math.round((gaugeSession.spent + (ev.shiftKey ? 5 : 1)) * 100) / 100);
      updateGaugeVisuals();
    } else if (ev.key === "Escape") {
      closeBudgetGaugeModal();
    } else if (ev.key === "Enter") {
      if (bgaugeApplyBtn) bgaugeApplyBtn.click();
    }
  });
}

if (bgaugeSpentInput) {
  bgaugeSpentInput.addEventListener("input", () => {
    const v = parseFloat(bgaugeSpentInput.value);
    gaugeSession.spent = Number.isFinite(v) && v >= 0 ? Math.round(v * 100) / 100 : 0;
    updateGaugeVisuals();
  });
  bgaugeSpentInput.addEventListener("keydown", (ev) => {
    if (ev.key === "Enter") {
      ev.preventDefault();
      if (bgaugeApplyBtn) bgaugeApplyBtn.click();
    } else if (ev.key === "Escape") {
      closeBudgetGaugeModal();
    }
  });
}

document.querySelectorAll(".bgauge-nudge-btn[data-nudge]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const d = parseInt(btn.dataset.nudge, 10) || 0;
    // +$1 nudges remaining up (spent down by $1); -$1 nudges remaining down (spent up by $1)
    gaugeSession.spent = Math.max(0, Math.round((gaugeSession.spent - d) * 100) / 100);
    updateGaugeVisuals();
  });
});

if (bgaugeCancelBtn) {
  bgaugeCancelBtn.addEventListener("click", closeBudgetGaugeModal);
}

if (bgaugeApplyBtn) {
  bgaugeApplyBtn.addEventListener("click", () => {
    const target = budgetState.expenses.find((x) => x.id === gaugeSession.expenseId);
    if (target) {
      // STRICT v4.6.26: Only update target.spent — NEVER mutate target.amount!
      setAllocationSpent(target, gaugeSession.spent);
      saveBudgetState();
      renderBudgetScreen();
      if (typeof renderShopTripOverlay === "function" && activeShopTripStore) renderShopTripOverlay();
      if (typeof refreshHubStats === "function") refreshHubStats();
      if (typeof showToast === "function") {
        showToast(target.name + ": " + formatAllocationTrackerText(target));
      }
    }
    closeBudgetGaugeModal();
  });
}


/* =======================================================================
   PROCUREMENT MODULE — SINGLE SOURCE OF TRUTH (Budget <-> To-Do <-> Paychecks)
   localStorage: day_rhythm_procurement_v1
   ======================================================================= */
const PROCUREMENT_STORAGE_KEY = "day_rhythm_procurement_v1";
const PROC_TIERS = [
  { key: "right_now", label: "Right Now", sub: "Immediate errands & groceries • Syncs to To-Do" },
  { key: "soon",      label: "Soon",      sub: "Next check or two • Syncs to To-Do" },
  { key: "pending",   label: "Pending",   sub: "Bigger planned buys • Budget only" },
  { key: "assigned",  label: "Assigned to Paycheck", sub: "Active on a paycheck tab" }
];

const PROC_CATEGORY_GROUPS = [
  { key: "annie",          label: "Annie",                    color: "#6ee7b7", border: "rgba(110, 231, 183, 0.48)" },
  { key: "work",           label: "Work",                     color: "#fbbf24", border: "rgba(251, 191, 36, 0.48)" },
  { key: "car",            label: "Car & Maintenance",        color: "#fdba74", border: "rgba(253, 186, 116, 0.48)" },
  { key: "pets_health",    label: "Pets & Health",            color: "#6ee7b7", border: "rgba(110, 231, 183, 0.48)" },
  { key: "personal",       label: "Personal / Discretionary", color: "#fda4af", border: "rgba(253, 164, 175, 0.46)" },
  { key: "non_negotiable", label: "Non-Negotiable",           color: "#f8de8c", border: "rgba(248, 222, 140, 0.52)" },
  { key: "bills",          label: "Bills & Subscriptions",    color: "#7dd3fc", border: "rgba(125, 211, 252, 0.46)" },
  { key: "savings",        label: "Savings & Goals",          color: "#c4b5fd", border: "rgba(196, 181, 253, 0.48)" }
];

function resolveProcCategoryKey(item) {
  if (!item) return "personal";
  const raw = String(item.category || "").trim();
  if (raw === "annie" || item.id === "proc_annie_rug") return "annie";
  const hay = String(item.title || "") + " " + String(item.notes || "");
  if (/\bannie\b/i.test(hay)) return "annie";
  if (raw && PROC_CATEGORY_GROUPS.some((c) => c.key === raw)) return raw;
  return raw || "personal";
}

function getProcCategoryMeta(key) {
  const found = PROC_CATEGORY_GROUPS.find((c) => c.key === key);
  if (found) return found;
  if (typeof getBudgetCatMeta === "function") return getBudgetCatMeta(key);
  return { key: key || "personal", label: key || "Personal / Discretionary", color: "#fda4af", border: "rgba(253, 164, 175, 0.46)" };
}

function groupAndSortProcurementItems(tierItems) {
  const orderMap = new Map(PROC_CATEGORY_GROUPS.map((c, idx) => [c.key, idx]));
  const buckets = new Map();
  (tierItems || []).forEach((item) => {
    const ck = resolveProcCategoryKey(item);
    if (!buckets.has(ck)) buckets.set(ck, []);
    buckets.get(ck).push(item);
  });
  const sortedKeys = Array.from(buckets.keys()).sort((a, b) => {
    const ia = orderMap.has(a) ? orderMap.get(a) : 999;
    const ib = orderMap.has(b) ? orderMap.get(b) : 999;
    if (ia !== ib) return ia - ib;
    return String(getProcCategoryMeta(a).label).localeCompare(String(getProcCategoryMeta(b).label), undefined, { sensitivity: "base" });
  });
  return sortedKeys.map((ck) => {
    const items = buckets.get(ck).slice().sort((a, b) => {
      const sa = a.status === "open" ? 0 : 1;
      const sb = b.status === "open" ? 0 : 1;
      if (sa !== sb) return sa - sb;
      return String(a.title || "").localeCompare(String(b.title || ""), undefined, { sensitivity: "base" });
    });
    return { key: ck, meta: getProcCategoryMeta(ck), items };
  });
}

function defaultProcurementState() {
  return {
    seededVacShampooV1: true,
    purgedVacShampTodoV1: true,
    seededWorkToolsV1: true,
    seededSafetySuspendersV1: true,
    seededCloudious9V1: true,
    seededAnnieRugV1: true,
    items: [
      { id: "proc_annie_rug", emoji: "🐾", title: "Rug (Annie)", amount: 30, category: "annie", tier: "soon", assignedPaycheckId: null, status: "open", notes: "Annie • $15 each × 2 ($30 total)", showInTodo: false },
      { id: "proc_cloud9", emoji: "💨", title: "Cloudious9", amount: 250, category: "personal", tier: "soon", assignedPaycheckId: null, status: "open", notes: "Moved from Pending / Backlog", showInTodo: false },
      { id: "proc_w1", emoji: "📋", title: "Clipboard",                           amount: 0,   category: "work",     tier: "soon",    assignedPaycheckId: null, status: "open", notes: "Needs very soon", showInTodo: false },
      { id: "proc_w2", emoji: "🔪", title: "Razor knife",                         amount: 0,   category: "work",     tier: "soon",    assignedPaycheckId: null, status: "open", notes: "Needs very soon", showInTodo: false },
      { id: "proc_w3", emoji: "🦺", title: "Safety suspenders",                   amount: 0,   category: "work",     tier: "soon",    assignedPaycheckId: null, status: "open", notes: "Needs very soon", showInTodo: false },
      { id: "proc_s1", emoji: "🧹", title: "Vacuum Cleaner",                      amount: 75,  category: "personal", tier: "soon",    assignedPaycheckId: null, status: "open", notes: "Est. $50–$100", showInTodo: false },
      { id: "proc_s2", emoji: "🧼", title: "Carpet Shampooer",                    amount: 75,  category: "personal", tier: "soon",    assignedPaycheckId: null, status: "open", notes: "Est. $50–$100", showInTodo: false },
      { id: "proc_p1", emoji: "🚪", title: "Door Actuator / Blend Door Actuator", amount: 50,  category: "car",      tier: "pending", assignedPaycheckId: null, status: "open", notes: "LaVerne HVAC / door", showInTodo: false },
      { id: "proc_p3", emoji: "🔧", title: "Struts / Mounts",                     amount: 400, category: "car",      tier: "pending", assignedPaycheckId: null, status: "open", notes: "Suspension overhaul", showInTodo: false },
      { id: "proc_p4", emoji: "🌀", title: "Springs",                             amount: 100, category: "car",      tier: "pending", assignedPaycheckId: null, status: "open", notes: "Suspension overhaul", showInTodo: false }
    ]
  };
}

function loadProcurementState() {
  try {
    const raw = window.localStorage.getItem(PROCUREMENT_STORAGE_KEY);
    if (!raw) return defaultProcurementState();
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.items)) return defaultProcurementState();
    let mutated = false;
    if (!parsed.seededVacShampooV1) {
      const hasTitle = (t) => parsed.items.some((it) => String(it.title || "").trim().toLowerCase() === t.toLowerCase());
      if (!parsed.items.some((it) => it.id === "proc_s1") && !hasTitle("Vacuum Cleaner")) {
        parsed.items.unshift({ id: "proc_s1", emoji: "🧹", title: "Vacuum Cleaner", amount: 75, category: "personal", tier: "soon", assignedPaycheckId: null, status: "open", notes: "Est. $50–$100", showInTodo: false });
      }
      if (!parsed.items.some((it) => it.id === "proc_s2") && !hasTitle("Carpet Shampooer")) {
        parsed.items.unshift({ id: "proc_s2", emoji: "🧼", title: "Carpet Shampooer", amount: 75, category: "personal", tier: "soon", assignedPaycheckId: null, status: "open", notes: "Est. $50–$100", showInTodo: false });
      }
      parsed.seededVacShampooV1 = true;
      mutated = true;
    }
    if (!parsed.purgedVacShampTodoV1) {
      parsed.items.forEach((it) => {
        const isVacShamp = it.id === "proc_s1" || it.id === "proc_s2" || /\b(vacuum\s*cleaner|carpet\s*shampooer)\b/i.test(String(it.title || ""));
        if (isVacShamp || typeof it.showInTodo !== "boolean") {
          it.showInTodo = false;
        }
      });
      parsed.purgedVacShampTodoV1 = true;
      mutated = true;
    }
    if (!parsed.seededWorkToolsV1) {
      const hasT = (t) => parsed.items.some((it) => String(it.title || "").trim().toLowerCase() === t.toLowerCase());
      if (!parsed.items.some((it) => it.id === "proc_w2") && !hasT("Razor knife")) {
        parsed.items.unshift({ id: "proc_w2", emoji: autoContextEmoji("Razor knife", "🔪"), title: "Razor knife", amount: 0, category: "work", tier: "soon", assignedPaycheckId: null, status: "open", notes: "Needs very soon", showInTodo: false });
      }
      if (!parsed.items.some((it) => it.id === "proc_w1") && !hasT("Clipboard")) {
        parsed.items.unshift({ id: "proc_w1", emoji: autoContextEmoji("Clipboard", "📋"), title: "Clipboard", amount: 0, category: "work", tier: "soon", assignedPaycheckId: null, status: "open", notes: "Needs very soon", showInTodo: false });
      }
      parsed.seededWorkToolsV1 = true;
      mutated = true;
    }
    if (!parsed.seededSafetySuspendersV1) {
      const hasSusp = parsed.items.some((it) => it.id === "proc_w3" || String(it.title || "").trim().toLowerCase() === "safety suspenders");
      if (!hasSusp) {
        parsed.items.unshift({ id: "proc_w3", emoji: autoContextEmoji("Safety suspenders", "🦺"), title: "Safety suspenders", amount: 0, category: "work", tier: "soon", assignedPaycheckId: null, status: "open", notes: "Needs very soon", showInTodo: false });
      }
      parsed.seededSafetySuspendersV1 = true;
      mutated = true;
    }
    if (!parsed.seededCloudious9V1) {
      const hasC9 = parsed.items.some((it) => it.id === "proc_cloud9" || String(it.title || "").trim().toLowerCase() === "cloudious9");
      if (!hasC9) {
        parsed.items.unshift({ id: "proc_cloud9", emoji: "💨", title: "Cloudious9", amount: 250, category: "personal", tier: "soon", assignedPaycheckId: null, status: "open", notes: "Moved from Pending / Backlog", showInTodo: false });
      }
      parsed.seededCloudious9V1 = true;
      mutated = true;
    }
    if (!parsed.seededAnnieRugV1) {
      const hasRug = parsed.items.some((it) => it && (it.id === "proc_annie_rug" || /^rug/i.test(String(it.title || "").trim())));
      if (!hasRug) {
        parsed.items.unshift({ id: "proc_annie_rug", emoji: "🐾", title: "Rug (Annie)", amount: 30, category: "annie", tier: "soon", assignedPaycheckId: null, status: "open", notes: "Annie • $15 each × 2 ($30 total)", showInTodo: false });
      }
      parsed.seededAnnieRugV1 = true;
      mutated = true;
    }
    if (mutated) {
      try { window.localStorage.setItem(PROCUREMENT_STORAGE_KEY, JSON.stringify(parsed)); } catch (e) {}
    }
    return parsed;
  } catch (err) {
    return defaultProcurementState();
  }
}

const procurementState = loadProcurementState();
let editingProcId = null;

function isOriginatingBill(item) {
  if (!item) return false;
  if (item.isSplitPay || item.splitLoanId || item.splitInstId) return true;
  if (item.isOneOff || item.isStoreRunProjection || item.isShoppingTripItem || item.tripStore || item.store) return false;
  if (item.isSub || item.isRecurring || item.isFixed || item.isBill || item.isBiweekly || item.isMonthly || item.isRolledBill) return true;
  const freq = String(item.freq || item.cadence || "").trim().toLowerCase();
  if (/^(monthly|biweekly|weekly|recurring|fixed|split|pay_in_4)$/.test(freq)) return true;
  const name = String(item.name || item.title || "").trim();
  const note = String(item.note || item.notes || "").trim();
  const combined = name + " " + note;
  const hasDueDate = Boolean(
    item.dueDate ||
    item.dueDay ||
    /^(?:\d{1,2}(?:st|nd|rd|th)|(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+\d{1,2})/i.test(String(item.due || "").trim())
  );
  if (hasDueDate) return true;
  if (/\b(rent|progressive|insurance|public storage|storage|vca|sezzle|sezzlecash|afterpay|split-to-pay|split pay|pay in 4|faithgpt|spotify|gemini pro|google ai pro|straight talk|phone plan|amazon prime|prime membership|subscription|monthly bill|monthly plan|biweekly|hidden costs|meds|vet|adrenal panel|doctor|court|ticket|fine|tax|savings|giving|service|food|gas|bud|utilities|electric|water|internet)\b/i.test(combined)) {
    return true;
  }
  const cat = item.cat || item.category || (typeof inferBudgetCategory === "function" ? inferBudgetCategory(item) : "");
  if (cat === "non_negotiable" || cat === "bills" || cat === "pets_health" || cat === "savings" || cat === "split_pay") {
    return true;
  }
  // Any non-physical paycheck expense (without a procurementId) that originated in Budget is a bill
  if (item.paycheckId && !item.procurementId && !isPhysicalExpenseItem(item)) return true;
  return false;
}
window.isOriginatingBill = isOriginatingBill;

function isPhysicalExpenseItem(ex) {
  if (!ex) return false;
  if (ex.procurementId || ex.id === "p_2") return true;
  const name = String(ex.name || "").trim();
  const note = String(ex.note || "").trim();
  const combined = name + " " + note;
  // Explicit recurring bills / obligations stay bills
  const hasDueDate = Boolean(ex.dueDate || ex.dueDay || /^(?:\d{1,2}(?:st|nd|rd|th)|(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+\d{1,2})/i.test(String(ex.due || "").trim()));
  if (hasDueDate || /\b(rent|progressive|insurance|public storage|storage|vca|sezzle anywhere|faithgpt|spotify|gemini pro|google ai pro|straight talk|phone plan|amazon prime|prime membership|subscription|monthly bill|monthly plan|meds|vet|adrenal panel|doctor|court|ticket|fine|tax|savings|giving|service|food|gas|bud|utilities|electric|water|internet)\b/i.test(combined)) {
    return false;
  }
  if (/\b(cloudious9|vacuum|shampooer|clipboard|razor knife|suspenders|vinyl|camera|parts|pixel|case|center caps|tint kit|interior|emblems|flowmasters|lamps|fluid|actuator|struts|mounts|springs|trunk rack|rack|cologne|beanie|presents|gift|second car|chair|desk|monitor|headphones|shoes|jacket|tool|kit|walmart|amazon)\b/i.test(combined)) {
    return true;
  }
  const cat = ex.cat || (typeof inferBudgetCategory === "function" ? inferBudgetCategory(ex) : "");
  return cat === "car" || cat === "work";
}

function inferProcCatFromExpense(ex) {
  const c = ex.cat || (typeof inferBudgetCategory === "function" ? inferBudgetCategory(ex) : "");
  if (c === "car" || /\b(cadillac|laverne|bumper|vinyl|camera|parts|caps|tint|emblems|flowmasters|lamps|fluid|actuator|struts|springs|rack|car)\b/i.test(String(ex.name || "") + " " + String(ex.note || ""))) return "car";
  if (c === "work" || /\b(clipboard|razor|suspenders|work|dock|safety)\b/i.test(String(ex.name || "") + " " + String(ex.note || ""))) return "work";
  return "personal";
}

function routeExpenseToProcurement(ex, noteFallback) {
  const cleanTitle = String(ex.name || "").trim();
  if (!cleanTitle) return;
  let existing = ex.procurementId
    ? procurementState.items.find((p) => p.id === ex.procurementId)
    : procurementState.items.find((p) => String(p.title || "").trim().toLowerCase() === cleanTitle.toLowerCase());
  if (existing) {
    existing.tier = "soon";
    existing.assignedPaycheckId = null;
    existing.status = "open";
    existing.showInTodo = false;
    if (!existing.amount && Number(ex.amount) > 0) existing.amount = Number(ex.amount);
  } else {
    procurementState.items.unshift({
      id: "proc_def_" + Date.now() + "_" + Math.floor(Math.random() * 1000),
      emoji: ex.emoji || "📦",
      title: cleanTitle,
      amount: Number(ex.amount) || 0,
      category: inferProcCatFromExpense(ex),
      tier: "soon",
      assignedPaycheckId: null,
      status: "open",
      notes: ex.note || noteFallback || "Deferred from paycheck",
      showInTodo: false
    });
  }
  saveProcurementState();
}

function routeExpenseToTodoPending(ex, fromPaycheckName) {
  // v4.6.6 hard guard: originating bills (monthly, biweekly, recurring, fixed, Split-to-Pay) cannot move to To-Do
  if (isOriginatingBill(ex)) {
    if (typeof showActionToast === "function") {
      showActionToast('Bills stay in Budget — move "' + String((ex && (ex.name || ex.title)) || "Bill") + '" between paychecks instead.', null, null);
    }
    return false;
  }
  const cleanTitle = String(ex.name || "").trim();
  if (!cleanTitle) return false;
  const already = todoState.items.some((it) => !it.checked && it.cat === "pending" && it.isRolledBill && String(it.text || "").trim().toLowerCase() === cleanTitle.toLowerCase());
  if (!already) {
    todoState.items.unshift({
      id: "td_bill_" + Date.now() + "_" + Math.floor(Math.random() * 1000),
      emoji: ex.emoji || "💵",
      text: cleanTitle,
      cat: "pending",
      checked: false,
      skipped: false,
      rolledFrom: fromPaycheckName || "Paycheck",
      isRolledBill: true,
      billAmount: Number(ex.amount) || 0,
      fromPaycheck: fromPaycheckName || "Paycheck",
      billDue: ex.due || "",
      billDueDay: Number(ex.dueDay) || 0,
      billNote: ex.note || "",
      billCat: ex.cat || (typeof inferBudgetCategory === "function" ? inferBudgetCategory(ex) : "bills")
    });
    saveTodoState();
  }
}

function getRolledOverPendingBills() {
  return (todoState.items || []).filter((it) => it && it.cat === "pending" && !it.checked && !it.skipped && (it.isRolledBill || (Number(it.billAmount) || 0) > 0));
}

function syncBudgetRolledOverBadge() {
  const badge = document.getElementById("budgetRolledOverBadge");
  const cntEl = document.getElementById("budgetRolledOverCount");
  const amtEl = document.getElementById("budgetRolledOverAmt");
  if (!badge || !cntEl || !amtEl) return;
  const rolled = getRolledOverPendingBills();
  const total = rolled.reduce((s, it) => s + (Number(it.billAmount) || 0), 0);
  badge.classList.toggle("is-clear", rolled.length === 0);
  cntEl.textContent = rolled.length + " unpaid" + (rolled.length === 1 ? " bill" : " bills");
  amtEl.textContent = fmtMoney(total);
  if (typeof syncQuickJumpBadges === "function") syncQuickJumpBadges();
}

function deferPaycheckExpense(expenseId) {
  const idx = budgetState.expenses.findIndex((e) => e.id === expenseId);
  if (idx === -1) return false;
  const candidate = budgetState.expenses[idx];
  // v4.6.6 hard guard: originating bills cannot be deferred/moved to To-Do — only moved between paychecks
  if (isOriginatingBill(candidate)) {
    if (typeof showActionToast === "function") {
      showActionToast('"' + String(candidate.name || "Bill") + '" is a bill — move it between paychecks instead of To-Do.', null, null);
    }
    return false;
  }
  const [ex] = budgetState.expenses.splice(idx, 1);
  const fromPc = budgetState.paychecks.find((p) => p.id === ex.paycheckId);
  const fromName = fromPc ? fromPc.name : "Paycheck";
  saveBudgetState();

  if (isPhysicalExpenseItem(ex)) {
    routeExpenseToProcurement(ex, "Deferred from " + fromName);
    renderBudgetScreen();
    if (typeof renderProcurementView === "function") renderProcurementView();
    showActionToast('Moved "' + ex.name + '" → Store Trips', "View Store Trips →", () => {
      if (typeof setBudgetSubView === "function") setBudgetSubView("procurement");
    });
  } else {
    routeExpenseToTodoPending(ex, fromName);
    renderBudgetScreen();
    renderTodoList();
    showActionToast('Rolled "' + ex.name + '" (' + fmtMoney(ex.amount) + ') → To-Do PENDING', "View Pending →", () => {
      activeTodoTrayTab = "pending";
      todoState.activeTrayTab = "pending";
      saveTodoState();
      showScreen("todo", true);
      renderTodoList();
    });
  }
}

function reassignRolledBillToNextPaycheck(todoId) {
  const idx = todoState.items.findIndex((i) => i.id === todoId);
  if (idx === -1) return;
  const item = todoState.items[idx];
  const checks = budgetState.paychecks || [];
  if (!checks.length) return;
  let targetPc = null;
  if (item.fromPaycheck) {
    const fromIdx = checks.findIndex((p) => String(p.name || "").toLowerCase() === String(item.fromPaycheck || "").toLowerCase());
    if (fromIdx >= 0 && fromIdx + 1 < checks.length) {
      targetPc = checks[fromIdx + 1];
    }
  }
  if (!targetPc) {
    const nowMs = Date.now();
    targetPc = checks.find((p) => {
      const dt = typeof parsePaycheckDateObj === "function" ? parsePaycheckDateObj(p) : null;
      return dt && dt.getTime() >= nowMs - 86400000;
    }) || checks[0];
  }
  budgetState.expenses.push({
    id: "rb_" + Date.now() + "_" + Math.floor(Math.random() * 1000),
    emoji: item.emoji || "💵",
    name: item.text,
    amount: Number(item.billAmount) || 0,
    due: item.billDue || "",
    dueDay: Number(item.billDueDay) || 0,
    note: item.billNote || (item.fromPaycheck ? ("Rolled from " + item.fromPaycheck) : "Reassigned from Pending"),
    cat: item.billCat || "bills",
    paycheckId: targetPc.id,
    paid: false
  });
  todoState.items.splice(idx, 1);
  saveBudgetState();
  saveTodoState();
  renderTodoList();
  renderBudgetScreen();
  showActionToast('Assigned "' + item.text + '" (' + fmtMoney(item.billAmount) + ') → ' + targetPc.name, "View Paycheck →", () => {
    budgetState.activePaycheckId = targetPc.id;
    saveBudgetState();
    showScreen("budget", true);
    if (typeof setBudgetSubView === "function") setBudgetSubView("paychecks");
    renderBudgetScreen();
  });
}

// One-time zero-data-loss migration for legacy pc_pending ("Pending / Backlog")
(function runPendingBacklogMigration() {
  const hasPendingTab = budgetState.paychecks.some((p) => p.id === "pc_pending");
  const pendingExpenses = budgetState.expenses.filter((e) => e.paycheckId === "pc_pending");
  if (!hasPendingTab && !pendingExpenses.length && budgetState.migratedPendingBacklogV1) return;

  pendingExpenses.forEach((ex) => {
    if (ex.paid) return;
    if (isPhysicalExpenseItem(ex)) {
      routeExpenseToProcurement(ex, "Moved from Pending / Backlog");
    } else {
      routeExpenseToTodoPending(ex, "Pending / Backlog");
    }
  });

  budgetState.paychecks = budgetState.paychecks.filter((p) => p.id !== "pc_pending");
  budgetState.expenses = budgetState.expenses.filter((e) => e.paycheckId !== "pc_pending");
  if (budgetState.activePaycheckId === "pc_pending" || !budgetState.paychecks.some((p) => p.id === budgetState.activePaycheckId) && budgetState.activePaycheckId !== MONTHLY_TAB_ID) {
    const fallback = budgetState.paychecks.find((p) => p.id === "pc_dec18") || budgetState.paychecks[0];
    if (fallback) budgetState.activePaycheckId = fallback.id;
  }
  budgetState.migratedPendingBacklogV1 = true;
  saveBudgetState();
})();

function saveProcurementState() {
  try { window.localStorage.setItem(PROCUREMENT_STORAGE_KEY, JSON.stringify(procurementState)); } catch (err) {}
}

function getProcCategoryEmoji(cat) {
  const map = { non_negotiable: "⭐", bills: "📄", pets_health: "🐾", savings: "🤑", car: "🚗", work: "🏭", personal: "🛒" };
  return map[cat] || "🛒";
}

function syncAllProcurementViews() {
  saveProcurementState();
  renderProcurementView();
  renderTodoList();
  if (typeof renderGarageCodec === "function" && activeScreen === "garage") {
    renderGarageCodec(false);
  }
  renderBudgetScreen();
  if (typeof renderHobbiesScreen === "function") renderHobbiesScreen();
  if (typeof refreshHubStats === "function") refreshHubStats();
}

function syncLinkedPaycheckExpense(item) {
  const existingIdx = budgetState.expenses.findIndex((e) => e.procurementId === item.id);
  if (item.tier === "assigned" && item.assignedPaycheckId) {
    const expObj = {
      id: existingIdx >= 0 ? budgetState.expenses[existingIdx].id : ("pe_" + item.id),
      procurementId: item.id,
      questItemId: item.questItemId || "",
      questProjId: item.questProjId || "",
      questProjTitle: item.questProjTitle || "",
      questCat: item.questCat || "",
      isShoppingTripItem: Boolean(item.store),
      tripStore: item.store ? String(item.store) : "",
      emoji: item.emoji || getProcCategoryEmoji(item.category),
      name: item.title,
      amount: Number(item.amount) || 0,
      due: "",
      note: item.notes || (item.store ? ("🛒 " + item.store) : "From Procurement"),
      cat: item.category || "personal",
      paycheckId: item.assignedPaycheckId,
      paid: item.status === "done"
    };
    if (existingIdx >= 0) budgetState.expenses[existingIdx] = Object.assign(budgetState.expenses[existingIdx], expObj);
    else budgetState.expenses.push(expObj);
    saveBudgetState();
  } else if (existingIdx >= 0) {
    budgetState.expenses.splice(existingIdx, 1);
    saveBudgetState();
  }
}

function syncProcurementFromPaycheckExpense(ex, action) {
  const item = procurementState.items.find((p) => p.id === ex.procurementId);
  if (!item) return;
  if (action === "paid") {
    item.status = ex.paid ? "done" : "open";
  } else if (action === "assign") {
    if (!ex.paycheckId || ex.paycheckId === "pc_pending") {
      item.tier = "soon";
      item.assignedPaycheckId = null;
      budgetState.expenses = budgetState.expenses.filter((e) => e.id !== ex.id);
    } else {
      item.tier = "assigned";
      item.assignedPaycheckId = ex.paycheckId;
    }
  } else if (action === "delete") {
    item.tier = "pending";
    item.assignedPaycheckId = null;
  }
  saveProcurementState();
  if (typeof mirrorProcurementStatusToHobbies === "function") mirrorProcurementStatusToHobbies(item);
  renderProcurementView();
  renderTodoList();
  if (typeof renderHobbiesScreen === "function" && activeScreen === "hobbies") renderHobbiesScreen();
}

function addProcurementItem({ title, amount = 0, tier = "right_now", category = "personal", notes = "", showInTodo = false, store = "", assignedPaycheckId = null }) {
  const cleanTitle = String(title || "").trim();
  if (!cleanTitle) return null;
  const validTier = (tier === "assigned" && assignedPaycheckId)
    ? "assigned"
    : ((tier === "right_now" || tier === "soon" || tier === "pending") ? tier : "right_now");
  const item = {
    id: "proc_" + Date.now() + "_" + Math.floor(Math.random() * 1000),
    emoji: autoContextEmoji(cleanTitle, getProcCategoryEmoji(category)),
    title: cleanTitle,
    amount: Math.max(0, Number(amount) || 0),
    category: category || "personal",
    tier: validTier,
    assignedPaycheckId: validTier === "assigned" ? assignedPaycheckId : null,
    store: String(store || "").trim(),
    status: "open",
    notes: String(notes || "").trim(),
    showInTodo: Boolean(showInTodo)
  };
  procurementState.items.unshift(item);
  if (item.tier === "assigned" && item.assignedPaycheckId) syncLinkedPaycheckExpense(item);
  syncAllProcurementViews();
  if (typeof showActionToast === "function") {
    const pcObj = item.assignedPaycheckId ? budgetState.paychecks.find((p) => p.id === item.assignedPaycheckId) : null;
    const tLabel = pcObj ? pcObj.name : (item.tier === "right_now" ? "Right Now" : (item.tier === "soon" ? "Soon" : "Pending"));
    showActionToast('Added "' + item.title + '"' + (item.store ? (' @ ' + item.store) : '') + ' (' + tLabel + ')', null, null);
  }
  return item;
}

function moveProcurementTier(item, nextTier) {
  item.tier = nextTier;
  if (nextTier !== "assigned") item.assignedPaycheckId = null;
  syncLinkedPaycheckExpense(item);
  syncAllProcurementViews();
}

function assignProcurementToPaycheck(item, pcId) {
  if (!pcId) {
    item.tier = "pending";
    item.assignedPaycheckId = null;
  } else {
    item.tier = "assigned";
    item.assignedPaycheckId = pcId;
  }
  syncLinkedPaycheckExpense(item);
  syncAllProcurementViews();
  if (pcId && typeof showActionToast === "function") {
    const pc = budgetState.paychecks.find((p) => p.id === pcId);
    showActionToast('Assigned "' + item.title + '" → ' + (pc ? pc.name : "Paycheck"), null, null);
  }
}

function toggleProcurementDone(item, originEl) {
  if (item.status === "skipped") {
    item.status = "open";
  } else {
    const wasDone = item.status === "done";
    item.status = wasDone ? "open" : "done";
    if (!wasDone && originEl && typeof triggerGlobalEmojiCheckAnim === "function") {
      triggerGlobalEmojiCheckAnim(originEl, item.emoji || "🛒");
    }
  }
  syncLinkedPaycheckExpense(item);
  syncAllProcurementViews();
}

function toggleProcurementSkip(item, originEl) {
  item.status = item.status === "skipped" ? "open" : "skipped";
  if (item.status === "skipped" && typeof triggerSkipXBurst === "function") {
    triggerSkipXBurst(originEl);
  }
  syncLinkedPaycheckExpense(item);
  syncAllProcurementViews();
}

function isHobbyProcurementItem(p) {
  if (!p) return false;
  return Boolean(
    p.questItemId ||
    p.questProjId ||
    String(p.id || "").startsWith("proc_hob_") ||
    /from side quests/i.test(String(p.notes || ""))
  );
}

function getTodoSyncedProcurementItems(overrideFilter) {
  let items = procurementState.items.filter((i) => i.showInTodo === true && !isHobbyProcurementItem(i) && !isOriginatingBill(i) && (i.tier === "right_now" || i.tier === "soon"));
  if (overrideFilter === "open") {
    items = items.filter((i) => i.status === "open");
  } else if (overrideFilter && overrideFilter !== "auto") {
    return [];
  }
  return items.slice().sort((a, b) => (a.tier === b.tier ? 0 : (a.tier === "right_now" ? -1 : 1)));
}

function renderProcurementSectionInTodo(listEl, items, opts) {
  if (!(opts && opts.hideHeader)) {
    const gh = document.createElement("li");
    gh.className = "group-header";
    gh.dataset.groupKey = "procurement_sync";
    const doneCount = items.filter((i) => i.status === "done").length;
    const openSum = items.filter((i) => i.status === "open").reduce((s, i) => s + (Number(i.amount) || 0), 0);
    gh.innerHTML = '<span>🛒 Procurement (Right Now &amp; Soon)</span><span class="group-sub">' + doneCount + '/' + items.length + (openSum > 0 ? (' • ' + fmtMoney(openSum)) : '') + '</span>';
    listEl.appendChild(gh);
  }

  items.forEach((item) => {
    const li = document.createElement("li");
    li.className = "check-item" + (item.status === "done" ? " checked" : "") + (item.status === "skipped" ? " skipped" : "");

    if (editingProcId === item.id) {
      const editRow = document.createElement("div");
      editRow.className = "inline-edit-row";
      const tIn = document.createElement("input");
      tIn.type = "text"; tIn.className = "inline-edit-input"; tIn.value = item.title; tIn.maxLength = 140;
      const aIn = document.createElement("input");
      aIn.type = "number"; aIn.className = "inline-edit-input"; aIn.style.maxWidth = "78px"; aIn.value = item.amount || ""; aIn.placeholder = "$";
      const saveB = document.createElement("button");
      saveB.type = "button"; saveB.className = "inline-save-btn"; saveB.textContent = "Save";
      const cancelB = document.createElement("button");
      cancelB.type = "button"; cancelB.className = "inline-cancel-btn"; cancelB.textContent = "Cancel";
      const commit = () => {
        const nv = tIn.value.trim();
        if (nv) item.title = nv;
        item.amount = Math.max(0, parseFloat(aIn.value) || 0);
        editingProcId = null;
        syncLinkedPaycheckExpense(item);
        syncAllProcurementViews();
      };
      saveB.addEventListener("click", commit);
      cancelB.addEventListener("click", () => { editingProcId = null; renderTodoList(); renderProcurementView(); });
      tIn.addEventListener("keydown", (e) => { if (e.key === "Enter") commit(); if (e.key === "Escape") { editingProcId = null; renderTodoList(); } });
      editRow.append(tIn, aIn, saveB, cancelB);
      li.appendChild(editRow);
      listEl.appendChild(li);
      return;
    }

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "check-btn";
    btn.setAttribute("aria-pressed", String(item.status === "done"));
    btn.innerHTML =
      '<span class="check-box" aria-hidden="true">' + (item.status === "skipped" ? "✕" : (item.status === "done" ? "✓" : "")) + '</span>' +
      '<span class="item-emoji" aria-hidden="true">' + (item.emoji || "🛒") + '</span>' +
      '<span class="item-main">' +
        '<span class="item-text">' + item.title + '</span>' +
        '<span class="item-badges">' +
          '<span class="todo-proc-badge">Procurement</span>' +
          '<span class="todo-proc-tier ' + (item.tier === "right_now" ? "is-now" : "is-soon") + '">' + (item.tier === "right_now" ? "🔥 Right Now" : "⏳ Soon") + '</span>' +
          (item.amount > 0 ? ('<span class="todo-proc-amt">' + fmtMoney(item.amount) + '</span>') : '') +
        '</span>' +
      '</span>';
    btn.addEventListener("click", () => {
      if (li.dataset.skipJustTriggered === "1") return;
      toggleProcurementDone(item, li);
    });

    const acts = document.createElement("div");
    acts.className = "item-actions";

    const tierBtn = document.createElement("button");
    tierBtn.type = "button";
    tierBtn.className = "icon-mini-btn";
    tierBtn.title = item.tier === "right_now" ? "Move to Soon" : "Promote to Right Now";
    tierBtn.textContent = item.tier === "right_now" ? "⏳" : "🔥";
    tierBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      moveProcurementTier(item, item.tier === "right_now" ? "soon" : "right_now");
    });

    const openProcBtn = document.createElement("button");
    openProcBtn.type = "button";
    openProcBtn.className = "icon-mini-btn";
    openProcBtn.title = "Open in Store Trips";
    openProcBtn.textContent = "📦";
    openProcBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      if (typeof setActiveScreen === "function") setActiveScreen("budget");
      switchBudgetMode("procurement");
    });

    const editBtn = document.createElement("button");
    editBtn.type = "button";
    editBtn.className = "icon-mini-btn";
    editBtn.textContent = "✎";
    editBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      editingProcId = item.id;
      renderTodoList();
    });

    acts.append(tierBtn, openProcBtn, editBtn);
    li.append(btn, acts);
    if (typeof bindLongPressSkip === "function") {
      bindLongPressSkip(li, () => toggleProcurementSkip(item, li));
    }
    listEl.appendChild(li);
  });
}

const procTotalNowEl = document.getElementById("procTotalNow");
const procCountNowEl = document.getElementById("procCountNow");
const procTotalSoonEl = document.getElementById("procTotalSoon");
const procCountSoonEl = document.getElementById("procCountSoon");
const procTotalPendingEl = document.getElementById("procTotalPending");
const procCountPendingEl = document.getElementById("procCountPending");
const procurementCountBadge = document.getElementById("procurementCountBadge");
const procTiersContainer = document.getElementById("procTiersContainer");
const procAddForm = document.getElementById("procAddForm");
const procAddTitle = document.getElementById("procAddTitle");
const procAddAmount = document.getElementById("procAddAmount");
const procAddTier = document.getElementById("procAddTier");
const procAddCategory = document.getElementById("procAddCategory");

function renderProcurementView() {
  if (typeof window.renderStoreTripsView === "function") {
    window.renderStoreTripsView();
    if (!procTiersContainer) return;
  }
  const openCountAll = procurementState.items.filter((i) => i.status === "open").length;
  if (procurementCountBadge && typeof window.renderStoreTripsView !== "function") procurementCountBadge.textContent = String(openCountAll);

  const stats = {
    right_now: { sum: 0, open: 0 },
    soon: { sum: 0, open: 0 },
    pending: { sum: 0, open: 0 }
  };
  procurementState.items.forEach((item) => {
    if (item.status === "open" && stats[item.tier]) {
      stats[item.tier].open += 1;
      stats[item.tier].sum += Number(item.amount) || 0;
    }
  });

  if (procTotalNowEl) procTotalNowEl.textContent = fmtMoney(stats.right_now.sum);
  if (procCountNowEl) procCountNowEl.textContent = stats.right_now.open + " open • Buy / Budget";
  if (procTotalSoonEl) procTotalSoonEl.textContent = fmtMoney(stats.soon.sum);
  if (procCountSoonEl) procCountSoonEl.textContent = stats.soon.open + " open • Buy / Budget";
  if (procTotalPendingEl) procTotalPendingEl.textContent = fmtMoney(stats.pending.sum);
  if (procCountPendingEl) procCountPendingEl.textContent = stats.pending.open + " open • Budget only";

  if (!procTiersContainer) return;
  procTiersContainer.innerHTML = "";

  const activeChecks = budgetState.paychecks.filter((p) => p.id !== "pc_pending");

  PROC_TIERS.forEach((tierDef) => {
    const tierItems = procurementState.items.filter((i) => i.tier === tierDef.key);
    if (tierDef.key === "assigned" && tierItems.length === 0) return;

    const tierSum = tierItems
      .filter((i) => i.status === "open")
      .reduce((s, i) => s + (Number(i.amount) || 0), 0);

    const sec = document.createElement("div");
    sec.className = "proc-tier-section";
    sec.id = "procTier-" + tierDef.key;

    const head = document.createElement("div");
    head.className = "proc-tier-head";
    head.innerHTML =
      '<div>' +
        '<div class="proc-tier-title">' + tierDef.label + ' <span class="proc-tier-sub">(' + tierItems.length + ')</span></div>' +
        '<div class="proc-tier-sub">' + tierDef.sub + '</div>' +
      '</div>' +
      '<div class="proc-tier-total">' + fmtMoney(tierSum) + '</div>';
    sec.appendChild(head);

    if (!tierItems.length) {
      const emp = document.createElement("div");
      emp.className = "proc-empty";
      emp.textContent = tierDef.key === "right_now"
        ? "Nothing queued for Right Now — quick-add groceries or errands above."
        : (tierDef.key === "soon" ? "No upcoming buys in Soon yet." : "No bigger buys waiting in Pending.");
      sec.appendChild(emp);
      procTiersContainer.appendChild(sec);
      return;
    }

    const ul = document.createElement("ul");
    ul.className = "proc-list";

    const catGroups = groupAndSortProcurementItems(tierItems);
    catGroups.forEach((catGroup) => {
      const openGroupItems = catGroup.items.filter((x) => x.status === "open");
      const groupSum = openGroupItems.reduce((s, x) => s + (Number(x.amount) || 0), 0);
      const cHead = document.createElement("li");
      cHead.className = "proc-cat-subhead";
      cHead.dataset.procCat = catGroup.key;
      cHead.innerHTML =
        '<span class="proc-cat-subhead-lbl">' + catGroup.meta.label + '</span>' +
        '<span class="proc-cat-subhead-meta">' + catGroup.items.length + (groupSum > 0 ? (' • ' + fmtMoney(groupSum)) : '') + '</span>';
      ul.appendChild(cHead);

      catGroup.items.forEach((item) => {
      const li = document.createElement("li");
      li.className = "proc-item" + (item.status === "done" ? " is-done" : "") + (item.status === "skipped" ? " is-skipped" : "");

      if (editingProcId === item.id) {
        const editRow = document.createElement("div");
        editRow.className = "proc-add-row";
        const tIn = document.createElement("input");
        tIn.type = "text"; tIn.className = "add-input"; tIn.value = item.title; tIn.maxLength = 140;
        const aIn = document.createElement("input");
        aIn.type = "number"; aIn.className = "add-input"; aIn.value = item.amount || ""; aIn.placeholder = "$"; aIn.step = "0.01";
        const cSel = document.createElement("select");
        const curCatKey = resolveProcCategoryKey(item);
        PROC_CATEGORY_GROUPS.forEach((c) => {
          const o = document.createElement("option");
          o.value = c.key; o.textContent = c.label;
          if (c.key === curCatKey) o.selected = true;
          cSel.appendChild(o);
        });
        const nIn = document.createElement("input");
        nIn.type = "text"; nIn.className = "add-input"; nIn.value = item.notes || ""; nIn.placeholder = "Notes (optional)";
        const saveB = document.createElement("button");
        saveB.type = "button"; saveB.className = "inline-save-btn"; saveB.textContent = "Save";
        const cancelB = document.createElement("button");
        cancelB.type = "button"; cancelB.className = "inline-cancel-btn"; cancelB.textContent = "Cancel";
        saveB.addEventListener("click", () => {
          const nt = tIn.value.trim();
          if (nt) item.title = nt;
          item.amount = Math.max(0, parseFloat(aIn.value) || 0);
          item.category = cSel.value;
          item.emoji = autoContextEmoji(item.title, getProcCategoryEmoji(item.category));
          item.notes = nIn.value.trim();
          editingProcId = null;
          syncLinkedPaycheckExpense(item);
          syncAllProcurementViews();
        });
        cancelB.addEventListener("click", () => { editingProcId = null; renderProcurementView(); });
        editRow.append(tIn, aIn, cSel, nIn, saveB, cancelB);
        li.appendChild(editRow);
        ul.appendChild(li);
        return;
      }

      const top = document.createElement("div");
      top.className = "proc-item-top";

      const checkBtn = document.createElement("button");
      checkBtn.type = "button";
      checkBtn.className = "check-box";
      checkBtn.style.cursor = "pointer";
      checkBtn.setAttribute("aria-label", "Toggle " + item.title);
      checkBtn.textContent = item.status === "skipped" ? "✕" : (item.status === "done" ? "✓" : "");
      checkBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        toggleProcurementDone(item, li);
      });

      const main = document.createElement("div");
      main.className = "proc-item-main";
      const catMeta = getProcCategoryMeta(resolveProcCategoryKey(item));
      const assignedPc = item.assignedPaycheckId ? budgetState.paychecks.find((p) => p.id === item.assignedPaycheckId) : null;
      main.innerHTML =
        '<div class="proc-item-title">' + (item.emoji || "🛒") + ' ' + item.title + '</div>';
      const metaPillsRow = document.createElement("div");
      metaPillsRow.className = "proc-item-meta";
      metaPillsRow.innerHTML =
        '<span class="expense-cat-pill" style="--cat-color:' + catMeta.color + ';--cat-border:' + catMeta.border + ';">' + catMeta.label + '</span>' +
        (assignedPc ? ('<span class="proc-assigned-pill">💵 ' + assignedPc.name + '</span>') : '') +
        (item.store ? (() => {
          const _pm = (typeof getShopStoreMeta === "function") ? getShopStoreMeta(item.store) : null;
          const _logoImg = (_pm && _pm.logo) ? ('<img class="store-logo-img is-sm" src="' + _pm.logo + '" alt="" />') : '🏪 ';
          const _stStyle = _pm ? (' style="border-color:' + _pm.color + ';background:' + _pm.bg + ';color:' + (_pm.text || '#fff6dc') + ';"') : '';
          return '<span class="proc-store-pill is-store-themed"' + _stStyle + '>' + _logoImg + '<span>' + item.store.replace(/</g, "&lt;") + '</span></span>';
        })() : '') +
        (item.notes ? ('<span class="expense-note-text">' + item.notes + '</span>') : '');

      const amtSpan = document.createElement("span");
      amtSpan.className = "proc-item-amt";
      amtSpan.textContent = item.amount > 0 ? fmtMoney(item.amount) : "TBD";

      top.append(checkBtn, main, amtSpan);

      const acts = document.createElement("div");
      acts.className = "proc-item-actions";

      [
        { k: "right_now", lbl: "Right Now" },
        { k: "soon",      lbl: "Soon" },
        { k: "pending",   lbl: "Pending" }
      ].forEach((tOpt) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "proc-move-btn" + (item.tier === tOpt.k ? " is-active" : "");
        b.textContent = tOpt.lbl;
        b.addEventListener("click", () => moveProcurementTier(item, tOpt.k));
        acts.appendChild(b);
      });

      const assignSel = document.createElement("select");
      assignSel.className = "proc-assign-select";
      assignSel.setAttribute("aria-label", "Assign " + item.title + " to paycheck");
      const o0 = document.createElement("option");
      o0.value = "";
      o0.textContent = item.assignedPaycheckId ? "↩ Unassign" : "💵 Assign Check…";
      assignSel.appendChild(o0);
      activeChecks.forEach((pc) => {
        const o = document.createElement("option");
        o.value = pc.id;
        o.textContent = "→ " + pc.name;
        if (item.assignedPaycheckId === pc.id) o.selected = true;
        assignSel.appendChild(o);
      });
      assignSel.addEventListener("change", () => assignProcurementToPaycheck(item, assignSel.value || null));
      acts.appendChild(assignSel);

      const storeSel = document.createElement("select");
      storeSel.className = "proc-store-select";
      storeSel.setAttribute("aria-label", "Store for " + item.title);
      populateStoreSelect(storeSel, item.store || "", "🏪 Store…");
      storeSel.addEventListener("change", () => {
        let v = storeSel.value;
        if (v === "__custom__") {
          v = promptCustomStore();
          if (!v) { storeSel.value = item.store || ""; return; }
        }
        item.store = v;
        syncAllProcurementViews();
        refreshAllStoreDropdowns();
      });
      acts.appendChild(storeSel);

      // v4.6.0: Strict lane separation — physical hobby buy items stay in Buy / Budget lane (never bounce to To-Do)
      const _procQuestRef = (typeof resolveHobbyRefForItem === "function") ? resolveHobbyRefForItem(item) : null;
      if (_procQuestRef && typeof createSideQuestJumpPill === "function") {
        acts.appendChild(createSideQuestJumpPill(_procQuestRef, false));
      } else if (!isHobbyProcurementItem(item) && !item.store && !isOriginatingBill(item)) {
        const todoToggleBtn = document.createElement("button");
        todoToggleBtn.type = "button";
        const targetTrayLabel = item.tier === "pending" ? "Pending" : "Soon";
        todoToggleBtn.className = item.showInTodo ? "btn-tier-primary" : "btn-tier-secondary";
        todoToggleBtn.textContent = item.showInTodo ? ("✓ On To-Do (" + targetTrayLabel + ")") : ("→ To-Do " + targetTrayLabel);
        todoToggleBtn.title = item.showInTodo ? "Remove from To-Do tray (keep in Budget Procurement)" : ("Send to To-Do " + targetTrayLabel + " tray");
        todoToggleBtn.addEventListener("click", () => {
          if (isOriginatingBill(item)) return;
          item.showInTodo = !item.showInTodo;
          syncAllProcurementViews();
          if (typeof showActionToast === "function") {
            showActionToast(
              item.showInTodo
                ? ('Sent "' + item.title + '" → To-Do (' + targetTrayLabel + ')')
                : ('Removed "' + item.title + '" from To-Do (kept in Procurement)'),
              null, null
            );
          }
        });
        acts.appendChild(todoToggleBtn);
      }

      const editB = document.createElement("button");
      editB.type = "button"; editB.className = "icon-mini-btn"; editB.textContent = "✎";
      editB.addEventListener("click", () => { editingProcId = item.id; renderProcurementView(); });

      const delB = document.createElement("button");
      delB.type = "button"; delB.className = "icon-mini-btn danger"; delB.textContent = "×";
      delB.addEventListener("click", () => {
        if (typeof pushToRecycleBin === "function") {
          pushToRecycleBin({
            kind: "procurement",
            title: item.title || "Procurement Item",
            originLabel: "Budget • Procurement",
            payload: item,
            meta: {}
          });
        }
        item.tier = "pending";
        item.assignedPaycheckId = null;
        syncLinkedPaycheckExpense(item);
        procurementState.items = procurementState.items.filter((x) => x.id !== item.id);
        syncAllProcurementViews();
      });
      acts.append(editB, delB);

      const botCornerRow = document.createElement("div");
      botCornerRow.className = "proc-v428-bot";
      botCornerRow.append(metaPillsRow, acts);
      li.classList.add("is-v428-compact");
      li.append(top, botCornerRow);
      if (typeof bindLongPressSkip === "function") {
        bindLongPressSkip(li, () => toggleProcurementSkip(item, li));
      }
      ul.appendChild(li);
      });
    });

    sec.appendChild(ul);
    procTiersContainer.appendChild(sec);
  });
}

if (procAddForm) {
  procAddForm.addEventListener("submit", (ev) => {
    ev.preventDefault();
    const title = procAddTitle ? procAddTitle.value.trim() : "";
    if (!title) return;
    const procAddStoreEl = document.getElementById("procAddStore");
    const chosenStore = procAddStoreEl && procAddStoreEl.value !== "__custom__" ? procAddStoreEl.value : "";
    addProcurementItem({
      title,
      amount: procAddAmount ? procAddAmount.value : 0,
      tier: procAddTier ? procAddTier.value : "right_now",
      category: procAddCategory ? procAddCategory.value : "personal",
      store: chosenStore
    });
    if (procAddTitle) procAddTitle.value = "";
    if (procAddAmount) procAddAmount.value = "";
    if (procAddStoreEl) procAddStoreEl.value = "";
  });
}

document.querySelectorAll(".proc-kpi[data-proc-jump]").forEach((card) => {
  card.addEventListener("click", () => {
    const el = document.getElementById("procTier-" + card.dataset.procJump);
    if (el && el.scrollIntoView) el.scrollIntoView({ behavior: state && state.motionPaused ? "auto" : "smooth", block: "start" });
  });
});



// === GILDED PAY PERIOD CALENDAR (BUDGET_CAL_V2 — Sat–Fri 14d ending Fri before Payday) ===
const BUDGET_CAL_OPEN_KEY = "day_rhythm_budget_cal_open_v1";
let budgetMonthCalOpen = (function () {
  try {
    const saved = window.localStorage.getItem(BUDGET_CAL_OPEN_KEY);
    if (saved === "false") return false;
    if (saved === "true") return true;
    window.localStorage.setItem(BUDGET_CAL_OPEN_KEY, "true");
    return true;
  } catch (e) {
    return true;
  }
})();
let budgetMcalInitialized = false;
let budgetMcalViewYear = 2026;
let budgetMcalViewMonth = 11;

function getBudgetPayPeriods() {
  const pcs = (budgetState && Array.isArray(budgetState.paychecks)) ? budgetState.paychecks.slice() : [];
  const mons = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  return pcs
    .map((pc) => {
      const payDt = (typeof parseISODate === "function") ? parseISODate(pc.payDate) : null;
      if (!payDt) return null;
      // Work/pay period runs Saturday–Friday (14 days) ending the Friday BEFORE payday Friday:
      // endDt = payDt - 7 days (Friday), startDt = payDt - 20 days (Saturday)
      const endDt = new Date(payDt.getFullYear(), payDt.getMonth(), payDt.getDate() - 7);
      const startDt = new Date(payDt.getFullYear(), payDt.getMonth(), payDt.getDate() - 20);
      const startIso = (typeof toISODate === "function") ? toISODate(startDt) : "";
      const endIso = (typeof toISODate === "function") ? toISODate(endDt) : "";
      const payIso = (typeof toISODate === "function") ? toISODate(payDt) : String(pc.payDate || "");
      const rangeLabel = mons[startDt.getMonth()] + " " + startDt.getDate() + " – " + mons[endDt.getMonth()] + " " + endDt.getDate();
      return { pc, payDt, startDt, endDt, payIso, startIso, endIso, rangeLabel };
    })
    .filter(Boolean)
    .sort((a, b) => a.payIso.localeCompare(b.payIso));
}

function syncBudgetMonthCalTriggerLabel() {
  const lbl = document.getElementById("budgetMonthCalLabel");
  const sub = document.getElementById("budgetMonthCalSub");
  if (!lbl) return;
  const fullMonths = ["January","February","March","April","May","June","July","August","September","October","November","December"];
  if (typeof isMonthlyOverviewActive === "function" && isMonthlyOverviewActive()) {
    lbl.textContent = "Monthly Overview";
    if (sub) sub.textContent = "All Recurring Bills";
    if (typeof syncBudgetCheckStepButtons === "function") syncBudgetCheckStepButtons();
    return;
  }
  const activePc = (typeof getActivePaycheck === "function") ? getActivePaycheck() : null;
  const periods = getBudgetPayPeriods();
  const match = activePc ? periods.find((p) => p.pc.id === activePc.id) : null;
  if (match) {
    const fullTitle = match.payDt
      ? (fullMonths[match.payDt.getMonth()] + " " + match.payDt.getDate() + " Check")
      : (match.pc.name + " Check");
    lbl.textContent = fullTitle;
    if (sub) sub.textContent = "Pay Period: " + match.rangeLabel;
    if (!budgetMcalInitialized && match.payDt) {
      budgetMcalViewYear = match.payDt.getFullYear();
      budgetMcalViewMonth = match.payDt.getMonth();
      budgetMcalInitialized = true;
    }
  } else if (activePc) {
    lbl.textContent = activePc.name + " Check";
    if (sub) sub.textContent = "Pay Period Calendar";
  } else {
    lbl.textContent = "Pay Period Calendar";
    if (sub) sub.textContent = "Tap any date to select a paycheck";
  }
  if (typeof syncBudgetCheckStepButtons === "function") syncBudgetCheckStepButtons();
}

function setBudgetMonthCalOpen(open) {
  const next = (typeof open === "boolean") ? open : budgetMonthCalOpen;
  budgetMonthCalOpen = next;
  try { window.localStorage.setItem(BUDGET_CAL_OPEN_KEY, String(next)); } catch (e) {}
  const wrap = document.getElementById("budgetMonthCalWrap");
  const trig = document.getElementById("budgetMonthCalTrigger");
  const chev = document.getElementById("budgetMonthCalChev");
  if (wrap) wrap.classList.toggle("is-open", next);
  if (trig) trig.setAttribute("aria-expanded", String(next));
  if (chev) chev.textContent = next ? "▴" : "▾";
  if (next) {
    renderBudgetMonthCal();
  } else {
    syncBudgetMonthCalTriggerLabel();
  }
}

function renderBudgetMonthCal() {
  syncBudgetMonthCalTriggerLabel();
  const lbl = document.getElementById("budgetMcalMonthLbl");
  const grid = document.getElementById("budgetMcalGrid");
  const foot = document.getElementById("budgetMcalFoot");
  const monthlyBtn = document.getElementById("budgetMcalMonthlyBtn");
  if (!grid) return;

  const periods = getBudgetPayPeriods();
  const activeId = budgetState.activePaycheckId;
  const isMonthly = (typeof isMonthlyOverviewActive === "function") && isMonthlyOverviewActive();
  const activePeriod = (!isMonthly) ? (periods.find((p) => p.pc.id === activeId) || null) : null;
  if (monthlyBtn) monthlyBtn.classList.toggle("is-active", isMonthly);

  const fullMonths = ["January","February","March","April","May","June","July","August","September","October","November","December"];
  const todayIso = (typeof getTodayISO === "function") ? getTodayISO() : "";

  if (lbl) {
    const yrHtml = '<span class="todo-mcal-year">' + budgetMcalViewYear + '</span>';
    lbl.innerHTML = fullMonths[budgetMcalViewMonth] + yrHtml;
  }

  const prevBtn = document.getElementById("budgetMcalPrevBtn");
  const nextBtn = document.getElementById("budgetMcalNextBtn");
  if (periods.length) {
    const minKey = periods[0].startDt.getFullYear() * 12 + periods[0].startDt.getMonth();
    const maxKey = periods[periods.length - 1].payDt.getFullYear() * 12 + periods[periods.length - 1].payDt.getMonth();
    const curKey = budgetMcalViewYear * 12 + budgetMcalViewMonth;
    if (prevBtn) prevBtn.disabled = curKey <= minKey;
    if (nextBtn) nextBtn.disabled = curKey >= maxKey;
  }

  // Clicking a payday selects that check; otherwise clicking any date in a Sat–Fri work period selects its check
  const findTargetPeriodForClick = (iso) => {
    const byPayday = periods.find((p) => p.payIso === iso);
    if (byPayday) return byPayday;
    return periods.find((p) => iso >= p.startIso && iso <= p.endIso) || null;
  };

  grid.innerHTML = "";
  const firstDow = new Date(budgetMcalViewYear, budgetMcalViewMonth, 1).getDay();
  const daysInMonth = new Date(budgetMcalViewYear, budgetMcalViewMonth + 1, 0).getDate();

  for (let b = 0; b < firstDow; b++) {
    const blank = document.createElement("span");
    blank.className = "todo-mcal-cell";
    grid.appendChild(blank);
  }

  for (let d = 1; d <= daysInMonth; d++) {
    const dt = new Date(budgetMcalViewYear, budgetMcalViewMonth, d);
    const iso = (typeof toISODate === "function") ? toISODate(dt) : "";
    const clickTarget = findTargetPeriodForClick(iso);
    const isClickable = Boolean(clickTarget);

    // ONLY highlight the currently selected paycheck's Sat–Fri work period + its Payday
    const inActiveWorkPeriod = Boolean(activePeriod && iso >= activePeriod.startIso && iso <= activePeriod.endIso);
    const isActivePayday = Boolean(activePeriod && iso === activePeriod.payIso);
    const isToday = iso === todayIso;

    const colIdx = dt.getDay();
    const prevIso = (typeof toISODate === "function") ? toISODate(new Date(budgetMcalViewYear, budgetMcalViewMonth, d - 1)) : "";
    const nextIso = (typeof toISODate === "function") ? toISODate(new Date(budgetMcalViewYear, budgetMcalViewMonth, d + 1)) : "";
    const prevInActive = Boolean(activePeriod && d > 1 && prevIso >= activePeriod.startIso && prevIso <= activePeriod.endIso);
    const nextInActive = Boolean(activePeriod && d < daysInMonth && nextIso >= activePeriod.startIso && nextIso <= activePeriod.endIso);
    const isBandStart = inActiveWorkPeriod && (colIdx === 0 || !prevInActive);
    const isBandEnd = inActiveWorkPeriod && (colIdx === 6 || !nextInActive);

    const cell = document.createElement("button");
    cell.type = "button";
    cell.className = "todo-mcal-cell budget-mcal-cell"
      + (isClickable ? " is-clickable-day" : "")
      + (inActiveWorkPeriod ? " is-selectable is-active-period" : "")
      + (isBandStart ? " is-band-start" : "")
      + (isBandEnd ? " is-band-end" : "")
      + (isActivePayday ? " is-active-payday" : "")
      + (isToday ? " is-today" : "");
    cell.disabled = !isClickable;
    const ariaSuffix = isActivePayday
      ? (" — " + activePeriod.pc.name + " Payday")
      : (clickTarget ? (" — " + clickTarget.pc.name + " paycheck") : "");
    cell.setAttribute("aria-label", fullMonths[budgetMcalViewMonth] + " " + d + ariaSuffix);
    cell.innerHTML = "<span>" + d + "</span>" + (isActivePayday ? '<span class="budget-mcal-paydot" aria-hidden="true"></span>' : "");

    if (isClickable) {
      cell.addEventListener("click", (ev) => {
        ev.stopPropagation();
        if (typeof switchBudgetTab === "function") {
          switchBudgetTab(clickTarget.pc.id, "none");
        } else {
          budgetState.activePaycheckId = clickTarget.pc.id;
          saveBudgetState();
          renderBudgetScreen();
        }
        renderBudgetMonthCal();
      });
    }
    grid.appendChild(cell);
  }

  const rem = (firstDow + daysInMonth) % 7;
  if (rem > 0) {
    for (let t = 0; t < 7 - rem; t++) {
      const tb = document.createElement("span");
      tb.className = "todo-mcal-cell";
      grid.appendChild(tb);
    }
  }

  if (foot) {
    foot.textContent = isMonthly
      ? "Viewing Monthly Overview • Tap any date to select its paycheck"
      : (activePeriod
          ? ("Pay Period: " + activePeriod.rangeLabel + " (Sat–Fri) • Payday: " + activePeriod.pc.name)
          : "Tap any date to select its paycheck");
  }
}

(function bindBudgetMonthCalOnce() {
  const wrap = document.getElementById("budgetMonthCalWrap");
  const trig = document.getElementById("budgetMonthCalTrigger");
  const prevBtn = document.getElementById("budgetMcalPrevBtn");
  const nextBtn = document.getElementById("budgetMcalNextBtn");
  const monthlyBtn = document.getElementById("budgetMcalMonthlyBtn");
  const addBtn = document.getElementById("budgetMcalAddCheckBtn");
  if (!wrap || !trig) return;

  setBudgetMonthCalOpen(budgetMonthCalOpen);
  trig.addEventListener("click", (ev) => {
    ev.stopPropagation();
    setBudgetMonthCalOpen(!budgetMonthCalOpen);
  });
  trig.addEventListener("keydown", (ev) => {
    if (ev.key === "Enter" || ev.key === " ") {
      ev.preventDefault();
      setBudgetMonthCalOpen(!budgetMonthCalOpen);
    }
  });
  const prevCheckBtn = document.getElementById("budgetPrevCheckBtn");
  const nextCheckBtn = document.getElementById("budgetNextCheckBtn");

  window.syncBudgetCheckStepButtons = function syncBudgetCheckStepButtons() {
    const prevEl = document.getElementById("budgetPrevCheckBtn");
    const nextEl = document.getElementById("budgetNextCheckBtn");
    if (!prevEl || !nextEl) return;
    const periods = (typeof getBudgetPayPeriods === "function") ? getBudgetPayPeriods() : [];
    if (!periods.length) {
      prevEl.disabled = true;
      nextEl.disabled = true;
      prevEl.title = "No previous paycheck";
      nextEl.title = "No next paycheck";
      return;
    }
    const isMonthly = (typeof isMonthlyOverviewActive === "function") && isMonthlyOverviewActive();
    if (isMonthly) {
      prevEl.disabled = false;
      nextEl.disabled = false;
      prevEl.title = "Go to " + periods[0].pc.name + " Check";
      nextEl.title = "Go to " + periods[periods.length - 1].pc.name + " Check";
      return;
    }
    const activeId = budgetState && budgetState.activePaycheckId;
    const idx = periods.findIndex((p) => p.pc.id === activeId);
    const atStart = idx <= 0;
    const atEnd = idx === -1 || idx >= periods.length - 1;
    prevEl.disabled = atStart;
    nextEl.disabled = atEnd;
    prevEl.title = (!atStart && periods[idx - 1])
      ? ("Previous: " + periods[idx - 1].pc.name + " Check")
      : "Earliest paycheck in rolling window";
    nextEl.title = (!atEnd && periods[idx + 1])
      ? ("Next: " + periods[idx + 1].pc.name + " Check")
      : "Latest paycheck in 4-month window";
  };

  window.stepBudgetPaycheck = function stepBudgetPaycheck(delta) {
    const periods = (typeof getBudgetPayPeriods === "function") ? getBudgetPayPeriods() : [];
    if (!periods.length) return;
    const isMonthly = (typeof isMonthlyOverviewActive === "function") && isMonthlyOverviewActive();
    let targetIdx = 0;
    if (isMonthly) {
      targetIdx = delta < 0 ? 0 : (periods.length - 1);
    } else {
      const activeId = budgetState && budgetState.activePaycheckId;
      const curIdx = periods.findIndex((p) => p.pc.id === activeId);
      if (curIdx === -1) {
        targetIdx = 0;
      } else {
        targetIdx = curIdx + delta;
        if (targetIdx < 0 || targetIdx >= periods.length) return;
      }
    }
    const target = periods[targetIdx];
    if (!target || !target.pc) return;
    if (target.payDt) {
      budgetMcalViewYear = target.payDt.getFullYear();
      budgetMcalViewMonth = target.payDt.getMonth();
    }
    if (typeof switchBudgetTab === "function") {
      switchBudgetTab(target.pc.id, delta < 0 ? "right" : "left");
    } else {
      budgetState.activePaycheckId = target.pc.id;
      if (typeof saveBudgetState === "function") saveBudgetState();
      if (typeof renderBudgetScreen === "function") renderBudgetScreen();
    }
    if (typeof renderBudgetMonthCal === "function") renderBudgetMonthCal();
    if (typeof syncBudgetCheckStepButtons === "function") syncBudgetCheckStepButtons();
  };

  if (prevCheckBtn) {
    prevCheckBtn.addEventListener("click", (ev) => {
      ev.stopPropagation();
      window.stepBudgetPaycheck(-1);
    });
  }
  if (nextCheckBtn) {
    nextCheckBtn.addEventListener("click", (ev) => {
      ev.stopPropagation();
      window.stepBudgetPaycheck(1);
    });
  }
  window.syncBudgetCheckStepButtons();

  if (prevBtn) {
    prevBtn.addEventListener("click", (ev) => {
      ev.stopPropagation();
      budgetMcalViewMonth--;
      if (budgetMcalViewMonth < 0) { budgetMcalViewMonth = 11; budgetMcalViewYear--; }
      renderBudgetMonthCal();
    });
  }
  if (nextBtn) {
    nextBtn.addEventListener("click", (ev) => {
      ev.stopPropagation();
      budgetMcalViewMonth++;
      if (budgetMcalViewMonth > 11) { budgetMcalViewMonth = 0; budgetMcalViewYear++; }
      renderBudgetMonthCal();
    });
  }
  if (monthlyBtn) {
    monthlyBtn.addEventListener("click", (ev) => {
      ev.stopPropagation();
      if (typeof switchBudgetTab === "function") switchBudgetTab(MONTHLY_TAB_ID, "none");
      else { budgetState.activePaycheckId = MONTHLY_TAB_ID; saveBudgetState(); renderBudgetScreen(); }
      setBudgetMonthCalOpen(false);
    });
  }
  if (addBtn) {
    addBtn.addEventListener("click", (ev) => {
      ev.stopPropagation();
      setBudgetMonthCalOpen(false);
      const name = prompt("New paycheck tab label (e.g., Apr 9):");
      if (!name || !name.trim()) return;
      const id = "pc_" + Date.now();
      budgetState.paychecks.push({ id, name: name.trim(), rate: 18.09, hours: 80, otHours: 16, diff50: 0, diff25: 0, bonus: 0, taxPct: 14.5, deduct: 61.97, override: "" });
      budgetState.activePaycheckId = id;
      saveBudgetState();
      renderBudgetScreen();
    });
  }
  document.addEventListener("click", (ev) => {
    if (!budgetMonthCalOpen || !ev.target || !ev.target.isConnected) return;
    if (!wrap.contains(ev.target)) setBudgetMonthCalOpen(false);
  });
  document.addEventListener("keydown", (ev) => {
    if (ev.key === "Escape" && budgetMonthCalOpen) setBudgetMonthCalOpen(false);
  });
})();

// === v4.6.23: Expandable Paid Drawer State (per paycheck:bucket, collapsed by default) ===
const budgetPaidOpenBuckets = new Set();
function isBudgetExpensePaid(ex) {
  return Boolean(ex && (ex.paid || ex.paidPriorCheck));
}
function getBudgetPaidBucketKey(pcId, bucketKey) {
  return String(pcId || "") + ":" + String(bucketKey || "core");
}
function renderBudgetScreen() {
  syncBudgetMonthCalTriggerLabel();
  renderBudgetMonthCal();
  if (typeof window.renderStoreRunsBars === "function") window.renderStoreRunsBars();
  if (typeof renderBudgetLeaderSummary === "function") renderBudgetLeaderSummary();
  if (typeof syncBudgetRolledOverBadge === "function") syncBudgetRolledOverBadge();
  const isMonthly = isMonthlyOverviewActive();
  const activePc = getActivePaycheck();
  const order = getBudgetTabOrder();
  const curIdx = Math.max(0, order.indexOf(budgetState.activePaycheckId));
  const activeLabel = isMonthly ? "📊 Monthly Overview" : (activePc ? activePc.name : "Budget");

  if (budgetSwipeTitle) budgetSwipeTitle.textContent = activeLabel;
  if (budgetSwipeSub) {
    budgetSwipeSub.textContent = "Tab " + (curIdx + 1) + " of " + order.length + " • Swipe ‹ ›";
  }
  if (budgetPrevTabBtn) budgetPrevTabBtn.disabled = curIdx <= 0;
  if (budgetNextTabBtn) budgetNextTabBtn.disabled = curIdx >= order.length - 1;

  paycheckTabsRow.innerHTML = "";
  budgetState.paychecks.forEach((pc) => {
    const rem = getPaycheckGross(pc) - getPaycheckAssignedNet(pc.id);
    const btn = document.createElement("button");
    btn.type = "button";
    btn.id = "pcTab-" + pc.id;
    btn.className = "paycheck-tab-btn" + (!isMonthly && activePc && pc.id === activePc.id ? " active" : "") + (rem < 0 ? " is-over" : "");
    btn.innerHTML = "<span>" + pc.name + '</span><span class="paycheck-tab-bal' + (rem < 0 ? " is-neg" : "") + '" id="pcBal-' + pc.id + '">' + fmtMoney(rem) + "</span>";
    btn.addEventListener("click", () => switchBudgetTab(pc.id, null));
    paycheckTabsRow.appendChild(btn);
  });

  const monthlyBtn = document.createElement("button");
  monthlyBtn.type = "button";
  monthlyBtn.id = "pcTab-" + MONTHLY_TAB_ID;
  monthlyBtn.className = "paycheck-tab-btn" + (isMonthly ? " active" : "");
  monthlyBtn.innerHTML = '<span>📊 Monthly Overview</span><span class="paycheck-tab-bal">' + fmtMoney(MONTHLY_GRAND_TOTAL) + '/mo</span>';
  monthlyBtn.addEventListener("click", () => switchBudgetTab(MONTHLY_TAB_ID, null));
  paycheckTabsRow.appendChild(monthlyBtn);

  const addPcBtn = document.createElement("button");
  addPcBtn.type = "button";
  addPcBtn.className = "paycheck-add-btn";
  addPcBtn.textContent = "+ Add Check";
  addPcBtn.addEventListener("click", () => {
    const id = "pc_" + Date.now();
    budgetState.paychecks.push({ id, name: "Check " + (budgetState.paychecks.length + 1), payDate: "", rate: 18.09, hours: 80, otHours: 16, diff50: 0, diff25: 0, bonus: 0, taxPct: 14.5, deduct: 61.97, override: "" });
    switchBudgetTab(id, "right");
  });
  paycheckTabsRow.appendChild(addPcBtn);

  if (budgetCalcSection) budgetCalcSection.classList.toggle("hidden", isMonthly);
  if (budgetAddForm) budgetAddForm.classList.toggle("hidden", isMonthly);

  if (activePc) {
    calcRate.value = activePc.rate !== undefined && activePc.rate !== null ? activePc.rate : "";
    calcHours.value = activePc.hours !== undefined && activePc.hours !== null ? activePc.hours : "";
    if (calcOtHours) calcOtHours.value = activePc.otHours !== undefined && activePc.otHours !== null ? activePc.otHours : "";
    if (calcDiff50) calcDiff50.value = activePc.diff50 !== undefined && activePc.diff50 !== null ? activePc.diff50 : "";
    if (calcDiff25) calcDiff25.value = activePc.diff25 !== undefined && activePc.diff25 !== null ? activePc.diff25 : "";
    calcBonus.value = activePc.bonus !== undefined && activePc.bonus !== null ? activePc.bonus : "";
    if (calcTaxPct) calcTaxPct.value = activePc.taxPct !== undefined && activePc.taxPct !== null ? activePc.taxPct : "";
    calcDeduct.value = activePc.deduct !== undefined && activePc.deduct !== null ? activePc.deduct : "";
    calcOverride.value = activePc.override !== undefined && activePc.override !== null ? activePc.override : "";
    deletePaycheckBtn.style.display = budgetState.paychecks.length > 1 ? "inline-grid" : "none";
  }

  budgetAddAssign.innerHTML = "";
  const o0 = document.createElement("option");
  o0.value = ""; o0.textContent = "Unassigned";
  budgetAddAssign.appendChild(o0);
  budgetState.paychecks.forEach((pc) => {
    const o = document.createElement("option");
    o.value = pc.id; o.textContent = pc.name;
    if (activePc && pc.id === activePc.id) o.selected = true;
    budgetAddAssign.appendChild(o);
  });

  const bucketTabsBar = document.getElementById("budgetBucketTabsBar");
  const breakdownRow = document.getElementById("pcBucketBreakdownRow");
  if (bucketTabsBar) bucketTabsBar.classList.toggle("hidden", isMonthly);
  if (breakdownRow && isMonthly) breakdownRow.classList.add("hidden");

  budgetExpensesContainer.innerHTML = "";
  if (isMonthly) {
    budgetExpensesContainer.appendChild(renderMonthlyOverviewContent());
  } else {
    if (activePc) {
      const bStats = computePaycheckBucketStats(budgetState.expenses, activePc.id);
      const activeBk = getActiveBudgetBucketTab();

      // Update 3-tab counts & dollar subtotals
      const fmtCompact = (val) => {
        const n = Number(val) || 0;
        const abs = Math.abs(n);
        const sign = n < 0 ? "-" : "";
        return sign + "$" + abs.toLocaleString("en-US", { minimumFractionDigits: abs % 1 === 0 ? 0 : 2, maximumFractionDigits: 2 });
      };
      ["core", "additional", "unplanned"].forEach((bk) => {
        const cap = bk.charAt(0).toUpperCase() + bk.slice(1);
        const tabBtn = document.getElementById("budgetBucketTab" + cap);
        const cntEl = document.getElementById("bbtCnt" + cap);
        const amtEl = document.getElementById("bbtAmt" + cap);
        if (tabBtn) {
          tabBtn.classList.toggle("is-active", bk === activeBk);
          tabBtn.setAttribute("aria-selected", String(bk === activeBk));
        }
        if (cntEl) cntEl.textContent = String(bStats[bk].count);
        if (amtEl) amtEl.textContent = fmtCompact(bStats[bk].total);
      });

      // Subtle breakdown row inside unified summary card when Additional or Unplanned > $0
      if (breakdownRow) {
        const showBreak = (bStats.additional.total > 0 || bStats.unplanned.total > 0);
        breakdownRow.classList.toggle("hidden", !showBreak);
        if (showBreak) {
          breakdownRow.innerHTML =
            '<span class="pc-bk-pill is-core">Core <strong>' + fmtCompact(bStats.core.total) + '</strong></span>' +
            '<span class="pc-uni-sep" aria-hidden="true">·</span>' +
            '<span class="pc-bk-pill is-additional">Add\'l <strong>' + fmtCompact(bStats.additional.total) + '</strong></span>' +
            '<span class="pc-uni-sep" aria-hidden="true">·</span>' +
            '<span class="pc-bk-pill is-unplanned">Unplanned <strong>' + fmtCompact(bStats.unplanned.total) + '</strong></span>';
        }
      }

      // Sync Add-form bucket dropdown default to active tab (unless user is focused on it)
      const addBucketSel = document.getElementById("budgetAddBucket");
      if (addBucketSel && document.activeElement !== addBucketSel) {
        addBucketSel.value = activeBk;
      }

      const activeList = bStats[activeBk].items;
      const unpaidList = activeList.filter((ex) => !isBudgetExpensePaid(ex));
      const paidList = activeList.filter((ex) => isBudgetExpensePaid(ex));
      if (!activeList.length) {
        const empty = document.createElement("div");
        empty.className = "empty-state budget-bucket-empty";
        empty.textContent = (EXPENSE_BUCKET_META[activeBk] && EXPENSE_BUCKET_META[activeBk].emptyMsg) || "No items in this bucket yet.";
        budgetExpensesContainer.appendChild(empty);
      } else {
        if (!unpaidList.length && paidList.length) {
          const allPaidEl = document.createElement("div");
          allPaidEl.className = "empty-state budget-bucket-empty is-all-paid";
          allPaidEl.textContent = "All items in this tab are paid ✓";
          budgetExpensesContainer.appendChild(allPaidEl);
        } else {
          BUDGET_CATEGORIES.forEach((cat) => {
            const groupItems = unpaidList.filter((ex) => inferBudgetCategory(ex) === cat.key);
            if (!groupItems.length) return;
            const catTotal = groupItems
              .filter((ex) => !ex.held && !(ex.paid && ex.paidPriorCheck))
              .reduce((s, ex) => s + (ex.isCredit ? -(Number(ex.amount) || 0) : (Number(ex.amount) || 0)), 0);
            const secEl = document.createElement("section");
            secEl.className = "budget-cat-section";
            secEl.style.setProperty("--cat-color", cat.color);
            const cHdr = document.createElement("div");
            cHdr.className = "budget-cat-header";
            cHdr.style.setProperty("--cat-color", cat.color);
            cHdr.innerHTML =
              '<span class="budget-cat-title">' + cat.emoji + ' ' + cat.label + ' <span class="budget-cat-count">(' + groupItems.length + ')</span></span>' +
              '<span class="budget-cat-sub">' + fmtMoney(catTotal) + '</span>';
            secEl.appendChild(cHdr);
            const itemsWrap = document.createElement("div");
            itemsWrap.className = "budget-cat-items";
            sortBudgetExpensesByDueDate(groupItems, activePc).forEach((ex) => itemsWrap.appendChild(buildExpenseRow(ex)));
            secEl.appendChild(itemsWrap);
            budgetExpensesContainer.appendChild(secEl);
          });
        }
        if (paidList.length > 0) {
          const paidKey = getBudgetPaidBucketKey(activePc.id, activeBk);
          const isPaidOpen = budgetPaidOpenBuckets.has(paidKey);
          const paidSub = paidList.reduce((s, ex) => s + (ex.isCredit ? -(Number(ex.amount) || 0) : (Number(ex.amount) || 0)), 0);
          const paidSec = document.createElement("section");
          paidSec.className = "budget-paid-drawer" + (isPaidOpen ? " is-open" : "");
          paidSec.dataset.paidKey = paidKey;
          const paidToggle = document.createElement("button");
          paidToggle.type = "button";
          paidToggle.className = "budget-paid-toggle" + (isPaidOpen ? " is-open" : "");
          paidToggle.setAttribute("aria-expanded", String(isPaidOpen));
          paidToggle.innerHTML =
            '<span class="budget-paid-left"><span class="budget-paid-chev" aria-hidden="true">▸</span>' +
            '<span class="budget-paid-label">Paid (' + paidList.length + ')</span></span>' +
            '<span class="budget-paid-sub">' + fmtMoney(paidSub) + '</span>';
          const paidItemsWrap = document.createElement("div");
          paidItemsWrap.className = "budget-paid-items" + (isPaidOpen ? "" : " hidden");
          sortBudgetExpensesByDueDate(paidList, activePc).forEach((ex) => paidItemsWrap.appendChild(buildExpenseRow(ex)));
          paidToggle.addEventListener("click", () => {
            const nowOpen = !budgetPaidOpenBuckets.has(paidKey);
            if (nowOpen) budgetPaidOpenBuckets.add(paidKey);
            else budgetPaidOpenBuckets.delete(paidKey);
            paidSec.classList.toggle("is-open", nowOpen);
            paidToggle.classList.toggle("is-open", nowOpen);
            paidToggle.setAttribute("aria-expanded", String(nowOpen));
            paidItemsWrap.classList.toggle("hidden", !nowOpen);
          });
          paidSec.append(paidToggle, paidItemsWrap);
          budgetExpensesContainer.appendChild(paidSec);
        }
      }
    }

    const unList = budgetState.expenses.filter((ex) => !ex.paycheckId);
    if (unList.length) {
      const unSub = unList.reduce((s, e) => s + (Number(e.amount) || 0), 0);
      const unSec = document.createElement("section");
      unSec.className = "budget-cat-section is-unassigned-sec";
      unSec.style.setProperty("--cat-color", "#94a3b8");
      const uhdr = document.createElement("div");
      uhdr.className = "budget-cat-header";
      uhdr.innerHTML = '<span class="budget-cat-title">📋 Unassigned Pool <span class="budget-cat-count">(' + unList.length + ')</span></span><span class="budget-cat-sub">' + fmtMoney(unSub) + '</span>';
      unSec.appendChild(uhdr);
      const unItems = document.createElement("div");
      unItems.className = "budget-cat-items";
      sortBudgetExpensesByDueDate(unList, activePc).forEach((ex) => unItems.appendChild(buildExpenseRow(ex)));
      unSec.appendChild(unItems);
      budgetExpensesContainer.appendChild(unSec);
    }
  }

  if (budgetAddDue && typeof getBudgetDateWindowBounds === "function") {
    const _addBounds = getBudgetDateWindowBounds();
    if (_addBounds.min) budgetAddDue.min = _addBounds.min;
    if (_addBounds.max) budgetAddDue.max = _addBounds.max;
  }
  syncBudgetReadoutsOnly();
}

if (budgetPrevTabBtn) budgetPrevTabBtn.addEventListener("click", () => stepBudgetTab(-1));
if (budgetNextTabBtn) budgetNextTabBtn.addEventListener("click", () => stepBudgetTab(1));
if (budgetSwipeLabel) {
  budgetSwipeLabel.addEventListener("click", () => {
    const dec18 = budgetState.paychecks.find((p) => p.id === "pc_dec18");
    if (dec18 && budgetState.activePaycheckId !== dec18.id) {
      switchBudgetTab(dec18.id, null);
    }
  });
}
const budgetRolledOverBadge = document.getElementById("budgetRolledOverBadge");
if (budgetRolledOverBadge) {
  budgetRolledOverBadge.addEventListener("click", () => {
    activeTodoTrayTab = "pending";
    todoState.activeTrayTab = "pending";
    saveTodoState();
    showScreen("todo", true);
    renderTodoList();
  });
}

// Horizontal touch swipe navigation across Budget tabs (avoids fighting vertical scroll)
if (budgetPaychecksView) {
  let bSwipeX = 0;
  let bSwipeY = 0;
  let bSwipeTracking = false;
  const isInsideHorizontalScroller = (node) => {
    if (!node || !node.closest) return false;
    if (node.closest(".store-runs-overview, .sr-overview-rail, [data-no-view-swipe], #budgetStoreRunsBar, #todoStoreRunsBar, #budgetPaycheckTabs, .budget-tabs-rail, #budgetBucketTabsBar, .budget-bucket-tabs, #storeListDrawerModal")) {
      return true;
    }
    let cur = node;
    while (cur && cur !== budgetPaychecksView && cur !== document.body) {
      if (cur.scrollWidth && cur.clientWidth && cur.scrollWidth > cur.clientWidth + 2) {
        const ox = window.getComputedStyle ? window.getComputedStyle(cur).overflowX : "";
        if (ox === "auto" || ox === "scroll") return true;
      }
      cur = cur.parentElement;
    }
    return false;
  };
  budgetPaychecksView.addEventListener("touchstart", (ev) => {
    bSwipeTracking = false;
    if (!ev.touches || ev.touches.length !== 1) return;
    const tag = ev.target && ev.target.tagName ? ev.target.tagName.toLowerCase() : "";
    if (tag === "input" || tag === "textarea" || tag === "select") return;
    if (isInsideHorizontalScroller(ev.target)) return;
    bSwipeX = ev.touches[0].clientX;
    bSwipeY = ev.touches[0].clientY;
    bSwipeTracking = true;
  }, { passive: true });
  budgetPaychecksView.addEventListener("touchend", (ev) => {
    if (!bSwipeTracking || !ev.changedTouches || !ev.changedTouches.length) return;
    bSwipeTracking = false;
    const dx = ev.changedTouches[0].clientX - bSwipeX;
    const dy = ev.changedTouches[0].clientY - bSwipeY;
    if (Math.abs(dx) < 58 || Math.abs(dx) < Math.abs(dy) * 1.45) return;
    if (dx > 0) stepBudgetTab(-1);
    else stepBudgetTab(1);
  }, { passive: true });
}

function onCalcInput() {
  const pc = getActivePaycheck();
  if (!pc) return;
  pc.rate = calcRate.value.trim() === "" ? "" : Number(calcRate.value);
  pc.hours = calcHours.value.trim() === "" ? "" : Number(calcHours.value);
  pc.bonus = calcBonus.value.trim() === "" ? "" : Number(calcBonus.value);
  if (calcOtHours) pc.otHours = calcOtHours.value.trim() === "" ? "" : Number(calcOtHours.value);
  if (calcDiff50) pc.diff50 = calcDiff50.value.trim() === "" ? "" : Number(calcDiff50.value);
  if (calcDiff25) pc.diff25 = calcDiff25.value.trim() === "" ? "" : Number(calcDiff25.value);
  if (calcTaxPct) pc.taxPct = calcTaxPct.value.trim() === "" ? "" : Number(calcTaxPct.value);
  pc.deduct = calcDeduct.value.trim() === "" ? "" : Number(calcDeduct.value);
  pc.override = calcOverride.value.trim() === "" ? "" : Number(calcOverride.value);
  saveBudgetState();
  syncBudgetReadoutsOnly();
}
[calcRate, calcHours, calcOtHours, calcDiff50, calcDiff25, calcBonus, calcTaxPct, calcDeduct, calcOverride]
  .filter(Boolean)
  .forEach((inp) => inp.addEventListener("input", onCalcInput));

let renamingPaycheck = false;
renamePaycheckBtn.addEventListener("click", () => {
  const pc = getActivePaycheck();
  if (!pc || renamingPaycheck) return;
  renamingPaycheck = true;
  const bar = document.createElement("div");
  bar.className = "inline-edit-row";
  bar.style.marginTop = "8px";
  const inp = document.createElement("input");
  inp.type = "text"; inp.className = "inline-edit-input"; inp.value = pc.name; inp.maxLength = 32;
  const saveB = document.createElement("button");
  saveB.type = "button"; saveB.className = "inline-save-btn"; saveB.textContent = "Rename";
  const cancelB = document.createElement("button");
  cancelB.type = "button"; cancelB.className = "inline-cancel-btn"; cancelB.textContent = "Cancel";
  saveB.addEventListener("click", () => {
    if (inp.value.trim()) pc.name = inp.value.trim();
    renamingPaycheck = false; bar.remove(); saveBudgetState(); renderBudgetScreen();
  });
  cancelB.addEventListener("click", () => { renamingPaycheck = false; bar.remove(); });
  bar.append(inp, saveB, cancelB);
  paycheckReadout.insertAdjacentElement("afterend", bar);
  inp.focus();
});

deletePaycheckBtn.addEventListener("click", () => {
  if (budgetState.paychecks.length <= 1) return;
  const pc = getActivePaycheck();
  if (!pc) return;
  budgetState.expenses.forEach((ex) => { if (ex.paycheckId === pc.id) ex.paycheckId = null; });
  budgetState.paychecks = budgetState.paychecks.filter((p) => p.id !== pc.id);
  budgetState.activePaycheckId = budgetState.paychecks[0].id;
  saveBudgetState();
  renderBudgetScreen();
  showActionToast('Deleted "' + pc.name + '" (bills moved to Unassigned)', null, null);
});

budgetAddForm.addEventListener("submit", (ev) => {
  ev.preventDefault();
  const name = budgetAddName.value.trim();
  const amount = Math.max(0, Number(budgetAddAmt.value) || 0);
  if (!name) return;
  const rawDueIso = String(budgetAddDue.value || "").trim();
  let dueDisp = rawDueIso;
  let dueDayNum = 0;
  let dueIsoVal = "";
  if (/^\d{4}-\d{2}-\d{2}$/.test(rawDueIso)) {
    const [, mm, dd] = rawDueIso.split("-").map(Number);
    const monsShort = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
    dueIsoVal = rawDueIso;
    dueDisp = monsShort[mm - 1] ? (monsShort[mm - 1] + " " + dd) : rawDueIso;
    dueDayNum = dd;
  }
  const bucketSelEl = document.getElementById("budgetAddBucket");
  const noteInpEl = document.getElementById("budgetAddNote");
  const chosenBucket = (bucketSelEl && (bucketSelEl.value === "core" || bucketSelEl.value === "additional" || bucketSelEl.value === "unplanned"))
    ? bucketSelEl.value
    : getActiveBudgetBucketTab();
  const extraNote = noteInpEl ? noteInpEl.value.trim() : "";
  const newEx = {
    id: "ex_" + Date.now() + "_" + Math.floor(Math.random() * 1000),
    emoji: autoContextEmoji(name, chosenBucket === "unplanned" ? "⚡" : "💵"),
    name,
    amount,
    due: dueDisp,
    note: extraNote,
    expenseBucket: chosenBucket,
    paycheckId: budgetAddAssign.value || null,
    paid: false
  };
  if (dueIsoVal) {
    newEx.dueDate = dueIsoVal;
    newEx.dueDay = dueDayNum;
  }
  budgetState.expenses.push(newEx);
  budgetState.activeBucketTab = chosenBucket;
  saveBudgetState();
  budgetAddName.value = "";
  budgetAddAmt.value = "";
  budgetAddDue.value = "";
  if (noteInpEl) noteInpEl.value = "";
  renderBudgetScreen();
  if (typeof renderBudgetMonthCal === "function") renderBudgetMonthCal();
});

budgetResetPaidBtn.addEventListener("click", () => {
  budgetState.expenses.forEach((e) => { e.paid = false; });
  saveBudgetState();
  renderBudgetScreen();
  showActionToast("All bills unmarked as paid", null, null);
});


(function bindBudgetBucketTabsOnce() {
  const bar = document.getElementById("budgetBucketTabsBar");
  if (!bar || bar.dataset.boundV4621 === "1") return;
  bar.dataset.boundV4621 = "1";
  bar.querySelectorAll(".budget-bucket-tab[data-bucket]").forEach((btn) => {
    btn.addEventListener("click", () => {
      setActiveBudgetBucketTab(btn.dataset.bucket);
    });
  });
})();
