/* Day Rhythm Hub v4.6.3 — Split-to-Pay / Pay Later Loans & Company Logo Resolver */
"use strict";

const SPLITPAY_STORAGE_KEY = "day_rhythm_splitpay_v1";

const SPLIT_COMPANY_LOGOS = {
  sezzle:          { logo: "assets/logos/sezzle.svg",          label: "Sezzle",          color: "#f48024", bg: "rgba(244, 128, 36, 0.16)", border: "rgba(244, 128, 36, 0.45)", text: "#fed7aa" },
  afterpay:        { logo: "assets/logos/afterpay.svg",        label: "Cash App Afterpay", color: "#00d632", bg: "rgba(0, 214, 50, 0.16)",   border: "rgba(0, 214, 50, 0.45)",   text: "#bbf7d0" },
  cashapp:         { logo: "assets/logos/cash-app.svg",        label: "Cash App",        color: "#00d632", bg: "rgba(0, 214, 50, 0.16)",   border: "rgba(0, 214, 50, 0.45)",   text: "#bbf7d0" },
  pnc:             { logo: "assets/logos/pnc.svg",             label: "PNC",             color: "#f48024", bg: "rgba(244, 128, 36, 0.16)", border: "rgba(244, 128, 36, 0.45)", text: "#fed7aa" },
  progressive:     { logo: "assets/logos/progressive.svg",     label: "Progressive",     color: "#38bdf8", bg: "rgba(0, 104, 179, 0.22)",  border: "rgba(56, 189, 248, 0.45)", text: "#bae6fd" },
  vca:             { logo: "assets/logos/vca.svg",             label: "VCA Care Club",   color: "#f87171", bg: "rgba(239, 68, 68, 0.18)",  border: "rgba(248, 113, 113, 0.45)",text: "#fecaca" },
  public_storage:  { logo: "assets/logos/public-storage.svg",  label: "Public Storage",  color: "#fb923c", bg: "rgba(242, 101, 34, 0.20)", border: "rgba(251, 146, 60, 0.45)", text: "#fed7aa" },
  straight_talk:   { logo: "assets/logos/straight-talk.svg",   label: "Straight Talk",   color: "#a3e635", bg: "rgba(132, 204, 22, 0.18)", border: "rgba(163, 230, 53, 0.45)", text: "#ecfccb" },
  spotify:         { logo: "assets/logos/spotify.svg",         label: "Spotify",         color: "#1db954", bg: "rgba(29, 185, 84, 0.18)",  border: "rgba(29, 185, 84, 0.45)",  text: "#bbf7d0" },
  gemini:          { logo: "assets/logos/google-gemini.svg",   label: "Gemini Pro",      color: "#a78bfa", bg: "rgba(139, 92, 246, 0.18)", border: "rgba(167, 139, 250, 0.45)",text: "#ede9fe" },
  faithgpt:        { logo: "assets/logos/faithgpt.svg",        label: "FaithGPT",        color: "#f5c654", bg: "rgba(245, 198, 84, 0.16)", border: "rgba(245, 198, 84, 0.45)", text: "#fef3c7" }
};

function getBudgetCompanyLogoMeta(exOrName) {
  const ex = (exOrName && typeof exOrName === "object") ? exOrName : { name: String(exOrName || "") };
  const name = String(ex.name || "").trim().toLowerCase();
  const note = String(ex.note || "").trim().toLowerCase();
  const combined = name + " " + note;

  if (ex.splitService === "afterpay" || /\bafterpay\b/.test(name)) return SPLIT_COMPANY_LOGOS.afterpay;
  if (ex.splitService === "sezzle" || /\bsezzle\b/.test(name)) return SPLIT_COMPANY_LOGOS.sezzle;
  if (/\bcash\s*app\b/.test(name)) return SPLIT_COMPANY_LOGOS.cashapp;
  if (/\bpnc\b/.test(name)) return SPLIT_COMPANY_LOGOS.pnc;
  if (/\bprogressive\b/.test(combined)) return SPLIT_COMPANY_LOGOS.progressive;
  if (/\bvca\b/.test(combined)) return SPLIT_COMPANY_LOGOS.vca;
  if (/\bpublic\s*storage\b/.test(combined)) return SPLIT_COMPANY_LOGOS.public_storage;
  if (/\bstraight\s*talk\b/.test(combined)) return SPLIT_COMPANY_LOGOS.straight_talk;
  if (/\bspotify\b/.test(combined)) return SPLIT_COMPANY_LOGOS.spotify;
  if (/\bgemini\b/.test(combined) || /google\s*ai\s*pro/.test(combined)) return SPLIT_COMPANY_LOGOS.gemini;
  if (/\bfaithgpt\b/.test(combined)) return SPLIT_COMPANY_LOGOS.faithgpt;

  // Reuse all 23 store logos from todo.js shopTripStoreMetaMap via getShopStoreMeta
  const storeCandidate = ex.tripStore || ex.store || "";
  if (storeCandidate && typeof getShopStoreMeta === "function") {
    const sm = getShopStoreMeta(storeCandidate);
    if (sm && sm.logo) return sm;
  }
  if (typeof getShopStoreMeta === "function") {
    const nameMatch = getShopStoreMeta(name);
    if (nameMatch && nameMatch.logo) return nameMatch;
  }
  if (/\bamazon\b|\bprime\b/.test(name) && typeof getShopStoreMeta === "function") {
    const am = getShopStoreMeta("amazon / online");
    if (am && am.logo) return am;
  }
  if (/\bwalmart\b/.test(name) && typeof getShopStoreMeta === "function") {
    const wm = getShopStoreMeta("walmart");
    if (wm && wm.logo) return wm;
  }
  return null;
}
window.getBudgetCompanyLogoMeta = getBudgetCompanyLogoMeta;

