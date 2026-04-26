# ♠ CHIPLESS — Poker Chip Tracker
> Real-time multiplayer poker chip tracker. No physical chips needed.

---

## 🚀 Deploy in 15 minutes (completely free)

### Step 1 — Set up Firebase (5 min)

1. Go to **https://console.firebase.google.com**
2. Click **"Create a project"** → name it `chipless`
3. Disable Google Analytics (not needed) → **Create project**
4. In the left sidebar → **Build → Realtime Database**
5. Click **"Create Database"** → choose any location → **Start in test mode** → Enable
6. In the left sidebar → **Project Settings** (gear icon)
7. Scroll down to **"Your apps"** → click the **</>** (Web) icon
8. App nickname: `chipless-web` → click **Register app**
9. Copy the `firebaseConfig` object — you'll need these values

### Step 2 — Add your Firebase config (1 min)

Open `js/firebase-config.js` and replace the placeholder values:

```js
const FIREBASE_CONFIG = {
  apiKey:            "AIzaSy...",          // ← paste your values
  authDomain:        "chipless-xxxx.firebaseapp.com",
  databaseURL:       "https://chipless-xxxx-default-rtdb.firebaseio.com",
  projectId:         "chipless-xxxx",
  storageBucket:     "chipless-xxxx.appspot.com",
  messagingSenderId: "123456789",
  appId:             "1:123456789:web:abc123"
};
```

### Step 3 — Deploy to Vercel (5 min, free)

1. Go to **https://github.com** → create a free account if you don't have one
2. Create a new repository called `chipless`
3. Upload all these files to the repository (drag & drop in GitHub's UI)
4. Go to **https://vercel.com** → sign up with GitHub
5. Click **"New Project"** → Import your `chipless` repository
6. Click **Deploy** — that's it!

Vercel gives you a URL like `https://chipless-xyz.vercel.app`

### Step 4 — Share with friends

Send the Vercel URL to your friends. They open it on their phone, tap **"Add to Home Screen"**, and it works like an app!

---

## 📱 How the app works

| Who | What they do |
|-----|-------------|
| **Host** | Creates a room → shares the 4-letter code → sets chips & blind → starts game |
| **Players** | Enter name + room code → join instantly |
| **Everyone** | Sees live chip counts, pot, bets. Updates in real time across all phones |

### Actions available per player:
- **Fold** — sit out this hand
- **Call** — match the big blind
- **Raise** — use the slider to pick your amount
- **All In** — push everything in

### Ending a hand:
- Host taps **"Declare Winner"** → picks who won → chips transfer automatically → next hand begins

---

## 💰 Firebase free tier limits

Firebase's free Spark plan is more than enough for friend groups:
- **100 simultaneous connections** (that's 100 people in rooms at once)
- **1 GB stored** (each game uses ~10KB)
- **10 GB/month data transfer**

You'll never hit these limits playing with friends.

---

## 🔒 Security (optional, for later)

The current setup uses Firebase "test mode" which is fine for personal use. If you want to lock it down later, add these rules in Firebase → Realtime Database → Rules:

```json
{
  "rules": {
    "rooms": {
      "$roomCode": {
        ".read": true,
        ".write": true
      }
    }
  }
}
```

---

## 📁 File structure

```
chipless/
├── index.html          ← Main app (all screens)
├── manifest.json       ← PWA config (makes it installable)
├── sw.js               ← Service worker (offline support)
├── css/
│   └── style.css       ← All styles
└── js/
    ├── firebase-config.js  ← ← ← PUT YOUR FIREBASE KEYS HERE
    └── app.js          ← All game logic + Firebase sync
```

---

## 🛠 Customisation

| What | Where | Change |
|------|-------|--------|
| App name | `index.html` title + manifest.json | Replace "Chipless" |
| Colors | `css/style.css` `:root` variables | `--gold`, `--felt` etc |
| Default chips | `js/app.js` `startChips` | Change `1000` |
| Default blind | Host screen input | Players set it per game |

---

Built with ♠ Firebase Realtime Database + Vanilla JS + CSS
No frameworks. No build step. Just open and play.
