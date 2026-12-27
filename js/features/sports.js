/* Day Rhythm Hub v4.6.0 — Sports Wing, Portraits & Matchup Profiles */
"use strict";

// =======================================================================
// SPORTS WING: TWO-TIER NFL/NBA SELECTOR, 31 CHRONOLOGICAL GAMES & TEAM PROFILES (ZERO BETTING ODDS)
// =======================================================================
const SPORTS_CACHE_KEY = "day_rhythm_sports_cache_v5";

// Reusable offline Team Portrait Registry (12 embedded base64 portraits, strictly league-prefixed keys)
// NFL_BAL & NBA_SAS face right (logo upper-left); opponents face left (logo upper-right) — NEVER mirrored!
// Explicitly separates NFL_CLE (Browns) from NBA_CLE (Cavaliers) and NBA_ATL (Hawks) from NFL_ATL (Falcons).
const TEAM_PORTRAITS = {
  NFL_BAL: "assets/portraits/nfl_bal.webp",
  NFL_PIT: "assets/portraits/nfl_pit.webp",
  NFL_CLE: "assets/portraits/nfl_cle.webp",
  NFL_CIN: "assets/portraits/nfl_cin.webp",
  NFL_NYG: "assets/portraits/nfl_nyg.webp",
  NFL_DET: "assets/portraits/nfl_det.webp",
  NFL_MIN: "assets/portraits/nfl_min.webp",
  NFL_NE: "assets/portraits/nfl_ne.webp",
  NFL_KC: "assets/portraits/nfl_kc.webp",
  NFL_DAL: "assets/portraits/nfl_dal.webp",
  NFL_CAR: "assets/portraits/nfl_car.webp",
  NFL_MIA: "assets/portraits/nfl_mia.webp",
  NFL_GB: "assets/portraits/nfl_gb.webp",
  NFL_JAX: "assets/portraits/nfl_jax.webp",
  NFL_HOU: "assets/portraits/nfl_hou.webp",
  NBA_SAS: "assets/portraits/nba_sas.webp",
  NBA_NOP: "assets/portraits/nba_nop.webp",
  NBA_MIL: "assets/portraits/nba_mil.webp",
  NBA_BKN: "assets/portraits/nba_bkn.webp",
  NBA_NYK: "assets/portraits/nba_nyk.webp",
  NBA_ATL: "assets/portraits/nba_atl.webp",
  NBA_MEM: "assets/portraits/nba_mem.webp",
  NBA_CHA: "assets/portraits/nba_cha.webp",
  NBA_CLE: "assets/portraits/nba_cle.webp",
  NBA_BOS: "assets/portraits/nba_bos.webp",
  NBA_GSW: "assets/portraits/nba_gsw.webp",
  NBA_DET: "assets/portraits/nba_det.webp",
  NBA_HOU: "assets/portraits/nba_hou.webp",
  NBA_IND: "assets/portraits/nba_ind.webp",
  NBA_MIA: "assets/portraits/nba_mia.webp",
  NBA_LAC: "assets/portraits/nba_lac.webp",
  NBA_OKC: "assets/portraits/nba_okc.webp",
  NBA_PHX: "assets/portraits/nba_phx.webp",
  NBA_SAC: "assets/portraits/nba_sac.webp",
  NBA_TOR: "assets/portraits/nba_tor.webp",
  NBA_UTA: "assets/portraits/nba_uta.webp",
  NBA_WAS: "assets/portraits/nba_was.webp"
};

function inferGameLeagueKey(g) {
  if (!g) return "nfl";
  if (g.leagueKey === "nfl" || g.leagueKey === "nba") return g.leagueKey;
  const leagueStr = String(g.league || "").toLowerCase();
  if (leagueStr.includes("nba") || g.team === "spurs" || String(g.id || "").includes("spurs") || String(g.id || "").includes("nba")) return "nba";
  return "nfl";
}

function getTeamPortrait(leagueKey, abbr) {
  if (!leagueKey || !abbr) return "";
  const key = String(leagueKey).toUpperCase() + "_" + String(abbr).toUpperCase();
  return TEAM_PORTRAITS[key] || "";
}

const TEAM_META = {
  // NFL Teams
  nfl_BAL: { name: "Baltimore Ravens", primary: "#241773", accent: "#d4af37", bolt: "#6f42ff", bg: "#100d1c", div: "AFC North", venue: "M&T Bank Stadium • Baltimore, MD" },
  nfl_PIT: { name: "Pittsburgh Steelers", primary: "#101820", accent: "#ffb612", bolt: "#ffb612", bg: "#0e1217", div: "AFC North", venue: "Acrisure Stadium • Pittsburgh, PA" },
  nfl_CLE: { name: "Cleveland Browns", primary: "#ff4f18", accent: "#ff8c42", bg: "#160e0a", div: "AFC North", venue: "Huntington Bank Field • Cleveland, OH" },
  nfl_CIN: { name: "Cincinnati Bengals", primary: "#fb4f14", accent: "#ff884d", bg: "#160d09", div: "AFC North", venue: "Paycor Stadium • Cincinnati, OH" },
  nfl_CAR: { name: "Carolina Panthers", primary: "#0085ca", accent: "#bfc0bf", bg: "#091118", div: "NFC South", venue: "Bank of America Stadium • Charlotte, NC" },
  nfl_MIA: { name: "Miami Dolphins", primary: "#008e97", accent: "#fc4c02", bg: "#081416", div: "AFC East", venue: "Hard Rock Stadium • Miami Gardens, FL" },
  nfl_GB:  { name: "Green Bay Packers", primary: "#203731", accent: "#ffb612", bg: "#0b1310", div: "NFC North", venue: "Lambeau Field • Green Bay, WI" },
  nfl_JAX: { name: "Jacksonville Jaguars", primary: "#006778", accent: "#d7a22a", bg: "#081215", div: "AFC South", venue: "EverBank Stadium • Jacksonville, FL" },
  nfl_HOU: { name: "Houston Texans", primary: "#03202f", accent: "#a71930", bg: "#0a0e16", div: "AFC South", venue: "NRG Stadium • Houston, TX" },
  nfl_NYG: { name: "New York Giants", primary: "#0b2265", accent: "#a71930", bolt: "#2e6bff", bg: "#090d1a", div: "NFC East", venue: "MetLife Stadium • East Rutherford, NJ" },
  nfl_NO:  { name: "New Orleans Saints", primary: "#d3bc8d", accent: "#f2dfae", bg: "#12100b", div: "NFC South", venue: "Caesars Superdome • New Orleans, LA" },
  nfl_TB:  { name: "Tampa Bay Buccaneers", primary: "#d50a0a", accent: "#b1babf", bg: "#160b0c", div: "NFC South", venue: "Raymond James Stadium • Tampa, FL" },
  nfl_IND: { name: "Indianapolis Colts", primary: "#003a70", accent: "#a2aaad", bg: "#090f18", div: "AFC South", venue: "Lucas Oil Stadium • Indianapolis, IN" },
  nfl_TEN: { name: "Tennessee Titans", primary: "#4b92db", accent: "#c8102e", bg: "#0a1019", div: "AFC South", venue: "Nissan Stadium • Nashville, TN" },
  nfl_ATL: { name: "Atlanta Falcons", primary: "#a71930", accent: "#d0d4d8", bg: "#160a0d", div: "NFC South", venue: "Mercedes-Benz Stadium • Atlanta, GA" },
  nfl_WSH: { name: "Washington Commanders", primary: "#773141", accent: "#ffb612", bg: "#150b0e", div: "NFC East", venue: "Northwest Stadium • Landover, MD" },
  nfl_NYJ: { name: "New York Jets", primary: "#125740", accent: "#7ae0b8", bg: "#091310", div: "AFC East", venue: "MetLife Stadium • East Rutherford, NJ" },
  nfl_ARI: { name: "Arizona Cardinals", primary: "#97233f", accent: "#ffb612", bg: "#150a0e", div: "NFC West", venue: "State Farm Stadium • Glendale, AZ" },
  nfl_DAL: { name: "Dallas Cowboys", primary: "#003594", accent: "#869397", bg: "#0a0f1a", div: "NFC East", venue: "AT&T Stadium • Arlington, TX" },
  nfl_LAR: { name: "Los Angeles Rams", primary: "#003594", accent: "#ffd100", bg: "#0a0f1a", div: "NFC West", venue: "SoFi Stadium • Inglewood, CA" },
  nfl_DEN: { name: "Denver Broncos", primary: "#fb4f14", accent: "#0055a4", bg: "#160d0a", div: "AFC West", venue: "Empower Field • Denver, CO" },
  nfl_LV:  { name: "Las Vegas Raiders", primary: "#a5acaf", accent: "#e2e8f0", bg: "#101114", div: "AFC West", venue: "Allegiant Stadium • Las Vegas, NV" },
  nfl_DET: { name: "Detroit Lions", primary: "#0076b6", accent: "#b0b7bc", bg: "#08121a", div: "NFC North", venue: "Ford Field • Detroit, MI" },
  nfl_MIN: { name: "Minnesota Vikings", primary: "#4f2683", accent: "#ffc62f", bg: "#110c19", div: "NFC North", venue: "U.S. Bank Stadium • Minneapolis, MN" },
  nfl_NE:  { name: "New England Patriots", primary: "#002244", accent: "#c60c30", bg: "#090e18", div: "AFC East", venue: "Gillette Stadium • Foxborough, MA" },
  nfl_KC:  { name: "Kansas City Chiefs", primary: "#e31837", accent: "#ffb81c", bg: "#180a0d", div: "AFC West", venue: "GEHA Field at Arrowhead • Kansas City, MO" },
  // NBA Teams
  nba_SAS: { name: "San Antonio Spurs", primary: "#00b2a9", accent: "#ef8200", third: "#ef426f", bolt: "#00b2a9", bg: "#0b0b0d", fiesta: true, div: "Southwest • Western Conf.", venue: "Frost Bank Center • San Antonio, TX" },
  nba_NOP: { name: "New Orleans Pelicans", primary: "#0c2340", accent: "#85714d", third: "#c8102e", bolt: "#c8102e", bg: "#091424", div: "Southwest • Western Conf.", venue: "Smoothie King Center • New Orleans, LA" },
  nba_MIL: { name: "Milwaukee Bucks", primary: "#19a94f", accent: "#eee1c6", bg: "#09140e", div: "Central • Eastern Conf.", venue: "Fiserv Forum • Milwaukee, WI" },
  nba_BKN: { name: "Brooklyn Nets", primary: "#d8dee9", accent: "#94a3b8", bg: "#0e1015", div: "Atlantic • Eastern Conf.", venue: "Barclays Center • Brooklyn, NY" },
  nba_NYK: { name: "New York Knicks", primary: "#ff6a00", accent: "#2e8bff", bg: "#0d111a", div: "Atlantic • Eastern Conf.", venue: "Madison Square Garden • New York, NY" },
  nba_ATL: { name: "Atlanta Hawks", primary: "#e03a3e", accent: "#fdb927", bg: "#160a0c", div: "Southeast • Eastern Conf.", venue: "State Farm Arena • Atlanta, GA" },
  nba_MEM: { name: "Memphis Grizzlies", primary: "#5d9cec", accent: "#f5c84c", bg: "#0b111b", div: "Southwest • Western Conf.", venue: "FedExForum • Memphis, TN" },
  nba_CHA: { name: "Charlotte Hornets", primary: "#00c4cc", accent: "#8b5cf6", bg: "#0a1119", div: "Southeast • Eastern Conf.", venue: "Spectrum Center • Charlotte, NC" },
  nba_WAS: { name: "Washington Wizards", primary: "#e31837", accent: "#0055a4", bg: "#0e0e18", div: "Southeast • Eastern Conf.", venue: "Capital One Arena • Washington, DC" },
  nba_HOU: { name: "Houston Rockets", primary: "#ce1141", accent: "#c4ced4", bg: "#150a0d", div: "Southwest • Western Conf.", venue: "Toyota Center • Houston, TX" },
  nba_TOR: { name: "Toronto Raptors", primary: "#ce1141", accent: "#a1a1aa", bg: "#150a0d", div: "Atlantic • Eastern Conf.", venue: "Scotiabank Arena • Toronto, ON" },
  nba_PHX: { name: "Phoenix Suns", primary: "#e56020", accent: "#5f259f", bg: "#140d18", div: "Pacific • Western Conf.", venue: "Footprint Center • Phoenix, AZ" },
  nba_UTA: { name: "Utah Jazz", primary: "#4e2a84", accent: "#00a9e0", bg: "#0e0c18", div: "Northwest • Western Conf.", venue: "Delta Center • Salt Lake City, UT" },
  nba_CLE: { name: "Cleveland Cavaliers", primary: "#860038", accent: "#fdbb30", bolt: "#c8104e", bg: "#160a10", div: "Central • Eastern Conf.", venue: "Rocket Arena • Cleveland, OH" },
  nba_SAC: { name: "Sacramento Kings", primary: "#5a2d81", accent: "#a1a8b0", bg: "#110c18", div: "Pacific • Western Conf.", venue: "Golden 1 Center • Sacramento, CA" },
  nba_MIA: { name: "Miami Heat", primary: "#98002e", accent: "#f9a01b", bg: "#150a0e", div: "Southeast • Eastern Conf.", venue: "Kaseya Center • Miami, FL" },
  nba_OKC: { name: "Oklahoma City Thunder", primary: "#007ac1", accent: "#ef3b24", bg: "#09111a", div: "Northwest • Western Conf.", venue: "Paycom Center • Oklahoma City, OK" },
  nba_DET: { name: "Detroit Pistons", primary: "#c8102e", accent: "#1d42ba", bg: "#110c18", div: "Central • Eastern Conf.", venue: "Little Caesars Arena • Detroit, MI" },
  nba_BOS: { name: "Boston Celtics", primary: "#008348", accent: "#ba9653", bg: "#09140e", div: "Atlantic • Eastern Conf.", venue: "TD Garden • Boston, MA" },
  nba_GSW: { name: "Golden State Warriors", primary: "#1d428a", accent: "#ffc72c", bg: "#0a101b", div: "Pacific • Western Conf.", venue: "Chase Center • San Francisco, CA" },
  nba_IND: { name: "Indiana Pacers", primary: "#002d62", accent: "#fdbb30", bg: "#0a0f18", div: "Central • Eastern Conf.", venue: "Gainbridge Fieldhouse • Indianapolis, IN" },
  nba_LAC: { name: "LA Clippers", primary: "#c8102e", accent: "#1d428a", bg: "#0d0f18", div: "Pacific • Western Conf.", venue: "Intuit Dome • Inglewood, CA" }
};

