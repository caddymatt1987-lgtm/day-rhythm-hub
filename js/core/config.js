/* Day Rhythm Hub v4.6.8 — Core Configuration, Version & Storage Keys */
"use strict";

const APP_VERSION = "4.6.8";
const NEWS_FOCUS_URL = "https://caddymatt1987-lgtm.github.io/news-focus/?v=1.0.0";

function isExtraOrSpecialItem(item) {
  if (!item) return false;
  if (item.isSpecial || item.isExtra || item.special || item.extra || item.fromTodo) return true;
  const id = String(item.id || "");
  if (/^s_(sun|sat|mwf|mf|mwfsun|monthly|wk)/i.test(id)) return true;
  const freq = String(item.freq || "").trim().toLowerCase();
  if (freq && freq !== "daily") return true;
  return false;
}
window.isExtraOrSpecialItem = isExtraOrSpecialItem;

const STORAGE_KEY = "day_rhythm_v1";
const CURRENT_SCHEMA = 7;

const TAB_META = {
  morning: {
    name: "Morning",
    emoji: "⚡",
    subLabel: "10:00 AM daily • 7:00 AM every 3rd Sat",
    progressTitle: "Morning Charge-Up",
    completeText: "Morning Charge-Up Complete ✨",
    placeholder: "Add a morning task..."
  },
  midday: {
    name: "Midday",
    emoji: "🕰️",
    subLabel: "Midday check-in • Work & days off",
    progressTitle: "Midday Check-In",
    completeText: "Midday Check-In Complete ✨",
    placeholder: "Add a midday task..."
  },
  evening: {
    name: "Evening",
    emoji: "🌗",
    subLabel: "11:59 PM daily",
    progressTitle: "Evening Wind Down",
    completeText: "Evening Wind Down Complete ✨",
    placeholder: "Add an evening task..."
  },
  leave: {
    name: "Before You Leave",
    emoji: "🚪",
    subLabel: "Quick check before heading out the door",
    progressTitle: "Before You Leave Check",
    completeText: "All Set — Ready to Head Out ✨",
    placeholder: "Add a before-you-leave item..."
  }
};

const NEEDLE_POS = {
  morning: 16.6667,
  midday: 50,
  evening: 83.3333
};

const FREQ_LABELS = {
  daily: "Daily",
  mwf: "Mon / Wed / Fri",
  mf: "Mon / Fri",
  sat: "Saturday",
  sat_biweekly: "Biweekly Saturday",
  sun: "Sunday",
  monthly: "Monthly (1st)"
};

const FREQ_SHORT = {
  daily: "Daily",
  mwf: "M/W/F",
  mf: "M/F",
  sat: "Sat",
  sat_biweekly: "Bi-wkly Sat",
  sun: "Sun",
  monthly: "1st",
  today_only: "Today"
};

const LEAVE_GROUPS_GENERAL = [
  { key: "actions", label: "Action Items" },
  { key: "inventory", label: "Inventory" }
];
const LEAVE_GROUPS_WORK = [
  { key: "actions", label: "Action Items" },
  { key: "inventory", label: "Inventory" }
];
const LEAVE_GROUPS_LEAVING_WORK = [
  { key: "actions", label: "Action Items" },
  { key: "inventory", label: "Inventory" }
];
const LEAVE_GROUPS = LEAVE_GROUPS_GENERAL;
function getLeaveBgDataUri(mode) {
  const sel = mode === "leaving_work" ? ".screen-bg-img.bg-leave-leaving-work" : (mode === "work" ? ".screen-bg-img.bg-leave-work" : ".screen-bg-img.bg-leave-general");
  const el = document.querySelector(sel);
  if (!el) return "";
  const bg = window.getComputedStyle(el).backgroundImage || "";
  const m = bg.match(/url\(["']?([^"')]+)["']?\)/);
  return m ? m[1] : "";
}

const TAB_CATEGORIES = {
  morning: [
    { key: "start_faith", label: "Start & Faith" },
    { key: "pets", label: "Pets" },
    { key: "kitchen_prep", label: "Kitchen & Prep" },
    { key: "custom", label: "From Calendar" }
  ],
  midday: [
    { key: "quick_reset", label: "Quick Reset" },
    { key: "custom", label: "From Calendar" }
  ],
  evening: [
    { key: "reset", label: "Reset" },
    { key: "pets", label: "Pets" },
    { key: "unwind", label: "Unwind" },
    { key: "bedtime", label: "Bedtime" },
    { key: "custom", label: "From Calendar" }
  ]
};

const EXTRAS_CATEGORIES = [
  { key: "todo_moved", label: "From To-Do List" },
  { key: "pets", label: "Pets" },
  { key: "self_home", label: "Self & Home" },
  { key: "car", label: "Car" },
  { key: "faith_family", label: "Faith & Family" },
  { key: "custom", label: "From Calendar" }
];

const BUILTIN_CAT_MAP = {
  m1: "start_faith", m2: "start_faith", m3: "start_faith",
  m4: "pets", m5: "pets",
  m6: "kitchen_prep", m7: "kitchen_prep", m8: "kitchen_prep",
  d1_v3: "quick_reset", d2_v3: "quick_reset", d3_v3: "quick_reset",
  e1: "reset", e2: "reset",
  e3: "pets", e4: "pets",
  e5: "unwind", e6: "unwind",
  e7: "bedtime", e8: "bedtime",
  s_mwf1: "pets", s_mwf2: "pets", s_mf1: "pets",
  s_sat1: "pets", s_sat3: "pets", s_sat4: "pets", s_sat2: "pets", s_sun1: "pets",
  s_sun3: "self_home", s_sun4: "self_home", s_sun7: "self_home",
  s_sun6: "car",
  s_mwf3: "faith_family", s_sun2: "faith_family", s_sun5: "faith_family"
};

