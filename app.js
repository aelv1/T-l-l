const questions = window.PICTURE_QUIZ_QUESTIONS;

const welcomeScreen = document.querySelector("#welcome-screen");
const gameScreen = document.querySelector("#game-screen");
const emptyState = document.querySelector("#empty-state");
const questionState = document.querySelector("#question-state");
const finishedState = document.querySelector("#finished-state");
const lostState = document.querySelector("#lost-state");
const emptyTitle = document.querySelector("#empty-title");
const emptyDescription = document.querySelector("#empty-description");
const lostMessage = document.querySelector("#lost-message");
const quizCard = document.querySelector(".quiz-card");
const progressLabel = document.querySelector("#progress-label");
const scoreLabel = document.querySelector("#score-label");
const heartsLabel = document.querySelector("#hearts-label");
const reactionEffects = document.querySelector("#reaction-effects");
const quizPhoto = document.querySelector("#quiz-photo");
const answerForm = document.querySelector("#answer-form");
const answerInput = document.querySelector("#answer-input");
const checkButton = document.querySelector("#check-button");
const nextButton = document.querySelector("#next-button");
const nextButtonLabel = document.querySelector("#next-button-label");
const feedback = document.querySelector("#feedback");
const finishScore = document.querySelector("#finish-score");

let quizQuestions = [];
let quizIndex = 0;
let score = 0;
const maxHearts = 3;
let hearts = maxHearts;
let audioContext;

function showQuizState(state) {
  emptyState.hidden = state !== "empty";
  questionState.hidden = state !== "question";
  finishedState.hidden = state !== "finished";
  lostState.hidden = state !== "lost";
}

function hasValidQuestions() {
  return Array.isArray(questions) && questions.every((question) => (
    question &&
    typeof question === "object" &&
    typeof question.image === "string" &&
    typeof question.answer === "string" &&
    question.image.trim() &&
    question.answer.trim()
  ));
}

function startQuiz() {
  if (!hasValidQuestions() || questions.length === 0) return;

  hearts = maxHearts;
  updateHearts();
  quizQuestions = [...questions];
  for (let index = quizQuestions.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [quizQuestions[index], quizQuestions[randomIndex]] = [quizQuestions[randomIndex], quizQuestions[index]];
  }
  quizIndex = 0;
  score = 0;
  scoreLabel.textContent = "0 oikein";
  showQuestion();
}

function updateHearts() {
  heartsLabel.textContent = "❤️".repeat(hearts) + "♡".repeat(maxHearts - hearts);
  heartsLabel.setAttribute("aria-label", `${hearts} ${hearts === 1 ? "sydän" : "sydäntä"} jäljellä`);
}

function showQuestion() {
  if (quizIndex >= quizQuestions.length) {
    finishScore.textContent = `Sait ${score} oikein!`;
    progressLabel.textContent = "Visa suoritettu";
    quizCard.classList.remove("is-correct", "is-wrong");
    showWinConfetti();
    showQuizState("finished");
    return;
  }

  const question = quizQuestions[quizIndex];
  quizPhoto.src = question.image;
  quizPhoto.alt = `Kysymys ${quizIndex + 1}`;
  progressLabel.textContent = `Kysymys ${quizIndex + 1}`;
  nextButtonLabel.textContent = quizIndex === quizQuestions.length - 1 ? "Näytä tulos" : "Seuraava kysymys";
  answerInput.value = "";
  answerInput.disabled = false;
  answerInput.classList.remove("is-correct", "is-wrong");
  checkButton.hidden = false;
  nextButton.hidden = true;
  feedback.textContent = "";
  feedback.className = "feedback";
  quizCard.classList.remove("is-correct", "is-wrong");
  reactionEffects.replaceChildren();
  showQuizState("question");
}

function showReaction(isCorrect) {
  const symbols = isCorrect
    ? ["✨", "🎉", "✦", "🎊", "💚", "✨", "🎉"]
    : ["😢", "😞", "☹️", "😔", "💔", "😢", "😞"];

  quizCard.classList.add(isCorrect ? "is-correct" : "is-wrong");
  symbols.forEach((symbol, index) => {
    const particle = document.createElement("span");
    particle.className = `reaction-particle ${isCorrect ? "is-correct" : "is-wrong"}`;
    particle.textContent = symbol;
    particle.style.left = `${10 + (index * 13)}%`;
    particle.style.top = `${15 + ((index * 29) % 70)}%`;
    particle.style.animationDelay = `${(index % 4) * 55}ms`;
    reactionEffects.append(particle);
  });
}

function showWinConfetti() {
  const colors = ["#c51f2e", "#111", "#d8ad32", "#4b8c5a", "#3478bf", "#ed7838", "#8652a1"];
  reactionEffects.replaceChildren();
  for (let index = 0; index < 72; index += 1) {
    const particle = document.createElement("span");
    particle.className = "win-confetti";
    particle.style.left = `${Math.random() * 100}%`;
    particle.style.width = `${5 + Math.random() * 6}px`;
    particle.style.height = `${8 + Math.random() * 8}px`;
    particle.style.backgroundColor = colors[index % colors.length];
    particle.style.animationDelay = `${Math.random() * 650}ms`;
    particle.style.setProperty("--confetti-drift", `${Math.round((Math.random() - 0.5) * 140)}px`);
    particle.style.setProperty("--confetti-fall", `${Math.round(240 + Math.random() * 190)}px`);
    particle.style.setProperty("--confetti-spin", `${Math.round((Math.random() - 0.5) * 900)}deg`);
    reactionEffects.append(particle);
  }
}

