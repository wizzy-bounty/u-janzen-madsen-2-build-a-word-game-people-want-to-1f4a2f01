"use strict";
// Vowel Thief: every vowel is stolen from a word; type the full word back.

const WORD_BANK = [
  ["BANANA", "yellow fruit monkeys love"], ["ORANGE", "citrus fruit and a colour"],
  ["PENCIL", "you write and erase with it"], ["GUITAR", "six strings, strummed"],
  ["ROCKET", "it flies to space"], ["CASTLE", "a king lives here"],
  ["TURTLE", "slow, carries its house"], ["PIRATE", "sails and says arrr"],
  ["CAMERA", "it takes photographs"], ["BICYCLE", "two wheels, pedals"],
  ["UMBRELLA", "opens when it rains"], ["ELEPHANT", "huge ears, long trunk"],
  ["CHOCOLATE", "sweet brown treat"], ["AVOCADO", "green fruit, toast topping"],
  ["LIBRARY", "quiet house of books"], ["PENGUIN", "flightless bird in a tuxedo"],
  ["VOLCANO", "mountain that erupts"], ["KANGAROO", "hops, carries a joey"],
  ["SAXOPHONE", "brass jazz instrument"], ["ASTRONAUT", "works in orbit"],
  ["BUTTERFLY", "caterpillar, grown up"], ["WATERFALL", "river falling off a cliff"],
  ["LIGHTHOUSE", "guides ships at night"], ["STRAWBERRY", "red fruit with seeds outside"],
  ["ADVENTURE", "an exciting journey"], ["MICROSCOPE", "makes tiny things big"],
  ["HELICOPTER", "flies with spinning blades"], ["CELEBRATION", "a party for good news"],
  ["IMAGINATION", "where new ideas are born"], ["EXTRAORDINARY", "far beyond the ordinary"],
];
const VOWELS = "AEIOU";
const ROUNDS = 10;

const $ = (id) => document.getElementById(id);
const els = {
  score: $("score"), streak: $("streak"), round: $("round"), bar: $("timer-bar"),
  skeleton: $("skeleton"), hint: $("hint"), answer: $("answer"),
  feedback: $("feedback"), progress: $("progress"),
  playCard: $("play-card"), howto: $("howto-card"), endCard: $("end-card"),
};

let deck = [], roundIdx = 0, score = 0, streak = 0, bestStreak = 0, saved = 0;
let timeLeft = 0, timeTotal = 0, timerId = null, locked = false, results = [];

function shuffled(list) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function buildDeck() {
  const easy = shuffled(WORD_BANK.filter(([w]) => w.length <= 6));
  const hard = shuffled(WORD_BANK.filter(([w]) => w.length > 6));
  deck = easy.slice(0, 5).concat(hard.slice(0, 5));
}

function skeletonHtml(word, reveal) {
  return word.split("").map((ch) => {
    if (!VOWELS.includes(ch)) return ch;
    return reveal ? `<span class="filled">${ch}</span>` : `<span class="gap">_</span>`;
  }).join("");
}

function renderProgress() {
  els.progress.innerHTML = "";
  for (let i = 0; i < ROUNDS; i++) {
    const dot = document.createElement("i");
    if (results[i] === true) dot.className = "done";
    else if (results[i] === false) dot.className = "missed";
    else if (i === roundIdx) dot.className = "now";
    els.progress.appendChild(dot);
  }
}

function renderHud() {
  els.score.textContent = score;
  els.streak.textContent = "×" + (1 + Math.floor(streak / 3));
  els.round.textContent = Math.min(roundIdx + 1, ROUNDS) + " / " + ROUNDS;
}

function setFeedback(text, kind) {
  els.feedback.textContent = text;
  els.feedback.className = "feedback" + (kind ? " " + kind : "");
}

function startRound() {
  locked = false;
  const [word, hint] = deck[roundIdx];
  timeTotal = Math.max(9, 20 - roundIdx * 1.2 - word.length * 0.4);
  timeLeft = timeTotal;
  els.skeleton.innerHTML = skeletonHtml(word, false);
  els.hint.textContent = "Hint: " + hint;
  els.answer.value = "";
  els.answer.disabled = false;
  setFeedback("", "");
  renderHud(); renderProgress();
  els.answer.focus();
  clearInterval(timerId);
  timerId = setInterval(tick, 100);
}

