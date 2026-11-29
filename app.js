const STORAGE_KEY = "word-garden-progress-v1";
const praiseMessages = [
  "Amazing reading!",
  "You’re a word superstar!",
  "That was wonderful!",
  "Your reading is blooming!",
  "Hooray! You got it!"
];
const wordEmojis = ["🌷", "🌻", "🌼", "🌈", "🦋", "🐝", "🌱"];
const homophoneGroups = [
  ["be", "bee"],
  ["by", "buy", "bye"],
  ["for", "fore", "four"],
  ["here", "hear"],
  ["no", "know"],
  ["one", "won"],
  ["our", "hour"],
  ["see", "sea"],
  ["their", "there", "they're"],
  ["to", "too", "two"],
  ["way", "weigh"],
  ["where", "wear"],
  ["which", "witch"],
  ["would", "wood"]
];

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
  manual: document.querySelector("#manual-answer"),
  debugLog: document.querySelector("#debug-log"),
  clearDebugLog: document.querySelector("#clear-debug-log"),
  copyDebugLog: document.querySelector("#copy-debug-log"),
  gate: document.querySelector("#microphone-gate"),
  lesson: document.querySelector("#lesson"),
  checkMicrophone: document.querySelector("#check-microphone"),
  checkMicrophoneLabel: document.querySelector("#check-microphone-label"),
  microphoneStatus: document.querySelector("#microphone-status"),
  openDirectly: document.querySelector("#open-directly"),
  continueWithoutMicrophone: document.querySelector("#continue-without-microphone")
};

let levels = [];
let words = [];
let progress = loadProgress();
let attempts = 0;
let recognizing = false;
let recognition = null;
let SpeechRecognitionAPI = null;
let advanceTimer = null;
let microphoneReady = false;
let checkingMicrophone = false;
let startingRecognition = false;
let pendingTranscript = "";
let pendingTranscripts = [];
let recognitionErrorOccurred = false;
let listenNumber = 0;
const debugEntries = [];

function logDebug(message, data) {
  const timestamp = new Date().toLocaleTimeString();
  const details = data === undefined ? "" : ` ${JSON.stringify(data)}`;
  debugEntries.push(`[${timestamp}] ${message}${details}`);
  if (debugEntries.length > 100) debugEntries.shift();
  elements.debugLog.textContent = debugEntries.join("\n");
  elements.debugLog.scrollTop = elements.debugLog.scrollHeight;
}

function getRecognitionResults(event) {
  return Array.from(event.results || []).map((result, index) => ({
    index,
    isFinal: result.isFinal,
    alternatives: Array.from(result).map(alternative => ({
      transcript: alternative.transcript,
      confidence: alternative.confidence
    }))
  }));
}

function loadProgress() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    return {
      completed: Array.isArray(saved.completed) ? saved.completed.filter(word => typeof word === "string") : [],
      skipped: Array.isArray(saved.skipped) ? saved.skipped.filter(word => typeof word === "string") : [],
      streak: Number.isInteger(saved.streak) && saved.streak >= 0 ? saved.streak : 0
    };
  } catch (error) {
    console.warn("Could not load saved reading progress.", error);
    return { completed: [], skipped: [], streak: 0 };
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
  return words.find(item => !progress.completed.includes(item.id) && !progress.skipped.includes(item.id)) || words[words.length - 1];
}

function currentLevelWords(level) {
  return words.filter(item => item.level === level);
}

function shuffle(items) {
  for (let index = items.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [items[index], items[swapIndex]] = [items[swapIndex], items[index]];
  }
  return items;
}

function parseWordList(csv) {
  const rows = csv.trim().split(/\r?\n/).map(line => {
    const cells = [];
    let cell = "";
    let quoted = false;
    for (let index = 0; index < line.length; index += 1) {
      const character = line[index];
      if (character === '"') {
        if (quoted && line[index + 1] === '"') {
          cell += '"';
          index += 1;
        } else {
          quoted = !quoted;
        }
      } else if (character === "," && !quoted) {
        cells.push(cell);
        cell = "";
      } else {
        cell += character;
      }
    }
    if (quoted) throw new Error("The word list contains an unterminated quoted field.");
    cells.push(cell);
    return cells;
  });
  const [header, ...entries] = rows;
  const expectedHeader = ["set_number", "set_title", "word_order", "word"];
  if (!header || header.length !== expectedHeader.length || header.some((cell, index) => cell !== expectedHeader[index])) {
    throw new Error("The word list has an invalid CSV header.");
  }

  const sets = new Map();
  for (const [setNumberText, title, wordOrderText, word] of entries) {
    const setNumber = Number(setNumberText);
    const wordOrder = Number(wordOrderText);
    if (!Number.isInteger(setNumber) || setNumber < 1 || !title || !Number.isInteger(wordOrder) || wordOrder < 1 || !word) {
      throw new Error("The word list contains an invalid entry.");
    }
    let set = sets.get(setNumber);
    if (!set) {
      set = { level: setNumber, title, words: [] };
      sets.set(setNumber, set);
    } else if (set.title !== title) {
      throw new Error(`Set ${setNumber} has inconsistent titles.`);
    }
    const id = `set-${setNumber}-word-${wordOrder}`;
    if (set.words.some(item => item.id === id)) {
      throw new Error(`Set ${setNumber} contains a duplicate word order.`);
    }
    set.words.push({ id, word, order: wordOrder });
  }

  if (!sets.size) throw new Error("The word list is empty.");
  return [...sets.values()]
    .sort((first, second) => first.level - second.level)
    .map(set => ({ ...set, words: set.words.sort((first, second) => first.order - second.order) }));
}

