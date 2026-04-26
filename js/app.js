// ============================================================
//  CHIPLESS — App Logic + Firebase Realtime Sync
// ============================================================

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import {
  getDatabase, ref, set, get, update, onValue, remove
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-database.js";

// ── Init Firebase ──────────────────────────────────────────
const firebaseApp = initializeApp(FIREBASE_CONFIG);
const db = getDatabase(firebaseApp);

// ── State ──────────────────────────────────────────────────
let myId = null;
let myName = "";
let roomCode = "";
let isHost = false;
let unsubscribe = null;
let localState = null;

// ── Utilities ──────────────────────────────────────────────
function genId() {
  return Math.random().toString(36).slice(2, 10);
}
function genCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ";
  return Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
}
function $(id) { return document.getElementById(id); }
function showScreen(id) {
  document.querySelectorAll(".screen").forEach(s => s.classList.remove("active"));
  $(id).classList.add("active");
}
function showToast(msg, type = "info") {
  const t = document.createElement("div");
  t.className = `toast toast-${type}`;
  t.textContent = msg;
  document.getElementById("toast-container").appendChild(t);
  setTimeout(() => t.classList.add("show"), 10);
  setTimeout(() => { t.classList.remove("show"); setTimeout(() => t.remove(), 300); }, 2800);
}
function formatChips(n) { return Number(n).toLocaleString("en-IN"); }

// ── Lobby ──────────────────────────────────────────────────
window.hostGame = async function () {
  const name = $("input-name").value.trim();
  if (!name) { showToast("Enter your name first", "error"); return; }
  myName = name;
  myId = genId();
  isHost = true;
  roomCode = genCode();

  const startChips = 1000;
  const room = {
    code: roomCode,
    host: myId,
    status: "waiting",
    handNum: 1,
    bigBlind: 20,
    startChips,
    pot: 0,
    createdAt: Date.now(),
    players: {
      [myId]: {
        id: myId,
        name: myName,
        chips: startChips,
        bet: 0,
        status: "waiting",
        joinedAt: Date.now()
      }
    }
  };

  await set(ref(db, `rooms/${roomCode}`), room);
  enterWaitingRoom();
};

window.joinGame = async function () {
  const name = $("input-name").value.trim();
  const code = $("input-code").value.trim().toUpperCase();
  if (!name) { showToast("Enter your name first", "error"); return; }
  if (code.length !== 4) { showToast("Enter a 4-letter room code", "error"); return; }

  const snap = await get(ref(db, `rooms/${code}`));
  if (!snap.exists()) { showToast("Room not found", "error"); return; }
  const room = snap.val();
  if (room.status === "playing") { showToast("Game already started", "error"); return; }

  myName = name;
  myId = genId();
  isHost = false;
  roomCode = code;

  await set(ref(db, `rooms/${roomCode}/players/${myId}`), {
    id: myId,
    name: myName,
    chips: room.startChips,
    bet: 0,
    status: "waiting",
    joinedAt: Date.now()
  });

  enterWaitingRoom();
};

// ── Waiting Room ───────────────────────────────────────────
function enterWaitingRoom() {
  $("display-code").textContent = roomCode;
  showScreen("screen-waiting");
  if (isHost) {
    $("host-controls").style.display = "block";
    $("guest-wait-msg").style.display = "none";
  } else {
    $("host-controls").style.display = "none";
    $("guest-wait-msg").style.display = "block";
  }
  subscribeToRoom();
}

function subscribeToRoom() {
  if (unsubscribe) unsubscribe();
  const roomRef = ref(db, `rooms/${roomCode}`);
  unsubscribe = onValue(roomRef, (snap) => {
    if (!snap.exists()) return;
    localState = snap.val();
    if (localState.status === "playing") {
      showScreen("screen-game");
      renderGame();
    } else if (localState.status === "waiting") {
      renderWaitingPlayers();
    }
  });
}

function renderWaitingPlayers() {
  if (!localState) return;
  const players = Object.values(localState.players || {}).sort((a, b) => a.joinedAt - b.joinedAt);
  $("waiting-player-count").textContent = players.length;
  $("waiting-list").innerHTML = players.map(p => `
    <div class="waiting-row">
      <div class="avatar" style="--c:${avatarColor(p.id)}">${initials(p.name)}</div>
      <span class="waiting-name">${p.name}</span>
      <span class="waiting-tag ${p.id === localState.host ? 'tag-host' : p.id === myId ? 'tag-you' : 'tag-waiting'}">
        ${p.id === localState.host ? 'HOST' : p.id === myId ? 'YOU' : 'READY'}
      </span>
    </div>`).join("");
}

