const STORAGE_KEY = "studyflow_biocell_v2";

let state = loadState();
let selectedChoiceIndices = [];
let pauseInterval = null;
let pauseSecondsLeft = 120;
let selectedPhotoFiles = [];
let flashcardFlipped = false;

function getAllQuestions() {
  const imported = Array.isArray(state.importedQuestions) ? state.importedQuestions : [];
  return [...BASE_QUESTIONS, ...imported];
}

function defaultState() {
  return {
    xp: 0,
    importedChapters: [],
    importedQuestions: [],
    importedFlashcards: [],
    ficheIndex: 0,
    flashcardIndex: 0,
    masteredFlashcardKeys: [],
    seriesOrder: shuffleArray(BASE_QUESTIONS.map((q) => q.id)),
    currentIndex: 0,
    answeredIds: [],
    correctIds: []
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem("studyflow_biocell_v1");
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw);

    const importedChapters = Array.isArray(parsed.importedChapters) ? parsed.importedChapters : [];
    const importedQuestions = Array.isArray(parsed.importedQuestions) ? parsed.importedQuestions : [];
    const importedFlashcards = Array.isArray(parsed.importedFlashcards) ? parsed.importedFlashcards : [];
    const masteredFlashcardKeys = Array.isArray(parsed.masteredFlashcardKeys) ? parsed.masteredFlashcardKeys : [];

    const allQuestions = [...BASE_QUESTIONS, ...importedQuestions];
    const validIds = new Set(allQuestions.map((q) => q.id));

    let filteredOrder = Array.isArray(parsed.seriesOrder)
      ? parsed.seriesOrder.filter((id) => validIds.has(id))
      : [];

    if (filteredOrder.length !== allQuestions.length) {
      filteredOrder = shuffleArray(allQuestions.map((q) => q.id));
    }

    const maxFicheIdx = Math.max(importedChapters.length - 1, 0);
    const maxFcIdx = Math.max(importedFlashcards.length - 1, 0);

    return {
      xp: Number(parsed.xp) || 0,
      importedChapters,
      importedQuestions,
      importedFlashcards,
      ficheIndex: Math.min(Number(parsed.ficheIndex) || 0, maxFicheIdx),
      flashcardIndex: Math.min(Number(parsed.flashcardIndex) || 0, maxFcIdx),
      masteredFlashcardKeys,
      seriesOrder: filteredOrder,
      currentIndex: Math.min(Number(parsed.currentIndex) || 0, Math.max(filteredOrder.length - 1, 0)),
      answeredIds: Array.isArray(parsed.answeredIds) ? parsed.answeredIds : [],
      correctIds: Array.isArray(parsed.correctIds) ? parsed.correctIds : []
    };
  } catch (e) {
    return defaultState();
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function normalizeText(str) {
  return String(str || "")
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function getFlashcardKey(fc, idx) {
  return `${idx}:${fc.chapter || ""}:${fc.front}`;
}

function getSeriesQuestions() {
  const all = getAllQuestions();
  const mapById = new Map(all.map((q) => [q.id, q]));
  return state.seriesOrder.map((id) => mapById.get(id)).filter(Boolean);
}

function getCurrentQuestion() {
  const series = getSeriesQuestions();
  return series[state.currentIndex] || series[0];
}

function formatSeconds(sec) {
  const m = String(Math.floor(sec / 60)).padStart(2, "0");
  const s = String(sec % 60).padStart(2, "0");
  return `${m}:${s}`;
}

function startBrainPause() {
  const panel = document.getElementById("pausePanel");
  panel.style.display = "block";
  pauseSecondsLeft = 120;
  document.getElementById("pauseTimerText").textContent = `Pause active : ${formatSeconds(pauseSecondsLeft)}`;
  if (pauseInterval) clearInterval(pauseInterval);
  pauseInterval = setInterval(() => {
    if (pauseSecondsLeft > 0) {
      pauseSecondsLeft--;
      document.getElementById("pauseTimerText").textContent = `Pause active : ${formatSeconds(pauseSecondsLeft)}`;
    } else {
      clearInterval(pauseInterval);
      document.getElementById("pauseTimerText").textContent = "Pause terminée (00:00) — tu peux valider !";
    }
  }, 1000);
}

function completeBrainPause() {
  if (pauseInterval) clearInterval(pauseInterval);
  state.xp += 10;
  saveState();
  updateHUD();
  document.getElementById("pausePanel").style.display = "none";
  document.getElementById("pauseMsg").textContent = "Bien joué : +10 XP ajoutés après ta pause cerveau.";
}

/* ---------- FICHES ---------- */

function renderFiches() {
  const container = document.getElementById("fichesContainer");
  if (!container) return;

  const chapters = Array.isArray(state.importedChapters) ? state.importedChapters : [];
  if (chapters.length === 0) {
    container.innerHTML = `
      <h2 class="card-title">Fiches de révision BUT GB SEE</h2>
      <p class="card-sub">Aucune fiche enregistrée pour le moment. Importe un chapitre dans l'onglet <strong>Importer</strong> pour afficher ici sa synthèse, ses points clés et les compléments du programme BUT GB SEE.</p>
      <button type="button" class="btn-inline primary-sm" onclick="switchTab('import')">Aller à l'onglet Importer</button>
    `;
    return;
  }

  if (state.ficheIndex >= chapters.length) {
    state.ficheIndex = 0;
  }

  const chapter = chapters[state.ficheIndex];
  const fiche = chapter.fiche || {};
  const summary = fiche.summary ? String(fiche.summary) : "Aucune synthèse fournie pour ce chapitre.";
  const keyPoints = Array.isArray(fiche.keyPoints) ? fiche.keyPoints : [];
  const complements = Array.isArray(fiche.programComplements) ? fiche.programComplements : [];

  const selectorHtml = chapters.length > 1
    ? `<select onchange="selectFicheChapter(this.value)" aria-label="Choisir un chapitre">
        ${chapters.map((c, idx) => `<option value="${idx}" ${idx === state.ficheIndex ? "selected" : ""}>${idx + 1}. ${c.title}</option>`).join("")}
      </select>`
    : "";

  const keyPointsHtml = keyPoints.length > 0
    ? `<ul class="fiche-list">${keyPoints.map((pt) => `<li>${pt}</li>`).join("")}</ul>`
    : `<p style="margin:0;color:var(--muted);font-size:0.92rem;">Aucun point clé listé.</p>`;

  const complementsHtml = complements.length > 0
    ? `<ul class="fiche-list">${complements.map((comp) => `<li>${comp}</li>`).join("")}</ul>`
    : `<p style="margin:0;color:var(--muted);font-size:0.92rem;">Aucun complément programme ajouté.</p>`;

  container.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:10px;">
      <div>
        <span class="tag">Fiche ${state.ficheIndex + 1} / ${chapters.length}</span>
        <span class="tag cyan-tag">Programme BUT GB SEE</span>
      </div>
      <button type="button" class="btn-inline" onclick="deleteCurrentChapter()" style="padding:6px 10px;font-size:0.82rem;">Supprimer ce chapitre</button>
    </div>

    ${selectorHtml}

    <h2 class="card-title" style="margin-top:8px;">${chapter.title}</h2>

    <div class="fiche-section">
      <div class="fiche-section-title">Synthèse du cours</div>
      <p style="margin:0;line-height:1.55;">${summary}</p>
    </div>

    <div class="fiche-section">
      <div class="fiche-section-title">Points clés à retenir</div>
      ${keyPointsHtml}
    </div>

    <div class="fiche-section complement-box">
      <div class="fiche-section-title">Compléments programme BUT GB SEE</div>
      ${complementsHtml}
    </div>

    <div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:space-between;align-items:center;margin-top:14px;">
      <div style="display:flex;gap:8px;">
        <button type="button" class="btn-inline" onclick="prevFiche()" ${state.ficheIndex === 0 ? "disabled" : ""}>Fiche précédente</button>
        <button type="button" class="btn-inline" onclick="nextFiche()" ${chapters.length <= 1 ? "disabled" : ""}>Fiche suivante</button>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        <button type="button" class="btn-inline primary-sm" onclick="switchTab('quiz')">S'entraîner au Quiz</button>
        <button type="button" class="btn-inline" onclick="switchTab('flashcards')">Flashcards</button>
      </div>
    </div>
  `;
}

function selectFicheChapter(idx) {
  state.ficheIndex = Number(idx) || 0;
  saveState();
  renderFiches();
}

function nextFiche() {
  if (state.importedChapters.length === 0) return;
  state.ficheIndex = (state.ficheIndex + 1) % state.importedChapters.length;
  saveState();
  renderFiches();
}

function prevFiche() {
  if (state.ficheIndex > 0) {
    state.ficheIndex--;
    saveState();
    renderFiches();
  }
}

function deleteCurrentChapter() {
  if (state.importedChapters.length === 0) return;
  const removed = state.importedChapters[state.ficheIndex];
  const title = removed.title;

  state.importedChapters.splice(state.ficheIndex, 1);
  state.importedQuestions = state.importedQuestions.filter((q) => q.chapter !== title);
  state.importedFlashcards = state.importedFlashcards.filter((fc) => fc.chapter !== title);

  const validIds = new Set(getAllQuestions().map((q) => q.id));
  state.seriesOrder = state.seriesOrder.filter((id) => validIds.has(id));
  if (state.seriesOrder.length === 0) {
    state.seriesOrder = shuffleArray(getAllQuestions().map((q) => q.id));
  }
  state.currentIndex = Math.min(state.currentIndex, state.seriesOrder.length - 1);
  state.ficheIndex = Math.max(0, Math.min(state.ficheIndex, state.importedChapters.length - 1));
  state.flashcardIndex = 0;

  saveState();
  updateHUD();
  renderFiches();
}

/* ---------- QUIZ ---------- */

function renderQuestion() {
  const series = getSeriesQuestions();
  const q = getCurrentQuestion();
  selectedChoiceIndices = [];

  const isMulti = q.type === "MCQ" && q.correct_indices.length > 1;
  const typeLabel = q.type === "MCQ"
    ? (isMulti ? "QCM (plusieurs réponses possibles)" : "QCM (1 réponse)")
    : "Question à trous";

  let bodyHtml = "";
  if (q.type === "MCQ") {
    bodyHtml = q.choices
      .map((choice, idx) => {
        const num = idx + 1;
        return `<button type="button" class="choice-btn" id="choice-${num}" onclick="toggleChoice(${num})">${num}. ${choice}</button>`;
      })
      .join("");
  } else {
    bodyHtml = `<input type="text" id="fillInput" placeholder="Écris ta réponse ici..." autocomplete="off" />`;
  }

  document.getElementById("quizContainer").innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:10px;">
      <div>
        <span class="tag">Question ${state.currentIndex + 1} / ${series.length}</span>
        <span class="tag">${typeLabel}</span>
      </div>
      <span class="tag">${q.chapter ? q.chapter : `ID #${q.id}`}</span>
    </div>
    <h2 class="card-title" style="line-height:1.45;margin-bottom:12px;">${q.question}</h2>
    <div>${bodyHtml}</div>
    <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:12px;">
      <button type="button" class="btn-inline primary-sm" onclick="submitAnswer()">Valider</button>
      <button type="button" class="btn-inline" onclick="prevQuestion()" ${state.currentIndex === 0 ? "disabled" : ""}>Précédente</button>
      <button type="button" class="btn-inline" onclick="nextQuestion()">Suivante</button>
    </div>
    <div id="feedbackBox"></div>
  `;

  if (q.type === "FillInTheBlanks") {
    const input = document.getElementById("fillInput");
    if (input) {
      input.addEventListener("keydown", (e) => {
        if (e.key === "Enter") submitAnswer();
      });
    }
  }
}

function toggleChoice(num) {
  const q = getCurrentQuestion();
  const isMulti = q.correct_indices.length > 1;
  const btn = document.getElementById(`choice-${num}`);

  if (!isMulti) {
    document.querySelectorAll(".choice-btn").forEach((b) => b.classList.remove("selected"));
    selectedChoiceIndices = [num];
    btn.classList.add("selected");
    return;
  }

  if (selectedChoiceIndices.includes(num)) {
    selectedChoiceIndices = selectedChoiceIndices.filter((x) => x !== num);
    btn.classList.remove("selected");
  } else {
    selectedChoiceIndices.push(num);
    selectedChoiceIndices.sort((a, b) => a - b);
    btn.classList.add("selected");
  }
}

function submitAnswer() {
  const q = getCurrentQuestion();
  const expectedText = q.correct_answers.join(" / ");

  if (q.type === "MCQ") {
    if (selectedChoiceIndices.length === 0) {
      showFeedback("wrong", expectedText, "Sélectionne au moins une proposition avant de valider.", q);
      return;
    }

    const expected = [...q.correct_indices].sort((a, b) => a - b);
    const chosen = [...selectedChoiceIndices].sort((a, b) => a - b);

    const isExact =
      expected.length === chosen.length &&
      expected.every((val, i) => val === chosen[i]);

    const hasCorrect = chosen.some((val) => expected.includes(val));
    const hasWrong = chosen.some((val) => !expected.includes(val));

    if (isExact) {
      showFeedback("correct", expectedText, "", q);
    } else if (hasCorrect && !hasWrong && expected.length > 1) {
      showFeedback("partial", expectedText, "Réponse incomplète : il manque au moins une bonne option.", q);
    } else {
      showFeedback("wrong", expectedText, "", q);
    }
    return;
  }

  const input = document.getElementById("fillInput");
  const userVal = normalizeText(input ? input.value : "");
  if (!userVal) {
    showFeedback("wrong", expectedText, "Écris une réponse dans le champ avant de valider.", q);
    return;
  }

  const expectedNorms = q.correct_answers.map(normalizeText);
  if (expectedNorms.includes(userVal)) {
    showFeedback("correct", expectedText, "", q);
  } else {
    showFeedback("wrong", expectedText, "", q);
  }
}

function showFeedback(status, expectedText, detailText, q = getCurrentQuestion()) {
  const alreadyAnswered = state.answeredIds.includes(q.id);

  let borderColor = "var(--err)";
  let title = "À revoir";

  if (status === "correct") {
    borderColor = "var(--ok)";
    title = alreadyAnswered ? "Bonne réponse (déjà validée)" : "Bonne réponse (+15 XP)";
    if (!alreadyAnswered) {
      state.xp += 15;
      state.answeredIds.push(q.id);
      if (!state.correctIds.includes(q.id)) {
        state.correctIds.push(q.id);
      }
      saveState();
      updateHUD();
    }
  } else if (status === "partial") {
    borderColor = "var(--partial)";
    title = alreadyAnswered ? "Réponse partielle (déjà enregistrée)" : "Réponse partielle (+5 XP)";
    if (!alreadyAnswered) {
      state.xp += 5;
      state.answeredIds.push(q.id);
      saveState();
      updateHUD();
    }
  }

  const extraLine = detailText
    ? `<br/><span style="color:var(--muted);font-size:0.86rem;">${detailText}</span>`
    : "";

  const justifLine = q.justification
    ? `<br/><span style="color:var(--muted);font-size:0.86rem;">${q.justification}</span>`
    : "";

  document.getElementById("feedbackBox").innerHTML = `
    <div class="feedback" style="border-left:4px solid ${borderColor}">
      <strong>${title}</strong><br/>
      <span>Réponse attendue : <strong>${expectedText}</strong></span>${extraLine}${justifLine}
    </div>
  `;
}

function nextQuestion() {
  const series = getSeriesQuestions();
  state.currentIndex = (state.currentIndex + 1) % series.length;
  saveState();
  renderQuestion();
}

function prevQuestion() {
  if (state.currentIndex > 0) {
    state.currentIndex--;
    saveState();
    renderQuestion();
  }
}

/* ---------- FLASHCARDS ---------- */

function renderFlashcards() {
  const container = document.getElementById("flashcardsContainer");
  if (!container) return;

  const cards = Array.isArray(state.importedFlashcards) ? state.importedFlashcards : [];
  if (cards.length === 0) {
    container.innerHTML = `
      <h2 class="card-title">Flashcards recto / verso</h2>
      <p class="card-sub">Tu n'as encore aucune flashcard importée. Importe un chapitre JSON dans l'onglet <strong>Importer</strong> pour commencer à réviser ici.</p>
      <button type="button" class="btn-inline primary-sm" onclick="switchTab('import')">Aller à l'onglet Importer</button>
    `;
    return;
  }

  if (state.flashcardIndex >= cards.length) {
    state.flashcardIndex = 0;
  }

  const fc = cards[state.flashcardIndex];
  const key = getFlashcardKey(fc, state.flashcardIndex);
  const isMastered = state.masteredFlashcardKeys.includes(key);

  const sideLabel = flashcardFlipped ? "Verso — Réponse" : "Recto — Question / Notion";
  const contentText = flashcardFlipped ? fc.back : fc.front;
  const hintText = flashcardFlipped
    ? "Clique sur la carte pour revenir au recto."
    : "Clique sur la carte pour révéler la réponse.";

  container.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
      <div>
        <span class="tag">Carte ${state.flashcardIndex + 1} / ${cards.length}</span>
        ${isMastered ? `<span class="tag ok-tag">Maîtrisée</span>` : ""}
      </div>
      <span class="tag">${fc.chapter || "Chapitre importé"}</span>
    </div>

    <div class="flashcard-stage ${flashcardFlipped ? "is-flipped" : ""}" onclick="flipFlashcard()">
      <div class="flashcard-side-label">${sideLabel}</div>
      <div class="flashcard-content">${contentText}</div>
      <div class="flashcard-hint">${hintText}</div>
    </div>

    <div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:space-between;align-items:center;">
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        <button type="button" class="btn-inline primary-sm" onclick="flipFlashcard()">Retourner</button>
        <button type="button" class="btn-inline warn-sm" onclick="markFlashcardReview()">À revoir</button>
        <button type="button" class="btn-inline ok-sm" onclick="markFlashcardMastered()">Maîtrisée (+5 XP)</button>
      </div>
      <div style="display:flex;gap:8px;">
        <button type="button" class="btn-inline" onclick="prevFlashcard()" ${state.flashcardIndex === 0 ? "disabled" : ""}>Précédente</button>
        <button type="button" class="btn-inline" onclick="nextFlashcard()">Suivante</button>
      </div>
    </div>
  `;
}

function flipFlashcard() {
  flashcardFlipped = !flashcardFlipped;
  renderFlashcards();
}

function nextFlashcard() {
  const cards = state.importedFlashcards;
  if (cards.length === 0) return;
  state.flashcardIndex = (state.flashcardIndex + 1) % cards.length;
  flashcardFlipped = false;
  saveState();
  renderFlashcards();
}

function prevFlashcard() {
  if (state.flashcardIndex > 0) {
    state.flashcardIndex--;
    flashcardFlipped = false;
    saveState();
    renderFlashcards();
  }
}

function markFlashcardMastered() {
  const cards = state.importedFlashcards;
  if (cards.length === 0) return;

  const fc = cards[state.flashcardIndex];
  const key = getFlashcardKey(fc, state.flashcardIndex);
  if (!state.masteredFlashcardKeys.includes(key)) {
    state.masteredFlashcardKeys.push(key);
    state.xp += 5;
  }
  saveState();
  updateHUD();
  nextFlashcard();
}

function markFlashcardReview() {
  const cards = state.importedFlashcards;
  if (cards.length === 0) return;

  const fc = cards[state.flashcardIndex];
  const key = getFlashcardKey(fc, state.flashcardIndex);
  state.masteredFlashcardKeys = state.masteredFlashcardKeys.filter((k) => k !== key);
  saveState();
  updateHUD();
  nextFlashcard();
}

function resetFlashcardsProgress() {
  state.masteredFlashcardKeys = [];
  state.flashcardIndex = 0;
  flashcardFlipped = false;
  saveState();
  updateHUD();
  if (document.getElementById("screen-flashcards").classList.contains("active")) {
    renderFlashcards();
  }
}

/* ---------- IMPORT ---------- */

function handlePhotoSelection(event) {
  const files = Array.from(event.target.files || []);
  if (files.length === 0) return;

  selectedPhotoFiles = [...selectedPhotoFiles, ...files];
  renderPhotoPreviews();
  event.target.value = "";
}

function clearSelectedPhotos() {
  selectedPhotoFiles = [];
  renderPhotoPreviews();
}

function renderPhotoPreviews() {
  const countEl = document.getElementById("photoCountText");
  const gridEl = document.getElementById("photoPreviewGrid");

  if (!countEl || !gridEl) return;

  if (selectedPhotoFiles.length === 0) {
    countEl.textContent = "Aucune photo sélectionnée pour le moment.";
    gridEl.innerHTML = "";
    return;
  }

  countEl.textContent = `${selectedPhotoFiles.length} photo(s) sélectionnée(s) prête(s) à être envoyée(s) avec le prompt.`;
  gridEl.innerHTML = selectedPhotoFiles
    .map((file) => {
      const url = URL.createObjectURL(file);
      return `<img src="${url}" alt="${file.name}" class="photo-thumb" />`;
    })
    .join("");
}

function getButGbPromptText() {
  const schemaExample = {
    chapter: "Nom du chapitre",
    fiche: {
      summary: "Synthèse structurée, fidèle aux photos, avec flèches (→) pour les mécanismes",
      keyPoints: [
        "Définition / notion clé 1 (terme exact + unité si applicable)",
        "Mécanisme ou relation cause → effet issu des photos"
      ],
      programComplements: [
        "Notion essentielle du programme officiel BUT GB SEE absente des photos"
      ]
    },
    questions: [
      {
        type: "MCQ",
        question: "Énoncé précis aligné BUT GB SEE",
        choices: ["Choix A", "Choix B", "Choix C", "Choix D"],
        correct_indices: [0],
        correct_answers: ["Choix A"],
        justification: "Explication claire reliant le cours et le programme BUT GB SEE."
      },
      {
        type: "FillInTheBlanks",
        question: "Question à réponse courte ou terme clé",
        correct_answers: ["Réponse attendue"],
        justification: "Explication courte et vérifiable."
      }
    ],
    flashcards: [
      {
        front: "Question ou notion recto (1 idée par carte)",
        back: "Réponse précise verso + repère (→ ou formule)"
      }
    ]
  };

  return [
    "Tu es un assistant pédagogique spécialisé en 1re année de BUT Génie Biologique (parcours SEE - Sciences de l'Environnement et de l'Écotechnologie).",
    "Analyse les photos de cours jointes et renvoie UNIQUEMENT un bloc de code JSON valide entouré de ```json et ``` (aucun texte avant ou après), afin de pouvoir utiliser le bouton Copier directement.",
    JSON.stringify(schemaExample, null, 2),
   [
      "Règles strictes (Fiche structurée, ludique et orientée examens BUT GB SEE) :",
      "- Filtre de pertinence : garde UNIQUEMENT ce qui est exigible en contrôle/partiel (définitions fondamentales, rôles, mécanismes, facteurs limitants, pièges classiques). Écarte anecdotes, exemples marginaux et détails de cours secondaires.",
      "- Structure & ludisme : rends fiche.summary et fiche.keyPoints très visuels et aérés (sauts de ligne, puces courtes, emojis sobres et utiles : 🎯 objectif, 📌 définition, ⚙️ mécanisme, ⚠️ piège, 📊 schéma).",
      "- fiche.summary : 2 lignes max → 🎯 Idée centrale + 📌 Enjeu écologique/biologique en 1 phrase.",
      "- fiche.keyPoints : 4 à 6 blocs thématiques courts (max 15–20 mots par ligne). Regroupe par thème plutôt que d'éparpiller. Si schéma présent : 1 ligne 📊 [Voir schéma du cours : <titre>] + ce qu'il faut repérer.",
      "- Chaînes de mécanismes : utilise → (ex. : Facteur A → Étape clé → Effet mesurable) sans réécrire tout le paragraphe.",
      "- Flashcards (4 à 6 max, haute valeur) : INTERDIT de faire des cartes sur des détails mineurs, dates anecdotiques ou formulations de prof. Cible uniquement : (1) concept/terme fondamental, (2) piège classique de QCM, (3) sens d'une flèche/mécanisme, (4) distinction entre 2 notions proches.",
      "- QCM (MCQ) : questions de compréhension ou d'application (pas du par cœur trivial) ; vérifie que correct_indices et correct_answers correspondent exactement.",
      "- Reste fidèle aux photos (signale brièvement tout passage illisible) ; dans programComplements, ajoute 1–2 notions majeures du programme BUT GB SEE vraiment manquantes.",
      "- PRIORITÉ SURLIGNAGE : repère visuellement les passages surlignés, soulignés, encadrés ou annotés (flèches, étoiles) sur les photos. Ce sont les priorités n°1 à intégrer dans fiche.keyPoints, les QCM et les flashcards.",
      "- Couleurs de surlignage (si discernables sans forcer) : traite les zones fluo/surlignées comme l'essentiel du chapitre ; si une couleur est ambiguë ou mal éclairée, ne l'invente pas, signale simplement qu'un repère visuel est présent.",
      "- Équilibre anti-biais : garde quand même les 1–2 notions clés du programme BUT GB SEE manquantes dans programComplements, même si tu ne les as pas surlignées."
    ].join("\n")
  ].join("\n\n");
}

async function copyButGbPrompt() {
  const promptText = getButGbPromptText();
  const statusEl = document.getElementById("promptCopyStatus");
  if (!statusEl) return;

  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(promptText);
      statusEl.innerHTML = `<div class="feedback" style="border-left:4px solid var(--ok)">Prompt BUT GB SEE copié ! Envoie tes photos avec ce prompt, puis colle le JSON obtenu ci-dessous.</div>`;
      return;
    }
  } catch (e) {
    // Fallback manuel si le presse-papier est bloqué
  }

  const safePromptText = promptText
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

  statusEl.innerHTML = `
    <div class="feedback" style="border-left:4px solid var(--partial)">
      <strong>Copie automatique indisponible : copie le prompt ci-dessous manuellement :</strong>
      <textarea rows="8" readonly>${safePromptText}</textarea>
    </div>
  `;
}

