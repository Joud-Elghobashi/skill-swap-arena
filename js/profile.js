/* =====================================================
   profile.js - the My Profile page (Member 3: Maria)
   Needs game.js loaded first. It reads the saved progress
   from Game and fills the page. The sample values written
   in profile.html are replaced as soon as this runs.

   1. Helpers           2. Player card and stats
   3. My skills         4. Badges
   5. Activity table    6. Your data buttons
   7. Start
   ===================================================== */

(function () {

  /* ---------- 1. HELPERS ---------- */
  function $(id) {
    return document.getElementById(id);
  }

  // "2026-11-13" -> "13 Nov 2026"
  function niceDate(text) {
    var p = text.split("-");
    var d = new Date(p[0], p[1] - 1, p[2]);
    return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  }

  // "2026-11-13" -> "November 2026"
  function monthYear(text) {
    var p = text.split("-");
    var d = new Date(p[0], p[1] - 1, 1);
    return d.toLocaleDateString("en-GB", { month: "long", year: "numeric" });
  }

  // "Mariam Salem" -> "MS"
  function initials(name) {
    var words = name.trim().split(/\s+/);
    var result = "";
    for (var i = 0; i < words.length && result.length < 2; i++) {
      if (words[i]) { result += words[i].charAt(0).toUpperCase(); }
    }
    return result || "?";
  }


  /* ---------- 2. PLAYER CARD AND STATS ---------- */
  function renderCard() {
    var profile = Game.getProfile();
    var level = Game.getLevel();

    var name = profile.joined && profile.name ? profile.name : "Guest";
    $("player-avatar").textContent = initials(name);
    $("player-name").textContent = name;

    if (profile.joined) {
      var about = profile.major || "Member";
      if (profile.since) { about += " · Member since " + monthYear(profile.since); }
      $("player-about").textContent = about;
    } else {
      $("player-about").textContent = "Join to set up your profile. Your XP is already being saved.";
    }

    $("level-number").textContent = level.number;
    $("level-name").textContent = level.name;
    $("xp-now").textContent = level.xp;

    // The bar shows progress inside the current level (every level is 200 XP)
    var bar = $("level-progress");
    $("xp-next").textContent = level.next;
    bar.max = level.next - level.min;
    bar.value = level.xp - level.min;
    bar.textContent = level.xp + " of " + level.next + " XP";

    var toGo = (level.next - level.xp) + " XP until " + level.nextName;
    // Also show the next rank, unless it starts at the very next level
    if (level.nextRank && level.nextRankAt !== level.next) {
      toGo += " · " + (level.nextRankAt - level.xp) + " XP until " + level.nextRank;
    }
    $("xp-to-go").textContent = toGo;

    $("stat-requests").textContent = Game.getCount("requests");
    $("stat-badges").textContent = Game.getBadges().filter(function (b) { return b.earned; }).length;
    $("stat-streak").textContent = Game.getStreak();

    // Only visitors who have not joined see "Create my profile"
    $("join-prompt").hidden = profile.joined;
  }


  /* ---------- 3. MY SKILLS ---------- */
  function renderSkillList(listName, ulId) {
    var ul = $(ulId);
    var skills = Game.getProfile()[listName];
    ul.innerHTML = "";

    if (skills.length === 0) {
      var empty = document.createElement("li");
      empty.className = "empty";
      empty.textContent = "Nothing added yet.";
      ul.appendChild(empty);
      return;
    }

    skills.forEach(function (skill, index) {
      var li = document.createElement("li");
      li.appendChild(document.createTextNode(skill + " "));   // text, never HTML, so nothing can be injected

      var btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = "×";
      btn.setAttribute("aria-label", "Remove " + skill);
      btn.addEventListener("click", function () {
        Game.removeSkill(listName, index);
      });

      li.appendChild(btn);
      ul.appendChild(li);
    });
  }

  // One function for both forms: the list name decides which one
  function setUpSkillForm(listName, formId, inputId, errorId) {
    var form = $(formId);
    var input = $(inputId);
    var error = $(errorId);

    // We show our own messages, so turn off the browser's bubble
    form.noValidate = true;

    form.addEventListener("submit", function (e) {
      e.preventDefault();                       // stop the page reloading
      var message = Game.addSkill(listName, input.value);
      error.textContent = message;
      if (message === "") {
        input.value = "";
      }
      input.focus();
    });

    // Clear the error as soon as they start typing again
    input.addEventListener("input", function () {
      error.textContent = "";
    });
  }

  // Suggestions from Yara's data.js, if it is loaded on this page.
  // Until then the three sample options in profile.html stay.
  function fillSuggestions() {
    if (typeof SKILLS === "undefined" || !Array.isArray(SKILLS)) {
      return;
    }
    var list = $("skill-names");
    list.innerHTML = "";
    SKILLS.forEach(function (s) {
      var option = document.createElement("option");
      option.value = s.skill;
      list.appendChild(option);
    });
  }


  /* ---------- SKILL PASSPORT ----------
     One row per skill that has a verification test. */
  function renderPassport() {
    var list = $("passport-list");
    list.innerHTML = "";

    Game.VERIFY_SKILLS.forEach(function (skill) {
      var r = Game.getVerification(skill);
      var li = document.createElement("li");
      li.className = "passport-item" + (r && r.passed ? " verified" : "");

      var name = document.createElement("span");
      name.className = "passport-name";
      name.textContent = Game.VERIFY_NAMES[skill];

      var status = document.createElement("span");
      status.className = "passport-status";
      var link = document.createElement("a");
      link.href = "verify.html?skill=" + skill;

      if (!r) {
        status.textContent = "Not taken yet";
        link.className = "btn btn-outline";
        link.textContent = "Take the test";
      } else if (r.passed) {
        status.textContent = "✓ Verified on " + niceDate(r.passedDate) + " · best " + r.best.overall + "%";
        link.className = "text-link";
        link.textContent = "Retake";
      } else {
        status.textContent = "Best " + r.best.overall + "% · " + r.attempts + " attempt" + (r.attempts === 1 ? "" : "s");
        link.className = "btn";
        link.textContent = "Try again";
      }

      li.appendChild(name);
      li.appendChild(status);
      li.appendChild(link);
      list.appendChild(li);
    });
  }


  /* ---------- 4. BADGES ---------- */
  function renderBadges() {
    var grid = document.querySelector(".badge-grid");
    var badges = Game.getBadges();
    var earned = 0;
    grid.innerHTML = "";

    badges.forEach(function (b) {
      if (b.earned) { earned++; }

      var figure = document.createElement("figure");
      figure.className = "badge " + (b.earned ? "earned" : "locked");

      var icon = document.createElement("p");
      icon.className = "badge-icon";
      icon.setAttribute("aria-hidden", "true");
      icon.textContent = b.earned ? b.icon : "?";

      var caption = document.createElement("figcaption");
      var title = document.createElement("strong");
      title.textContent = b.name;
      caption.appendChild(title);
      caption.appendChild(document.createElement("br"));
      caption.appendChild(document.createTextNode(b.how));

      // Screen readers hear "locked" or "earned" too
      figure.setAttribute("aria-label", b.name + ", " + (b.earned ? "earned" : "locked") + ". " + b.how);

      figure.appendChild(icon);
      figure.appendChild(caption);
      grid.appendChild(figure);
    });

    $("badge-count").textContent = earned;
    var total = $("badge-count").parentNode;
    total.lastChild.textContent = " of " + badges.length + " unlocked";
  }


  /* ---------- 5. ACTIVITY TABLE (last 10, newest first) ---------- */
  function renderActivity() {
    var history = Game.getHistory().slice(0, 10);
    var body = document.querySelector("#activity-table tbody");
    body.innerHTML = "";

    history.forEach(function (h) {
      var row = document.createElement("tr");

      var what = document.createElement("td");
      what.textContent = h.text;

      var xp = document.createElement("td");
      xp.textContent = "+" + h.xp;

      var when = document.createElement("td");
      var time = document.createElement("time");
      time.setAttribute("datetime", h.date);
      time.textContent = niceDate(h.date);
      when.appendChild(time);

      row.appendChild(what);
      row.appendChild(xp);
      row.appendChild(when);
      body.appendChild(row);
    });

    // Show the table OR the "No activity yet" line, never both
    var hasRows = history.length > 0;
    $("activity-table").hidden = !hasRows;
    $("activity-empty").hidden = hasRows;
  }


  /* ---------- 6. YOUR DATA BUTTONS ---------- */
  function setUpDataButtons() {
    $("btn-export").addEventListener("click", function () {
      Game.exportData();
    });

    $("btn-reset").addEventListener("click", function () {
      // A reset cannot be undone, so ask first
      var sure = confirm("Reset all your XP, badges and skills? This cannot be undone.");
      if (sure) {
        Game.reset();
        Game.toast("Progress reset", "You are starting fresh.");
      }
    });
  }


  /* ---------- 7. START ---------- */
  function renderAll() {
    renderCard();
    renderPassport();
    renderSkillList("teach", "teach-list");
    renderSkillList("learn", "learn-list");
    renderBadges();
    renderActivity();
  }

  setUpSkillForm("teach", "teach-form", "teach-input", "teach-error");
  setUpSkillForm("learn", "learn-form", "learn-input", "learn-error");
  setUpDataButtons();
  fillSuggestions();
  renderAll();

  // Redraw whenever XP, badges or skills change (also from another tab)
  Game.onChange(renderAll);

})();
