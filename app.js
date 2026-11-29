const STORAGE_KEY = "word-garden-practice-v1";
const pictureByWord = {
  I: "👤", dad: "👨", mum: "👩", mummy: "👩", daddy: "👨", brother: "👦",
  sister: "👧", teacher: "🧑‍🏫", friend: "🧑‍🤝‍🧑", boy: "👦", girl: "👧",
  baby: "👶", man: "👨", woman: "👩", home: "🏠", house: "🏠", school: "🏫",
  park: "🏞️", shop: "🏪", garden: "🌷", class: "🏫", bus: "🚌", car: "🚗",
  bike: "🚲", train: "🚆", bed: "🛏️", bag: "🎒", toy: "🧸", table: "🪑",
  chair: "🪑", door: "🚪", window: "🪟", floor: "🪵", food: "🍽️", water: "💧",
  hand: "✋", eye: "👁️", face: "🙂", run: "🏃", walk: "🚶", jump: "🤸",
  hop: "🐇", skip: "🦘", sit: "🪑", stand: "🧍", eat: "🍽️", drink: "🥤",
  sleep: "😴", read: "📖", write: "✍️", draw: "🎨", sing: "🎤", clap: "👏",
  help: "🆘", make: "🛠️", play: "🎮", say: "💬", cry: "😢", smile: "😊",
  laugh: "😄", look: "👀", see: "👀", come: "👋", go: "➡️", put: "📥",
  take: "🤲", find: "🔎", give: "🎁", open: "📂", close: "📁", cut: "✂️",
  wash: "🧼", clean: "🧹", build: "🧱", happy: "😊", sad: "😢", angry: "😠",
  afraid: "😨", brave: "🦁", tired: "🥱", sleepy: "😴", hungry: "🤤",
  thirsty: "🥤", hot: "🥵", cold: "🥶", wet: "💧", dry: "☀️", dirty: "🟤",
  nice: "🌷", funny: "😂", tall: "🦒", short: "📏", fat: "🐘", thin: "🪶",
  good: "👍", bad: "👎", fast: "⚡", slow: "🐢", big: "🐘", small: "🐭",
  loud: "📢", quiet: "🤫", beautiful: "🌸", kind: "💛", mean: "😠",
  sweet: "🍬", hard: "🪨", soft: "🧸", what: "❓", where: "📍", who: "👤",
  when: "🕒", why: "❔", how: "💭", after: "➡️", before: "⬅️", because: "💡",
  too: "➕", very: "✨", now: "⏰", out: "🚪", into: "📥", under: "⬇️",
  over: "⬆️", near: "📍", far: "🗺️", some: "🧺", any: "🎲", many: "👥",
  much: "📦", more: "➕", every: "🌍", each: "👤", one: "1️⃣", two: "2️⃣",
  three: "3️⃣", four: "4️⃣", five: "5️⃣", six: "6️⃣", seven: "7️⃣",
  eight: "8️⃣", nine: "9️⃣", ten: "🔟", red: "🔴", blue: "🔵", green: "🟢",
  yellow: "🟡", black: "⚫", white: "⚪", pink: "🩷", orange: "🟠",
  purple: "🟣", brown: "🟤", day: "🌞", night: "🌙", morning: "🌅",
  afternoon: "☀️", evening: "🌆", today: "📅", tomorrow: "➡️",
  yesterday: "⬅️", soon: "⏳", later: "🕒", again: "🔁", always: "♾️",
  never: "🚫", book: "📚", pen: "🖊️", pencil: "✏️", paper: "📄",
  crayon: "🖍️", ruler: "📏", eraser: "🧽", desk: "🪑", board: "🟩",
  playground: "🛝", ball: "⚽", game: "🎲", story: "📖", song: "🎵",
  dance: "💃", art: "🎨", music: "🎶", PE: "🏃", computer: "💻",
  classroom: "🏫", library: "📚", canteen: "🍽️", toilet: "🚽", went: "🚶",
  will: "➡️", would: "💭", could: "💡", should: "☝️", must: "❗",
  were: "👥", had: "🤲", been: "✅", down: "⬇️", back: "↩️", away: "👋",
  together: "🧑‍🤝‍🧑", around: "🔄", across: "↔️", behind: "👀",
  inside: "🏠", outside: "🌳", looked: "👀", called: "📞", asked: "❓",
  made: "🛠️", liked: "💛", wanted: "⭐", need: "🆘", enjoyed: "😊"
};

