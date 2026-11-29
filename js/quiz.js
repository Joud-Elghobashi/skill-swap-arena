/* =====================================================
   quiz.js - the Skill Matching Quiz (Member 3: Maria)
   Needs, in this order: data.js (Yara's "skills" list), game.js,
   ai.js, then this file.

   1. Page parts and settings     2. Saving the answers
   3. Showing one question        4. Checking each question
   5. Next, Back and finishing    6. Results: finding the top 3
   7. Feedback ("were these useful?")
   8. Start
   ===================================================== */

(function () {

  /* ---------- 1. PAGE PARTS AND SETTINGS ---------- */
  var form = document.getElementById("quiz-form");
  var steps = document.querySelectorAll("#quiz-form .question");   // the 6 fieldsets
  var backBtn = document.getElementById("btn-back");
  var nextBtn = document.getElementById("btn-next");
  var submitBtn = document.getElementById("btn-submit");
  var progress = document.getElementById("quiz-progress");
  var number = document.getElementById("q-number");
  var results = document.getElementById("quiz-results");
  var slider = document.getElementById("confidence");
  var sliderOut = document.getElementById("confidence-out");

  var DRAFT_KEY = "skillswap-quiz-draft";       // unfinished answers (this tab only)
  var ANSWERS_KEY = "skillswap-quiz-answers";   // the last finished quiz
  var FEEDBACK_KEY = "skillswap-quiz-feedback";

  var current = 0;   // which question is on screen (0 = first)


  /* ---------- 2. SAVING THE ANSWERS ----------
     Everything the user picked, as one object. */
  function checkedValue(name) {
    var box = form.querySelector("input[name='" + name + "']:checked");
    return box ? box.value : "";
  }

  function readAnswers() {
    var times = [];
    form.querySelectorAll("input[name='time']:checked").forEach(function (box) {
      times.push(box.value);
    });
    return {
      want: checkedValue("want"),
      wantText: document.getElementById("want-text").value.trim(),
      teach: checkedValue("teach"),
      teachText: document.getElementById("teach-text").value.trim(),
      confidence: Number(slider.value),
      mode: checkedValue("mode"),
      time: times,
      priority: checkedValue("priority")
    };
  }

  // sessionStorage is like localStorage but is cleared when the tab closes,
  // which is right for a half-finished quiz. A refresh keeps the answers.
  function saveDraft() {
    try {
      sessionStorage.setItem(DRAFT_KEY, JSON.stringify({ step: current, answers: readAnswers() }));
    } catch (e) { /* storage blocked: the quiz still works */ }
  }

  function loadDraft() {
    var draft = null;
    try {
      draft = JSON.parse(sessionStorage.getItem(DRAFT_KEY));
    } catch (e) {
      return;
    }
    if (!draft || !draft.answers) { return; }

    var a = draft.answers;
    ["want", "teach", "mode", "priority"].forEach(function (name) {
      var box = form.querySelector("input[name='" + name + "'][value='" + a[name] + "']");
      if (box) { box.checked = true; }
    });
    form.querySelectorAll("input[name='time']").forEach(function (box) {
      box.checked = Array.isArray(a.time) && a.time.indexOf(box.value) !== -1;
    });
    document.getElementById("want-text").value = a.wantText || "";
    document.getElementById("teach-text").value = a.teachText || "";
    if (a.confidence >= 1 && a.confidence <= 5) { slider.value = a.confidence; }

    if (draft.step >= 0 && draft.step < steps.length) {
      current = draft.step;
    }
  }


  /* ---------- 3. SHOWING ONE QUESTION ---------- */
  function showStep(focus) {
    steps.forEach(function (step, i) {
      step.hidden = (i !== current);
    });
    number.textContent = current + 1;
    progress.value = current + 1;
    progress.textContent = (current + 1) + " of " + steps.length;

    backBtn.hidden = (current === 0);
    nextBtn.hidden = (current === steps.length - 1);
    submitBtn.hidden = (current !== steps.length - 1);

    sliderOut.textContent = slider.value;

    // Move the keyboard focus to the new question so Tab users and
    // screen readers continue from the right place
    if (focus) {
      var first = steps[current].querySelector("input");
      if (first) { first.focus(); }
    }
  }


  /* ---------- 4. CHECKING EACH QUESTION ----------
     Returns an error message, or "" if the question is fine. */
  function problemWith(stepIndex) {
    var a = readAnswers();
    switch (stepIndex) {
      case 0:
        if (!a.want) { return "Choose what you want to learn."; }
        return textProblem(a.wantText);
      case 1:
        if (!a.teach) { return "Choose something you could teach."; }
        if (textProblem(a.teachText)) { return textProblem(a.teachText); }
        // Same category is fine (e.g. learn Figma, teach Photoshop),
        // but not the exact same skill on both sides
        if (a.want === a.teach && a.wantText.toLowerCase() === a.teachText.toLowerCase()) {
          return a.wantText
            ? "You typed the same skill to learn and to teach. Change one of them."
            : "Learning and teaching are the same category. Type the exact skills so we can tell them apart.";
        }
        return "";
      case 2:
        return "";   // the slider always has a value
      case 3:
        return a.mode ? "" : "Choose how you like to swap.";
      case 4:
        return a.time.length ? "" : "Pick at least one time when you are free.";
      case 5:
        return a.priority ? "" : "Choose what matters most to you.";
    }
    return "";
  }

  // The optional text boxes: empty is fine, but no junk
  function textProblem(text) {
    if (text === "") { return ""; }
    if (text.length < 2) { return "That is too short to describe a skill."; }
    if (!/[a-z؀-ۿ]/i.test(text)) { return "Use words to describe the skill."; }   // letters (English or Arabic)
    return "";
  }

  function showError(stepIndex, message) {
    var box = document.getElementById("q" + (stepIndex + 1) + "-error");
    if (box) { box.textContent = message; }
  }

  // Clear a question's error as soon as the user changes something in it
  steps.forEach(function (step, i) {
    step.addEventListener("input", function () { showError(i, ""); });
    step.addEventListener("change", function () { showError(i, ""); saveDraft(); });
  });


  /* ---------- 5. NEXT, BACK AND FINISHING ---------- */
  function goNext() {
    var problem = problemWith(current);
    if (problem) {
      showError(current, problem);
      return;
    }
    if (current < steps.length - 1) {
      current++;
      saveDraft();
      showStep(true);
    } else {
      finish();
    }
  }

  nextBtn.addEventListener("click", goNext);

  backBtn.addEventListener("click", function () {
    if (current > 0) {
      current--;
      saveDraft();
      showStep(true);
    }
  });

  // The form's submit happens on "Show my matches" AND when Enter is
  // pressed in a text box, so it is treated the same as Next
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    goNext();
  });

  // The slider's number updates while dragging
  slider.addEventListener("input", function () {
    sliderOut.textContent = slider.value;
  });

  function finish() {
    var a = readAnswers();

    // Check every question once more (in case the page was changed by hand)
    for (var i = 0; i < steps.length; i++) {
      var problem = problemWith(i);
      if (problem) {
        current = i;
        showStep(true);
        showError(i, problem);
        return;
      }
    }

    a.date = new Date().toISOString();
    try {
      localStorage.setItem(ANSWERS_KEY, JSON.stringify(a));
      sessionStorage.removeItem(DRAFT_KEY);
    } catch (e) { /* ignore */ }

    // Rewards: only the first time (addXPOnce and awardBadge both check)
    Game.addXPOnce("quiz", 50, "Finished the skill quiz");
    Game.awardBadge("match");

    // Put the typed skills on the profile. addSkill ignores duplicates.
    if (a.teachText) { Game.addSkill("teach", a.teachText); }
    if (a.wantText) { Game.addSkill("learn", a.wantText); }

    form.hidden = true;
    document.getElementById("quiz-intro").hidden = true;
    showResults(a);
  }


  /* ---------- 6. RESULTS: FINDING THE TOP 3 ----------
     Each member in Yara's "skills" list gets points for how well they
     fit the answers. Every point comes with a reason the user can see
     under "Why this match?", so the ranking is never a mystery.

       Teaches what you want     up to 50  (same category = 25; matches your own words = up to 50)
       Wants what you teach      up to 30  (two-way swap)
       Your skill is verified    10        (only with a two-way match)
       Free at the same time     10        (only if members list "availability")
       Same way of meeting       5         (only if members list "mode")
       Popular with members      up to 5   (from likes; up to 15 if you chose ratings)

     We show "Strong / Good / Possible" instead of a percentage, because
     these points are our own design choice, not a measured prediction. */

  var STOP_WORDS = ["the", "and", "for", "with", "want", "learn", "learning", "how", "own",
                    "my", "can", "teach", "some", "basics", "basic", "about", "like", "would"];

  // "I want to build my own website" -> ["build", "website"]
  function words(text) {
    return String(text).toLowerCase().split(/[^a-z؀-ۿ]+/).filter(function (w) {
      return w.length >= 3 && STOP_WORDS.indexOf(w) === -1;
    });
  }

  // Do two texts share a word? "website" and "web" count as sharing (one starts the other)
  function sharesWord(a, b) {
    var wa = words(a);
    var wb = words(b);
    return wa.some(function (x) {
      return wb.some(function (y) { return x.indexOf(y) === 0 || y.indexOf(x) === 0; });
    });
  }

  function categoryOfSkill(name) {
    for (var i = 0; i < skills.length; i++) {
      if (skills[i].skill.toLowerCase() === String(name).toLowerCase()) { return skills[i].category; }
    }
    return "";
  }

  // sims: AI similarity of the user's own words to each member (or null)
  function scoreMember(m, a, sims, index, maxLikes) {
    var reasons = [];

    // 1. Teaches what you want (up to 50)
    var learn = 0;
    var learnReason = "";
    if (m.category === a.want) {
      learn = 25;
      learnReason = "Teaches in " + m.category + ", the area you want";
    }
    if (a.wantText) {
      var textPoints = 0;
      var textReason = "";
      if (sims) {
        // 0.30 similarity or less = 0 points, 0.65 or more = the full 50
        textPoints = Math.round(Math.min(1, Math.max(0, (sims[index] - 0.30) / 0.35)) * 50);
        textReason = "Close in meaning to \"" + a.wantText + "\" (AI)";
      } else if (sharesWord(a.wantText, m.skill)) {
        textPoints = 50;
        textReason = "Teaches " + m.skill + ", which you asked for";
      } else if (sharesWord(a.wantText, m.description)) {
        textPoints = 35;
        textReason = "Their description matches \"" + a.wantText + "\"";
      }
      if (textPoints > learn) {
        learn = textPoints;
        learnReason = textReason;
      }
    }
    if (a.priority === "skill") { learn = Math.round(learn * 1.2); }   // "they teach exactly what I want"
    if (learn > 0) { reasons.push({ text: learnReason, points: learn }); }

    // 2. Wants what you teach (up to 30): a real two-way swap
    var twoWay = 0;
    if (m.wants) {
      if (a.teachText && sharesWord(a.teachText, m.wants)) {
        twoWay = 30;
        reasons.push({ text: "Wants to learn " + m.wants + ", which you can teach", points: 30 });
      } else if (categoryOfSkill(m.wants) === a.teach) {
        twoWay = 15;
        reasons.push({ text: "Wants to learn " + m.wants + ", in " + a.teach + ", the area you teach", points: 15 });
      }
    }

    // 3. Your teaching skill is verified (10)
    if (twoWay > 0) {
      var verified = Game.getVerifiedSkills().filter(function (id) {
        return sharesWord(Game.VERIFY_NAMES[id], m.wants);
      });
      if (verified.length) {
        reasons.push({ text: "Your " + Game.VERIFY_NAMES[verified[0]] + " skill is verified", points: 10 });
      }
    }

    // 4 and 5. Only if Yara's data has these fields
    if (Array.isArray(m.availability)) {
      var shared = m.availability.filter(function (t) { return a.time.indexOf(t) !== -1; });
      if (shared.length) {
        reasons.push({ text: "Also free: " + shared.join(", "), points: a.priority === "time" ? 20 : 10 });
      }
    }
    if (m.mode && (m.mode === a.mode || m.mode === "either" || a.mode === "either")) {
      reasons.push({ text: "Happy to swap " + (m.mode === "either" ? "in person or online" : m.mode), points: 5 });
    }

    // 6. Popularity (likes)
    var likes = Number(m.likes) || 0;
    var popular = maxLikes ? Math.round(likes / maxLikes * (a.priority === "rating" ? 15 : 5)) : 0;
    if (popular > 0) {
      reasons.push({ text: "Liked by " + likes + " members", points: popular });
    }

    var total = 0;
    reasons.forEach(function (r) { total += r.points; });
    return { member: m, reasons: reasons, total: total, fits: learn > 0 || twoWay > 0, twoWay: twoWay };
  }

  function findMatches(a, sims) {
    var maxLikes = 0;
    skills.forEach(function (m) { maxLikes = Math.max(maxLikes, Number(m.likes) || 0); });

    return skills
      .map(function (m, i) { return scoreMember(m, a, sims, i, maxLikes); })
      .filter(function (s) { return s.fits; })                // must fit what they want or what they teach
      .sort(function (x, y) {
        return (y.total - x.total) || ((Number(y.member.likes) || 0) - (Number(x.member.likes) || 0));
      })
      .slice(0, 3);
  }

  function showResults(a) {
    results.hidden = false;
    var message = document.getElementById("results-message");
    var cards = results.querySelector(".matches");
    var note = document.getElementById("results-note");

    if (typeof skills === "undefined" || !Array.isArray(skills) || skills.length === 0) {
      cards.hidden = true;
      note.hidden = true;
      message.hidden = false;
      message.textContent = "Your answers are saved, but the skills list could not be loaded, so there is no one to match with yet. ";
      message.appendChild(link("verify.html", "Verify a skill you can teach"));
      return;
    }

    cards.hidden = true;
    note.hidden = true;
    message.hidden = false;
    message.textContent = "Finding your matches...";

    // Ask the AI to compare the user's own words with every member's skill.
    // Without typed words there is nothing to compare, so skip it.
    var ask = a.wantText
      ? SkillAI.similarities(a.wantText, skills.map(function (m) { return m.skill + ". " + (m.description || ""); }), 15)
      : Promise.resolve(null);

    ask.then(function (sims) {
      drawMatches(a, findMatches(a, sims), sims !== null);
    });
  }

  function drawMatches(a, matches, usedAI) {
    var message = document.getElementById("results-message");
    var cards = results.querySelector(".matches");
    var note = document.getElementById("results-note");
    cards.innerHTML = "";

    if (matches.length === 0) {
      message.textContent = "No member fits your answers yet. New members join all the time. ";
      message.appendChild(link("explore.html", "Browse all skills"));
      return;
    }

    matches.forEach(function (s) {
      cards.appendChild(drawCard(s));
    });
    results.querySelector("h2").textContent = matches.length === 1
      ? "Your top match" : "Your top " + matches.length + " matches";
    cards.hidden = false;
    note.hidden = false;
    document.getElementById("feedback-form").hidden = false;

    // Honest notes under the cards
    var extras = [];
    if (matches.length < 3) {
      extras.push("Only " + matches.length + " member" + (matches.length === 1 ? "" : "s") + " fit your answers right now.");
    }
    if (usedAI) {
      extras.push("Your own words were matched by meaning, using an AI model that runs in your browser.");
    }
    var hasTimes = skills.some(function (m) { return Array.isArray(m.availability); });
    if (!hasTimes) {
      extras.push("Members have not listed their free times yet, so mention yours (" + a.time.join(", ") + ") when you request a swap.");
    }
    message.textContent = extras.join(" ");
    message.hidden = extras.length === 0;

    if (a.confidence <= 2) {
      message.hidden = false;
      message.appendChild(document.createTextNode(" You rated your teaching confidence " + a.confidence + "/5. "));
      message.appendChild(link("verify.html", "A short verification test can show you are ready"));
    }
  }

  function drawCard(s) {
    var m = s.member;
    var li = el("li", "match-card");

    var label = s.total >= 70 ? "Strong match" : s.total >= 45 ? "Good match" : "Possible match";
    var cls = s.total >= 70 ? " strong" : s.total >= 45 ? " good" : "";
    li.appendChild(el("p", "match-strength" + cls, label));
    li.appendChild(el("h3", "", m.skill));
    li.appendChild(el("p", "", "Taught by " + m.name + " · " + m.category));
    if (s.twoWay === 30) {
      li.appendChild(el("p", "two-way", "Two-way match: " + m.name + " wants to learn what you teach."));
    }
    if (m.description) {
      li.appendChild(el("p", "match-desc", m.description));
    }

    var details = el("details");
    details.appendChild(el("summary", "", "Why this match?"));
    var ul = el("ul");
    s.reasons.forEach(function (r) {
      ul.appendChild(el("li", "", r.text + ": +" + r.points));
    });
    ul.appendChild(el("li", "total", "Total: " + s.total + " points"));
    details.appendChild(ul);
    li.appendChild(details);

    li.appendChild(link("join.html#request", "Request a Swap", "btn"));
    return li;
  }

  // Small helpers: every text goes in with textContent, never as HTML
  function el(tag, className, text) {
    var e = document.createElement(tag);
    if (className) { e.className = className; }
    if (text !== undefined) { e.textContent = text; }
    return e;
  }

  function link(href, text, className) {
    var a = el("a", className || "text-link", text);
    a.href = href;
    return a;
  }

  function describe(category, text) {
    return text ? text + " (" + category + ")" : category;
  }

  // Suggestions for the two text boxes, from the real skills list
  function fillSuggestions() {
    if (typeof skills === "undefined" || !Array.isArray(skills)) { return; }
    var list = document.getElementById("skill-names");
    list.innerHTML = "";
    skills.forEach(function (m) {
      var option = document.createElement("option");
      option.value = m.skill;
      list.appendChild(option);
    });
  }


  /* ---------- 7. FEEDBACK ("were these useful?") ----------
     Saved with the date, so the team can see how good the matches are.
     This is the "validation" part: real users judging the results. */
  var feedback = document.getElementById("feedback-form");
  feedback.addEventListener("change", function () {
    var picked = feedback.querySelector("input[name='useful']:checked");
    if (!picked) { return; }
    var list = [];
    try {
      list = JSON.parse(localStorage.getItem(FEEDBACK_KEY)) || [];
      list.push({ useful: picked.value, date: new Date().toISOString() });
      localStorage.setItem(FEEDBACK_KEY, JSON.stringify(list.slice(-50)));
    } catch (e) { /* ignore */ }
    document.getElementById("feedback-thanks").textContent = "Thanks! This helps us improve the matching.";
  });


  /* ---------- 8. START ---------- */
  results.hidden = true;
  fillSuggestions();
  loadDraft();
  showStep(false);

})();
