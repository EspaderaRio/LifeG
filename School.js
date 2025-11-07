// ===================== SYNC EDUCATION STAGES ===================== //
function replaceModalContent(modal, html) {
  // 🧩 Ensure modal is in DOM
  if (!document.body.contains(modal)) {
    document.body.appendChild(modal);
  }

  // 🧹 Clear previous content
  modal.innerHTML = html;

  // ✨ Smooth fade-in
  modal.style.opacity = 0;
  modal.style.transition = "opacity 0.25s ease";
  requestAnimationFrame(() => { modal.style.opacity = 1; });

  // ❌ Close button listener
  const closeBtn = modal.querySelector(".close");
  if (closeBtn) {
    closeBtn.onclick = (e) => {
      e.stopPropagation();
      modal.style.opacity = 0;
      setTimeout(() => modal.remove(), 250);
    };
  }
}

player.educationStage = player.schoolStage; // always sync stages

// ===================== STUDY YEARLY ===================== //
function studyYearly() {
  if (player.age < 7 || player.age > 22) return;

  // auto stage detection
  if (player.age < 13) player.schoolStage = "elementary";
  else if (player.age < 16) player.schoolStage = "middle";
  else if (player.age < 19) player.schoolStage = "high";
  else player.schoolStage = "college";

  player.educationStage = player.schoolStage;

  // yearly skill growth
  const focus = Math.random();
  if (focus < 0.4) player.skills.academic += 2;
  else if (focus < 0.7) player.skills.social += 2;
  else player.skills.creativity += 2;

  if (Math.random() < 0.3) player.skills.athletic += 2;

  // 🎯 Sport practice benefit
  if (player.chosenSport) {
    player.sportSkill = Math.min((player.sportSkill || 0) + 2, 100);
  }
  if (!player.chosenSport) player.chosenSport = null;
  if (player.sportSkill === undefined) player.sportSkill = 0;
  updateSportHUD();

  // 🎨 Club skill benefit
  if (player.joinedClubs && player.joinedClubs.length > 0) {
    player.joinedClubs.forEach(club => {
      player.clubSkills[club] = Math.min((player.clubSkills[club] || 0) + 1, 100);
    });
  }

  // milestone completions
  if ([12, 16, 19, 22].includes(player.age)) {
    player.educationLevel++;
    showToast(`🎓 You completed ${player.schoolStage} school!`);
  }

  // 👁️ Update HUD
  updateStats();
}

// ===================== SCHOOL MODAL ===================== //
const openSchoolBtn = document.getElementById("study-tab-btn");
openSchoolBtn.addEventListener("click", openSchoolModal);