const DEFAULT_ITEMS = {
  morning: [
    { id: "m1", emoji: "⚡", text: "Wake up & caffeine", checked: false, custom: false, cat: "start_faith" },
    { id: "m2_a_dena", emoji: "💊", text: "Denamarin (Liver)", checked: false, custom: false, cat: "start_faith", medGroup: "morning_annie", medKey: "annie_denamarin" },
    { id: "m2_a_dasu", emoji: "💊", text: "Dasuquin (Joints)", checked: false, custom: false, cat: "start_faith", medGroup: "morning_annie", medKey: "annie_dasuquin" },
    { id: "m2_a_lig", emoji: "💊", text: "Lignan and Melatonin", checked: false, custom: false, cat: "start_faith", medGroup: "morning_annie", medKey: "annie_lignans" },
    { id: "m2_a_cbd", emoji: "💧", text: "CBD Oil", checked: false, custom: false, cat: "start_faith", medGroup: "morning_annie", medKey: "annie_cbd" },
    { id: "m2_a_gaba", emoji: "💊", text: "Gabapentin (Nerves)", checked: false, custom: false, cat: "start_faith", medGroup: "morning_annie", medKey: "annie_gabapentin" },
    { id: "m2_m_olme", emoji: "💊", text: "Olmesartan", checked: false, custom: false, cat: "start_faith", medGroup: "morning_me", medKey: "me_olmesartan", outOfStock: true },
    { id: "m2_m_fina", emoji: "💊", text: "Finasteride", checked: false, custom: false, cat: "start_faith", medGroup: "morning_me", medKey: "me_finasteride" },
    { id: "m2_m_busp", emoji: "💊", text: "Buspar", checked: false, custom: false, cat: "start_faith", medGroup: "morning_me", medKey: "me_buspar" },
    { id: "m2_m_hair", emoji: "🧴", text: "Hair Tonic", checked: false, custom: false, cat: "start_faith", medGroup: "morning_me", medKey: "me_hair_tonic" },
    { id: "m3", emoji: "📖", text: "Scripture (Bible Plan, prayer, notes)", checked: false, custom: false, cat: "start_faith" },
    { id: "m4", emoji: "🍽️", text: "Feed Annie & Pebbles", checked: false, custom: false, cat: "pets", petGroup: "annie_pebbles" },
    { id: "m5", emoji: "🐾", text: "Walk Annie", checked: false, custom: false, cat: "pets", petGroup: "annie_pebbles" },
    { id: "m4_aquatic", emoji: "🐠", text: "Feed fish / aquatic tank", checked: false, custom: false, cat: "pets", petGroup: "aquatic" },
    { id: "m4_toads_water", emoji: "💧", text: "Change water", checked: false, custom: false, cat: "pets", petGroup: "toads" },
    { id: "m4_toads", emoji: "🦗", text: "Feed Poppy & Dozer", checked: false, custom: false, cat: "pets", petGroup: "toads", freq: "mf" },
    { id: "m4_rocko_mist", emoji: "💦", text: "Mist enclosure", checked: false, custom: false, cat: "pets", petGroup: "rocko" },
    { id: "m6", emoji: "🍳", text: "Cook breakfast & lunch", checked: false, custom: false, cat: "kitchen_prep" },
    { id: "m7", emoji: "✨", text: "Clean up area", checked: false, custom: false, cat: "kitchen_prep" },
    { id: "m8", emoji: "🫧", text: "Sink: teeth, contacts, hair, beard", checked: false, custom: false, cat: "kitchen_prep" }
  ],
  midday: [
    { id: "d1_v3", emoji: "💊", text: "Take Buspar", checked: false, custom: false, cat: "quick_reset" },
    { id: "d2_v3", emoji: "💬", text: "Check messages", checked: false, custom: false, cat: "quick_reset" },
    { id: "d3_v3", emoji: "🪥", text: "Brush teeth", checked: false, custom: false, cat: "quick_reset" }
  ],
  evening: [
    { id: "e1", emoji: "🏠", text: "Bring inside what belongs", checked: false, custom: false, cat: "reset" },
    { id: "e2", emoji: "🧹", text: "Clean up room & dishes", checked: false, custom: false, cat: "reset" },
    { id: "e3", emoji: "🍽️", text: "Feed Annie & Pebbles", checked: false, custom: false, cat: "pets", petGroup: "annie_pebbles" },
    { id: "e4", emoji: "🐕", text: "Walk Annie", checked: false, custom: false, cat: "pets", petGroup: "annie_pebbles" },
    { id: "e3_aquatic", emoji: "🐠", text: "Feed fish / aquatic tank", checked: false, custom: false, cat: "pets", petGroup: "aquatic" },
    { id: "e3_rocko", emoji: "🦎", text: "Feed Rocko", checked: false, custom: false, cat: "pets", petGroup: "rocko", freq: "mwfsun" },
    { id: "e5", emoji: "🎨", text: "Hobby (car, calligraphy, gaming, music, or news)", checked: false, custom: false, cat: "unwind" },
    { id: "e6", emoji: "🕯️", text: "Scripture (quick read)", checked: false, custom: false, cat: "unwind" },
    { id: "e7", emoji: "🌙", text: "Sink: teeth, contacts, hair, beard", checked: false, custom: false, cat: "bedtime" },
    { id: "e9_whitening_nw", emoji: "😁", text: "Teeth whitening strips (Next Week: Dec 27 – Jan 3)", checked: false, custom: false, cat: "bedtime" },
    { id: "e8_a_vetm", emoji: "💊", text: "Vetmedin (Heart)", checked: false, custom: false, cat: "bedtime", medGroup: "night_annie", medKey: "annie_vetmedin" },
    { id: "e8_a_urso", emoji: "💊", text: "Ursodiol (Gallbladder)", checked: false, custom: false, cat: "bedtime", medGroup: "night_annie", medKey: "annie_ursodiol" },
    { id: "e8_a_lig", emoji: "💊", text: "Lignans and Melatonin", checked: false, custom: false, cat: "bedtime", medGroup: "night_annie", medKey: "annie_lignans" },
    { id: "e8_a_gaba", emoji: "💊", text: "Gabapentin", checked: false, custom: false, cat: "bedtime", medGroup: "night_annie", medKey: "annie_gabapentin" },
    { id: "e8_a_cbd", emoji: "💧", text: "CBD Oil", checked: false, custom: false, cat: "bedtime", medGroup: "night_annie", medKey: "annie_cbd" },
    { id: "e8_m_meto", emoji: "💊", text: "Metoprolol", checked: false, custom: false, cat: "bedtime", medGroup: "night_me", medKey: "me_metoprolol", outOfStock: true },
    { id: "e8_m_sert", emoji: "💊", text: "Sertraline", checked: false, custom: false, cat: "bedtime", medGroup: "night_me", medKey: "me_sertraline" },
    { id: "e8_m_busp", emoji: "💊", text: "Buspar", checked: false, custom: false, cat: "bedtime", medGroup: "night_me", medKey: "me_buspar" },
    { id: "e8_m_omep", emoji: "💊", text: "Omeprazole", checked: false, custom: false, cat: "bedtime", medGroup: "night_me", medKey: "me_omeprazole" },
    { id: "e8_m_hair", emoji: "🧴", text: "Hair Tonic", checked: false, custom: false, cat: "bedtime", medGroup: "night_me", medKey: "me_hair_tonic" }
  ],
  leave: [
    { id: "l3", emoji: "🪥", text: "Brush teeth", checked: false, custom: false, group: "actions" },
    { id: "l_teeth", emoji: "🦷", text: "Teeth", checked: false, custom: false, group: "actions" },
    { id: "l4", emoji: "🪒", text: "Shaven?", checked: false, custom: false, group: "actions" },
    { id: "l5", emoji: "🧴", text: "Minoxidil spritz", checked: false, custom: false, group: "actions" },
    { id: "l6", emoji: "✨", text: "Cologne", checked: false, custom: false, group: "actions" },
    { id: "l7", emoji: "👕", text: "Lint-roll clothes", checked: false, custom: false, group: "actions" },
    { id: "l8", emoji: "💧", text: "Eye drops", checked: false, custom: false, group: "actions" },
    { id: "l9", emoji: "🚗", text: "Car keys", checked: false, custom: false, group: "inventory" },
    { id: "l10", emoji: "📱", text: "Phone", checked: false, custom: false, group: "inventory" },
    { id: "l11", emoji: "⌚", text: "Watch", checked: false, custom: false, group: "inventory" },
    { id: "l12", emoji: "🎧", text: "Earbuds", checked: false, custom: false, group: "inventory" },
    { id: "l13", emoji: "🔋", text: "Vape × 2", checked: false, custom: false, group: "inventory" },
    { id: "l14", emoji: "🥤", text: "Drink", checked: false, custom: false, group: "inventory" },
    { id: "l15", emoji: "🪭", text: "Fan", checked: false, custom: false, group: "inventory" },
    { id: "l16", emoji: "🔥", text: "Bud, pipe, and lighter", checked: false, custom: false, group: "inventory" }
  ],
  leave_work: [
    { id: "lw_teeth", emoji: "🦷", text: "Teeth", checked: false, custom: false, group: "actions" },
    { id: "lw1", emoji: "🦺", text: "High-vis vest", checked: false, custom: false, group: "inventory" },
    { id: "lw2", emoji: "👖", text: "Black reflective-stripe pants", checked: false, custom: false, group: "inventory" },
    { id: "lw3", emoji: "🥾", text: "Black New Balance steel toes", checked: false, custom: false, group: "inventory" },
    { id: "lw4", emoji: "👕", text: "Work shirt / uniform", checked: false, custom: false, group: "inventory" },
    { id: "lw5", emoji: "🧢", text: "Beanie & sunglasses", checked: false, custom: false, group: "inventory" },
    { id: "lw6", emoji: "🪪", text: "ID badge", checked: false, custom: false, group: "inventory" },
    { id: "lw7", emoji: "🔒", text: "Gladhand / trailer lock", checked: false, custom: false, group: "inventory" },
    { id: "lw8", emoji: "📋", text: "Clipboard & pen", checked: false, custom: false, group: "inventory" },
    { id: "lw9", emoji: "🎒", text: "Work bag, lunch & water", checked: false, custom: false, group: "inventory" },
    { id: "lw10", emoji: "🔋", text: "Vape × 2 & charger", checked: false, custom: false, group: "inventory" },
    { id: "lw11", emoji: "🎧", text: "Earbuds", checked: false, custom: false, group: "inventory" },
    { id: "lw14", emoji: "🚗", text: "Car keys, phone & watch", checked: false, custom: false, group: "inventory" }
  ],
  leave_leaving_work: [
    { id: "llw5", emoji: "🚜", text: "Check forklift for my things", checked: false, custom: false, group: "actions" },
    { id: "llw6", emoji: "📟", text: 'Do "End of Day" (scanner gun function to close out picking)', checked: false, custom: false, group: "actions" },
    { id: "llw1", emoji: "🎒", text: "Backpack", checked: false, custom: false, group: "inventory" },
    { id: "llw2", emoji: "🥪", text: "Lunch bag from cooler", checked: false, custom: false, group: "inventory" },
    { id: "llw3", emoji: "🥤", text: "Drinks from forklift", checked: false, custom: false, group: "inventory" },
    { id: "llw4", emoji: "📱", text: "Phone", checked: false, custom: false, group: "inventory" }
  ]
};

