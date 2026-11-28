/* =====================================================
   quiz.js - the Skill Matching Quiz (Member 3: Maria)
   Needs game.js loaded first. Will also use Yara's data.js
   (the "skills" list) for the matches, once it exists.

   1. Page parts and settings     2. Saving the answers
   3. Showing one question        4. Checking each question
   5. Next, Back and finishing    6. Results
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

  // The category codes match the "value" of the radio buttons in quiz.html
  var CATEGORY_NAMES = {
    code: "Coding", design: "Design", study: "Study help",
    lang: "Languages", music: "Music", life: "Life skills"
  };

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


  /* ---------- 6. RESULTS ---------- */
  function showResults(a) {
    results.hidden = false;
    var message = document.getElementById("results-message");
    var cards = results.querySelector(".matches");

    // Yara's data.js defines "skills". Until it is on the site,
    // say so instead of showing made-up matches.
    if (typeof skills === "undefined" || !Array.isArray(skills) || skills.length === 0) {
      cards.hidden = true;
      results.querySelector(".note").hidden = true;   // "Open Why this match?" has nothing to point to yet
      message.hidden = false;
      message.textContent = "Your answers are saved. Matches will appear here as soon as the skills list " +
        "is connected. You want to learn " + describe(a.want, a.wantText) +
        " and can teach " + describe(a.teach, a.teachText) + ". ";

      // Something useful to do meanwhile: verify the skill they can teach
      var link = document.createElement("a");
      link.className = "text-link";
      link.href = "verify.html";
      link.textContent = "Verify a skill you can teach";
      message.appendChild(link);
      return;
    }

    // MATCHING: written in the next step, after checking the real fields in data.js
    cards.hidden = true;
    message.hidden = false;
    message.textContent = "The skills list is loaded. The matching step is being added next.";
  }

  function describe(category, text) {
    var name = CATEGORY_NAMES[category] || category;
    return text ? text + " (" + name + ")" : name;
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
  loadDraft();
  showStep(false);

})();