function buildFixedLogoBox(meta, altText, sizePx) {
  const px = sizePx || 26;
  const wrap = document.createElement("span");
  wrap.className = "drh-logo-box";
  wrap.style.width = px + "px";
  wrap.style.height = px + "px";
  wrap.style.flexShrink = "0";
  if (meta && meta.logo) {
    const img = document.createElement("img");
    img.src = meta.logo;
    img.alt = altText || (meta.label || "");
    img.className = "drh-logo-box-img";
    img.loading = "eager";
    wrap.appendChild(img);
  }
  return wrap;
}
window.buildFixedLogoBox = buildFixedLogoBox;

function formatSplitIsoShort(iso) {
  const m = String(iso || "").match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return String(iso || "");
  const mons = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const mo = parseInt(m[2], 10) - 1;
  const dy = parseInt(m[3], 10);
  return (mons[mo] || m[2]) + " " + dy;
}

function formatSplitIsoFull(iso) {
  const m = String(iso || "").match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return String(iso || "");
  const mons = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const mo = parseInt(m[2], 10) - 1;
  const dy = parseInt(m[3], 10);
  return (mons[mo] || m[2]) + " " + dy + ", " + m[1];
}

function addDaysIso(iso, deltaDays) {
  const m = String(iso || "").match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return iso;
  const dt = new Date(parseInt(m[1], 10), parseInt(m[2], 10) - 1, parseInt(m[3], 10), 12, 0, 0);
  dt.setDate(dt.getDate() + deltaDays);
  const y = dt.getFullYear();
  const mo = String(dt.getMonth() + 1).padStart(2, "0");
  const d = String(dt.getDate()).padStart(2, "0");
  return y + "-" + mo + "-" + d;
}

function findMatchingPaycheckIdForSplitDate(isoDate) {
  if (typeof budgetState === "undefined" || !budgetState || !Array.isArray(budgetState.paychecks) || !budgetState.paychecks.length) {
    return "pc_jan1";
  }
  const sorted = budgetState.paychecks
    .filter((p) => p && p.payDate)
    .slice()
    .sort((a, b) => String(a.payDate).localeCompare(String(b.payDate)));
  if (!sorted.length) return budgetState.activePaycheckId || "pc_jan1";
  // Pick the latest paycheck whose payday is <= dueDate (so the installment is funded by that check before the next payday)
  let best = sorted[0];
  for (let i = 0; i < sorted.length; i++) {
    if (sorted[i].payDate <= isoDate) {
      best = sorted[i];
    } else {
      break;
    }
  }
  return best.id;
}

function defaultSplitPayState() {
  return {
    version: 1,
    serviceMeta: {
      sezzle: {
        name: "Sezzle (SezzleCash)",
        fundingSource: "PNC ••4689",
        fundingKey: "pnc",
        displayedBalance: 82.50,
        spendingPower: 170.00
      },
      afterpay: {
        name: "Cash App Afterpay",
        fundingSource: "Cash App",
        fundingKey: "cashapp",
        displayedBalance: 70.61,
        availableOnline: 54.39,
        nextSubtotalDate: "2027-01-03",
        nextSubtotalAmount: 28.75,
        balanceNote: "Displayed balance $70.61 (projected remaining payments sum to $73.75 — edit final estimates below as Afterpay adjusts)."
      }
    },
    loans: [
      {
        id: "loan_sezzle_cash_2027",
        service: "sezzle",
        serviceName: "Sezzle (SezzleCash)",
        title: "SezzleCash",
        store: "Sezzle",
        fundingSource: "PNC ••4689",
        fundingKey: "pnc",
        totalOwed: 82.50,
        spendingPower: 170.00,
        totalInstallments: 4,
        installments: [
          { id: "sz_cash_1", index: 1, total: 4, dueDate: "2027-01-05", amount: 22.50, paycheckId: "pc_jan1",  paid: false, isEstimate: false },
          { id: "sz_cash_2", index: 2, total: 4, dueDate: "2027-01-19", amount: 20.00, paycheckId: "pc_jan15", paid: false, isEstimate: false },
          { id: "sz_cash_3", index: 3, total: 4, dueDate: "2027-02-02", amount: 20.00, paycheckId: "pc_jan29", paid: false, isEstimate: false },
          { id: "sz_cash_4", index: 4, total: 4, dueDate: "2027-02-16", amount: 20.00, paycheckId: "pc_feb12", paid: false, isEstimate: false }
        ]
      },
      {
        id: "loan_afterpay_gc1_2027",
        service: "afterpay",
        serviceName: "Cash App Afterpay",
        title: "Gift card",
        store: "Afterpay",
        fundingSource: "Cash App",
        fundingKey: "cashapp",
        totalOwed: 18.75,
        totalInstallments: 4,
        installments: [
          { id: "ap_gc1_2", index: 2, total: 4, dueDate: "2027-01-03", amount: 6.25, paycheckId: "pc_jan1",  paid: false, isEstimate: false },
          { id: "ap_gc1_3", index: 3, total: 4, dueDate: "2027-01-17", amount: 6.25, paycheckId: "pc_jan15", paid: false, isEstimate: true },
          { id: "ap_gc1_4", index: 4, total: 4, dueDate: "2027-01-31", amount: 6.25, paycheckId: "pc_jan29", paid: false, isEstimate: true }
        ]
      },
      {
        id: "loan_afterpay_gc2_2027",
        service: "afterpay",
        serviceName: "Cash App Afterpay",
        title: "Gift card",
        store: "Afterpay",
        fundingSource: "Cash App",
        fundingKey: "cashapp",
        totalOwed: 30.00,
        totalInstallments: 4,
        installments: [
          { id: "ap_gc2_2", index: 2, total: 4, dueDate: "2027-01-03", amount: 10.00, paycheckId: "pc_jan1",  paid: false, isEstimate: false },
          { id: "ap_gc2_3", index: 3, total: 4, dueDate: "2027-01-17", amount: 10.00, paycheckId: "pc_jan15", paid: false, isEstimate: true },
          { id: "ap_gc2_4", index: 4, total: 4, dueDate: "2027-01-31", amount: 10.00, paycheckId: "pc_jan29", paid: false, isEstimate: true }
        ]
      },
      {
        id: "loan_afterpay_wmt_2027",
        service: "afterpay",
        serviceName: "Cash App Afterpay",
        title: "Walmart",
        store: "Walmart",
        fundingSource: "Cash App",
        fundingKey: "cashapp",
        totalOwed: 25.00,
        totalInstallments: 4,
        installments: [
          { id: "ap_wmt_3", index: 3, total: 4, dueDate: "2027-01-03", amount: 12.50, paycheckId: "pc_jan1",  paid: false, isEstimate: false },
          { id: "ap_wmt_4", index: 4, total: 4, dueDate: "2027-01-17", amount: 12.50, paycheckId: "pc_jan15", paid: false, isEstimate: true }
        ]
      }
    ]
  };
}