function render() {
  if (!words.length) return;
  const current = getCurrentWord();
  const levelWords = currentLevelWords(current.level);
  const completedInLevel = levelWords.filter(item => progress.completed.includes(item.id) || progress.skipped.includes(item.id)).length;
  const levelProgress = Math.round((completedInLevel / levelWords.length) * 100);
  const allComplete = progress.completed.length + progress.skipped.length >= words.length;

  elements.level.textContent = `Set ${current.level}`;
  elements.progress.style.width = `${levelProgress}%`;
  elements.progressTrack.setAttribute("aria-valuenow", String(levelProgress));
  elements.progressCaption.textContent = allComplete
    ? "You practiced every word in the garden!"
    : `${current.title} · ${completedInLevel} of ${levelWords.length} words`;
  elements.word.textContent = allComplete ? "Yay!" : current.word;
  elements.emoji.textContent = wordEmojis[(progress.completed.length + current.level) % wordEmojis.length];
  elements.count.textContent = allComplete
    ? `${words.length} words practiced!`
    : `Word ${progress.completed.length + progress.skipped.length + 1} of ${words.length}`;
  elements.stars.textContent = String(progress.completed.length);
  elements.streak.textContent = String(progress.streak);
  elements.mic.disabled = allComplete || !SpeechRecognitionAPI || !microphoneReady;
  elements.micLabel.textContent = allComplete ? "Garden complete!" : !SpeechRecognitionAPI ? "Voice unavailable" : !microphoneReady ? "Microphone off" : "Tap to read aloud";
  elements.hear.disabled = allComplete;
  if (allComplete) setStatus("Wonderful practice! Start over to play again.");
}

function setStatus(message) {
  elements.status.textContent = message;
}

function setMicrophoneStatus(message) {
  elements.microphoneStatus.textContent = message;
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
  return answer.toLocaleLowerCase().replace(/[^\p{L}]/gu, "");
}

function matchesWord(answer, word) {
  const heard = cleanAnswer(answer);
  const expected = cleanAnswer(word);
  const homophones = homophoneGroups.find(group => group.includes(expected)) || [expected];
  if (heard === expected || homophones.includes(heard)) return true;

  const heardWords = answer.toLocaleLowerCase().match(/\p{L}+/gu) || [];
  for (let start = 0; start < heardWords.length; start += 1) {
    let joined = "";
    for (let end = start; end < Math.min(start + 3, heardWords.length); end += 1) {
      joined += cleanAnswer(heardWords[end]);
      if (joined === expected || homophones.includes(joined)) return true;
    }
  }
  return false;
}

function checkAnswer(answer) {
  if (!answer || progress.completed.length + progress.skipped.length >= words.length || advanceTimer) return;
  const current = getCurrentWord();
  if (matchesWord(answer, current.word)) {
    celebrate();
    progress.completed.push(current.id);
    progress.streak += 1;
    saveProgress();
    const message = praiseMessages[Math.floor(Math.random() * praiseMessages.length)];
    const feedback = `I heard “${answer}”. ${message}`;
    setStatus(feedback);
    speak(feedback, { rate: 1 });
    scheduleNextWord(1700);
    return;
  }

  attempts += 1;
  progress.streak = 0;
  saveProgress();
  if (attempts >= 3) {
    skipCurrentWord(answer);
  } else {
    setStatus(`I heard “${answer}”. ${attempts === 1 ? "Good try! Listen to the word, then try again." : "You’re getting closer! Listen one more time."}`);
    speak(`Listen carefully. ${current.word}.`, { rate: attempts === 1 ? 0.68 : 0.76 });
  }
  renderStats();
}

