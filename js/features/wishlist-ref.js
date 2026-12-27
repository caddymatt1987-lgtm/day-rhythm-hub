/* Day Rhythm Hub v4.6.0 — Shopping Wishlist & Reference Module */
"use strict";

// =======================================================================
// SHOPPING / WISHLIST SUB-VIEW (localStorage: day_rhythm_wishlist_v1)
// =======================================================================
const WISHLIST_STORAGE_KEY = "day_rhythm_wishlist_v1";
const WISHLIST_CUSTOM_CATS_KEY = "day_rhythm_wishlist_custom_cats_v1";
const WISHLIST_MIGRATION_V420_KEY = "day_rhythm_wishlist_abstract_v420";
const WISHLIST_CATS = [
  { key: "groceries", label: "Groceries" },
  { key: "home_personal", label: "Home & Personal" },
  { key: "general_wants", label: "General Wants" }
];
function loadCustomWishlistCats() {
  try {
    const raw = window.localStorage.getItem(WISHLIST_CUSTOM_CATS_KEY);
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr.filter((c) => c && c.key && c.label) : [];
  } catch (err) { return []; }
}
let customWishlistCats = loadCustomWishlistCats();
function saveCustomWishlistCats() {
  try { window.localStorage.setItem(WISHLIST_CUSTOM_CATS_KEY, JSON.stringify(customWishlistCats)); } catch (err) {}
}
function getAllWishlistCats() {
  const seen = new Set();
  const out = [];
  [...WISHLIST_CATS, ...customWishlistCats].forEach((c) => {
    if (c && c.key && !seen.has(c.key)) {
      seen.add(c.key);
      out.push(c);
    }
  });
  return out;
}

const DEFAULT_WISHLIST = [
  // Abstract / Non-Hobby Wants Only (hobby items moved to Side Quests in v4.2.0)
  { id: "w_31", emoji: "🥤", name: "Dirty Soda Supplies", price: 0, note: "", cat: "groceries", prio: "low", checked: false },
  { id: "w_32", emoji: "👕", name: "Citi Trends", price: 0, note: "", cat: "home_personal", prio: "low", checked: false }
];

function loadWishlistState() {
  try {
    const raw = window.localStorage.getItem(WISHLIST_STORAGE_KEY);
    if (!raw) return DEFAULT_WISHLIST.map((i) => ({ ...i }));
    const p = JSON.parse(raw);
    return Array.isArray(p) ? p : DEFAULT_WISHLIST.map((i) => ({ ...i }));
  } catch (err) {
    return DEFAULT_WISHLIST.map((i) => ({ ...i }));
  }
}

let wishlistItems = loadWishlistState();
const wishlistContainer = document.getElementById("wishlistContainer");
const wishlistCountBadge = document.getElementById("wishlistCountBadge");
const wishlistAddForm = document.getElementById("wishlistAddForm");
const wishAddName = document.getElementById("wishAddName");
const wishAddPrice = document.getElementById("wishAddPrice");
const wishAddNote = document.getElementById("wishAddNote");
const wishAddCat = document.getElementById("wishAddCat");

// v4.2.0 migration: remove moved hobby items (car_* & animals) from saved Wishlist once
(function migrateWishlistToAbstractV420() {
  try {
    if (window.localStorage.getItem(WISHLIST_MIGRATION_V420_KEY)) return;
    const movedHobbyCats = new Set(["car_interior", "car_bagging", "car_quick", "car_future", "animals"]);
    const before = wishlistItems.length;
    wishlistItems = wishlistItems.filter((w) => w && !movedHobbyCats.has(w.cat));
    if (wishlistItems.length !== before) {
      window.localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlistItems));
    }
    window.localStorage.setItem(WISHLIST_MIGRATION_V420_KEY, "1");
  } catch (err) {}
})();

