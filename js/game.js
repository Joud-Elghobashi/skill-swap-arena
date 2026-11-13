/* =====================================================
   game.js - the points system (Member 3: Maria)
   Loaded on EVERY page. It is the only file that reads or
   writes the saved progress, so every page agrees on the
   same XP, level, badges and streak.

   How other pages use it (examples):
     Game.addXP(30, "Sent a swap request");
     Game.addXPOnce("quiz", 50, "Finished the skill quiz");
     Game.awardBadge("swap");
     if (Game.canClaimToday("chest")) { Game.claimToday("chest"); ... }
     Game.increment("requests");
     Game.saveProfile({ name: "Mariam Salem", major: "Computer Science" });

   Sections:
   1. Settings (levels, badges)   2. Dates
   3. Saving and loading          4. Checking saved data
   5. XP and levels               6. Badges, daily rewards, counters
   7. Profile details             8. Header pill
   9. Pop-up messages             10. Start-up
   ===================================================== */

var Game = (function () {

  /* ---------- 1. SETTINGS ---------- */

  // Each level starts at "min" XP. The gaps get bigger, like in games.
  var LEVELS = [
    { name: "Rookie",     min: 0   },
    { name: "Apprentice", min: 100 },
    { name: "Mentor",     min: 250 },
    { name: "Expert",     min: 450 },
    { name: "Legend",     min: 700 }
  ];

  // Every badge on the site. The profile page draws them from this list.
  var BADGES = [
    { id: "first",      name: "First Steps",  icon: "FS", how: "Create your profile" },
    { id: "match",      name: "Matchmaker",   icon: "MM", how: "Finish the skill quiz" },
    { id: "swap",       name: "Swap Starter", icon: "SS", how: "Send your first swap request" },
    { id: "daily",      name: "Daily Visitor",icon: "DV", how: "Open the daily chest" },
    { id: "explorer",   name: "Explorer",     icon: "EX", how: "Flip 5 skill cards" },
    { id: "challenger", name: "Challenger",   icon: "CH", how: "Complete a weekly challenge" },
    { id: "fire",       name: "On Fire",      icon: "OF", how: "Visit 7 days in a row" },
    { id: "mentor",     name: "Mentor Rank",  icon: "MR", how: "Reach 250 XP" }
  ];

  var STORAGE_KEY = "skillswap-progress";
  var MAX_XP_PER_ACTION = 200;   // no single action is worth more than this
  var MAX_HISTORY = 500;         // keeps the saved data small

  var state;                     // the visitor's progress (filled in section 10)
  var listeners = [];            // functions pages register to redraw on changes
  var warning = "";              // a message to show if saved data was rejected


  /* ---------- 2. DATES ----------
     Dates are saved as text like "2026-11-13" in the visitor's own
     time zone, so "today" means today where they are. */
  function todayString() {
    return dateToString(new Date());
  }

  function dateToString(d) {
    var month = String(d.getMonth() + 1).padStart(2, "0");
    var day = String(d.getDate()).padStart(2, "0");
    return d.getFullYear() + "-" + month + "-" + day;
  }

  // How many whole days from date a to date b ("2026-11-12" to "2026-11-13" = 1)
  function daysBetween(a, b) {
    var pa = a.split("-");
    var pb = b.split("-");
    var da = Date.UTC(pa[0], pa[1] - 1, pa[2]);
    var db = Date.UTC(pb[0], pb[1] - 1, pb[2]);
    return Math.round((db - da) / 86400000);   // 86 400 000 ms in a day
  }

  function isDateString(s) {
    return typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s);
  }


  /* ---------- 3. SAVING AND LOADING ---------- */

  // A brand-new visitor
  function freshState() {
    return {
      history: [],        // every XP gain: { text, xp, date }. Total XP = sum of these.
      badges: [],         // ids of earned badges
      once: {},           // one-time rewards already given, e.g. { quiz: true }
      claims: {},         // last day each daily reward was taken, e.g. { chest: "2026-11-13" }
      counts: {},         // simple counters, e.g. { requests: 2 }
      streak: 0,
      lastVisit: "",
      profile: { joined: false, name: "", major: "", since: "", teach: [], learn: [] }
    };
  }

  // A short "fingerprint" of the data. If someone edits the saved text by
  // hand, the fingerprint no longer matches and we know it was changed.
  function fingerprint(text) {
    var hash = 5381;
    for (var i = 0; i < text.length; i++) {
      hash = ((hash * 33) ^ text.charCodeAt(i)) >>> 0;
    }
    return hash.toString(16);
  }

  function save() {
    var text = JSON.stringify(state);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ data: text, check: fingerprint("ssa:" + text) }));
    } catch (e) {
      // Storage can be full or blocked (e.g. some private windows).
      // The site still works; progress just is not kept after closing.
    }
  }

  function load() {
    var saved = null;
    try {
      saved = localStorage.getItem(STORAGE_KEY);
    } catch (e) {
      return freshState();
    }
    if (!saved) {
      return freshState();
    }

    try {
      var box = JSON.parse(saved);
      if (fingerprint("ssa:" + box.data) !== box.check) {
        warning = "Your saved progress was changed outside the site, so it was reset.";
        return freshState();
      }
      return cleanState(JSON.parse(box.data));
    } catch (e) {
      warning = "Your saved progress could not be read, so it was reset.";
      return freshState();
    }
  }


  /* ---------- 4. CHECKING SAVED DATA (verification) ----------
     Even when the fingerprint matches, every value is checked.
     Anything wrong is dropped instead of breaking the site. */
  function cleanState(raw) {
    var s = freshState();
    if (!raw || typeof raw !== "object") {
      return s;
    }

    if (Array.isArray(raw.history)) {
      raw.history.forEach(function (h) {
        if (h && typeof h.text === "string" && isDateString(h.date) &&
            Number.isInteger(h.xp) && h.xp > 0 && h.xp <= MAX_XP_PER_ACTION) {
          s.history.push({ text: h.text.slice(0, 120), xp: h.xp, date: h.date });
        }
      });
    }

    if (Array.isArray(raw.badges)) {
      raw.badges.forEach(function (id) {
        if (findBadge(id) && s.badges.indexOf(id) === -1) {
          s.badges.push(id);
        }
      });
    }

    if (raw.once && typeof raw.once === "object") {
      Object.keys(raw.once).forEach(function (k) { s.once[k] = true; });
    }

    if (raw.claims && typeof raw.claims === "object") {
      Object.keys(raw.claims).forEach(function (k) {
        if (isDateString(raw.claims[k])) { s.claims[k] = raw.claims[k]; }
      });
    }

    if (raw.counts && typeof raw.counts === "object") {
      Object.keys(raw.counts).forEach(function (k) {
        var n = raw.counts[k];
        if (Number.isInteger(n) && n >= 0) { s.counts[k] = n; }
      });
    }

    if (Number.isInteger(raw.streak) && raw.streak >= 0) { s.streak = raw.streak; }
    if (isDateString(raw.lastVisit)) { s.lastVisit = raw.lastVisit; }

    var p = raw.profile;
    if (p && typeof p === "object") {
      s.profile.joined = p.joined === true;
      s.profile.name = typeof p.name === "string" ? p.name.slice(0, 60) : "";
      s.profile.major = typeof p.major === "string" ? p.major.slice(0, 60) : "";
      s.profile.since = isDateString(p.since) ? p.since : "";
      s.profile.teach = cleanList(p.teach);
      s.profile.learn = cleanList(p.learn);
    }
    return s;
  }

  function cleanList(list) {
    if (!Array.isArray(list)) { return []; }
    return list.filter(function (x) { return typeof x === "string" && x.trim() !== ""; })
               .map(function (x) { return x.trim().slice(0, 40); })
               .slice(0, 20);
  }


  /* ---------- 5. XP AND LEVELS ---------- */

  // Total XP is never stored on its own. It is always the sum of the
  // history, so the number and the history can never disagree.
  function getXP() {
    var total = 0;
    state.history.forEach(function (h) { total += h.xp; });
    return total;
  }

  // Works for any XP number (used by the leaderboard too)
  function levelFor(xp) {
    var index = 0;
    for (var i = 0; i < LEVELS.length; i++) {
      if (xp >= LEVELS[i].min) { index = i; }
    }
    var current = LEVELS[index];
    var next = LEVELS[index + 1] || null;
    var percent = 100;
    if (next) {
      percent = Math.round((xp - current.min) / (next.min - current.min) * 100);
    }
    return {
      number: index + 1,            // 1 to 5
      name: current.name,
      xp: xp,
      min: current.min,
      next: next ? next.min : null, // XP needed for the next level (null at the top)
      nextName: next ? next.name : null,
      percent: percent              // how full the bar is
    };
  }

  function getLevel() {
    return levelFor(getXP());
  }

  function addXP(amount, text) {
    if (!Number.isInteger(amount) || amount <= 0 || amount > MAX_XP_PER_ACTION) {
      console.warn("Game.addXP: amount must be a whole number from 1 to " + MAX_XP_PER_ACTION);
      return false;
    }
    var before = getLevel().number;

    state.history.push({ text: String(text || "XP earned").slice(0, 120), xp: amount, date: todayString() });
    if (state.history.length > MAX_HISTORY) {
      state.history.shift();   // drop the oldest
    }
    save();
    toast("+" + amount + " XP", text);

    var after = getLevel();
    if (after.number > before) {
      showLevelUp(after);
    }
    if (after.xp >= 250) {
      awardBadge("mentor");
    }
    changed();
    return true;
  }

  // Gives XP only the first time a key is used, e.g. the quiz reward
  function addXPOnce(key, amount, text) {
    if (state.once[key]) {
      return false;
    }
    state.once[key] = true;
    return addXP(amount, text);
  }

  function hasDone(key) {
    return state.once[key] === true;
  }


  /* ---------- 6. BADGES, DAILY REWARDS, COUNTERS ---------- */
  function findBadge(id) {
    for (var i = 0; i < BADGES.length; i++) {
      if (BADGES[i].id === id) { return BADGES[i]; }
    }
    return null;
  }

  function awardBadge(id) {
    var badge = findBadge(id);
    if (!badge || state.badges.indexOf(id) !== -1) {
      return false;
    }
    state.badges.push(id);
    save();
    toast("Badge unlocked", badge.name, "badge");
    changed();
    return true;
  }

  function hasBadge(id) {
    return state.badges.indexOf(id) !== -1;
  }

  // The badge list with "earned" added, ready for the profile page
  function getBadges() {
    return BADGES.map(function (b) {
      return { id: b.id, name: b.name, icon: b.icon, how: b.how, earned: hasBadge(b.id) };
    });
  }

  // Daily rewards (chest, wheel): allowed once per calendar day
  function canClaimToday(key) {
    return state.claims[key] !== todayString();
  }

  function claimToday(key) {
    if (!canClaimToday(key)) {
      return false;
    }
    state.claims[key] = todayString();
    save();
    changed();
    return true;
  }

  function increment(name) {
    state.counts[name] = (state.counts[name] || 0) + 1;
    save();
    changed();
    return state.counts[name];
  }

  function getCount(name) {
    return state.counts[name] || 0;
  }


  /* ---------- 7. PROFILE DETAILS ----------
     Joud's Join form calls saveProfile; the profile page reads getProfile. */
  function getProfile() {
    // A copy, so other code cannot change the state by accident
    return JSON.parse(JSON.stringify(state.profile));
  }

  function saveProfile(details) {
    var p = state.profile;
    if (typeof details.name === "string")  { p.name = details.name.trim().slice(0, 60); }
    if (typeof details.major === "string") { p.major = details.major.trim().slice(0, 60); }
    if (details.teach) { p.teach = cleanList(details.teach); }
    if (details.learn) { p.learn = cleanList(details.learn); }
    if (details.joined === true && !p.joined) {
      p.joined = true;
      p.since = todayString();
    }
    save();
    changed();
  }

  // Adds a skill to "teach" or "learn". Returns an error message, or "" if it worked.
  function addSkill(list, skill) {
    var value = String(skill || "").trim();
    var arr = state.profile[list];
    if (!arr) { return "Unknown list."; }
    if (value === "") { return "Type a skill first."; }
    if (value.length > 40) { return "Keep it under 40 characters."; }
    for (var i = 0; i < arr.length; i++) {
      if (arr[i].toLowerCase() === value.toLowerCase()) { return "That skill is already on your list."; }
    }
    if (arr.length >= 20) { return "You can list up to 20 skills."; }
    arr.push(value);
    save();
    changed();
    return "";
  }

  function removeSkill(list, index) {
    var arr = state.profile[list];
    if (arr && index >= 0 && index < arr.length) {
      arr.splice(index, 1);
      save();
      changed();
    }
  }


  /* ---------- 8. HEADER PILL ----------
     Fills the slots in Shaima's header. Pages without the header are skipped. */
  function renderHeader() {
    var level = getLevel();
    setText("rank", level.name);
    setText("xp-total", level.xp);
    setText("streak-days", state.streak);
    var bar = document.getElementById("xp-bar");
    if (bar) {
      bar.style.width = level.percent + "%";
    }
  }

  function setText(id, value) {
    var el = document.getElementById(id);
    if (el) {
      el.textContent = value;
    }
  }

  // Tells the header and any page that registered with onChange to redraw
  function changed() {
    renderHeader();
    listeners.forEach(function (fn) { fn(); });
  }

  function onChange(fn) {
    listeners.push(fn);
  }


  /* ---------- 9. POP-UP MESSAGES (styled in css/game.css) ---------- */
  function toast(big, small, kind) {
    var box = document.getElementById("game-toasts");
    if (!box) {
      box = document.createElement("div");
      box.id = "game-toasts";
      box.setAttribute("aria-live", "polite");   // screen readers read it out
      document.body.appendChild(box);
    }
    var t = document.createElement("div");
    t.className = "game-toast" + (kind ? " game-toast-" + kind : "");
    var b = document.createElement("strong");
    b.textContent = big;
    var s = document.createElement("span");
    s.textContent = small || "";
    t.appendChild(b);
    t.appendChild(s);
    box.appendChild(t);

    setTimeout(function () {
      t.classList.add("leaving");
      setTimeout(function () { t.remove(); }, 400);
    }, 3000);
  }

  function showLevelUp(level) {
    var old = document.getElementById("game-levelup");
    if (old) { old.remove(); }

    var cover = document.createElement("div");
    cover.id = "game-levelup";
    cover.setAttribute("role", "dialog");
    cover.setAttribute("aria-modal", "true");
    cover.setAttribute("aria-labelledby", "levelup-title");

    var card = document.createElement("div");
    card.className = "levelup-card";

    var num = document.createElement("p");
    num.className = "levelup-number";
    num.textContent = level.number;

    var title = document.createElement("h2");
    title.id = "levelup-title";
    title.textContent = "You're now " + (/^[AEIOU]/.test(level.name) ? "an " : "a ") + level.name + "!";

    var text = document.createElement("p");
    text.textContent = level.next ? "Next level at " + level.next + " XP." : "You reached the top level.";

    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "btn";
    btn.textContent = "Keep going";

    card.appendChild(num);
    card.appendChild(title);
    card.appendChild(text);
    card.appendChild(btn);
    cover.appendChild(card);
    document.body.appendChild(cover);
    btn.focus();

    function close() {
      cover.remove();
      document.removeEventListener("keydown", onKey);
    }
    function onKey(e) {
      if (e.key === "Escape") { close(); }
    }
    btn.addEventListener("click", close);
    cover.addEventListener("click", function (e) { if (e.target === cover) { close(); } });
    document.addEventListener("keydown", onKey);
  }


  /* ---------- 10. START-UP ---------- */

  // Streak: yesterday -> +1, today -> no change, a gap -> start again at 1
  function updateStreak() {
    var today = todayString();
    if (state.lastVisit === today) {
      return;
    }
    if (state.lastVisit && daysBetween(state.lastVisit, today) === 1) {
      state.streak = state.streak + 1;
    } else {
      state.streak = 1;
    }
    state.lastVisit = today;
    save();
  }

  // Download a copy of the progress as a .json file
  function exportData() {
    var file = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    var link = document.createElement("a");
    link.href = URL.createObjectURL(file);
    link.download = "skillswap-progress-" + todayString() + ".json";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(link.href);
  }

  function reset() {
    state = freshState();
    updateStreak();
    save();
    changed();
  }

  state = load();
  updateStreak();

  // Run once the page's HTML is ready
  function start() {
    if (state.streak >= 7) {
      awardBadge("fire");
    }
    renderHeader();
    if (warning) {
      toast("Progress reset", warning, "warn");
    }
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }

  // If the site is open in two tabs, keep them in step
  window.addEventListener("storage", function (e) {
    if (e.key === STORAGE_KEY) {
      state = load();
      changed();
    }
  });


  /* The functions other files can use. Everything else stays private. */
  return {
    LEVELS: LEVELS,
    addXP: addXP,
    addXPOnce: addXPOnce,
    hasDone: hasDone,
    getXP: getXP,
    getLevel: getLevel,
    levelFor: levelFor,
    awardBadge: awardBadge,
    hasBadge: hasBadge,
    getBadges: getBadges,
    canClaimToday: canClaimToday,
    claimToday: claimToday,
    increment: increment,
    getCount: getCount,
    getStreak: function () { return state.streak; },
    getHistory: function () { return state.history.slice().reverse(); },  // newest first
    getProfile: getProfile,
    saveProfile: saveProfile,
    addSkill: addSkill,
    removeSkill: removeSkill,
    onChange: onChange,
    toast: toast,
    exportData: exportData,
    reset: reset,
    // for tests.html only
    _daysBetween: daysBetween,
    _cleanState: cleanState
  };

})();
