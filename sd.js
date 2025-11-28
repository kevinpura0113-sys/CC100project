window.onload = () => {
  setTimeout(() => {
    document.getElementById("loadingScreen").style.opacity = "0";
    setTimeout(() => {
      document.getElementById("loadingScreen").style.display = "none";
    }, 500);
  }, 2000);
};

const levels = [
  {
    letters: ['A', 'P', 'L', 'E'],
    words: ['PAL', 'PALE', 'LEAP', 'PEAL', 'APE']
  },
  {
    letters: ['S', 'T', 'A', 'R'],
    words: ['STAR', 'ART', 'RAT', 'TAR', 'SAT']
  },
  {
    letters: ['R', 'D', 'O', 'A', 'R', 'E', 'T', 'H', 'B', 'O', 'M'],
    words: [
      {
        word: 'MOTHERBOARD',
        images: ['image-BG2.jpg', 'image-BG3.jpg', 'image-bg5.jpg', 'image-BG4.jpg']
      }
    ]
  },
  {
    letters: ['T', 'E', 'A', 'S'],
    words: ['SEAT', 'EAST', 'EATS', 'SATE', 'TEAS']
  },
  {
    letters: ['O', 'P', 'T', 'S'],
    words: ['STOP', 'POST', 'SPOT', 'TOPS', 'OPTS']
  },
  {
    letters: ['L', 'E', 'A', 'S', 'T'],
    words: ['LEAST', 'STEAL', 'SLATE', 'STALE', 'TALES']
  },
  {
    letters: ['N', 'O', 'T', 'E', 'S'],
    words: ['NOTES', 'STONE', 'TONES', 'ONSET', 'STENO']
  }
];

let currentLevel = 0;
let foundWords = [];
let playerName = "";
let score = 0;
let lives = 3;
let hintCount = 0;
const MAX_HINTS = 3;
let imageMode = false;

const correctSound = document.getElementById("correctSound");
const wrongSound = document.getElementById("wrongSound");
const bgMusic = document.getElementById("bgMusic");
bgMusic.volume = 0.9;

function startGame() {
  playerName = document.getElementById("playerName").value.trim();
  if (!playerName) return showPopup("Please enter your name!");
  bgMusic.play();
  score = 0;
  lives = 3;
  hintCount = 0;
  currentLevel = 0;
  document.getElementById("setup").style.display = "none";
  document.getElementById("game").style.display = "block";
  loadLevel();
  updateStats();
}

function loadLevel() {
  foundWords = [];
  const level = levels[currentLevel];
  document.getElementById("levelDisplay").textContent = `Level ${currentLevel + 1}`;
  document.getElementById("letterWheel").textContent = level.letters.join(' ');
  renderGrid();
  updateStats();
}

function renderGrid() {
  const level = levels[currentLevel];
  const grid = level.words.map(entry => {
    if (typeof entry === 'string') {
      const display = foundWords.includes(entry)
        ? `<div>${entry}</div>`
        : `<div>${'_'.repeat(entry.length)}</div>`;
      return display;
    } else {
      const display = foundWords.includes(entry.word)
        ? `<div>${entry.word}</div>`
        : `<div class="image-set">
            ${entry.images.map(src => `<img src="${src}" class="clue-img" />`).join('')}
            <div>${'_'.repeat(entry.word.length)}</div>
          </div>`;
      return display;
    }
  }).join('');
  document.getElementById("gridDisplay").innerHTML = grid;
  updateProgressBar();
}

