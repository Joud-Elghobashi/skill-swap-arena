/* =====================================================
   challenges.js - Challenges page 
   1. XP   2. Leaderboard   3. Challenges   4. Reward wheel
   ===================================================== */


/* ---------- 1. XP ----------
getXP() and addXP() come from game.js (loaded before this file). */

/* ---------- 2. LEADERBOARD ---------- */

// The level name for an amount of XP (same rule as the shared header)
function levelName(xp) {
  var level = Math.floor(xp / 200) + 1;          // every 200 XP is one level
  if (level >= 6) { return "Master"; }
  if (level >= 4) { return "Pro"; }
  if (level >= 2) { return "Explorer"; }
  return "Rookie";
}

function updateBoard() {
  var tbody = document.querySelector("#board tbody");

  // Put your current XP and level into your row
  var myRow = document.querySelector("#board tr.me");
  myRow.cells[3].textContent = getXP();
  myRow.cells[2].textContent = levelName(getXP());

  // Put all the rows into an array so we can sort them
  var rows = [];
  for (var i = 0; i < tbody.rows.length; i++) {
    rows.push(tbody.rows[i]);
  }

  // Sort from the highest XP to the lowest
  rows.sort(function (a, b) {
    return Number(b.cells[3].textContent) - Number(a.cells[3].textContent);
  });

  // Put the rows back in the new order, with new rank numbers
  for (var j = 0; j < rows.length; j++) {
    rows[j].cells[0].textContent = j + 1;
    tbody.appendChild(rows[j]);                  // moves the row to the end, in order
  }
}

updateBoard();                                   // run once when the page opens


/* ---------- 3. CHALLENGES ----------
   Each card has 3 states: new -> active -> done.
   The state is saved, so a finished challenge stays finished. */

function setUpChallenge(card) {
  var button = card.querySelector(".btn");
  var reward = parseInt(card.querySelector(".xp-reward").textContent);   // "+80 XP" becomes 80
  var saveName = "skillswap-" + card.id;         // e.g. "skillswap-challenge-1"

  // Show a card in the right state
  function show(state) {
    if (state === "active") {
      card.className = "challenge active";
      button.className = "btn";
      button.textContent = "Mark as done";
    } else if (state === "done") {
      card.className = "challenge done";
      button.className = "btn";
      button.textContent = "Completed";
      button.disabled = true;
    }
  }

  // When the page opens, show the saved state (if there is one)
  show(localStorage.getItem(saveName));

  // When the button is clicked, move to the next state
  button.addEventListener("click", function () {
    var state = localStorage.getItem(saveName);

    if (state === null) {                        // new -> active
      localStorage.setItem(saveName, "active");
      show("active");
    } else if (state === "active") {             // active -> done, and give the XP
      localStorage.setItem(saveName, "done");
      show("done");
      addXP(reward, "Completed a challenge");
      Game.awardBadge("challenger");
      updateBoard();
    }
  });
}

// Set up all 4 cards
var cards = document.querySelectorAll(".challenge");
for (var k = 0; k < cards.length; k++) {
  setUpChallenge(cards[k]);
}


/* ---------- 4. REWARD WHEEL ----------
   One spin per day. The prizes are in the same order as the numbers in the HTML. */

var prizes = [10, 25, 50, 15, 100, 5, 30, 20];
var wheel = document.getElementById("wheel");
var spinButton = document.getElementById("spin-button");
var result = document.getElementById("wheel-result");
var today = new Date().toDateString();           // e.g. "Fri Nov 06 2026"

// If already spun today, turn the button off
if (localStorage.getItem("skillswap-spin-day") === today) {
  spinButton.disabled = true;
  result.textContent = "You already spun today. Come back tomorrow!";
}

spinButton.addEventListener("click", function () {
  spinButton.disabled = true;
  result.textContent = "Spinning...";

  // Pick a random slice: a whole number from 0 to 7
  var pick = Math.floor(Math.random() * prizes.length);

  // Each slice is 45 degrees. Turn so the picked slice stops under the pointer,
  // plus 5 full turns (5 x 360) so it really spins.
  var angle = 5 * 360 + (360 - (pick * 45 + 22.5));
  wheel.style.transform = "rotate(" + angle + "deg)";

  // Wait 4 seconds (the CSS transition time), then give the prize
  setTimeout(function () {
    var prize = prizes[pick];
    result.textContent = "You won " + prize + " XP!";
    addXP(prize, "Reward wheel prize");
    updateBoard();
    localStorage.setItem("skillswap-spin-day", today);
  }, 4000);
});