window.startGame = async function () {
  if (!isHost) return;
  const bb = parseInt($("input-bb").value) || 20;
  const sc = parseInt($("input-chips").value) || 1000;
  const snap = await get(ref(db, `rooms/${roomCode}/players`));
  const players = snap.val();
  const updates = {};
  Object.keys(players).forEach(pid => {
    updates[`rooms/${roomCode}/players/${pid}/chips`] = sc;
    updates[`rooms/${roomCode}/players/${pid}/bet`] = 0;
    updates[`rooms/${roomCode}/players/${pid}/status`] = "active";
  });
  updates[`rooms/${roomCode}/status`] = "playing";
  updates[`rooms/${roomCode}/bigBlind`] = bb;
  updates[`rooms/${roomCode}/startChips`] = sc;
  updates[`rooms/${roomCode}/pot`] = 0;
  updates[`rooms/${roomCode}/handNum`] = 1;
  await update(ref(db), updates);
};

// ── Game ───────────────────────────────────────────────────
const AVATAR_COLORS = ["#c0392b","#2471a3","#1e8449","#7d3c98","#ca6f1e","#17a589","#884ea0","#1a5276"];
function avatarColor(id) {
  let hash = 0;
  for (let c of id) hash = (hash * 31 + c.charCodeAt(0)) & 0xffffffff;
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}
function initials(name) { return name.trim().slice(0, 2).toUpperCase(); }

function renderGame() {
  if (!localState) return;
  const players = Object.values(localState.players || {}).sort((a, b) => a.joinedAt - b.joinedAt);
  const me = localState.players?.[myId];
  const pot = localState.pot || 0;
  const bb = localState.bigBlind || 20;
  const handNum = localState.handNum || 1;

  $("game-hand-num").textContent = `Hand #${handNum} · Blind ${formatChips(bb)}`;
  $("game-pot").textContent = formatChips(pot);

  // Pot chips visual
  const chipColors = ["#c0392b","#f5c518","#2471a3","#1e8449","#555","#7d3c98"];
  const chipCount = Math.min(Math.floor(pot / bb), 14);
  $("pot-chips").innerHTML = Array.from({ length: chipCount }, (_, i) =>
    `<div class="pot-chip" style="background:${chipColors[i % chipColors.length]}"></div>`
  ).join("");

  // Show "end hand" bar if pot > 0
  const allActive = players.filter(p => p.status === "active" || p.status === "allin");
  $("end-hand-bar").style.display = (pot > 0 || allActive.length <= 1) ? "flex" : "none";

  // Render player cards
  $("players-grid").innerHTML = players.map(p => {
    const isMe = p.id === myId;
    const maxSlider = p.chips;
    const sliderMin = Math.min(bb, p.chips);
    return `
    <div class="player-card ${isMe ? 'card-me' : ''} ${p.status === 'folded' ? 'card-folded' : ''}">
      <div class="card-top">
        <div class="avatar sm" style="--c:${avatarColor(p.id)}">${initials(p.name)}</div>
        <div class="card-name">${p.name}${isMe ? ' <span class="you-badge">YOU</span>' : ''}</div>
        <div class="status-badge s-${p.status}">${p.status === 'active' ? 'IN' : p.status.toUpperCase()}</div>
      </div>
      <div class="card-chips">
        <div class="chip-stat">
          <div class="chip-label">Stack</div>
          <div class="chip-val">${formatChips(p.chips)}</div>
        </div>
        <div class="chip-stat right">
          <div class="chip-label">In pot</div>
          <div class="chip-val gold">${formatChips(p.bet)}</div>
        </div>
      </div>
      ${isMe && p.status === 'active' ? `
        <div class="slider-row">
          <span class="slider-label">Raise</span>
          <input type="range" class="chip-slider" min="${sliderMin}" max="${maxSlider}" step="${bb}" value="${sliderMin}"
            id="slider-${p.id}" oninput="$('sv-${p.id}').textContent=formatChips(this.value)" />
          <span class="slider-val" id="sv-${p.id}">${formatChips(sliderMin)}</span>
        </div>
        <div class="action-row">
          <button class="act-btn fold" onclick="doFold('${p.id}')">Fold</button>
          <button class="act-btn call" onclick="doCall('${p.id}')">Call ${formatChips(bb)}</button>
          <button class="act-btn raise" onclick="doRaise('${p.id}')">Raise</button>
          <button class="act-btn allin" onclick="doAllIn('${p.id}')">All In</button>
        </div>` : ''}
    </div>`;
  }).join("");

  // Host-only winner picker
  $("host-winner-btn").style.display = isHost ? "inline-flex" : "none";
}

