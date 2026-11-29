/* =====================================================
   join.js - Join page 
   1. Helpers   2. Checks for each field
   3. Check when leaving a box   4. Check when submitting
   ===================================================== */


/* ---------- 1. HELPERS ---------- */

// Show a red message under a field
function showError(input, message) {
  var field = input.parentNode;                  // the <div class="field"> around the input
  field.querySelector(".error").textContent = message;
  field.className = "field invalid";
}

// Clear the message and show the field is OK
function showOk(input) {
  var field = input.parentNode;
  field.querySelector(".error").textContent = "";
  field.className = "field valid";
}


/* ---------- 2. CHECKS FOR EACH FIELD ----------
   Each check returns true (OK) or false (something is wrong) */

function checkName() {
  var input = document.getElementById("full-name");
  var value = input.value.trim();                // trim() removes spaces at the start and end

  if (value === "") {
    showError(input, "Please enter your full name.");
    return false;
  }
  if (value.indexOf(" ") === -1) {               // no space means only one name
    showError(input, "Please enter your first and last name.");
    return false;
  }
  showOk(input);
  return true;
}

function checkEmail() {
  var input = document.getElementById("email");
  var value = input.value.trim();
  var at = value.indexOf("@");                   // where the @ is
  var dot = value.lastIndexOf(".");              // where the last dot is

  if (value === "") {
    showError(input, "Please enter your email.");
    return false;
  }
  // There must be text before @, a dot after it, and text after the dot
  if (at < 1 || dot < at + 2 || dot === value.length - 1) {
    showError(input, "Please enter a valid email, like name@example.com.");
    return false;
  }
  showOk(input);
  return true;
}

function checkPhone() {
  var input = document.getElementById("phone");
  var digits = input.value.split(" ").join("");  // remove all spaces

  if (digits === "") {                           // optional, so empty is fine
    input.parentNode.className = "field";
    input.parentNode.querySelector(".error").textContent = "";
    return true;
  }
  if (digits.length !== 10 || digits.substring(0, 2) !== "05" || isNaN(digits)) {
    showError(input, "Use the format 05X XXX XXXX.");
    return false;
  }
  showOk(input);
  return true;
}

function checkDescribe() {
  var input = document.getElementById("describe");

  if (input.value === "") {
    showError(input, "Please choose one option.");
    return false;
  }
  showOk(input);
  return true;
}

function checkPassword() {
  var input = document.getElementById("password");
  var value = input.value;
  var hasNumber = false;
  var hasCapital = false;

  // Look at every character, one by one
  for (var i = 0; i < value.length; i++) {
    var c = value.charAt(i);
    if (c >= "0" && c <= "9") { hasNumber = true; }
    if (c >= "A" && c <= "Z") { hasCapital = true; }
  }

  if (value.length < 8) {
    showError(input, "Your password needs at least 8 characters.");
    return false;
  }
  if (!hasNumber || !hasCapital) {
    showError(input, "Add at least one number and one capital letter.");
    return false;
  }
  showOk(input);
  return true;
}

function checkConfirm() {
  var input = document.getElementById("confirm-password");
  var password = document.getElementById("password").value;

  if (input.value === "") {
    showError(input, "Please type your password again.");
    return false;
  }
  if (input.value !== password) {
    showError(input, "The passwords don't match.");
    return false;
  }
  showOk(input);
  return true;
}

function checkTeach() {
  var input = document.getElementById("teach");

  if (input.value.trim() === "") {
    showError(input, "Tell us one skill you can teach.");
    return false;
  }
  showOk(input);
  return true;
}

function checkLearn() {
  var input = document.getElementById("learn");
  var teach = document.getElementById("teach").value.trim().toLowerCase();
  var value = input.value.trim();

  if (value === "") {
    showError(input, "Tell us one skill you want to learn.");
    return false;
  }
  if (value.toLowerCase() === teach) {
    showError(input, "Pick a different skill from the one you teach.");
    return false;
  }
  showOk(input);
  return true;
}

