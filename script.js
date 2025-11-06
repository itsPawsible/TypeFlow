// A sample list of words. Replace this with a much larger list.
const ENGLISH_WORDS = [
    "the", "be", "of", "and", "a", "to", "in", "he", "have", "it",
    "that", "for", "they", "I", "with", "as", "not", "on", "she", "at",
    "by", "this", "we", "you", "do", "but", "from", "or", "which", "one",
    "would", "all", "will", "there", "say", "who", "make", "when", "can",
    "more", "if", "no", "man", "out", "other", "so", "what", "time", "up",
    "go", "about", "than", "into", "could", "state", "only", "new", "year",
    "some", "take", "come", "these", "know", "see", "use", "get", "like",
    "then", "first", "any", "work", "now", "may", "such", "give", "over",
    "think", "most", "even", "find", "day", "also", "after", "way", "many",
    "must", "look", "before", "great", "back", "through", "long", "where",
    "much", "should", "well", "people", "down", "own", "just", "because",
    "good", "each", "those", "feel", "seem", "how", "high", "too", "place"
];

const INDONESIAN_WORDS = [
    "saya", "kamu", "dia", "mereka", "kita", "ini", "itu", "ada", "di", "ke",
    "dari", "yang", "dan", "tapi", "atau", "untuk", "dengan", "bisa", "tidak",
    "ya", "sudah", "belum", "lagi", "baru", "saja", "juga", "seperti", "waktu",
    "hari", "apa", "siapa", "kapan", "dimana", "bagaimana", "mengapa", "karena",
    "bahwa", "sangat", "lebih", "kurang", "banyak", "sedikit", "besar", "kecil",
    "panjang", "pendek", "baik", "buruk", "benar", "salah", "cepat", "lambat",
    "pergi", "datang", "lihat", "dengar", "bicara", "makan", "minum", "tidur",
    "duduk", "berdiri", "jalan", "lari", "kerja", "belajar", "main", "baca",
    "tulis", "buka", "tutup", "naik", "turun", "masuk", "keluar", "atas", "bawah",
    "depan", "belakang", "kiri", "kanan", "tengah", "luar", "dalam", "satu","tiga"
];

const wordLists = {
    english: ENGLISH_WORDS,
    indonesian: INDONESIAN_WORDS
};

// --- DOM Element Selection ---
const textDisplayEl = document.getElementById('text-display');
const textInputEl = document.getElementById('text-input');
const timerEl = document.getElementById('timer');
const wpmEl = document.getElementById('wpm');
const accuracyEl = document.getElementById('accuracy');
const resetBtn = document.getElementById('reset-btn');
const modeButtons = document.querySelectorAll('.mode-btn');
const themeToggleCheck = document.getElementById('theme-check');
const timeModeButtons = document.querySelectorAll('.time-btn');
const wordModeButtons = document.querySelectorAll('.word-btn');
const languageSelectEl = document.getElementById('language-select');

// --- Game State Variables ---
let C_TIME = 30; // Current time limit, default to 60s
let timer = C_TIME;
let timerInterval;
let gameStarted = false;
let currentWordIndex = 0;
let correctWords = 0;
let correctStrokes = 0;
let totalStrokes = 0;
let C_WORD_COUNT = 0; // Target word count
let testMode = 'time'; // 'time' or 'words'
let currentLanguage = 'english'; // 'english' or 'indonesian'

// --- Event Listeners ---
document.addEventListener('DOMContentLoaded', () => {
    initializeGame();
    checkInitialTheme(); // Check for saved theme
});

languageSelectEl.addEventListener('change', (e) => {
    currentLanguage = e.target.value;
    initializeGame();
});

resetBtn.addEventListener('click', initializeGame);
themeToggleCheck.addEventListener('change', toggleTheme);
textInputEl.addEventListener('input', handleInput);

// Listener for TIME buttons
timeModeButtons.forEach(button => {
    button.addEventListener('click', (e) => {
        testMode = 'time'; // Set mode
        C_TIME = parseInt(e.target.dataset.time); // Set time
        
        // Update active class for time buttons
        timeModeButtons.forEach(btn => btn.classList.remove('active'));
        e.target.classList.add('active');
        
        // Remove active class from word buttons
        wordModeButtons.forEach(btn => btn.classList.remove('active'));
        
        initializeGame();
    });
});

// Listener for WORD buttons
wordModeButtons.forEach(button => {
    button.addEventListener('click', (e) => {
        testMode = 'words'; // Set mode
        C_WORD_COUNT = parseInt(e.target.dataset.words); // Set word count
        
        // Update active class for word buttons
        wordModeButtons.forEach(btn => btn.classList.remove('active'));
        e.target.classList.add('active');
        
        // Remove active class from time buttons
        timeModeButtons.forEach(btn => btn.classList.remove('active'));
        
        initializeGame();
    });
});


// --- Core Functions ---

/**
 * Resets the game to its initial state
 */
function initializeGame() {
    // Reset timer
    clearInterval(timerInterval);
    timerInterval = null;

    // Reset metrics
    wpmEl.textContent = "--";
    accuracyEl.textContent = "--";

    // Reset game state
    gameStarted = false;
    currentWordIndex = 0;
    correctWords = 0;
    correctStrokes = 0;
    totalStrokes = 0;

    // Reset input field
    textInputEl.value = "";
    textInputEl.disabled = false;
    textInputEl.classList.remove('input-error');
    textInputEl.focus();
    
    // --- MODE-SPECIFIC SETUP ---
    if (testMode === 'time') {
        timer = C_TIME;
        timerEl.textContent = timer;
        loadWords(100); // Load 100 words for timed mode
    } else { // testMode === 'words'
        timer = 0; // Timer will count UP
        timerEl.textContent = timer;
        loadWords(C_WORD_COUNT); // Load exact word count
    }
}