window.doFold = async function (pid) {
  await update(ref(db, `rooms/${roomCode}/players/${pid}`), { status: "folded" });
};

window.doCall = async function (pid) {
  const p = localState.players[pid];
  const bb = localState.bigBlind || 20;
  const amount = Math.min(bb, p.chips);
  await update(ref(db, `rooms/${roomCode}/players/${pid}`), {
    chips: p.chips - amount,
    bet: p.bet + amount,
    status: p.chips - amount === 0 ? "allin" : "active"
  });
  await update(ref(db, `rooms/${roomCode}`), { pot: (localState.pot || 0) + amount });
};

window.doRaise = async function (pid) {
  const p = localState.players[pid];
  const slider = $(`slider-${pid}`);
  const amount = Math.min(parseInt(slider?.value || localState.bigBlind), p.chips);
  await update(ref(db, `rooms/${roomCode}/players/${pid}`), {
    chips: p.chips - amount,
    bet: p.bet + amount,
    status: p.chips - amount === 0 ? "allin" : "active"
  });
  await update(ref(db, `rooms/${roomCode}`), { pot: (localState.pot || 0) + amount });
};

window.doAllIn = async function (pid) {
  const p = localState.players[pid];
  await update(ref(db, `rooms/${roomCode}/players/${pid}`), {
    bet: p.bet + p.chips,
    chips: 0,
    status: "allin"
  });
  await update(ref(db, `rooms/${roomCode}`), { pot: (localState.pot || 0) + p.chips });
};

// ── Winner / End Hand ──────────────────────────────────────
window.showWinnerModal = function () {
  if (!isHost) return;
  const players = Object.values(localState.players || {});
  const eligible = players.filter(p => p.status !== "folded");
  $("winner-options").innerHTML = eligible.map(p => `
    <button class="winner-pick-btn" onclick="declareWinner('${p.id}')">
      <div class="avatar sm" style="--c:${avatarColor(p.id)}">${initials(p.name)}</div>
      <span>${p.name}</span>
    </button>`).join("");
  $("winner-modal").classList.add("open");
};

window.closeWinnerModal = function () {
  $("winner-modal").classList.remove("open");
};

window.declareWinner = async function (pid) {
  const p = localState.players[pid];
  const pot = localState.pot || 0;
  const newChips = p.chips + pot;
  const updates = {};
  updates[`rooms/${roomCode}/players/${pid}/chips`] = newChips;
  updates[`rooms/${roomCode}/pot`] = 0;
  updates[`rooms/${roomCode}/handNum`] = (localState.handNum || 1) + 1;
  const players = Object.values(localState.players || {});
  players.forEach(pl => {
    updates[`rooms/${roomCode}/players/${pl.id}/bet`] = 0;
    if (pl.chips > 0 || pl.id === pid) {
      updates[`rooms/${roomCode}/players/${pl.id}/status`] = "active";
    }
  });
  updates[`rooms/${roomCode}/players/${pid}/chips`] = newChips;
  updates[`rooms/${roomCode}/players/${pid}/status`] = "active";
  await update(ref(db), updates);

  $("winner-modal").classList.remove("open");
  $("winner-toast-name").textContent = p.name;
  $("winner-toast-amount").textContent = `wins ${formatChips(pot)} chips!`;
  $("winner-toast").classList.add("show");
  setTimeout(() => $("winner-toast").classList.remove("show"), 3000);
};

window.leaveRoom = async function () {
  if (unsubscribe) unsubscribe();
  if (isHost) {
    await remove(ref(db, `rooms/${roomCode}`));
  } else {
    await remove(ref(db, `rooms/${roomCode}/players/${myId}`));
  }
  showScreen("screen-lobby");
  localState = null;
  roomCode = "";
  isHost = false;
};

// expose globals used in inline HTML
window.$ = $;
window.formatChips = formatChips;
window.showToast = showToast;
