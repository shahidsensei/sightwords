const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const root = path.join(__dirname, "..");

class Element {
  constructor() {
    this.children = [];
    this.handlers = {};
    this.attributes = {};
    this.style = {};
    this.hidden = false;
    this.disabled = false;
    this.checked = false;
    this.value = "";
    this.textContent = "";
  }

  addEventListener(type, handler) {
    this.handlers[type] = handler;
  }

  append(...items) {
    this.children.push(...items);
  }

  replaceChildren(...items) {
    this.children = [...items];
  }

  setAttribute(name, value) {
    this.attributes[name] = value;
  }

  focus() {}

  scrollIntoView() {}
}

async function bootApp(storage = new Map()) {
  const elements = new Map();
  const app = fs.readFileSync(path.join(root, "app.js"), "utf8");
  const wordList = fs.readFileSync(path.join(root, "word_lists.csv"), "utf8");
  const deterministicMath = Object.create(Math);
  deterministicMath.random = () => 0;
  const context = {
    console,
    Math: deterministicMath,
    document: {
      querySelector(selector) {
        if (!elements.has(selector)) elements.set(selector, new Element());
        return elements.get(selector);
      },
      createElement() {
        return new Element();
      }
    },
    localStorage: {
      getItem(key) {
        return storage.get(key) || null;
      },
      setItem(key, value) {
        storage.set(key, value);
      }
    },
    fetch: async url => {
      assert.equal(url, "./word_lists.csv");
      return { ok: true, text: async () => wordList };
    },
    setTimeout
  };
  vm.createContext(context);
  vm.runInContext(`${app}
    globalThis.testHooks = {
      get state() { return state; },
      get sets() { return sets; },
      get activeSetId() { return activeSetId; },
      get currentWordId() { return currentWordId; },
      set currentWordId(value) { currentWordId = value; },
      get sessionWordIds() { return sessionWordIds; },
      getWordCounts,
      chooseSet,
      startSet,
      renderPractice,
      pictureByWord
    };`, context);
  await new Promise(resolve => setImmediate(resolve));
  return { elements, hooks: context.testHooks, storage };
}

function addReader(elements, name) {
  elements.get("#reader-name").value = name;
  elements.get("#reader-form").handlers.submit({ preventDefault() {} });
}

function chooseFirstSet(elements) {
  elements.get("#set-list").children[0].handlers.click();
}

test("loads all numbered sets and displays the selected title and picture preference", async () => {
  const { elements, hooks } = await bootApp();
  assert.equal(hooks.sets.length, 8);
  assert.equal(hooks.sets.reduce((sum, set) => sum + set.words.length, 0), 279);
  assert.equal(elements.get("#include-pictures").checked, true);

  addReader(elements, "Ava");
  chooseFirstSet(elements);
  assert.equal(elements.get("#mode-heading").textContent, "Core Sight Words");
  elements.get("#whole-set-button").handlers.click();

  assert.equal(elements.get("#set-number").textContent, "SET 1");
  assert.equal(elements.get("#practice-heading").textContent, "Core Sight Words");
  assert.equal(hooks.sessionWordIds.length, hooks.sets[0].words.length);
  assert.equal(hooks.currentWordId, "1");
  assert.equal(elements.get("#word-display").textContent, "I");
  assert.equal(elements.get("#word-picture").textContent, "👤");

  elements.get("#include-pictures").checked = false;
  elements.get("#include-pictures").handlers.change();
  assert.equal(hooks.state.includePictures, false);
  hooks.currentWordId = "1";
  hooks.renderPractice();
  assert.equal(elements.get("#word-picture").hidden, true);

  hooks.currentWordId = "4";
  hooks.renderPractice();
  assert.equal(elements.get("#word-display").textContent, "a");
  assert.equal(elements.get("#word-picture").hidden, true);
});

test("a correct answer leaves the current round; practice-more answers stay eligible", async () => {
  const { elements, hooks } = await bootApp();
  addReader(elements, "Ava");
  const reader = hooks.state.readers.find(item => item.name === "Ava");
  chooseFirstSet(elements);
  elements.get("#whole-set-button").handlers.click();

  assert.equal(elements.get("#progress-fill").style.width, "0%");
  assert.equal(elements.get(".progress-track").attributes["aria-valuenow"], "0");
  assert.equal(elements.get("#set-progress").textContent, "0 of 47 words mastered");

  const firstWordId = hooks.currentWordId;
  elements.get("#practice-more-button").handlers.click();
  assert.equal(hooks.getWordCounts(reader.id, 1, firstWordId).correctCount, 0);
  assert.equal(hooks.getWordCounts(reader.id, 1, firstWordId).practiceMoreCount, 1);
  assert.ok(hooks.sessionWordIds.includes(firstWordId));
  assert.notEqual(hooks.currentWordId, firstWordId);
  assert.equal(elements.get("#progress-fill").style.width, "0%");
  assert.equal(elements.get(".progress-track").attributes["aria-valuenow"], "0");

  const correctWordId = hooks.currentWordId;
  elements.get("#correct-button").handlers.click();
  assert.equal(hooks.getWordCounts(reader.id, 1, correctWordId).correctCount, 1);
  assert.equal(hooks.getWordCounts(reader.id, 1, correctWordId).practiceMoreCount, 0);
  assert.ok(!hooks.sessionWordIds.includes(correctWordId));
  assert.equal(hooks.getWordCounts(reader.id, 2, correctWordId).correctCount, 0);
  assert.equal(elements.get("#progress-fill").style.width, `${Math.round(100 / 47)}%`);
  assert.equal(elements.get(".progress-track").attributes["aria-valuenow"], String(Math.round(100 / 47)));
  assert.equal(elements.get("#set-progress").textContent, "1 of 47 words mastered");
  assert.equal(elements.get("#word-progress-list").children.find(item => item.children[0].textContent === hooks.sets[0].words.find(word => word.id === correctWordId).word).children[1].textContent, "Mastered");
});