const TEAM_PROFILES = {
  nfl_BAL: {
    leagueKey: "nfl",
    abbr: "BAL",
    name: "Baltimore Ravens",
    record: "4–9",
    standing: "4th AFC North • 14th AFC",
    splits: "Home 2–4 • Away 2–5",
    streak: "L8 (33–32 vs TB Dec 13)",
    venue: "M&T Bank Stadium • Baltimore, MD",
    leadership: [
      { role: "Owner", value: "Steve Bisciotti" },
      { role: "President", value: "Sashi Brown" },
      { role: "General Manager", value: "Eric DeCosta" },
      { role: "EVP", value: "Ozzie Newsome" },
      { role: "Head Coach", value: "Jesse Minter" },
      { role: "Offensive Coordinator", value: "Declan Doyle" },
      { role: "Defensive Coordinator", value: "Anthony Weaver" },
      { role: "Special Teams", value: "Anthony Levine Sr." }
    ],
    statsSummary: "Week 15: 4–9 overall • Dropped 8 straight despite a 33–32 shootout vs Tampa Bay (Dec 13).",
    keyPlayersRich: [
      { pos: "QB", name: "Jacoby Brissett", note: "Starting QB filling in with Lamar Jackson on IR; steady pocket distribution" },
      { pos: "RB", name: "Derrick Henry & Justice Hill", note: "Workhorse downhill power paired with Hill's third-down burst" },
      { pos: "WR", name: "Zay Flowers, Rashod Bateman & Ja'Kobi Lane", note: "Flowers leads targets & YAC across intermediate routes" },
      { pos: "TE", name: "Mark Andrews", note: "Primary red-zone & seam safety valve for Brissett" },
      { pos: "S", name: "Kyle Hamilton", note: "All-Pro chess piece handling extended slot coverage with CBs depleted" },
      { pos: "CB", name: "Marlon Humphrey", note: "Veteran boundary anchor leading a banged-up secondary" },
      { pos: "K", name: "Tyler Loop", note: "Rookie kicker (Q) with Riley Patterson on standby" }
    ],
    injuriesRich: [
      { pos: "QB", name: "Lamar Jackson", status: "IR", detail: "On Injured Reserve — Brissett leading offense" },
      { pos: "CB", name: "Nate Wiggins", status: "OUT", detail: "Ruled out for Week 15 at Pittsburgh" },
      { pos: "CB", name: "Keyon Martin", status: "OUT", detail: "Ruled out; strains boundary depth" },
      { pos: "EDGE", name: "Trey Hendrickson", status: "OUT", detail: "Ruled out; major pass-rush absence" },
      { pos: "WR", name: "Devontez Walker", status: "OUT", detail: "Ruled out for Week 15" },
      { pos: "EDGE", name: "Mike Green", status: "Q", detail: "Questionable; game-time pass-rush check" },
      { pos: "CB", name: "Bilhal Kone", status: "Q", detail: "Questionable; key secondary depth" },
      { pos: "K", name: "Tyler Loop", status: "Q", detail: "Questionable; monitoring pregame warmups" }
    ],
    history: [
      "Established 1996 in Baltimore, MD • AFC North",
      "2 Super Bowl Championships (XXXV, XLVII)"
    ]
  },
  nfl_PIT: {
    leagueKey: "nfl",
    abbr: "PIT",
    name: "Pittsburgh Steelers",
    record: "8–5",
    standing: "1st AFC North • Playoff Contender",
    splits: "Home 6–0 • Away 2–5",
    streak: "Undefeated at Acrisure (6–0)",
    venue: "Acrisure Stadium • Pittsburgh, PA",
    leadership: [
      { role: "Ownership", value: "Rooney Family" },
      { role: "General Manager", value: "Omar Khan" },
      { role: "Head Coach", value: "Mike Tomlin" }
    ],
    statsSummary: "18.0 Opp PPG (top-tier scoring defense) • Perfect 6–0 at home inside Acrisure Stadium.",
    keyPlayersRich: [
      { pos: "QB", name: "Mason Rudolph", note: "Managing clean, low-turnover drives at home" },
      { pos: "RB", name: "Jaylen Warren & Rico Dowdle", note: "Physical dual-back rotation powering clock control" },
      { pos: "WR", name: "DK Metcalf, Michael Pittman Jr. & Germie Bernard", note: "Big-bodied contested-catch trio stretching the field" },
      { pos: "TE", name: "Pat Freiermuth & Darnell Washington", note: "Heavy 12-personnel red-zone & blocking edge" },
      { pos: "K", name: "Chris Boswell", note: "Clutch veteran kicker (Q — back)" }
    ],
    injuriesRich: [
      { pos: "CB", name: "Sean Murphy-Bunting", status: "OUT", detail: "Ruled out for Week 15" },
      { pos: "EDGE", name: "Jack Sawyer", status: "OUT", detail: "Ruled out on edge rotation" },
      { pos: "CB", name: "Donte Kent", status: "OUT", detail: "Ruled out in secondary" },
      { pos: "K", name: "Chris Boswell", status: "Q", detail: "Questionable (back) — monitoring kicks" }
    ],
    history: [
      "Founded 1933 in Pittsburgh, PA • AFC North",
      "6 Super Bowl Championships (IX, X, XIII, XIV, XL, XLIII)"
    ]
  },
  nba_SAS: {
    leagueKey: "nba",
    abbr: "SAS",
    name: "San Antonio Spurs",
    record: "23–5",
    standing: "1st Western Conf. • 1st Southwest",
    splits: "Home 11–3 • Road 12–2",
    streak: "8–2 Last 10 • +10.3 Net Margin",
    venue: "Frost Bank Center • San Antonio, TX",
    leadership: [
      { role: "Ownership", value: "Spurs Sports & Entertainment (Peter John Holt, Chairman & CEO)" },
      { role: "CEO", value: "R.C. Buford" },
      { role: "President", value: "Gregg Popovich" },
      { role: "General Manager", value: "Brian Wright" },
      { role: "Head Coach", value: "Mitch Johnson" }
    ],
    statsSummary: "116.8 PPG • 106.5 Opp PPG (+10.3 margin) • 47.0 REB • 28.0 AST • 12.8 TO",
    keyPlayersRich: [
      { pos: "C", name: "Victor Wembanyama", note: "31.0 PPG, NBA-leading 3.8 BPG — MVP & DPOY frontrunner" },
      { pos: "PG", name: "Stephon Castle", note: "Two-way perimeter stopper & primary initiator with Fox out" },
      { pos: "SG", name: "Dylan Harper", note: "Smooth downhill creation and secondary playmaking" },
      { pos: "SF", name: "Devin Vassell", note: "Reliable three-level shotmaker spacing around Wemby" },
      { pos: "PF", name: "Julian Champagnie & Carter Bryant", note: "3-and-D wing length, floor spacing, and transition hustle" }
    ],
    injuriesRich: [
      { pos: "PG", name: "De'Aaron Fox", status: "OUT", detail: "Sidelined — Castle & Harper carrying lead-guard minutes" },
      { pos: "SF", name: "Keldon Johnson", status: "OUT", detail: "Out — trims bench scoring punch" },
      { pos: "C", name: "Jayden Quaintance", status: "OUT", detail: "Out — frontcourt depth" },
      { pos: "PF", name: "Maliq Brown", status: "OUT", detail: "Out — forward depth" }
    ],
    history: [
      "Founded 1967 (Dallas/Texas Chaparrals, ABA 1973–76, NBA 1976–present)",
      "5 NBA Championships (1999, 2003, 2005, 2007, 2014)",
      "7 Conference Titles (incl. 2026) • 23 Division Titles (incl. 2026)"
    ]
  },
  nba_NOP: {
    leagueKey: "nba",
    abbr: "NOP",
    name: "New Orleans Pelicans",
    record: "8–20",
    standing: "12th Western Conf. • 5th Southwest",
    splits: "Home 4–11 • Road 4–9",
    streak: "−5.5 Net Margin (119.8 Opp PPG)",
    venue: "Smoothie King Center • New Orleans, LA",
    leadership: [
      { role: "Ownership", value: "Gayle Benson" },
      { role: "Front Office", value: "Pelicans Basketball Operations" }
    ],
    statsSummary: "114.3 PPG • 119.8 Opp PPG • 43.0 REB • 23.2 AST • 15.4 TO",
    keyPlayersRich: [
      { pos: "PF", name: "Zion Williamson", note: "23.4 PPG — explosive interior scorer attacking the rim" },
      { pos: "SG", name: "AJ Johnson", note: "Day-to-day / expected — perimeter pace & scoring spark" },
      { pos: "SF", name: "Bryce McGowens", note: "Day-to-day / expected — wing shooting & rotation minutes" }
    ],
    injuriesRich: [
      { pos: "SG", name: "Bennedict Mathurin", status: "OUT", detail: "Out — major perimeter scoring absence" },
      { pos: "C", name: "Karlo Matkovic", status: "OUT", detail: "Out — interior rotation depth" },
      { pos: "PF", name: "Malik Dia", status: "OUT", detail: "Out — forward depth" },
      { pos: "PG", name: "Jaron Pierre Jr.", status: "OUT", detail: "Out — guard depth" },
      { pos: "PF", name: "Julian Reese", status: "OUT", detail: "Out — frontcourt depth" },
      { pos: "SG", name: "AJ Johnson", status: "DTD", detail: "Day-to-day / expected to play" },
      { pos: "SF", name: "Bryce McGowens", status: "DTD", detail: "Day-to-day / expected to play" }
    ],
    history: [
      "Established 2002 in New Orleans, LA • Southwest Division"
    ]
  }
};

const RAVENS_NEXT_GAMES = [
  "Wk 15 • Sun, Dec 20 — at Pittsburgh Steelers • 12:00 PM CT (CBS)",
  "Wk 16 • Sun, Dec 27 — vs Cleveland Browns • 12:00 PM CT",
  "Wk 17 • Thu, Dec 31 — at Cincinnati Bengals • 7:15 PM CT"
];
const SPURS_NEXT_GAMES = [
  "Sun, Dec 20 — at New Orleans Pelicans • 6:00 PM CT (DAZN / NBA League Pass)",
  "Mon, Dec 21 — vs Milwaukee Bucks • 7:00 PM CT",
  "Wed, Dec 23 — at Brooklyn Nets • 6:30 PM CT (WOAI 4.2 CW / DAZN / NBA TV)",
  "Fri, Dec 25 — at New York Knicks • 11:00 AM CT (ABC / ESPN / Disney+)",
  "Sun, Dec 27 — vs Atlanta Hawks • 6:00 PM CT",
  "Tue, Dec 29 — at Memphis Grizzlies • 7:00 PM CT",
  "Thu, Dec 31 — at Charlotte Hornets • 12:00 PM CT"
];

function makeSlateGame(cfg) {
  const awayMeta = TEAM_META[cfg.leagueKey + "_" + cfg.awayAbbr] || { name: cfg.awayAbbr, venue: "" };
  const homeMeta = TEAM_META[cfg.leagueKey + "_" + cfg.homeAbbr] || { name: cfg.homeAbbr, venue: "" };
  const isRavens = cfg.leagueKey === "nfl" && (cfg.awayAbbr === "BAL" || cfg.homeAbbr === "BAL");
  const isSpurs = cfg.leagueKey === "nba" && (cfg.awayAbbr === "SAS" || cfg.homeAbbr === "SAS");
  return {
    id: cfg.id,
    leagueKey: cfg.leagueKey,
    isMyTeam: isRavens || isSpurs,
    team: isRavens ? "ravens" : (isSpurs ? "spurs" : cfg.leagueKey),
    league: cfg.leagueLabel,
    dateStr: cfg.dateStr,
    timeCT: cfg.timeCT,
    venue: cfg.venue || homeMeta.venue || "TBD",
    matchup: awayMeta.name + " at " + homeMeta.name,
    awayTeam: awayMeta.name,
    homeTeam: homeMeta.name,
    awayAbbr: cfg.awayAbbr,
    homeAbbr: cfg.homeAbbr,
    awayRecord: cfg.awayRecord || "TBD",
    homeRecord: cfg.homeRecord || "TBD",
    recordDetails: {
      away: cfg.awayRecord || "TBD",
      home: cfg.homeRecord || "TBD"
    },
    awayWinPct: null,
    winProbText: "TBD — Pre-game projection pending",
    preSeeded: false,
    reportUrl: "",
    lineups: null,
    injuriesHeader: "Injury Report",
    injuries: null,
    tvList: cfg.tvList || ["TBD"],
    statComparison: null,
    storylines: cfg.storylines || ["Scheduled " + cfg.leagueLabel + " matchup. Full starters, injury report, and win probability update on game day."]
  };
}