const elements = {
  notice: document.querySelector("#notice"),
  appError: document.querySelector("#app-error"),
  appErrorMessage: document.querySelector("#app-error-message"),
  readerScreen: document.querySelector("#reader-screen"),
  readerHeading: document.querySelector("#reader-heading"),
  readerIntro: document.querySelector("#reader-intro"),
  readerList: document.querySelector("#reader-list"),
  includePictures: document.querySelector("#include-pictures"),
  readerForm: document.querySelector("#reader-form"),
  readerFormHeading: document.querySelector("#reader-form-heading"),
  readerName: document.querySelector("#reader-name"),
  readerError: document.querySelector("#reader-error"),
  saveReader: document.querySelector("#save-reader"),
  cancelEdit: document.querySelector("#cancel-edit"),
  setScreen: document.querySelector("#set-screen"),
  readerGreeting: document.querySelector("#reader-greeting"),
  editReader: document.querySelector("#edit-reader"),
  setList: document.querySelector("#set-list"),
  modePicker: document.querySelector("#mode-picker"),
  modeSetNumber: document.querySelector("#mode-set-number"),
  modeHeading: document.querySelector("#mode-heading"),
  wholeSetButton: document.querySelector("#whole-set-button"),
  practiceMoreSetButton: document.querySelector("#practice-more-set-button"),
  practiceMoreHelp: document.querySelector("#practice-more-help"),
  practiceScreen: document.querySelector("#practice-screen"),
  changeReader: document.querySelector("#change-reader"),
  editReaderPractice: document.querySelector("#edit-reader-practice"),
  backToSets: document.querySelector("#back-to-sets"),
  setNumber: document.querySelector("#set-number"),
  practiceHeading: document.querySelector("#practice-heading"),
  progressTrack: document.querySelector(".progress-track"),
  progressFill: document.querySelector("#progress-fill"),
  setProgress: document.querySelector("#set-progress"),
  wordCard: document.querySelector("#word-card"),
  wordPicture: document.querySelector("#word-picture"),
  word: document.querySelector("#word-display"),
  correctCount: document.querySelector("#correct-count"),
  practiceMoreCount: document.querySelector("#practice-more-count"),
  answerArea: document.querySelector("#answer-area"),
  correctButton: document.querySelector("#correct-button"),
  practiceMoreButton: document.querySelector("#practice-more-button"),
  masteredPanel: document.querySelector("#mastered-panel"),
  masteredMessage: document.querySelector("#mastered-message"),
  retrySet: document.querySelector("#retry-set"),
  masteredChooseSet: document.querySelector("#mastered-choose-set"),
  roundCompletePanel: document.querySelector("#round-complete-panel"),
  roundCompleteChooseSet: document.querySelector("#round-complete-choose-set"),
  wordProgressList: document.querySelector("#word-progress-list")
};

let sets = [];
let state = loadState();
let activeSetId = null;
let currentWordId = null;
let activeMode = "whole";
let sessionWordIds = [];
let editingReaderId = null;

function isObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    const readers = Array.isArray(saved.readers)
      ? saved.readers
        .filter(reader => isObject(reader) && typeof reader.id === "string" && typeof reader.name === "string")
        .map(reader => ({ id: reader.id, name: reader.name.trim().slice(0, 40) }))
        .filter(reader => reader.id && reader.name)
      : [];
    const progress = {};
    if (isObject(saved.progress)) {
      for (const [readerId, readerProgress] of Object.entries(saved.progress)) {
        if (!isObject(readerProgress)) continue;
        progress[readerId] = {};
        for (const [setId, setProgress] of Object.entries(readerProgress)) {
          if (!isObject(setProgress)) continue;
          progress[readerId][setId] = {};
          for (const [wordId, counts] of Object.entries(setProgress)) {
            if (!isObject(counts)) continue;
            const correctCount = Number.isInteger(counts.correctCount) && counts.correctCount >= 0
              ? counts.correctCount
              : 0;
            const practiceMoreCount = Number.isInteger(counts.practiceMoreCount) && counts.practiceMoreCount >= 0
              ? counts.practiceMoreCount
              : 0;
            progress[readerId][setId][wordId] = { correctCount, practiceMoreCount };
          }
        }
      }
    }
    const activeReaderId = readers.some(reader => reader.id === saved.activeReaderId)
      ? saved.activeReaderId
      : null;
    return {
      readers,
      activeReaderId,
      includePictures: typeof saved.includePictures === "boolean" ? saved.includePictures : true,
      progress
    };
  } catch (error) {
    console.warn("Could not load saved word practice data.", error);
    return { readers: [], activeReaderId: null, includePictures: true, progress: {} };
  }
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch (error) {
    console.error("Could not save word practice data.", error);
    setNotice("Your changes could not be saved on this device.");
    return false;
  }
}

function setNotice(message) {
  elements.notice.textContent = message;
  elements.notice.hidden = !message;
}

function showScreen(screenName) {
  elements.readerScreen.hidden = screenName !== "reader";
  elements.setScreen.hidden = screenName !== "sets";
  elements.practiceScreen.hidden = screenName !== "practice";
  elements.appError.hidden = screenName !== "error";
  elements.changeReader.hidden = screenName === "reader" || screenName === "error";
}

function normalizeName(name) {
  return name.trim().toLocaleLowerCase();
}

function activeReader() {
  return state.readers.find(reader => reader.id === state.activeReaderId) || null;
}

function renderReaderScreen() {
  showScreen("reader");
  const isEditing = editingReaderId !== null;
  const readerBeingEdited = state.readers.find(reader => reader.id === editingReaderId);
  elements.readerHeading.textContent = isEditing ? "Edit learner name" : "Who’s practising today?";
  elements.includePictures.checked = state.includePictures;
  elements.readerIntro.textContent = isEditing
    ? "Changing the name keeps this learner’s saved progress."
    : state.readers.length
      ? "Choose a learner to continue, or add another learner."
      : "Enter a learner name to begin.";
  elements.readerList.replaceChildren();
  elements.readerList.hidden = isEditing || state.readers.length === 0;
  for (const reader of state.readers) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "reader-option";
    const name = document.createElement("strong");
    name.textContent = `Continue as ${reader.name}`;
    const detail = document.createElement("span");
    detail.textContent = "Progress is saved on this device";
    button.append(name, detail);
    button.addEventListener("click", () => selectReader(reader.id));
    elements.readerList.append(button);
  }
  elements.readerFormHeading.textContent = isEditing ? "Update name" : "Add a learner";
  elements.readerName.value = readerBeingEdited?.name || "";
  elements.saveReader.textContent = isEditing ? "Save name" : "Add learner";
  elements.cancelEdit.hidden = !isEditing;
  elements.readerError.hidden = true;
}

function renderSetChooser() {
  const reader = activeReader();
  if (!reader) {
    renderReaderScreen();
    return;
  }
  showScreen("sets");
  elements.modePicker.hidden = true;
  elements.readerGreeting.textContent = `${reader.name}!`;
  elements.setList.replaceChildren();
  for (const set of sets) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "set-option";
    button.setAttribute("aria-label", `Set ${set.id}: ${set.title}`);
    const setNumber = document.createElement("span");
    setNumber.className = "set-option-number";
    setNumber.textContent = `Set ${set.id}`;
    const title = document.createElement("strong");
    title.className = "set-option-title";
    title.textContent = set.title;
    const detail = document.createElement("span");
    detail.className = "set-option-detail";
    const summary = getSetSummary(reader.id, set);
    detail.textContent = `${summary.mastered} of ${set.words.length} words mastered`;
    button.append(setNumber, title, detail);
    button.addEventListener("click", () => chooseSet(set.id));
    elements.setList.append(button);
  }
}