test("the interface does not display per-word correct or practice-more counts", async () => {
  const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
  const { elements, hooks } = await bootApp();
  addReader(elements, "Ava");
  chooseFirstSet(elements);
  elements.get("#whole-set-button").handlers.click();
  hooks.renderPractice();

  assert.doesNotMatch(html, /id="correct-count"|id="practice-more-count"/);
  assert.equal(elements.get("#word-card").children.some(item => item.className === "word-counts"), false);
  assert.equal(elements.get("#word-progress-list").children[0].children[1].textContent, "Needs practice");
});

test("Practice more mode contains only previously flagged, not-yet-correct words", async () => {
  const { elements, hooks } = await bootApp();
  addReader(elements, "Ava");
  const reader = hooks.state.readers.find(item => item.name === "Ava");
  chooseFirstSet(elements);
  elements.get("#whole-set-button").handlers.click();

  const flaggedWordId = hooks.currentWordId;
  elements.get("#practice-more-button").handlers.click();
  const learnedWordId = hooks.currentWordId;
  elements.get("#correct-button").handlers.click();
  elements.get("#back-to-sets").handlers.click();
  chooseFirstSet(elements);

  assert.equal(elements.get("#practice-more-set-button").disabled, false);
  elements.get("#practice-more-set-button").handlers.click();
  assert.deepEqual([...hooks.sessionWordIds], [flaggedWordId]);
  assert.equal(hooks.currentWordId, flaggedWordId);

  elements.get("#correct-button").handlers.click();
  assert.equal(hooks.getWordCounts(reader.id, 1, flaggedWordId).correctCount, 1);
  assert.equal(hooks.getWordCounts(reader.id, 1, learnedWordId).correctCount, 1);
  assert.equal(elements.get("#round-complete-panel").hidden, false);
});

test("mastery begins at one correct response and retry resets only the chosen set", async () => {
  const { elements, hooks } = await bootApp();
  addReader(elements, "Ava");
  const reader = hooks.state.readers.find(item => item.name === "Ava");
  const set = hooks.sets[0];
  const lastWord = set.words.at(-1);
  hooks.state.progress[reader.id] = {
    "1": Object.fromEntries(set.words.map(word => [word.id, {
      correctCount: word.id === lastWord.id ? 0 : 1,
      practiceMoreCount: 2
    }])),
    "2": { "1": { correctCount: 1, practiceMoreCount: 7 } }
  };

  chooseFirstSet(elements);
  elements.get("#whole-set-button").handlers.click();
  hooks.currentWordId = lastWord.id;
  hooks.renderPractice();
  elements.get("#correct-button").handlers.click();

  assert.equal(elements.get("#mastered-panel").hidden, false);
  assert.equal(elements.get("#mastered-message").textContent, "You have mastered this set.");
  assert.equal(hooks.getWordCounts(reader.id, 1, lastWord.id).correctCount, 1);

  elements.get("#retry-set").handlers.click();
  assert.equal(hooks.getWordCounts(reader.id, 1, lastWord.id).correctCount, 0);
  assert.equal(hooks.getWordCounts(reader.id, 2, "1").correctCount, 1);
});

test("learner counts are isolated, names can change, and preferences persist locally", async () => {
  const storage = new Map();
  const { elements, hooks } = await bootApp(storage);
  addReader(elements, "Ava");
  const ava = hooks.state.readers.find(reader => reader.name === "Ava");
  chooseFirstSet(elements);
  elements.get("#whole-set-button").handlers.click();
  const wordId = hooks.currentWordId;
  elements.get("#correct-button").handlers.click();

  elements.get("#include-pictures").checked = false;
  elements.get("#include-pictures").handlers.change();
  assert.equal(hooks.state.includePictures, false);

  elements.get("#change-reader").handlers.click();
  addReader(elements, "Bo");
  const bo = hooks.state.readers.find(reader => reader.name === "Bo");
  assert.equal(hooks.getWordCounts(bo.id, 1, wordId).correctCount, 0);

  elements.get("#change-reader").handlers.click();
  elements.get("#reader-list").children
    .find(button => button.children[0].textContent === "Continue as Ava")
    .handlers.click();
  elements.get("#edit-reader").handlers.click();
  elements.get("#reader-name").value = "Ava Lee";
  elements.get("#reader-form").handlers.submit({ preventDefault() {} });

  assert.equal(hooks.state.readers.find(reader => reader.id === ava.id).name, "Ava Lee");
  assert.equal(hooks.getWordCounts(ava.id, 1, wordId).correctCount, 1);
  const saved = JSON.parse(storage.get("word-garden-practice-v1"));
  assert.equal(saved.progress[ava.id]["1"][wordId].correctCount, 1);
  assert.equal(saved.includePictures, false);
});