const SPORTS_GAME_IDS = [
  // NFL — Week 15 (Sun Dec 20–Mon Dec 21) + Ravens Upcoming (Chronological)
  "g_nfl_cin_car_dec20",
  "g_nfl_mia_gb_dec20",
  "g_nfl_jax_hou_dec20",
  "g_nfl_cle_nyg_dec20",
  "g_ravens_dec20",
  "g_nfl_no_tb_dec20",
  "g_nfl_ind_ten_dec20",
  "g_nfl_atl_wsh_dec20",
  "g_nfl_nyj_ari_dec20",
  "g_nfl_dal_lar_dec20",
  "g_nfl_den_lv_dec20",
  "g_nfl_det_min_dec20",
  "g_nfl_ne_kc_dec21",
  "g_ravens_dec27",
  "g_ravens_dec31",
  // NBA — Sun Dec 20 Full Slate + Spurs Upcoming (Chronological)
  "g_nba_was_bkn_dec20",
  "g_nba_hou_tor_dec20",
  "g_nba_phx_mem_dec20",
  "g_nba_uta_cle_dec20",
  "g_nba_sac_mia_dec20",
  "g_nba_okc_atl_dec20",
  "g_spurs_dec20",
  "g_nba_det_bos_dec20",
  "g_nba_gsw_mil_dec20",
  "g_nba_ind_lac_dec20",
  "g_spurs_dec21",
  "g_spurs_dec23",
  "g_spurs_dec25",
  "g_spurs_dec27",
  "g_spurs_dec29",
  "g_spurs_dec31"
];

const DEFAULT_SPORTS_REPORTS = {
  // --- NFL WEEK 15 FULL SLATE (CHRONOLOGICAL CT) ---
  g_nfl_cin_car_dec20: makeSlateGame({ id: "g_nfl_cin_car_dec20", leagueKey: "nfl", leagueLabel: "NFL • Week 15", dateStr: "Sun, Dec 20, 2026", timeCT: "12:00 PM CT", awayAbbr: "CIN", homeAbbr: "CAR", awayRecord: "9–4", homeRecord: "7–6", tvList: ["FOX"] }),
  g_nfl_mia_gb_dec20:  makeSlateGame({ id: "g_nfl_mia_gb_dec20",  leagueKey: "nfl", leagueLabel: "NFL • Week 15", dateStr: "Sun, Dec 20, 2026", timeCT: "12:00 PM CT", awayAbbr: "MIA", homeAbbr: "GB",  awayRecord: "1–12", homeRecord: "7–6", tvList: ["FOX"] }),
  g_nfl_jax_hou_dec20: makeSlateGame({ id: "g_nfl_jax_hou_dec20", leagueKey: "nfl", leagueLabel: "NFL • Week 15", dateStr: "Sun, Dec 20, 2026", timeCT: "12:00 PM CT", awayAbbr: "JAX", homeAbbr: "HOU", awayRecord: "9–4", homeRecord: "5–8", tvList: ["CBS"] }),
  g_nfl_cle_nyg_dec20: makeSlateGame({ id: "g_nfl_cle_nyg_dec20", leagueKey: "nfl", leagueLabel: "NFL • Week 15", dateStr: "Sun, Dec 20, 2026", timeCT: "12:00 PM CT", awayAbbr: "CLE", homeAbbr: "NYG", awayRecord: "8–5", homeRecord: "7–5–1", tvList: ["CBS"] }),
  g_ravens_dec20: {
    id: "g_ravens_dec20",
    leagueKey: "nfl",
    isMyTeam: true,
    team: "ravens",
    league: "NFL • Week 15",
    dateStr: "Sun, Dec 20, 2026",
    timeCT: "12:00 PM CT",
    venue: "Acrisure Stadium • Pittsburgh, PA",
    matchup: "Baltimore Ravens at Pittsburgh Steelers",
    awayTeam: "Baltimore Ravens",
    homeTeam: "Pittsburgh Steelers",
    awayAbbr: "BAL",
    homeAbbr: "PIT",
    awayRecord: "4–9",
    homeRecord: "8–5",
    recordDetails: {
      away: "4–9 (lost 8 straight; 33–32 loss vs Tampa Bay on Dec 13)",
      home: "8–5 (6–0 at home, Acrisure Stadium)"
    },
    awayWinPct: 39,
    winProbText: "Ravens ~38–40%  |  Steelers ~60–62%",
    liveStatus: "final",
    liveScore: "Ravens 13 – 13 Steelers",
    liveClock: "FINAL / OT",
    preSeeded: true,
    reportUrl: "",
    lineups: {
      away: [
        { pos: "QB", name: "Jacoby Brissett" },
        { pos: "RB", name: "Derrick Henry / Justice Hill" },
        { pos: "WR", name: "Zay Flowers, Rashod Bateman, Ja'Kobi Lane" },
        { pos: "TE", name: "Mark Andrews" },
        { pos: "K", name: "Tyler Loop (Q) / Riley Patterson" },
        { pos: "DB", name: "Marlon Humphrey, Chidobe Awuzie, Kyle Hamilton (slot)" }
      ],
      home: [
        { pos: "QB", name: "Mason Rudolph" },
        { pos: "RB", name: "Jaylen Warren / Rico Dowdle (Q)" },
        { pos: "WR", name: "DK Metcalf, Germie Bernard, Michael Pittman Jr." },
        { pos: "TE", name: "Pat Freiermuth / Darnell Washington" },
        { pos: "K", name: "Chris Boswell (Q)" }
      ]
    },
    injuriesHeader: "Final Week 15 Injury Report (as of Dec 18)",
    injuries: {
      awayOut: ["CB Nate Wiggins", "CB Keyon Martin", "OLB Trey Hendrickson", "WR Devontez Walker"],
      awayQ: ["EDGE Mike Green", "CB Bilhal Kone", "K Tyler Loop"],
      homeOut: ["CB Sean Murphy-Bunting", "OLB Jack Sawyer", "CB Donte Kent"],
      homeQ: ["K Chris Boswell (back)"]
    },
    tvList: ["CBS", "Paramount+", "Fubo", "YouTube TV", "DirecTV Stream"],
    statComparison: null,
    storylines: [
      "Baltimore sits one loss away from matching the franchise losing-streak record after dropping eight straight (including a 33–32 heartbreaker vs Tampa Bay on Dec 13).",
      "A heavily depleted Ravens secondary (Wiggins and Martin OUT; Kone Q) pushes All-Pro safety Kyle Hamilton into extended slot coverage duties.",
      "Special-teams spotlight: rookie kicker Tyler Loop (Q) returns to Pittsburgh across from veteran Steelers kicker Chris Boswell (Q, back).",
      "Pittsburgh's defense is allowing just 18.0 PPG and enters undefeated at 6–0 inside Acrisure Stadium."
    ]
  },
  g_nfl_no_tb_dec20:   makeSlateGame({ id: "g_nfl_no_tb_dec20",   leagueKey: "nfl", leagueLabel: "NFL • Week 15", dateStr: "Sun, Dec 20, 2026", timeCT: "12:00 PM CT", awayAbbr: "NO",  homeAbbr: "TB",  awayRecord: "3–10", homeRecord: "5–8", tvList: ["FOX"] }),
  g_nfl_ind_ten_dec20: makeSlateGame({ id: "g_nfl_ind_ten_dec20", leagueKey: "nfl", leagueLabel: "NFL • Week 15", dateStr: "Sun, Dec 20, 2026", timeCT: "12:00 PM CT", awayAbbr: "IND", homeAbbr: "TEN", awayRecord: "4–9",  homeRecord: "2–11", tvList: ["CBS"] }),
  g_nfl_atl_wsh_dec20: makeSlateGame({ id: "g_nfl_atl_wsh_dec20", leagueKey: "nfl", leagueLabel: "NFL • Week 15", dateStr: "Sun, Dec 20, 2026", timeCT: "12:00 PM CT", awayAbbr: "ATL", homeAbbr: "WSH", awayRecord: "3–10", homeRecord: "6–6–1", tvList: ["FOX"] }),
  g_nfl_nyj_ari_dec20: makeSlateGame({ id: "g_nfl_nyj_ari_dec20", leagueKey: "nfl", leagueLabel: "NFL • Week 15", dateStr: "Sun, Dec 20, 2026", timeCT: "3:05 PM CT",  awayAbbr: "NYJ", homeAbbr: "ARI", awayRecord: "4–9",  homeRecord: "4–9", tvList: ["FOX"] }),
  g_nfl_dal_lar_dec20: makeSlateGame({ id: "g_nfl_dal_lar_dec20", leagueKey: "nfl", leagueLabel: "NFL • Week 15", dateStr: "Sun, Dec 20, 2026", timeCT: "3:25 PM CT",  awayAbbr: "DAL", homeAbbr: "LAR", awayRecord: "5–8",  homeRecord: "7–6", tvList: ["CBS"] }),
  g_nfl_den_lv_dec20:  makeSlateGame({ id: "g_nfl_den_lv_dec20",  leagueKey: "nfl", leagueLabel: "NFL • Week 15", dateStr: "Sun, Dec 20, 2026", timeCT: "3:25 PM CT",  awayAbbr: "DEN", homeAbbr: "LV",  awayRecord: "10–3", homeRecord: "5–8", tvList: ["CBS"] }),
  g_nfl_det_min_dec20: makeSlateGame({ id: "g_nfl_det_min_dec20", leagueKey: "nfl", leagueLabel: "NFL • SNF",     dateStr: "Sun, Dec 20, 2026", timeCT: "7:20 PM CT",  awayAbbr: "DET", homeAbbr: "MIN", awayRecord: "10–3", homeRecord: "10–3", tvList: ["NBC", "Peacock"], storylines: ["Sunday Night Football clash between two 10–3 NFC North powerhouses in Minneapolis."] }),
  g_nfl_ne_kc_dec21:   makeSlateGame({ id: "g_nfl_ne_kc_dec21",   leagueKey: "nfl", leagueLabel: "NFL • MNF",     dateStr: "Mon, Dec 21, 2026", timeCT: "7:15 PM CT",  awayAbbr: "NE",  homeAbbr: "KC",  awayRecord: "7–6",  homeRecord: "9–4", tvList: ["ESPN"], storylines: ["Monday Night Football spotlight at Arrowhead Stadium."] }),
  g_ravens_dec27:      makeSlateGame({ id: "g_ravens_dec27",      leagueKey: "nfl", leagueLabel: "NFL • Week 16", dateStr: "Sun, Dec 27, 2026", timeCT: "12:00 PM CT", awayAbbr: "CLE", homeAbbr: "BAL", awayRecord: "TBD",  homeRecord: "TBD (after Dec 20)", venue: "M&T Bank Stadium • Baltimore, MD", tvList: ["TBD (Regional NFL Broadcast)"], storylines: ["AFC North home clash at M&T Bank Stadium.", "Official Week 16 starters, injury designations, and win probabilities update during game week."] }),
  g_ravens_dec31:      makeSlateGame({ id: "g_ravens_dec31",      leagueKey: "nfl", leagueLabel: "NFL • Week 17", dateStr: "Thu, Dec 31, 2026", timeCT: "7:15 PM CT",  awayAbbr: "BAL", homeAbbr: "CIN", awayRecord: "TBD",  homeRecord: "TBD", venue: "Paycor Stadium • Cincinnati, OH", tvList: ["TBD (Prime / National Broadcast)"], storylines: ["New Year's Eve primetime AFC North showdown in Cincinnati."] }),

  // --- NBA DEC 20 FULL SLATE + SPURS UPCOMING (CHRONOLOGICAL CT) ---
  g_nba_was_bkn_dec20: makeSlateGame({ id: "g_nba_was_bkn_dec20", leagueKey: "nba", leagueLabel: "NBA • Regular Season", dateStr: "Sun, Dec 20, 2026", timeCT: "2:00 PM CT", awayAbbr: "WAS", homeAbbr: "BKN", venue: "Barclays Center • Brooklyn, NY", tvList: ["NBA League Pass"] }),
  g_nba_hou_tor_dec20: makeSlateGame({ id: "g_nba_hou_tor_dec20", leagueKey: "nba", leagueLabel: "NBA • Regular Season", dateStr: "Sun, Dec 20, 2026", timeCT: "2:30 PM CT", awayAbbr: "HOU", homeAbbr: "TOR", venue: "Scotiabank Arena • Toronto, ON", tvList: ["NBA League Pass"] }),
  g_nba_phx_mem_dec20: makeSlateGame({ id: "g_nba_phx_mem_dec20", leagueKey: "nba", leagueLabel: "NBA • Regular Season", dateStr: "Sun, Dec 20, 2026", timeCT: "3:00 PM CT", awayAbbr: "PHX", homeAbbr: "MEM", venue: "FedExForum • Memphis, TN", tvList: ["NBA League Pass"] }),
  g_nba_uta_cle_dec20: makeSlateGame({ id: "g_nba_uta_cle_dec20", leagueKey: "nba", leagueLabel: "NBA • Regular Season", dateStr: "Sun, Dec 20, 2026", timeCT: "5:00 PM CT", awayAbbr: "UTA", homeAbbr: "CLE", venue: "Rocket Arena • Cleveland, OH", tvList: ["NBA League Pass"] }),
  g_nba_sac_mia_dec20: makeSlateGame({ id: "g_nba_sac_mia_dec20", leagueKey: "nba", leagueLabel: "NBA • Regular Season", dateStr: "Sun, Dec 20, 2026", timeCT: "5:00 PM CT", awayAbbr: "SAC", homeAbbr: "MIA", venue: "Kaseya Center • Miami, FL", tvList: ["NBA League Pass"] }),
  g_nba_okc_atl_dec20: makeSlateGame({ id: "g_nba_okc_atl_dec20", leagueKey: "nba", leagueLabel: "NBA • Regular Season", dateStr: "Sun, Dec 20, 2026", timeCT: "6:00 PM CT", awayAbbr: "OKC", homeAbbr: "ATL", venue: "State Farm Arena • Atlanta, GA", tvList: ["NBA League Pass"] }),
  g_spurs_dec20: {
    id: "g_spurs_dec20",
    leagueKey: "nba",
    isMyTeam: true,
    team: "spurs",
    league: "NBA • Regular Season",
    dateStr: "Sun, Dec 20, 2026",
    timeCT: "6:00 PM CT",
    venue: "Smoothie King Center • New Orleans, LA",
    matchup: "San Antonio Spurs at New Orleans Pelicans",
    awayTeam: "San Antonio Spurs",
    homeTeam: "New Orleans Pelicans",
    awayAbbr: "SAS",
    homeAbbr: "NOP",
    awayRecord: "23–5",
    homeRecord: "8–20",
    recordDetails: {
      away: "23–5 (1st West • 12–2 road • 8–2 last 10)",
      home: "8–20 (12th West • 4–11 home, Smoothie King Center)"
    },
    awayWinPct: 85.8,
    winProbText: "Spurs 85.8%  |  Pelicans 14.2%",
    liveStatus: "live",
    liveScore: "Spurs 40 – 32 Pelicans",
    liveClock: "Q2 • 8:39",
    preSeeded: true,
    reportUrl: "",
    lineups: {
      away: [
        { pos: "G", name: "Stephon Castle" },
        { pos: "G", name: "Dylan Harper" },
        { pos: "G/F", name: "Devin Vassell" },
        { pos: "F", name: "Julian Champagnie / Carter Bryant" },
        { pos: "C", name: "Victor Wembanyama" },
        { pos: "HC", name: "Mitch Johnson" }
      ],
      home: [
        { pos: "F", name: "Zion Williamson (23.4 PPG)" },
        { pos: "G/F/C", name: "Remaining Pelicans starters TBD" }
      ]
    },
    injuriesHeader: "Pre-Game Injury Report",
    injuries: {
      awayOut: ["De'Aaron Fox", "Keldon Johnson", "Jayden Quaintance", "Maliq Brown"],
      awayQ: [],
      homeOut: ["Bennedict Mathurin", "Karlo Matkovic", "Malik Dia", "Jaron Pierre Jr.", "Julian Reese"],
      homeQ: ["AJ Johnson (day-to-day / expected)", "Bryce McGowens (day-to-day / expected)"]
    },
    tvList: ["DAZN (SA Local)", "WOAI 4.2 CW (Select Games)", "NBA League Pass (Out-of-Market)", "Christmas: ABC / ESPN / Disney+"],
    statComparison: [
      { label: "PPG", away: "116.8", home: "114.3" },
      { label: "Opp PPG", away: "106.5", home: "119.8" },
      { label: "REB", away: "47.0", home: "43.0" },
      { label: "AST", away: "28.0", home: "23.2" },
      { label: "TO", away: "12.8", home: "15.4" }
    ],
    storylines: [
      "Victor Wembanyama is dominating on both ends at 31.0 PPG and an NBA-leading 3.8 BPG as San Antonio holds the #1 seed in the West (23–5, 12–2 on the road).",
      "Major two-way edge for San Antonio: +10.3 net scoring margin (116.8 PPG vs 106.5 allowed) and superior ball security (28.0 AST / 12.8 TO) against New Orleans' 119.8 PPG allowed and 15.4 TO.",
      "Trap-game watch: front end of a back-to-back with Milwaukee visiting San Antonio tomorrow night (Mon Dec 21, 7:00 PM CT)."
    ]
  },
  g_nba_det_bos_dec20: makeSlateGame({ id: "g_nba_det_bos_dec20", leagueKey: "nba", leagueLabel: "NBA • Regular Season", dateStr: "Sun, Dec 20, 2026", timeCT: "7:00 PM CT", awayAbbr: "DET", homeAbbr: "BOS", venue: "TD Garden • Boston, MA", tvList: ["NBA League Pass"] }),
  g_nba_gsw_mil_dec20: makeSlateGame({ id: "g_nba_gsw_mil_dec20", leagueKey: "nba", leagueLabel: "NBA • Regular Season", dateStr: "Sun, Dec 20, 2026", timeCT: "7:00 PM CT", awayAbbr: "GSW", homeAbbr: "MIL", venue: "Fiserv Forum • Milwaukee, WI", tvList: ["NBA League Pass"] }),
  g_nba_ind_lac_dec20: makeSlateGame({ id: "g_nba_ind_lac_dec20", leagueKey: "nba", leagueLabel: "NBA • Regular Season", dateStr: "Sun, Dec 20, 2026", timeCT: "9:00 PM CT", awayAbbr: "IND", homeAbbr: "LAC", venue: "Intuit Dome • Inglewood, CA", tvList: ["NBA League Pass"] }),
  g_spurs_dec21: makeSlateGame({ id: "g_spurs_dec21", leagueKey: "nba", leagueLabel: "NBA • Regular Season", dateStr: "Mon, Dec 21, 2026", timeCT: "7:00 PM CT", awayAbbr: "MIL", homeAbbr: "SAS", venue: "Frost Bank Center • San Antonio, TX", tvList: ["TBD (Local / NBA League Pass)"], storylines: ["Second night of a back-to-back as San Antonio returns home to host Milwaukee."] }),
  g_spurs_dec23: makeSlateGame({ id: "g_spurs_dec23", leagueKey: "nba", leagueLabel: "NBA • Regular Season", dateStr: "Wed, Dec 23, 2026", timeCT: "6:30 PM CT", awayAbbr: "SAS", homeAbbr: "BKN", venue: "Barclays Center • Brooklyn, NY", tvList: ["WOAI 4.2 CW", "DAZN", "NBA TV"], storylines: ["East Coast road stop in Brooklyn right before the Christmas Day showcase in New York."] }),
  g_spurs_dec25: makeSlateGame({ id: "g_spurs_dec25", leagueKey: "nba", leagueLabel: "NBA • Christmas Day",  dateStr: "Fri, Dec 25, 2026", timeCT: "11:00 AM CT", awayAbbr: "SAS", homeAbbr: "NYK", venue: "Madison Square Garden • New York, NY", tvList: ["ABC", "ESPN", "Disney+"], storylines: ["Christmas Day national matinee tip-off at Madison Square Garden (11:00 AM CT)."] }),
  g_spurs_dec27: makeSlateGame({ id: "g_spurs_dec27", leagueKey: "nba", leagueLabel: "NBA • Regular Season", dateStr: "Sun, Dec 27, 2026", timeCT: "6:00 PM CT", awayAbbr: "ATL", homeAbbr: "SAS", venue: "Frost Bank Center • San Antonio, TX", tvList: ["TBD (Local / NBA League Pass)"], storylines: ["Sunday evening home matchup in San Antonio following the Christmas road trip."] }),
  g_spurs_dec29: makeSlateGame({ id: "g_spurs_dec29", leagueKey: "nba", leagueLabel: "NBA • Regular Season", dateStr: "Tue, Dec 29, 2026", timeCT: "7:00 PM CT", awayAbbr: "SAS", homeAbbr: "MEM", venue: "FedExForum • Memphis, TN", tvList: ["TBD (Local / NBA League Pass)"], storylines: ["Southwest Division road tilt in Memphis."] }),
  g_spurs_dec31: makeSlateGame({ id: "g_spurs_dec31", leagueKey: "nba", leagueLabel: "NBA • Regular Season", dateStr: "Thu, Dec 31, 2026", timeCT: "12:00 PM CT", awayAbbr: "SAS", homeAbbr: "CHA", venue: "Spectrum Center • Charlotte, NC", tvList: ["TBD (Local / NBA League Pass)"], storylines: ["New Year's Eve noon tip-off in Charlotte to close out December."] })
};