function loadSplitPayState() {
  try {
    const raw = window.localStorage.getItem(SPLITPAY_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.loans)) {
        const def = defaultSplitPayState();
        if (!parsed.serviceMeta) parsed.serviceMeta = def.serviceMeta;
        return parsed;
      }
    }
  } catch (e) {}
  return defaultSplitPayState();
}

let splitPayState = loadSplitPayState();
window.splitPayState = splitPayState;

let splitPayActiveFilter = "all"; // "all" | "sezzle" | "afterpay"
let activeSplitInstRef = null; // { loanId, instId }

function saveSplitPayState() {
  try {
    window.localStorage.setItem(SPLITPAY_STORAGE_KEY, JSON.stringify(splitPayState));
  } catch (e) {}
}
window.saveSplitPayState = saveSplitPayState;

function getLoanRemainingBalance(loan) {
  if (!loan || !Array.isArray(loan.installments)) return 0;
  return loan.installments
    .filter((ins) => ins && !ins.paid)
    .reduce((sum, ins) => sum + (Number(ins.amount) || 0), 0);
}

function getLoanTotalProjected(loan) {
  if (!loan || !Array.isArray(loan.installments)) return 0;
  return loan.installments.reduce((sum, ins) => sum + (Number(ins.amount) || 0), 0);
}

function getServiceRemainingTotal(serviceKey) {
  return (splitPayState.loans || [])
    .filter((l) => l && l.service === serviceKey)
    .reduce((sum, l) => sum + getLoanRemainingBalance(l), 0);
}

function getTotalSplitPayRemaining() {
  return (splitPayState.loans || []).reduce((sum, l) => sum + getLoanRemainingBalance(l), 0);
}

function getSplitExpenseId(loanId, instId) {
  return "sp_" + loanId + "_" + instId;
}

function buildSplitExpenseDisplayName(loan, ins) {
  if (loan.service === "sezzle") {
    return loan.title + " (" + ins.index + " of " + ins.total + ")";
  }
  return "Afterpay — " + loan.title + " (" + ins.index + " of " + ins.total + ")";
}

/**
 * Projects every Split-to-Pay installment into budgetState.expenses as a single source of truth.
 * Parent loans are NEVER added to budgetState.expenses -> ZERO double-counting.
 */
