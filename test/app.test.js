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
}

async function bootApp(storage = new Map()) {
  const elements = new Map();
  const app = fs.readFileSync(path.join(root, "app.js"), "utf8");
  const wordList = fs.readFileSync(path.join(root, "word_lists.csv"), "utf8");
  const context = {
    console,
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
      getWordCounts,
      startSet
    };`, context);
  await new Promise(resolve => setImmediate(resolve));
  return {
    elements,
    hooks: context.testHooks,
    storage
  };
}

function addReader(elements, name) {
  elements.get("#reader-name").value = name;
  elements.get("#reader-form").handlers.submit({ preventDefault() {} });
}

test("loads all numbered sets and displays the selected set title", async () => {
  const { elements, hooks } = await bootApp();
  assert.equal(hooks.sets.length, 8);
  assert.equal(hooks.sets.reduce((sum, set) => sum + set.words.length, 0), 279);

  addReader(elements, "Ava");
  elements.get("#set-list").children[0].handlers.click();

  assert.equal(elements.get("#set-number").textContent, "SET 1");
  assert.equal(elements.get("#practice-heading").textContent, "Core Sight Words");
  assert.ok(hooks.sets[0].words.some(word => word.id === hooks.currentWordId));
});

test("tracks counts independently by action, learner, and set, and retains them after a rename", async () => {
  const { elements, hooks, storage } = await bootApp();
  addReader(elements, "Ava");
  const ava = hooks.state.readers.find(reader => reader.name === "Ava");
  elements.get("#set-list").children[0].handlers.click();

  const correctWordId = hooks.currentWordId;
  elements.get("#correct-button").handlers.click();
  assert.deepEqual(
    { ...hooks.getWordCounts(ava.id, 1, correctWordId) },
    { correctCount: 1, practiceMoreCount: 0 }
  );

  const practiceMoreWordId = hooks.currentWordId;
  elements.get("#practice-more-button").handlers.click();
  assert.deepEqual(
    { ...hooks.getWordCounts(ava.id, 1, practiceMoreWordId) },
    { correctCount: 0, practiceMoreCount: 1 }
  );
  assert.deepEqual(
    { ...hooks.getWordCounts(ava.id, 2, practiceMoreWordId) },
    { correctCount: 0, practiceMoreCount: 0 }
  );

  elements.get("#change-reader").handlers.click();
  addReader(elements, "Bo");
  const bo = hooks.state.readers.find(reader => reader.name === "Bo");
  assert.equal(hooks.getWordCounts(bo.id, 1, correctWordId).correctCount, 0);

  elements.get("#change-reader").handlers.click();
  elements.get("#reader-list").children
    .find(button => button.children[0].textContent === "Continue as Ava")
    .handlers.click();
  elements.get("#edit-reader").handlers.click();
  elements.get("#reader-name").value = "Ava Lee";
  elements.get("#reader-form").handlers.submit({ preventDefault() {} });

  assert.equal(hooks.state.readers.find(reader => reader.id === ava.id).name, "Ava Lee");
  assert.equal(hooks.getWordCounts(ava.id, 1, correctWordId).correctCount, 1);
  const saved = JSON.parse(storage.get("word-garden-practice-v1"));
  assert.equal(saved.progress[ava.id]["1"][correctWordId].correctCount, 1);
});

test("mastery preserves counts and retry resets only the selected reader's set", async () => {
  const { elements, hooks } = await bootApp();
  addReader(elements, "Ava");
  const ava = hooks.state.readers.find(reader => reader.name === "Ava");
  const set = hooks.sets[0];
  const lastWord = set.words[0];

  hooks.state.progress[ava.id] = {
    "1": Object.fromEntries(set.words.map(word => [word.id, {
      correctCount: word.id === lastWord.id ? 9 : 10,
      practiceMoreCount: 2
    }])),
    "2": { "1": { correctCount: 4, practiceMoreCount: 7 } }
  };
  hooks.startSet(1);
  assert.equal(hooks.currentWordId, lastWord.id);

  elements.get("#correct-button").handlers.click();
  assert.equal(elements.get("#mastered-panel").hidden, false);
  assert.equal(elements.get("#mastered-message").textContent, "You have mastered this set.");
  assert.equal(hooks.getWordCounts(ava.id, 1, lastWord.id).correctCount, 10);

  elements.get("#retry-set").handlers.click();
  assert.equal(hooks.getWordCounts(ava.id, 1, lastWord.id).correctCount, 0);
  assert.equal(hooks.getWordCounts(ava.id, 2, "1").correctCount, 4);
});