const DEFAULT_SPECIALS = [
  // Pets
  { id: "s_sat1", emoji: "🚗", text: "Annie road trip", checked: false, custom: false, freq: "sat", cat: "pets" },
  { id: "s_sat3", emoji: "✂️", text: "Trim Annie's nails", checked: false, custom: false, freq: "sat", cat: "pets" },
  { id: "s_sat4", emoji: "💊", text: "Refill Annie's med container & check med supply", checked: false, custom: false, freq: "sat", cat: "pets" },
  { id: "s_sat2", emoji: "🛁", text: "Annie bath", checked: false, custom: false, freq: "sat_biweekly", cat: "pets" },
  { id: "s_sun1", emoji: "🐠", text: "Aquarium water change 50%", checked: false, custom: false, freq: "sun", cat: "pets" },
  // Self & Home
  { id: "s_sun3", emoji: "🧺", text: "Laundry", checked: false, custom: false, freq: "sun", cat: "self_home" },
  { id: "s_sun4", emoji: "🧹", text: "Clean room", checked: false, custom: false, freq: "sun", cat: "self_home" },
  { id: "s_sun7", emoji: "💈", text: "Trim beard / haircut", checked: false, custom: false, freq: "sun", cat: "self_home" },
  // Car
  { id: "s_sun6", emoji: "🔧", text: "Check car fluids / inspect under hood", checked: false, custom: false, freq: "sun", cat: "car" },
  // Faith & Family
  { id: "s_mwf3", emoji: "🕊️", text: "Street Ministry", checked: false, custom: false, freq: "mwf", cat: "faith_family" },
  { id: "s_sun2", emoji: "⛪", text: "Church", checked: false, custom: false, freq: "sun", cat: "faith_family" },
  { id: "s_sun5", emoji: "💌", text: "Text grandma", checked: false, custom: false, freq: "sun", cat: "faith_family" }
];