function getWordCounts(readerId, setId, wordId) {
  return state.progress[readerId]?.[String(setId)]?.[wordId] || {
    correctCount: 0,
    practiceMoreCount: 0
  };
}

function getSetSummary(readerId, set) {
  const counts = set.words.map(word => getWordCounts(readerId, set.id, word.id));
  return {
    mastered: counts.filter(item => item.correctCount >= 1).length,
    words: counts.length
  };
}

function getPracticeCandidates(readerId, set, mode) {
  if (mode === "whole") return set.words;
  return set.words.filter(word => {
    const counts = getWordCounts(readerId, set.id, word.id);
    return counts.practiceMoreCount > 0 && counts.correctCount === 0;
  });
}

function chooseRandomWord(pool, previousWordId = null) {
  const choices = pool.length > 1
    ? pool.filter(word => word.id !== previousWordId)
    : pool;
  return choices[Math.floor(Math.random() * choices.length)];
}

function chooseSet(setId) {
  const set = sets.find(item => item.id === Number(setId));
  const reader = activeReader();
  if (!set || !reader) return;
  activeSetId = set.id;
  elements.modeSetNumber.textContent = `SET ${set.id}`;
  elements.modeHeading.textContent = set.title;
  const practiceMoreCount = getPracticeCandidates(reader.id, set, "practice-more").length;
  elements.practiceMoreSetButton.disabled = practiceMoreCount === 0;
  elements.practiceMoreHelp.textContent = practiceMoreCount
    ? `${practiceMoreCount} word${practiceMoreCount === 1 ? "" : "s"} marked Practice more and not yet marked Correct.`
    : "No words are waiting for more practice.";
  elements.modePicker.hidden = false;
  elements.modePicker.scrollIntoView?.({ behavior: "smooth", block: "nearest" });
}

function startSet(mode) {
  const set = sets.find(item => item.id === activeSetId);
  const reader = activeReader();
  if (!set || !reader || !["whole", "practice-more"].includes(mode)) return;
  activeMode = mode;
  sessionWordIds = getPracticeCandidates(reader.id, set, mode).map(word => word.id);
  currentWordId = chooseRandomWord(set.words.filter(word => sessionWordIds.includes(word.id)))?.id || null;
  setNotice("");
  renderPractice();
}

function renderWordProgress(readerId, set) {
  elements.wordProgressList.replaceChildren();
  for (const word of set.words) {
    const counts = getWordCounts(readerId, set.id, word.id);
    const item = document.createElement("li");
    const label = document.createElement("span");
    label.textContent = word.word;
    const value = document.createElement("span");
    value.textContent = `Correct ${counts.correctCount} · Practice more ${counts.practiceMoreCount}`;
    item.append(label, value);
    elements.wordProgressList.append(item);
  }
}