function loadSportsReportsCache() {
  const merged = {};
  Object.keys(DEFAULT_SPORTS_REPORTS).forEach((id) => {
    merged[id] = Object.assign({}, DEFAULT_SPORTS_REPORTS[id]);
  });
  try {
    const raw = window.localStorage.getItem(SPORTS_CACHE_KEY);
    if (!raw) {
      window.localStorage.setItem(SPORTS_CACHE_KEY, JSON.stringify(merged));
      return merged;
    }
    const parsed = JSON.parse(raw) || {};
    Object.keys(parsed).forEach((id) => {
      if (merged[id]) {
        const def = DEFAULT_SPORTS_REPORTS[id];
        merged[id] = Object.assign({}, def, parsed[id], {
          leagueKey: def.leagueKey,
          isMyTeam: def.isMyTeam,
          team: def.team,
          awayAbbr: def.awayAbbr,
          homeAbbr: def.homeAbbr
        });
      }
    });
    return merged;
  } catch (err) {
    return merged;
  }
}

const SPORTS_REPORTS_CACHE = loadSportsReportsCache();

// v4.5.0: Default on opening Sports: All Teams, leading with live/today/next game
let sportsLeague = "nfl"; // "nfl" | "nba"
let sportsScope = "all";  // "all" | "my"
let sportsViewMode = "matchup"; // "matchup" | "overview" | "profile"
let sportsPrevViewMode = "matchup";
let sportsSelectedGameId = "";
let sportsProfileKey = "nfl_BAL";

const sportsGamesList = document.getElementById("sportsGamesList");
const sportsOverviewView = document.getElementById("sportsOverviewView");
const sportsDetailView = document.getElementById("sportsDetailView");
const sportsTeamProfileView = document.getElementById("sportsTeamProfileView");
const sportsChooseTeamView = document.getElementById("sportsChooseTeamView");
let sportsChooseLeague = "nfl";
let sportsChooseSelectedKey = "nfl_BAL";
let sportsChooseReturnMode = "matchup";
const sportsLeagueBtns = Array.from(document.querySelectorAll("[data-sports-league]"));
const sportsScopeBtns = Array.from(document.querySelectorAll("[data-sports-scope]"));
const sportsQuickProfileBtn = document.getElementById("sportsQuickProfileBtn");

function getSportsLocalDateISO(offsetDays) {
  const d = new Date();
  if (offsetDays) d.setDate(d.getDate() + offsetDays);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return y + "-" + m + "-" + day;
}

function isSportsGamePastOrFinal(g) {
  if (!g) return false;
  if (g.liveStatus === "final") return true;
  const todayIso = getSportsLocalDateISO(0);
  return Boolean(g.dateStr && g.dateStr < todayIso && g.liveStatus !== "live");
}

function getFilteredSportsGames() {
  const todayIso = getSportsLocalDateISO(0);
  const cutoffIso = getSportsLocalDateISO(-7);
  const list = SPORTS_GAME_IDS.map((id) => SPORTS_REPORTS_CACHE[id]).filter((g) => {
    if (!g || g.leagueKey !== sportsLeague) return false;
    if (sportsScope === "my" && !g.isMyTeam) return false;
    // Hide past games older than 7 days (previous week only)
    if (g.dateStr && g.dateStr < cutoffIso) return false;
    return true;
  });
  // Order: 1) Live now, 2) Today / Upcoming (chronological, My Teams prioritized on same date),
  //        3) Completed/past within last 7 days (most recent first, ghosted at the tail)
  return list.sort((a, b) => {
    const rank = (x) => {
      if (x.liveStatus === "live") return 0;
      if (!isSportsGamePastOrFinal(x)) return 1;
      return 2;
    };
    const ra = rank(a), rb = rank(b);
    if (ra !== rb) return ra - rb;
    if (ra === 2) {
      // Past games: most recent first
      const cmp = String(b.dateStr || "").localeCompare(String(a.dateStr || ""));
      if (cmp !== 0) return cmp;
      return (b.isMyTeam ? 1 : 0) - (a.isMyTeam ? 1 : 0);
    }
    // Live or upcoming: earliest first, then My Teams first on same date
    const cmp = String(a.dateStr || "").localeCompare(String(b.dateStr || ""));
    if (cmp !== 0) return cmp;
    if (Boolean(a.isMyTeam) !== Boolean(b.isMyTeam)) return a.isMyTeam ? -1 : 1;
    return String(a.startIso || a.timeCT || "").localeCompare(String(b.startIso || b.timeCT || ""));
  });
}

function pickCurrentSportsGameId(filteredGames) {
  if (!filteredGames || !filteredGames.length) return "";
  const liveG = filteredGames.find((g) => g.liveStatus === "live");
  if (liveG) return liveG.id;
  const todayIso = getSportsLocalDateISO(0);
  const todayG = filteredGames.find((g) => !isSportsGamePastOrFinal(g) && g.dateStr === todayIso);
  if (todayG) return todayG.id;
  const nextG = filteredGames.find((g) => !isSportsGamePastOrFinal(g));
  if (nextG) return nextG.id;
  return filteredGames[0].id;
}

function syncSportsControls() {
  sportsLeagueBtns.forEach((b) => b.classList.toggle("active", b.dataset.sportsLeague === sportsLeague));
  sportsScopeBtns.forEach((b) => b.classList.toggle("active", b.dataset.sportsScope === sportsScope));
  if (sportsQuickProfileBtn) {
    sportsQuickProfileBtn.textContent = sportsLeague === "nfl" ? "Ravens Profile ↗" : "Spurs Profile ↗";
  }
}

sportsLeagueBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    sportsLeague = btn.dataset.sportsLeague;
    sportsViewMode = "matchup";
    const list = getFilteredSportsGames();
    sportsSelectedGameId = pickCurrentSportsGameId(list);
    renderSportsMenu();
  });
});

sportsScopeBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    sportsScope = btn.dataset.sportsScope;
    if (sportsViewMode === "profile") sportsViewMode = "matchup";
    const list = getFilteredSportsGames();
    if (!list.some((g) => g.id === sportsSelectedGameId)) {
      sportsSelectedGameId = pickCurrentSportsGameId(list);
    }
    renderSportsMenu();
  });
});

if (sportsQuickProfileBtn) {
  sportsQuickProfileBtn.addEventListener("click", () => {
    openTeamProfile(sportsLeague === "nfl" ? "nfl_BAL" : "nba_SAS");
  });
}

function formatShortSportsDate(dateStr) {
  return (dateStr || "").replace(/,\s*\d{4}$/, "");
}

function buildFaceoffHeaderHtml(g) {
  const lk = inferGameLeagueKey(g);
  const myCode = g.team === "ravens" ? "BAL" : (g.team === "spurs" ? "SAS" : null);
  const leftCode = myCode ? myCode : g.awayAbbr;
  const rightCode = myCode ? (g.awayAbbr === myCode ? g.homeAbbr : g.awayAbbr) : g.homeAbbr;
  const leftIsAway = g.awayAbbr === leftCode;
  const leftName = leftIsAway ? g.awayTeam : g.homeTeam;
  const rightName = leftIsAway ? g.homeTeam : g.awayTeam;
  const leftRec = leftIsAway ? g.awayRecord : g.homeRecord;
  const rightRec = leftIsAway ? g.homeRecord : g.awayRecord;
  const leftRole = leftIsAway ? "AWAY" : "HOME";
  const rightRole = leftIsAway ? "HOME" : "AWAY";

  const leftImg = getTeamPortrait(lk, leftCode);
  const rightImg = getTeamPortrait(lk, rightCode);
  const lm = TEAM_META[lk + "_" + leftCode] || { primary: "#7c4dff", accent: "#d4af37" };
  const rm = TEAM_META[lk + "_" + rightCode] || { primary: "#ffb612", accent: "#ffffff" };

  // Visually verified natural facing direction of every embedded NFL & NBA portrait
  const PORTRAIT_FACING = {
    // NFL (15)
    NFL_BAL: "right", NFL_DET: "right", NFL_NE: "right", NFL_DAL: "right",
    NFL_CAR: "right", NFL_MIA: "right", NFL_GB: "right", NFL_JAX: "right", NFL_HOU: "right",
    NFL_PIT: "left",  NFL_CLE: "left",  NFL_CIN: "left", NFL_NYG: "left", NFL_KC: "left", NFL_MIN: "left",
    // NBA (20)
    NBA_SAS: "right", NBA_BOS: "right", NBA_GSW: "right", NBA_DET: "right", NBA_HOU: "right",
    NBA_IND: "right", NBA_MIA: "right", NBA_LAC: "right", NBA_OKC: "right", NBA_PHX: "right",
    NBA_SAC: "right", NBA_TOR: "right", NBA_UTA: "right", NBA_WAS: "right",
    NBA_ATL: "left",  NBA_BKN: "left",  NBA_CHA: "left",  NBA_CLE: "left",  NBA_MEM: "left",
    NBA_MIL: "left",  NBA_NOP: "left",  NBA_NYK: "left"
  };
  const renderSideInner = (code, name, img, meta, side) => {
    if (img) {
      const pKey = String(lk).toUpperCase() + "_" + String(code).toUpperCase();
      const naturalDir = PORTRAIT_FACING[pKey] || "right";
      const shouldMirror = (side === "left" && naturalDir === "left") || (side === "right" && naturalDir === "right");
      return '<img class="faceoff-img' + (shouldMirror ? ' faceoff-mirror' : '') + '" src="' + img + '" alt="' + name + ' mascot portrait" />';
    }
    return '<div class="faceoff-crest-panel" style="--crest-c1:' + meta.primary + ';--crest-c2:' + meta.accent + ';">' +
      '<div class="faceoff-crest-badge">' + code + "</div>" +
      '<div class="faceoff-crest-name">' + name + "</div>" +
    "</div>";
  };

  const leftBolt = lm.bolt || lm.primary;
  const rightBolt = rm.bolt || rm.primary;
  return (
    '<div class="faceoff-header" style="--left-color:' + leftBolt + ';--left-glow:' + lm.accent + ';--right-color:' + rightBolt + ';--right-glow:' + rm.accent + ';">' +
      '<div class="faceoff-grid">' +
        '<div class="faceoff-col faceoff-col-left">' +
          '<button type="button" class="faceoff-col-btn" data-open-profile="' + lk + "_" + leftCode + '" title="Open ' + leftName + ' Team Profile">' +
            renderSideInner(leftCode, leftName, leftImg, lm, "left") +
            '<span class="faceoff-profile-hint">Profile ↗</span>' +
          "</button>" +
        "</div>" +
        '<div class="faceoff-col faceoff-col-right">' +
          '<button type="button" class="faceoff-col-btn" data-open-profile="' + lk + "_" + rightCode + '" title="Open ' + rightName + ' Team Profile">' +
            renderSideInner(rightCode, rightName, rightImg, rm, "right") +
            '<span class="faceoff-profile-hint">Profile ↗</span>' +
          "</button>" +
        "</div>" +
        '<div class="faceoff-lightning-wrap" aria-hidden="true">' +
          '<div class="faceoff-aura"></div>' +
          '<svg class="faceoff-lightning-svg" viewBox="0 0 64 320" preserveAspectRatio="none">' +
            '<path class="faceoff-bolt-left" d="M32 0 L24 34 L36 66 L22 104 L38 144 L23 186 L37 224 L25 268 L33 320" />' +
            '<path class="faceoff-bolt-right" d="M33 0 L41 38 L27 74 L42 116 L26 158 L41 198 L28 242 L39 282 L31 320" />' +
            '<path class="faceoff-bolt-core" d="M32 0 L29 36 L34 70 L28 110 L35 150 L29 192 L35 234 L30 274 L32 320" />' +
          "</svg>" +
        "</div>" +
        '<div class="faceoff-bottom-bar">' +
          '<span class="faceoff-rec-left"><span>' + leftCode + '</span><span class="faceoff-rec-pill">' + leftRec + " • " + leftRole + "</span></span>" +
          '<span class="faceoff-vs-chip">' + (leftIsAway ? "AT" : "VS") + "</span>" +
          '<span class="faceoff-rec-right"><span class="faceoff-rec-pill">' + rightRec + " • " + rightRole + "</span><span>" + rightCode + "</span></span>" +
        "</div>" +
      "</div>" +
    "</div>"
  );
}

function openTeamProfile(profileKey) {
  if (sportsViewMode !== "profile") sportsPrevViewMode = sportsViewMode;
  sportsProfileKey = String(profileKey || "nfl_BAL");
  sportsViewMode = "profile";
  renderSportsMenu();
  if (sportsTeamProfileView && typeof sportsTeamProfileView.scrollIntoView === "function") {
    try { sportsTeamProfileView.scrollIntoView({ behavior: "smooth", block: "start" }); } catch (e) {}
  }
}

function spawnMkPieBurst(containerEl, colorHex) {
  if (!containerEl || (state && state.motionPaused)) return;
  const old = containerEl.querySelector(".mk-pie-burst-svg");
  if (old) old.remove();
  const svgNS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(svgNS, "svg");
  svg.setAttribute("viewBox", "0 0 200 200");
  svg.setAttribute("class", "mk-pie-burst-svg");
  svg.setAttribute("aria-hidden", "true");
  svg.style.setProperty("--pie-color", colorHex || "#f4cf66");
  const path = document.createElementNS(svgNS, "path");
  path.setAttribute("class", "mk-pie-wedge");
  path.setAttribute("d", "M 100 100 L 100 14 A 86 86 0 0 1 174.5 143 Z");
  svg.appendChild(path);
  containerEl.appendChild(svg);
  setTimeout(() => { if (svg.parentNode) svg.remove(); }, 720);
}

function openChooseTeam(leagueKey, preselectKey) {
  if (sportsViewMode !== "choose") {
    sportsChooseReturnMode = sportsViewMode || "matchup";
  }
  // Default immediately onto Ravens (NFL_BAL) on entry unless explicitly opening NBA
  const lk = leagueKey === "nba" ? "nba" : "nfl";
  sportsChooseLeague = lk;
  if (lk === "nfl") {
    sportsChooseSelectedKey = "nfl_BAL";
  } else {
    sportsChooseSelectedKey = (preselectKey && TEAM_META[preselectKey]) ? preselectKey : "nba_SAS";
  }
  sportsViewMode = "choose";
  renderSportsMenu();
}

function getChooseTeamRecord(lk, abbr) {
  const normKey = lk + "_" + abbr;
  if (TEAM_PROFILES[normKey] && TEAM_PROFILES[normKey].record) {
    return TEAM_PROFILES[normKey].record;
  }
  const g = SPORTS_GAME_IDS.map((id) => SPORTS_REPORTS_CACHE[id])
    .find((x) => x && x.leagueKey === lk && (x.awayAbbr === abbr || x.homeAbbr === abbr));
  if (g) return g.awayAbbr === abbr ? g.awayRecord : g.homeRecord;
  return "2026 Season";
}

function getChooseTeamFirstGame(lk, abbr) {
  return SPORTS_GAME_IDS.map((id) => SPORTS_REPORTS_CACHE[id])
    .find((x) => x && x.leagueKey === lk && (x.awayAbbr === abbr || x.homeAbbr === abbr)) || null;
}

function updateChooseHeroSpotlight(selKey, triggerEffects) {
  const heroStage = document.getElementById("mkHeroStage");
  if (!heroStage) return;
  const parts = String(selKey || "nfl_BAL").split("_");
  const lk = (parts[0] || "nfl").toLowerCase();
  const selAbbr = (parts[1] || "BAL").toUpperCase();
  const selMeta = TEAM_META[selKey] || { name: selAbbr, primary: "#6f42ff", accent: "#d4af37", div: lk.toUpperCase() };
  const selPortrait = getTeamPortrait(lk, selAbbr);
  const selRec = getChooseTeamRecord(lk, selAbbr);
  const selGame = getChooseTeamFirstGame(lk, selAbbr);
  const seeded = TEAM_PROFILES[selKey];
  const standingTxt = (seeded && seeded.standing) ? seeded.standing : (selMeta.div + " • 2026 Season");
  const primaryClr = selMeta.bolt || selMeta.primary || "#6f42ff";

  heroStage.style.setProperty("--mk-primary", primaryClr);
  heroStage.style.setProperty("--mk-accent", selMeta.accent || "#d4af37");

  const spotVisualHtml = selPortrait
    ? '<img class="mk-spotlight-img" src="' + selPortrait + '" alt="' + selMeta.name + ' mascot portrait" />'
    : '<div class="mk-tile-crest" style="--tile-c1:' + selMeta.primary + ';--tile-c2:' + selMeta.accent + ';"><div class="mk-tile-crest-badge" style="width:74px;height:74px;font-size:1.45rem;">' + selAbbr + "</div></div>";

  heroStage.innerHTML =
    '<div class="mk-hero-portrait-wrap" id="mkHeroPortraitWrap">' +
      '<svg class="mk-hero-lightning-svg" id="mkHeroLightningSvg" viewBox="0 0 220 220" preserveAspectRatio="none" aria-hidden="true">' +
        '<path class="mk-bolt-main" d="M12 20 L62 6 L112 18 L164 5 L208 18 L215 72 L203 122 L216 174 L204 208 L150 216 L98 204 L46 215 L10 202 L5 148 L17 98 L6 48 Z" />' +
        '<path class="mk-bolt-core" d="M12 20 L62 6 L112 18 L164 5 L208 18 L215 72 L203 122 L216 174 L204 208 L150 216 L98 204 L46 215 L10 202 L5 148 L17 98 L6 48 Z" />' +
      "</svg>" +
      '<div class="mk-spotlight-frame">' + spotVisualHtml + "</div>" +
    "</div>" +
    '<div class="mk-hero-info">' +
      '<div class="mk-spotlight-kicker">' + lk.toUpperCase() + " • " + (selMeta.div || "League") + "</div>" +
      '<h3 class="mk-spotlight-name">' + selMeta.name + "</h3>" +
      '<div class="mk-spotlight-standing">' + standingTxt + "</div>" +
      '<div class="mk-spotlight-meta">' +
        '<span class="mk-spotlight-pill">Record: ' + selRec + "</span>" +
        (selPortrait ? '<span class="mk-spotlight-pill">✦ Portrait</span>' : "") +
      "</div>" +
      '<div class="mk-spotlight-actions">' +
        '<button type="button" class="mk-action-btn" id="mkOpenProfileBtn">View Team Card ↗</button>' +
        (selGame ? '<button type="button" class="mk-action-btn secondary" id="mkOpenMatchupBtn">' + selGame.awayAbbr + " @ " + selGame.homeAbbr + " →</button>" : "") +
      "</div>" +
    "</div>";

  const openProfBtn = document.getElementById("mkOpenProfileBtn");
  if (openProfBtn) {
    openProfBtn.addEventListener("click", () => openTeamProfile(sportsChooseSelectedKey));
  }
  const openMatchupBtn = document.getElementById("mkOpenMatchupBtn");
  if (openMatchupBtn && selGame) {
    openMatchupBtn.addEventListener("click", () => {
      sportsLeague = selGame.leagueKey;
      if (!selGame.isMyTeam) sportsScope = "all";
      sportsSelectedGameId = selGame.id;
      sportsViewMode = "matchup";
      renderSportsMenu();
    });
  }

  if (triggerEffects && !(state && state.motionPaused)) {
    heroStage.classList.remove("is-transitioning");
    void heroStage.offsetWidth;
    heroStage.classList.add("is-transitioning");
    const boltSvg = document.getElementById("mkHeroLightningSvg");
    if (boltSvg) {
      boltSvg.classList.remove("is-zapping");
      void boltSvg.offsetWidth;
      boltSvg.classList.add("is-zapping");
    }
    const heroWrap = document.getElementById("mkHeroPortraitWrap");
    spawnMkPieBurst(heroWrap, primaryClr);
  }
}