function setImportFeedback(ok, message) {
  const color = ok ? "var(--ok)" : "var(--err)";
  document.getElementById("importFeedback").innerHTML = `
    <div class="feedback" style="border-left:4px solid ${color}">${message}</div>
  `;
}

function clearImportInput() {
  const input = document.getElementById("importJsonInput");
  if (input) {
    input.value = "";
    input.focus();
  }
  const feedback = document.getElementById("importFeedback");
  if (feedback) {
    feedback.innerHTML = "";
  }
}

function fillImportExample() {
  const sample = {
    chapter: "Bio Cell — Exemple",
    fiche: {
      summary: "Synthèse du chapitre importé.",
      keyPoints: ["Point clé du cours", "Notion essentielle BUT GB SEE"],
      programComplements: ["Complément du programme officiel BUT GB SEE"]
    },
    questions: [
      {
        type: "MCQ",
        question: "Quelle structure délimite la cellule eucaryote du milieu extérieur ?",
        choices: ["La membrane plasmique", "La paroi pectocellulosique uniquement", "Le nucléole"],
        correct_indices: [1],
        correct_answers: ["La membrane plasmique"],
        justification: "La membrane plasmique est une bicouche lipidique commune à toutes les cellules."
      }
    ],
    flashcards: [
      {
        front: "Rôle principal des mitochondries ?",
        back: "Production d'ATP par phosphorylation oxydative."
      }
    ]
  };
  document.getElementById("importJsonInput").value = JSON.stringify(sample, null, 2);
}

