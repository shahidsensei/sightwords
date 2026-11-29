# App Specification

## Purpose

The app helps learners practise words from selected word sets. Learners
self-report whether they know each displayed word.

## Word sets

- The app must load word sets from a data file.
- Each set must have a stable identifier and a list of words.
- The app must let the user choose any available set, identified in the
  interface as Set 1, Set 2, and so on.
- During practice, the interface must display the selected set's title along
  with its set number.
- The app must let the user return to the set chooser and choose a different
  set at any time.
- After choosing a set, the user must be able to practise the whole set or
  only words previously marked **Practice more** that have not yet been
  marked **Correct**.
- Before practising, the user must be able to turn **Include pictures of
  words** on or off. The preference must be saved locally.
- When pictures are enabled, the app must show a relevant picture for a word
  when a suitable illustration is available. Words without a suitable
  illustration do not need a picture. Illustrations must not require loading
  images from an external service.

## User and saved progress

- Before practising, the user must be able to enter their name.
- The app must remember the name on the same device and browser for later
  visits, and allow the user to edit it.
- Progress must be saved separately for each user and set, so changing the
  user or set does not mix their counts.
- For each word in a user's set, the app must track:
  - `correctCount`, initially `0`.
  - `practiceMoreCount`, initially `0`.
- Counts must be saved and restored when the app is reopened.
- The app must not display individual words' `correctCount` or
  `practiceMoreCount` values. It may show each word as mastered or still
  needing practice, and must show the overall mastered-word count and progress
  bar for the selected set.

## Practice flow

- When a user starts a set, the app must choose a word at random from that
  set's practice pool and display it clearly.
- A whole-set practice round starts with every word in the selected set.
- A **Practice more** round contains words previously marked **Practice
  more** whose `correctCount` is still `0`.
- The app must provide two buttons below the displayed word:
  - **Correct**: add `1` to that word's `correctCount`.
  - **Practice more**: add `1` to that word's `practiceMoreCount`.
- Neither button may change the other count.
- After either response, the app must save the updated counts and display
  another random word from the current practice round, if any remain.
- Once a word is marked **Correct** once, remove it from the current practice
  round. It does not need to be answered correctly ten times.
- A word marked **Practice more** remains in the current round until it is
  marked **Correct**. Its `practiceMoreCount` does not reduce its
  `correctCount`.

## Set completion and retry

- A set is mastered when every word in it has a `correctCount` of at least
  `1`.
- When a set is mastered, the app must display: **You have mastered this
  set.**
- The app must offer the user the option to practise the mastered set again.
- If the user chooses to try it again, reset that user's counts for that set
  to `0` and start a fresh practice round. Other users' progress and progress
  in other sets must remain unchanged.

## Self-report and privacy

- The app must not use voice input, speech recognition, or speech
  transcription. The user self-reports whether they know the word.
- The app must not send the user's name or practice counts to a server; they
  are stored locally in the browser.
