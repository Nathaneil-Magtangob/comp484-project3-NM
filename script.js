const testWrapper = document.querySelector(".test-wrapper");
const testArea = document.querySelector("#test-area");
const originTextElement = document.querySelector("#origin-text p");
const resetButton = document.querySelector("#reset");
const theTimer = document.querySelector(".timer");
const wpmText = document.querySelector("#wpm");
const errorText = document.querySelector("#errors");
const scoreList = document.querySelector("#score-list");

let originText = originTextElement.innerHTML;

const sampleParagraphs = [
    "The text to test.",
    "The quick brown fox jumps over the lazy dog near the riverbank.",
    "I turn off lights when I leave a room to save energy.",
    "My best friend and I have known each other for years.",
    "I prefer drinking tea over coffee.",
    "Playing video games is my favourite hobby."
];

var timer = [0, 0, 0, 0];
var interval;
var timerRunning = false;
var errors = 0;
var lastLength = 0;

// Add leading zero to numbers 9 or below to make it look nicer:
function leadingZero(time) {
    if (time <= 9) {
        time = "0" + time;
    }
    return time;
}

// Run a standard minute/second/hundredths timer:
function runTimer() {
    let currentTime = leadingZero(timer[0]) + ":" + leadingZero(timer[1]) + ":" + leadingZero(timer[2]);
    theTimer.innerHTML = currentTime;
    timer[3]++;

    timer[0] = Math.floor((timer[3] / 100) / 60);
    timer[1] = Math.floor((timer[3] / 100) - (timer[0] * 60));
    timer[2] = Math.floor(timer[3] - (timer[1] * 100) - (timer[0] * 6000));

    calculateWPM();
}

// Calculate live WPM:
function calculateWPM() {
    let totalSeconds = timer[3] / 100;
    let totalCharacters = testArea.value.length;

    if (totalSeconds > 0) {
        let wpm = Math.round((totalCharacters / 5) / (totalSeconds / 60));
        wpmText.innerHTML = wpm;
    }
}

// Load and display top 3 fastest scores from localStorage:
function displayTopScores() {
    let scores = JSON.parse(localStorage.getItem("fastestScores")) || [];
    scoreList.innerHTML = "";

    if (scores.length === 0) {
        scoreList.innerHTML = "<li>No scores recorded yet.</li>";
        return;
    }

    for (let i = 0; i < scores.length; i++) {
        let li = document.createElement("li");
        li.innerHTML = scores[i].time + " - " + scores[i].wpm + " WPM (" + scores[i].errors + " errors)";
        scoreList.appendChild(li);
    }
}

// Save score if it makes the top 3:
function saveScore(finalTime, finalWpm, finalErrors, totalTicks) {
    let scores = JSON.parse(localStorage.getItem("fastestScores")) || [];

    scores.push({
        time: finalTime,
        wpm: finalWpm,
        errors: finalErrors,
        ticks: totalTicks
    });

    scores.sort(function(a, b) {
        return a.ticks - b.ticks;
    });

    scores = scores.slice(0, 3);
    localStorage.setItem("fastestScores", JSON.stringify(scores));
    displayTopScores();
}

// Match the text entered with the provided text on the page:
function spellCheck() {
    let textEntered = testArea.value;
    let originTextMatch = originText.substring(0, textEntered.length);

    // Count mistakes when a new character doesn't match
    if (textEntered.length > lastLength) {
        let currentIndex = textEntered.length - 1;
        if (textEntered[currentIndex] !== originText[currentIndex]) {
            errors++;
            errorText.innerHTML = errors;
        }
    }
    lastLength = textEntered.length;

    if (textEntered == originText) {
        clearInterval(interval);
        testWrapper.style.borderColor = "#429890"; // Green when completed
        calculateWPM();
        saveScore(theTimer.innerHTML, wpmText.innerHTML, errors, timer[3]);
    } else {
        if (textEntered == originTextMatch) {
            testWrapper.style.borderColor = "#65CCf3"; // Blue while matching
        } else {
            testWrapper.style.borderColor = "#E95D0F"; // Orange/Red on typo
        }
    }
}

// Start the timer:
function start() {
    let textEnteredLength = testArea.value.length;
    if (textEnteredLength > 0 && !timerRunning) {
        timerRunning = true;
        interval = setInterval(runTimer, 10);
    }
}

// Reset everything:
function reset() {
    clearInterval(interval);
    interval = null;
    timer = [0, 0, 0, 0];
    timerRunning = false;
    errors = 0;
    lastLength = 0;

    testArea.value = "";
    theTimer.innerHTML = "00:00:00";
    wpmText.innerHTML = "0";
    errorText.innerHTML = "0";
    testWrapper.style.borderColor = "grey";

    // Pick a random paragraph from the array
    let randomIndex = Math.floor(Math.random() * sampleParagraphs.length);
    originText = sampleParagraphs[randomIndex];
    originTextElement.innerHTML = originText;
}

// Event listeners for keyboard input and the reset button:
testArea.addEventListener("input", function() {
    start();
    spellCheck();
}, false);
resetButton.addEventListener("click", reset, false);

displayTopScores();