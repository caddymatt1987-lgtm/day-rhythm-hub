/* Day Rhythm Hub v4.6.0 — Live Sports Center Engine (ESPN Scoreboards) */
"use strict";

// =======================================================================
// v4.5.0: LIVE SPORTS CENTER ENGINE (Public ESPN NFL + NBA Scoreboards)
// - Fetches last 7 days .. +14 days on open & manual Refresh
// - Auto-refresh cadence: 60s live (visible + open), 15m pre-game on game day,
//   30m on off days; pauses when hidden/closed; exponential backoff on errors
// - Graceful localStorage snapshot fallback when offline; ZERO betting odds
// =======================================================================
(function initLiveSportsEngineV450() {
  const LIVE_CACHE_KEY = "day_rhythm_sports_live_cache_v450";
  let sportsRefreshTimer = null;
  let sportsFetchInFlight = false;
  let sportsLastFetchedAt = 0;
  let sportsFetchErrCount = 0;

  const ESPN_ABBR_NORM = {
    nfl: { WSH: "WAS", JAC: "JAX", LA: "LAR" },
    nba: { GS: "GSW", SA: "SAS", NO: "NOP", NY: "NYK", UTAH: "UTA", WSH: "WAS" }
  };

  function normAbbr(lk, raw) {
    const u = String(raw || "").trim().toUpperCase();
    return (ESPN_ABBR_NORM[lk] && ESPN_ABBR_NORM[lk][u]) ? ESPN_ABBR_NORM[lk][u] : u;
  }

  function fmtEspnRangeParam() {
    const mk = (delta) => {
      const d = new Date();
      d.setDate(d.getDate() + delta);
      return String(d.getFullYear()) +
        String(d.getMonth() + 1).padStart(2, "0") +
        String(d.getDate()).padStart(2, "0");
    };
    return mk(-7) + "-" + mk(14);
  }

  function fmtClockTime(ts) {
    if (!ts) return "";
    try {
      return new Date(ts).toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit"
      });
    } catch (e) {
      return "";
    }
  }

  function toCTParts(isoStr) {
    try {
      const dt = new Date(isoStr);
      if (isNaN(dt.getTime())) return { dateStr: getSportsLocalDateISO(0), timeCT: "TBD" };
      const dateFmt = new Intl.DateTimeFormat("en-CA", {
        timeZone: "America/Chicago",
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
      }).format(dt);
      const timeFmt = new Intl.DateTimeFormat("en-US", {
        timeZone: "America/Chicago",
        hour: "numeric",
        minute: "2-digit",
        hour12: true
      }).format(dt) + " CT";
      return { dateStr: dateFmt, timeCT: timeFmt };
    } catch (e) {
      return { dateStr: getSportsLocalDateISO(0), timeCT: "TBD" };
    }
  }

  function setLiveStatusUI(mode, text) {
    const dot = document.getElementById("sportsLiveDot");
    const lbl = document.getElementById("sportsUpdatedLabel");
    const btn = document.getElementById("sportsRefreshBtn");
    if (lbl) lbl.textContent = text;
    if (dot) {
      dot.classList.remove("is-live", "is-loading", "is-offline");
      if (mode === "live") dot.classList.add("is-live");
      else if (mode === "loading") dot.classList.add("is-loading");
      else if (mode === "offline") dot.classList.add("is-offline");
    }
    if (btn) {
      btn.classList.toggle("is-spinning", mode === "loading");
      btn.disabled = (mode === "loading");
    }
  }

  function parseEspnScoreboard(lk, json) {
    const events = (json && Array.isArray(json.events)) ? json.events : [];
    const out = [];
    events.forEach((ev) => {
      try {
        const comp = (ev.competitions && ev.competitions[0]) || null;
        if (!comp || !Array.isArray(comp.competitors) || comp.competitors.length < 2) return;
        const awayC = comp.competitors.find((c) => c.homeAway === "away") || comp.competitors[1];
        const homeC = comp.competitors.find((c) => c.homeAway === "home") || comp.competitors[0];
        const awayTeamObj = awayC.team || {};
        const homeTeamObj = homeC.team || {};
        const awayAbbr = normAbbr(lk, awayTeamObj.abbreviation || "AWY");
        const homeAbbr = normAbbr(lk, homeTeamObj.abbreviation || "HOM");
        const awayTeam = awayTeamObj.displayName || awayTeamObj.shortDisplayName || awayAbbr;
        const homeTeam = homeTeamObj.displayName || homeTeamObj.shortDisplayName || homeAbbr;
        const awayRec = (awayC.records && awayC.records[0] && awayC.records[0].summary) ? awayC.records[0].summary : "—";
        const homeRec = (homeC.records && homeC.records[0] && homeC.records[0].summary) ? homeC.records[0].summary : "—";

        const stType = (comp.status && comp.status.type) || (ev.status && ev.status.type) || {};
        const stateStr = String(stType.state || "pre").toLowerCase(); // "pre" | "in" | "post"
        const shortDetail = String(stType.shortDetail || stType.description || "").trim();
        const liveStatus = stateStr === "in" ? "live" : (stateStr === "post" ? "final" : "upcoming");

        const awayScore = (awayC.score !== undefined && awayC.score !== null && awayC.score !== "") ? String(awayC.score) : "";
        const homeScore = (homeC.score !== undefined && homeC.score !== null && homeC.score !== "") ? String(homeC.score) : "";
        const liveScore = (liveStatus === "live" || liveStatus === "final") && awayScore !== "" && homeScore !== ""
          ? (awayAbbr + " " + awayScore + " – " + homeScore + " " + homeAbbr)
          : "";
        const liveClock = liveStatus === "live"
          ? (shortDetail || "LIVE")
          : (liveStatus === "final" ? (shortDetail || "FINAL") : "");

        const ct = toCTParts(ev.date || comp.date);
        const venueObj = comp.venue || {};
        const venueCity = venueObj.address ? [venueObj.address.city, venueObj.address.state].filter(Boolean).join(", ") : "";
        const venueStr = [venueObj.fullName, venueCity].filter(Boolean).join(" • ") || "Venue TBD";

        const tvSet = new Set();
        if (Array.isArray(comp.broadcasts)) {
          comp.broadcasts.forEach((b) => {
            if (Array.isArray(b.names)) b.names.forEach((n) => { if (n) tvSet.add(String(n)); });
          });
        }
        if (Array.isArray(comp.geoBroadcasts)) {
          comp.geoBroadcasts.forEach((gb) => {
            if (gb && gb.media && gb.media.shortName) tvSet.add(String(gb.media.shortName));
          });
        }
        const tvList = Array.from(tvSet).slice(0, 4);
        if (!tvList.length) tvList.push(lk.toUpperCase() + " Broadcast");

        const isRavens = lk === "nfl" && (awayAbbr === "BAL" || homeAbbr === "BAL");
        const isSpurs = lk === "nba" && (awayAbbr === "SAS" || homeAbbr === "SAS");
        const isMyTeam = isRavens || isSpurs;
        const teamTag = isRavens ? "ravens" : (isSpurs ? "spurs" : lk);

        // Build clean, factual storylines (ZERO betting odds, ZERO stale predictions)
        const storylines = [];
        if (liveStatus === "final") {
          storylines.push("Final score: " + liveScore + (liveClock ? " (" + liveClock + ")" : "") + ".");
          storylines.push("Records: " + awayTeam + " (" + awayRec + ") at " + homeTeam + " (" + homeRec + ").");
        } else if (liveStatus === "live") {
          storylines.push("Live right now: " + liveScore + (liveClock ? " • " + liveClock : "") + ".");
          storylines.push("Venue: " + venueStr + ".");
        } else {
          storylines.push("Scheduled for " + formatShortSportsDate(ct.dateStr) + " at " + ct.timeCT + ".");
          storylines.push("Matchup records: " + awayTeam + " (" + awayRec + ") at " + homeTeam + " (" + homeRec + ").");
          storylines.push("Venue: " + venueStr + ".");
        }
        if (comp.notes && comp.notes[0] && comp.notes[0].headline) {
          storylines.unshift(String(comp.notes[0].headline));
        }

        // Strictly omit any betting odds fields (comp.odds ignored intentionally)
        const gid = "espn_" + lk + "_" + String(ev.id || (ct.dateStr + "_" + awayAbbr + "_" + homeAbbr));
        out.push({
          id: gid,
          leagueKey: lk,
          league: lk.toUpperCase(),
          team: teamTag,
          isMyTeam: isMyTeam,
          preSeeded: false,
          fromLiveEspn: true,
          dateStr: ct.dateStr,
          startIso: String(ev.date || comp.date || ""),
          timeCT: liveStatus === "final" ? (liveScore || "Final") : ct.timeCT,
          awayAbbr: awayAbbr,
          homeAbbr: homeAbbr,
          awayTeam: awayTeam,
          homeTeam: homeTeam,
          awayRecord: awayRec,
          homeRecord: homeRec,
          venue: venueStr,
          tvList: tvList,
          liveStatus: liveStatus,
          liveScore: liveScore,
          liveClock: liveClock,
          awayWinPct: null,
          winProbText: "",
          storylines: storylines
        });
      } catch (e) {}
    });
    return out;
  }

  function applyLiveGamesToCache(gamesArr, fetchedAtTs, isOfflineFallback) {
    if (!Array.isArray(gamesArr) || !gamesArr.length) return;
    // Clear previous live entries and merge fresh ones cleanly
    const freshIds = [];
    const seen = new Set();
    gamesArr.forEach((g) => {
      if (!g || !g.id || seen.has(g.id)) return;
      seen.add(g.id);
      SPORTS_REPORTS_CACHE[g.id] = g;
      freshIds.push(g.id);
    });
    // Replace SPORTS_GAME_IDS contents in place so all existing readers see live games
    SPORTS_GAME_IDS.length = 0;
    freshIds.forEach((id) => SPORTS_GAME_IDS.push(id));

    // Update team profile records if present on live games
    const updateTeamRec = (lk, abbr, rec) => {
      if (!rec || rec === "—") return;
      const key = lk + "_" + abbr;
      if (typeof TEAM_META !== "undefined" && TEAM_META[key]) {
        TEAM_META[key].record = rec;
      }
    };
    gamesArr.forEach((g) => {
      updateTeamRec(g.leagueKey, g.awayAbbr, g.awayRecord);
      updateTeamRec(g.leagueKey, g.homeAbbr, g.homeRecord);
    });

    // Refresh active selection to lead with most current game if current ID is missing or stale
    const filtered = getFilteredSportsGames();
    if (!filtered.some((g) => g.id === sportsSelectedGameId)) {
      sportsSelectedGameId = pickCurrentSportsGameId(filtered);
    }

    if (activeScreen === "sports") {
      renderSportsMenu();
    }

    const hasLiveNow = gamesArr.some((g) => g.liveStatus === "live");
    const tLabel = fmtClockTime(fetchedAtTs) || "just now";
    if (isOfflineFallback) {
      setLiveStatusUI("offline", "Offline cache • Updated " + tLabel);
    } else if (hasLiveNow) {
      setLiveStatusUI("live", "Live • Updated " + tLabel);
    } else {
      setLiveStatusUI("idle", "Updated " + tLabel);
    }
  }

  function hydrateCachedSportsIfAny() {
    try {
      const raw = window.localStorage.getItem(LIVE_CACHE_KEY);
      if (!raw) return false;
      const parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.games) || !parsed.games.length) return false;
      sportsLastFetchedAt = Number(parsed.fetchedAt) || 0;
      applyLiveGamesToCache(parsed.games, sportsLastFetchedAt, false);
      return true;
    } catch (e) {
      return false;
    }
  }

  function computeNextRefreshMs() {
    const allGames = SPORTS_GAME_IDS.map((id) => SPORTS_REPORTS_CACHE[id]).filter(Boolean);
    const todayIso = getSportsLocalDateISO(0);
    const hasLive = allGames.some((g) => g.liveStatus === "live");
    const hasTodayUpcoming = allGames.some((g) => g.dateStr === todayIso && g.liveStatus !== "final");
    let baseMs = 30 * 60 * 1000; // Off days: 30 minutes
    if (hasLive) baseMs = 60 * 1000; // Live game in progress: 60 seconds
    else if (hasTodayUpcoming) baseMs = 15 * 60 * 1000; // Game day pre-kickoff/tipoff: 15 minutes

    if (sportsFetchErrCount > 0) {
      const capMs = Math.max(baseMs, 30 * 60 * 1000);
      return Math.min(capMs * 2, baseMs * Math.pow(2, Math.min(sportsFetchErrCount, 5)));
    }
    return baseMs;
  }

  function stopSportsRefreshTimer() {
    if (sportsRefreshTimer) {
      clearTimeout(sportsRefreshTimer);
      sportsRefreshTimer = null;
    }
  }

  function scheduleNextSportsRefresh() {
    stopSportsRefreshTimer();
    if (activeScreen !== "sports" || document.visibilityState !== "visible") return;
    const delayMs = computeNextRefreshMs();
    sportsRefreshTimer = setTimeout(() => {
      if (activeScreen === "sports" && document.visibilityState === "visible") {
        fetchLiveSportsData(false);
      }
    }, delayMs);
  }

  async function fetchLiveSportsData(isManual) {
    if (sportsFetchInFlight) return;
    if (isManual) sportsFetchErrCount = 0;
    sportsFetchInFlight = true;
    setLiveStatusUI("loading", "Updating live ESPN scores…");
    const range = fmtEspnRangeParam();
    const nflUrl = "https://site.api.espn.com/apis/site/v2/sports/football/nfl/scoreboard?dates=" + range + "&limit=200";
    const nbaUrl = "https://site.api.espn.com/apis/site/v2/sports/basketball/nba/scoreboard?dates=" + range + "&limit=300";

    try {
      const fetchJson = async (url) => {
        const ctrl = (typeof AbortController !== "undefined") ? new AbortController() : null;
        const tid = ctrl ? setTimeout(() => ctrl.abort(), 12000) : null;
        try {
          const resp = await fetch(url, {
            method: "GET",
            mode: "cors",
            cache: "no-store",
            signal: ctrl ? ctrl.signal : undefined
          });
          if (!resp.ok) throw new Error("HTTP " + resp.status);
          return await resp.json();
        } finally {
          if (tid) clearTimeout(tid);
        }
      };

      const results = await Promise.allSettled([fetchJson(nflUrl), fetchJson(nbaUrl)]);
      const combined = [];
      if (results[0].status === "fulfilled") combined.push(...parseEspnScoreboard("nfl", results[0].value));
      if (results[1].status === "fulfilled") combined.push(...parseEspnScoreboard("nba", results[1].value));

      if (!combined.length) throw new Error("Empty ESPN response");

      sportsFetchErrCount = 0;
      sportsLastFetchedAt = Date.now();
      try {
        window.localStorage.setItem(LIVE_CACHE_KEY, JSON.stringify({
          fetchedAt: sportsLastFetchedAt,
          games: combined
        }));
      } catch (e) {}

      applyLiveGamesToCache(combined, sportsLastFetchedAt, false);
    } catch (err) {
      sportsFetchErrCount = Math.min(sportsFetchErrCount + 1, 6);
      // Graceful fallback to last cached snapshot
      const hadCache = hydrateCachedSportsIfAny();
      const tLabel = fmtClockTime(sportsLastFetchedAt);
      if (hadCache && tLabel) {
        setLiveStatusUI("offline", "Offline cache • Updated " + tLabel);
      } else {
        setLiveStatusUI("offline", "Offline • Showing saved schedule");
      }
    } finally {
      sportsFetchInFlight = false;
      scheduleNextSportsRefresh();
    }
  }

  const refreshBtn = document.getElementById("sportsRefreshBtn");
  if (refreshBtn) {
    refreshBtn.addEventListener("click", () => {
      fetchLiveSportsData(true);
    });
  }

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState !== "visible") {
      stopSportsRefreshTimer();
    } else if (activeScreen === "sports") {
      const age = Date.now() - sportsLastFetchedAt;
      if (age >= computeNextRefreshMs()) {
        fetchLiveSportsData(false);
      } else {
        scheduleNextSportsRefresh();
      }
    }
  });

  window.__onSportsCenterOpened = function () {
    hydrateCachedSportsIfAny();
    fetchLiveSportsData(false);
  };
  window.__onSportsCenterClosed = function () {
    stopSportsRefreshTimer();
  };

  // Hydrate cached snapshot immediately on page boot so Sports Center has instant data
  hydrateCachedSportsIfAny();
})();
