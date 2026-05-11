const words = [
  { english: "more", hebrew: "יותר", colors: ["#22c55e", "#dcfce7"], kind: "more" },
  { english: "close", hebrew: "לסגור", colors: ["#f97316", "#ffedd5"], kind: "close" },
  { english: "store", hebrew: "חנות", colors: ["#ef4444", "#fee2e2"], kind: "store" },
  { english: "same", hebrew: "אותו דבר", colors: ["#8b5cf6", "#ede9fe"], kind: "same" },
  { english: "white", hebrew: "לבן", colors: ["#94a3b8", "#f8fafc"], kind: "white" },
  { english: "online", hebrew: "באינטרנט", colors: ["#2563eb", "#dbeafe"], kind: "online" },
  { english: "stop", hebrew: "לעצור", colors: ["#dc2626", "#fee2e2"], kind: "stop" },
  { english: "him", hebrew: "אותו", colors: ["#0f766e", "#ccfbf1"], kind: "him" },
  { english: "name", hebrew: "שם", colors: ["#ec4899", "#fce7f3"], kind: "name" },
  { english: "mouth", hebrew: "פה", colors: ["#f43f5e", "#ffe4e6"], kind: "mouth" },
];

const tabs = document.querySelectorAll(".tab");
const panels = document.querySelectorAll("[data-panel]");
const scorePill = document.querySelector(".score-pill");
const starsEl = document.querySelector("#stars");
const feedback = document.querySelector("#feedback");
const celebration = document.querySelector("#celebration");

const cardArt = document.querySelector("#cardArt");
const cardHebrew = document.querySelector("#cardHebrew");
const cardEnglish = document.querySelector("#cardEnglish");
const prevCard = document.querySelector("#prevCard");
const nextCard = document.querySelector("#nextCard");
const revealCard = document.querySelector("#revealCard");

const buildArt = document.querySelector("#buildArt");
const buildHebrew = document.querySelector("#buildHebrew");
const answerSlots = document.querySelector("#answerSlots");
const letterBank = document.querySelector("#letterBank");
const clearBuild = document.querySelector("#clearBuild");
const hintBuild = document.querySelector("#hintBuild");
const checkBuild = document.querySelector("#checkBuild");

const quizArt = document.querySelector("#quizArt");
const quizHebrew = document.querySelector("#quizHebrew");
const quizInput = document.querySelector("#quizInput");
const hintQuiz = document.querySelector("#hintQuiz");
const checkQuiz = document.querySelector("#checkQuiz");

let stars = 0;
let cardIndex = 0;
let cardRevealed = false;
let buildIndex = 0;
let quizIndex = 0;
let selectedLetters = [];
let shuffledLetters = [];
let audioContext = null;
let celebrationTimer = null;

function displayWord(text) {
  return text ? text.charAt(0).toUpperCase() + text.slice(1).toLowerCase() : "";
}

function displayLetter(letter, position) {
  return position === 0 ? letter.toUpperCase() : letter.toLowerCase();
}

function normalizeAnswer(text) {
  return text.trim().toLowerCase();
}

function getAudioContext() {
  audioContext ||= new (window.AudioContext || window.webkitAudioContext)();
  return audioContext;
}

function playTone(frequency, startTime, duration, type, gainValue) {
  const context = getAudioContext();
  const oscillator = context.createOscillator();
  const gain = context.createGain();

  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, startTime);
  gain.gain.setValueAtTime(0.001, startTime);
  gain.gain.exponentialRampToValueAtTime(gainValue, startTime + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

  oscillator.connect(gain);
  gain.connect(context.destination);
  oscillator.start(startTime);
  oscillator.stop(startTime + duration + 0.03);
}

function playSound(kind) {
  const context = getAudioContext();
  const now = context.currentTime;

  if (kind === "success") {
    playTone(523.25, now, 0.14, "sine", 0.12);
    playTone(659.25, now + 0.1, 0.14, "sine", 0.12);
    playTone(783.99, now + 0.2, 0.22, "triangle", 0.14);
    return;
  }

  playTone(130.81, now, 0.2, "square", 0.08);
  playTone(98, now + 0.08, 0.22, "sawtooth", 0.06);
}