function populateWishlistCatSelect(selEl, selectedKey) {
  if (!selEl) return;
  const prev = selectedKey || selEl.value;
  selEl.innerHTML = "";
  getAllWishlistCats().forEach((c) => {
    const o = document.createElement("option");
    o.value = c.key;
    o.textContent = c.label;
    if (c.key === prev) o.selected = true;
    selEl.appendChild(o);
  });
}
populateWishlistCatSelect(wishAddCat);

window.createWishlistSubcategory = function createWishlistSubcategory(rawLabel) {
  const label = String(rawLabel || "").trim();
  if (!label) return null;
  const all = getAllWishlistCats();
  const existing = all.find((c) => c.label.toLowerCase() === label.toLowerCase());
  if (existing) {
    populateWishlistCatSelect(wishAddCat, existing.key);
    return existing;
  }
  const slug = "custom_" + label.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "").slice(0, 28) + "_" + Date.now().toString(36).slice(-3);
  const catObj = { key: slug, label };
  customWishlistCats.push(catObj);
  saveCustomWishlistCats();
  populateWishlistCatSelect(wishAddCat, catObj.key);
  renderWishlist();
  return catObj;
};

(function bindWishlistSubcatUI() {
  const openBtn = document.getElementById("wishlistAddSubcatBtn");
  const inlineBox = document.getElementById("wishlistSubcatInline");
  const inp = document.getElementById("wishlistSubcatInput");
  const saveBtn = document.getElementById("wishlistSubcatSaveBtn");
  const cancelBtn = document.getElementById("wishlistSubcatCancelBtn");
  if (!openBtn || !inlineBox || !inp || !saveBtn || !cancelBtn) return;
  const closeBox = () => {
    inlineBox.classList.add("hidden");
    openBtn.classList.remove("hidden");
    inp.value = "";
  };
  openBtn.addEventListener("click", () => {
    openBtn.classList.add("hidden");
    inlineBox.classList.remove("hidden");
    setTimeout(() => inp.focus(), 10);
  });
  cancelBtn.addEventListener("click", closeBox);
  const doAdd = () => {
    const val = inp.value.trim();
    if (!val) return;
    const created = window.createWishlistSubcategory(val);
    closeBox();
    if (created && typeof showMoveToast === "function") {
      showMoveToast('Added Wishlist subcategory "' + created.label + '"');
    }
  };
  saveBtn.addEventListener("click", doAdd);
  inp.addEventListener("keydown", (ev) => {
    if (ev.key === "Enter") { ev.preventDefault(); doAdd(); }
    if (ev.key === "Escape") { ev.preventDefault(); closeBox(); }
  });
})();

function saveWishlist() {
  try { window.localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlistItems)); } catch (err) {}
}

function cyclePriority(p) {
  if (p === "high") return "med";
  if (p === "med") return "low";
  return "high";
}