function renderPractice() {
  const reader = activeReader();
  const set = sets.find(item => item.id === activeSetId);
  if (!reader || !set) {
    renderSetChooser();
    return;
  }
  showScreen("practice");
  elements.setNumber.textContent = `SET ${set.id}`;
  elements.practiceHeading.textContent = set.title;

  const summary = getSetSummary(reader.id, set);
  const percentage = Math.round((summary.mastered / summary.words) * 100);
  elements.progressFill.style.width = `${percentage}%`;
  elements.progressTrack.setAttribute("aria-valuenow", String(percentage));
  elements.setProgress.textContent = `${summary.mastered} of ${summary.words} words mastered`;
  renderWordProgress(reader.id, set);

  const mastered = summary.mastered === summary.words;
  const pool = set.words.filter(word => sessionWordIds.includes(word.id));
  const roundComplete = pool.length === 0 && !mastered;
  elements.wordCard.hidden = mastered;
  elements.answerArea.hidden = mastered;
  elements.masteredPanel.hidden = !mastered;
  elements.roundCompletePanel.hidden = !roundComplete;
  if (mastered) {
    elements.masteredMessage.textContent = "You have mastered this set.";
    currentWordId = null;
    return;
  }
  if (roundComplete) {
    currentWordId = null;
    return;
  }

  let word = pool.find(item => item.id === currentWordId);
  if (!word) {
    word = chooseRandomWord(pool);
    currentWordId = word.id;
  }
  const counts = getWordCounts(reader.id, set.id, word.id);
  elements.word.textContent = word.word;
  elements.correctCount.textContent = String(counts.correctCount);
  elements.practiceMoreCount.textContent = String(counts.practiceMoreCount);
  const picture = state.includePictures ? pictureByWord[word.word] : null;
  elements.wordPicture.textContent = picture || "";
  elements.wordPicture.hidden = !picture;
}

function parseCsvRow(line) {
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
}

function parseWordSets(csv) {
  const lines = csv.replace(/^\uFEFF/, "").trim().split(/\r?\n/);
  const rows = lines.filter(line => line.trim()).map(parseCsvRow);
  const expectedHeader = ["set_number", "set_title", "word_order", "word"];
  const header = rows.shift();
  if (!header || header.length !== expectedHeader.length || header.some((cell, index) => cell !== expectedHeader[index])) {
    throw new Error("The word list has an invalid CSV header.");
  }

  const setsById = new Map();
  for (const row of rows) {
    if (row.length !== 4) throw new Error("The word list contains a row with an invalid number of columns.");
    const [setNumberText, title, wordOrderText, word] = row;
    const id = Number(setNumberText);
    const order = Number(wordOrderText);
    if (!Number.isInteger(id) || id < 1 || !title.trim() || !Number.isInteger(order) || order < 1 || !word.trim()) {
      throw new Error("The word list contains an invalid entry.");
    }
    let set = setsById.get(id);
    if (!set) {
      set = { id, title, words: [] };
      setsById.set(id, set);
    } else if (set.title !== title) {
      throw new Error(`Set ${id} has inconsistent titles.`);
    }
    if (set.words.some(item => item.id === String(order))) {
      throw new Error(`Set ${id} contains a duplicate word order.`);
    }
    set.words.push({ id: String(order), order, word });
  }

  if (!setsById.size) throw new Error("The word list is empty.");
  return [...setsById.values()]
    .sort((first, second) => first.id - second.id)
    .map(set => ({ ...set, words: set.words.sort((first, second) => first.order - second.order) }));
}

function showReaderError(message) {
  elements.readerError.textContent = message;
  elements.readerError.hidden = false;
}

function selectReader(readerId) {
  if (!state.readers.some(reader => reader.id === readerId)) return;
  state.activeReaderId = readerId;
  editingReaderId = null;
  if (saveState()) setNotice("");
  renderSetChooser();
}

function submitReaderName(event) {
  event.preventDefault();
  const name = elements.readerName.value.trim();
  if (!name) {
    showReaderError("Enter a learner name to continue.");
    elements.readerName.focus();
    return;
  }
  const normalizedName = normalizeName(name);
  if (editingReaderId) {
    const reader = state.readers.find(item => item.id === editingReaderId);
    const duplicate = state.readers.find(item => item.id !== editingReaderId && normalizeName(item.name) === normalizedName);
    if (duplicate) {
      showReaderError("That name is already in use. Choose the saved learner or enter a different name.");
      return;
    }
    if (!reader) {
      editingReaderId = null;
      renderReaderScreen();
      return;
    }
    reader.name = name.slice(0, 40);
    editingReaderId = null;
    if (saveState()) setNotice("");
    renderSetChooser();
    return;
  }

  const existingReader = state.readers.find(item => normalizeName(item.name) === normalizedName);
  if (existingReader) {
    selectReader(existingReader.id);
    return;
  }
  const id = globalThis.crypto?.randomUUID?.() || `reader-${Date.now()}-${Math.random().toString(36).slice(2)}`;
  state.readers.push({ id, name: name.slice(0, 40) });
  state.activeReaderId = id;
  if (saveState()) setNotice("");
  renderSetChooser();
}

