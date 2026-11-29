/* =====================================================
   tests.js - automatic checks for game.js (Member 3: Maria)
   Used by tests.html only.

   Each check runs a piece of game.js and compares the result
   with the answer we expect. This is VERIFICATION: proving the
   code does what we designed it to do, at the exact edges
   where bugs usually hide (199 vs 200 XP, the end of a month...).

   1. Backing up the real progress   2. The check() helper
   3. The checks                     4. Showing the results
   ===================================================== */

(function () {

  /* ---------- 1. BACKING UP THE REAL PROGRESS ----------
     Some checks add XP and badges. We copy the saved data first and
     put it back at the end, so testing never changes real progress. */
  var KEYS = ["skillswap-progress", "skillswap-xp"];

  function backup() {
    var copy = {};
    KEYS.forEach(function (k) { copy[k] = localStorage.getItem(k); });
    return copy;
  }

  function restore(copy) {
    KEYS.forEach(function (k) {
      if (copy[k] === null) { localStorage.removeItem(k); }
      else { localStorage.setItem(k, copy[k]); }
    });
  }


  /* ---------- 2. THE check() HELPER ---------- */
  var rows = [];

  // JSON.stringify lets us compare numbers, text, lists and objects the same way
  function check(group, name, got, expected) {
    var pass = JSON.stringify(got) === JSON.stringify(expected);
    rows.push({ group: group, name: name, expected: expected, got: got, pass: pass });
  }


  /* ---------- 3. THE CHECKS ---------- */
  function runAll() {
    rows = [];
    var saved = backup();

    try {
      // --- Levels and ranks (a level every 200 XP; ranks at 200, 600, 1000)
      function lv(xp) { var l = Game.levelFor(xp); return "Level " + l.number + " " + l.name; }
      check("Levels", "0 XP",    lv(0),    "Level 1 Rookie");
      check("Levels", "199 XP (last XP before a level)", lv(199), "Level 1 Rookie");
      check("Levels", "200 XP (first XP of a level)",    lv(200), "Level 2 Explorer");
      check("Levels", "599 XP",  lv(599),  "Level 3 Explorer");
      check("Levels", "600 XP",  lv(600),  "Level 4 Pro");
      check("Levels", "999 XP",  lv(999),  "Level 5 Pro");
      check("Levels", "1000 XP", lv(1000), "Level 6 Master");
      check("Levels", "Bar at 300 XP is half full", Game.levelFor(300).percent, 50);
      check("Levels", "Bar at 399 XP is not shown as full", Game.levelFor(399).percent, 99);

      // --- Dates (the streak and daily rewards depend on these)
      check("Dates", "Next day",               Game._daysBetween("2026-11-12", "2026-11-13"), 1);
      check("Dates", "Across a month end",     Game._daysBetween("2026-11-30", "2026-12-01"), 1);
      check("Dates", "Across a year end",      Game._daysBetween("2026-12-31", "2027-01-01"), 1);
      check("Dates", "Leap year (29 Feb 2028)", Game._daysBetween("2028-02-28", "2028-03-01"), 2);
      check("Dates", "Same day",               Game._daysBetween("2026-11-13", "2026-11-13"), 0);

      // --- The pass rule: 80% overall AND at least 50% in each part
      function rule(k, p, t) { var s = Game._scoreFrom(k, p, t, "2026-11-28"); return s.overall + "% " + (s.passed ? "pass" : "fail"); }
      check("Pass rule", "80 / 80 / 80",                     rule(80, 80, 80),   "80% pass");
      check("Pass rule", "75 / 80 / 80 (overall below 80)",  rule(75, 80, 80),   "78% fail");
      check("Pass rule", "100 / 100 / 40 (teaching below 50)", rule(100, 100, 40), "88% fail");
      check("Pass rule", "Weights are 40 / 40 / 20",         rule(100, 0, 0),    "40% fail");

      // --- Checking saved data (cleanState)
      var cleaned = Game._cleanState({
        xp: 50,
        history: [
          { text: "Good", xp: 30, date: "2026-11-28" },
          { text: "Bad date", xp: 30, date: "yesterday" },
          { text: "Negative", xp: -10, date: "2026-11-28" },
          { text: "Decimal", xp: 2.5, date: "2026-11-28" }
        ],
        badges: ["match", "made-up-badge"],
        streak: -4,
        verify: { python: { attempts: 1, passed: true, last: {}, best: {} } }
      });
      check("Saved data", "Only valid history lines are kept", cleaned.history.length, 1);
      check("Saved data", "Unknown badges are dropped", cleaned.badges, ["match"]);
      check("Saved data", "A negative streak is ignored", cleaned.streak, 0);
      check("Saved data", "A broken verification result is dropped", cleaned.verify, {});
      check("Saved data", "Old saves without an xp field use the history total",
            Game._cleanState({ history: [{ text: "a", xp: 40, date: "2026-11-28" }] }).xp, 40);
      check("Saved data", "Not an object at all -> fresh start", Game._cleanState("hello").xp, 0);

      // From here on the checks change the progress, so start clean
      Game.reset();

      // --- XP rules
      check("XP", "Start of a fresh state", Game.getXP(), 0);
      check("XP", "Add 30 XP", Game.addXP(30, "test"), true);
      check("XP", "0 XP is refused", Game.addXP(0, "test"), false);
      check("XP", "Negative XP is refused", Game.addXP(-5, "test"), false);
      check("XP", "Decimal XP is refused", Game.addXP(1.5, "test"), false);
      check("XP", "More than 200 at once is refused", Game.addXP(999, "test"), false);
      check("XP", "Text instead of a number is refused", Game.addXP("10", "test"), false);
      check("XP", "Total after all of that", Game.getXP(), 30);

      // --- One-time rewards
      check("Once", "A wrong amount does not use up the reward", Game.addXPOnce("t-once", 999, "x"), false);
      check("Once", "First real claim works", Game.addXPOnce("t-once", 20, "x"), true);
      check("Once", "Second claim is refused", Game.addXPOnce("t-once", 20, "x"), false);
      check("Once", "Total", Game.getXP(), 50);

      // --- Lifetime XP survives the 500-line history limit
      for (var i = 0; i < 520; i++) { Game.addXP(1, "tick"); }
      check("History", "History keeps the newest 500 lines", Game.getHistory().length, 500);
      check("History", "No XP is lost when old lines are dropped", Game.getXP(), 570);

      // --- Joud's addXP() / getXP() and the shared key
      addXP(10);
      check("Team", "addXP(10) goes into the same counter", getXP(), 580);
      check("Team", "\"skillswap-xp\" holds the same total", Number(localStorage.getItem("skillswap-xp")), 580);

      // --- Daily rewards and skills
      check("Daily", "First claim today", Game.claimToday("t-chest"), true);
      check("Daily", "Second claim today is refused", Game.claimToday("t-chest"), false);
      check("Skills", "Add a skill", Game.addSkill("teach", "Python"), "");
      check("Skills", "Same skill in other capitals", Game.addSkill("teach", "python"), "That skill is already on your list.");
      check("Skills", "Empty skill", Game.addSkill("teach", "   "), "Type a skill first.");

      // --- Skill verification
      var xpBefore = Game.getXP();
      check("Verify", "Unknown skill is refused", Game.saveVerification("cooking", { knowledge: 90, practice: 90, teaching: 90 }), null);
      check("Verify", "A part above 100 is refused", Game.saveVerification("math", { knowledge: 120, practice: 90, teaching: 90 }), null);
      Game.saveVerification("math", { knowledge: 90, practice: 90, teaching: 90 });
      check("Verify", "First pass gives +100 XP", Game.getXP() - xpBefore, 100);
      check("Verify", "First pass gives the badge", Game.hasBadge("verified"), true);
      Game.saveVerification("math", { knowledge: 40, practice: 40, teaching: 40 });
      check("Verify", "A worse retake keeps the skill verified", Game.getVerification("math").passed, true);
      check("Verify", "A worse retake does not lower the best score", Game.getVerification("math").best.overall, 90);
      check("Verify", "No XP for passing the same skill again", Game.getXP() - xpBefore, 100);

      // --- Data integrity check: a hand-edited save is noticed
      var box = JSON.parse(localStorage.getItem("skillswap-progress"));
      var data = JSON.parse(box.data);
      data.xp = 99999;                                   // pretend someone edited it in DevTools
      box.data = JSON.stringify(data);
      localStorage.setItem("skillswap-progress", JSON.stringify(box));
      check("Integrity", "An edited save is rejected", Game._load().xp, 0);

    } catch (err) {
      rows.push({ group: "Error", name: "The tests stopped: " + err.message, expected: "no error", got: String(err), pass: false });
    }

    restore(saved);
    show();
  }


  /* ---------- 4. SHOWING THE RESULTS ---------- */
  function show() {
    var body = document.querySelector("#results tbody");
    body.innerHTML = "";
    var passed = 0;

    rows.forEach(function (r) {
      if (r.pass) { passed++; }
      var tr = document.createElement("tr");
      tr.className = r.pass ? "pass" : "fail";
      [r.group, r.name, JSON.stringify(r.expected), JSON.stringify(r.got), r.pass ? "✓ Pass" : "✗ Fail"].forEach(function (text) {
        var td = document.createElement("td");
        td.textContent = text;
        tr.appendChild(td);
      });
      body.appendChild(tr);
    });

    var summary = document.getElementById("summary");
    summary.textContent = passed + " of " + rows.length + " checks passed";
    summary.className = "summary " + (passed === rows.length ? "all-pass" : "some-fail");
  }

  document.getElementById("run-again").addEventListener("click", runAll);
  runAll();

})();
