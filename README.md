# Word Garden

A cheerful, mobile-friendly sight word practice app. Kids read each word aloud;
the browser checks their speech, offers spoken pronunciation hints, and celebrates
correct answers. Progress and streaks are saved in the browser on the device.

## Run locally

The app loads its word list from `words.json`, so run it from a local web server
rather than opening `index.html` directly. For example:

```sh
python3 -m http.server 8000
```

Then open <http://localhost:8000>. Before showing the first word, Word Garden
asks you to check microphone access. Allow access in the browser prompt. If there
is no microphone or permission is blocked, the error is spoken aloud and you can
retry or continue with typed answers. Voice recognition requires a supported
browser; browsers without it can use the answer field instead. No-speech and
microphone errors are spoken aloud. Audio feedback uses the browser’s built-in
speech synthesis.

On Android Chrome, if no permission prompt appears, use the icon beside the
address bar to open site settings and set **Microphone** to **Allow**. Also check
Android **Settings → Apps → Chrome → Permissions → Microphone**. Reload the app
after changing permissions. Embedded previews may block microphone access; open
the app directly in a new tab.

The word list is ordered from one-letter words to longer words in `words.json`.
Reading progress is stored in local browser storage and stays on the device.