function importChapterData() {
  const raw = document.getElementById("importJsonInput").value.trim();
  if (!raw) {
    setImportFeedback(false, "Colle d'abord le texte JSON de ton chapitre avant de cliquer sur Importer.");
    return;
  }

  let data;
  try {
    data = JSON.parse(raw);
  } catch (err) {
    setImportFeedback(false, "Format JSON invalide : vérifie que tu as bien copié tout le bloc du début à la fin.");
    return;
  }

  const chapterTitle = String(data.chapter || `Chapitre #${state.importedChapters.length + 1}`).trim();
  const existingIds = new Set(getAllQuestions().map((q) => q.id));
  let nextNumericId = 1000 + state.importedQuestions.length;

  const newQuestions = [];
  if (Array.isArray(data.questions)) {
    for (const item of data.questions) {
      if (!item || !item.question || !Array.isArray(item.correct_answers) || item.correct_answers.length === 0) {
        continue;
      }
      while (existingIds.has(nextNumericId)) nextNumericId++;
      existingIds.add(nextNumericId);

      const qType = item.type === "FillInTheBlanks" ? "FillInTheBlanks" : "MCQ";
      newQuestions.push({
        id: nextNumericId,
        chapter: chapterTitle,
        type: qType,
        question: String(item.question),
        choices: qType === "MCQ" && Array.isArray(item.choices) ? item.choices.map(String) : undefined,
        correct_indices: qType === "MCQ" && Array.isArray(item.correct_indices) ? item.correct_indices.map(Number) : undefined,
        correct_answers: item.correct_answers.map(String),
        justification: item.justification ? String(item.justification) : null
      });
      nextNumericId++;
    }
  }

  const newFlashcards = [];
  if (Array.isArray(data.flashcards)) {
    for (const fc of data.flashcards) {
      if (fc && fc.front && fc.back) {
        newFlashcards.push({
          chapter: chapterTitle,
          front: String(fc.front),
          back: String(fc.back)
        });
      }
    }
  }

  if (!data.fiche && newQuestions.length === 0 && newFlashcards.length === 0) {
    setImportFeedback(false, "Aucune fiche, question ou flashcard valide détectée dans ce bloc.");
    return;
  }

  state.importedChapters.push({
    title: chapterTitle,
    fiche: data.fiche || null,
    importedAt: new Date().toISOString()
  });
  state.ficheIndex = state.importedChapters.length - 1;

  if (newQuestions.length > 0) {
    state.importedQuestions.push(...newQuestions);
    state.seriesOrder.push(...newQuestions.map((q) => q.id));
  }

  if (newFlashcards.length > 0) {
    state.importedFlashcards.push(...newFlashcards);
  }

  saveState();
  updateHUD();
  setImportFeedback(
    true,
    `Chapitre « ${chapterTitle} » importé : fiche disponible dans l'onglet Fiches, +${newQuestions.length} question(s) au quiz et +${newFlashcards.length} flashcard(s).`
  );
}