function renderStats() {
  elements.stars.textContent = String(progress.completed.length);
  elements.streak.textContent = String(progress.streak);
}

function scheduleNextWord(delay = 1700) {
  advanceTimer = window.setTimeout(() => {
    advanceTimer = null;
    attempts = 0;
    elements.input.value = "";
    render();
    if (progress.completed.length + progress.skipped.length < words.length) {
      setStatus("Say the word when you’re ready!");
    }
  }, delay);
}

function skipCurrentWord(heardAnswer = "") {
  const current = getCurrentWord();
  if (!progress.skipped.includes(current.id)) progress.skipped.push(current.id);
  progress.streak = 0;
  saveProgress();
  const heard = heardAnswer ? `I heard “${heardAnswer}”. ` : "I heard no words. ";
  const feedback = `${heard}The word was “${current.word}”. Let’s try the next one!`;
  setStatus(feedback);
  speak(feedback, { rate: 0.9 });
  scheduleNextWord(2200);
}

function handleUnrecognizedInput(message, heardAnswer = "") {
  attempts += 1;
  progress.streak = 0;
  saveProgress();
  renderStats();
  if (attempts >= 3) {
    skipCurrentWord(heardAnswer);
    return;
  }
  const heard = heardAnswer ? `I heard “${heardAnswer}”. ` : "I heard no words. ";
  const feedback = `${heard}${message} Try again (${attempts} of 3).`;
  setStatus(feedback);
  speak(feedback, { rate: 0.9 });
}

function hearWord() {
  const current = getCurrentWord();
  setStatus("Listen carefully!");
  speak(current.word, { rate: 0.72, onEnd: () => setStatus("Now you try!") });
}

async function startListening() {
  if (!SpeechRecognitionAPI || recognizing || startingRecognition || advanceTimer || elements.mic.disabled) return;
  const currentListen = ++listenNumber;
  startingRecognition = true;
  elements.mic.disabled = true;
  elements.micLabel.textContent = "Checking microphone…";
  setStatus("Checking the microphone, then listening…");
  logDebug(`Listen #${currentListen}: microphone request started.`);
  let activeRecognition;
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const audioTracks = stream.getAudioTracks();
    logDebug(`Listen #${currentListen}: microphone access granted.`, {
      audioTracks: audioTracks.length,
      tracks: audioTracks.map(track => ({ readyState: track.readyState, settings: track.getSettings?.() }))
    });
    stream.getTracks().forEach(track => track.stop());
    logDebug(`Listen #${currentListen}: temporary microphone stream stopped.`);

    activeRecognition = new SpeechRecognitionAPI();
    recognition = activeRecognition;
    configureRecognition(activeRecognition);
    window.speechSynthesis?.cancel();
    logDebug(`Listen #${currentListen}: recognition.start() called.`, {
      lang: activeRecognition.lang,
      interimResults: activeRecognition.interimResults,
      maxAlternatives: activeRecognition.maxAlternatives,
      continuous: activeRecognition.continuous
    });
    activeRecognition.start();
  } catch (error) {
    console.warn("Could not start voice recognition.", error.name, error.message);
    logDebug(`Listen #${currentListen}: microphone/recognition start failed.`, {
      name: error.name,
      message: error.message
    });
    if (activeRecognition) disposeRecognition(activeRecognition);
    elements.manual.classList.add("is-visible");
    const message = error.name === "NotAllowedError" || error.name === "PermissionDeniedError"
      ? "Chrome blocked microphone access. Allow it in this site’s settings, then try again."
      : microphoneErrorMessage(error);
    setStatus(message);
    speak(message, { rate: 0.9 });
  } finally {
    startingRecognition = false;
    if (!activeRecognition) {
      elements.mic.disabled = progress.completed.length + progress.skipped.length >= words.length || !SpeechRecognitionAPI || !microphoneReady;
      if (!elements.mic.disabled) elements.micLabel.textContent = "Tap to read aloud";
    }
  }
}

function disposeRecognition(activeRecognition) {
  if (recognition !== activeRecognition) return;
  activeRecognition.onstart = null;
  activeRecognition.onresult = null;
  activeRecognition.onerror = null;
  activeRecognition.onnomatch = null;
  activeRecognition.onend = null;
  recognition = null;
  recognizing = false;
  elements.mic.classList.remove("is-listening");
  elements.mic.disabled = progress.completed.length + progress.skipped.length >= words.length || !SpeechRecognitionAPI || !microphoneReady || Boolean(advanceTimer);
  if (!elements.mic.disabled) elements.micLabel.textContent = "Tap to read aloud";
}