function submitGuess() {
  const input = document.getElementById("guessInput");
  const guess = input.value.trim().toUpperCase();
  const level = levels[currentLevel];

  let match = null;

  if (typeof level.words[0] === 'string') {
    match = level.words.includes(guess) ? guess : null;
  } else {
    match = level.words.find(entry => entry.word === guess);
  }

  if (match && !foundWords.includes(guess)) {
    foundWords.push(guess);
    score += 10;
    correctSound.play();
    renderGrid();
    input.value = '';
    if (foundWords.length === 1) {
      showPopup("🏅 Achievement: First Word Found!");
    }
    checkLevelComplete();
  } else {
    lives--;
    wrongSound.play();
    input.value = '';
    updateStats();
    if (lives <= 0) {
      showPopup(`💀 Game Over! Final Score: ${score}`);
      document.getElementById("game").style.display = "none";
      document.getElementById("setup").style.display = "block";
    }
  }
}

function checkLevelComplete() {
  const level = levels[currentLevel];
  const totalWords = level.words.length;
  const allFound = foundWords.length === totalWords;

  if (allFound) {
    showStars();
    showPopup(`🎉 Level ${currentLevel + 1} Complete!`);
    currentLevel++;
    if (currentLevel < levels.length) {
      setTimeout(() => {
        loadLevel();
      }, 2000);
    } else {
      showPopup(`🏆 Congratulations ${playerName}, you've completed all levels! Final Score: ${score}`);
      new Audio("https://assets.mixkit.co/sfx/preview/mixkit-winning-chimes-2015.mp3").play();
    }
  }
}

function showStars() {
  let stars = 1;
  if (lives >= 3) stars = 3;
  else if (lives === 2) stars = 2;
  showPopup(`⭐ Level Complete! You earned ${stars} star${stars > 1 ? 's' : ''}.`);
}

function shuffleLetters() {
  const level = levels[currentLevel];
  level.letters.sort(() => Math.random() - 0.5);
  document.getElementById("letterWheel").textContent = level.letters.join(' ');
}

function restartGame() {
  currentLevel = 0;
  foundWords = [];
  score = 0;
  lives = 3;
  hintCount = 0;
  document.getElementById("result").textContent = '';
  document.getElementById("game").style.display = "none";
  document.getElementById("setup").style.display = "block";
}

function toggleMusic() {
  if (bgMusic.paused) {
    bgMusic.play();
  } else {
    bgMusic.pause();
  }
}

function toggleMode() {
  imageMode = !imageMode;
  showPopup(imageMode ? "🖼️ Image Mode Activated!" : "🔤 Word Mode Activated!");
  renderGrid();
}

function updateStats() {
  document.getElementById("result").innerHTML = `
    🧠 Score: ${score} | ❤️ Lives: ${lives} | 💡 Hints left: ${MAX_HINTS - hintCount}
  `;
}

function updateProgressBar() {
  const level = levels[currentLevel];
  const total = level.words.length;
  const percent = (foundWords.length / total) * 100;
  document.getElementById("gridDisplay").style.borderTop = `4px solid var(--accent)`;
  document.getElementById("gridDisplay").style.background = `linear-gradient(to right, var(--accent) ${percent}%, transparent ${percent}%)`;
}

function giveHint() {
  if (hintCount >= MAX_HINTS) {
    showPopup("🚫 You've used all your hints!");
    return;
  }

  const level = levels[currentLevel];
  const remaining = level.words.filter(entry => {
    const word = typeof entry === 'string' ? entry : entry.word;
    return !foundWords.includes(word);
  });

  if (remaining.length > 0) {
    const hintEntry = remaining[Math.floor(Math.random() * remaining.length)];
    const hint = typeof hintEntry === 'string' ? hintEntry : hintEntry.word;
    hintCount++;
    showPopup(`💡 Hint: Try "${hint}"`);
    updateStats();
    if (hintCount === MAX_HINTS) {
      showPopup("🏅 Achievement: All Hints Used!");
    }
  } else {
    showPopup("✅ All words found!");
  }
}

function showPopup(message) {
  document.getElementById("popupMessage").textContent = message;
  document.getElementById("popup").classList.remove("hidden");
}

function closePopup() {
  document.getElementById("popup").classList.add("hidden");
}
function toggleNightMode() {
  document.body.classList.toggle("night");
}