function editActiveReader() {
  const reader = activeReader();
  if (!reader) return;
  editingReaderId = reader.id;
  renderReaderScreen();
  elements.readerName.focus();
}

function recordResponse(response) {
  const reader = activeReader();
  const set = sets.find(item => item.id === activeSetId);
  const word = set?.words.find(item => item.id === currentWordId);
  if (!reader || !set || !word) return;

  state.progress[reader.id] ||= {};
  state.progress[reader.id][String(set.id)] ||= {};
  const counts = state.progress[reader.id][String(set.id)][word.id] ||= {
    correctCount: 0,
    practiceMoreCount: 0
  };
  if (response === "correct") {
    counts.correctCount += 1;
    sessionWordIds = sessionWordIds.filter(id => id !== word.id);
  } else {
    counts.practiceMoreCount += 1;
  }
  const saved = saveState();

  const pool = set.words.filter(item => sessionWordIds.includes(item.id));
  currentWordId = pool.length ? chooseRandomWord(pool, word.id).id : null;
  renderPractice();
  if (saved) {
    setNotice(response === "correct" ? "Correct answer saved." : "Practice-more count saved.");
  }
}

function retrySet() {
  const reader = activeReader();
  const set = setForActive();
  if (!reader || !set) return;
  if (state.progress[reader.id]) {
    delete state.progress[reader.id][String(activeSetId)];
  }
  const saved = saveState();
  activeMode = "whole";
  sessionWordIds = set.words.map(word => word.id);
  currentWordId = chooseRandomWord(set.words)?.id || null;
  if (saved) setNotice("");
  renderPractice();
}

function setForActive() {
  return sets.find(item => item.id === activeSetId);
}

function goToSetChooser() {
  currentWordId = null;
  sessionWordIds = [];
  setNotice("");
  renderSetChooser();
}

elements.readerForm.addEventListener("submit", submitReaderName);
elements.cancelEdit.addEventListener("click", () => {
  editingReaderId = null;
  if (activeReader()) renderSetChooser();
  else renderReaderScreen();
});
elements.editReader.addEventListener("click", editActiveReader);
elements.editReaderPractice.addEventListener("click", editActiveReader);
elements.includePictures.addEventListener("change", () => {
  state.includePictures = elements.includePictures.checked;
  saveState();
});
elements.changeReader.addEventListener("click", () => {
  editingReaderId = null;
  setNotice("");
  renderReaderScreen();
});
elements.backToSets.addEventListener("click", goToSetChooser);
elements.wholeSetButton.addEventListener("click", () => startSet("whole"));
elements.practiceMoreSetButton.addEventListener("click", () => startSet("practice-more"));
elements.correctButton.addEventListener("click", () => recordResponse("correct"));
elements.practiceMoreButton.addEventListener("click", () => recordResponse("practice-more"));
elements.retrySet.addEventListener("click", retrySet);
elements.masteredChooseSet.addEventListener("click", goToSetChooser);
elements.roundCompleteChooseSet.addEventListener("click", goToSetChooser);

async function startApp() {
  try {
    const response = await fetch("./word_lists.csv");
    if (!response.ok) throw new Error(`Could not load word sets (${response.status}).`);
    sets = parseWordSets(await response.text());
    setNotice("");
    renderReaderScreen();
  } catch (error) {
    console.error("Could not start Word Garden.", error);
    setNotice("");
    showScreen("error");
    elements.appErrorMessage.textContent = "Please refresh the page. If the problem continues, check that word_lists.csv is available.";
  }
}

startApp();