/* ---------- HUD & NAVIGATION ---------- */

function updateHUD() {
  const series = getSeriesQuestions();
  const dailyGoal = 10;
  const reviewedCount = Math.min(state.answeredIds.length, dailyGoal);
  const percent = Math.round((reviewedCount / dailyGoal) * 100);

  document.getElementById("xpDisplay").innerHTML = `<span class="status-dot"></span><span>1j • ${state.xp} XP</span>`;
  document.getElementById("statsXp").textContent = state.xp;
  document.getElementById("statsAnswered").textContent = state.answeredIds.length;
  document.getElementById("statsTotal").textContent = series.length;
  document.getElementById("statsCorrect").textContent = state.correctIds.length;

  const fcMasteredEl = document.getElementById("statsFlashcardsMastered");
  const fcTotalEl = document.getElementById("statsFlashcardsTotal");
  if (fcMasteredEl && fcTotalEl) {
    fcMasteredEl.textContent = state.masteredFlashcardKeys.length;
    fcTotalEl.textContent = state.importedFlashcards.length;
  }

  const statsChaptersEl = document.getElementById("statsChapters");
  if (statsChaptersEl) {
    statsChaptersEl.textContent = state.importedChapters.length;
  }

  const importSummaryEl = document.getElementById("importSummary");
  if (importSummaryEl) {
    importSummaryEl.textContent = `Contenu enregistré : ${state.importedChapters.length} chapitre(s) importé(s), ${state.importedQuestions.length} question(s) ajoutée(s), ${state.importedFlashcards.length} flashcard(s).`;
  }

  const fillEl = document.getElementById("goalProgressFill");
  const notionsEl = document.getElementById("goalNotionsText");
  const percentEl = document.getElementById("goalPercentText");
  if (fillEl && notionsEl && percentEl) {
    fillEl.style.width = `${percent}%`;
    notionsEl.textContent = `${reviewedCount} / ${dailyGoal} notions revues`;
    percentEl.textContent = `${percent} %`;
  }
}