function renderWishlist() {
  wishlistCountBadge.textContent = String(wishlistItems.filter((w) => !w.checked).length);
  if (typeof renderRefFutureParts === "function") renderRefFutureParts();
  wishlistContainer.innerHTML = "";

  getAllWishlistCats().forEach((cat) => {
    const list = wishlistItems.filter((w) => w.cat === cat.key);
    const isCustomCat = customWishlistCats.some((c) => c.key === cat.key);
    if (!list.length && !isCustomCat) return;
    const sub = list.reduce((s, w) => s + (Number(w.price) || 0), 0);
    const hdr = document.createElement("div");
    hdr.className = "group-header";
    hdr.style.listStyle = "none";
    hdr.innerHTML = "<span>" + cat.label + '</span><span class="group-sub">' + list.length + " items" + (sub > 0 ? " • " + fmtMoney(sub) : "") + "</span>";
    wishlistContainer.appendChild(hdr);

    list.forEach((w) => {
      const row = document.createElement("div");
      row.className = "expense-row" + (w.checked ? " is-paid" : "");

      const chkBtn = document.createElement("button");
      chkBtn.type = "button"; chkBtn.className = "expense-paid-btn";
      chkBtn.textContent = w.checked ? "✓" : "";
      chkBtn.addEventListener("click", () => {
        w.checked = !w.checked;
        saveWishlist();
        row.classList.toggle("is-paid", w.checked);
        chkBtn.textContent = w.checked ? "✓" : "";
        wishlistCountBadge.textContent = String(wishlistItems.filter((x) => !x.checked).length);
        if (w.checked) triggerGlobalEmojiCheckAnim(row, w.emoji || "🛍️");
      });

      const emojiWrap = document.createElement("span");
      emojiWrap.className = "item-emoji";
      emojiWrap.style.width = "26px"; emojiWrap.style.height = "26px";
      const emojiGlyph = document.createElement("span");
      emojiGlyph.className = "item-emoji-glyph";
      emojiGlyph.textContent = w.emoji || "🛍️";
      emojiWrap.appendChild(emojiGlyph);

      const info = document.createElement("div");
      info.className = "expense-info";
      const nameEl = document.createElement("span");
      nameEl.className = "expense-name";
      nameEl.textContent = w.name;
      const metaEl = document.createElement("span");
      metaEl.className = "expense-meta";
      metaEl.textContent = (w.price > 0 ? fmtMoney(w.price) : "No est. price") + (w.note ? " • " + w.note : "");
      info.append(nameEl, metaEl);

      const prioBtn = document.createElement("button");
      prioBtn.type = "button";
      const pr = w.prio || "med";
      prioBtn.className = "priority-pill prio-" + pr;
      prioBtn.textContent = pr.toUpperCase();
      prioBtn.title = "Tap to cycle priority (High / Med / Low)";
      prioBtn.addEventListener("click", () => {
        w.prio = cyclePriority(w.prio || "med");
        saveWishlist();
        renderWishlist();
      });

      const controls = document.createElement("div");
      controls.className = "expense-controls";
      controls.appendChild(prioBtn);

      if (w.price > 0) {
        const sel = document.createElement("select");
        sel.className = "expense-assign-select";
        sel.setAttribute("aria-label", "Assign " + w.name + " to paycheck");
        const o0 = document.createElement("option");
        o0.value = ""; o0.textContent = "Assign to Check…";
        sel.appendChild(o0);
        budgetState.paychecks.forEach((pc) => {
          const o = document.createElement("option");
          o.value = pc.id; o.textContent = "→ " + pc.name;
          sel.appendChild(o);
        });
        sel.addEventListener("change", () => {
          const targetId = sel.value;
          if (!targetId) return;
          const pc = budgetState.paychecks.find((p) => p.id === targetId);
          budgetState.expenses.push({
            id: "ex_w_" + Date.now(),
            emoji: w.emoji || "🛍️",
            name: w.name + (w.note ? " (" + w.note + ")" : ""),
            amount: Number(w.price),
            due: "From Wishlist",
            paycheckId: targetId,
            paid: false
          });
          wishlistItems = wishlistItems.filter((x) => x.id !== w.id);
          saveWishlist();
          saveBudgetState();
          renderWishlist();
          renderBudgetScreen();
          showActionToast('Moved "' + w.name + '" (' + fmtMoney(w.price) + ") → " + (pc ? pc.name : "Paycheck"), null, null);
        });
        controls.appendChild(sel);
      }

      const delBtn = document.createElement("button");
      delBtn.type = "button"; delBtn.className = "icon-mini-btn danger"; delBtn.textContent = "×";
      delBtn.addEventListener("click", () => {
        if (typeof pushToRecycleBin === "function") {
          pushToRecycleBin({
            kind: "wishlist",
            title: w.name || "Wishlist Item",
            originLabel: "Budget • Wishlist",
            payload: w,
            meta: {}
          });
        }
        wishlistItems = wishlistItems.filter((x) => x.id !== w.id);
        saveWishlist();
        renderWishlist();
      });
      controls.appendChild(delBtn);

      row.append(chkBtn, emojiWrap, info, controls);
      wishlistContainer.appendChild(row);
    });
  });
}