function tick() {
  timeLeft -= 0.1;
  const pct = Math.max(0, (timeLeft / timeTotal) * 100);
  els.bar.style.width = pct + "%";
  els.bar.className = pct < 30 ? "low" : "";
  if (timeLeft <= 0) finishRound(false, "Out of time!");
}

function finishRound(won, message) {
  if (locked) return;
  locked = true;
  clearInterval(timerId);
  const [word] = deck[roundIdx];
  results[roundIdx] = won;
  if (won) {
    streak += 1; saved += 1;
    bestStreak = Math.max(bestStreak, streak);
    const mult = 1 + Math.floor((streak - 1) / 3);
    const gained = Math.round((50 + timeLeft * 5) * mult);
    score += gained;
    setFeedback(`Saved! +${gained} points`, "good");
  } else {
    streak = 0;
    setFeedback(`${message} The word was ${word}.`, "bad");
  }
  els.skeleton.innerHTML = skeletonHtml(word, true);
  els.answer.disabled = true;
  renderHud(); renderProgress();
  roundIdx += 1;
  setTimeout(() => (roundIdx >= ROUNDS ? endGame() : startRound()), 1400);
}

function submitAnswer() {
  if (locked) return;
  const guess = els.answer.value.trim().toUpperCase();
  if (!guess) return;
  const [word] = deck[roundIdx];
  if (guess === word) finishRound(true, "");
  else {
    timeLeft = Math.max(0.1, timeLeft - 3);
    setFeedback("Not it — 3 seconds gone. Listen to the consonants!", "bad");
    els.answer.select();
  }
}

function endGame() {
  els.playCard.classList.add("hidden");
  els.howto.classList.add("hidden");
  els.endCard.classList.remove("hidden");
  $("end-score").textContent = score;
  $("end-saved").textContent = saved + " / " + ROUNDS;
  $("end-streak").textContent = bestStreak;
  $("end-title").textContent = saved >= 8 ? "Master vowel detective!" : saved >= 5 ? "Case mostly closed" : "The thief got away…";
  $("end-line").textContent = `You rescued ${saved} of ${ROUNDS} words from the vowel thief.`;
}

function startGame() {
  roundIdx = 0; score = 0; streak = 0; bestStreak = 0; saved = 0; results = [];
  buildDeck();
  els.endCard.classList.add("hidden");
  els.playCard.classList.remove("hidden");
  startRound();
}

$("submit-btn").addEventListener("click", submitAnswer);
els.answer.addEventListener("keydown", (e) => { if (e.key === "Enter") submitAnswer(); });
$("start-btn").addEventListener("click", startGame);
$("again-btn").addEventListener("click", startGame);

// Screenshot seeding: ?shot=play shows a mid-game round, ?shot=end the finale.
const shot = new URLSearchParams(location.search).get("shot");
if (shot === "play" || shot === "end") {
  buildDeck();
  deck[0] = ["BUTTERFLY", "caterpillar, grown up"];
  if (shot === "play") {
    score = 640; streak = 4; bestStreak = 4; saved = 3;
    results = [true, true, false, true]; roundIdx = 4;
    deck[4] = ["BUTTERFLY", "caterpillar, grown up"];
    startRound();
    clearInterval(timerId);
    timeLeft = timeTotal * 0.62;
    els.bar.style.width = "62%";
    els.answer.value = "BUTTERF";
    setFeedback("3 vowels still missing…", "");
  } else {
    score = 1180; saved = 8; bestStreak = 6; roundIdx = ROUNDS;
    results = [true, true, true, false, true, true, true, true, false, true];
    endGame();
  }
} else {
  buildDeck();
  deck[0] = ["BANANA", "yellow fruit monkeys love"];
  els.skeleton.innerHTML = skeletonHtml("BANANA", false);
  els.hint.textContent = "Hint: yellow fruit monkeys love";
  renderProgress(); renderHud();
}
