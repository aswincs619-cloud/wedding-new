# Amala & Anjo — Wedding Invitation Website

A responsive, static wedding invitation website built with HTML, CSS and vanilla JavaScript.
The photo gallery is a looping, swipeable carousel with five visible cards; the header includes a saved light/dark theme toggle and optional background-music controls.

## Files
- `index.html` — page structure and wedding content
- `styles.css` — responsive layout, light/dark themes, film-strip reveal
- `script.js` — loader, theme switcher, navigation, countdown, gallery, calendar and RSVP sharing
- `assets/` — optimized couple photographs used throughout the invitation
- `pics/` — additional supplied photographs used in the gallery

## Run locally
1. Extract the ZIP.
2. Keep `index.html`, `styles.css`, `script.js`, and the `assets` folder together.
3. Open `index.html` in a modern browser. For best results, run a local static server:
   - VS Code: install Live Server and choose **Open with Live Server**.
   - Or run `python -m http.server 8000` in this folder, then visit `http://localhost:8000`.

## Before publishing
- Confirm the fixation venue and wedding-eve venue.
- Confirm that the fixation date is 28 December 2026.
- Add a licensed audio file named `music.mp3` to `assets/` for the header music button. Playback starts only after a user gesture.
- Connect the RSVP form to Google Sheets, Formspree, Netlify Forms, or your own backend. The current front-end prepares a shareable RSVP message; it does not save submissions to a central database.
- Replace or add photos in `assets/` or `pics/` and update the corresponding image paths in `index.html`.
- Check venue names and map pins before sharing publicly.

## Privacy
The bride's and groom's home addresses have intentionally not been published on the public invitation. Only the supplied church venues are shown.
