const STORAGE_KEY = "studyflow_state_v2";

const DEFAULT_CHAPTERS = [
  {
    id: "exemple-bio-cell",
    title: "Exemple : La membrane plasmique",
    resource: "R1.01 Biologie",
    summary: "La membrane plasmique délimite la cellule et régule les échanges avec le milieu extérieur via une structure en mosaïque fluide.",
    keyPoints: [
      "Bicouche phospholipidique : têtes polaires hydrophiles vers l'extérieur, chaînes hydrocarbonées hydrophobes au centre.",
      "Protéines membranaires (intrinsèques, extrinsèques, canaux, transporteurs) : assurent échanges sélectifs, récepteurs et adhérence.",
      "Échanges passifs (diffusion simple, diffusion facilitée selon le gradient) vs transport actif (consomme de l'ATP contre le gradient)."
    ],
    remember: [
      "Modèle de la mosaïque fluide : lipides et protéines mobiles dans le plan de la membrane.",
      "Osmose : mouvement d'eau d'un milieu hypotonique vers un milieu hypertonique à travers une membrane semi-perméable."
    ],
    examTip: "Ne confonds pas diffusion facilitée (passive, sans ATP) et transport actif (avec ATP, contre le gradient).",
    checkedPoints: [],
    flashcards: [
      { front: "Quel est le rôle de la membrane plasmique ?", back: "Délimiter la cellule et contrôler sélectivement les échanges." },
      { front: "Quelle est la différence entre transport passif et actif ?", back: "Le transport actif consomme de l'ATP pour aller contre le gradient ; le transport passif suit le gradient sans ATP." }
    ],
    quiz: [
      {
        question: "Quelle partie d'un phospholipide est hydrophobe ?",
        options: ["La tête polaire", "Les queues d'acides gras", "Le groupement phosphate seul", "Les glucides de surface"],
        answer: 1,
        explanation: "Les chaînes d'acides gras sont apolaires (hydrophobes) et s'orientent vers l'intérieur de la bicouche."
      }
    ]
  }
];

function getDefaultState() {
  return {
    xp: 0,
    streak: 1,
    quizTotal: 0,
    quizCorrect: 0,
    fcReviewed: 0,
    chapters: [...DEFAULT_CHAPTERS]
  };
}