const CUSTOM_EMOJIS = [
  "✨", "🌟", "🍂", "🍃", "💫", "🫧", "🌸", "🦋", "🌿", "🎐", "🪄", "⭐", "🌻", "🔮"
];

const HISTORY_STORAGE_KEY = "day_rhythm_history_v1";
const ROLLOVER_CUTOFF_HOUR = 7; // 7:00 AM local time daily rollover

function getLogicalDate(d) {
  const base = d ? new Date(d.getTime()) : new Date();
  return new Date(base.getTime() - ROLLOVER_CUTOFF_HOUR * 3600000);
}

function autoContextEmoji(text, fallback) {
  const s = String(text || "").toLowerCase();
  if (/(clipboard|checklist|form|inventory|log)/.test(s)) return "📋";
  if (/(razor|knife|cutter|blade|box\s*cutter)/.test(s)) return "🔪";
  if (/(suspenders|safety\s*vest|high-?vis|hi-?vis)/.test(s)) return "🦺";
  if (/(beanie|hat|cap)/.test(s)) return "🧢";
  if (/(cologne|perfume|fragrance)/.test(s)) return "✨";
  if (!s.trim()) return fallback || "✨";
  const rules = [
    [/(oil|fluid|coolant|transmission|filter|radiator|gasket)/, "🛢️"],
    [/(tire|wheel|ring|hub|brake|rotor|pad|alignment)/, "🛞"],
    [/(car|cadillac|laverne|deville|engine|wrench|switch|crankcase|trunk|rack|mechanic|auto|drive|mirror|trim|sand|bodywork|primer|wrap|tint|vinyl)/, "🚗"],
    [/(mail|post|letter|stamp|po box)/, "📬"],
    [/(gift|present|card|birthday|christmas)/, "🎁"],
    [/(amazon|package|ship|delivery|order|storage|box)/, "📦"],
    [/(vacuum|carpet|shampoo|clean|sweep|mop|wipe|dust|trash|tidy)/, "🧹"],
    [/(laundry|wash|clothes|fold|dryer)/, "🧺"],
    [/(grocery|groceries|walmart|heb|market|shop|store|buy|supplies|dollar tree)/, "🛒"],
    [/(food|eat|meal|lunch|dinner|breakfast|snack|cook|tuna|peanut|bread|meat)/, "🍽️"],
    [/(coffee|espresso|tea|drink|water)/, "☕"],
    [/(toad|frog|enclosure|terrarium)/, "🐸"],
    [/(gecko|lizard|reptile)/, "🦎"],
    [/(fish|aquarium|tank)/, "🐠"],
    [/(dog|annie|annabelle|cat|pet|vet|vca|walk dog|feed)/, "🐾"],
    [/(med|meds|pill|vitamin|rx|prescription|refill|pharmacy)/, "💊"],
    [/(doctor|clinic|appointment|health|checkup|lab|blood|panel)/, "🩺"],
    [/(dentist|teeth|tooth|whitening|floss|brush)/, "🪥"],
    [/(shower|bath|sink|shave|beard|hair|contact|contacts|skincare)/, "🚿"],
    [/(phone|call|text|voicemail|dial|ring)/, "📞"],
    [/(email|inbox|reply|message|dm|chat)/, "📧"],
    [/(traffic|ticket|speeding|dmv|license|registration)/, "🚦"],
    [/(court|legal|law|lawsuit|attorney|lawyer|ada|case|district attorney|police|victim)/, "⚖️"],
    [/(rent|house|home|apartment|mortgage|lease)/, "🏠"],
    [/(gas|fuel|pump|station)/, "⛽"],
    [/(money|pay|bill|bank|budget|tax|insurance|progressive|savings|cash|sezzle|afterpay|credit|debit|refund)/, "💵"],
    [/(game|emulator|capcom|snes|nes|ps2|xbox|steam|arcade|play|controller)/, "🎮"],
    [/(macrodroid|robot|automate|ai|gemini|agent|workflow|script)/, "🤖"],
    [/(pc|computer|monitor|raspberry|pi|code|coding|dev|software|app|phone|pixel)/, "💻"],
    [/(bible|scripture|verse|devotional|study)/, "📖"],
    [/(pray|prayer|church|faith|god|jesus|worship)/, "🙏"],
    [/(giving|give|donate|charity|care bag|blanket|beanie|warmer)/, "💛"],
    [/(piano|music|chord|song|guitar|spotify|album|playlist)/, "🎹"],
    [/(calligraphy|pen|ink|nib|lettering|write|journal|notebook)/, "✒️"],
    [/(glass|glasses|lens|lenses|frame|frames|eye|optometrist)/, "👓"],
    [/(sleep|bed|mask|nap|alarm|rest|night)/, "🌙"],
    [/(ear|earring|gauge|stretch|jewelry)/, "💎"],
    [/(taxi|robotaxi|uber|ride|trip|flight|hotel)/, "🚖"]
  ];
  for (let i = 0; i < rules.length; i++) {
    if (rules[i][0].test(s)) return rules[i][1];
  }
  return fallback || CUSTOM_EMOJIS[Math.floor(Math.random() * CUSTOM_EMOJIS.length)];
}
window.autoContextEmoji = autoContextEmoji;

