# Word Garden

Word Garden helps learners practise words from themed sets. A learner chooses
a set, practises its words, and tracks personal progress.

## How it works

- Choose any available set, shown by its set number and title.
- Enter a name before practising. The name is saved on this device and can be
  edited later.
- Before practising, choose whether to include word pictures.
- For each set, choose either the whole set or just words previously marked
  **Practice more** that have not yet been marked **Correct**.
- After each word, choose **Correct** or **Practice more**. Correct answers
  increase that word's correct count; practice-more answers increase its
  practice-more count without changing its correct count.
- A word leaves the current practice round after one **Correct** response.
  **Practice more** keeps it in that round.
- Progress is saved separately for each learner and set. A set is mastered
  once every word has been marked **Correct**. The learner can retry a
  mastered set without changing other saved progress.

The learner self-reports each result. Relevant emoji-style illustrations are
shown when pictures are enabled and available; words without a suitable
illustration have no picture. Pictures are built into the app. Names,
preferences, and practice counts remain in local browser storage and are not
sent to a server.

## Run locally

The app loads its word sets from `word_lists.csv`, so run it from a local web
server rather than opening `index.html` directly. For example:

```sh
python3 -m http.server 8000
```

Then open <http://localhost:8000>. The CSV identifies each set by its number
and title and gives the display order for its words.
