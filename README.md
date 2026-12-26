# Boulier

Mental math, memory and focus training, made for iPhone and computer. *Boulier* is French for abacus: every correct answer slides a bead.

- `questions.js`: question generators (8 topics, 10 levels)
- `study.js`: sheets to learn by heart, and their quizzes
- `app.js`: screens, rounds, games and saving
- `style.css`: appearance
- `sw.js`, `manifest.webmanifest`: home screen install and offline use
- `reminders/send.mjs`, `.github/workflows/reminders.yml`: daily notifications. The app makes a private code that goes in the repository secret `BOULIER_PUSH`

There is no build step: the files are served as they are. To try it locally, run `python3 -m http.server` and open `http://localhost:8000`.

Progress stays in the device's browser.