function getLocalDateKey(d) {
  const dt = d || new Date();
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, "0");
  const day = String(dt.getDate()).padStart(2, "0");
  return y + "-" + m + "-" + day;
}

function getLogicalDayKey(d) {
  return getLocalDateKey(getLogicalDate(d));
}

function parseDateKeyLocal(key) {
  const parts = String(key || "").split("-").map(Number);
  if (parts.length !== 3 || parts.some(isNaN)) return getLogicalDate();
  return new Date(parts[0], parts[1] - 1, parts[2], 12, 0, 0);
}

function shiftDateKey(key, deltaDays) {
  const dt = parseDateKeyLocal(key);
  dt.setDate(dt.getDate() + deltaDays);
  return getLocalDateKey(dt);
}

function getTodayInfo(d) {
  const logical = getLogicalDate(d);
  const day = logical.getDay();
  const date = logical.getDate();
  const shortNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const fullNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  return {
    day,
    date,
    dateKey: getLocalDateKey(logical),
    shortDay: shortNames[day],
    fullDay: fullNames[day]
  };
}

let TODAY = getTodayInfo();

function isBiweeklySaturdayForDate(dt) {
  if (!dt || dt.getDay() !== 6) return false;
  const dayUtc = Date.UTC(dt.getFullYear(), dt.getMonth(), dt.getDate());
  const anchorUtc = Date.UTC(2026, 11, 19); // Saturday, December 19, 2026
  const diffDays = Math.round((dayUtc - anchorUtc) / 86400000);
  return ((diffDays % 14) + 14) % 14 === 0;
}

function isBiweeklySaturdayAnchor(d) {
  return isBiweeklySaturdayForDate(getLogicalDate(d));
}

let IS_BIWEEKLY_SAT = isBiweeklySaturdayAnchor();

function isFreqScheduledForDateKey(freq, dateKey) {
  if (!freq || freq === "daily" || freq === "today_only") return true;
  const dt = parseDateKeyLocal(dateKey);
  const day = dt.getDay();
  const date = dt.getDate();
  if (freq === "mwf") return day === 1 || day === 3 || day === 5;
  if (freq === "mf") return day === 1 || day === 5;
  if (freq === "mwfsun") return day === 1 || day === 3 || day === 5 || day === 0;
  if (freq === "sat") return day === 6;
  if (freq === "sat_biweekly") return isBiweeklySaturdayForDate(dt);
  if (freq === "sun") return day === 0;
  if (freq === "monthly") return date === 1;
  return false;
}

