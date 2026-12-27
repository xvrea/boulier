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

## Rituel

`rituel/` is a second, separate app served from the same site at `/boulier/rituel/`: morning and night skincare routines, with guided gua sha, massage and face exercises.

- `products.js`: product types, their usual place in a routine, and the bottles drawn on the shelf
- `moves.js`: the 22 movements (drawing, timing, spoken cues, instructions)
- `face.js`: the face, hands and stone that demonstrate them
- `app.js`: screens, schedules, guided routine and saving
- `style.css`, `sw.js`, `manifest.webmanifest`: appearance, home screen install and offline use