wishlistAddForm.addEventListener("submit", (ev) => {
  ev.preventDefault();
  const name = wishAddName.value.trim();
  if (!name) return;
  wishlistItems.push({
    id: "w_" + Date.now(),
    emoji: autoContextEmoji(name, "🛍️"),
    name,
    price: Math.max(0, Number(wishAddPrice.value) || 0),
    note: wishAddNote.value.trim(),
    cat: wishAddCat.value || "car_interior",
    prio: "med",
    checked: false
  });
  saveWishlist();
  wishAddName.value = ""; wishAddPrice.value = ""; wishAddNote.value = "";
  renderWishlist();
});

// =======================================================================
// REFERENCE MODULE (localStorage: day_rhythm_ref_v1)
// =======================================================================
const REF_STORAGE_KEY = "day_rhythm_ref_v1";
const REF_CATEGORIES = [
  { key: "southern_rap", label: "Music — Southern Rap" },
  { key: "new_jack", label: "Music — New Jack" },
  { key: "emulators", label: "Emulators" },
  { key: "shows_movies", label: "Shows / Movies" }
];

const DEFAULT_REFS = [
  // Music — Southern Rap (4 pre-checked)
  { id: "r_sr1", emoji: "🎤", text: "RNB.FOEMOB", cat: "southern_rap", checked: true },
  { id: "r_sr2", emoji: "🎤", text: "Quiet Money Dot", cat: "southern_rap", checked: true },
  { id: "r_sr3", emoji: "🎤", text: "Big Tony", cat: "southern_rap", checked: true },
  { id: "r_sr4", emoji: "🎤", text: "BigWalkDog", cat: "southern_rap", checked: true },
  { id: "r_sr5", emoji: "🎧", text: "Pimp C & Bushwick Bill's Sons", cat: "southern_rap", checked: false },
  { id: "r_sr6", emoji: "👑", text: "Pimp C (Solo)", cat: "southern_rap", checked: false },
  { id: "r_sr7", emoji: "💿", text: "Lil Keke", cat: "southern_rap", checked: false },
  { id: "r_sr8", emoji: "🔥", text: "Wacotron", cat: "southern_rap", checked: false },
  { id: "r_sr9", emoji: "⭐", text: "G Herbo*", cat: "southern_rap", checked: false },
  { id: "r_sr10", emoji: "🎶", text: "Big Baby Flava", cat: "southern_rap", checked: false },
  { id: "r_sr11", emoji: "💵", text: "Bankroll Freddie", cat: "southern_rap", checked: false },
  { id: "r_sr12", emoji: "🎵", text: "Tstead", cat: "southern_rap", checked: false },
  { id: "r_sr13", emoji: "🎙️", text: "DaBaby", cat: "southern_rap", checked: false },
  { id: "r_sr14", emoji: "🔊", text: "EST Gee", cat: "southern_rap", checked: false },
  { id: "r_sr15", emoji: "💎", text: "Chucky Trill", cat: "southern_rap", checked: false },
  { id: "r_sr16", emoji: "🎧", text: "Trapboy Freddy", cat: "southern_rap", checked: false },
  // Music — New Jack
  { id: "r_nj1", emoji: "🎹", text: "Portrait", cat: "new_jack", checked: false },
  { id: "r_nj2", emoji: "🎷", text: "Big Bub", cat: "new_jack", checked: false },
  { id: "r_nj3", emoji: "🕺", text: "II D'Xtreme", cat: "new_jack", checked: false },
  { id: "r_nj4", emoji: "🎼", text: "Lo-Key?", cat: "new_jack", checked: false },
  { id: "r_nj5", emoji: "🎤", text: "Keith Sweat", cat: "new_jack", checked: false },
  { id: "r_nj6", emoji: "📻", text: "Shomari", cat: "new_jack", checked: false },
  { id: "r_nj7", emoji: "🖤", text: "Basic Black", cat: "new_jack", checked: false },
  { id: "r_nj8", emoji: "✨", text: "Tony Thompson", cat: "new_jack", checked: false },
  // Emulators
  { id: "r_em1", emoji: "🏰", text: "Age of Empires IV (Strategy)", cat: "emulators", checked: false },
  { id: "r_em2", emoji: "🤠", text: "Outlaws (FPS)", cat: "emulators", checked: false },
  { id: "r_em3", emoji: "🥊", text: "Capcom vs. SNK (Fighting)", cat: "emulators", checked: false },
  // Shows / Movies
  { id: "r_sm1", emoji: "📺", text: "New King of the Hill", cat: "shows_movies", checked: false },
  { id: "r_sm2", emoji: "👑", text: "The King of Queens", cat: "shows_movies", checked: false },
  { id: "r_sm3", emoji: "🎬", text: "The Cable Guy", cat: "shows_movies", checked: false },
  { id: "r_sm4", emoji: "🦋", text: "The Butterfly Effect", cat: "shows_movies", checked: false },
  { id: "r_sm5", emoji: "🌟", text: "The Good Place", cat: "shows_movies", checked: false },
  { id: "r_sm6", emoji: "📖", text: "King David", cat: "shows_movies", checked: false }
];