function openSchoolModal() {
  if (player.age < 7 || player.age > 22) return showToast("You are not in school.");

  // Determine stage
  let stage;
  if (player.age < 13) stage = "elementary";
  else if (player.age < 16) stage = "middle";
  else if (player.age < 19) stage = "high";
  else stage = "college";
  player.educationStage = stage;

  // Initialize player school data
  if (!player.chosenSport) player.chosenSport = null;
  if (player.sportSkill === undefined) player.sportSkill = 0;
  if (!player.joinedClubs) player.joinedClubs = [];
  if (!player.clubSkills) player.clubSkills = {};

  updateSportHUD();

  // Create modal
  const modal = document.createElement("div");
  modal.className = "modal-overlay";
  document.body.appendChild(modal);

  // ===================== SPORT SELECTION ===================== //
  function chooseSport() {
    if (player.chosenSport) return showToast(`You already chose ${player.chosenSport}!`);
    replaceModalContent(modal, `
      <div class="modal-content">
        <span class="close">&times;</span>
        <h2>🏅 Choose Your Sport</h2>
        <div class="button-group">
          <button id="sport-basketball">🏀 Basketball</button>
          <button id="sport-soccer">⚽ Soccer</button>
          <button id="sport-swimming">🏊 Swimming</button>
          <button id="sport-track">🏃 Track & Field</button>
        </div>
      </div>
    `);
    modal.querySelector(".close").onclick = () => refreshSchoolActivities();
    modal.querySelectorAll("button[id^='sport']").forEach(btn => {
      btn.onclick = () => {
        const sport = btn.textContent.split(" ")[1];
        player.chosenSport = sport;
        player.sportSkill = 0;
        showToast(`You joined ${sport}!`);
        updateSportHUD();
        refreshSchoolActivities();
      };
    });
  }

  // ===================== CLUB SELECTION ===================== //
  function chooseClub() {
    const maxClubs = 2;
    if (player.joinedClubs.length >= maxClubs)
      return showToast("You can’t join more clubs!");

    replaceModalContent(modal, `
      <div class="modal-content">
        <span class="close">&times;</span>
        <h2>🎭 Join a Club</h2>
        <div class="button-group">
          <button id="club-music">🎵 Music Club</button>
          <button id="club-art">🎨 Art Club</button>
          <button id="club-science">🔬 Science Club</button>
          <button id="club-drama">🎭 Drama Club</button>
        </div>
      </div>
    `);
    modal.querySelector(".close").onclick = () => refreshSchoolActivities();
    modal.querySelectorAll("button[id^='club']").forEach(btn => {
      btn.onclick = () => {
        const club = btn.textContent.split(" ")[1];
        if (player.joinedClubs.includes(club))
          return showToast(`You’re already in ${club} Club!`);
        player.joinedClubs.push(club);
        player.clubSkills[club] = 0;
        showToast(`You joined the ${club} Club!`);
        refreshSchoolActivities();
      };
    });
  }

  // ===================== CLASSMATE INTERACTION ===================== //
  function chooseClassmate(stage) {
    const classmates = generateClassmates(stage);
    replaceModalContent(modal, `
      <div class="modal-content">
        <span class="close">&times;</span>
        <h2>💬 Interact with a Classmate</h2>
        <p>Who would you like to talk to?</p>
        <div class="button-group" id="classmate-list"></div>
      </div>
    `);
    modal.querySelector(".close").onclick = () => refreshSchoolActivities();
    const list = modal.querySelector("#classmate-list");
    classmates.forEach(c => {
      const btn = document.createElement("button");
      btn.textContent = `${c.name} (${c.personality})`;
      btn.onclick = () => interactWithClassmate(c);
      list.appendChild(btn);
    });
  }

  // ===================== ROMANTIC INTEREST ===================== //
  function chooseRomanticInterest(stage) {
    const candidates = generateClassmates("college");
    replaceModalContent(modal, `
      <div class="modal-content">
        <span class="close">&times;</span>
        <h2>❤️ Choose Who to Date</h2>
        <p>Select someone you have a good bond with:</p>
        <div class="button-group" id="romantic-list"></div>
      </div>
    `);
    modal.querySelector(".close").onclick = () => refreshSchoolActivities();
    const list = modal.querySelector("#romantic-list");
    candidates.forEach(c => {
      const btn = document.createElement("button");
      btn.textContent = `${c.name} (${c.personality})`;
      btn.onclick = () => {
        startRomanticRelationship(c.name, "college sweetheart");
        showToast(`You're now dating ${c.name}! ❤️`);
        refreshSchoolActivities();
      };
      list.appendChild(btn);
    });
  }

  // ===================== REFRESH MAIN SCHOOL SCREEN ===================== //
  function refreshSchoolActivities() {
    replaceModalContent(modal, `
      <div class="modal-content">
        <span class="close">&times;</span>
        <h2>${stage === "college" ? "College Life" : "School Life"}</h2>
        <p>Choose an activity:</p>
        <div id="school-activities" class="button-group"></div>
      </div>
    `);
    modal.querySelector(".close").onclick = () => modal.remove();
    const container = modal.querySelector("#school-activities");

    const trainingActivities = [];
    if (player.chosenSport) {
      trainingActivities.push({
        label: `🏋️ Train ${player.chosenSport} (${player.sportSkill} skill)`,
        action: () => {
          player.sportSkill = Math.min(player.sportSkill + 5, 100);
          gainSkill("athletic", 3, `You trained ${player.chosenSport}. Sport skill +5!`);
          updateSportHUD();
          refreshSchoolActivities();
        },
      });
    }
    player.joinedClubs.forEach(club => {
      trainingActivities.push({
        label: `📚 Train ${club} Club (${player.clubSkills[club]} skill)`,
        action: () => {
          player.clubSkills[club] = Math.min(player.clubSkills[club] + 3, 100);
          gainSkill("creativity", 2, `You practiced in ${club} Club. Club skill +3!`);
          refreshSchoolActivities();
        },
      });
    });

    const standardActivities = [
      {
        label: "📚 Study",
        action: () =>
          gainSkill(
            "academic",
            stage === "college" ? 5 : stage === "high" ? 4 : stage === "middle" ? 2 : 1,
            "You studied and improved your skills!"
          ),
      },
      { label: "⚽ Play Sports", action: chooseSport },
      { label: "🎭 Join Club", action: chooseClub },
      { label: "💬 Interact with Classmate", action: () => chooseClassmate(stage) },
      ...trainingActivities,
    ];

    if (stage === "college") {
      standardActivities.push({
        label: "❤️ Date Someone",
        action: () => chooseRomanticInterest(stage),
      });
    }

    standardActivities.forEach(act => {
      const btn = document.createElement("button");
      btn.textContent = act.label;
      btn.onclick = act.action;
      container.appendChild(btn);
    });
  }

  refreshSchoolActivities();
}