function loadHistoryMap() {
  try {
    const raw = window.localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch (err) {
    return {};
  }
}

function saveHistorySnapshot(dayKey, srcItems, srcSpecials) {
  if (!dayKey || !srcItems) return;
  try {
    const hist = loadHistoryMap();
    const tabs = ["morning", "midday", "evening", "leave"];
    const itemsCopy = {};
    const counts = {};
    for (const k of tabs) {
      const list = Array.isArray(srcItems[k]) ? srcItems[k].map((it) => ({ ...it })) : [];
      itemsCopy[k] = list;
      const visList = list.filter((i) => !i || !i.freq || isFreqScheduledForDateKey(i.freq, dayKey));
      const coreList = k === "leave" ? visList : visList.filter((i) => !isExtraOrSpecialItem(i));
      counts[k] = { done: coreList.filter((i) => i.checked).length, total: coreList.length };
    }
    const inlineExtras = [];
    for (const k of ["morning", "midday", "evening"]) {
      for (const it of (itemsCopy[k] || [])) {
        if (isExtraOrSpecialItem(it) && (!it.freq || isFreqScheduledForDateKey(it.freq, dayKey))) {
          inlineExtras.push(it);
        }
      }
    }
    const specialsCopy = Array.isArray(srcSpecials) ? srcSpecials.map((s) => ({ ...s })) : [];
    const dayExtras = specialsCopy.filter((s) => s.fromTodo || s.freq === "today_only" || isFreqScheduledForDateKey(s.freq, dayKey));
    const seenExtraIds = new Set();
    const allDayExtras = [...inlineExtras, ...dayExtras].filter((ex) => {
      if (!ex) return false;
      const eid = String(ex.id || "");
      if (eid && seenExtraIds.has(eid)) return false;
      if (eid) seenExtraIds.add(eid);
      return true;
    });
    counts.extras = { done: allDayExtras.filter((s) => s.checked).length, total: allDayExtras.length };
    hist[dayKey] = {
      dateKey: dayKey,
      savedAt: new Date().toISOString(),
      items: itemsCopy,
      specials: specialsCopy,
      counts
    };
    const keys = Object.keys(hist).sort();
    while (keys.length > 45) {
      const oldest = keys.shift();
      delete hist[oldest];
    }
    window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(hist));
  } catch (err) {
    // Ignore storage quota errors
  }
}

function getEffectiveDayInfo() {
  const ov = (typeof state !== "undefined" && state && state.scheduleOverride) ? state.scheduleOverride : "auto";
  if (ov === "auto") {
    const viewKey = (typeof activeViewedDateKey === "string" && activeViewedDateKey) ? activeViewedDateKey : TODAY.dateKey;
    const dt = parseDateKeyLocal(viewKey);
    const shortNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    return {
      day: dt.getDay(),
      date: dt.getDate(),
      isBiweeklySat: isBiweeklySaturdayForDate(dt),
      shortDay: shortNames[dt.getDay()],
      label: "Auto"
    };
  }
  const map = {
    sun: { day: 0, date: 1, isBiweeklySat: false, shortDay: "Sun", label: "Sun" },
    mon: { day: 1, date: 2, isBiweeklySat: false, shortDay: "Mon", label: "Mon" },
    tue: { day: 2, date: 3, isBiweeklySat: false, shortDay: "Tue", label: "Tue" },
    wed: { day: 3, date: 4, isBiweeklySat: false, shortDay: "Wed", label: "Wed" },
    thu: { day: 4, date: 5, isBiweeklySat: false, shortDay: "Thu", label: "Thu" },
    fri: { day: 5, date: 6, isBiweeklySat: false, shortDay: "Fri", label: "Fri" },
    sat: { day: 6, date: 7, isBiweeklySat: false, shortDay: "Sat", label: "Sat (Off-Wk)" },
    sat_biweekly: { day: 6, date: 19, isBiweeklySat: true, shortDay: "Sat", label: "Bi-wkly Sat" }
  };
  return map[ov] || { day: TODAY.day, date: TODAY.date, isBiweeklySat: IS_BIWEEKLY_SAT, shortDay: TODAY.shortDay, label: "Auto" };
}

function isScheduledToday(freq) {
  if (!freq || freq === "daily" || freq === "today_only") return true;
  const eff = getEffectiveDayInfo();
  if (freq === "mwf") return eff.day === 1 || eff.day === 3 || eff.day === 5;
  if (freq === "mf") return eff.day === 1 || eff.day === 5;
  if (freq === "mwfsun") return eff.day === 1 || eff.day === 3 || eff.day === 5 || eff.day === 0;
  if (freq === "sat") return eff.day === 6;
  if (freq === "sat_biweekly") return eff.isBiweeklySat;
  if (freq === "sun") return eff.day === 0;
  if (freq === "monthly") return eff.date === 1;
  return false;
}