let state = loadState();
let currentFicheId = null;
let quizState = { index: 0, answered: false, questions: [] };
let fcState = { index: 0, flipped: false, cards: [], mastered: 0 };

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultState();
    const parsed = JSON.parse(raw);
    if (!parsed.chapters || !Array.isArray(parsed.chapters)) {
      parsed.chapters = [...DEFAULT_CHAPTERS];
    }
    return parsed;
  } catch (e) {
    return getDefaultState();
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function addXP(amount) {
  state.xp += amount;
  saveState();
  updateHeadersAndStats();
}

function switchTab(tab) {
  document.querySelectorAll(".screen").forEach((s) => s.classList.remove("active"));
  document.querySelectorAll(".bottom-nav button").forEach((b) => b.classList.remove("active"));

  const screen = document.getElementById(`screen-${tab}`);
  const navBtn = document.getElementById(`nav-${tab}`);
  if (screen) screen.classList.add("active");
  if (navBtn) navBtn.classList.add("active");

  if (tab === "fiches") {
    closeFicheDetail();
    renderFichesList();
  } else if (tab === "quiz") {
    populateChapterFilters();
    resetQuiz();
  } else if (tab === "flashcards") {
    populateChapterFilters();
    resetFlashcards();
  }
  updateHeadersAndStats();
  window.scrollTo(0, 0);
}

function updateHeadersAndStats() {
  const level = Math.floor(state.xp / 100) + 1;
  document.getElementById("header-xp").textContent = `${state.xp} XP`;
  document.getElementById("home-xp").textContent = state.xp;
  document.getElementById("home-streak").textContent = state.streak;
  document.getElementById("home-chapters").textContent = state.chapters.length;

  document.getElementById("stat-xp").textContent = state.xp;
  document.getElementById("stat-level").textContent = level;
  document.getElementById("stat-chapters").textContent = state.chapters.length;
  document.getElementById("stat-quiz-total").textContent = state.quizTotal;
  document.getElementById("stat-quiz-correct").textContent = state.quizCorrect;
  document.getElementById("stat-fc-reviewed").textContent = state.fcReviewed;
}

/* ====== FICHES : LISTE (Titre + Ressource) -> DETAIL ====== */
function renderFichesList() {
  const container = document.getElementById("fiches-list");
  if (!state.chapters.length) {
    container.innerHTML = `<div class="card"><p class="muted">Aucune fiche enregistrée. Va dans <strong>Import</strong> pour ajouter un cours.</p></div>`;
    return;
  }

  container.innerHTML = state.chapters
    .map((ch) => {
      const resLabel = ch.resource && ch.resource.trim() ? ch.resource.trim() : "Ressource à définir";
      const resClass = ch.resource && ch.resource.trim() ? "resource-badge" : "resource-badge empty";
      return `
        <div class="fiche-list-card" onclick="openFicheDetail('${escapeAttr(ch.id)}')">
          <div class="fiche-list-info">
            <span class="${resClass}">${escapeHtml(resLabel)}</span>
            <div class="fiche-list-title">${escapeHtml(ch.title)}</div>
          </div>
          <button type="button" class="icon-btn" onclick="editResource(event, '${escapeAttr(ch.id)}')">Ressource</button>
        </div>
      `;
    })
    .join("");
}

function editResource(event, id) {
  event.stopPropagation();
  const ch = state.chapters.find((c) => c.id === id);
  if (!ch) return;
  const next = prompt("Ressource BUT GB associée à cette fiche :", ch.resource || "");
  if (next !== null) {
    ch.resource = next.trim();
    saveState();
    renderFichesList();
  }
}

function openFicheDetail(id) {
  const ch = state.chapters.find((c) => c.id === id);
  if (!ch) return;
  currentFicheId = id;
  if (!Array.isArray(ch.checkedPoints)) ch.checkedPoints = [];

  document.getElementById("fiches-list-view").classList.add("hidden");
  document.getElementById("fiches-detail-view").classList.remove("hidden");

  const keyPoints = Array.isArray(ch.keyPoints) ? ch.keyPoints : [];
  const checkedCount = ch.checkedPoints.length;
  const pct = keyPoints.length ? Math.round((checkedCount / keyPoints.length) * 100) : 0;
  const rememberList = Array.isArray(ch.remember) ? ch.remember : [];
  const resLabel = ch.resource && ch.resource.trim() ? ch.resource.trim() : "Ressource à définir";

  document.getElementById("fiche-detail-content").innerHTML = `
    <div class="fiche-hero">
      <span class="resource-badge">${escapeHtml(resLabel)}</span>
      <h2>${escapeHtml(ch.title)}</h2>
      <div class="progress-wrap">
        <div class="progress-label">
          <span>Points validés</span>
          <strong>${checkedCount} / ${keyPoints.length} (${pct}%)</strong>
        </div>
        <div class="progress-bar">
          <div class="progress-fill" style="width:${pct}%"></div>
        </div>
      </div>
    </div>

    <div class="digest-block highlight">
      <h3>⚡ L'essentiel du chapitre</h3>
      <p>${escapeHtml(ch.summary || "Aucune synthèse renseignée.")}</p>
    </div>

    <div class="digest-block">
      <h3>🎯 Points clés (détails complets)</h3>
      ${keyPoints.length
        ? keyPoints
            .map((pt, idx) => {
              const isDone = ch.checkedPoints.includes(idx);
              return `
                <div class="keypoint-item ${isDone ? "done" : ""}">
                  <div class="keypoint-text">${escapeHtml(pt)}</div>
                  <button type="button" class="btn-check-xp ${isDone ? "checked" : ""}" onclick="toggleKeyPoint('${escapeAttr(ch.id)}',${idx})">
                    ${isDone ? "✓ Compris" : "Compris +5 XP"}
                  </button>
                </div>
              `;
            })
            .join("")
        : `<p class="muted">Aucun point clé renseigné.</p>`}
    </div>

    ${rememberList.length
      ? `
      <div class="digest-block">
        <h3>🧠 À retenir par cœur</h3>
        <ul style="padding-left:18px; display:flex; flex-direction:column; gap:6px;">
          ${rememberList.map((r) => `<li>${escapeHtml(r)}</li>`).join("")}
        </ul>
      </div>`
      : ""}

    ${ch.examTip
      ? `
      <div class="digest-block warning">
        <h3>⚠️ Piège d'exam / Lien BUT GB</h3>
        <p>${escapeHtml(ch.examTip)}</p>
      </div>`
      : ""}

    <div class="action-row" style="margin-top:8px;">
      <button type="button" class="btn-primary" onclick="launchChapterFlashcards('${escapeAttr(ch.id)}')">Flashcards (${(ch.flashcards || []).length})</button>
      <button type="button" class="btn-secondary" onclick="launchChapterQuiz('${escapeAttr(ch.id)}')">Quiz (${(ch.quiz || []).length})</button>
    </div>
  `;
  window.scrollTo(0, 0);
}

function toggleKeyPoint(chapterId, index) {
  const ch = state.chapters.find((c) => c.id === chapterId);
  if (!ch) return;
  if (!Array.isArray(ch.checkedPoints)) ch.checkedPoints = [];

  const pos = ch.checkedPoints.indexOf(index);
  if (pos === -1) {
    ch.checkedPoints.push(index);
    addXP(5);
  } else {
    ch.checkedPoints.splice(pos, 1);
    saveState();
  }
  openFicheDetail(chapterId);
}

function closeFicheDetail() {
  currentFicheId = null;
  document.getElementById("fiches-detail-view").classList.add("hidden");
  document.getElementById("fiches-list-view").classList.remove("hidden");
}

function deleteCurrentFiche() {
  if (!currentFicheId) return;
  if (!confirm("Supprimer cette fiche définitivement ?")) return;
  state.chapters = state.chapters.filter((c) => c.id !== currentFicheId);
  saveState();
  closeFicheDetail();
  renderFichesList();
  updateHeadersAndStats();
}

function launchChapterFlashcards(id) {
  switchTab("flashcards");
  const select = document.getElementById("fc-chapter-filter");
  if (select) {
    select.value = id;
    resetFlashcards();
  }
}

function launchChapterQuiz(id) {
  switchTab("quiz");
  const select = document.getElementById("quiz-chapter-filter");
  if (select) {
    select.value = id;
    resetQuiz();
  }
}

/* ====== IMPORT & PROMPT ====== */
function copyPrompt() {
  const promptText = `Tu es un tuteur expert pour un étudiant en BUT Génie Biologique (parcours SEE).
À partir de la photo de cours jointe, produis une fiche complète, fidèle et digeste au format JSON strict suivant.
Règle d'or : NE PERDS AUCUNE information importante de la photo (notions, définitions, classifications, mécanismes, chiffres/unités, exemples), mais rédige chaque élément de façon claire et structurée pour faciliter la révision active.

{
  "title": "Titre complet et clair du chapitre",
  "resource": "Ressource BUT GB si visible ou déductible (ex: R1.01 Biologie)",
  "summary": "Résumé clair couvrant l'idée générale et les grandes parties de la page.",
  "keyPoints": [
    "Chaque notion ou mécanisme important de la page avec ses détails essentiels (n'omets aucun point du cours)"
  ],
  "remember": [
    "Définitions exactes, relations, formules ou critères à connaître par cœur"
  ],
  "examTip": "Points d'attention, confusions fréquentes ou liens concrets avec le BUT GB SEE.",
  "flashcards": [
    { "front": "Question précise", "back": "Réponse complète et concise" }
  ],
  "quiz": [
    {
      "question": "Question QCM basée sur le cours",
      "options": ["Choix A", "Choix B", "Choix C", "Choix D"],
      "answer": 0,
      "explanation": "Explication claire de la bonne réponse"
    }
  ]
}

IMPORTANT : Renvoie UNIQUEMENT le JSON dans un bloc de code Markdown (entouré de \`\`\`json et \`\`\`), sans texte avant ni après, afin d'activer le bouton Copier de l'IA.`;

  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(promptText).then(() => {
      setImportStatus("Prompt BUT GB SEE copié ! Envoie-le avec ta photo à l'IA.", false);
    });
  } else {
    alert("Copie manuelle non supportée ici. Utilise Safari.");
  }
}