// ===================== CLASSMATE GENERATOR ===================== //
function generateClassmates(stage) {
  const maleNames = ["Alex","Chris","Jordan","Logan","Milo","Kai","Drew","Hunter","Eli"];
  const femaleNames = ["Jamie","Morgan","Avery","Harper","Luna","Isla","Nora","Ruby","Sienna"];
  const unisexNames = ["Quinn","Rowan","Phoenix","River","Sage","Sky","Remy","Toby"];
  const lastNames = ["Smith","Johnson","Brown","Williams","Jones","Miller","Davis"];
  const personalities = ["Friendly","Shy","Outgoing","Funny","Serious","Creative","Kind","Curious"];
  const genders = ["male","female","non-binary"];

  return Array.from({ length: 5 }, () => {
    const gender = genders[Math.floor(Math.random()*genders.length)];
    let firstName = gender === "male" ? maleNames[Math.floor(Math.random()*maleNames.length)] :
                    gender === "female" ? femaleNames[Math.floor(Math.random()*femaleNames.length)] :
                    unisexNames[Math.floor(Math.random()*unisexNames.length)];
    return {
      name: `${firstName} ${lastNames[Math.floor(Math.random()*lastNames.length)]}`,
      gender,
      personality: personalities[Math.floor(Math.random()*personalities.length)],
      relationshipScore: Math.floor(Math.random()*40)+30,
      family: {
        parents: ["Parent1","Parent2"],
        siblings: [],
        wealth: ["poor","middle","wealthy"][Math.floor(Math.random()*3)]
      },
      skills: {
        academic: Math.floor(Math.random()*50)+50,
        athletic: Math.floor(Math.random()*50)+30,
        social: Math.floor(Math.random()*50)+40,
        creativity: Math.floor(Math.random()*50)+40
      },
      interests: ["Music","Sports","Art"].sort(() => 0.5-Math.random()).slice(0,2),
      clubMemberships: [],
      classInfo: { grade: stage, classes: ["Math","English","History","PE","Science"] },
      romanticInterest: null,
      friendshipNetwork: []
    };
  });
}