function renderChooseTeamScreen() {
  if (!sportsChooseTeamView) return;
  const lk = sportsChooseLeague === "nba" ? "nba" : "nfl";
  const prefix = lk + "_";
  const myAbbr = lk === "nba" ? "SAS" : "BAL";

  const teamKeys = Object.keys(TEAM_META)
    .filter((k) => k.startsWith(prefix))
    .sort((a, b) => {
      const abbrA = a.slice(prefix.length);
      const abbrB = b.slice(prefix.length);
      if (abbrA === myAbbr) return -1;
      if (abbrB === myAbbr) return 1;
      const hasPA = !!getTeamPortrait(lk, abbrA);
      const hasPB = !!getTeamPortrait(lk, abbrB);
      if (hasPA !== hasPB) return hasPA ? -1 : 1;
      return TEAM_META[a].name.localeCompare(TEAM_META[b].name);
    });

  if (!teamKeys.includes(sportsChooseSelectedKey)) {
    sportsChooseSelectedKey = teamKeys[0] || (lk === "nba" ? "nba_SAS" : "nfl_BAL");
  }

  const tilesHtml = teamKeys.map((k) => {
    const abbr = k.slice(prefix.length);
    const m = TEAM_META[k];
    const p = getTeamPortrait(lk, abbr);
    const isSel = k === sportsChooseSelectedKey;
    const visual = p
      ? '<img class="mk-tile-img" src="' + p + '" alt="' + m.name + '" loading="lazy" />'
      : '<div class="mk-tile-crest"><div class="mk-tile-crest-badge">' + abbr + "</div></div>";
    return (
      '<button type="button" class="mk-tile' + (isSel ? " is-selected" : "") + '" ' +
      'data-mk-team="' + k + '" aria-pressed="' + (isSel ? "true" : "false") + '" ' +
      'aria-label="' + m.name + '" ' +
      'style="--tile-c1:' + (m.bolt || m.primary) + ';--tile-c2:' + m.accent + ';">' +
        '<div class="mk-tile-inner">' +
          '<div class="mk-tile-visual">' + visual + "</div>" +
          '<span class="mk-tile-label">' + abbr + "</span>" +
        "</div>" +
      "</button>"
    );
  }).join("");

  sportsChooseTeamView.innerHTML =
    '<header class="mk-fs-topbar">' +
      '<button type="button" class="sports-back-arrow" id="sportsChooseBackBtn" aria-label="Back">← Back</button>' +
      '<h2 class="mk-title-text">CHOOSE TEAM</h2>' +
      '<div class="mk-league-tabs" role="tablist" aria-label="Choose Team League">' +
        '<button type="button" class="mk-league-tab' + (lk === "nfl" ? " active" : "") + '" data-mk-league="nfl" role="tab" aria-selected="' + (lk === "nfl" ? "true" : "false") + '">NFL</button>' +
        '<button type="button" class="mk-league-tab' + (lk === "nba" ? " active" : "") + '" data-mk-league="nba" role="tab" aria-selected="' + (lk === "nba" ? "true" : "false") + '">NBA</button>' +
      "</div>" +
    "</header>" +
    '<section class="mk-hero-stage" id="mkHeroStage" aria-live="polite"></section>' +
    '<div class="mk-grid-scroll">' +
      '<div class="mk-roster-grid" id="mkRosterGrid" role="group" aria-label="' + lk.toUpperCase() + ' Team Roster">' + tilesHtml + "</div>" +
    "</div>";

  const backBtn = document.getElementById("sportsChooseBackBtn");
  if (backBtn) {
    backBtn.addEventListener("click", () => {
      sportsViewMode = sportsChooseReturnMode || "matchup";
      renderSportsMenu();
    });
  }
  sportsChooseTeamView.querySelectorAll("[data-mk-league]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const nextLk = btn.dataset.mkLeague;
      if (nextLk === sportsChooseLeague) return;
      sportsChooseLeague = nextLk;
      sportsChooseSelectedKey = nextLk === "nba" ? "nba_SAS" : "nfl_BAL";
      renderChooseTeamScreen();
    });
  });

  sportsChooseTeamView.querySelectorAll("[data-mk-team]").forEach((tile) => {
    tile.addEventListener("click", () => {
      const pickedKey = tile.dataset.mkTeam;
      sportsChooseSelectedKey = pickedKey;
      sportsChooseTeamView.querySelectorAll(".mk-tile").forEach((t) => {
        const active = t.dataset.mkTeam === pickedKey;
        t.classList.toggle("is-selected", active);
        t.setAttribute("aria-pressed", active ? "true" : "false");
      });
      const m = TEAM_META[pickedKey] || {};
      spawnMkPieBurst(tile, m.bolt || m.primary || "#f4cf66");
      updateChooseHeroSpotlight(pickedKey, true);
    });
  });

  // Initial dramatic entrance (Ravens default in NFL / Spurs in NBA)
  updateChooseHeroSpotlight(sportsChooseSelectedKey, true);
  const initTile = sportsChooseTeamView.querySelector('.mk-tile[data-mk-team="' + sportsChooseSelectedKey + '"]');
  if (initTile) {
    const m = TEAM_META[sportsChooseSelectedKey] || {};
    spawnMkPieBurst(initTile, m.bolt || m.primary || "#f4cf66");
  }
}

function renderSportsMenu() {
  syncSportsControls();
  const filteredGames = getFilteredSportsGames();

  if (!filteredGames.some((g) => g.id === sportsSelectedGameId) && filteredGames.length) {
    sportsSelectedGameId = pickCurrentSportsGameId(filteredGames);
  }

  // Render chronological horizontal game carousel (live/upcoming lead; past <=7d ghosted)
  sportsGamesList.innerHTML = "";
  let activeBtnEl = null;
  if (!filteredGames.length) {
    const emptyCard = document.createElement("div");
    emptyCard.className = "sports-empty-carousel";
    emptyCard.textContent = "No games in the last 7 days or upcoming window — tap ↻ Refresh for live updates.";
    sportsGamesList.appendChild(emptyCard);
  }
  filteredGames.forEach((g) => {
    const isActive = sportsViewMode === "matchup" && g.id === sportsSelectedGameId;
    const isPast = isSportsGamePastOrFinal(g);
    const isLive = g.liveStatus === "live";
    const btn = document.createElement("button");
    btn.type = "button";
    btn.setAttribute("role", "tab");
    btn.setAttribute("aria-selected", isActive ? "true" : "false");
    const teamClass = g.team === "ravens" ? "team-ravens" : (g.team === "spurs" ? "team-spurs" : ("team-" + g.leagueKey));
    btn.className = "game-pill-card " + teamClass + (isActive ? " is-active" : "") + (isPast ? " is-past-ghosted" : "") + (isLive ? " is-live-pill" : "");
    const tagCls = isLive ? " is-live-ruby" : (isPast ? " is-final-tag" : "");
    const pillBadge = isLive
      ? "LIVE"
      : (isPast ? (g.liveClock || "FINAL") : (g.tvList && g.tvList[0] && g.tvList[0].length <= 8 ? g.tvList[0] : g.leagueKey.toUpperCase()));
    const bottomLine = isLive
      ? ((g.liveScore || "") + (g.liveClock ? " • " + g.liveClock : ""))
      : (isPast ? (g.liveScore || "Final") : (g.timeCT || "TBD"));
    btn.innerHTML =
      '<div class="game-pill-top">' +
        '<span class="game-pill-abbr">' + g.awayAbbr + " @ " + g.homeAbbr + "</span>" +
        '<span class="game-pill-tag' + tagCls + '">' + pillBadge + "</span>" +
      "</div>" +
      '<span class="game-pill-date">' + formatShortSportsDate(g.dateStr) + "</span>" +
      '<span class="game-pill-time">' + bottomLine + "</span>";
    btn.addEventListener("click", () => {
      sportsSelectedGameId = g.id;
      sportsViewMode = "matchup";
      renderSportsMenu();
    });
    if (isActive) activeBtnEl = btn;
    sportsGamesList.appendChild(btn);
  });

  if (activeBtnEl) {
    try {
      activeBtnEl.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
    } catch (e) {}
  }

  sportsOverviewView.classList.toggle("hidden", sportsViewMode !== "overview");
  sportsDetailView.classList.toggle("hidden", sportsViewMode !== "matchup");
  sportsTeamProfileView.classList.toggle("hidden", sportsViewMode !== "profile");
  if (sportsChooseTeamView) sportsChooseTeamView.classList.toggle("hidden", sportsViewMode !== "choose");
  document.body.classList.toggle("mk-fullscreen-active", activeScreen === "sports" && sportsViewMode === "choose");

  if (sportsViewMode === "overview") {
    renderSportsOverview(filteredGames);
  } else if (sportsViewMode === "profile") {
    renderTeamProfile(sportsProfileKey);
  } else if (sportsViewMode === "choose") {
    renderChooseTeamScreen();
  } else if (SPORTS_REPORTS_CACHE[sportsSelectedGameId]) {
    renderSportsDetail(SPORTS_REPORTS_CACHE[sportsSelectedGameId]);
  } else {
    sportsDetailView.innerHTML = '<div class="sports-empty-detail">No matching games in the current 7-day / upcoming window. Tap <strong>↻ Refresh</strong> or switch leagues.</div>';
  }
}

function renderSportsOverview(games) {
  const cardsHtml = games.map((g) => {
    const isPast = isSportsGamePastOrFinal(g);
    const cls = (g.team === "ravens" ? "is-my-team" : (g.team === "spurs" ? "is-my-spurs" : "")) + (isPast ? " is-past-ghosted" : "");
    const tagCls = g.liveStatus === "live" ? " is-live-ruby" : (isPast ? " is-final-tag" : "");
    const tagTxt = g.liveStatus === "live" ? "LIVE" : (isPast ? (g.liveClock || "FINAL") : (g.preSeeded ? "FULL" : g.leagueKey.toUpperCase()));
    const subLine = g.liveScore
      ? (g.liveScore + (g.liveClock ? " • " + g.liveClock : ""))
      : (formatShortSportsDate(g.dateStr) + " • " + g.timeCT);
    return '<button type="button" class="sports-overview-card ' + cls + '" data-pick-game="' + g.id + '">' +
      '<div class="game-pill-top"><span class="game-pill-abbr">' + g.awayAbbr + " @ " + g.homeAbbr + '</span><span class="game-pill-tag' + tagCls + '">' + tagTxt + "</span></div>" +
      '<div class="game-pill-date">' + subLine + "</div>" +
      '<div class="game-pill-time">' + g.awayRecord + " vs " + g.homeRecord + (g.tvList && g.tvList[0] ? " • " + g.tvList[0] : "") + "</div>" +
    "</button>";
  }).join("");

  sportsOverviewView.innerHTML =
    '<div class="sports-featured-profiles">' +
      '<button type="button" class="sports-profile-banner-btn bal" data-open-profile="nfl_BAL"><span>Baltimore Ravens<br><small style="font-weight:600;opacity:0.82;">4–9 • Team Profile</small></span><span>↗</span></button>' +
      '<button type="button" class="sports-profile-banner-btn sas" data-open-profile="nba_SAS"><span>San Antonio Spurs<br><small style="font-weight:600;opacity:0.82;">23–5 • Team Profile</small></span><span>↗</span></button>' +
    "</div>" +
    '<div class="sports-overview-grid">' + cardsHtml + "</div>";

  sportsOverviewView.querySelectorAll("[data-pick-game]").forEach((btn) => {
    btn.addEventListener("click", () => {
      sportsSelectedGameId = btn.dataset.pickGame;
      sportsViewMode = "matchup";
      renderSportsMenu();
    });
  });
  sportsOverviewView.querySelectorAll("[data-open-profile]").forEach((btn) => {
    btn.addEventListener("click", () => openTeamProfile(btn.dataset.openProfile));
  });
}