function switchTab(tab) {
  document.querySelectorAll(".screen").forEach((s) => s.classList.remove("active"));
  document.querySelectorAll("nav.bottom-nav button").forEach((b) => b.classList.remove("active"));
  document.getElementById(`screen-${tab}`).classList.add("active");
  document.getElementById(`nav-${tab}`).classList.add("active");
  updateHUD();
  if (tab === "fiches") renderFiches();
  if (tab === "quiz") renderQuestion();
  if (tab === "flashcards") {
    flashcardFlipped = false;
    renderFlashcards();
  }
}

function restartSeries(shuffle = true) {
  const ids = getAllQuestions().map((q) => q.id);
  state.seriesOrder = shuffle ? shuffleArray(ids) : ids;
  state.currentIndex = 0;
  state.answeredIds = [];
  state.correctIds = [];
  saveState();
  updateHUD();
  if (document.getElementById("screen-quiz").classList.contains("active")) {
    renderQuestion();
  }
}

function resetAll() {
  localStorage.removeItem(STORAGE_KEY);
  localStorage.removeItem("studyflow_biocell_v1");
  state = defaultState();
  flashcardFlipped = false;
  saveState();
  updateHUD();
  if (document.getElementById("screen-fiches").classList.contains("active")) {
    renderFiches();
  }
  if (document.getElementById("screen-quiz").classList.contains("active")) {
    renderQuestion();
  }
  if (document.getElementById("screen-flashcards").classList.contains("active")) {
    renderFlashcards();
  }
}

updateHUD();