function celebrate() {
  const colors = ["#ff7a7a", "#ffd166", "#58c6a4", "#63b3ed", "#a78bfa", "#f472b6"];
  celebration.innerHTML = "";
  clearTimeout(celebrationTimer);

  for (let i = 0; i < 32; i++) {
    const piece = document.createElement("span");
    piece.className = "confetti";
    piece.style.setProperty("--x", `${12 + Math.random() * 76}%`);
    piece.style.setProperty("--y", `${8 + Math.random() * 24}%`);
    piece.style.setProperty("--drift", `${Math.random() * 180 - 90}px`);
    piece.style.setProperty("--color", colors[i % colors.length]);
    celebration.append(piece);
  }

  for (let i = 0; i < 4; i++) {
    const burst = document.createElement("span");
    burst.className = "firework";
    burst.style.setProperty("--x", `${20 + Math.random() * 60}%`);
    burst.style.setProperty("--y", `${18 + Math.random() * 38}%`);
    burst.style.setProperty("--color", colors[(i + 2) % colors.length]);
    celebration.append(burst);
  }

  const pet = document.createElement("span");
  pet.className = "dancing-pet";
  pet.innerHTML = Math.random() > 0.5 ? "&#128049;" : "&#128054;";
  celebration.append(pet);

  celebrationTimer = setTimeout(() => {
    celebration.innerHTML = "";
  }, 1000);
}

function svgFor(word) {
  const [main, soft] = word.colors;
  const common = `viewBox="0 0 180 180" role="img" aria-label="${word.english}"`;
  const bg = `<rect x="8" y="8" width="164" height="164" rx="30" fill="${soft}"/>`;

  const pictures = {
    more: `${bg}<circle cx="91" cy="91" r="54" fill="${main}"/><path d="M91 58v66M58 91h66" stroke="#fff" stroke-width="15" stroke-linecap="round"/><circle cx="129" cy="51" r="13" fill="#ffd166"/><circle cx="51" cy="129" r="13" fill="#63b3ed"/>`,
    close: `${bg}<path d="M53 38h74v105H53z" fill="${main}"/><path d="M72 48h55v95H72z" fill="#fff7ed"/><circle cx="116" cy="92" r="6" fill="#7c2d12"/><path d="M43 37h94M43 143h94" stroke="#7c2d12" stroke-width="8" stroke-linecap="round"/>`,
    store: `${bg}<path d="M45 78h90v63H45z" fill="#fff"/><path d="M38 56h104l-9 29H47z" fill="${main}"/><path d="M54 56v29M78 56v29M102 56v29M126 56v29" stroke="#fff" stroke-width="6"/><path d="M67 105h46M67 123h28" stroke="${main}" stroke-width="9" stroke-linecap="round"/>`,
    same: `${bg}<circle cx="69" cy="86" r="33" fill="${main}"/><circle cx="111" cy="86" r="33" fill="#60a5fa"/><path d="M58 133h64M58 149h64" stroke="#4c1d95" stroke-width="12" stroke-linecap="round"/>`,
    white: `<rect x="8" y="8" width="164" height="164" rx="30" fill="#e2e8f0"/><circle cx="90" cy="90" r="52" fill="#fff"/><path d="M63 69c14-16 40-16 54 0M65 113c16 13 34 13 50 0" stroke="${main}" stroke-width="9" stroke-linecap="round"/><path d="M65 88h50" stroke="#cbd5e1" stroke-width="8" stroke-linecap="round"/>`,
    online: `${bg}<rect x="42" y="52" width="96" height="64" rx="8" fill="${main}"/><rect x="54" y="64" width="72" height="40" rx="4" fill="#dbeafe"/><path d="M33 128h114l-13 15H46z" fill="#1e3a8a"/><circle cx="90" cy="84" r="16" fill="#fff"/><path d="M74 84h32M90 68c8 9 8 23 0 32M90 68c-8 9-8 23 0 32" stroke="${main}" stroke-width="5" stroke-linecap="round"/>`,
    stop: `${bg}<path d="M73 42h34l24 24v34l-24 24H73l-24-24V66z" fill="${main}"/><path d="M63 83h54" stroke="#fff" stroke-width="12" stroke-linecap="round"/><path d="M90 123v26" stroke="#7f1d1d" stroke-width="9" stroke-linecap="round"/>`,
    him: `${bg}<circle cx="90" cy="61" r="25" fill="#fbbf24"/><path d="M49 144c5-31 21-47 41-47s36 16 41 47z" fill="${main}"/><path d="M75 64c8 7 22 7 30 0" stroke="#78350f" stroke-width="6" stroke-linecap="round"/><path d="M50 111l-18 16M130 111l18 16" stroke="${main}" stroke-width="10" stroke-linecap="round"/>`,
    name: `${bg}<rect x="40" y="59" width="100" height="72" rx="14" fill="${main}"/><circle cx="62" cy="82" r="8" fill="#fff"/><path d="M79 82h42M58 106h64" stroke="#fff" stroke-width="9" stroke-linecap="round"/><path d="M62 59c4-18 52-18 56 0" fill="none" stroke="#be185d" stroke-width="8"/>`,
    mouth: `${bg}<path d="M44 94c18-26 74-26 92 0-17 39-75 39-92 0z" fill="${main}"/><path d="M56 94h68" stroke="#fff" stroke-width="9" stroke-linecap="round"/><path d="M68 116c14 9 30 9 44 0" stroke="#881337" stroke-width="7" stroke-linecap="round"/>`,
  };

  return `<svg ${common}>${pictures[word.kind]}</svg>`;
}