function cloneDefaults() {
  return {
    schemaVersion: CURRENT_SCHEMA,
    lastActiveDate: TODAY.dateKey,
    activeTab: "morning",
    leaveMode: "general",
    migratedLeaveSplitV1: true,
    listView: "daily",
    inlineSpecialCollapsed: false,
    motionPaused: false,
    scheduleOverride: "auto",
    items: {
      morning: DEFAULT_ITEMS.morning.map((i) => ({ ...i })),
      midday: DEFAULT_ITEMS.midday.map((i) => ({ ...i })),
      evening: DEFAULT_ITEMS.evening.map((i) => ({ ...i })),
      leave: DEFAULT_ITEMS.leave.map((i) => ({ ...i })),
      leave_work: DEFAULT_ITEMS.leave_work.map((i) => ({ ...i })),
      leave_leaving_work: DEFAULT_ITEMS.leave_leaving_work.map((i) => ({ ...i }))
    },
    specials: DEFAULT_SPECIALS.map((i) => ({ ...i }))
  };
}

let didAutoResetToday = false;

function loadState() {
  const fallback = cloneDefaults();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || !parsed.items) return fallback;

    const validTabs = ["morning", "midday", "evening", "leave"];
    const activeTab = validTabs.includes(parsed.activeTab) ? parsed.activeTab : "morning";
    const validViews = ["daily", "today-special", "all-scheduled"];
    const listView = validViews.includes(parsed.listView) ? parsed.listView : "daily";
    const motionPaused = Boolean(parsed.motionPaused);
    const inlineSpecialCollapsed = Boolean(parsed.inlineSpecialCollapsed);

    const items = {};
    const migratedSpecials = [];

    for (const key of ["morning", "evening"]) {
      if (Array.isArray(parsed.items[key])) {
        items[key] = [];
        for (const it of parsed.items[key]) {
          if (!it || typeof it.id !== "string" || typeof it.text !== "string") continue;
          const clean = {
            id: it.id,
            emoji: typeof it.emoji === "string" && it.emoji ? it.emoji : "✨",
            text: it.text,
            checked: Boolean(it.checked),
            custom: Boolean(it.custom),
            cat: BUILTIN_CAT_MAP[it.id] || (typeof it.cat === "string" && it.cat ? it.cat : "custom")
          };
          if (it.freq && it.freq !== "daily") {
            migratedSpecials.push({ ...clean, freq: it.freq });
          } else {
            items[key].push(clean);
          }
        }
      } else {
        items[key] = fallback.items[key];
      }
    }

    if (Array.isArray(parsed.items.midday)) {
      if ((parsed.schemaVersion || 1) < 3) {
        const customMidday = parsed.items.midday
          .filter((it) => it && it.custom && typeof it.id === "string" && typeof it.text === "string")
          .map((it) => ({
            id: it.id,
            emoji: it.emoji || "✨",
            text: it.text,
            checked: Boolean(it.checked),
            custom: true
          }));
        items.midday = DEFAULT_ITEMS.midday.map((i) => ({ ...i })).concat(customMidday);
      } else {
        items.midday = parsed.items.midday
          .filter((it) => it && typeof it.id === "string" && typeof it.text === "string")
          .map((it) => ({
            id: it.id,
            emoji: it.emoji || "✨",
            text: it.text,
            checked: Boolean(it.checked),
            custom: Boolean(it.custom),
            cat: BUILTIN_CAT_MAP[it.id] || (typeof it.cat === "string" && it.cat ? it.cat : "custom")
          }));
      }
    } else {
      items.midday = fallback.items.midday;
    }

    const leaveMode = ["general", "work", "leaving_work"].includes(parsed.leaveMode) ? parsed.leaveMode : "general";
    const oldWorkChecked = {};
    if (Array.isArray(parsed.items.leave)) {
      const rawLeave = parsed.items.leave
        .filter((it) => it && typeof it.id === "string" && typeof it.text === "string")
        .map((it) => ({
          id: it.id,
          emoji: it.emoji || "✨",
          text: it.text,
          checked: Boolean(it.checked),
          custom: Boolean(it.custom),
          group: ["prep", "pocket", "work"].includes(it.group) ? it.group : "prep"
        }));
      if (!parsed.migratedLeaveSplitV1) {
        for (const it of rawLeave) {
          if (it.id === "l17" || it.id === "l18" || it.id === "l19") {
            oldWorkChecked[it.id] = it.checked;
          }
        }
        items.leave = rawLeave
          .filter((it) => it.id !== "l17" && it.id !== "l18" && it.id !== "l19" && (it.custom || it.group !== "work"))
          .map((it) => ({ ...it, group: it.group === "work" ? "pocket" : it.group }));
      } else {
        items.leave = rawLeave.map((it) => ({ ...it, group: it.group === "pocket" ? "pocket" : "prep" }));
      }
    } else {
      items.leave = fallback.items.leave;
    }

    if (Array.isArray(parsed.items.leave_work)) {
      items.leave_work = parsed.items.leave_work
        .filter((it) => it && typeof it.id === "string" && typeof it.text === "string")
        .map((it) => ({
          id: it.id,
          emoji: it.emoji || "✨",
          text: it.text,
          checked: Boolean(it.checked),
          custom: Boolean(it.custom),
          group: ["gear", "dock", "prep"].includes(it.group) ? it.group : "dock"
        }));
    } else {
      items.leave_work = fallback.items.leave_work.map((it) => {
        if (it.id === "lw9" && oldWorkChecked.l17) return { ...it, checked: true };
        if (it.id === "lw6" && oldWorkChecked.l18) return { ...it, checked: true };
        if (it.id === "lw7" && oldWorkChecked.l19) return { ...it, checked: true };
        return it;
      });
    }

    if (Array.isArray(parsed.items.leave_leaving_work)) {
      items.leave_leaving_work = parsed.items.leave_leaving_work
        .filter((it) => it && typeof it.id === "string" && typeof it.text === "string")
        .map((it) => ({
          id: it.id,
          emoji: it.emoji || "✨",
          text: it.text,
          checked: Boolean(it.checked),
          custom: Boolean(it.custom),
          group: ["grab", "actions"].includes(it.group) ? it.group : "grab"
        }));
    } else {
      items.leave_leaving_work = fallback.items.leave_leaving_work;
    }

    let specials;
    if (Array.isArray(parsed.specials)) {
      specials = parsed.specials
        .filter((it) => it && typeof it.id === "string" && typeof it.text === "string")
        .map((it) => ({
          id: it.id,
          emoji: it.emoji || "✨",
          text: it.text,
          checked: Boolean(it.checked),
          custom: Boolean(it.custom),
          freq: ["mwf", "mf", "sat", "sat_biweekly", "sun", "monthly", "today_only"].includes(it.freq) ? it.freq : "mwf",
          cat: it.fromTodo ? "todo_moved" : (BUILTIN_CAT_MAP[it.id] || (typeof it.cat === "string" && it.cat ? it.cat : "custom")),
          fromTodo: Boolean(it.fromTodo),
          origTodoCat: typeof it.origTodoCat === "string" && it.origTodoCat ? it.origTodoCat : "saturday"
        }));
      if ((parsed.schemaVersion || 1) < 7) {
        for (const sp of specials) {
          if (sp.id === "s_sat2") {
            sp.freq = "sat_biweekly";
          } else if (sp.id === "s_sat3") {
            sp.freq = "sat";
          }
        }
        const existingIds = new Set(specials.map((s) => s.id));
        for (const def of DEFAULT_SPECIALS) {
          if (!existingIds.has(def.id)) {
            specials.push({ ...def });
          }
        }
      }
    } else {
      specials = DEFAULT_SPECIALS.map((i) => ({ ...i })).concat(migratedSpecials);
    }

    const prevDate = typeof parsed.lastActiveDate === "string" ? parsed.lastActiveDate : null;
    if (prevDate && prevDate !== TODAY.dateKey) {
      saveHistorySnapshot(prevDate, items, specials);
      const existingToday = loadHistoryMap()[TODAY.dateKey];
      if (existingToday && existingToday.items && Array.isArray(existingToday.specials)) {
        for (const k of validTabs) {
          if (Array.isArray(existingToday.items[k])) {
            items[k] = existingToday.items[k].map((it) => ({ ...it }));
          }
        }
        specials = existingToday.specials.map((sp) => ({ ...sp }));
      } else {
        for (const k of ["morning", "midday", "evening", "leave", "leave_work", "leave_leaving_work"]) {
          for (const it of (items[k] || [])) {
            it.checked = false;
          }
        }
        specials = specials.filter((sp) => !sp.fromTodo && sp.freq !== "today_only");
        for (const sp of specials) {
          sp.checked = false;
        }
      }
      didAutoResetToday = true;
    }

    return {
      schemaVersion: CURRENT_SCHEMA,
      lastActiveDate: TODAY.dateKey,
      activeTab,
      leaveMode,
      migratedLeaveSplitV1: true,
      listView,
      inlineSpecialCollapsed,
      motionPaused,
      scheduleOverride: typeof parsed.scheduleOverride === "string" ? parsed.scheduleOverride : "auto",
      items,
      specials
    };
  } catch (err) {
    return fallback;
  }
}