function syncSplitPayToBudgetExpenses() {
  if (typeof budgetState === "undefined" || !budgetState || !Array.isArray(budgetState.expenses)) return;
  const activeIds = new Set();

  (splitPayState.loans || []).forEach((loan) => {
    if (!loan || !Array.isArray(loan.installments)) return;
    loan.installments.forEach((ins) => {
      if (!ins) return;
      const expId = getSplitExpenseId(loan.id, ins.id);
      activeIds.add(expId);

      // Ensure paycheckId is valid
      const targetPcId = ins.paycheckId || findMatchingPaycheckIdForSplitDate(ins.dueDate);
      ins.paycheckId = targetPcId;

      const existing = budgetState.expenses.find((e) => e && e.id === expId);
      const dueShort = formatSplitIsoShort(ins.dueDate);
      const dispName = buildSplitExpenseDisplayName(loan, ins);
      const noteText = [
        loan.fundingSource,
        ins.index + " of " + ins.total,
        ins.isEstimate ? "Est. biweekly" : ""
      ].filter(Boolean).join(" • ");

      if (existing) {
        existing.name = dispName;
        existing.amount = Math.max(0, Number(ins.amount) || 0);
        existing.due = dueShort;
        existing.dueDate = ins.dueDate;
        existing.note = noteText;
        existing.cat = "bills";
        existing.isSplitPay = true;
        existing.splitLoanId = loan.id;
        existing.splitInstallmentId = ins.id;
        existing.splitService = loan.service;
        existing.splitFunding = loan.fundingSource;
        existing.splitFundingKey = loan.fundingKey || (loan.service === "sezzle" ? "pnc" : "cashapp");
        existing.splitIndex = ins.index;
        existing.splitTotal = ins.total;
        existing.splitEstimate = Boolean(ins.isEstimate);
        existing.store = loan.store || "";
        // Respect user moves & paid status synced from Budget
        existing.paycheckId = ins.paycheckId;
        existing.paid = Boolean(ins.paid);
      } else {
        budgetState.expenses.push({
          id: expId,
          emoji: "💳",
          name: dispName,
          amount: Math.max(0, Number(ins.amount) || 0),
          due: dueShort,
          dueDate: ins.dueDate,
          note: noteText,
          cat: "bills",
          paycheckId: targetPcId,
          paid: Boolean(ins.paid),
          isSplitPay: true,
          splitLoanId: loan.id,
          splitInstallmentId: ins.id,
          splitService: loan.service,
          splitFunding: loan.fundingSource,
          splitFundingKey: loan.fundingKey || (loan.service === "sezzle" ? "pnc" : "cashapp"),
          splitIndex: ins.index,
          splitTotal: ins.total,
          splitEstimate: Boolean(ins.isEstimate),
          store: loan.store || ""
        });
      }
    });
  });

  // Clean up orphaned split-pay expenses if a loan was deleted
  budgetState.expenses = budgetState.expenses.filter((e) => !e || !e.isSplitPay || activeIds.has(e.id));

  if (typeof saveBudgetState === "function") {
    try { window.localStorage.setItem(BUDGET_STORAGE_KEY, JSON.stringify(budgetState)); } catch (err) {}
  }
  syncSplitPayLaunchBadge();
}
window.syncSplitPayToBudgetExpenses = syncSplitPayToBudgetExpenses;

function onSplitPayExpensePaidChanged(loanId, instId, isPaid) {
  const loan = (splitPayState.loans || []).find((l) => l && l.id === loanId);
  if (!loan) return;
  const ins = (loan.installments || []).find((i) => i && i.id === instId);
  if (!ins) return;
  ins.paid = Boolean(isPaid);
  ins.paidAt = ins.paid ? new Date().toISOString() : null;
  saveSplitPayState();
  syncSplitPayLaunchBadge();
  const modal = document.getElementById("splitPayModal");
  if (modal && !modal.classList.contains("hidden")) renderSplitPayModal();
}
window.onSplitPayExpensePaidChanged = onSplitPayExpensePaidChanged;

function onSplitPayExpenseMovedCheck(loanId, instId, nextPcId) {
  const loan = (splitPayState.loans || []).find((l) => l && l.id === loanId);
  if (!loan) return;
  const ins = (loan.installments || []).find((i) => i && i.id === instId);
  if (!ins) return;
  ins.paycheckId = nextPcId;
  saveSplitPayState();
  syncSplitPayToBudgetExpenses();
  if (typeof renderBudgetScreen === "function") renderBudgetScreen();
  if (typeof renderBudgetMonthCal === "function") renderBudgetMonthCal();
  if (typeof renderBudgetAnalyzer === "function" && typeof activeScreen !== "undefined" && activeScreen === "analyzer") {
    renderBudgetAnalyzer();
  }
  const modal = document.getElementById("splitPayModal");
  if (modal && !modal.classList.contains("hidden")) renderSplitPayModal();
}
window.onSplitPayExpenseMovedCheck = onSplitPayExpenseMovedCheck;

function onSplitPayExpenseDueDateChanged(loanId, instId, nextIso) {
  if (!nextIso || !/^\d{4}-\d{2}-\d{2}$/.test(nextIso)) return;
  const loan = (splitPayState.loans || []).find((l) => l && l.id === loanId);
  if (!loan) return;
  const ins = (loan.installments || []).find((i) => i && i.id === instId);
  if (!ins) return;
  ins.dueDate = nextIso;
  saveSplitPayState();
  syncSplitPayToBudgetExpenses();
  if (typeof renderBudgetScreen === "function") renderBudgetScreen();
  if (typeof renderBudgetMonthCal === "function") renderBudgetMonthCal();
  if (typeof renderBudgetAnalyzer === "function" && typeof activeScreen !== "undefined" && activeScreen === "analyzer") {
    renderBudgetAnalyzer();
  }
  const spModal = document.getElementById("splitPayModal");
  if (spModal && !spModal.classList.contains("hidden")) renderSplitPayModal();
}
window.onSplitPayExpenseDueDateChanged = onSplitPayExpenseDueDateChanged;