function setMode(mode) {
  tabs.forEach((tab) => tab.classList.toggle("is-active", tab.dataset.mode === mode));
  panels.forEach((panel) => panel.classList.toggle("hidden", panel.dataset.panel !== mode));
  if (mode === "cards") renderCard();
  if (mode === "build") renderBuild();
  if (mode === "quiz") renderQuiz();
}

function setFeedback(message, tone = "") {
  if (!feedback) return;
  feedback.textContent = message;
  feedback.className = `feedback ${tone}`.trim();
}

function addStar() {
  stars += 1;
  starsEl.textContent = stars.toString();
  scorePill.classList.remove("reward-pop");
  void scorePill.offsetWidth;
  scorePill.classList.add("reward-pop");

  const flyingStar = document.createElement("span");
  flyingStar.className = "flying-star";
  flyingStar.textContent = "★";
  scorePill.append(flyingStar);
  setTimeout(() => flyingStar.remove(), 780);
}

function renderCard() {
  const word = words[cardIndex];
  cardArt.innerHTML = svgFor(word);
  cardHebrew.textContent = word.hebrew;
  cardEnglish.textContent = cardRevealed ? displayWord(word.english) : "????";
  revealCard.textContent = cardRevealed ? "Hide Word" : "Show Word";
}

function changeCard(step) {
  cardIndex = (cardIndex + step + words.length) % words.length;
  cardRevealed = false;
  renderCard();
  setFeedback("Look at the picture and Hebrew. Can you remember the spelling?");
}

function shuffle(text) {
  const letters = text.split("");
  for (let i = letters.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [letters[i], letters[j]] = [letters[j], letters[i]];
  }
  return letters.join("") === text ? letters.reverse() : letters;
}

function renderBuild() {
  const word = words[buildIndex];
  selectedLetters = [];
  shuffledLetters = shuffle(word.english);
  buildArt.innerHTML = svgFor(word);
  buildHebrew.textContent = word.hebrew;
  renderBuildLetters();
  setFeedback("Tap letters in order to build the English word.");
}

function renderBuildLetters() {
  const word = words[buildIndex];
  answerSlots.innerHTML = word.english
    .split("")
    .map((_, index) => `<button class="slot" type="button" data-remove="${index}">${selectedLetters[index] ? displayLetter(selectedLetters[index].letter, index) : ""}</button>`)
    .join("");

  letterBank.innerHTML = shuffledLetters
    .map(
      (letter, index) =>
        `<button class="letter" type="button" data-letter="${index}" ${selectedLetters.some((item) => item.index === index) ? "disabled" : ""}>${letter.toLowerCase()}</button>`,
    )
    .join("");
}