function loadRefState() {
  try {
    const raw = window.localStorage.getItem(REF_STORAGE_KEY);
    if (!raw) return DEFAULT_REFS.map((i) => ({ ...i }));
    const p = JSON.parse(raw);
    return Array.isArray(p) ? p : DEFAULT_REFS.map((i) => ({ ...i }));
  } catch (err) {
    return DEFAULT_REFS.map((i) => ({ ...i }));
  }
}

let refItems = loadRefState();
let selectedRefCat = "southern_rap";
let editingRefId = null;

const referenceListEl = document.getElementById("referenceList");
const refAddForm = document.getElementById("refAddForm");
const refAddInput = document.getElementById("refAddInput");
const refCatSelector = document.getElementById("refCatSelector");

function saveRefState() {
  try { window.localStorage.setItem(REF_STORAGE_KEY, JSON.stringify(refItems)); } catch (err) {}
}

function renderRefCatSelector() {
  refCatSelector.innerHTML = "";
  const lbl = document.createElement("span");
  lbl.className = "freq-selector-label";
  lbl.textContent = "Category:";
  refCatSelector.appendChild(lbl);
  REF_CATEGORIES.forEach((c) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "freq-opt" + (selectedRefCat === c.key ? " active" : "");
    btn.textContent = c.label;
    btn.addEventListener("click", () => { selectedRefCat = c.key; renderRefCatSelector(); });
    refCatSelector.appendChild(btn);
  });
}