function syncSplitPayLaunchBadge() {
  const badge = document.getElementById("splitPayLaunchBadge");
  if (!badge) return;
  const rem = getTotalSplitPayRemaining();
  badge.textContent = "$" + rem.toFixed(2);
}
window.syncSplitPayLaunchBadge = syncSplitPayLaunchBadge;

function getPaycheckDisplayName(pcId) {
  if (typeof budgetState === "undefined" || !budgetState || !Array.isArray(budgetState.paychecks)) return pcId || "Unassigned";
  const pc = budgetState.paychecks.find((p) => p && p.id === pcId);
  return pc ? (pc.name + " Check") : (pcId || "Unassigned");
}

function getNextUpcomingInstallment() {
  const all = [];
  (splitPayState.loans || []).forEach((l) => {
    (l.installments || []).forEach((ins) => {
      if (ins && !ins.paid) all.push({ loan: l, ins });
    });
  });
  all.sort((a, b) => String(a.ins.dueDate || "").localeCompare(String(b.ins.dueDate || "")));
  return all[0] || null;
}

function renderSplitPayModal() {
  const body = document.getElementById("splitPayModalBody");
  if (!body) return;

  const szRem = getServiceRemainingTotal("sezzle");
  const apRem = getServiceRemainingTotal("afterpay");
  const totalRem = szRem + apRem;
  const nextItem = getNextUpcomingInstallment();

  const kpiTotal = document.getElementById("spKpiTotal");
  const kpiCount = document.getElementById("spKpiCount");
  const kpiNext = document.getElementById("spKpiNext");
  if (kpiTotal) kpiTotal.textContent = "$" + totalRem.toFixed(2);
  if (kpiCount) kpiCount.textContent = String((splitPayState.loans || []).length);
  if (kpiNext) {
    kpiNext.textContent = nextItem ? (formatSplitIsoShort(nextItem.ins.dueDate) + " • $" + Number(nextItem.ins.amount).toFixed(2)) : "All Paid";
  }

  document.querySelectorAll(".sp-filter-pill").forEach((btn) => {
    btn.classList.toggle("is-active", btn.dataset.spFilter === splitPayActiveFilter);
  });

  body.innerHTML = "";

  // Render Sezzle Group
  if (splitPayActiveFilter === "all" || splitPayActiveFilter === "sezzle") {
    const szLoans = (splitPayState.loans || []).filter((l) => l && l.service === "sezzle");
    if (szLoans.length) {
      const card = document.createElement("div");
      card.className = "sp-service-card is-sezzle";
      const meta = (splitPayState.serviceMeta && splitPayState.serviceMeta.sezzle) || {};
      const spPower = Number(meta.spendingPower || 170).toFixed(2);

      const head = document.createElement("div");
      head.className = "sp-service-head";
      const headLeft = document.createElement("div");
      headLeft.className = "sp-service-head-left";
      headLeft.appendChild(buildFixedLogoBox(SPLIT_COMPANY_LOGOS.sezzle, "Sezzle", 30));
      const titleWrap = document.createElement("div");
      titleWrap.className = "sp-service-title-wrap";
      titleWrap.innerHTML =
        '<div class="sp-service-name">Sezzle <span class="sp-tag-sub">SezzleCash</span></div>' +
        '<div class="sp-service-sub">Spending Power: <strong>$' + spPower + '</strong> • Funding: <span class="sp-fund-badge is-pnc">PNC ••4689</span></div>';
      headLeft.appendChild(titleWrap);
      const headRight = document.createElement("div");
      headRight.className = "sp-service-amt";
      headRight.innerHTML = '<div class="sp-amt-big">$' + szRem.toFixed(2) + '</div><div class="sp-amt-lbl">remaining</div>';
      head.append(headLeft, headRight);
      card.appendChild(head);

      szLoans.forEach((loan) => card.appendChild(buildLoanBlockEl(loan)));
      body.appendChild(card);
    }
  }

  // Render Cash App Afterpay Group
  if (splitPayActiveFilter === "all" || splitPayActiveFilter === "afterpay") {
    const apLoans = (splitPayState.loans || []).filter((l) => l && l.service === "afterpay");
    if (apLoans.length) {
      const card = document.createElement("div");
      card.className = "sp-service-card is-afterpay";
      const meta = (splitPayState.serviceMeta && splitPayState.serviceMeta.afterpay) || {};
      const dispBal = Number(meta.displayedBalance != null ? meta.displayedBalance : 70.61);
      const avail = Number(meta.availableOnline != null ? meta.availableOnline : 54.39);
      const jan3Sum = apLoans.reduce((s, l) => {
        return s + (l.installments || []).filter((i) => i.dueDate === "2027-01-03" && !i.paid).reduce((a, b) => a + (Number(b.amount) || 0), 0);
      }, 0);

      const head = document.createElement("div");
      head.className = "sp-service-head";
      const headLeft = document.createElement("div");
      headLeft.className = "sp-service-head-left";
      headLeft.appendChild(buildFixedLogoBox(SPLIT_COMPANY_LOGOS.afterpay, "Cash App Afterpay", 30));
      const titleWrap = document.createElement("div");
      titleWrap.className = "sp-service-title-wrap";
      titleWrap.innerHTML =
        '<div class="sp-service-name">Cash App Afterpay</div>' +
        '<div class="sp-service-sub">Available online: <strong>$' + avail.toFixed(2) + '</strong> • Funding: <span class="sp-fund-badge is-cashapp">Cash App</span></div>';
      headLeft.appendChild(titleWrap);
      const headRight = document.createElement("div");
      headRight.className = "sp-service-amt";
      headRight.innerHTML = '<div class="sp-amt-big">$' + dispBal.toFixed(2) + '</div><div class="sp-amt-lbl">displayed bal.</div>';
      head.append(headLeft, headRight);
      card.appendChild(head);

      const noteBanner = document.createElement("div");
      noteBanner.className = "sp-reconcile-note";
      noteBanner.innerHTML =
        '<span>Due Jan 3 subtotal: <strong>$' + jan3Sum.toFixed(2) + '</strong> • Projected remaining: <strong>$' + apRem.toFixed(2) + '</strong></span>' +
        '<span class="sp-reconcile-hint">Displayed balance is $' + dispBal.toFixed(2) + ' (tap any installment to edit)</span>';
      card.appendChild(noteBanner);

      apLoans.forEach((loan) => card.appendChild(buildLoanBlockEl(loan)));
      body.appendChild(card);
    }
  }
}