function renderSportsDetail(g) {
  if (!g) return;
  const isRavens = g.team === "ravens";
  const isSpurs = g.team === "spurs";
  const awayMeta = TEAM_META[g.leagueKey + "_" + g.awayAbbr] || { primary: "#4f31b8", accent: "#d4af37" };
  const barColor = "linear-gradient(90deg, " + (awayMeta.bolt || awayMeta.primary) + ", " + awayMeta.accent + ")";

  const teamUpcoming = SPORTS_GAME_IDS.map((id) => SPORTS_REPORTS_CACHE[id])
    .filter((x) => x && x.leagueKey === g.leagueKey && (x.awayAbbr === g.awayAbbr || x.homeAbbr === g.awayAbbr || x.awayAbbr === g.homeAbbr || x.homeAbbr === g.homeAbbr))
    .slice(0, 7)
    .map((x) => formatShortSportsDate(x.dateStr) + " — " + x.awayAbbr + " @ " + x.homeAbbr + " • " + x.timeCT);

  const nextArr = isRavens ? RAVENS_NEXT_GAMES : (isSpurs ? SPURS_NEXT_GAMES : teamUpcoming);
  const nextList = '<ul class="report-next-list">' + nextArr.map((l) => "<li>" + l + "</li>").join("") + "</ul>";
  const tvHtml = '<div class="tv-pills-wrap">' + (g.tvList || []).map((c) => '<span class="tv-pill">' + c + "</span>").join("") + "</div>";

  const isPastDetail = isSportsGamePastOrFinal(g);
  let probHtml = '<span class="tbd-note">Live matchup • No betting odds displayed</span>';
  if (isPastDetail) {
    probHtml = '<div class="sports-final-summary-note"><strong>' + (g.liveClock || "FINAL") + ':</strong> ' + (g.liveScore || (g.awayAbbr + " @ " + g.homeAbbr)) + ' — Completed game (actual final score).</div>';
  } else if (g.liveStatus === "live") {
    probHtml = '<div class="sports-live-summary-note"><strong>IN PROGRESS:</strong> ' + (g.liveScore || (g.awayAbbr + " @ " + g.homeAbbr)) + (g.liveClock ? " (" + g.liveClock + ")" : "") + '</div>';
  } else if (g.awayWinPct !== null && g.awayWinPct !== undefined) {
    const homePct = Number((100 - g.awayWinPct).toFixed(1));
    probHtml =
      '<div class="prob-bar-wrap">' +
        '<div class="prob-labels"><span>' + g.awayAbbr + " (" + g.awayWinPct + "%)</span><span>" + g.homeAbbr + " (" + homePct + "%)</span></div>" +
        '<div class="prob-bar-track"><div class="prob-bar-my" style="width:' + g.awayWinPct + "%;background:" + barColor + ';"></div><div class="prob-bar-opp" style="width:' + homePct + '%;"></div></div>' +
        '<div style="font-size:0.74rem;color:rgba(244,238,220,0.88);font-weight:700;">' + g.winProbText + "</div>" +
      "</div>";
  }

  let lineupHtml = '<div class="report-two-col">' +
    '<div class="report-team-box"><div class="report-team-box-title">' + g.awayTeam + '</div><span class="tbd-note">TBD — Official pre-game starters pending release</span></div>' +
    '<div class="report-team-box"><div class="report-team-box-title">' + g.homeTeam + '</div><span class="tbd-note">TBD — Official pre-game starters pending release</span></div>' +
    "</div>";
  if (g.lineups) {
    const awayRows = g.lineups.away.map((r) => '<li><span class="report-lineup-pos">' + r.pos + "</span>" + r.name + "</li>").join("");
    const homeRows = g.lineups.home.map((r) => '<li><span class="report-lineup-pos">' + r.pos + "</span>" + r.name + "</li>").join("");
    lineupHtml = '<div class="report-two-col">' +
      '<div class="report-team-box"><div class="report-team-box-title">' + g.awayTeam + '</div><ul class="report-lineup-list">' + awayRows + "</ul></div>" +
      '<div class="report-team-box"><div class="report-team-box-title">' + g.homeTeam + '</div><ul class="report-lineup-list">' + homeRows + "</ul></div>" +
      "</div>";
  }

  let injuryHtml = '<div class="report-two-col">' +
    '<div class="report-team-box"><div class="report-team-box-title">' + g.awayTeam + '</div><span class="tbd-note">TBD — Official pre-game injury report pending</span></div>' +
    '<div class="report-team-box"><div class="report-team-box-title">' + g.homeTeam + '</div><span class="tbd-note">TBD — Official pre-game injury report pending</span></div>' +
    "</div>";
  if (g.injuries) {
    const fmtInj = (outArr, qArr) => {
      const parts = [];
      if (outArr && outArr.length) parts.push('<div><span class="inj-tag inj-out">OUT</span>' + outArr.join(", ") + "</div>");
      if (qArr && qArr.length) parts.push('<div style="margin-top:4px;"><span class="inj-tag inj-q">Q / DTD</span>' + qArr.join(", ") + "</div>");
      return parts.length ? parts.join("") : '<span class="tbd-note">None listed</span>';
    };
    injuryHtml =
      '<div style="font-size:0.68rem;color:rgba(235,224,198,0.72);margin-bottom:6px;text-transform:uppercase;letter-spacing:0.06em;">' + g.injuriesHeader + "</div>" +
      '<div class="report-two-col">' +
        '<div class="report-team-box"><div class="report-team-box-title">' + g.awayTeam + "</div>" + fmtInj(g.injuries.awayOut, g.injuries.awayQ) + "</div>" +
        '<div class="report-team-box"><div class="report-team-box-title">' + g.homeTeam + "</div>" + fmtInj(g.injuries.homeOut, g.injuries.homeQ) + "</div>" +
      "</div>";
  }

  let statTableHtml = "";
  if (g.statComparison && g.statComparison.length) {
    const hdrCells = g.statComparison.map((c) => "<th>" + c.label + "</th>").join("");
    const awayCells = g.statComparison.map((c) => "<td><strong>" + c.away + "</strong></td>").join("");
    const homeCells = g.statComparison.map((c) => "<td>" + c.home + "</td>").join("");
    statTableHtml =
      '<table class="report-stat-grid" aria-label="Team stat comparison">' +
        "<thead><tr><th>Team</th>" + hdrCells + "</tr></thead>" +
        "<tbody><tr><td><strong>" + g.awayAbbr + "</strong></td>" + awayCells + "</tr><tr><td>" + g.homeAbbr + "</td>" + homeCells + "</tr></tbody>" +
      "</table>";
  }
  const storyHtml = statTableHtml + '<ul class="storyline-list">' + (g.storylines || []).map((st) => "<li>" + st + "</li>").join("") + "</ul>";

  const bannerImgHtml = buildFaceoffHeaderHtml(g);
  const lk = inferGameLeagueKey(g);
  const homeMeta = TEAM_META[lk + "_" + g.homeAbbr] || { primary: "#241773", accent: "#d4af37", bg: "#100d1c" };
  const htThird = homeMeta.third || homeMeta.accent;
  const liftChaseColor = (hex) => {
    const m = String(hex || "").trim().match(/^#([0-9a-f]{6})$/i);
    if (!m) return hex || "#d4af37";
    const n = parseInt(m[1], 16);
    let r = (n >> 16) & 255, gg = (n >> 8) & 255, b = n & 255;
    const lum = (0.2126 * r + 0.7152 * gg + 0.0722 * b) / 255;
    if (lum < 0.16) {
      const lift = lum < 0.05 ? 0.34 : 0.24;
      r = Math.min(255, Math.round(r + (255 - r) * lift));
      gg = Math.min(255, Math.round(gg + (255 - gg) * lift));
      b = Math.min(255, Math.round(b + (255 - b) * lift));
      return "#" + ((1 << 24) | (r << 16) | (gg << 8) | b).toString(16).slice(1);
    }
    return hex;
  };
  const rawHomeChase1 = (homeMeta.bolt && homeMeta.bolt.toLowerCase() !== String(homeMeta.accent || "").toLowerCase())
    ? homeMeta.bolt
    : (homeMeta.primary || "#6f42ff");
  const homeChase1 = liftChaseColor(rawHomeChase1);
  const homeChase2 = liftChaseColor(homeMeta.accent || homeMeta.third || "#ffb612");
  const htStripe = homeMeta.fiesta
    ? "linear-gradient(90deg, #00b2a9 0%, #00b2a9 33%, #ef426f 33%, #ef426f 66%, #ef8200 66%, #ef8200 100%)"
    : (homeMeta.third
      ? ("linear-gradient(90deg, " + homeMeta.primary + " 0%, " + homeMeta.accent + " 48%, " + homeMeta.third + " 100%)")
      : ("linear-gradient(90deg, " + homeMeta.primary + " 0%, " + homeMeta.accent + " 50%, " + homeMeta.primary + " 100%)"));
  const homeThemeStyle = "--ht-primary:" + homeMeta.primary + ";--ht-accent:" + homeMeta.accent + ";--ht-third:" + htThird + ";--ht-bg:" + (homeMeta.bg || "#0e1018") + ";--ht-stripe:" + htStripe + ";--home-chase-1:" + homeChase1 + ";--home-chase-2:" + homeChase2 + ";";

  let statusBannerHtml = "";
  if (g.liveStatus === "live") {
    statusBannerHtml =
      '<div class="sports-status-banner is-live" aria-live="polite">' +
        '<span class="sports-ruby-live-badge"><span class="sports-ruby-dot" aria-hidden="true"></span>LIVE GAME</span>' +
        '<div class="sports-live-scoreline">' +
          '<span>' + (g.liveScore || (g.awayAbbr + " vs " + g.homeAbbr)) + '</span>' +
          (g.liveClock ? '<span class="sports-live-clock">' + g.liveClock + '</span>' : '') +
        '</div>' +
      '</div>';
  } else if (g.liveStatus === "final") {
    statusBannerHtml =
      '<div class="sports-status-banner is-final">' +
        '<span class="sports-final-badge">' + (g.liveClock || "FINAL") + '</span>' +
        '<div class="sports-live-scoreline">' +
          '<span>' + (g.liveScore || (g.awayAbbr + " vs " + g.homeAbbr)) + '</span>' +
        '</div>' +
      '</div>';
  }

  sportsDetailView.innerHTML =
    '<div class="sports-sub-topbar">' +
      '<button type="button" class="sports-back-arrow" id="sportsMatchupBackBtn" aria-label="Back to Sports Selector">← Games</button>' +
      '<button type="button" class="sports-choose-btn" id="sportsMatchupChooseBtn">⚔️ Choose Team</button>' +
    "</div>" +
    statusBannerHtml +
    '<div class="report-chase-frame report-swap-fade" style="' + homeThemeStyle + '">' +
    '<article class="report-shell report-theme-dynamic">' +
      bannerImgHtml +
      '<header class="report-hero">' +
        '<div class="dynamic-home-stripe"></div>' +
        '<div class="report-meta-strip">' +
          '<span class="report-league-badge">' + g.league + "</span>" +
          '<span><span class="report-date-script">' + g.dateStr + '</span> <span class="report-time-serif">• ' + g.timeCT + "</span></span>" +
        "</div>" +
        '<h2 class="report-matchup-title">' +
          '<button type="button" class="report-matchup-team-link" data-open-profile="' + g.leagueKey + "_" + g.awayAbbr + '">' + g.awayTeam + "</button>" +
          '<span class="report-at-sep">at</span>' +
          '<button type="button" class="report-matchup-team-link" data-open-profile="' + g.leagueKey + "_" + g.homeAbbr + '">' + g.homeTeam + "</button>" +
        "</h2>" +
        '<div class="report-venue-line">' + g.venue + "</div>" +
        '<div class="report-records-bar"><span>' + g.awayAbbr + " " + g.awayRecord + "</span><span>|</span><span>" + g.homeAbbr + " " + g.homeRecord + "</span></div>" +
      "</header>" +
      '<table class="report-sections-table" aria-label="Full matchup report"><tbody>' +
        "<tr><th>1. Win / Loss Record</th><td>" +
          '<div class="report-two-col">' +
            '<div class="report-team-box"><div class="report-team-box-title">' + g.awayTeam + "</div>" + g.recordDetails.away + "</div>" +
            '<div class="report-team-box"><div class="report-team-box-title">' + g.homeTeam + "</div>" + g.recordDetails.home + "</div>" +
          "</div></td></tr>" +
        "<tr><th>2. Projected Chance of Winning</th><td>" + probHtml + "</td></tr>" +
        "<tr><th>3. Starting Lineup</th><td>" + lineupHtml + "</td></tr>" +
        "<tr><th>4. Injuries</th><td>" + injuryHtml + "</td></tr>" +
        "<tr><th>5. Next Games (CT)</th><td>" + nextList + "</td></tr>" +
        "<tr><th>6. TV / Streaming</th><td>" + tvHtml + "</td></tr>" +
        "<tr><th>7. Key Storylines</th><td>" + storyHtml + "</td></tr>" +
      "</tbody></table>" +
    "</article></div>";

  const backBtn = document.getElementById("sportsMatchupBackBtn");
  if (backBtn) {
    backBtn.addEventListener("click", () => {
      sportsViewMode = "overview";
      renderSportsMenu();
    });
  }
  const matchupChooseBtn = document.getElementById("sportsMatchupChooseBtn");
  if (matchupChooseBtn) {
    matchupChooseBtn.addEventListener("click", () => openChooseTeam(lk, lk + "_" + g.homeAbbr));
  }
  sportsDetailView.querySelectorAll("[data-open-profile]").forEach((el) => {
    el.addEventListener("click", () => openTeamProfile(el.dataset.openProfile));
  });
}

function getPosBubbleClass(pos) {
  const p = String(pos || "").toUpperCase().replace(/[^A-Z/]/g, "");
  if (p === "QB") return "pos-qb";
  if (p === "RB" || p === "FB") return "pos-rb";
  if (p === "WR") return "pos-wr";
  if (p === "TE") return "pos-te";
  if (p === "EDGE" || p === "DE" || p === "DT" || p === "DL" || p === "NT") return "pos-dl";
  if (p === "LB" || p === "OLB" || p === "MLB" || p === "ILB") return "pos-lb";
  if (p === "CB" || p === "S" || p === "FS" || p === "SS" || p === "DB") return "pos-db";
  if (p === "K" || p === "P" || p === "LS" || p === "HC") return "pos-st";
  if (p === "PG" || p === "SG" || p === "G") return "pos-g";
  if (p === "SF" || p === "PF" || p === "F" || p === "G/F") return "pos-f";
  if (p === "C" || p === "F/C") return "pos-c";
  return "pos-st";
}

function renderPosBubble(pos) {
  const clean = String(pos || "POS").toUpperCase();
  return '<span class="pos-bubble ' + getPosBubbleClass(clean) + '">' + clean + "</span>";
}

function parsePlayerStringToRich(rawStr, lk) {
  const s = String(rawStr || "").trim();
  const m = s.match(/^([A-Z]{1,4}(?:\/[A-Z]{1,2})?)\s+(.+)$/);
  if (m) return { pos: m[1], name: m[2], note: "" };
  return { pos: lk === "nba" ? "G/F" : "PRO", name: s, note: "" };
}

function renderTeamProfile(profileKey) {
  const parts = String(profileKey || "nfl_BAL").split("_");
  const lk = (parts[0] || "nfl").toLowerCase();
  const abbr = (parts[1] || "BAL").toUpperCase();
  const normKey = lk + "_" + abbr;
  const meta = TEAM_META[normKey] || { name: abbr, primary: "#6f42ff", accent: "#d4af37", bg: "#0d0e16", div: lk.toUpperCase(), venue: "TBD" };
  const portrait = getTeamPortrait(lk, abbr);

  const teamGames = SPORTS_GAME_IDS.map((id) => SPORTS_REPORTS_CACHE[id])
    .filter((g) => g && g.leagueKey === lk && (g.awayAbbr === abbr || g.homeAbbr === abbr));

  const seeded = TEAM_PROFILES[normKey];
  const firstGame = teamGames[0] || null;
  const firstGameRec = firstGame
    ? (firstGame.awayAbbr === abbr ? firstGame.awayRecord : firstGame.homeRecord)
    : "TBD";

  let derivedPlayers = [];
  let derivedInjuries = [];
  teamGames.forEach((g) => {
    const isAway = g.awayAbbr === abbr;
    if (!derivedPlayers.length && g.lineups) {
      const arr = isAway ? g.lineups.away : g.lineups.home;
      if (Array.isArray(arr)) {
        derivedPlayers = arr.map((r) => ({ pos: r.pos, name: r.name, note: "Projected starter (" + formatShortSportsDate(g.dateStr) + ")" }));
      }
    }
    if (!derivedInjuries.length && g.injuries) {
      const outs = (isAway ? g.injuries.awayOut : g.injuries.homeOut) || [];
      const qs = (isAway ? g.injuries.awayQ : g.injuries.homeQ) || [];
      outs.forEach((txt) => {
        const p = parsePlayerStringToRich(txt, lk);
        derivedInjuries.push({ pos: p.pos, name: p.name, status: "OUT", detail: "Ruled out for upcoming game" });
      });
      qs.forEach((txt) => {
        const p = parsePlayerStringToRich(txt, lk);
        derivedInjuries.push({ pos: p.pos, name: p.name, status: "Q", detail: "Questionable / Day-to-Day" });
      });
    }
  });

  const prof = seeded || {
    leagueKey: lk,
    abbr: abbr,
    name: meta.name,
    record: firstGameRec || "TBD",
    standing: meta.div + " • 2026 Season",
    splits: firstGame ? ("Next: " + firstGame.awayAbbr + " @ " + firstGame.homeAbbr) : "2026 Regular Season",
    streak: firstGame && firstGame.preSeeded ? "Active Game Week" : "Live Slate Sync",
    venue: meta.venue,
    leadership: [
      { role: "Owner / Ownership", value: "TBD / Live Sync" },
      { role: "General Manager", value: "TBD / Live Sync" },
      { role: "Head Coach", value: "TBD / Live Sync" }
    ],
    statsSummary: "2026 season team averages & recent form — synced with active December slate.",
    keyPlayersRich: derivedPlayers.length ? derivedPlayers : [
      { pos: lk === "nba" ? "PG" : "QB", name: "Core Starting Unit", note: "Full 2026 rotation & stat leaders sync on game day" }
    ],
    injuriesRich: derivedInjuries,
    history: [meta.name + " • " + meta.div]
  };

  const heroVisualHtml = portrait
    ? '<img class="tp-portrait-img" src="' + portrait + '" alt="' + prof.name + ' mascot portrait" />'
    : '<div class="faceoff-crest-panel" style="--crest-c1:' + meta.primary + ';--crest-c2:' + meta.accent + ';"><div class="faceoff-crest-badge" style="width:108px;height:108px;font-size:2rem;">' + abbr + '</div><div class="faceoff-crest-name" style="font-size:0.9rem;">' + prof.name + "</div></div>";

  const standingsHtml =
    '<div class="tp-standings-grid">' +
      '<div class="tp-stat-cell"><span class="tp-stat-label">W / L Record</span><span class="tp-stat-val">' + prof.record + "</span></div>" +
      '<div class="tp-stat-cell"><span class="tp-stat-label">Division / Conf.</span><span class="tp-stat-val">' + prof.standing + "</span></div>" +
      '<div class="tp-stat-cell"><span class="tp-stat-label">Home / Away Splits</span><span class="tp-stat-val">' + (prof.splits || "2026 Season") + "</span></div>" +
      '<div class="tp-stat-cell"><span class="tp-stat-label">Current Streak / Form</span><span class="tp-stat-val">' + (prof.streak || "Active") + "</span></div>" +
    "</div>";

  const playersArr = Array.isArray(prof.keyPlayersRich) && prof.keyPlayersRich.length
    ? prof.keyPlayersRich
    : (prof.keyPlayers || []).map((s) => parsePlayerStringToRich(s, lk));

  const playersHtml = playersArr.map((p) =>
    '<div class="tp-player-row">' +
      renderPosBubble(p.pos) +
      '<div class="tp-player-text"><strong>' + p.name + "</strong>" +
        (p.note ? '<span class="tp-player-note">' + p.note + "</span>" : "") +
      "</div>" +
    "</div>"
  ).join("");

  const injArr = Array.isArray(prof.injuriesRich) ? prof.injuriesRich : [];
  const injuriesHtml = injArr.length
    ? injArr.map((inj) => {
        const st = String(inj.status || "Q").toUpperCase();
        const tagCls = st === "IR" ? "inj-ir" : (st === "OUT" ? "inj-out" : "inj-q");
        return (
          '<div class="tp-inj-row">' +
            renderPosBubble(inj.pos) +
            '<div class="tp-player-text">' +
              '<span class="inj-tag ' + tagCls + '">' + st + "</span>" +
              "<strong>" + inj.name + "</strong>" +
              (inj.detail ? '<span class="tp-player-note">' + inj.detail + "</span>" : "") +
            "</div>" +
          "</div>"
        );
      }).join("")
    : '<div style="font-size:0.74rem;color:rgba(235,224,198,0.72);">No active injuries listed in current slate report.</div>';

  const staffHtml = prof.leadership.map((item) =>
    '<div><span class="tp-kv-label">' + item.role + "</span><strong>" + item.value + "</strong></div>"
  ).join("");

  const historyHtml = '<ul class="tp-list">' + (prof.history || []).map((h) => "<li>" + h + "</li>").join("") + "</ul>";
  const schedHtml = teamGames.length
    ? teamGames.map((g) =>
        '<button type="button" class="tp-sched-btn" data-jump-game="' + g.id + '">' +
          "<span>" + formatShortSportsDate(g.dateStr) + " • " + g.awayAbbr + " @ " + g.homeAbbr + " (" + g.timeCT + ")</span>" +
          '<span style="color:var(--tp-accent,#f8de8c);">Report →</span>' +
        "</button>"
      ).join("")
    : '<div style="font-size:0.76rem;color:rgba(235,224,198,0.72);">No additional December games loaded in current slate.</div>';

  sportsTeamProfileView.innerHTML =
    '<div class="sports-sub-topbar">' +
      '<button type="button" class="sports-back-arrow" id="sportsProfileBackBtn" aria-label="Back to previous Sports view">← Back</button>' +
      '<button type="button" class="sports-choose-btn" id="sportsProfileChooseBtn">⚔️ Choose Team</button>' +
    "</div>" +
    '<article class="team-profile-shell report-swap-fade" style="--tp-primary:' + (meta.bolt || meta.primary) + ';--tp-accent:' + meta.accent + ';--tp-bg:' + meta.bg + ';">' +
      '<header class="team-profile-hero">' +
        '<div class="tp-portrait-stage">' +
          '<div class="tp-electric-aura" aria-hidden="true"></div>' +
          '<svg class="tp-electric-svg" viewBox="0 0 220 220" preserveAspectRatio="none" aria-hidden="true">' +
            '<path class="tp-bolt-outer" d="M12 14 L54 7 L96 16 L142 6 L184 15 L208 12 L213 58 L204 106 L214 156 L206 208 L160 214 L112 204 L64 214 L14 206 L7 160 L16 112 L6 62 Z" />' +
            '<path class="tp-bolt-accent" d="M16 10 L68 17 L118 8 L170 18 L206 16 L204 68 L214 118 L205 170 L208 206 L152 204 L104 214 L52 205 L12 208 L17 154 L8 102 L18 52 Z" />' +
            '<path class="tp-bolt-hot" d="M14 12 L78 11 L144 13 L207 14 L208 82 L206 146 L207 207 L140 208 L76 206 L13 207 L12 140 L14 74 Z" />' +
          "</svg>" +
          '<div class="tp-portrait-frame">' + heroVisualHtml + "</div>" +
        "</div>" +
        '<h2 class="tp-title">' + prof.name + "</h2>" +
        '<div class="tp-subtitle">' + prof.standing + "</div>" +
        '<div class="tp-badges-row">' +
          '<span class="tp-badge">' + lk.toUpperCase() + "</span>" +
          '<span class="tp-badge">Record: ' + prof.record + "</span>" +
          '<span class="tp-badge">' + prof.venue + "</span>" +
        "</div>" +
      "</header>" +
      '<div class="tp-sections">' +
        '<section class="tp-card"><div class="tp-card-title">1. Standings, Splits &amp; Current Form</div>' + standingsHtml + '<div style="font-size:0.74rem;font-weight:700;color:#ffe6a2;margin-top:8px;">' + prof.statsSummary + "</div></section>" +
        '<section class="tp-card"><div class="tp-card-title">2. Key Players &amp; 2026 Season Performance</div>' + playersHtml + "</section>" +
        '<section class="tp-card"><div class="tp-card-title">3. Injury Report &amp; Impact</div>' + injuriesHtml + "</section>" +
        '<section class="tp-card"><div class="tp-card-title">4. Upcoming Schedule (CT)</div><div style="display:flex;flex-direction:column;gap:6px;">' + schedHtml + "</div></section>" +
        '<section class="tp-card"><div class="tp-card-title">5. Leadership &amp; Franchise History</div><div class="tp-kv-grid">' + staffHtml + '</div><div style="margin-top:8px;">' + historyHtml + "</div></section>" +
      "</div>" +
    "</article>";

  const backBtn = document.getElementById("sportsProfileBackBtn");
  if (backBtn) {
    backBtn.addEventListener("click", () => {
      sportsViewMode = sportsPrevViewMode || "matchup";
      renderSportsMenu();
    });
  }
  const profChooseBtn = document.getElementById("sportsProfileChooseBtn");
  if (profChooseBtn) {
    profChooseBtn.addEventListener("click", () => openChooseTeam(lk, normKey));
  }
  sportsTeamProfileView.querySelectorAll("[data-jump-game]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const gId = btn.dataset.jumpGame;
      const targetGame = SPORTS_REPORTS_CACHE[gId];
      if (targetGame) {
        sportsLeague = targetGame.leagueKey;
        if (!targetGame.isMyTeam) sportsScope = "all";
        sportsSelectedGameId = gId;
        sportsViewMode = "matchup";
        renderSportsMenu();
      }
    });
  });
}

