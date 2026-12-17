const STORAGE_KEY = "studyflow_state_v2";

const DEFAULT_CHAPTERS = [
  {
    id: "exemple-bio-cell",
    title: "Exemple : La membrane plasmique",
    resource: "R1.01 Biologie",
    summary: "La membrane plasmique sépare la cellule de son milieu extérieur et contrôle les échanges grâce à une bicouche phospholipidique.",
    keyPoints: [
      "Bicouche lipidique : têtes hydrophiles vers l'extérieur, queues hydrophobes à l'intérieur.",
      "Protéines transmembranaires : assurent le transport spécifique et la signalisation.",
      "Perméabilité sélective : petites molécules apolaires passent librement, ions nécessitent des canaux."
    ],
    remember: [
      "Mosaïque fluide = lipides + protéines en mouvement.",
      "Transport passif = sans ATP (suit le gradient).",
      "Transport actif = avec ATP (contre le gradient)."
    ],
    examTip: "Ne confonds pas diffusion facilitée (passive, avec protéine) et transport actif (consomme de l'ATP).",
    checkedPoints: [],
    flashcards: [
      { front: "Quel est le rôle principal de la membrane plasmique ?", back: "Délimiter la cellule et contrôler les échanges avec le milieu extérieur." },
      { front: "Le transport actif consomme-t-il de l'ATP ?", back: "Oui, car il va contre le gradient de concentration." }
    ],
    quiz: [
      {
        question: "Quelle partie d'un phospholipide est hydrophobe ?",
        options: ["La tête polaire", "Les queues d'acides gras", "Le cholestérol uniquement", "Les glucides"],
        answer: 1,
        explanation: "Les queues d'acides gras sont apolaires (hydrophobes) et se regroupent au cœur de la membrane."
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
let fcState = { index: 0, flipped: false, cards: [] };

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
    container.innerHTML = `<div class="card"><p class="muted">Aucune fiche pour l'instant. Va dans <strong>Import</strong> pour ajouter ton premier cours.</p></div>`;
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
          <div class="fiche-card-actions">
            <button type="button" class="icon-btn" onclick="editResource(event, '${escapeAttr(ch.id)}')">Ressource</button>
          </div>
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
          <span>Points maîtrisés</span>
          <strong>${checkedCount} / ${keyPoints.length} (${pct}%)</strong>
        </div>
        <div class="progress-bar">
          <div class="progress-fill" style="width:${pct}%"></div>
        </div>
      </div>
    </div>

    <div class="digest-block highlight">
      <h3>⚡ L'essentiel en 30 secondes</h3>
      <p>${escapeHtml(ch.summary || "Ajoute une synthèse dans ton JSON pour afficher ce bloc.")}</p>
    </div>

    <div class="digest-block">
      <h3>🎯 Points clés à valider</h3>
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
  const promptText = `Tu es un tuteur expert pour un étudiant en 1re année de BUT Génie Biologique (parcours SEE).
À partir de la photo de cours jointe, crée une fiche de révision digeste et ludique au format JSON strict suivant :

{
  "title": "Titre court et clair du chapitre",
  "resource": "Ex: R1.01 Biologie cellulaire",
  "summary": "Synthèse ultra-claire en 2 à 3 phrases maximum.",
  "keyPoints": [
    "Point clé 1 (court, max 1 ligne)",
    "Point clé 2",
    "Point clé 3"
  ],
  "remember": [
    "Définition ou formule courte à retenir par cœur"
  ],
  "examTip": "Un piège classique d'examen ou un lien concret avec le BUT GB SEE.",
  "flashcards": [
    { "front": "Question courte", "back": "Réponse concise" }
  ],
  "quiz": [
    {
      "question": "Question QCM",
      "options": ["Choix A", "Choix B", "Choix C", "Choix D"],
      "answer": 0,
      "explanation": "Explication courte de la bonne réponse"
    }
  ]
}

IMPORTANT : Renvoie UNIQUEMENT le JSON dans un bloc de code Markdown (entouré de \`\`\`json et \`\`\`), sans aucun texte avant ni après, pour activer le bouton de copie rapide.`;

  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(promptText).then(() => {
      setImportStatus("Prompt BUT GB SEE copié ! Envoie-le avec ta photo à ChatGPT ou Gemini.", false);
    });
  } else {
    alert("Copie manuelle non supportée ici. Essaie depuis Safari.");
  }
}

function importChapterJSON() {
  const rawInput = document.getElementById("import-json").value.trim();
  const manualResource = document.getElementById("import-resource").value.trim();

  if (!rawInput) {
    setImportStatus("Colle d'abord le JSON généré par l'IA.", true);
    return;
  }

  // Nettoie automatiquement les éventuelles balises ```json ... ```
  const cleaned = rawInput
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  try {
    const data = JSON.parse(cleaned);
    if (!data.title) {
      setImportStatus("Le JSON doit contenir au minimum un champ \"title\".", true);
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
    setImportStatus("JSON invalide : vérifie que tu as bien copié tout le bloc entre { et }.", true);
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
      (c.flashcards || []).forEach((fc) => pool.push(fc));
    }
  });
  fcState = { index: 0, flipped: false, cards: pool };
  renderFlashcards();
}

function renderFlashcards() {
  const box = document.getElementById("flashcards-container");
  if (!fcState.cards.length) {
    box.innerHTML = `<div class="card"><p class="muted">Aucune flashcard pour cette sélection.</p></div>`;
    return;
  }
  const card = fcState.cards[fcState.index];
  box.innerHTML = `
    <p class="muted" style="margin-bottom:8px;">Carte ${fcState.index + 1} / ${fcState.cards.length} (touche pour retourner)</p>
    <div class="flashcard-box" onclick="flipFlashcard()">
      <div class="flashcard-side">${fcState.flipped ? "Réponse" : "Question"}</div>
      <div class="flashcard-text">${escapeHtml(fcState.flipped ? card.back : card.front)}</div>
    </div>
    <div class="action-row">
      <button type="button" class="btn-secondary" onclick="prevFlashcard()">← Précédente</button>
      <button type="button" class="btn-primary" onclick="nextFlashcard()">Suivante (+5 XP)</button>
    </div>
  `;
}

function flipFlashcard() {
  fcState.flipped = !fcState.flipped;
  renderFlashcards();
}

function prevFlashcard() {
  if (!fcState.cards.length) return;
  fcState.index = (fcState.index - 1 + fcState.cards.length) % fcState.cards.length;
  fcState.flipped = false;
  renderFlashcards();
}

function nextFlashcard() {
  if (!fcState.cards.length) return;
  state.fcReviewed += 1;
  addXP(5);
  fcState.index = (fcState.index + 1) % fcState.cards.length;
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