function checkTerms() {
  var input = document.getElementById("terms");

  if (!input.checked) {
    showError(input, "Please tick the box to continue.");
    return false;
  }
  showOk(input);
  return true;
}


/* ---------- 3. CHECK EACH BOX WHEN THE USER LEAVES IT ----------
   "blur" happens when you click out of a box.
   "change" is used for the menu and the checkbox. */
document.getElementById("full-name").addEventListener("blur", checkName);
document.getElementById("email").addEventListener("blur", checkEmail);
document.getElementById("phone").addEventListener("blur", checkPhone);
document.getElementById("describe").addEventListener("change", checkDescribe);
document.getElementById("password").addEventListener("blur", checkPassword);
document.getElementById("confirm-password").addEventListener("blur", checkConfirm);
document.getElementById("teach").addEventListener("blur", checkTeach);
document.getElementById("learn").addEventListener("blur", checkLearn);
document.getElementById("terms").addEventListener("change", checkTerms);


/* ---------- 4. CHECK EVERYTHING WHEN THE FORM IS SUBMITTED ---------- */
var joinForm = document.getElementById("join-form");

joinForm.addEventListener("submit", function (event) {
  event.preventDefault();                        // stop the page from reloading

  // Run every check, so all the errors show at once
  var allOk = true;
  if (!checkName())     { allOk = false; }
  if (!checkEmail())    { allOk = false; }
  if (!checkPhone())    { allOk = false; }
  if (!checkDescribe()) { allOk = false; }
  if (!checkPassword()) { allOk = false; }
  if (!checkConfirm())  { allOk = false; }
  if (!checkTeach())    { allOk = false; }
  if (!checkLearn())    { allOk = false; }
  if (!checkTerms())    { allOk = false; }

  if (allOk) {
    var fullName = document.getElementById("full-name").value.trim();
    var firstName = fullName.split(" ")[0];      // the first word of the name
    addXP(40, "Created your profile");
    Game.saveProfile({
      name: fullName,
      major: document.getElementById("describe").options[document.getElementById("describe").selectedIndex].text,
      teach: [document.getElementById("teach").value],
      learn: [document.getElementById("learn").value],
      joined: true
    });
    Game.awardBadge("first");

    joinForm.innerHTML =
      "<h2>Welcome, " + firstName + "! +40 XP</h2>" +
      "<p>Your profile is ready. Take the quiz to find your first swap partner.</p>" +
      "<a class='btn' href='quiz.html'>Take the quiz</a>";
  }
});

/* =====================================================
   REQUEST A SWAP FORM
   5. Member list, slider and counter   6. Checks
   7. Check when leaving a box   8. Check when submitting
   ===================================================== */


/* ---------- 5. MEMBER LIST, SLIDER TEXT AND CHARACTER COUNTER ---------- */

// Fill the "Swap with" menu from the skills list in data.js
var swapSelect = document.getElementById("swap-with");
for (var s = 0; s < skills.length; s++) {
  var option = document.createElement("option");
  option.value = skills[s].id;
  option.textContent = skills[s].name + ": " + skills[s].skill;   // e.g. "Sara: Web Development"
  swapSelect.appendChild(option);
}

// Move the "60 minutes" text when the slider moves
var slider = document.getElementById("length");
slider.addEventListener("input", function () {
  document.getElementById("length-value").textContent = slider.value + " minutes";
});

// Count the characters in the message as you type
var messageBox = document.getElementById("message");
messageBox.addEventListener("input", function () {
  document.getElementById("message-count").textContent = messageBox.value.length + " / 200 characters";
});

// Today's date as text, like "2026-11-06" (the same format the date box uses)
function todayText() {
  var today = new Date();
  var month = today.getMonth() + 1;              // months start at 0, so add 1
  var day = today.getDate();
  if (month < 10) { month = "0" + month; }       // 7 becomes "07"
  if (day < 10) { day = "0" + day; }
  return today.getFullYear() + "-" + month + "-" + day;
}

// Stop the calendar from showing past days
document.getElementById("swap-date").min = todayText();


/* ---------- 6. CHECKS FOR EACH FIELD ---------- */