function playAnswerSound(isCorrect) {
  const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextConstructor) {
    console.warn("Selain ei tue äänipalautteen toistamiseen tarvittavaa Web Audio APIa.");
    return;
  }

  if (!audioContext) audioContext = new AudioContextConstructor();

  const playTones = () => {
    const startTime = audioContext.currentTime;
    const tones = isCorrect
      ? [
          { frequency: 523.25, delay: 0, duration: 0.15, type: "sine", volume: 0.07 },
          { frequency: 659.25, delay: 0.1, duration: 0.17, type: "sine", volume: 0.07 },
          { frequency: 783.99, delay: 0.2, duration: 0.24, type: "sine", volume: 0.08 },
        ]
      : [
          { frequency: 320, endFrequency: 170, delay: 0, duration: 0.3, type: "triangle", volume: 0.08 },
          { frequency: 215, endFrequency: 125, delay: 0.09, duration: 0.28, type: "sawtooth", volume: 0.035 },
        ];

    tones.forEach((tone) => {
      const oscillator = audioContext.createOscillator();
      const envelope = audioContext.createGain();
      const toneStart = startTime + tone.delay;
      const toneEnd = toneStart + tone.duration;

      oscillator.type = tone.type;
      oscillator.frequency.setValueAtTime(tone.frequency, toneStart);
      if (tone.endFrequency) oscillator.frequency.exponentialRampToValueAtTime(tone.endFrequency, toneEnd);
      envelope.gain.setValueAtTime(0.0001, toneStart);
      envelope.gain.exponentialRampToValueAtTime(tone.volume, toneStart + 0.02);
      envelope.gain.exponentialRampToValueAtTime(0.0001, toneEnd);
      oscillator.connect(envelope);
      envelope.connect(audioContext.destination);
      oscillator.start(toneStart);
      oscillator.stop(toneEnd);
    });
  };

  if (audioContext.state === "running") {
    playTones();
  } else {
    audioContext.resume().then(playTones).catch((error) => {
      console.error("Äänipalautteen käynnistäminen epäonnistui.", error);
    });
  }
}

function checkAnswer(event) {
  event.preventDefault();
  if (quizIndex >= quizQuestions.length || answerInput.disabled) return;

  const question = quizQuestions[quizIndex];
  const submittedAnswer = answerInput.value.trim().normalize("NFC").toLocaleLowerCase().replace(/\s+/g, " ");
  const correctAnswer = question.answer.trim().normalize("NFC").toLocaleLowerCase().replace(/\s+/g, " ");
  const isCorrect = submittedAnswer === correctAnswer;

  answerInput.disabled = true;
  checkButton.hidden = true;
  nextButton.hidden = false;
  if (isCorrect) {
    score += 1;
    scoreLabel.textContent = `${score} oikein`;
    answerInput.classList.add("is-correct");
    feedback.textContent = "Hyvin tiedetty!";
    feedback.classList.add("is-correct");
  } else {
    answerInput.classList.add("is-wrong");
    feedback.textContent = "No voi itku, ei osunut!";
    feedback.classList.add("is-wrong");
    hearts -= 1;
    updateHearts();
    if (hearts === 0) {
      lostMessage.textContent = `Sait ${score} oikein ennen kuin sydämet loppuivat.`;
      progressLabel.textContent = "Peli päättyi";
      showQuizState("lost");
    }
  }
  showReaction(isCorrect);
  playAnswerSound(isCorrect);
}

function initialize() {
  if (!hasValidQuestions()) {
    console.error("Visan asetuksissa on virhe. Tarkista questions.js-tiedoston merkinnät.");
    emptyTitle.textContent = "Visan asetuksissa on korjattavaa";
    emptyDescription.textContent = "Varmista, että jokaisessa merkinnässä on kuvan polku ja vastaus.";
    progressLabel.textContent = "Visa ei ole käytettävissä";
    showQuizState("empty");
    return;
  }

  if (questions.length === 0) {
    emptyTitle.textContent = "Visasi odottaa";
    emptyDescription.textContent = "Lisää kuvat ja vastaukset questions.js-tiedostoon aloittaaksesi.";
    progressLabel.textContent = "Ei vielä kysymyksiä";
    showQuizState("empty");
    return;
  }

  progressLabel.textContent = "Valmiina kun olet";
  showQuizState("empty");
}

document.querySelector("#welcome-start").addEventListener("click", () => {
  welcomeScreen.hidden = true;
  gameScreen.hidden = false;
  startQuiz();
});
answerForm.addEventListener("submit", checkAnswer);
nextButton.addEventListener("click", () => {
  quizIndex += 1;
  showQuestion();
});
document.querySelector("#again-button").addEventListener("click", startQuiz);
document.querySelector("#lost-again-button").addEventListener("click", startQuiz);

initialize();
