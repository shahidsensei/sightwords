const STORAGE_KEY = "word-garden-progress-v1";
const praiseMessages = [
  "Amazing reading!",
  "You’re a word superstar!",
  "That was wonderful!",
  "Your reading is blooming!",
  "Hooray! You got it!"
];
const wordEmojis = ["🌷", "🌻", "🌼", "🌈", "🦋", "🐝", "🌱"];

const elements = {
  level: document.querySelector("#level-label"),
  progress: document.querySelector("#progress-fill"),
  progressTrack: document.querySelector(".progress-track"),
  progressCaption: document.querySelector("#progress-caption"),
  word: document.querySelector("#word-display"),
  emoji: document.querySelector("#word-emoji"),
  count: document.querySelector("#word-count"),
  stars: document.querySelector("#star-count"),
  streak: document.querySelector("#streak-count"),
  mic: document.querySelector("#mic-button"),
  micLabel: document.querySelector("#mic-label"),
  status: document.querySelector("#speech-status"),
  hear: document.querySelector("#hear-word"),
  input: document.querySelector("#answer-input"),
  submit: document.querySelector("#submit-answer"),
  reset: document.querySelector("#reset-progress"),
  celebration: document.querySelector("#celebration"),
  manual: document.querySelector("#manual-answer")
};

let levels = [];
let words = [];
let progress = loadProgress();
let attempts = 0;
let recognizing = false;
let recognition = null;
let advanceTimer = null;

function loadProgress() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    return {
      completed: Array.isArray(saved.completed) ? saved.completed.filter(word => typeof word === "string") : [],
      streak: Number.isInteger(saved.streak) && saved.streak >= 0 ? saved.streak : 0
    };
  } catch (error) {
    console.warn("Could not load saved reading progress.", error);
    return { completed: [], streak: 0 };
  }
}

function saveProgress() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch (error) {
    console.warn("Could not save reading progress.", error);
    setStatus("Progress could not be saved on this device.");
  }
}

function getCurrentWord() {
  return words.find(item => !progress.completed.includes(item.word)) || words[words.length - 1];
}

function currentLevelWords(level) {
  return words.filter(item => item.level === level);
}

function render() {
  if (!words.length) return;
  const current = getCurrentWord();
  const levelWords = currentLevelWords(current.level);
  const completedInLevel = levelWords.filter(item => progress.completed.includes(item.word)).length;
  const levelProgress = Math.round((completedInLevel / levelWords.length) * 100);
  const allComplete = progress.completed.length >= words.length;

  elements.level.textContent = `Level ${current.level}`;
  elements.progress.style.width = `${levelProgress}%`;
  elements.progressTrack.setAttribute("aria-valuenow", String(levelProgress));
  elements.progressCaption.textContent = allComplete
    ? "You grew every word in the garden!"
    : `${current.title} · ${completedInLevel} of ${levelWords.length} words`;
  elements.word.textContent = allComplete ? "Yay!" : current.word;
  elements.emoji.textContent = wordEmojis[(progress.completed.length + current.level) % wordEmojis.length];
  elements.count.textContent = allComplete
    ? `${words.length} words grown!`
    : `Word ${progress.completed.length + 1} of ${words.length}`;
  elements.stars.textContent = String(progress.completed.length);
  elements.streak.textContent = String(progress.streak);
  elements.mic.disabled = allComplete || !recognition;
  elements.micLabel.textContent = allComplete ? "Garden complete!" : recognition ? "Tap to read aloud" : "Voice unavailable";
  elements.hear.disabled = allComplete;
  if (allComplete) setStatus("Wonderful work! You read every word. Start over to play again.");
}

function setStatus(message) {
  elements.status.textContent = message;
}

function speak(text, { rate = 0.82, onEnd } = {}) {
  if (!("speechSynthesis" in window)) {
    onEnd?.();
    return;
  }
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "en-US";
  utterance.rate = rate;
  if (onEnd) utterance.onend = onEnd;
  window.speechSynthesis.speak(utterance);
}

function cleanAnswer(answer) {
  return answer.toLocaleLowerCase().trim().replace(/^[^\p{L}]+|[^\p{L}]+$/gu, "");
}

function checkAnswer(answer) {
  if (!answer || progress.completed.length >= words.length || advanceTimer) return;
  const current = getCurrentWord();
  if (cleanAnswer(answer) === current.word.toLocaleLowerCase()) {
    celebrate();
    progress.completed.push(current.word);
    progress.streak += 1;
    saveProgress();
    const message = praiseMessages[Math.floor(Math.random() * praiseMessages.length)];
    setStatus(message);
    speak(message, { rate: 1 });
    advanceTimer = window.setTimeout(() => {
      advanceTimer = null;
      attempts = 0;
      elements.input.value = "";
      render();
      if (progress.completed.length < words.length) setStatus("Say the word when you’re ready!");
    }, 1700);
    return;
  }

  attempts += 1;
  progress.streak = 0;
  saveProgress();
  if (attempts >= 3) {
    setStatus(`The word is “${current.word}”. Let’s say it together!`);
    speak(`The word is ${current.word}. ${current.word}.`);
    attempts = 0;
  } else {
    setStatus(attempts === 1 ? "Good try! Listen to the word, then try again." : "You’re getting closer! Listen one more time.");
    speak(`Listen carefully. ${current.word}.`, { rate: attempts === 1 ? 0.68 : 0.76 });
  }
  renderStats();
}

