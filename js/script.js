const pvpSeriesInt = 12;
const treatNoSeriesAsStale = false // set to true at start of a new series; saves without a series number then count as stale
const pvpSeriesStart = new Date("08 Sept 2026 12:00:00 UTC")
// const pvpSeriesEnd = new Date("15 Sept 2026 12:00:00 UTC") // test date
const pvpSeriesEnd = new Date("19 Feb 2027 12:00:00 UTC")
const pvpSeriesEndKnown = true // set to true to use above date, otherwise use unknown string
var daysLeftOfSeries = Math.floor(Math.abs(pvpSeriesEnd - Date.now()) / 1000 / 60 / 60 / 24)

// Based on Data from patch 6.40
// List of total Exp required to reach each Level.
const pvpLvl = [
  0, 0, 2000, 4000, 6000, 8000, 11000, 14000, 17000, 20000, 23000, 27000, 31000,
  35000, 39000, 43000, 48500, 54000, 59500, 65000, 70500, 78000, 85500, 93000,
  100500, 108000, 118000, 128000, 138000, 148000, 158000, 178000, 198000,
  218000, 238000, 258000, 278000, 298000, 318000, 338000, 358000,
];

// Values for specific events and outcomes.
const frontlineWin_Exp = 1500;
const frontlineLose2_Exp = 1250;
const frontlineLose_Exp = 1000;
const frontlineDailyWin_Exp = 3000;
const frontlineDailyLose2_Exp = 2750;
const frontlineDailyLose_Exp = 2500;
const CrystalineWin_Exp = 900;
const CrystalineLose_Exp = 700;
const rivalwingsWin_Exp = 1250;
const rivalwingsLose_Exp = 750;

// Function to load input data from localStorage
function loadInputData() {
  const inputData =
    JSON.parse(localStorage.getItem("MalmstoneXPCalculator")) || {};
  for (const inputId in inputData) {
    if (inputData.hasOwnProperty(inputId) && inputId !== "pvpSeries") {
      document.getElementById(inputId).value = inputData[inputId];
    }
  }
}

// Function to save input data to localStorage
function saveInputData(overwriteSeries = false) {
  const stored = JSON.parse(localStorage.getItem("MalmstoneXPCalculator")) || {};
  const inputData = {
    currentLevel: document.getElementById("currentLevel").value,
    goalLevel: document.getElementById("goalLevel").value,
    currentProgress: document.getElementById("currentProgress").value,
    pvpSeries: overwriteSeries ? pvpSeriesInt : (stored.pvpSeries ?? (treatNoSeriesAsStale ? undefined : pvpSeriesInt)),
  };
  localStorage.setItem("MalmstoneXPCalculator", JSON.stringify(inputData));
}
const element_currentLevel = document.getElementById("currentLevel");
const element_goalLevel = document.getElementById("goalLevel");
const element_currentProgress = document.getElementById("currentProgress");

// Use change listeners on the input elements to adjust minimum and maximum values
// Current level cannot be higher than goal level. Goal level cannot be lower than current level.
// Current progress cannot be higher than the difference between current level and goal level, when referring to the total exp required to reach the goal level.

function eventHandler_currentLevel(value) {
  if (value > element_goalLevel.value) {
    element_goalLevel.value = value;
  }
}