function checkSwapWith() {
  var input = document.getElementById("swap-with");

  if (input.value === "") {
    showError(input, "Please choose a member to swap with.");
    return false;
  }
  showOk(input);
  return true;
}

function checkOffer() {
  var input = document.getElementById("offer");

  if (input.value.trim() === "") {
    showError(input, "Tell them what you will teach in return.");
    return false;
  }
  showOk(input);
  return true;
}

function checkDate() {
  var input = document.getElementById("swap-date");

  if (input.value === "") {
    showError(input, "Please pick a date.");
    return false;
  }
  if (input.value < todayText()) {               // dates in this format can be compared as text
    showError(input, "Please pick today or a future date.");
    return false;
  }
  showOk(input);
  return true;
}

function checkTime() {
  var input = document.getElementById("swap-time");

  if (input.value === "") {
    showError(input, "Please pick a time.");
    return false;
  }
  if (input.value < "08:00" || input.value > "22:00") {
    showError(input, "Please choose a time between 8:00 and 22:00.");
    return false;
  }
  showOk(input);
  return true;
}

function checkMessage() {
  var input = document.getElementById("message");

  if (input.value.trim().length < 10) {
    showError(input, "Write at least 10 characters so they know what you need.");
    return false;
  }
  showOk(input);
  return true;
}


/* ---------- 7. CHECK EACH BOX WHEN THE USER LEAVES IT ---------- */
document.getElementById("swap-with").addEventListener("change", checkSwapWith);
document.getElementById("offer").addEventListener("blur", checkOffer);
document.getElementById("swap-date").addEventListener("change", checkDate);
document.getElementById("swap-time").addEventListener("change", checkTime);
document.getElementById("message").addEventListener("blur", checkMessage);


/* ---------- 8. CHECK EVERYTHING WHEN THE FORM IS SUBMITTED ---------- */
var requestForm = document.getElementById("request-form");

requestForm.addEventListener("submit", function (event) {
  event.preventDefault();

  var allOk = true;
  if (!checkSwapWith()) { allOk = false; }
  if (!checkOffer())    { allOk = false; }
  if (!checkDate())     { allOk = false; }
  if (!checkTime())     { allOk = false; }
  if (!checkMessage())  { allOk = false; }

  if (allOk) {
    // Collect the answers to show a summary
    var select = document.getElementById("swap-with");
    var member = select.options[select.selectedIndex].text;   // the visible text, e.g. "Sara: Web Development"
    var memberName = member.split(":")[0];     // just "Sara"             

    addXP(30, "Sent a swap request to " + memberName);
    Game.increment("requests");
    Game.awardBadge("swap");

    var place = "in person";
    if (document.getElementById("online").checked) { place = "online"; }

    var date = document.getElementById("swap-date").value;
    var time = document.getElementById("swap-time").value;
    var minutes = slider.value;

    requestForm.innerHTML =
      "<h2>Request sent to " + memberName + "! +30 XP</h2>" +
      "<p>" + member + ", " + place + ", on " + date + " at " + time +
      " for " + minutes + " minutes. You will see their reply on your profile.</p>" +
      "<a class='btn btn-pop' href='explore.html'>Find more skills</a>";
  }
});

/* ---------- 9. TABS: show one form at a time ---------- */
var tabJoin = document.getElementById("tab-join");
var tabRequest = document.getElementById("tab-request");
var joinArea = document.querySelector(".join-area");

function showTab(name) {
  if (name === "request") {
    joinArea.hidden = true;                      // hide the Join form and XP box
    requestForm.hidden = false;                  // show the Request form
    tabRequest.className = "tab active";
    tabJoin.className = "tab";
  } else {
    joinArea.hidden = false;
    requestForm.hidden = true;
    tabJoin.className = "tab active";
    tabRequest.className = "tab";
  }
}

tabJoin.addEventListener("click", function () { showTab("join"); });
tabRequest.addEventListener("click", function () { showTab("request"); });

// If the link was join.html#request, open the Request tab straight away
if (location.hash === "#request") {
  showTab("request");
}