function renderStats() {
  elements.stars.textContent = String(progress.completed.length);
  elements.streak.textContent = String(progress.streak);
}

function hearWord() {
  const current = getCurrentWord();
  setStatus("Listen carefully!");
  speak(current.word, { rate: 0.72, onEnd: () => setStatus("Now you try!") });
}

function startListening() {
  if (!recognition || recognizing || advanceTimer || elements.mic.disabled) return;
  try {
    window.speechSynthesis?.cancel();
    recognition.start();
  } catch (error) {
    console.warn("Could not start voice recognition.", error);
    elements.manual.classList.add("is-visible");
    setStatus("I couldn’t start the microphone. Check its permission, or type your answer.");
  }
}

function celebrate() {
  const confetti = ["🌟", "🌼", "✨", "💛", "🌈"];
  elements.celebration.replaceChildren();
  for (let index = 0; index < 18; index += 1) {
    const piece = document.createElement("span");
    piece.textContent = confetti[index % confetti.length];
    piece.style.left = `${Math.random() * 100}%`;
    piece.style.animationDelay = `${Math.random() * 0.5}s`;
    elements.celebration.append(piece);
  }
  window.setTimeout(() => elements.celebration.replaceChildren(), 2300);
}

function setupRecognition() {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!window.isSecureContext) {
    elements.manual.classList.add("is-visible");
    setStatus("Voice reading needs a secure connection. Open this app on localhost or HTTPS, or type your answer.");
    return;
  }
  if (!SpeechRecognition) {
    elements.manual.classList.add("is-visible");
    setStatus("Voice reading isn’t supported by this browser. Try Chrome, or type your answer instead.");
    return;
  }

  recognition = new SpeechRecognition();
  recognition.lang = "en-US";
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;
  recognition.onstart = () => {
    recognizing = true;
    elements.mic.classList.add("is-listening");
    elements.micLabel.textContent = "Listening…";
    setStatus("I’m listening. Say the word!");
  };
  recognition.onresult = event => {
    const answer = event.results[0][0].transcript;
    setStatus(`I heard “${answer}”.`);
    checkAnswer(answer);
  };
  recognition.onerror = event => {
    const messages = {
      "not-allowed": "Microphone access is off. Check your browser settings, or type your answer.",
      "service-not-allowed": "Voice listening is blocked by the browser. Check its permissions, or type your answer.",
      "no-speech": "I didn’t hear you. Try again when you’re ready!",
      "audio-capture": "I can’t find a microphone. You can type your answer instead.",
      "network": "The browser’s voice service couldn’t connect. Check your internet, or type your answer."
    };
    elements.manual.classList.add("is-visible");
    setStatus(messages[event.error] || "I couldn’t hear that. Try again or type your answer.");
  };
  recognition.onend = () => {
    recognizing = false;
    elements.mic.classList.remove("is-listening");
    elements.micLabel.textContent = "Tap to read aloud";
  };
}

async function startApp() {
  try {
    const response = await fetch("./words.json");
    if (!response.ok) throw new Error(`Could not load words (${response.status}).`);
    levels = await response.json();
    if (!Array.isArray(levels) || !levels.length) throw new Error("The word list is empty.");
    words = levels.flatMap(level => level.words.map(word => ({ word, level: level.level, title: level.title })));
    if (!words.length) throw new Error("The word list does not contain any words.");
    progress.completed = progress.completed.filter(word => words.some(item => item.word === word));
    setupRecognition();
    render();
  } catch (error) {
    console.error("Could not start Word Garden.", error);
    setStatus("Oops! I couldn’t load the word garden. Please refresh the page.");
    elements.mic.disabled = true;
    elements.hear.disabled = true;
  }
}

elements.mic.addEventListener("click", startListening);
elements.hear.addEventListener("click", hearWord);
elements.submit.addEventListener("click", () => {
  checkAnswer(elements.input.value);
  elements.input.focus();
});
elements.input.addEventListener("keydown", event => {
  if (event.key === "Enter") elements.submit.click();
});
elements.reset.addEventListener("click", () => {
  if (!progress.completed.length && !progress.streak) return;
  if (!window.confirm("Start your garden over? Your saved stars will be cleared.")) return;
  progress = { completed: [], streak: 0 };
  attempts = 0;
  saveProgress();
  render();
  setStatus("Fresh start! Say the word when you’re ready.");
});
window.addEventListener("beforeunload", () => window.speechSynthesis?.cancel());

startApp();