// Function to calculate XP
function calculateXP(overwriteSeries = false) {
  // Retrieve input values from DOM elements
  const current_level = parseInt(element_currentLevel.value);
  const goal_level = parseInt(element_goalLevel.value);
  const current_progress = parseInt(element_currentProgress.value);

  const outputDiv = document.getElementById("output");
  const firstTimeElement = document.getElementById("firstTime");

  const summaryElement = document.getElementById("summary");
  const ccElement = document.getElementById("cc");
  const flElement = document.getElementById("fl");
  const rwElement = document.getElementById("rw");
  const dailyFLElement = document.getElementById("daily_fl");

  // Validate input values
  if (isNaN(current_level) || isNaN(goal_level) || isNaN(current_progress)) {
    firstTimeElement.classList.remove("hidden");
    !outputDiv?.classList.contains("hidden")
      ? outputDiv?.classList.add("hidden")
      : Function.prototype();
    return;
  } else {
    firstTimeElement.classList.add("hidden");
    outputDiv.classList.remove("hidden");
  }

  // Rest of the code remains the same
  const current_level_memory = pvpLvl[current_level];
  const goal_level_memory = pvpLvl[goal_level];
  const exp = goal_level_memory - current_level_memory - current_progress;

  // Calculate the number of activities required for each outcome
  const cctotal_Win =
    Math.floor(exp / CrystalineWin_Exp) + (exp % CrystalineWin_Exp > 0 ? 1 : 0);
  const cctotal_Lose =
    Math.floor(exp / CrystalineLose_Exp) +
    (exp % CrystalineLose_Exp > 0 ? 1 : 0);
  const fltotal_Win =
    Math.floor(exp / frontlineWin_Exp) + (exp % frontlineWin_Exp > 0 ? 1 : 0);
  const fltotal_Lose =
    Math.floor(exp / frontlineLose_Exp) + (exp % frontlineLose_Exp > 0 ? 1 : 0);
  const fltotal_Lose2 =
    Math.floor(exp / frontlineLose2_Exp) +
    (exp % frontlineLose2_Exp > 0 ? 1 : 0);
  const fltotal_DailyWin =
    Math.floor(exp / frontlineDailyWin_Exp) +
    (exp % frontlineDailyWin_Exp > 0 ? 1 : 0);
  const fltotal_DailyLose =
    Math.floor(exp / frontlineDailyLose_Exp) +
    (exp % frontlineDailyLose_Exp > 0 ? 1 : 0);
  const fltotal_DailyLose2 =
    Math.floor(exp / frontlineDailyLose2_Exp) +
    (exp % frontlineDailyLose2_Exp > 0 ? 1 : 0);
  const rwtotal_Win =
    Math.floor(exp / rivalwingsWin_Exp) + (exp % rivalwingsWin_Exp > 0 ? 1 : 0);
  const rwtotal_Lose =
    Math.floor(exp / rivalwingsLose_Exp) +
    (exp % rivalwingsLose_Exp > 0 ? 1 : 0);

  // Display the results in the "output" div

  let summary = `
        <p>
            You need <label>${exp}</label> XP to reach level <label>${goal_level}</label>! <br/>`
  if (daysLeftOfSeries > fltotal_DailyLose) {
    summary += `❖ You can reach your current PVP series goal if you run a Frontline Roulette daily from today until the end of the season! ❖<br/>`
  }
  summary += `
            You can reach your goal by doing any combination of the following activities:
        </p>
        `;
  summaryElement.innerHTML = summary
  ccElement.innerHTML = `
        <div class="banner-header">❖ Crystaline Conflict</div>
        <ul>
            <li>Win <label>${cctotal_Win}</label> match${cctotal_Win > 1 ? "es" : ""}</li>
            <li>Lose <label>${cctotal_Lose}</label> match${cctotal_Lose > 1 ? "es" : ""}</li>
        </ul>
    `;
  flElement.innerHTML = `
        <div class="banner-header">❖ Frontlines</div>
        <ul>
            <li>Take 1st Place in <label>${fltotal_DailyWin}</label> Frontline Roulette${fltotal_DailyWin > 1 ? "s" : ""}</li>
            <li>Take 2nd Place in <label>${fltotal_DailyLose2}</label> Frontline Roulette${fltotal_DailyLose2 > 1 ? "s" : ""}</li>
            <li>Take 3rd Place in <label>${fltotal_DailyLose}</label> Frontline Roulette${fltotal_DailyLose > 1 ? "s" : ""}</li>
            <li>Take 1st Place in <label>${fltotal_Win}</label> Frontline${fltotal_Win > 1 ? "s" : ""}</li>
            <li>Take 2nd Place in <label>${fltotal_Lose2}</label> Frontline${fltotal_Lose2 > 1 ? "s" : ""}</li>
            <li>Take 3rd Place in <label>${fltotal_Lose}</label> Frontline${fltotal_Lose > 1 ? "s" : ""}</li>
        </ul>
    `;
  rwElement.innerHTML = `
        <div class="banner-header">❖ Rival Wings</div>
        <ul>
            <li>Win <label>${rwtotal_Win}</label> matche${rwtotal_Win > 1 ? "s" : ""}</li>
            <li>Lose <label>${rwtotal_Lose}</label> matche${rwtotal_Lose > 1 ? "s" : ""}</li>
        </ul>
    `;

  // Save input data to localStorage
  saveInputData(overwriteSeries);
}

function copyImportExportString() {
  const input = document.getElementById("importExportString");
  if (!input.value) return;
  input.select();
  input.setSelectionRange(0, 99999); // mobile support
  navigator.clipboard?.writeText(input.value);
}

function exportData() {
  const raw = localStorage.getItem("MalmstoneXPCalculator") || "{}";
  const encoded = btoa(raw);
  const textarea = document.getElementById("importExportString");
  textarea.value = encoded;
  textarea.select();
  textarea.setSelectionRange(0, 99999); // mobile support
  navigator.clipboard?.writeText(encoded);
  const statusEl = document.getElementById("importStatus");
  statusEl.style.color = "var(--color-success, green)";
  statusEl.textContent = "✔ Copied to clipboard!";
}

