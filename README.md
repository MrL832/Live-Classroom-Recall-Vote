# Live Classroom Recall Vote

A standalone, zero-login live voting web app for the classroom. Students open a link
(no accounts, no email) and tap A/B/C/D on a self-paced queue of questions — **completely
anonymously**. The teacher hosts from a separate page, publishes the lesson objective and
questions, and controls live results on the projector.

It runs entirely in the browser: **GitHub Pages for hosting + Firebase Realtime Database
for live data**. There is no backend server, no build step, and no frameworks.

```
index.html            Student vote view (anonymous, no login)
host.html             Teacher host view (PIN-gated)
firebase-config.js    Paste your Firebase credentials here (the only file to edit)
database.rules.json   Realtime Database security rules template
README.md             This guide
```

---

## 1. Create a free Firebase project

1. Go to <https://console.firebase.google.com> and sign in with a Google account.
2. Click **Add project**, give it a name (e.g. `class-recall-vote`), and finish the wizard.
   The free **Spark** plan is enough for classroom use.

## 2. Enable the Realtime Database

1. In the left sidebar open **Build → Realtime Database**.
2. Click **Create Database**, pick a location near you.
3. When asked for rules, choose **Start in test mode** for now (you'll replace these in step 5).

> Note: this app uses the **Realtime Database**, *not* Firestore. They are different products.

## 3. Register a Web app and copy the config

1. Click the **gear icon → Project settings**.
2. Scroll to **Your apps**, click the **Web** icon (`</>`), and register an app
   (no hosting needed — just register).
3. Copy the `firebaseConfig` object shown. It looks like this:

   ```js
   {
     apiKey: "AIza...",
     authDomain: "class-recall-vote.firebaseapp.com",
     databaseURL: "https://class-recall-vote-default-rtdb.firebaseio.com",
     projectId: "class-recall-vote",
     appId: "1:1234567890:web:abcdef"
   }
   ```

   Make sure the config includes **`databaseURL`** — you may need to reveal it from the
   Realtime Database page if it's missing.

## 4. Paste the config

Open `firebase-config.js` and replace the placeholder values with your own:

```js
export const firebaseConfig = {
  apiKey: "AIza...",
  authDomain: "class-recall-vote.firebaseapp.com",
  databaseURL: "https://class-recall-vote-default-rtdb.firebaseio.com",
  projectId: "class-recall-vote",
  appId: "1:1234567890:web:abcdef",
};
```

This is the **only** file you need to edit. Both views read from it, and if it's left
unconfigured the app shows a friendly setup banner instead of a blank screen.
You can also change the default room here via `DEFAULT_ROOM` (defaults to `today`).

## 5. Apply the security rules

1. In **Realtime Database → Rules** tab, delete the defaults.
2. Paste the contents of `database.rules.json`.
3. Click **Publish**.

These rules let students read the lesson and write only their own answers, and let the
teacher write lesson content. They're intentionally open (there is no login), which is
fine for a short classroom activity. If you want more protection, add Firebase
Authentication and tighten `rooms/$roomId` to signed-in users.

## 6. Deploy to GitHub Pages

1. Create a new GitHub repository (e.g. `class-recall-vote`).
2. Upload `index.html`, `host.html`, `firebase-config.js`, and `database.rules.json`
   (the `README.md` is optional).
3. Go to **Settings → Pages**, set **Source** to *Deploy from a branch*, pick
   **`main`** and **`/ (root)`**, and save.
4. After a minute your app is live at:

   ```
   https://<your-username>.github.io/<repo-name>/
   ```

   - **Students** open `…/index.html` → push this URL through **classroom.cloud** or
     link it in **Microsoft Teams**.
   - **You (teacher)** open `…/host.html`.

> GitHub Pages serves over HTTPS, which is required for the Firebase SDK to work.

---

## Using the app

### A typical lesson

1. Open `host.html`, enter the PIN, and keep the default room (**`today`**) or type your own.
2. Type the **lesson objective** and add questions — use the **quick-write editor** or
   **import JSON** (paste, upload a `.json` file, or fetch a public URL).
3. Click **Publish / Start lesson** and confirm. This clears any previous responses.
4. Push the **join URL** (shown in the corner badge) to students through
   **classroom.cloud** or **Microsoft Teams**. They can start answering immediately.
5. Watch the **response counter** while voting is open, then flip on **Show results** and
   **Reveal answer** when you're ready to discuss as a class.
6. Toggle **Close voting** when you move on, and **Export CSV** afterwards for a quick review.

### Student view — `index.html`

- Shows the **Lesson Objective** in a crisp, high-contrast banner at the top.
- **Completely anonymous** — students start straight on the question queue. No name,
  nickname, login, or email is ever collected.
- Presents a **self-paced queue** of the active questions with no countdown timer, so
  latecomers can join silently at any time.
- Big **tap-to-select A / B / C / D** buttons with instant confirmation
  (**"Answer saved — waiting for teacher"**).
- Updates automatically when the teacher publishes a new lesson or closes voting.

### Teacher view — `host.html`

- **PIN prompt** (client-side only) to keep curious students out. The default PIN is
  `2468`; change it by editing `HOST_PIN` near the top of the `<script>` in `host.html`.
- **Lesson objective** box — published straight to student screens.
- **Question sources** (both normalise to `{ question, options: [string], correctIndex }`):
  1. **Quick-write editor** — add/edit/remove 1–5 questions directly in the UI.
  2. **JSON import** — paste a JSON array, upload a local `.json` file, or fetch a
     public URL to an external question bank.
- **Publish / Start lesson** — pushes the objective and questions, then clears previous
  responses for that room (after a confirmation dialog).
- **Live controls**:
  - **Response counter** (default) — e.g. *"12 completed Q1 · 9 completed Q2"*, with no
    bars, so students can't copy the majority.
  - **Show results** — animated, high-contrast horizontal bar chart with count and
    percentage per option.
  - **Reveal answer** — highlights the correct option in green while keeping counts visible.
  - **Live answer list** — off by default for projector safety; shows each incoming
    answer's question number, chosen option (A/B/C/D), and timestamp when toggled on.
  - **Close voting** — locks student submission cleanly.
  - **Export CSV** — downloads the session's anonymous responses for quick review.
- A persistent **Room / Join URL** badge sits in the bottom-right corner for latecomers.

### The fixed "Today's Lesson" room

Everything defaults to a single reusable room ID, **`today`**, so the URL you push never
has to change. Students can be sent to a specific room with a query string:

```
https://<your-username>.github.io/<repo-name>/index.html?room=today
```

The teacher can switch to a custom room code from the **Room** box in `host.html`
(letters, numbers, `-` and `_` only). The join URL badge updates automatically. The
teacher can also open `host.html?room=mycode` to jump straight into a room.

---

## Question / JSON format

Imported questions use this shape:

```json
[
  {
    "question": "What gas do plants absorb during photosynthesis?",
    "options": ["Oxygen", "Carbon dioxide", "Nitrogen", "Helium"],
    "correctIndex": 1
  }
]
```

- `options` must have at least 2 entries (up to 4 are shown as A–D).
- `correctIndex` is the 0-based index of the correct option. It may also be supplied as
  `correct` or `answer`.
- Stray newlines are stripped and any `{{}}` placeholders are replaced with `_____` on import.
- The importer also accepts `{"questions": [ … ]}`, the keys `choices`/`answers` instead
  of `options`, and `q`/`text` instead of `question`.

> **Fetching from a URL:** the remote server must send permissive CORS headers, otherwise
> your browser will block the request. If a URL won't load, download the JSON and use the
> file upload or paste option instead.

---

## Notes & tips

- **Strictly anonymous.** No names or nicknames are ever collected or stored. Each
  response holds only the selected option index/letter and a timestamp, keyed to a random
  ID kept in the browser's `localStorage`. Clearing browser storage just starts a fresh
  anonymous identity.
- **Safe text everywhere.** All displayed text (questions, options) is inserted
  with `textContent`, so pasted HTML can't be injected into the page.
- **Reset a room** by publishing a new lesson (previous responses are cleared), or clear
  the `responses` node for the room in the Firebase console.
- **Change the PIN** by editing `HOST_PIN` in `host.html`. It's a convenience gate, not real
  security — anyone who can read the page source can find it.