function renderReferenceList() {
  referenceListEl.innerHTML = "";
  REF_CATEGORIES.forEach((g) => {
    const list = refItems.filter((i) => i.cat === g.key);
    if (!list.length) return;
    const gh = document.createElement("li");
    gh.className = "group-header";
    const done = list.filter((i) => i.checked).length;
    gh.innerHTML = "<span>" + g.label + '</span><span class="group-sub">' + done + "/" + list.length + "</span>";
    referenceListEl.appendChild(gh);

    list.forEach((item) => {
      const li = document.createElement("li");
      li.className = "check-item" + (item.checked ? " checked" : "") + (item.skipped ? " skipped" : "");

      if (editingRefId === item.id) {
        const editRow = document.createElement("div");
        editRow.className = "inline-edit-row";
        const inp = document.createElement("input");
        inp.type = "text"; inp.className = "inline-edit-input"; inp.value = item.text;
        const saveBtn = document.createElement("button");
        saveBtn.type = "button"; saveBtn.className = "inline-save-btn"; saveBtn.textContent = "Save";
        saveBtn.addEventListener("click", () => {
          if (inp.value.trim()) { item.text = inp.value.trim(); saveRefState(); }
          editingRefId = null; renderReferenceList();
        });
        const cancelBtn = document.createElement("button");
        cancelBtn.type = "button"; cancelBtn.className = "inline-cancel-btn"; cancelBtn.textContent = "Cancel";
        cancelBtn.addEventListener("click", () => { editingRefId = null; renderReferenceList(); });
        editRow.append(inp, saveBtn, cancelBtn);
        li.appendChild(editRow);
        referenceListEl.appendChild(li);
        return;
      }

      const box = document.createElement("span");
      box.className = "check-box";
      box.innerHTML = '<svg class="check-svg" viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"></polyline></svg>';

      const emojiWrap = document.createElement("span");
      emojiWrap.className = "item-emoji";
      const emojiGlyph = document.createElement("span");
      emojiGlyph.className = "item-emoji-glyph";
      emojiGlyph.textContent = item.emoji || "📚";
      emojiWrap.appendChild(emojiGlyph);

      const mainWrap = document.createElement("span");
      mainWrap.className = "item-main";
      const textSpan = document.createElement("span");
      textSpan.className = "item-text";
      textSpan.textContent = item.text;
      mainWrap.appendChild(textSpan);

      const actions = document.createElement("span");
      actions.className = "todo-item-actions";
      const editBtn = document.createElement("button");
      editBtn.type = "button"; editBtn.className = "icon-mini-btn"; editBtn.textContent = "✎";
      editBtn.addEventListener("click", (ev) => { ev.stopPropagation(); editingRefId = item.id; renderReferenceList(); });
      const delBtn = document.createElement("button");
      delBtn.type = "button"; delBtn.className = "icon-mini-btn danger"; delBtn.textContent = "×";
      delBtn.addEventListener("click", (ev) => {
        ev.stopPropagation();
        if (typeof pushToRecycleBin === "function") {
          pushToRecycleBin({
            kind: "reference",
            title: item.title || item.label || "Reference Note",
            originLabel: "Reference • " + (item.cat || "Notes"),
            payload: item,
            meta: {}
          });
        }
        refItems = refItems.filter((x) => x.id !== item.id);
        saveRefState();
        renderReferenceList();
      });
      actions.append(editBtn, delBtn);

      li.append(box, emojiWrap, mainWrap, actions);
      if (typeof bindLongPressSkip === "function") {
        bindLongPressSkip(li, () => {
          item.skipped = true;
          item.checked = false;
          saveRefState();
          li.classList.remove("checked");
          li.classList.add("skipped");
          triggerSkipXBurst(li);
        });
      }
      li.addEventListener("click", () => {
        if (li.dataset.skipJustTriggered === "1") return;
        if (item.skipped) {
          item.skipped = false;
          item.checked = false;
          saveRefState();
          li.classList.remove("skipped", "checked");
          return;
        }
        item.checked = !item.checked;
        item.skipped = false;
        saveRefState();
        li.classList.toggle("checked", item.checked);
        if (item.checked) triggerGlobalEmojiCheckAnim(li, item.emoji);
        const subEl = gh.querySelector(".group-sub");
        if (subEl) {
          const d2 = refItems.filter((x) => x.cat === g.key && x.checked).length;
          const t2 = refItems.filter((x) => x.cat === g.key).length;
          subEl.textContent = d2 + "/" + t2;
        }
      });

      referenceListEl.appendChild(li);
    });
  });
}

refAddForm.addEventListener("submit", (ev) => {
  ev.preventDefault();
  const text = refAddInput.value.trim();
  if (!text) return;
  refItems.push({
    id: "r_" + Date.now(),
    emoji: autoContextEmoji(title),
    text,
    cat: selectedRefCat,
    checked: false
  });
  saveRefState();
  refAddInput.value = "";
  renderReferenceList();
});

renderRefCatSelector();