// ----- HUB LIVE STATS SYNC -----
function refreshHubStats() {
  const activeDaily = state.items[state.activeTab] || [];
  const dDone = activeDaily.filter((i) => i.checked).length;
  const ts = getTodaySpecials();
  const eDone = ts.filter((s) => s.checked).length;
  const openTodos = todoState.items.filter((i) => !i.checked).length;

  const activePc = getActivePaycheck();
  const pcRem = activePc ? (getPaycheckGross(activePc) - getPaycheckAssignedNet(activePc.id)) : 0;

  const subR = document.getElementById("hubWheelSub-rhythm");
  const subT = document.getElementById("hubWheelSub-todo");
  const subB = document.getElementById("hubWheelSub-budget");
  if (subR) subR.textContent = dDone + "/" + activeDaily.length + " Daily • " + eDone + "/" + ts.length + " Ext";
  if (subT) subT.textContent = openTodos + " open";
  if (subB) subB.textContent = activePc ? (activePc.name + " • " + fmtMoney(pcRem)) : "Budget";

  const stR = document.getElementById("hubStatRhythm");
  const stT = document.getElementById("hubStatTodo");
  const stB = document.getElementById("hubStatBudget");
  if (stR) stR.textContent = dDone + "/" + activeDaily.length + " • " + eDone + "/" + ts.length;
  if (stT) stT.textContent = openTodos + " open";
  if (stB) {
    stB.textContent = fmtMoney(pcRem);
    stB.classList.toggle("is-neg", pcRem < 0);
  }
}
window.__refreshHubStats = refreshHubStats;