/**
 * Loads a specific number of random words into the text-display element
 * @param {number} numWords - The number of words to load
 */
function loadWords(numWords) {
    textDisplayEl.innerHTML = ""; // Clear existing words
    textDisplayEl.scrollTop = 0; // Reset scroll position

    // Get the correct word list based on currentLanguage
    const currentWordList = wordLists[currentLanguage];

    // Generate the requested number of random words
    for (let i = 0; i < numWords; i++) {
        // --- THIS LINE IS UPDATED ---
        const randIndex = Math.floor(Math.random() * currentWordList.length);
        // --- THIS LINE IS UPDATED ---
        const word = currentWordList[randIndex];
        
        const wordSpan = document.createElement('span');
        wordSpan.className = 'word';
        wordSpan.textContent = word;
        textDisplayEl.appendChild(wordSpan);
    }
    
    // Mark the first word as active
    document.querySelector('.word').classList.add('active');
}

/**
 * Handles all user input in the text field
 */
function handleInput(e) {
    // Start the game on the first typed character
    if (!gameStarted) { // <-- REMOVED '&& timer > 0'
        startGame();
    }

    // After game starts, 'gameStarted' will be true
    if (!gameStarted) return; // Safety check

    const currentWordEl = document.querySelector('.word.active');
    const typedValue = textInputEl.value;

    // Check for spacebar press
    if (typedValue.endsWith(' ')) { // <-- REMOVED '&& timer > 0'
        processWord(currentWordEl, typedValue);
        return;
    }

    // Visual feedback for current typing
    if (currentWordEl) {
        const currentWordText = currentWordEl.textContent;
        const isTypingCorrect = currentWordText.startsWith(typedValue);
        textInputEl.classList.toggle('input-error', !isTypingCorrect);
    }
}

/**
 * Starts the game timer
 */
function startGame() {
    gameStarted = true;
    
    if (testMode === 'time') {
        // TIME MODE: Countdown timer
        timerInterval = setInterval(() => {
            timer--;
            timerEl.textContent = timer;
            calculateMetrics(); // Calculate live metrics
            if (timer === 0) {
                endGame();
            }
        }, 1000);
    } else {
        // WORD MODE: Stopwatch (count up) timer
        timer = 0; // Ensure timer starts from 0
        timerEl.textContent = timer;
        timerInterval = setInterval(() => {
            timer++;
            timerEl.textContent = timer;
            calculateMetrics(); // Calculate live metrics
        }, 1000);
    }
}

/**
 * Ends the game when the timer runs out
 */
function endGame() {
    clearInterval(timerInterval);
    gameStarted = false;
    textInputEl.disabled = true;
    textInputEl.classList.remove('input-error');
    
    // Final metrics calculation
    calculateMetrics(true);
}

/**
 * Processes the word when spacebar is pressed
 */
function processWord(currentWordEl, typedValue) {
    const typedWord = typedValue.trim();
    const correctWord = currentWordEl.textContent;

    totalStrokes += typedWord.length + 1; // +1 for the space

    if (typedWord === correctWord) {
        currentWordEl.classList.add('correct');
        correctWords++;
        correctStrokes += correctWord.length + 1;
    } else {
        currentWordEl.classList.add('incorrect');
    }

    currentWordEl.classList.remove('active');
    const nextWordEl = currentWordEl.nextElementSibling;

    if (nextWordEl) {
        currentWordIndex++;
        nextWordEl.classList.add('active');
        nextWordEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
        // This was the last word
        if (testMode === 'time') {
            loadWords(100); // Load more words for time mode
        } else {
            // In word mode, this means the test is over
            endGame();
        }
    }

    textInputEl.value = "";
    textInputEl.classList.remove('input-error');
}

/**
 * Calculates and displays WPM and Accuracy
 */
function calculateMetrics(isFinal = false) {
    if (!gameStarted && !isFinal) return;

    let timeElapsedInMinutes;
    
    if (testMode === 'time') {
        timeElapsedInMinutes = (C_TIME - timer) / 60;
    } else { // testMode === 'words'
        timeElapsedInMinutes = timer / 60; // Timer is counting up
    }

    // Calculate WPM
    if (timeElapsedInMinutes > 0) {
        // WPM = (Total Characters / 5) / Time in Minutes
        const netWPM = (correctStrokes / 5) / timeElapsedInMinutes;
        wpmEl.textContent = Math.round(netWPM);
    } else {
        wpmEl.textContent = "--";
    }
    
    // Calculate Accuracy
    const accuracy = (correctStrokes / totalStrokes) * 100;
    accuracyEl.textContent = totalStrokes > 0 ? Math.round(accuracy) : "--";
}

// --- Theme Functions ---

/**
 * Toggles the theme between light and dark
 */
function toggleTheme() {
    if (themeToggleCheck.checked) {
        // Switch to Dark Mode
        document.body.classList.add('dark');
        localStorage.setItem('theme', 'dark'); // Save preference
    } else {
        // Switch to Light Mode
        document.body.classList.remove('dark');
        localStorage.setItem('theme', 'light'); // Save preference
    }
}

/**
 * Checks saved preference or system settings for initial theme
 */
function checkInitialTheme() {
    const savedTheme = localStorage.getItem('theme');
    const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

    if (savedTheme === 'dark') {
        themeToggleCheck.checked = true;
    } else if (savedTheme === 'light') {
        themeToggleCheck.checked = false;
    } else if (systemPrefersDark) {
        // If no preference saved, check system settings
        themeToggleCheck.checked = true;
    } else {
        themeToggleCheck.checked = false;
    }

    // Apply the theme based on the final checkbox state
    toggleTheme();
}