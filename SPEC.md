# App Specification

## Purpose

The app helps a user practise words from a selected word set. The user says
each displayed word aloud and records their own result; the app does not need
to listen to or recognise speech.

## Word sets

- The app must load word sets from a data file.
- Each set must have a stable identifier and a list of words.
- The app must let the user choose any available set, identified in the
  interface as Set 1, Set 2, and so on.
- During practice, the interface must display the selected set's title along
  with its set number.
- The app must let the user return to the set chooser and choose a different
  set at any time.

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

## Practice flow

- When a user starts a set, the app must choose a word at random from that
  set's practice pool and display it clearly.
- The practice pool contains words whose `correctCount` is less than `10`.
- The app must provide two buttons below the displayed word:
  - **Correct**: add `1` to that word's `correctCount`.
  - **Practice more**: add `1` to that word's `practiceMoreCount`.
- Neither button may change the other count.
- After either response, the app must save the updated counts and display
  another random word from the practice pool, if any remain.
- Once a word's `correctCount` reaches `10`, remove it from that user's
  practice pool. Keep its counts so the user's progress remains visible and
  persistent.
- A `practiceMoreCount` does not prevent a word from being practised and does
  not reduce its `correctCount`.

## Set completion and retry

- A set is mastered when every word in it has a `correctCount` of at least
  `10`.
- When a set is mastered, the app must display: **You have mastered this
  set.**
- The app must offer the user the option to practise the mastered set again.
- If the user chooses to try it again, reset that user's counts for that set
  to `0` and start a fresh practice round. Other users' progress and progress
  in other sets must remain unchanged.

## Speech and privacy

- The app must not require a microphone, speech recognition, or speech
  transcription. The user self-reports whether they said the word correctly.
- The app must not send the user's name or practice counts to a server; they
  are stored locally in the browser.
