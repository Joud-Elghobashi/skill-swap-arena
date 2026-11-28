/* =====================================================
   verify.js - the Skill Verification page (Member 3: Maria)
   Needs game.js and questions.js loaded first.

   verify.html            -> shows the five skills and their status
   verify.html?skill=xyz  -> the test for that skill

   1. Settings and page parts     2. Small helpers
   3. Skill picker                4. Before the test (and the retake wait)
   5. Picking the 10 questions    6. Showing a question
   7. Music: staff and sound      8. Reading and checking an answer
   9. Moving through the test     10. Marking
   11. The AI check (written answers)
   12. Results and review         13. Start
   ===================================================== */

(function () {

  /* ---------- 1. SETTINGS AND PAGE PARTS ---------- */
  var PICK = { knowledge: 4, practice: 4, teachingChoice: 1, written: 1 };
  var WAIT_MINUTES = 10;
  var WAIT_KEY = "skillswap-verify-last";   // when each skill was last attempted

  // The AI model: a small sentence model that runs in the browser
  var AI_LIBRARY = "https://cdn.jsdelivr.net/npm/@huggingface/transformers@4.3.2";
  var AI_MODEL = "onnx-community/all-MiniLM-L6-v2-ONNX";
  var AI_WAIT_SECONDS = 25;                 // how long we wait for it when marking

  var PART_NAMES = { knowledge: "Knowledge", practice: "Practice", teaching: "Teaching" };

  var skill = new URLSearchParams(window.location.search).get("skill");
  var bank = QUESTION_BANKS[skill] || null;

  var picker = $("skill-picker");
  var intro = $("test-intro");
  var area = $("test-area");
  var results = $("test-results");

  var questions = [];      // the 10 questions of this attempt
  var answers = [];        // what the user chose/typed for each one (null = not answered)
  var current = 0;         // which question is on screen
  var seconds = 0;
  var timer = null;
  var inProgress = false;
  var audio = null;        // the Web Audio "context", made on the first Play


  /* ---------- 2. SMALL HELPERS ---------- */
  function $(id) {
    return document.getElementById(id);
  }

  function show(section) {
    [picker, intro, area, results].forEach(function (s) { s.hidden = (s !== section); });
    window.scrollTo(0, 0);
  }

  // Fisher-Yates shuffle: every order is equally likely
  function shuffle(list) {
    var a = list.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = a[i];
      a[i] = a[j];
      a[j] = tmp;
    }
    return a;
  }

  function wordCount(text) {
    var words = text.trim().split(/\s+/);
    return words[0] === "" ? 0 : words.length;
  }

  function el(tag, className, text) {
    var e = document.createElement(tag);
    if (className) { e.className = className; }
    if (text !== undefined) { e.textContent = text; }
    return e;
  }

  function readWaits() {
    try {
      return JSON.parse(localStorage.getItem(WAIT_KEY)) || {};
    } catch (e) {
      return {};
    }
  }


  /* ---------- 3. SKILL PICKER ---------- */
  function showPicker() {
    var spans = document.querySelectorAll(".skill-status");
    spans.forEach(function (span) {
      var r = Game.getVerification(span.getAttribute("data-skill"));
      if (!r) {
        span.textContent = "Not taken yet";
        span.className = "skill-status";
      } else if (r.passed) {
        span.textContent = "✓ Verified · best " + r.best.overall + "%";
        span.className = "skill-status passed";
      } else {
        span.textContent = "Best " + r.best.overall + "% · not passed yet";
        span.className = "skill-status tried";
      }
    });
    show(picker);
  }


  /* ---------- 4. BEFORE THE TEST (and the retake wait) ---------- */
  function showIntro() {
    document.title = bank.name + " verification | skillswap";
    $("intro-title").textContent = bank.name;
    $("intro-about").textContent = bank.about;

    var r = Game.getVerification(skill);
    if (r) {
      $("intro-history").textContent = "Attempts: " + r.attempts + " · Best: " + r.best.overall + "%" +
        (r.passed ? " · Verified" : "");
    }
    show(intro);
    checkWait();
  }

  // Minutes left before this skill can be retaken (0 = can start now)
  function minutesToWait() {
    var last = readWaits()[skill];
    if (!last) { return 0; }
    var left = WAIT_MINUTES * 60000 - (Date.now() - last);
    return left > 0 ? Math.ceil(left / 60000) : 0;
  }

  function checkWait() {
    var left = minutesToWait();
    var btn = $("btn-start");
    if (left > 0) {
      btn.disabled = true;
      $("wait-message").textContent = "You can retake this test in " + left + " minute" + (left === 1 ? "" : "s") + ". Use the time to review your last answers.";
      setTimeout(checkWait, 20000);   // check again every 20 seconds
    } else {
      btn.disabled = false;
      $("wait-message").textContent = "";
    }
  }


  /* ---------- 5. PICKING THE 10 QUESTIONS ---------- */
  function pickQuestions() {
    var all = bank.questions;
    function only(test) { return shuffle(all.filter(test)); }

    var picked = []
      .concat(only(function (q) { return q.part === "knowledge"; }).slice(0, PICK.knowledge))
      .concat(only(function (q) { return q.part === "practice"; }).slice(0, PICK.practice))
      .concat(only(function (q) { return q.part === "teaching" && q.type !== "written"; }).slice(0, PICK.teachingChoice))
      .concat(only(function (q) { return q.type === "written"; }).slice(0, PICK.written));

    // Shuffle the options too, so remembering "it was the second one" does not help.
    // q.order lists the ORIGINAL option numbers in the order they are shown.
    return picked.map(function (q) {
      var copy = Object.assign({}, q);
      if (q.options) {
        copy.order = shuffle(q.options.map(function (o, i) { return i; }));
      }
      return copy;
    });
  }


  /* ---------- 6. SHOWING A QUESTION ---------- */
  function renderQuestion() {
    var q = questions[current];
    $("q-number").textContent = current + 1;
    $("test-progress").value = current + 1;
    $("q-part").textContent = PART_NAMES[q.part];
    $("q-part").className = "part-tag part-" + q.part;
    $("q-prompt").textContent = q.prompt;
    $("q-error").textContent = "";

    var media = $("q-media");
    var box = $("q-answer");
    media.innerHTML = "";
    box.innerHTML = "";

    // Code, a sentence to fix, a passage or a worked solution
    if (q.code) {
      var pre = el("pre", "snippet" + (skill === "python" ? "" : " plain"));
      pre.appendChild(el("code", "", q.code.join("\n")));
      media.appendChild(pre);
    }
    if (q.type === "staff") {
      media.appendChild(drawStaff(q.notes));
    }
    if (q.type === "listen") {
      var play = el("button", "btn btn-pop play-btn", "▶ Play the two notes");
      play.type = "button";
      play.addEventListener("click", function () { playNotes(q.notes, play); });
      media.appendChild(play);
    }

    var saved = answers[current];

    if (q.type === "choice" || q.type === "staff" || q.type === "listen") {
      var tiles = el("div", "options");
      q.order.forEach(function (original, shownIndex) {
        tiles.appendChild(makeTile("radio", "ans", original, q.options[original], saved === original, shownIndex));
      });
      box.appendChild(tiles);

    } else if (q.type === "compare") {
      var pair = el("div", "options compare");
      q.designs.forEach(function (html, i) {
        var tile = makeTile("radio", "ans", i, "Design " + (i === 0 ? "A" : "B"), saved === i, i);
        var frame = el("div", "design-frame");
        frame.innerHTML = html;        // our own design data from questions.js, never user input
        tile.querySelector("label").appendChild(frame);
        pair.appendChild(tile);
      });
      box.appendChild(pair);

    } else if (q.type === "text" || q.type === "number") {
      var label = el("label", "", q.type === "number" ? "Your answer (a number)" : "Your answer");
      label.setAttribute("for", "ans-input");
      var input = el("input");
      input.type = "text";
      input.id = "ans-input";
      input.autocomplete = "off";
      input.spellcheck = false;          // the spell checker would give away English corrections
      if (q.type === "number") { input.inputMode = "decimal"; }
      input.value = saved === null ? "" : saved;
      box.appendChild(label);
      box.appendChild(input);

    } else if (q.type === "written") {
      var wlabel = el("label", "", "Your explanation");
      wlabel.setAttribute("for", "ans-text");
      var area2 = el("textarea");
      area2.id = "ans-text";
      area2.rows = 6;
      area2.maxLength = 1200;
      area2.value = saved === null ? "" : saved;
      var counter = el("p", "note word-count");
      counter.id = "word-count";
      function updateCount() {
        var n = wordCount(area2.value);
        counter.textContent = n + " words (at least " + q.minWords + ")";
        counter.classList.toggle("enough", n >= q.minWords);
      }
      area2.addEventListener("input", updateCount);
      updateCount();
      box.appendChild(wlabel);
      box.appendChild(area2);
      box.appendChild(counter);
    }

    // Back is hidden on the first question; Next becomes Submit on the last
    $("btn-back").hidden = current === 0;
    $("btn-next").textContent = current === questions.length - 1 ? "Submit test" : "Next";

    var first = box.querySelector("input, textarea");
    if (first && first.type !== "radio") { first.focus(); }
  }

  // One answer tile: a hidden radio + its label (same idea as the quiz page)
  function makeTile(type, name, value, text, checked, n) {
    var p = el("p");
    var input = el("input");
    input.type = type;
    input.name = name;
    input.value = value;
    input.id = name + "-" + n;
    input.checked = checked;
    var label = el("label");
    label.setAttribute("for", input.id);
    label.appendChild(el("span", "tile-text", text));
    p.appendChild(input);
    p.appendChild(label);
    return p;
  }


  /* ---------- 7. MUSIC: STAFF AND SOUND ---------- */
  var LETTERS = "CDEFGAB";
  var SEMITONES = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

  // "E4" -> its step on the staff (each line or space is one step)
  function staffStep(note) {
    return parseInt(note.charAt(1), 10) * 7 + LETTERS.indexOf(note.charAt(0));
  }

  // Draws a treble staff with the notes (SVG = drawing with code)
  function drawStaff(notes) {
    var NS = "http://www.w3.org/2000/svg";
    var svg = document.createElementNS(NS, "svg");
    svg.setAttribute("viewBox", "0 0 220 120");
    svg.setAttribute("class", "staff");
    svg.setAttribute("role", "img");
    svg.setAttribute("aria-label", "A treble staff with notes on it");

    function add(tag, attrs) {
      var e = document.createElementNS(NS, tag);
      Object.keys(attrs).forEach(function (k) { e.setAttribute(k, attrs[k]); });
      svg.appendChild(e);
      return e;
    }

    // Five lines, from F5 at the top (y=30) to E4 at the bottom (y=78)
    for (var i = 0; i < 5; i++) {
      add("line", { x1: 10, y1: 30 + i * 12, x2: 210, y2: 30 + i * 12, stroke: "#141A33", "stroke-width": 1.5 });
    }
    var clef = add("text", { x: 14, y: 84, "font-size": 62, fill: "#141A33" });
    clef.textContent = "𝄞";

    var BOTTOM = staffStep("E4");   // the bottom line
    notes.forEach(function (note) {
      var step = staffStep(note);
      var y = 78 - (step - BOTTOM) * 6;   // each step is half a line gap (6px)

      // Short ledger lines for notes below or above the staff (e.g. middle C)
      for (var s = BOTTOM - 2; s >= step; s -= 2) {
        var ly = 78 - (s - BOTTOM) * 6;
        add("line", { x1: 108, y1: ly, x2: 132, y2: ly, stroke: "#141A33", "stroke-width": 1.5 });
      }
      for (var t = BOTTOM + 10; t <= step; t += 2) {
        var ty = 78 - (t - BOTTOM) * 6;
        add("line", { x1: 108, y1: ty, x2: 132, y2: ty, stroke: "#141A33", "stroke-width": 1.5 });
      }
      add("ellipse", { cx: 120, cy: y, rx: 7.5, ry: 5.5, fill: "#141A33", transform: "rotate(-20 120 " + y + ")" });
    });
    return svg;
  }

  // "C4" -> frequency in Hz. A4 = 440 Hz, and each semitone multiplies by 2^(1/12).
  function frequency(note) {
    var midi = (parseInt(note.charAt(1), 10) + 1) * 12 + SEMITONES[note.charAt(0)];
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  // Plays the notes one after the other with the Web Audio API
  function playNotes(notes, button) {
    if (!window.AudioContext && !window.webkitAudioContext) {
      $("q-error").textContent = "Sorry, this browser cannot play sound.";
      return;
    }
    // Browsers only allow sound after a click, so the context is made here
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    var start = audio.currentTime + 0.05;

    notes.forEach(function (note, i) {
      var osc = audio.createOscillator();
      var gain = audio.createGain();
      osc.type = "triangle";                         // a soft, clear tone
      osc.frequency.value = frequency(note);
      var t = start + i * 1.0;
      gain.gain.setValueAtTime(0.0001, t);           // fade in and out to avoid clicks
      gain.gain.exponentialRampToValueAtTime(0.3, t + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.9);
      osc.connect(gain);
      gain.connect(audio.destination);
      osc.start(t);
      osc.stop(t + 0.95);
    });

    button.disabled = true;
    setTimeout(function () { button.disabled = false; }, notes.length * 1000);
  }


  /* ---------- 8. READING AND CHECKING AN ANSWER ---------- */
  // Returns the answer on screen, or null if there is none
  function readAnswer() {
    var q = questions[current];
    if (q.type === "text" || q.type === "number") {
      var v = $("ans-input").value.trim();
      return v === "" ? null : v;
    }
    if (q.type === "written") {
      var w = $("ans-text").value.trim();
      return w === "" ? null : w;
    }
    var picked = document.querySelector("input[name='ans']:checked");
    return picked ? parseInt(picked.value, 10) : null;
  }

  // Returns an error message, or "" if the answer can be accepted
  function problemWith(q, value) {
    if (value === null) {
      if (q.type === "text" || q.type === "number") { return "Type an answer first."; }
      if (q.type === "written") { return "Write your explanation first."; }
      return "Choose an answer first.";
    }
    if (q.type === "number" && isNaN(toNumber(value))) {
      return "Please type a number, for example 12 or 3.5";
    }
    if (q.type === "written" && wordCount(value) < q.minWords) {
      return "Write at least " + q.minWords + " words. You have " + wordCount(value) + ".";
    }
    return "";
  }

  // Accepts "13.2", "13,2" and " 13.2 "
  function toNumber(text) {
    var t = String(text).trim().replace(",", ".");
    return /^-?\d+(\.\d+)?$/.test(t) ? Number(t) : NaN;
  }

  // Ignores capitals, extra spaces, curly quotes and the final full stop
  function normalise(text) {
    return String(text).toLowerCase()
      .replace(/[‘’]/g, "'").replace(/[“”]/g, "\"")
      .replace(/\s+/g, " ").trim()
      .replace(/[.!?]+$/, "");
  }


  /* ---------- 9. MOVING THROUGH THE TEST ---------- */
  function startTest() {
    if (minutesToWait() > 0) { return; }
    questions = pickQuestions();
    answers = questions.map(function () { return null; });
    current = 0;
    seconds = 0;
    inProgress = true;

    $("test-skill").textContent = bank.name;
    $("timer").textContent = "0:00";
    clearInterval(timer);
    timer = setInterval(function () {
      seconds++;
      var s = seconds % 60;
      $("timer").textContent = Math.floor(seconds / 60) + ":" + (s < 10 ? "0" : "") + s;
    }, 1000);

    // Start downloading the AI model now, so it is ready by the written question
    loadAI();

    show(area);
    renderQuestion();
  }

  $("btn-start").addEventListener("click", startTest);

  $("btn-back").addEventListener("click", function () {
    answers[current] = readAnswer();   // keep what they had, even if unfinished
    current--;
    renderQuestion();
  });

  $("question-form").addEventListener("submit", function (e) {
    e.preventDefault();
    var q = questions[current];
    var value = readAnswer();
    var problem = problemWith(q, value);
    if (problem) {
      $("q-error").textContent = problem;
      return;
    }
    answers[current] = value;

    if (current < questions.length - 1) {
      current++;
      renderQuestion();
    } else {
      finish();
    }
  });

  // Warn before leaving in the middle of a test
  window.addEventListener("beforeunload", function (e) {
    if (inProgress) {
      e.preventDefault();
      e.returnValue = "";
    }
  });


  /* ---------- 10. MARKING ----------
     Every question gets a mark from 0 to 100. Each part's score is
     the average of its questions. */
  function markObjective(q, value) {
    if (q.type === "text") {
      var mine = normalise(value);
      return q.accept.some(function (a) { return normalise(a) === mine; }) ? 100 : 0;
    }
    if (q.type === "number") {
      return Math.abs(toNumber(value) - q.answer) <= (q.tolerance || 0) ? 100 : 0;
    }
    return value === q.answer ? 100 : 0;   // choice, staff, listen, compare
  }

  function finish() {
    inProgress = false;
    clearInterval(timer);
    var btn = $("btn-next");
    btn.disabled = true;
    btn.textContent = "Marking...";

    var writtenIndex = -1;
    var marks = questions.map(function (q, i) {
      if (q.type === "written") { writtenIndex = i; return null; }
      return { score: markObjective(q, answers[i]) };
    });

    // The written answer may need the AI model, which might still be loading
    markWritten(questions[writtenIndex], answers[writtenIndex]).then(function (w) {
      marks[writtenIndex] = w;
      btn.disabled = false;
      showResults(marks);
    });
  }


  /* ---------- 11. THE AI CHECK (written answers) ----------
     A written answer gets:
       50%  key ideas: plain JavaScript checks which key ideas it mentions
       50%  AI meaning: a small language model turns the answer and our
            model answer into lists of numbers (embeddings) that capture
            their MEANING, and measures how close they are.
     If the model cannot load (offline, old device), only the key ideas
     are used, and the results page says so. The model runs inside the
     browser: the answer is never sent anywhere. */
  var ai = { promise: null, extractor: null, failed: false };

  function loadAI() {
    if (ai.promise) { return ai.promise; }
    // import() loads the library only when it is needed
    ai.promise = import(AI_LIBRARY)
      .then(function (lib) {
        return lib.pipeline("feature-extraction", AI_MODEL);
      })
      .then(function (extractor) {
        ai.extractor = extractor;
        return extractor;
      })
      .catch(function (err) {
        console.warn("AI model could not load, using key ideas only:", err);
        ai.failed = true;
        return null;
      });
    return ai.promise;
  }

  // Waits for the model, but never longer than AI_WAIT_SECONDS
  function aiReady() {
    var timeout = new Promise(function (resolve) {
      setTimeout(function () { resolve(null); }, AI_WAIT_SECONDS * 1000);
    });
    return Promise.race([loadAI(), timeout]);
  }

  // Cosine similarity between two texts (from -1 to 1; higher = closer meaning)
  function similarity(extractor, a, b) {
    return extractor([a, b], { pooling: "mean", normalize: true }).then(function (out) {
      var v = out.tolist();
      var dot = 0;
      for (var i = 0; i < v[0].length; i++) { dot += v[0][i] * v[1][i]; }
      return dot;   // the vectors are normalised, so the dot product IS the cosine
    });
  }

  function markWritten(q, text) {
    var lower = " " + text.toLowerCase() + " ";
    var found = q.keyIdeas.filter(function (idea) {
      return idea.some(function (word) { return lower.indexOf(word.toLowerCase()) !== -1; });
    }).length;
    var keyScore = Math.round(found / q.keyIdeas.length * 100);

    var result = { score: keyScore, found: found, total: q.keyIdeas.length, ai: null };

    return aiReady().then(function (extractor) {
      if (!extractor) {
        return result;                       // key ideas only
      }
      return similarity(extractor, text, q.modelAnswer).then(function (sim) {
        // Map similarity to 0-100: 0.35 or less = 0, 0.80 or more = 100
        var aiScore = Math.round(Math.min(1, Math.max(0, (sim - 0.35) / 0.45)) * 100);
        result.ai = aiScore;
        result.similarity = sim;
        result.score = Math.round(keyScore * 0.5 + aiScore * 0.5);
        return result;
      });
    }).catch(function (err) {
      console.warn("AI check failed, using key ideas only:", err);
      return result;
    });
  }


  /* ---------- 12. RESULTS AND REVIEW ---------- */
  function average(list) {
    var sum = 0;
    list.forEach(function (n) { sum += n; });
    return list.length ? sum / list.length : 0;
  }

  function showResults(marks) {
    var parts = { knowledge: [], practice: [], teaching: [] };
    questions.forEach(function (q, i) { parts[q.part].push(marks[i].score); });

    var knowledge = Math.round(average(parts.knowledge));
    var practice = Math.round(average(parts.practice));
    var teaching = Math.round(average(parts.teaching));

    // game.js applies the pass rule, saves the result and gives XP/badge on a first pass
    var score = Game.saveVerification(skill, { knowledge: knowledge, practice: practice, teaching: teaching });
    var record = Game.getVerification(skill);

    var waits = readWaits();
    waits[skill] = Date.now();
    try { localStorage.setItem(WAIT_KEY, JSON.stringify(waits)); } catch (e) { /* ignore */ }

    $("result-title").textContent = bank.name;
    $("result-overall").textContent = score.overall + "%";

    var verdict = $("result-verdict");
    if (score.passed) {
      verdict.textContent = "Passed: you are verified to teach " + bank.name + " to beginners.";
      verdict.className = "verdict pass";
    } else if (record.passed) {
      verdict.textContent = "Not passed this time, but your earlier pass still counts. You stay verified.";
      verdict.className = "verdict keep";
    } else {
      verdict.textContent = "Not passed yet. " + whyNot(score) + " Review the answers below and try again in " + WAIT_MINUTES + " minutes.";
      verdict.className = "verdict fail";
    }

    ["knowledge", "practice", "teaching"].forEach(function (p) {
      $("score-" + p).textContent = score[p] + "%";
      $("bar-" + p).value = score[p];
      $("bar-" + p).className = score[p] >= 50 ? "ok" : "low";
    });

    var w = marks.filter(function (m) { return m && m.total; })[0];
    $("result-ai-note").textContent = w.ai === null
      ? "The AI model could not load, so your written answer was marked on key ideas only."
      : "Your written answer was marked 50% on key ideas and 50% by an AI model running in your browser.";

    buildReview(marks);
    $("btn-retake").href = "verify.html?skill=" + skill;
    $("btn-retake").textContent = "Retake in " + WAIT_MINUTES + " minutes";
    show(results);
  }

  function whyNot(score) {
    var low = ["knowledge", "practice", "teaching"].filter(function (p) { return score[p] < 50; });
    if (low.length) {
      return "Each part needs at least 50%, and " + low.map(function (p) { return PART_NAMES[p].toLowerCase(); }).join(" and ") + " did not reach it.";
    }
    return "You need 80% overall.";
  }

  function answerText(q, value) {
    if (value === null || value === undefined) { return "(no answer)"; }
    if (q.type === "compare") { return "Design " + (value === 0 ? "A" : "B"); }
    if (q.options) { return q.options[value]; }
    return String(value);
  }

  function correctText(q) {
    if (q.type === "compare") { return "Design " + (q.answer === 0 ? "A" : "B"); }
    if (q.options) { return q.options[q.answer]; }
    if (q.type === "text") { return q.accept[0]; }
    if (q.type === "number") { return String(q.answer); }
    return "";
  }

  function buildReview(marks) {
    var list = $("review-list");
    list.innerHTML = "";

    questions.forEach(function (q, i) {
      var m = marks[i];
      var li = el("li", "review-item " + (m.score >= 50 ? "right" : "wrong"));

      var head = el("p", "review-head");
      head.appendChild(el("span", "part-tag part-" + q.part, PART_NAMES[q.part]));
      head.appendChild(el("strong", "review-mark", q.type === "written" ? m.score + "/100" : (m.score === 100 ? "✓ Correct" : "✗ Wrong")));
      li.appendChild(head);

      li.appendChild(el("p", "review-prompt", q.prompt));
      if (q.code) {
        var pre = el("pre", "snippet" + (skill === "python" ? "" : " plain"));
        pre.appendChild(el("code", "", q.code.join("\n")));
        li.appendChild(pre);
      }

      if (q.type === "written") {
        li.appendChild(el("p", "", "Your answer: " + answers[i]));
        li.appendChild(el("p", "note", "Key ideas found: " + m.found + " of " + m.total +
          (m.ai === null ? " · AI check not available" : " · AI meaning match: " + m.ai + "/100")));
        li.appendChild(el("p", "", "A model answer: " + q.modelAnswer));
      } else {
        li.appendChild(el("p", "", "Your answer: " + answerText(q, answers[i])));
        if (m.score !== 100) {
          li.appendChild(el("p", "correct", "Correct answer: " + correctText(q)));
        }
      }
      li.appendChild(el("p", "explain", q.explain));
      list.appendChild(li);
    });
  }


  /* ---------- 13. START ---------- */
  if (bank) {
    showIntro();
  } else {
    showPicker();
  }

})();