function buildLoanBlockEl(loan) {
  const wrap = document.createElement("div");
  wrap.className = "sp-loan-block";

  const totalProj = getLoanTotalProjected(loan);
  const rem = getLoanRemainingBalance(loan);
  const paidAmt = Math.max(0, totalProj - rem);
  const pct = totalProj > 0 ? Math.min(100, Math.round((paidAmt / totalProj) * 100)) : 0;
  const paidCnt = (loan.installments || []).filter((i) => i.paid).length;
  const totCnt = (loan.installments || []).length;

  const lHead = document.createElement("div");
  lHead.className = "sp-loan-head";
  const lLeft = document.createElement("div");
  lLeft.className = "sp-loan-head-left";
  const storeLogo = getBudgetCompanyLogoMeta({ name: loan.title, store: loan.store, splitService: loan.service });
  lLeft.appendChild(buildFixedLogoBox(storeLogo || SPLIT_COMPANY_LOGOS[loan.service], loan.title, 22));
  const lTitle = document.createElement("span");
  lTitle.className = "sp-loan-title";
  lTitle.textContent = loan.title;
  lLeft.appendChild(lTitle);

  const lRight = document.createElement("div");
  lRight.className = "sp-loan-bal";
  lRight.innerHTML = '<span>$' + rem.toFixed(2) + ' left</span> <span class="sp-loan-cnt">(' + paidCnt + '/' + totCnt + ' paid)</span>';
  lHead.append(lLeft, lRight);
  wrap.appendChild(lHead);

  const barWrap = document.createElement("div");
  barWrap.className = "sp-prog-track";
  const barFill = document.createElement("div");
  barFill.className = "sp-prog-fill " + (loan.service === "afterpay" ? "is-cashapp" : "is-pnc");
  barFill.style.width = pct + "%";
  barWrap.appendChild(barFill);
  wrap.appendChild(barWrap);

  const list = document.createElement("div");
  list.className = "sp-inst-list";
  (loan.installments || []).forEach((ins) => {
    const row = document.createElement("button");
    row.type = "button";
    row.className = "sp-inst-row" + (ins.paid ? " is-paid" : "");
    const checkDot = document.createElement("span");
    checkDot.className = "sp-inst-check";
    checkDot.textContent = ins.paid ? "✓" : "";

    const info = document.createElement("div");
    info.className = "sp-inst-info";
    const topLine = document.createElement("div");
    topLine.className = "sp-inst-top";
    topLine.innerHTML =
      '<span class="sp-inst-step">' + ins.index + ' of ' + ins.total + '</span>' +
      '<span class="sp-inst-date">' + formatSplitIsoFull(ins.dueDate) + '</span>' +
      (ins.isEstimate ? '<span class="sp-est-pill">Est.</span>' : '');
    const subLine = document.createElement("div");
    subLine.className = "sp-inst-sub";
    subLine.textContent = "Check: " + getPaycheckDisplayName(ins.paycheckId);
    info.append(topLine, subLine);

    const amt = document.createElement("span");
    amt.className = "sp-inst-amt";
    amt.textContent = "$" + (Number(ins.amount) || 0).toFixed(2);

    row.append(checkDot, info, amt);
    row.addEventListener("click", () => openSplitInstallmentModal(loan.id, ins.id));
    list.appendChild(row);
  });
  wrap.appendChild(list);
  return wrap;
}

function openSplitPayModal() {
  const modal = document.getElementById("splitPayModal");
  if (!modal) return;
  renderSplitPayModal();
  modal.classList.remove("hidden");
  modal.setAttribute("aria-hidden", "false");
}
window.openSplitPayModal = openSplitPayModal;

function closeSplitPayModal() {
  const modal = document.getElementById("splitPayModal");
  if (!modal) return;
  modal.classList.add("hidden");
  modal.setAttribute("aria-hidden", "true");
}
window.closeSplitPayModal = closeSplitPayModal;