function microphoneErrorMessage(error) {
  if (!window.isSecureContext) {
    return "Microphone access needs a secure connection. Open this app on localhost or HTTPS.";
  }
  if (!navigator.mediaDevices?.getUserMedia) {
    return "This page cannot access a microphone. Open it directly in Chrome using HTTPS or localhost, not inside an embedded preview.";
  }
  const messages = {
    NotAllowedError: "Chrome blocked microphone access. Tap the site controls icon beside the address bar, open Permissions, and set Microphone to Allow. Also check Android Settings > Apps > Chrome > Permissions > Microphone. Then reload and try again. If this is an embedded preview, open the app in a new tab.",
    PermissionDeniedError: "Chrome blocked microphone access. Tap the site controls icon beside the address bar, open Permissions, and set Microphone to Allow. Also check Android Settings > Apps > Chrome > Permissions > Microphone. Then reload and try again. If this is an embedded preview, open the app in a new tab.",
    NotFoundError: "I couldn’t find a microphone. Connect one, or continue without a microphone.",
    DevicesNotFoundError: "I couldn’t find a microphone. Connect one, or continue without a microphone.",
    NotReadableError: "The microphone is busy or unavailable. Check that another app isn’t using it.",
    TrackStartError: "The microphone is busy or unavailable. Check that another app isn’t using it."
  };
  return messages[error.name] || "I couldn’t access the microphone. Check its connection and permission, then try again.";
}

function beginLesson(hasMicrophone) {
  microphoneReady = hasMicrophone;
  elements.gate.hidden = true;
  elements.lesson.hidden = false;
  render();
  if (!hasMicrophone) {
    elements.manual.classList.add("is-visible");
    setStatus("Voice input is off. Type your answer below.");
  } else if (SpeechRecognitionAPI) {
    setStatus("Microphone ready! Say the word when you’re ready.");
  } else {
    setStatus("This browser can’t listen for words. Type your answer below.");
  }
}

async function checkMicrophone() {
  if (checkingMicrophone || !words.length) return;
  checkingMicrophone = true;
  elements.checkMicrophone.disabled = true;
  elements.checkMicrophoneLabel.textContent = "Checking microphone…";
  elements.continueWithoutMicrophone.hidden = true;
  setMicrophoneStatus("Waiting for Chrome to ask for microphone permission…");

  try {
    if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) {
      const error = new Error(microphoneErrorMessage({ name: "NotSupportedError" }));
      error.name = "MicrophoneUnavailableError";
      throw error;
    }
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    stream.getTracks().forEach(track => track.stop());
    setupRecognition();
    beginLesson(true);
  } catch (error) {
    const message = error.name === "MicrophoneUnavailableError" ? error.message : microphoneErrorMessage(error);
    setMicrophoneStatus(message);
    elements.continueWithoutMicrophone.hidden = false;
    const spokenMessage = error.name === "NotAllowedError" || error.name === "PermissionDeniedError"
      ? "Microphone access is blocked. Check Chrome’s microphone permission, then try again."
      : message;
    speak(spokenMessage, { rate: 0.9 });
  } finally {
    checkingMicrophone = false;
    elements.checkMicrophone.disabled = false;
    elements.checkMicrophoneLabel.textContent = "Try microphone again";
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

  SpeechRecognitionAPI = SpeechRecognition;
}

