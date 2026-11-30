/* =====================================================
   game.js - the points system (Member 3: Maria)
   Loaded on EVERY page. It is the only file that reads or
   writes the saved progress, so every page agrees on the
   same XP, level, badges and streak.

   How other pages use it (examples):
     addXP(30);                                  // Joud's short form still works
     getXP();
     Game.addXP(30, "Sent a swap request");      // same, with a line for the activity table
     Game.addXPOnce("quiz", 50, "Finished the skill quiz");
     Game.awardBadge("swap");
     Game.increment("requests");
     Game.saveProfile({ name: "Mariam Salem", major: "Computer Science", joined: true });
     Game.saveVerification("python", { knowledge: 90, practice: 80, teaching: 70 });

   Sections:
   1. Settings (ranks, badges, skills)   2. Dates
   3. Saving and loading                 4. Checking saved data
   5. XP and levels                      6. Badges, daily rewards, counters
   7. Profile details                    8. Skill verification results
   9. Header pill                        10. Pop-up messages
   11. Start-up                          12. Joud's addXP() / getXP()
   ===================================================== */

var Game = (function () {

  /* ---------- 1. SETTINGS ---------- */

  // A new LEVEL every 200 XP (same rule as the team's header and leaderboard).
  // The RANK name changes every 2 levels. To change the ranks, edit only this list.
  var XP_PER_LEVEL = 200;
  var RANKS = [
    { name: "Rookie",   min: 0    },   // level 1
    { name: "Explorer", min: 200  },   // levels 2-3
    { name: "Pro",      min: 600  },   // levels 4-5
    { name: "Master",   min: 1000 }    // level 6 and up
  ];

  // Every badge on the site. The profile page draws them from this list.
  var BADGES = [
    { id: "first",      name: "First Steps",     icon: "FS", how: "Create your profile" },
    { id: "match",      name: "Matchmaker",      icon: "MM", how: "Finish the skill quiz" },
    { id: "swap",       name: "Swap Starter",    icon: "SS", how: "Send your first swap request" },
    { id: "verified",   name: "Verified Teacher",icon: "VT", how: "Pass a skill verification" },
    { id: "explorer",   name: "Explorer",        icon: "EX", how: "Flip 5 skill cards" },
    { id: "challenger", name: "Challenger",      icon: "CH", how: "Complete a weekly challenge" },
    { id: "fire",       name: "On Fire",         icon: "OF", how: "Visit 7 days in a row" },
    { id: "pro",        name: "Pro Rank",        icon: "PR", how: "Reach 600 XP" }
  ];

  // The five skills that have a verification test (verify.html)
  var VERIFY_SKILLS = ["python", "design", "english", "math", "music"];
  var VERIFY_NAMES = { python: "Python Programming", design: "Graphic Design",
                       english: "English Language", math: "Mathematics", music: "Music" };

  // Pass rule for a verification: 80% overall AND at least 50% in each part.
  // Overall = knowledge 40% + practice 40% + teaching 20%.
  var PASS_OVERALL = 80;
  var PASS_EACH_PART = 50;
  var VERIFY_XP = 100;              // given once per skill, the first time it is passed

  var STORAGE_KEY = "skillswap-progress";
  var XP_KEY = "skillswap-xp";       // Joud's key: we keep the total XP here too
  var MAX_XP_PER_ACTION = 200;       // no single action is worth more than this
  var MAX_HISTORY = 500;             // the activity list keeps the newest 500 lines

  var state;                         // the visitor's progress (filled in section 11)
  var listeners = [];                // functions pages register to redraw on changes
  var warning = "";                  // a message to show if saved data was rejected
  var firstRun = false;              // true when this browser had no saved progress yet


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
      xp: 0,              // lifetime XP. Kept separately so trimming the history never loses XP.
      history: [],        // the newest XP gains: { text, xp, date }
      badges: [],         // ids of earned badges
      once: {},           // one-time rewards already given, e.g. { quiz: true }
      claims: {},         // last day each daily reward was taken, e.g. { chest: "2026-11-13" }
      counts: {},         // simple counters, e.g. { requests: 2 }
      streak: 0,
      lastVisit: "",
      profile: { joined: false, name: "", major: "", since: "", teach: [], learn: [] },
      verify: {}          // skill verification results, e.g. { python: {...} }
    };
  }

  // DATA INTEGRITY CHECK (not real security).
  // A short "fingerprint" of the saved text. If someone edits the saved
  // text by hand in DevTools, the fingerprint no longer matches and we
  // notice. Someone who reads this file could still work out a new
  // fingerprint, so it only catches casual edits and damaged data.
  // Real protection would need a server, which this project does not have.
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
      localStorage.setItem(XP_KEY, String(state.xp));   // so anything reading "skillswap-xp" sees the same total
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
      firstRun = true;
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

  // Before game.js was ready, join.html and challenges.html saved a plain
  // number under "skillswap-xp" (temp-xp.js). The first time game.js runs
  // in this browser, that XP is brought over once so nobody loses it.
  function importOldXP() {
    if (!firstRun) {
      return;
    }
    var old = 0;
    try {
      old = parseInt(localStorage.getItem(XP_KEY), 10);
    } catch (e) {
      return;
    }
    if (Number.isInteger(old) && old > 0 && old < 100000) {
      state.xp = old;
      state.history.push({ text: "XP earned before the update", xp: old, date: todayString() });
    }
  }


  /* ---------- 4. CHECKING SAVED DATA (verification) ----------
     Even when the fingerprint matches, every value is checked.
     Anything wrong is dropped instead of breaking the site.
     This also upgrades progress saved by the older version of game.js. */
  function cleanState(raw) {
    var s = freshState();
    if (!raw || typeof raw !== "object") {
      return s;
    }

    var historySum = 0;
    if (Array.isArray(raw.history)) {
      raw.history.forEach(function (h) {
        if (h && typeof h.text === "string" && isDateString(h.date) &&
            Number.isInteger(h.xp) && h.xp > 0 && h.xp < 100000) {
          s.history.push({ text: h.text.slice(0, 120), xp: h.xp, date: h.date });
          historySum += h.xp;
        }
      });
    }
    s.history = s.history.slice(-MAX_HISTORY);

    // Lifetime XP. The older version had no "xp" field and used the sum
    // of the history, so that is the fallback. It can never be less than
    // the history it contains.
    if (Number.isInteger(raw.xp) && raw.xp >= 0) {
      s.xp = Math.max(raw.xp, historySum);
    } else {
      s.xp = historySum;
    }

    if (Array.isArray(raw.badges)) {
      raw.badges.forEach(function (id) {
        if (findBadge(id) && s.badges.indexOf(id) === -1) {
          s.badges.push(id);   // old badges that no longer exist (e.g. "mentor") are dropped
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

    if (raw.verify && typeof raw.verify === "object") {
      VERIFY_SKILLS.forEach(function (skill) {
        var r = cleanResult(raw.verify[skill]);
        if (r) { s.verify[skill] = r; }
      });
    }
    return s;
  }

  function cleanList(list) {
    if (!Array.isArray(list)) { return []; }
    return list.filter(function (x) { return typeof x === "string" && x.trim() !== ""; })
               .map(function (x) { return x.trim().slice(0, 40); })
               .slice(0, 20);
  }

  function isPercent(n) {
    return typeof n === "number" && isFinite(n) && n >= 0 && n <= 100;
  }

  // One skill's saved verification result
  function cleanResult(r) {
    if (!r || typeof r !== "object" || !r.last || !r.best) { return null; }
    var last = cleanScore(r.last);
    var best = cleanScore(r.best);
    if (!last || !best || !Number.isInteger(r.attempts) || r.attempts < 1) { return null; }
    return {
      attempts: r.attempts,
      passed: r.passed === true,
      passedDate: isDateString(r.passedDate) ? r.passedDate : "",
      last: last,
      best: best
    };
  }

  function cleanScore(sc) {
    if (!sc || !isPercent(sc.knowledge) || !isPercent(sc.practice) ||
        !isPercent(sc.teaching) || !isDateString(sc.date)) {
      return null;
    }
    return scoreFrom(sc.knowledge, sc.practice, sc.teaching, sc.date);
  }


  /* ---------- 5. XP AND LEVELS ---------- */
  function getXP() {
    return state.xp;
  }

  function rankFor(xp) {
    var index = 0;
    for (var i = 0; i < RANKS.length; i++) {
      if (xp >= RANKS[i].min) { index = i; }
    }
    return index;
  }

  // Everything about a level, for any XP number (also used by tests.html)
  function levelFor(xp) {
    var number = Math.floor(xp / XP_PER_LEVEL) + 1;   // 0-199 -> 1, 200-399 -> 2 ...
    var levelStart = (number - 1) * XP_PER_LEVEL;
    var r = rankFor(xp);
    var nextRank = RANKS[r + 1] || null;
    return {
      number: number,
      name: RANKS[r].name,                    // the rank shown in the header
      xp: xp,
      min: levelStart,                        // XP where this level started
      next: levelStart + XP_PER_LEVEL,        // XP where the next level starts
      nextName: "Level " + (number + 1),
      percent: Math.floor((xp - levelStart) / XP_PER_LEVEL * 100),   // how full the bar is
      nextRank: nextRank ? nextRank.name : null,
      nextRankAt: nextRank ? nextRank.min : null
    };
  }

  function getLevel() {
    return levelFor(state.xp);
  }

  function isValidAmount(amount) {
    return Number.isInteger(amount) && amount > 0 && amount <= MAX_XP_PER_ACTION;
  }

  function addXP(amount, text) {
    if (!isValidAmount(amount)) {
      console.warn("Game.addXP: amount must be a whole number from 1 to " + MAX_XP_PER_ACTION);
      return false;
    }
    var before = getLevel();

    state.xp += amount;
    state.history.push({ text: String(text || "XP earned").slice(0, 120), xp: amount, date: todayString() });
    if (state.history.length > MAX_HISTORY) {
      state.history.shift();   // drop the oldest LINE; the XP total is not affected
    }
    save();
    toast("+" + amount + " XP", text);

    var after = getLevel();
    if (after.number > before.number) {
      showLevelUp(after, after.name !== before.name);
    }
    if (after.xp >= 600) {
      awardBadge("pro");
    }
    changed();
    return true;
  }

  // Gives XP only the first time a key is used, e.g. the quiz reward.
  // The amount is checked FIRST, so a mistake does not use up the reward.
  function addXPOnce(key, amount, text) {
    if (state.once[key] || !isValidAmount(amount)) {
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
     Joud's Join form can call saveProfile; the profile page reads getProfile. */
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


  /* ---------- 8. SKILL VERIFICATION RESULTS ----------
     verify.js marks the test; game.js works out the overall score,
     applies the pass rule, saves the result and gives the rewards.
     Keeping the rule here means every page uses the same one. */

  // Builds one score record. Each part is a percentage (0-100).
  function scoreFrom(knowledge, practice, teaching, date) {
    var overall = Math.round(knowledge * 0.4 + practice * 0.4 + teaching * 0.2);
    var passed = overall >= PASS_OVERALL &&
                 knowledge >= PASS_EACH_PART &&
                 practice >= PASS_EACH_PART &&
                 teaching >= PASS_EACH_PART;
    return {
      knowledge: knowledge, practice: practice, teaching: teaching,
      overall: overall, passed: passed, date: date
    };
  }

  // Returns the saved score record, or null if the input was wrong
  function saveVerification(skill, parts) {
    if (VERIFY_SKILLS.indexOf(skill) === -1 || !parts ||
        !isPercent(parts.knowledge) || !isPercent(parts.practice) || !isPercent(parts.teaching)) {
      console.warn("Game.saveVerification: unknown skill or a part is not 0-100");
      return null;
    }
    var score = scoreFrom(parts.knowledge, parts.practice, parts.teaching, todayString());
    var r = state.verify[skill];

    if (!r) {
      r = { attempts: 0, passed: false, passedDate: "", last: score, best: score };
      state.verify[skill] = r;
    }
    r.attempts++;
    r.last = score;
    if (score.overall > r.best.overall) {
      r.best = score;
    }
    var firstPass = score.passed && !r.passed;
    if (firstPass) {
      r.passed = true;            // once passed, it stays passed even if a retake scores lower
      r.passedDate = score.date;
    }
    save();

    if (firstPass) {
      addXPOnce("verify-" + skill, VERIFY_XP, "Verified in " + VERIFY_NAMES[skill]);
      awardBadge("verified");
    }
    changed();
    return score;
  }

  function getVerification(skill) {
    var r = state.verify[skill];
    return r ? JSON.parse(JSON.stringify(r)) : null;
  }

  function getVerifiedSkills() {
    return VERIFY_SKILLS.filter(function (skill) {
      return state.verify[skill] && state.verify[skill].passed;
    });
  }


  /* ---------- 9. HEADER PILL ----------
     Fills the slots in Shaima's header. Pages without the header are skipped. */
  function renderHeader() {
    var level = getLevel();
    setText("rank", level.name);
    setText("xp-total", level.xp);
    setText("streak-days", state.streak);
    // "1 day" but "2 days": the word after the number is plain text in the header
    var streakEl = document.getElementById("streak-days");
    if (streakEl && streakEl.nextSibling && streakEl.nextSibling.nodeType === 3) {
      streakEl.nextSibling.textContent = state.streak === 1 ? " day" : " days";
    }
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


  /* ---------- 10. POP-UP MESSAGES (styled in css/game.css) ---------- */
  function toast(big, small, kind) {
    if (!document.body) { return; }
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

  // newRank is true when the rank name changed too (e.g. Explorer -> Pro)
  function showLevelUp(level, newRank) {
    if (!document.body) { return; }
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
    if (newRank) {
      title.textContent = "You're now " + (/^[AEIOU]/.test(level.name) ? "an " : "a ") + level.name + "!";
    } else {
      title.textContent = "Level " + level.number + " reached!";
    }

    var text = document.createElement("p");
    text.textContent = level.nextRank
      ? (level.nextRankAt - level.xp) + " XP until " + level.nextRank + "."
      : "You are a Master. Keep levelling up!";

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


  /* ---------- 11. START-UP ---------- */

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
  importOldXP();
  updateStreak();
  save();

  // Run once the page's HTML is ready
  function start() {
    if (state.streak >= 7) {
      awardBadge("fire");
    }
    if (state.xp >= 600) {
      awardBadge("pro");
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
    RANKS: RANKS,
    VERIFY_SKILLS: VERIFY_SKILLS,
    VERIFY_NAMES: VERIFY_NAMES,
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
    saveVerification: saveVerification,
    getVerification: getVerification,
    getVerifiedSkills: getVerifiedSkills,
    onChange: onChange,
    toast: toast,
    exportData: exportData,
    reset: reset,
    // for tests.html only
    _daysBetween: daysBetween,
    _cleanState: cleanState,
    _load: load,
    _scoreFrom: scoreFrom
  };

})();


/* ---------- 12. JOUD'S addXP() / getXP() ----------
   join.js and challenges.js call addXP(amount) and getXP() without "Game.".
   These two lines make those calls go into the same system, so there is
   only ONE XP counter on the whole site. When game.js is loaded,
   temp-xp.js is no longer needed. */
function addXP(amount, text) {
  return Game.addXP(amount, text || "XP earned");
}

function getXP() {
  return Game.getXP();
}