function importChapterJSON() {
  const rawInput = document.getElementById("import-json").value.trim();
  const manualResource = document.getElementById("import-resource").value.trim();

  if (!rawInput) {
    setImportStatus("Colle d'abord le JSON généré par l'IA.", true);
    return;
  }

  const cleaned = rawInput
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  try {
    const data = JSON.parse(cleaned);
    if (!data.title) {
      setImportStatus("Le JSON doit contenir un champ \"title\".", true);
      return;
    }

    const newChapter = {
      id: "ch-" + Date.now(),
      title: String(data.title),
      resource: manualResource || (data.resource ? String(data.resource) : ""),
      summary: data.summary ? String(data.summary) : "",
      keyPoints: Array.isArray(data.keyPoints) ? data.keyPoints.map(String) : [],
      remember: Array.isArray(data.remember) ? data.remember.map(String) : [],
      examTip: data.examTip ? String(data.examTip) : "",
      checkedPoints: [],
      flashcards: Array.isArray(data.flashcards) ? data.flashcards : [],
      quiz: Array.isArray(data.quiz) ? data.quiz : []
    };

    state.chapters.unshift(newChapter);
    addXP(20);
    document.getElementById("import-json").value = "";
    document.getElementById("import-resource").value = "";
    setImportStatus(`✅ "${newChapter.title}" importée (+20 XP) !`, false);
  } catch (e) {
    setImportStatus("JSON invalide : vérifie que tu as bien copié tout le bloc JSON.", true);
  }
}