function configureRecognition(activeRecognition) {
  const currentListen = listenNumber;
  activeRecognition.lang = "en-US";
  activeRecognition.interimResults = true;
  activeRecognition.maxAlternatives = 1;
  activeRecognition.continuous = false;
  activeRecognition.onstart = () => {
    recognizing = true;
    logDebug(`Listen #${currentListen}: onstart received.`);
    elements.mic.disabled = true;
    pendingTranscript = "";
    pendingTranscripts = [];
    recognitionErrorOccurred = false;
    elements.mic.classList.add("is-listening");
    elements.micLabel.textContent = "Listening…";
    setStatus("I’m listening. Say the word!");
  };
  activeRecognition.onresult = event => {
    const results = Array.from(event.results);
    pendingTranscript = results.map(result => result[0].transcript).join(" ").trim();
    pendingTranscripts = [pendingTranscript];
    if (results.length === 1) {
      pendingTranscripts.push(...Array.from(results[0], alternative => alternative.transcript));
    }
    logDebug(`Listen #${currentListen}: onresult received.`, {
      resultIndex: event.resultIndex,
      results: getRecognitionResults(event)
    });
    if (pendingTranscript) setStatus(`I heard “${pendingTranscript}”.`);
  };
  activeRecognition.onerror = event => {
    const messages = {
      "not-allowed": "Microphone access is off. Check your browser settings, or type your answer.",
      "service-not-allowed": "Voice listening is blocked by the browser. Check its permissions, or type your answer.",
      "no-speech": "I didn’t hear you. Try again when you’re ready!",
      "audio-capture": "I can’t find a microphone. You can type your answer instead.",
      "network": "The browser’s voice service couldn’t connect. Check your internet, or type your answer."
    };
    recognitionErrorOccurred = true;
    console.warn("Speech recognition error.", event.error);
    logDebug(`Listen #${currentListen}: onerror received.`, {
      error: event.error,
      message: event.message || ""
    });
    elements.manual.classList.add("is-visible");
    const message = messages[event.error] || `Speech recognition stopped (${event.error}). Try again or type your answer.`;
    if (event.error === "no-speech") {
      handleUnrecognizedInput("Chrome ended listening without returning a transcript.");
    } else {
      setStatus(message);
      speak(message, { rate: 0.9 });
    }
  };
  activeRecognition.onnomatch = event => {
    recognitionErrorOccurred = true;
    logDebug(`Listen #${currentListen}: onnomatch received.`, {
      results: getRecognitionResults(event)
    });
    elements.manual.classList.add("is-visible");
    const transcript = Array.from(event.results || [])
      .map(result => result[0]?.transcript || "")
      .filter(Boolean)
      .join(" ")
      .trim();
    handleUnrecognizedInput("I couldn’t make out that word.", transcript);
  };
  activeRecognition.onend = () => {
    if (recognition !== activeRecognition) return;
    logDebug(`Listen #${currentListen}: onend received.`, {
      transcript: pendingTranscript,
      recognitionErrorOccurred
    });
    if (pendingTranscript) {
      const currentWord = getCurrentWord().word.toLocaleLowerCase();
      const answer = pendingTranscripts.find(transcript => matchesWord(transcript, currentWord)) || pendingTranscript;
      pendingTranscript = "";
      pendingTranscripts = [];
      checkAnswer(answer);
    } else if (!recognitionErrorOccurred) {
      handleUnrecognizedInput("I didn’t hear you.");
    }
    disposeRecognition(activeRecognition);
  };
}

async function startApp() {
  try {
    if (window.self !== window.top) {
      elements.openDirectly.href = window.location.href;
      elements.openDirectly.hidden = false;
    }
    const response = await fetch("./word_lists.csv");
    if (!response.ok) throw new Error(`Could not load words (${response.status}).`);
    levels = parseWordList(await response.text());
    words = levels.flatMap(level => shuffle([...level.words]).map(item => ({ ...item, level: level.level, title: level.title })));
    if (!words.length) throw new Error("The word list does not contain any words.");
    const migrateProgress = saved => [...new Set(saved.flatMap(value => {
      if (words.some(item => item.id === value)) return [value];
      return words.filter(item => item.word === value).map(item => item.id);
    }))];
    progress.completed = migrateProgress(progress.completed);
    progress.skipped = migrateProgress(progress.skipped).filter(id => !progress.completed.includes(id));
  } catch (error) {
    console.error("Could not start Word Garden.", error);
    setMicrophoneStatus("Oops! I couldn’t load the word garden. Please refresh the page.");
    elements.checkMicrophone.disabled = true;
  }
}

elements.checkMicrophone.addEventListener("click", checkMicrophone);
elements.continueWithoutMicrophone.addEventListener("click", () => beginLesson(false));
elements.mic.addEventListener("click", startListening);
elements.clearDebugLog.addEventListener("click", () => {
  debugEntries.length = 0;
  elements.debugLog.textContent = "Log cleared.";
});
elements.copyDebugLog.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(debugEntries.join("\n"));
    setStatus("Speech debug log copied.");
  } catch (error) {
    console.warn("Could not copy speech debug log.", error);
    setStatus("Could not copy the log. Select and copy the text in the debug panel.");
  }
});
elements.hear.addEventListener("click", hearWord);
elements.submit.addEventListener("click", () => {
  checkAnswer(elements.input.value);
  elements.input.focus();
});
elements.input.addEventListener("keydown", event => {
  if (event.key === "Enter") elements.submit.click();
});
elements.reset.addEventListener("click", () => {
  if (!progress.completed.length && !progress.skipped.length && !progress.streak) return;
  if (!window.confirm("Start your garden over? Your saved stars will be cleared.")) return;
  progress = { completed: [], skipped: [], streak: 0 };
  attempts = 0;
  saveProgress();
  render();
  setStatus("Fresh start! Say the word when you’re ready.");
});
window.addEventListener("beforeunload", () => window.speechSynthesis?.cancel());

startApp();
