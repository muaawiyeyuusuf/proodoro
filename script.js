// --- Variables ---
let workMinutes = 25;
let breakMinutes = 5;
let timeLeft = workMinutes * 60; // in seconds
let isWorkMode = true;
let timerInterval = null;
let isRunning = false;
let completedSessions = 0;

// --- Elements (Safe Selection) ---
const timerDisplay = document.getElementById('timer-display');
const modeText = document.getElementById('mode-text');
const startBtn = document.getElementById('start-btn');
const pauseBtn = document.getElementById('pause-btn');
const resetBtn = document.getElementById('reset-btn');
const workInput = document.getElementById('work-min');
const breakInput = document.getElementById('break-min');
const applyBtn = document.getElementById('apply-btn');
const sessionCountDisplay = document.getElementById('session-count');
const clearStatsBtn = document.getElementById('clear-stats-btn');

const soundSelect = document.getElementById('sound-select');
let selectedSound = 'beep';

// --- Initialization ---
// Only run if we are on the timer page (elements exist)
if (timerDisplay && startBtn) {
    loadStats();
    updateDisplay();
    setupEventListeners();

    // Load saved sound preference if any
    if (soundSelect) {
        const savedSound = localStorage.getItem('pomodoroSound');
        if (savedSound) {
            soundSelect.value = savedSound;
            selectedSound = savedSound;
        }
    }
}

// --- Event Listeners Setup ---
function setupEventListeners() {
    startBtn.addEventListener('click', startTimer);
    pauseBtn.addEventListener('click', pauseTimer);
    resetBtn.addEventListener('click', resetTimer);
    applyBtn.addEventListener('click', applySettings);

    if (clearStatsBtn) {
        clearStatsBtn.addEventListener('click', () => {
            localStorage.removeItem('pomodoroSessions');
            completedSessions = 0;
            updateStatsDisplay();
            alert('Stats cleared!');
        });
    }

    if (soundSelect) {
        soundSelect.addEventListener('change', () => {
            selectedSound = soundSelect.value;
            localStorage.setItem('pomodoroSound', selectedSound);
            playNotificationSound(); // Preview sound
        });
    }
}

// --- Functions ---

function updateDisplay() {
    if (!timerDisplay) return;

    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;
    // Add leading zero if less than 10
    const displayStr = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    timerDisplay.textContent = displayStr;
    document.title = `${displayStr} - Pomodoro`;
}

function startTimer() {
    if (isRunning) return;

    isRunning = true;
    startBtn.disabled = true;
    pauseBtn.disabled = false;
    // Disable settings while running
    applyBtn.disabled = true;

    timerInterval = setInterval(() => {
        timeLeft--;
        updateDisplay();

        if (timeLeft <= 0) {
            clearInterval(timerInterval);
            timerFinished();
        }
    }, 1000);
}

function pauseTimer() {
    if (!isRunning) return;

    clearInterval(timerInterval);
    isRunning = false;
    startBtn.disabled = false;
    pauseBtn.disabled = true;
}

function resetTimer() {
    pauseTimer();
    isWorkMode = true; // Reset checks to work mode usually
    timeLeft = workMinutes * 60;
    if (modeText) modeText.textContent = "Work Time";
    applyBtn.disabled = false; // Re-enable settings
    updateDisplay();
}

function timerFinished() {
    isRunning = false;
    startBtn.disabled = false;
    pauseBtn.disabled = true;
    applyBtn.disabled = false;

    playNotificationSound();

    if (isWorkMode) {
        // Work session finished
        completedSessions++;
        saveStats();
        // Show alert after a short delay so sound plays first
        setTimeout(() => {
            alert("Work session finished! Time for a break.");
        }, 100);

        // Switch to break
        isWorkMode = false;
        timeLeft = breakMinutes * 60;
        if (modeText) modeText.textContent = "Break Time";
    } else {
        // Break session finished
        setTimeout(() => {
            alert("Break finished! Back to work.");
        }, 100);

        // Switch to work
        isWorkMode = true;
        timeLeft = workMinutes * 60;
        if (modeText) modeText.textContent = "Work Time";
    }
    updateDisplay();
}

function applySettings() {
    const newWork = parseInt(workInput.value);
    const newBreak = parseInt(breakInput.value);

    if (newWork > 0 && newBreak > 0) {
        workMinutes = newWork;
        breakMinutes = newBreak;

        // Reset timer with new values
        resetTimer();
        alert("Settings applied!");
    } else {
        alert("Please enter valid minutes (greater than 0).");
    }
}

// --- Stats Logic ---
function loadStats() {
    const saved = localStorage.getItem('pomodoroSessions');
    if (saved) {
        completedSessions = parseInt(saved);
    } else {
        completedSessions = 0;
    }
    updateStatsDisplay();
}

function saveStats() {
    localStorage.setItem('pomodoroSessions', completedSessions);
    updateStatsDisplay();
}

function updateStatsDisplay() {
    if (sessionCountDisplay) {
        sessionCountDisplay.textContent = completedSessions;
    }
}

// --- Audio ---
function playNotificationSound() {
    // Hel magaca file-ka codka (e.g., "beep" -> "sounds/beep.mp3")
    const soundPath = `sounds/${selectedSound}.mp3`;

    // Abuur cod cusub adigoo isticmaalaya "Audio" object
    const audio = new Audio(soundPath);

    // Ciyaar codka
    audio.play().catch(error => {
        console.log("Error playing sound:", error);
        alert("Fadlan hubi in files-ka codadku ay ku jiraan folder-ka 'sounds'");
    });
}