function setImportStatus(msg, isError) {
  const el = document.getElementById("import-status");
  el.textContent = msg;
  el.style.color = isError ? "var(--danger)" : "var(--success)";
}

/* ====== FILTRES, QUIZ & FLASHCARDS ====== */
function populateChapterFilters() {
  const opts =
    `<option value="all">Tous les chapitres</option>` +
    state.chapters.map((c) => `<option value="${escapeAttr(c.id)}">${escapeHtml(c.title)}</option>`).join("");

  const qSel = document.getElementById("quiz-chapter-filter");
  const fSel = document.getElementById("fc-chapter-filter");
  if (qSel) {
    const prev = qSel.value;
    qSel.innerHTML = opts;
    if (prev && [...qSel.options].some((o) => o.value === prev)) qSel.value = prev;
  }
  if (fSel) {
    const prev = fSel.value;
    fSel.innerHTML = opts;
    if (prev && [...fSel.options].some((o) => o.value === prev)) fSel.value = prev;
  }
}

function resetQuiz() {
  const filter = document.getElementById("quiz-chapter-filter").value;
  let pool = [];
  state.chapters.forEach((c) => {
    if (filter === "all" || c.id === filter) {
      (c.quiz || []).forEach((q) => pool.push(q));
    }
  });
  quizState = { index: 0, answered: false, questions: pool };
  renderQuiz();
}

function renderQuiz() {
  const box = document.getElementById("quiz-container");
  if (!quizState.questions.length) {
    box.innerHTML = `<p class="muted">Aucune question disponible pour cette sélection.</p>`;
    return;
  }
  if (quizState.index >= quizState.questions.length) {
    box.innerHTML = `
      <h3>Quiz terminé !</h3>
      <p class="muted" style="margin:8px 0 14px;">Tu as parcouru les ${quizState.questions.length} question(s).</p>
      <button type="button" class="btn-primary btn-full" onclick="resetQuiz()">Recommencer</button>
    `;
    return;
  }

  const q = quizState.questions[quizState.index];
  box.innerHTML = `
    <p class="muted" style="margin-bottom:6px;">Question ${quizState.index + 1} / ${quizState.questions.length}</p>
    <div class="quiz-question">${escapeHtml(q.question)}</div>
    <div class="quiz-options">
      ${(q.options || [])
        .map((opt, idx) => `<button type="button" class="quiz-opt" id="q-opt-${idx}" onclick="answerQuiz(${idx})">${escapeHtml(opt)}</button>`)
        .join("")}
    </div>
    <div id="quiz-feedback"></div>
  `;
}