function openSplitInstallmentModal(loanId, instId) {
  const loan = (splitPayState.loans || []).find((l) => l && l.id === loanId);
  if (!loan) return;
  const ins = (loan.installments || []).find((i) => i && i.id === instId);
  if (!ins) return;
  activeSplitInstRef = { loanId, instId };

  const modal = document.getElementById("splitInstModal");
  if (!modal) return;

  const logoHost = document.getElementById("spInstLogoHost");
  if (logoHost) {
    logoHost.innerHTML = "";
    const meta = getBudgetCompanyLogoMeta({ name: loan.title, store: loan.store, splitService: loan.service }) || SPLIT_COMPANY_LOGOS[loan.service];
    logoHost.appendChild(buildFixedLogoBox(meta, loan.title, 34));
  }
  const titleEl = document.getElementById("spInstTitle");
  if (titleEl) titleEl.textContent = loan.title + " — " + ins.index + " of " + ins.total;
  const subEl = document.getElementById("spInstServiceSub");
  if (subEl) subEl.textContent = loan.serviceName;

  const dueInput = document.getElementById("spInstDueDateInput");
  if (dueInput) {
    dueInput.value = (ins.dueDate && /^\d{4}-\d{2}-\d{2}$/.test(ins.dueDate)) ? ins.dueDate : "";
    if (typeof window.getBudgetDateWindowBounds === "function") {
      const _spB = window.getBudgetDateWindowBounds();
      if (_spB.min) dueInput.min = _spB.min;
      if (_spB.max) dueInput.max = _spB.max;
    }
  }
  const stepEl = document.getElementById("spInstStep");
  if (stepEl) stepEl.textContent = ins.index + " of " + ins.total + (ins.isEstimate ? " (Editable Est.)" : "");
  const remEl = document.getElementById("spInstRemBal");
  if (remEl) remEl.textContent = "$" + getLoanRemainingBalance(loan).toFixed(2);
  const fundEl = document.getElementById("spInstFunding");
  if (fundEl) {
    fundEl.textContent = loan.fundingSource;
    fundEl.className = "sp-fund-badge " + (loan.fundingKey === "cashapp" || loan.service === "afterpay" ? "is-cashapp" : "is-pnc");
  }
  const checkLbl = document.getElementById("spInstCheckName");
  if (checkLbl) checkLbl.textContent = getPaycheckDisplayName(ins.paycheckId);

  const amtInput = document.getElementById("spInstAmtInput");
  if (amtInput) amtInput.value = (Number(ins.amount) || 0).toFixed(2);

  const sel = document.getElementById("spInstMoveSelect");
  if (sel && typeof budgetState !== "undefined" && budgetState && Array.isArray(budgetState.paychecks)) {
    sel.innerHTML = "";
    budgetState.paychecks.forEach((pc) => {
      const opt = document.createElement("option");
      opt.value = pc.id;
      opt.textContent = pc.name + " Check";
      if (pc.id === ins.paycheckId) opt.selected = true;
      sel.appendChild(opt);
    });
  }

  const paidBtn = document.getElementById("spInstTogglePaidBtn");
  if (paidBtn) {
    paidBtn.textContent = ins.paid ? "✓ Paid — Mark Unpaid" : "Mark Paid";
    paidBtn.classList.toggle("is-paid", Boolean(ins.paid));
  }

  modal.classList.remove("hidden");
  modal.setAttribute("aria-hidden", "false");
}
window.openSplitInstallmentModal = openSplitInstallmentModal;

function closeSplitInstallmentModal() {
  const modal = document.getElementById("splitInstModal");
  if (!modal) return;
  modal.classList.add("hidden");
  modal.setAttribute("aria-hidden", "true");
  activeSplitInstRef = null;
}
window.closeSplitInstallmentModal = closeSplitInstallmentModal;