// ===================== VIEW CLASSMATE STATS ===================== //
function viewClassmateStats(classmate) {
  const modal = document.createElement("div");
  modal.className = "modal-overlay";
  replaceModalContent(modal, `
    <div class="modal-content">
      <span class="close">&times;</span>
      <h3>📋 ${classmate.name}'s Profile</h3>
      <p><strong>Gender:</strong> ${classmate.gender}</p>
      <p><strong>Personality:</strong> ${classmate.personality}</p>
      <p><strong>Relationship Score:</strong> ${classmate.relationshipScore}</p>
      <p><strong>Family:</strong> Parents: ${classmate.family.parents.join(", ")}, Siblings: ${classmate.family.siblings.join(", ") || "None"}, Wealth: ${classmate.family.wealth}</p>
      <p><strong>Skills:</strong> Academic: ${classmate.skills.academic}, Athletic: ${classmate.skills.athletic}, Social: ${classmate.skills.social}, Creativity: ${classmate.skills.creativity}</p>
      <p><strong>Interests:</strong> ${classmate.interests.join(", ")}</p>
      <p><strong>Clubs:</strong> ${classmate.clubMemberships.join(", ") || "None"}</p>
      <p><strong>Classes:</strong> ${classmate.classInfo.classes.join(", ")}</p>
      <div class="button-group">
        <button id="close-stats">Close</button>
      </div>
    </div>
  `);
  document.body.appendChild(modal);
  modal.querySelector("#close-stats").onclick = () => modal.remove();
}

// ===================== INTERACT WITH CLASSMATE (Updated) ===================== //
function interactWithClassmate(classmate) {
  const modal = document.createElement("div");
  modal.className = "modal-overlay";
  replaceModalContent(modal, `
    <div class="modal-content">
      <span class="close">&times;</span>
      <h3>Interact with ${classmate.name}</h3>
      <div class="button-group">
        <button id="talk">💬 Talk</button>
        <button id="study">📖 Study Together</button>
        <button id="invite">🎉 Hang Out</button>
        <button id="stats">📋 View Profile</button>
      </div>
    </div>
  `);
  document.body.appendChild(modal);
  modal.querySelector(".close").onclick = () => modal.remove();

  modal.querySelector("#talk").onclick = () => {
    classmate.relationshipScore += 10;
    player.happiness += 3;
    addOrUpdateFriend(classmate);
    showToast(`You had a nice chat with ${classmate.name}!`);
    modal.remove();
  };

  modal.querySelector("#study").onclick = () => {
    gainSkill("academic", 3, `You studied with ${classmate.name}.`);
    classmate.relationshipScore += 5;
    addOrUpdateFriend(classmate);
    modal.remove();
  };

  modal.querySelector("#invite").onclick = () => {
    classmate.relationshipScore += 15;
    player.happiness += 5;
    addOrUpdateFriend(classmate);
    showToast(`You and ${classmate.name} had a fun time together!`);
    modal.remove();
  };

  modal.querySelector("#stats").onclick = () => {
    modal.remove(); // Close current modal first
    viewClassmateStats(classmate); // Open stats modal
  };
}


// ===================== ADD FRIEND ===================== //
function addOrUpdateFriend(classmate) {
  if (!player.relationships.friends) player.relationships.friends = [];
  const existing = player.relationships.friends.find(f => f.name===classmate.name);
  if (existing) existing.relationshipScore = Math.min(existing.relationshipScore+10,100);
  else player.relationships.friends.push({name:classmate.name, relationshipScore: classmate.relationshipScore});
  refreshRelationshipsTab();
}

// ===================== REFRESH RELATIONSHIP TAB ===================== //
function refreshRelationshipsTab() {
  const tab = document.getElementById("open-relationships-tab");
  if (!tab) return;

  const familySection = document.getElementById("family-section");
  const romanticSection = document.getElementById("romantic-section");
  const friendshipSection = document.getElementById("friendship-section");
  const otherSection = document.getElementById("other-section");

  renderRelationshipList(familySection, player.relationships.family);
  if (player.relationships.romantic) renderRelationshipList(romanticSection,[player.relationships.romantic]);
  else if (romanticSection) romanticSection.innerHTML="<p>You are single</p>";
  renderRelationshipList(friendshipSection, player.relationships.friends);
  renderRelationshipList(otherSection, player.relationships.others);
}

// ===================== HELPERS ===================== //
function gainSkill(skill, amount, msg) {
  if (!player.skills) player.skills = {};
  player.skills[skill] = (player.skills[skill]||0)+amount;
  player.happiness +=1;
  showToast(msg);
  updateStats();
}
