const cat = document.getElementById('cat');
const accessoryImg = document.getElementById('accessory');

let hunger = 50;
let energy = 50;
let asleep = false;

let visitDays = 0;
let lastVisit = "";
let daysMissed = 0;
let diaryEntries = [];

// Load saved state
if (localStorage.getItem('hunger')) {
  hunger = parseInt(localStorage.getItem('hunger'));
  energy = parseInt(localStorage.getItem('energy'));
  asleep = localStorage.getItem('asleep') === "true";
}

if (localStorage.getItem('visitDays')) {
  visitDays = parseInt(localStorage.getItem('visitDays'));
  lastVisit = localStorage.getItem('lastVisit');
}

if (localStorage.getItem('daysMissed')) {
  daysMissed = parseInt(localStorage.getItem('daysMissed'));
}

if (localStorage.getItem('diaryEntries')) {
  diaryEntries = JSON.parse(localStorage.getItem('diaryEntries'));
}

// Check visit date
const today = new Date().toDateString();
let newDay = false;

if (lastVisit !== today) {
  newDay = true;

  if (lastVisit) {
    const daysPassed =
      Math.round((new Date(today) - new Date(lastVisit)) / (1000 * 60 * 60 * 24));

    if (daysPassed > 1) {
      daysMissed += (daysPassed - 1);
    }
  }

  visitDays++;
  lastVisit = today;

  // Write diary entry
  let entry = "";
  if (visitDays==1) {
    entry = "Day 1: I just met my human. They seem soft. I'm hopeful. 🐾";
  }
  else if (daysMissed === 0) {
    entry = `Day ${visitDays}: They came back today. I purred before I even opened my eyes. 💞`;
  }
  else if (daysMissed < 3) {
    entry = `Day ${visitDays}: Human vanished for a bit (${daysMissed} day${daysMissed > 1 ? 's' : ''}). I pretended not to care. I definitely cared. 😿`;
  }
  else if (daysMissed < 7) {
    entry = `Day ${visitDays}: I'm officially mad. ${daysMissed} days gone. Fine. Whatever. I don't even like them. (I totally do.) 😾`;
  }
  else {
    entry = `Day ${visitDays}: They finally resurfaced after ${daysMissed} days. I'm refusing cuddles for AT LEAST 10 minutes. 😼`;
  }

  diaryEntries.push(entry);
  localStorage.setItem('diaryEntries', JSON.stringify(diaryEntries));
  daysMissed=0;
}

// Mood greeting after diary
if (daysMissed > 0 && daysMissed < 3) {
  updateStatus(`You left me alone for ${daysMissed} day${daysMissed > 1 ? 's' : ''}… I'm pouting 😿`);
}
else if (daysMissed >= 3 && daysMissed < 7) {
  updateStatus(`So… you remembered me again? I GUESS that's fine 😾`);
}
else if (daysMissed >= 7) {
  updateStatus(`A whole ${daysMissed} days? I barely remember your scent 😼💔`);
}
else if (newDay) {
  updateStatus("You're back… took you long enough 😽");
}

// Forgive slowly when petting
function anim(cls) {
  cat.classList.add(cls);
  setTimeout(() => cat.classList.remove(cls), 500);
}

function updateStatus(message) {
  document.getElementById('status').innerText = message;
  updateBars();
}

function updateBars() {
  document.getElementById('hunger-bar').style.width = hunger + "%";
  document.getElementById('energy-bar').style.width = energy + "%";
  document.getElementById('visits').innerText = `Days visited: ${visitDays}`;
  document.getElementById('diary').innerHTML = diaryEntries.map(line => `• ${line}`).join('<br>');
}

// Actions
function feed() {
  if (asleep) return updateStatus("She's snoozing… nibble later 😴");
  hunger = Math.min(100, hunger + 20);
  anim('bounce');
  updateStatus("Munch munch… tiny satisfied noises 💗");
  saveState();
}

function pet() {
  if (asleep) return updateStatus("Soft purring rumbles under her dreams 😽");
  energy = Math.min(100, energy + 10);
  anim('wiggle');

  if (daysMissed > 0) {
    daysMissed--;
    if (daysMissed === 0) {
      updateStatus("…fine. I forgive you. But you're on thin ice 😽");
    } else {
      updateStatus(`Purr… but I'm still thinking about those ${daysMissed} missed days 😿`);
    }
  } else {
    updateStatus("Purr machine activated — you did that.");
  }

  saveState();
}

function sleepCat() {
  if (asleep) return;
  asleep = true;
  cat.classList.add('sleepy');
  updateStatus("Curling up… drifting away… 🌙");
  saveState();
}

function timePasses() {
  hunger = Math.max(0, hunger - 2);
  energy = asleep ? Math.min(100, energy + 2) : Math.max(0, energy - 1);

  if (asleep && energy === 100) {
    asleep = false;
    cat.classList.remove('sleepy');
    anim('bounce');
    updateStatus("Wakes up stretching like she owns the universe 🐾");
  }

  if (!asleep) {
    if (hunger < 20) updateStatus("Feed me or I file complaints 😾");
    else if (energy < 20) updateStatus("Dragging paws… tuck me in 🥺");
  }

  updateBars();
  saveState();
}

function saveState() {
  localStorage.setItem('hunger', hunger);
  localStorage.setItem('energy', energy);
  localStorage.setItem('asleep', asleep);
  localStorage.setItem('visitDays', visitDays);
  localStorage.setItem('lastVisit', lastVisit);
  localStorage.setItem('daysMissed', daysMissed);
}

updateBars();
saveState();
setInterval(timePasses, 2000);