function addBuildHint() {
  const word = words[buildIndex].english;
  if (selectedLetters.length >= word.length) return;

  const nextPosition = selectedLetters.length;
  const nextLetter = word[nextPosition];
  const usedIndexes = new Set(selectedLetters.map((item) => item.index));
  const nextIndex = shuffledLetters.findIndex((letter, index) => letter === nextLetter && !usedIndexes.has(index));

  if (nextIndex >= 0) {
    selectedLetters.push({ index: nextIndex, letter: shuffledLetters[nextIndex] });
    renderBuildLetters();
  }
}

function checkBuildAnswer() {
  const word = words[buildIndex].english;
  const answer = normalizeAnswer(selectedLetters.map((item) => item.letter).join(""));
  if (answer === word) {
    playSound("success");
    celebrate();
    addStar();
    buildIndex = (buildIndex + 1) % words.length;
    setFeedback(`Excellent. ${displayWord(word)} is correct!`, "good");
    setTimeout(renderBuild, 850);
  } else {
    playSound("wrong");
    setFeedback("Almost. Try the letters again from the beginning.", "try");
  }
}

function renderQuiz() {
  const word = words[quizIndex];
  quizArt.innerHTML = svgFor(word);
  quizHebrew.textContent = word.hebrew;
  quizInput.value = "";
  setFeedback("Type the English word. Use the picture and Hebrew to remember it.");
}

function checkQuizAnswer() {
  const word = words[quizIndex].english;
  const answer = normalizeAnswer(quizInput.value);
  if (answer === word) {
    playSound("success");
    celebrate();
    addStar();
    quizIndex = (quizIndex + 1) % words.length;
    setFeedback(`Great spelling. ${displayWord(word)}!`, "good");
    setTimeout(renderQuiz, 850);
  } else {
    playSound("wrong");
    setFeedback("Not yet. Check each letter and try again.", "try");
  }
}

tabs.forEach((tab) => {
  tab.addEventListener("click", () => setMode(tab.dataset.mode));
});

prevCard.addEventListener("click", () => changeCard(-1));
nextCard.addEventListener("click", () => changeCard(1));
revealCard.addEventListener("click", () => {
  cardRevealed = !cardRevealed;
  if (cardRevealed) addStar();
  renderCard();
  setFeedback(cardRevealed ? "Say the letters out loud, then hide it and try again." : "Hidden. Can you spell it?");
});

letterBank.addEventListener("click", (event) => {
  const button = event.target.closest("[data-letter]");
  if (!button || selectedLetters.length >= words[buildIndex].english.length) return;
  const index = Number(button.dataset.letter);
  selectedLetters.push({ index, letter: shuffledLetters[index] });
  renderBuildLetters();
});

answerSlots.addEventListener("click", (event) => {
  const button = event.target.closest("[data-remove]");
  if (!button) return;
  const index = Number(button.dataset.remove);
  selectedLetters.splice(index, 1);
  renderBuildLetters();
});

clearBuild.addEventListener("click", () => {
  selectedLetters = [];
  renderBuildLetters();
  setFeedback("Cleared. Try building it again.");
});

checkBuild.addEventListener("click", checkBuildAnswer);

hintQuiz.addEventListener("click", () => {
  const word = words[quizIndex].english;
  const answer = normalizeAnswer(quizInput.value);
  let correctPrefixLength = 0;
  while (correctPrefixLength < answer.length && answer[correctPrefixLength] === word[correctPrefixLength]) {
    correctPrefixLength++;
  }

  quizInput.value = displayWord(word.slice(0, Math.min(word.length, correctPrefixLength + 1)));
  quizInput.focus({ preventScroll: true });
  setFeedback("Hint added. Finish the rest of the word.");
});

hintBuild.addEventListener("click", addBuildHint);
checkQuiz.addEventListener("click", checkQuizAnswer);
quizInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") checkQuizAnswer();
});

renderCard();
renderBuild();
renderQuiz();
setMode("build");
