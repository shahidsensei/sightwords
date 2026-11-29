# Word Garden

Word Garden helps learners practise words from themed sets. A learner chooses
a set, practises its words, and tracks progress without needing a microphone
or speech recognition.

## How it works

- Choose any available set, shown by its set number and title.
- Enter a name before practising. The name is saved on this device and can be
  edited later.
- Words are selected at random from the chosen set while their correct count
  is below 10.
- After each word, choose **Correct** or **Practice more**. Correct answers
  increase that word's correct count; practice-more answers increase its
  practice-more count without changing its correct count.
- Progress is saved separately for each learner and set. Once every word in a
  set has been answered correctly 10 times, the set is mastered. The learner
  can restart that set without changing other saved progress.

The learner self-reports each result. The app does not use a microphone,
speech recognition, or speech transcription. Names and practice counts remain
in local browser storage and are not sent to a server.

## Run locally

The app loads its word sets from `word_lists.csv`, so run it from a local web
server rather than opening `index.html` directly. For example:

```sh
python3 -m http.server 8000
```

Then open <http://localhost:8000>. The CSV identifies each set by its number
and title and gives the display order for its words.