function answerQuiz(idx) {
  if (quizState.answered) return;
  quizState.answered = true;
  const q = quizState.questions[quizState.index];
  const isCorrect = idx === q.answer;

  state.quizTotal += 1;
  if (isCorrect) {
    state.quizCorrect += 1;
    addXP(10);
  } else {
    saveState();
    updateHeadersAndStats();
  }

  const chosen = document.getElementById(`q-opt-${idx}`);
  const right = document.getElementById(`q-opt-${q.answer}`);
  if (chosen) chosen.classList.add(isCorrect ? "correct" : "wrong");
  if (right) right.classList.add("correct");

  document.getElementById("quiz-feedback").innerHTML = `
    <div class="quiz-feedback">
      <strong>${isCorrect ? "Bonne réponse ! (+10 XP)" : "Pas tout à fait."}</strong><br />
      ${escapeHtml(q.explanation || "")}
      <button type="button" class="btn-primary btn-full" style="margin-top:10px;" onclick="nextQuizQuestion()">Suivante</button>
    </div>
  `;
}

function nextQuizQuestion() {
  quizState.index += 1;
  quizState.answered = false;
  renderQuiz();
}

function resetFlashcards() {
  const filter = document.getElementById("fc-chapter-filter").value;
  let pool = [];
  state.chapters.forEach((c) => {
    if (filter === "all" || c.id === filter) {
      (c.flashcards || []).forEach((fc) => pool.push({ ...fc }));
    }
  });
  fcState = { index: 0, flipped: false, cards: pool, mastered: 0 };
  renderFlashcards();
}

function renderFlashcards() {
  const box = document.getElementById("flashcards-container");
  if (!fcState.cards.length) {
    box.innerHTML = `<div class="card"><p class="muted">Aucune flashcard pour cette sélection.</p></div>`;
    return;
  }
  if (fcState.index >= fcState.cards.length) {
    box.innerHTML = `
      <div class="card">
        <h3>Session terminée !</h3>
        <p class="muted" style="margin:8px 0 14px;">Flashcards maîtrisées : <strong>${fcState.mastered}</strong>.</p>
        <button type="button" class="btn-primary btn-full" onclick="resetFlashcards()">Recommencer la session</button>
      </div>
    `;
    return;
  }

  const card = fcState.cards[fcState.index];
  box.innerHTML = `
    <p class="muted" style="margin-bottom:8px;">Carte ${fcState.index + 1} / ${fcState.cards.length}</p>
    <div class="flashcard-box" onclick="flipFlashcard()">
      <div class="flashcard-side">${fcState.flipped ? "Réponse" : "Question (touche pour retourner)"}</div>
      <div class="flashcard-text">${escapeHtml(fcState.flipped ? card.back : card.front)}</div>
    </div>
    ${!fcState.flipped
      ? `<button type="button" class="btn-primary btn-full" onclick="flipFlashcard()">Voir la réponse</button>`
      : `<div class="action-row">
           <button type="button" class="btn-danger-soft" style="flex:1;" onclick="markFlashcard(false)">À revoir</button>
           <button type="button" class="btn-primary" style="flex:1;" onclick="markFlashcard(true)">Maîtrisée (+5 XP)</button>
         </div>`
    }
  `;
}

function flipFlashcard() {
  fcState.flipped = !fcState.flipped;
  renderFlashcards();
}

function markFlashcard(isMastered) {
  const current = fcState.cards[fcState.index];
  state.fcReviewed += 1;
  if (isMastered) {
    fcState.mastered += 1;
    addXP(5);
  } else {
    fcState.cards.push(current);
    saveState();
    updateHeadersAndStats();
  }
  fcState.index += 1;
  fcState.flipped = false;
  renderFlashcards();
}

/* ====== SAUVEGARDE & OUTILS ====== */
function exportBackup() {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "studyflow-backup.json";
  a.click();
}

function resetAllData() {
  if (!confirm("Effacer toutes les fiches et ton XP sur cet appareil ?")) return;
  localStorage.removeItem(STORAGE_KEY);
  state = getDefaultState();
  saveState();
  updateHeadersAndStats();
  renderFichesList();
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function escapeAttr(str) {
  return String(str).replace(/'/g, "\\'");
}

// Initialisation
updateHeadersAndStats();
renderFichesList();
populateChapterFilters();