function importData() {
  const statusEl = document.getElementById("importStatus");
  const encoded = document.getElementById("importExportString").value.trim();
  if (!encoded) {
    statusEl.style.color = "var(--color-error, red)";
    statusEl.textContent = "⚠ Please paste an export string before importing.";
    return;
  }
  try {
    const raw = atob(encoded);
    JSON.parse(raw); // validate it is well-formed JSON before saving
    localStorage.setItem("MalmstoneXPCalculator", raw);
    loadInputData();
    calculateXP();
    statusEl.style.color = "var(--color-success, green)";
    statusEl.textContent = "✔ Import successful!";
    checkSeriesStatus();
  } catch (e) {
    statusEl.style.color = "var(--color-error, red)";
    statusEl.textContent =
      "⚠ Invalid export string. Please check and try again.";
  }
}

function showModal({ title, message, confirmText, cancelText, onConfirm }) {
  const dialog = document.getElementById("appModal");
  const confirmBtn = document.getElementById("modalConfirm");
  const cancelBtn = document.getElementById("modalCancel");
  document.getElementById("modalTitle").textContent = title;
  document.getElementById("modalMessage").textContent = message;
  confirmBtn.textContent = confirmText;
  cancelBtn.textContent = cancelText;
  confirmBtn.onclick = () => {
    dialog.close();
    onConfirm();
  };
  cancelBtn.onclick = () => dialog.close();
  dialog.showModal();
}

function applyReset() {
  const reset = {
    currentLevel: "1",
    currentProgress: "0",
    goalLevel: "25",
    pvpSeries: pvpSeriesInt,
  };
  localStorage.setItem("MalmstoneXPCalculator", JSON.stringify(reset));
  loadInputData();
  calculateXP();
}

function resetData() {
  showModal({
    title: "Reset saved data?",
    message: "This clears your current level, goal level, and current XP.",
    confirmText: "Reset",
    cancelText: "Cancel",
    onConfirm: applyReset,
  });
}

function isSeriesStale() {
  const stored = JSON.parse(localStorage.getItem("MalmstoneXPCalculator")) || {};
  if (Object.keys(stored).length === 0) return false;
  if (stored.pvpSeries === undefined) return treatNoSeriesAsStale;
  return Number(stored.pvpSeries) !== pvpSeriesInt;
}

function onCalculate() {
  if (!isSeriesStale()) {
    calculateXP();
    return;
  }
  showModal({
    title: "Overwrite saved data?",
    message: `Your saved progress is from an earlier PVP Series.\nCalculating will overwrite it with your current entries for Series ${pvpSeriesInt}.`,
    confirmText: "Overwrite",
    cancelText: "Cancel",
    onConfirm: () => calculateXP(true),
  });
}

function checkSeriesStatus() {
  const stored = JSON.parse(localStorage.getItem("MalmstoneXPCalculator")) || {};
  if (Object.keys(stored).length === 0) return;
  if (stored.pvpSeries === undefined && !treatNoSeriesAsStale) {
    stored.pvpSeries = pvpSeriesInt;
    localStorage.setItem("MalmstoneXPCalculator", JSON.stringify(stored));
    return;
  }
  if (Number(stored.pvpSeries) === pvpSeriesInt) return;
  const oldSeries =
    stored.pvpSeries === undefined ? "" : `(Series ${stored.pvpSeries})`;
  showModal({
    title: "PVP Series Data Expired",
    message: `Your current save is from an earlier PVP Series ${oldSeries}.\nWould you like to reset your save for Series ${pvpSeriesInt}?`,
    confirmText: "Reset",
    cancelText: "Keep for now",
    onConfirm: applyReset,
  });
}

function updatePVPSeriesInfo() {
  // var daysLeftOfSeries = Math.floor(Math.abs(pvpSeriesEnd - Date.now()) / 1000 / 60 / 60 / 24)
  var strDaysLeft = "??"
  if (pvpSeriesEndKnown) {
    if (daysLeftOfSeries < 1) {
      strDaysLeft = "<1"
    } else {
      strDaysLeft = daysLeftOfSeries.toString()
    }
  } else {
    if (daysLeftOfSeries > 30) {
      strDaysLeft = ">30"
    }
  }
  var pvpSeriesEl = document.getElementById("pvp-series-number")
  pvpSeriesEl.textContent = pvpSeriesInt.toString()
  var pvpSeriesCountdownEl = document.getElementById("series-countdown")
  pvpSeriesCountdownEl.textContent = strDaysLeft
}


updatePVPSeriesInfo()

// Load input data from localStorage on page load
loadInputData();
checkSeriesStatus();

// Call calculateXP() on the first load
calculateXP();