let activeViewedDateKey = TODAY.dateKey;

function saveState() {
  try {
    const targetKey = activeViewedDateKey || state.lastActiveDate || TODAY.dateKey;
    saveHistorySnapshot(targetKey, state.items, state.specials);
    if (targetKey === TODAY.dateKey) {
      state.lastActiveDate = TODAY.dateKey;
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    }
  } catch (err) {
    // Continue in memory if storage is restricted
  }
}

const state = loadState();
(function seedLeaveTeethOnce() {
  try {
    if (window.localStorage.getItem("day_rhythm_leave_teeth_v1")) return;
  } catch (e) {}
  if (state && state.items) {
    const hasTeeth = (arr) => Array.isArray(arr) && arr.some((i) => i && (i.id === "l_teeth" || i.id === "lw_teeth" || String(i.text || "").trim().toLowerCase() === "teeth"));
    if (Array.isArray(state.items.leave) && !hasTeeth(state.items.leave)) {
      const idx = state.items.leave.findIndex((i) => i && i.id === "l3");
      const item = { id: "l_teeth", emoji: "🦷", text: "Teeth", checked: false, custom: false, group: "prep" };
      if (idx >= 0) state.items.leave.splice(idx + 1, 0, item);
      else state.items.leave.unshift(item);
    }
    if (Array.isArray(state.items.leave_work) && !hasTeeth(state.items.leave_work)) {
      state.items.leave_work.unshift({ id: "lw_teeth", emoji: "🦷", text: "Teeth", checked: false, custom: false, group: "gear" });
    }
  }
  try { window.localStorage.setItem("day_rhythm_leave_teeth_v1", "1"); } catch (e) {}
})();
