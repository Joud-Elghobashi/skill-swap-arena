// Member 2: Explore page. The shared skills array is in data.js.
var likedSkills = [];
var flippedSkills = [];
var rewardedSkills = [];

function startExplore() {
    // Browser storage is used to remember likes and prevent repeated XP rewards.
    for (var i = 0; i < skills.length; i++) {
        var id = skills[i].id;
        likedSkills[id] = localStorage.getItem("skillswap-like-" + id) == "yes";
        rewardedSkills[id] = localStorage.getItem("skillswap-like-reward-" + id) == "yes";
    }
    document.getElementById("skillSearch").addEventListener("input", displaySkills, false);
    document.getElementById("skillCategory").addEventListener("change", displaySkills, false);
    document.getElementById("skillSort").addEventListener("change", displaySkills, false);
    displaySkills();
    updateExploreXP();
}

function countLikes(item) {
    if (likedSkills[item.id]) return item.likes + 1;
    return item.likes;
}

function displaySkills() {
    var search = document.getElementById("skillSearch").value.toLowerCase();
    var category = document.getElementById("skillCategory").value;
    var sort = document.getElementById("skillSort").value;
    var results = [];
    for (var i = 0; i < skills.length; i++) {
        var item = skills[i];
        var matches = item.skill.toLowerCase().indexOf(search) != -1 || item.name.toLowerCase().indexOf(search) != -1;
        if (matches && (category == "All" || item.category == category)) {
            results[results.length] = item;
        }
    }
    // Sort the filtered array using nested loops without changing shared data.
    for (var i = 0; i < results.length; i++) {
        for (var j = i + 1; j < results.length; j++) {
            if ((sort == "az" && results[i].skill > results[j].skill) ||
                (sort == "za" && results[i].skill < results[j].skill) ||
                (sort == "likes" && countLikes(results[i]) < countLikes(results[j]))) {
                var temp = results[i]; results[i] = results[j]; results[j] = temp;
            }
        }
    }
    var html = "";
    for (var i = 0; i < results.length; i++) {
        var item = results[i];
        var id = item.id;
        html += '<article class="explore-card"><div class="explore-face';
        if (flippedSkills[id]) html += ' explore-back';
        html += '"><span class="explore-tag">' + item.category + '</span><h2>' + item.skill + '</h2><p>Member: ' + item.name + '</p>';
        if (flippedSkills[id]) {
            html += '<p>' + item.description + '</p><p>Wants to learn: ' + item.wants + '</p>';
        } else {
            html += '<p>Share your knowledge and learn something new.</p>';
        }
        html += '<button class="btn btn-outline" type="button" onclick="flipSkill(' + id + ')">';
        if (flippedSkills[id]) html += 'Show front'; else html += 'View details';
        html += '</button></div><div class="explore-actions"><button class="btn btn-outline" type="button" aria-pressed="' + Boolean(likedSkills[id]) + '" onclick="likeSkill(' + id + ')">';
        if (likedSkills[id]) html += '♥ Unlike '; else html += '♡ Like ';
        html += countLikes(item) + '</button><a class="btn" href="join.html#request">Request a Swap</a></div></article>';
    }
    if (results.length == 0) html = '<p>No matching skills found.</p>';
    document.getElementById("skillCards").innerHTML = html;
    document.getElementById("skillCount").textContent = results.length + " skills found";
}

function flipSkill(id) {
    flippedSkills[id] = !flippedSkills[id];
    displaySkills();
}

function likeSkill(id) {
    likedSkills[id] = !likedSkills[id];
    var status = document.getElementById("exploreStatus");
    if (likedSkills[id]) {
        localStorage.setItem("skillswap-like-" + id, "yes");
        status.textContent = "Skill liked!";
        // Proposed reward: 5 XP once per skill, subject to team approval.
        if (!rewardedSkills[id] && typeof addXP == "function") {
            addXP(5);
            rewardedSkills[id] = true;
            localStorage.setItem("skillswap-like-reward-" + id, "yes");
            status.textContent = "Skill liked! +5 XP";
        }
    } else {
        localStorage.removeItem("skillswap-like-" + id);
        status.textContent = "Like removed.";
    }
    displaySkills();
    updateExploreXP();
}
window.addEventListener("load", startExplore, false);

// Read the shared XP system without creating a separate points system.
function updateExploreXP() {
    var xp = 0;
    if (typeof getXP == "function") xp = Number(getXP());
    else xp = Number(localStorage.getItem("skillswap-xp")) || 0;
    var rank = "Rookie";
    if (xp >= 200) rank = "Explorer";
    if (xp >= 400) rank = "Pro";
    if (xp >= 600) rank = "Master";
    document.getElementById("rank").textContent = rank;
    document.getElementById("xp-total").textContent = xp;
    document.getElementById("xp-bar").style.width = (xp % 200 / 200 * 100) + "%";
}
