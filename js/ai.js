/* =====================================================
   ai.js - the small AI model shared by two pages (Member 3: Maria)
     verify.js uses it to mark written explanations.
     quiz.js uses it to match what a user typed to the skills on offer.

   What it does: a sentence model (MiniLM) turns a piece of text into a
   list of 384 numbers (an "embedding") that captures its MEANING.
   Texts with similar meanings get similar lists, so we can measure how
   close two texts are with cosine similarity (from -1 to 1).

   It runs INSIDE the browser with Transformers.js. No API key, no
   server, and the text never leaves the visitor's device. The model
   (about 23 MB) downloads once and the browser caches it.

   If it cannot load (offline, old device), every function returns null
   and the pages fall back to plain JavaScript rules.
   ===================================================== */

var SkillAI = (function () {

  var LIBRARY = "https://cdn.jsdelivr.net/npm/@huggingface/transformers@4.3.2";
  var MODEL = "onnx-community/all-MiniLM-L6-v2-ONNX";

  var loading = null;      // the Promise for the model, so it only loads once
  var failed = false;

  // Starts loading the model (safe to call many times)
  function load() {
    if (loading) { return loading; }
    // import() loads the library only when it is needed
    loading = import(LIBRARY)
      .then(function (lib) {
        return lib.pipeline("feature-extraction", MODEL);
      })
      .catch(function (err) {
        console.warn("AI model could not load; using plain rules instead.", err);
        failed = true;
        return null;
      });
    return loading;
  }

  // The model, or null if it is not ready within the time limit
  function ready(seconds) {
    var timeout = new Promise(function (resolve) {
      setTimeout(function () { resolve(null); }, seconds * 1000);
    });
    return Promise.race([load(), timeout]);
  }

  // How close "text" is in meaning to each item of "others".
  // Returns a Promise of a list of numbers, or null if the AI is not available.
  function similarities(text, others, seconds) {
    return ready(seconds || 20).then(function (model) {
      if (!model) { return null; }
      return model([text].concat(others), { pooling: "mean", normalize: true }).then(function (out) {
        var v = out.tolist();
        return others.map(function (o, i) {
          var dot = 0;
          for (var k = 0; k < v[0].length; k++) { dot += v[0][k] * v[i + 1][k]; }
          return dot;   // the lists are normalised, so the dot product IS the cosine
        });
      });
    }).catch(function (err) {
      console.warn("AI comparison failed; using plain rules instead.", err);
      return null;
    });
  }

  return {
    load: load,
    similarities: similarities,
    hasFailed: function () { return failed; }
  };

})();
