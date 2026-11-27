/* =====================================================
   temp-xp.js - TEMPORARY XP 
   Used by join.html and challenges.html.
   Delete this file when Member 3's game.js is ready,
   and link game.js instead.
   ===================================================== */

// Read the saved XP (0 if nothing is saved yet)
function getXP() {
  var saved = localStorage.getItem("skillswap-xp");
  if (saved === null) { return 0; }
  return Number(saved);
}

// Add XP and save it
function addXP(amount) {
  var newXP = getXP() + amount;
  localStorage.setItem("skillswap-xp", newXP);
}