function bindSplitPayUIOnce() {
  const launchBtn = document.getElementById("splitPayLaunchBtn");
  if (launchBtn) launchBtn.addEventListener("click", openSplitPayModal);

  const closeBtn = document.getElementById("splitPayCloseBtn");
  if (closeBtn) closeBtn.addEventListener("click", closeSplitPayModal);
  const modal = document.getElementById("splitPayModal");
  if (modal) {
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeSplitPayModal();
    });
  }

  document.querySelectorAll(".sp-filter-pill").forEach((btn) => {
    btn.addEventListener("click", () => {
      splitPayActiveFilter = btn.dataset.spFilter || "all";
      renderSplitPayModal();
    });
  });

  // + Add Split Plan toggle & submit
  const addToggle = document.getElementById("spAddPlanToggleBtn");
  const addForm = document.getElementById("spAddPlanForm");
  if (addToggle && addForm) {
    addToggle.addEventListener("click", () => {
      addForm.classList.toggle("hidden");
    });
    const cancelBtn = document.getElementById("spAddPlanCancelBtn");
    if (cancelBtn) cancelBtn.addEventListener("click", () => addForm.classList.add("hidden"));

    addForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const service = document.getElementById("spNewService").value || "sezzle";
      const title = (document.getElementById("spNewTitle").value || "").trim() || "Split Plan";
      const total = Math.max(0, Number(document.getElementById("spNewTotal").value) || 0);
      const count = Math.max(1, Math.min(24, parseInt(document.getElementById("spNewCount").value, 10) || 4));
      const firstDate = document.getElementById("spNewFirstDate").value || "2027-01-05";
      const freq = document.getElementById("spNewFreq").value || "biweekly";
      const fundingSel = document.getElementById("spNewFunding").value || (service === "afterpay" ? "cashapp" : "pnc");
      if (total <= 0) return;

      const loanId = "loan_custom_" + Date.now();
      const stepDays = freq === "weekly" ? 7 : (freq === "monthly" ? 30 : 14);
      const perInst = Math.floor((total / count) * 100) / 100;
      const installments = [];
      let running = 0;
      for (let i = 1; i <= count; i++) {
        const amt = i === count ? Math.round((total - running) * 100) / 100 : perInst;
        running += amt;
        const dd = i === 1 ? firstDate : addDaysIso(firstDate, stepDays * (i - 1));
        installments.push({
          id: "inst_" + i + "_" + Date.now(),
          index: i,
          total: count,
          dueDate: dd,
          amount: amt,
          paycheckId: findMatchingPaycheckIdForSplitDate(dd),
          paid: false,
          isEstimate: false
        });
      }
      splitPayState.loans.push({
        id: loanId,
        service,
        serviceName: service === "afterpay" ? "Cash App Afterpay" : (service === "sezzle" ? "Sezzle (SezzleCash)" : "Pay Later"),
        title,
        store: title,
        fundingSource: fundingSel === "cashapp" ? "Cash App" : "PNC ••4689",
        fundingKey: fundingSel,
        totalOwed: total,
        totalInstallments: count,
        installments
      });
      saveSplitPayState();
      syncSplitPayToBudgetExpenses();
      if (typeof renderBudgetScreen === "function") renderBudgetScreen();
      if (typeof renderBudgetMonthCal === "function") renderBudgetMonthCal();
      addForm.reset();
      addForm.classList.add("hidden");
      renderSplitPayModal();
    });
  }

  // Installment Detail Pop-up bindings
  const instClose = document.getElementById("spInstCloseBtn");
  if (instClose) instClose.addEventListener("click", closeSplitInstallmentModal);
  const instModal = document.getElementById("splitInstModal");
  if (instModal) {
    instModal.addEventListener("click", (e) => {
      if (e.target === instModal) closeSplitInstallmentModal();
    });
  }

  const paidBtn = document.getElementById("spInstTogglePaidBtn");
  if (paidBtn) {
    paidBtn.addEventListener("click", () => {
      if (!activeSplitInstRef) return;
      const loan = (splitPayState.loans || []).find((l) => l && l.id === activeSplitInstRef.loanId);
      const ins = loan && (loan.installments || []).find((i) => i && i.id === activeSplitInstRef.instId);
      if (!loan || !ins) return;
      ins.paid = !ins.paid;
      ins.paidAt = ins.paid ? new Date().toISOString() : null;
      saveSplitPayState();
      syncSplitPayToBudgetExpenses();
      if (typeof renderBudgetScreen === "function") renderBudgetScreen();
      if (typeof renderBudgetMonthCal === "function") renderBudgetMonthCal();
      openSplitInstallmentModal(loan.id, ins.id);
      const spModal = document.getElementById("splitPayModal");
      if (spModal && !spModal.classList.contains("hidden")) renderSplitPayModal();
    });
  }

  const spDueIn = document.getElementById("spInstDueDateInput");
  if (spDueIn) {
    spDueIn.addEventListener("change", () => {
      if (!activeSplitInstRef || !spDueIn.value) return;
      onSplitPayExpenseDueDateChanged(activeSplitInstRef.loanId, activeSplitInstRef.instId, spDueIn.value);
    });
  }

  const moveSel = document.getElementById("spInstMoveSelect");
  if (moveSel) {
    moveSel.addEventListener("change", () => {
      if (!activeSplitInstRef) return;
      onSplitPayExpenseMovedCheck(activeSplitInstRef.loanId, activeSplitInstRef.instId, moveSel.value);
      const checkLbl = document.getElementById("spInstCheckName");
      if (checkLbl) checkLbl.textContent = getPaycheckDisplayName(moveSel.value);
    });
  }

  const saveAmtBtn = document.getElementById("spInstSaveAmtBtn");
  const amtInput = document.getElementById("spInstAmtInput");
  if (saveAmtBtn && amtInput) {
    saveAmtBtn.addEventListener("click", () => {
      if (!activeSplitInstRef) return;
      const loan = (splitPayState.loans || []).find((l) => l && l.id === activeSplitInstRef.loanId);
      const ins = loan && (loan.installments || []).find((i) => i && i.id === activeSplitInstRef.instId);
      if (!loan || !ins) return;
      ins.amount = Math.max(0, Number(amtInput.value) || 0);
      saveSplitPayState();
      syncSplitPayToBudgetExpenses();
      if (typeof renderBudgetScreen === "function") renderBudgetScreen();
      if (typeof renderBudgetMonthCal === "function") renderBudgetMonthCal();
      openSplitInstallmentModal(loan.id, ins.id);
      const spModal = document.getElementById("splitPayModal");
      if (spModal && !spModal.classList.contains("hidden")) renderSplitPayModal();
    });
  }
}

document.addEventListener("DOMContentLoaded", () => {
  syncSplitPayToBudgetExpenses();
  bindSplitPayUIOnce();
  syncSplitPayLaunchBadge();
});
// Also run immediately if DOM is already loaded
if (document.readyState !== "loading") {
  syncSplitPayToBudgetExpenses();
  bindSplitPayUIOnce();
  syncSplitPayLaunchBadge();
}
