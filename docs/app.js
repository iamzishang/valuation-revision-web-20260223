(() => {
  const STORAGE_KEYS = {
    progress: 'valuation_prep_progress_v1',
    mistakes: 'valuation_prep_mistakes_v1',
    flash: 'valuation_prep_flash_v1'
  };

  const DAY_MS = 24 * 60 * 60 * 1000;

  const state = {
    progress: null,
    mistakes: [],
    flash: {},
    practice: null,
    exam: null,
    memory: null
  };

  const defaultProgress = {
    answered: 0,
    correct: 0,
    streak: 0,
    lastAnswerDate: null,
    topic: {}
  };

  function init() {
    state.progress = loadJSON(STORAGE_KEYS.progress, defaultProgress);
    state.mistakes = loadJSON(STORAGE_KEYS.mistakes, []);
    state.flash = loadJSON(STORAGE_KEYS.flash, {});

    ensureProgressShape();
    ensureFlashShape();

    setupTabs();
    bindCommonControls();
    populateSelectors();

    renderHeroStats();
    renderTopicMap();

    const firstTopic = appData.topics[0]?.id || '';
    if (firstTopic) {
      document.getElementById('learnTopicSelect').value = firstTopic;
      renderLearnTopic(firstTopic);
    }

    renderMistakeList();
    renderMemoryDueCount();
    saveAll();
  }

  function ensureProgressShape() {
    if (!state.progress || typeof state.progress !== 'object') {
      state.progress = deepClone(defaultProgress);
    }
    for (const t of appData.topics) {
      if (!state.progress.topic[t.id]) {
        state.progress.topic[t.id] = { answered: 0, correct: 0 };
      }
    }
    for (const k of Object.keys(defaultProgress)) {
      if (!(k in state.progress)) {
        state.progress[k] = defaultProgress[k];
      }
    }
  }

  function ensureFlashShape() {
    for (const card of appData.flashcards) {
      if (!state.flash[card.id]) {
        state.flash[card.id] = {
          box: 1,
          nextReview: 0,
          seen: 0,
          lastReviewed: null,
          lastResult: null
        };
      }
    }
  }

  function setupTabs() {
    const tabs = document.querySelectorAll('.tab');
    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        tabs.forEach((t) => t.classList.remove('active'));
        tab.classList.add('active');
        const target = tab.dataset.tab;
        document.querySelectorAll('.tab-panel').forEach((panel) => panel.classList.remove('active'));
        document.getElementById(`tab-${target}`).classList.add('active');
      });
    });
  }

  function bindCommonControls() {
    document.getElementById('learnTopicSelect').addEventListener('change', (e) => {
      renderLearnTopic(e.target.value);
    });

    document.getElementById('startPracticeBtn').addEventListener('click', startPracticeFromUI);
    document.getElementById('startExamBtn').addEventListener('click', startExamFromUI);

    document.getElementById('retryMistakesBtn').addEventListener('click', retryMistakesSession);
    document.getElementById('clearMistakesBtn').addEventListener('click', () => {
      const ok = window.confirm('Clear the mistake book? This cannot be undone.');
      if (!ok) return;
      state.mistakes = [];
      saveAll();
      renderMistakeList();
      renderHeroStats();
    });

    document.getElementById('startMemoryBtn').addEventListener('click', startMemorySession);

    document.getElementById('calcCapBtn').addEventListener('click', runCapCalculator);
    document.getElementById('calcTvBtn').addEventListener('click', runTvCalculator);
  }

  function populateSelectors() {
    const learnSel = document.getElementById('learnTopicSelect');
    const practiceSel = document.getElementById('practiceTopicSelect');

    learnSel.innerHTML = '';
    practiceSel.innerHTML = '<option value="all">All Topics</option>';

    for (const t of appData.topics) {
      const optLearn = document.createElement('option');
      optLearn.value = t.id;
      optLearn.textContent = t.title;
      learnSel.appendChild(optLearn);

      const optPractice = document.createElement('option');
      optPractice.value = t.id;
      optPractice.textContent = t.title;
      practiceSel.appendChild(optPractice);
    }
  }

  function renderHeroStats() {
    const accuracy = state.progress.answered > 0
      ? `${((state.progress.correct / state.progress.answered) * 100).toFixed(1)}%`
      : '0.0%';

    const due = getDueCards().length;

    const chips = [
      { label: 'Total Answers', value: fmtInt(state.progress.answered) },
      { label: 'Overall Accuracy', value: accuracy },
      { label: 'Learning Streak (Days)', value: fmtInt(state.progress.streak) },
      { label: 'Mistake Count', value: fmtInt(state.mistakes.length) },
      { label: 'Due Flashcards Today', value: fmtInt(due) }
    ];

    const html = chips.map((c) => {
      return `<div class="stat-chip"><strong>${c.value}</strong><span>${c.label}</span></div>`;
    }).join('');

    document.getElementById('heroStats').innerHTML = html;
  }

  function renderTopicMap() {
    const grid = document.getElementById('topicGrid');
    const cards = appData.topics.map((t) => {
      const ts = state.progress.topic[t.id] || { answered: 0, correct: 0 };
      const acc = ts.answered > 0 ? `${((ts.correct / ts.answered) * 100).toFixed(1)}%` : '-';
      return `
        <article class="topic-card">
          <h3>${t.title}</h3>
          <span class="badge">${t.weight}</span>
          <p>${t.summary}</p>
          <p>Answered: ${fmtInt(ts.answered)} | Topic Accuracy: ${acc}</p>
        </article>
      `;
    }).join('');
    grid.innerHTML = cards;
  }

  function renderLearnTopic(topicId) {
    const topic = appData.topics.find((t) => t.id === topicId);
    if (!topic) return;

    const section = document.getElementById('learnTopicDetail');
    section.innerHTML = `
      <article class="detail-card">
        <h3>Core Idea</h3>
        <p>${topic.summary}</p>
      </article>
      <article class="detail-card">
        <h3>Must-Know Points</h3>
        <ul>${topic.mustKnow.map((x) => `<li>${x}</li>`).join('')}</ul>
      </article>
      <article class="detail-card">
        <h3>Formula Cheat Sheet</h3>
        <ul>${topic.formulas.map((x) => `<li><code>${x}</code></li>`).join('')}</ul>
      </article>
      <article class="detail-card">
        <h3>Common Pitfalls</h3>
        <ul>${topic.pitfalls.map((x) => `<li>${x}</li>`).join('')}</ul>
      </article>
    `;
  }

  function runCapCalculator() {
    const noi = Number(document.getElementById('calcNoi').value);
    const ratePct = Number(document.getElementById('calcCapRate').value);
    const out = document.getElementById('calcCapOut');

    if (!Number.isFinite(noi) || !Number.isFinite(ratePct) || ratePct <= 0) {
      out.textContent = 'Please enter valid inputs (Cap Rate must be > 0).';
      return;
    }

    const value = noi / (ratePct / 100);
    out.textContent = `Estimated Value: ${fmtMoney(value)}`;
  }

  function runTvCalculator() {
    const cf = Number(document.getElementById('calcTvCf').value);
    const r = Number(document.getElementById('calcTvR').value) / 100;
    const g = Number(document.getElementById('calcTvG').value) / 100;
    const out = document.getElementById('calcTvOut');

    if (!Number.isFinite(cf) || !Number.isFinite(r) || !Number.isFinite(g)) {
      out.textContent = 'Please enter valid inputs.';
      return;
    }
    if (r <= g) {
      out.textContent = 'Must satisfy r > g for a valid terminal value.';
      return;
    }

    const tv = cf / (r - g);
    out.textContent = `Terminal Value (TV): ${fmtMoney(tv)}`;
  }

  function startPracticeFromUI() {
    const topicId = document.getElementById('practiceTopicSelect').value;
    const count = Number(document.getElementById('practiceCountSelect').value);

    let pool = appData.questions;
    if (topicId !== 'all') {
      pool = appData.questions.filter((q) => q.topic === topicId);
    }

    const picked = pickRandom(pool, count);
    if (picked.length === 0) {
      window.alert('No questions available for this topic.');
      return;
    }

    state.practice = {
      title: topicId === 'all' ? 'All-Topic Practice' : `${getTopicName(topicId)} Practice`,
      questions: picked,
      index: 0,
      userAnswers: Array(picked.length).fill(null),
      submitted: Array(picked.length).fill(false),
      results: Array(picked.length).fill(null)
    };

    renderPracticeBoard();
  }

  function startPracticeWithQuestions(questionList, title = 'Mistake Retry') {
    if (!questionList.length) {
      window.alert('No questions available for practice.');
      return;
    }
    state.practice = {
      title,
      questions: questionList,
      index: 0,
      userAnswers: Array(questionList.length).fill(null),
      submitted: Array(questionList.length).fill(false),
      results: Array(questionList.length).fill(null)
    };

    // Jump to the Practice tab automatically
    switchToTab('practice');
    renderPracticeBoard();
  }

  function renderPracticeBoard() {
    const board = document.getElementById('practiceBoard');
    if (!state.practice) {
      board.classList.add('hidden');
      board.innerHTML = '';
      return;
    }

    board.classList.remove('hidden');

    const session = state.practice;

    if (session.index >= session.questions.length) {
      const total = session.questions.length;
      const correct = session.results.filter((r) => r?.isCorrect).length;
      const acc = ((correct / total) * 100).toFixed(1);
      board.innerHTML = `
        <div class="qa-meta">
          <span>${session.title}</span>
          <span>Completed</span>
        </div>
        <h3 class="qa-title">Practice Complete: ${correct}/${total}(${acc}%)</h3>
        <div class="qa-actions">
          <button id="practiceRestartBtn">Start Another Set</button>
        </div>
      `;
      document.getElementById('practiceRestartBtn').addEventListener('click', startPracticeFromUI);
      renderHeroStats();
      renderTopicMap();
      renderMistakeList();
      renderMemoryDueCount();
      return;
    }

    const q = session.questions[session.index];
    const submitted = session.submitted[session.index];
    const result = session.results[session.index];

    const qHtml = renderQuestionInputHTML(q, session.userAnswers[session.index]);

    board.innerHTML = `
      <div class="qa-meta">
        <span>${session.title}</span>
        <span>Question ${session.index + 1} / ${session.questions.length}</span>
      </div>
      <h3 class="qa-title">${q.stem}</h3>
      ${qHtml}
      <div class="qa-actions" id="practiceActionRow"></div>
      <div id="practiceFeedbackWrap"></div>
    `;

    const actions = document.getElementById('practiceActionRow');
    const feedbackWrap = document.getElementById('practiceFeedbackWrap');

    if (!submitted) {
      wireQuestionInput('practice', q, session.index);
      actions.innerHTML = '<button id="practiceSubmitBtn">Submit</button>';
      document.getElementById('practiceSubmitBtn').addEventListener('click', () => {
        const raw = readQuestionInput('practice', q);
        const ev = evaluateAnswer(q, raw);

        session.userAnswers[session.index] = raw;
        session.submitted[session.index] = true;
        session.results[session.index] = ev;

        recordAttempt(q, ev.isCorrect, ev.userDisplay);
        saveAll();
        renderHeroStats();
        renderTopicMap();
        renderMistakeList();
        renderMemoryDueCount();

        renderPracticeBoard();
      });
    } else {
      const cls = result.isCorrect ? 'ok' : 'err';
      const title = result.isCorrect ? 'Correct' : 'Incorrect';
      const details = `
        <div class="feedback ${cls}">
          <strong>${title}</strong><br>
          Your answer: ${result.userDisplay}<br>
          Correct answer: ${result.correctDisplay}<br>
          Explanation: ${q.explanation}
        </div>
      `;
      feedbackWrap.innerHTML = details;
      actions.innerHTML = '<button id="practiceNextBtn">Next</button>';
      document.getElementById('practiceNextBtn').addEventListener('click', () => {
        session.index += 1;
        renderPracticeBoard();
      });
    }
  }

  function startExamFromUI() {
    const count = Number(document.getElementById('examCountSelect').value);
    const minutes = Number(document.getElementById('examMinuteSelect').value);

    const picked = pickRandom(appData.questions, count);
    if (!picked.length) {
      window.alert('Question bank is empty.');
      return;
    }

    if (state.exam?.timer) {
      clearInterval(state.exam.timer);
    }

    state.exam = {
      questions: picked,
      answers: Array(picked.length).fill(null),
      index: 0,
      endAt: Date.now() + minutes * 60 * 1000,
      timer: null,
      finished: false
    };

    renderExamBoard();
    state.exam.timer = setInterval(() => {
      if (!state.exam || state.exam.finished) return;
      const remain = state.exam.endAt - Date.now();
      if (remain <= 0) {
        finishExam(true);
      } else {
        updateExamTimer();
      }
    }, 1000);
  }

  function renderExamBoard() {
    const board = document.getElementById('examBoard');
    if (!state.exam) {
      board.classList.add('hidden');
      board.innerHTML = '';
      return;
    }

    board.classList.remove('hidden');

    const exam = state.exam;

    if (exam.finished) {
      return;
    }

    const q = exam.questions[exam.index];

    const qHtml = renderQuestionInputHTML(q, exam.answers[exam.index]);

    board.innerHTML = `
      <div class="qa-meta">
        <span>Mock Exam</span>
        <span class="exam-timer" id="examTimer">--:--</span>
      </div>
      <div class="qa-meta">
        <span>Question ${exam.index + 1} / ${exam.questions.length}</span>
        <span>${getTopicName(q.topic)}</span>
      </div>
      <h3 class="qa-title">${q.stem}</h3>
      ${qHtml}
      <div class="qa-actions">
        <button class="secondary" id="examPrevBtn">Previous</button>
        <button id="examNextBtn">Save & Next</button>
        <button class="danger" id="examSubmitBtn">Submit Exam</button>
      </div>
    `;

    wireQuestionInput('exam', q, exam.index);

    updateExamTimer();

    document.getElementById('examPrevBtn').addEventListener('click', () => {
      saveCurrentExamAnswer();
      exam.index = Math.max(0, exam.index - 1);
      renderExamBoard();
    });

    document.getElementById('examNextBtn').addEventListener('click', () => {
      saveCurrentExamAnswer();
      if (exam.index < exam.questions.length - 1) {
        exam.index += 1;
        renderExamBoard();
      } else {
        finishExam(false);
      }
    });

    document.getElementById('examSubmitBtn').addEventListener('click', () => {
      saveCurrentExamAnswer();
      finishExam(false);
    });
  }

  function saveCurrentExamAnswer() {
    if (!state.exam || state.exam.finished) return;
    const q = state.exam.questions[state.exam.index];
    const raw = readQuestionInput('exam', q);
    state.exam.answers[state.exam.index] = raw;
  }

  function updateExamTimer() {
    if (!state.exam || state.exam.finished) return;
    const remainSec = Math.max(0, Math.floor((state.exam.endAt - Date.now()) / 1000));
    const mm = String(Math.floor(remainSec / 60)).padStart(2, '0');
    const ss = String(remainSec % 60).padStart(2, '0');
    const el = document.getElementById('examTimer');
    if (el) el.textContent = `${mm}:${ss}`;
  }

  function finishExam(autoSubmit) {
    if (!state.exam || state.exam.finished) return;
    const exam = state.exam;
    exam.finished = true;

    if (exam.timer) {
      clearInterval(exam.timer);
      exam.timer = null;
    }

    const details = [];
    const topicPerf = {};
    let correct = 0;

    exam.questions.forEach((q, idx) => {
      const raw = exam.answers[idx];
      const ev = evaluateAnswer(q, raw);
      if (ev.isCorrect) correct += 1;

      if (!topicPerf[q.topic]) {
        topicPerf[q.topic] = { asked: 0, correct: 0 };
      }
      topicPerf[q.topic].asked += 1;
      if (ev.isCorrect) topicPerf[q.topic].correct += 1;

      recordAttempt(q, ev.isCorrect, ev.userDisplay);

      if (!ev.isCorrect) {
        details.push({ q, ev, idx: idx + 1 });
      }
    });

    const total = exam.questions.length;
    const acc = ((correct / total) * 100).toFixed(1);

    const weak = Object.entries(topicPerf)
      .map(([topicId, stat]) => {
        const a = stat.correct / stat.asked;
        return { topicId, acc: a, asked: stat.asked };
      })
      .sort((a, b) => a.acc - b.acc)
      .slice(0, 3);

    const weakHtml = weak.map((w) => {
      return `<li>${getTopicName(w.topicId)}: ${(w.acc * 100).toFixed(1)}% (${w.asked} questions)</li>`;
    }).join('');

    const wrongHtml = details.length
      ? details.map((item) => {
        return `
          <div class="mistake-item">
            <h4>Q${item.idx} · ${getTopicName(item.q.topic)}</h4>
            <p>${item.q.stem}</p>
            <p>Your answer: ${item.ev.userDisplay}</p>
            <p>Correct answer: ${item.ev.correctDisplay}</p>
            <p>Explanation: ${item.q.explanation}</p>
          </div>
        `;
      }).join('')
      : '<p>No mistakes in this exam.</p>';

    const board = document.getElementById('examBoard');
    board.innerHTML = `
      <div class="qa-meta">
        <span>Mock Exam Results</span>
        <span>${autoSubmit ? 'Time up, auto-submitted' : 'Submitted'}</span>
      </div>
      <h3 class="qa-title">Score: ${correct}/${total}(${acc}%)</h3>
      <div class="detail-card">
        <h3>Weak Topics</h3>
        <ul>${weakHtml || '<li>No weak topics detected</li>'}</ul>
      </div>
      <div class="detail-card">
        <h3>Mistake Details</h3>
        ${wrongHtml}
      </div>
      <div class="qa-actions">
        <button id="examRestartBtn">Start Another Exam</button>
      </div>
    `;

    document.getElementById('examRestartBtn').addEventListener('click', startExamFromUI);

    saveAll();
    renderHeroStats();
    renderTopicMap();
    renderMistakeList();
    renderMemoryDueCount();
  }

  function renderQuestionInputHTML(question, savedAnswer) {
    if (question.type === 'single') {
      const opts = question.options.map((opt, idx) => {
        const selected = Number(savedAnswer) === idx ? 'selected' : '';
        return `<div class="qa-option ${selected}" data-role="opt" data-idx="${idx}">${String.fromCharCode(65 + idx)}. ${opt}</div>`;
      }).join('');
      return `<div class="qa-options" data-role="optionGroup">${opts}</div>`;
    }

    const val = savedAnswer == null ? '' : String(savedAnswer);
    return `
      <div class="field-grid">
        <label>Enter a numeric answer
          <input type="number" step="any" data-role="numericInput" value="${escapeAttr(val)}" placeholder="You can enter decimals, e.g. 0.061 or 6100000">
        </label>
      </div>
    `;
  }

  function wireQuestionInput(scope, question, idx) {
    const container = document.getElementById(scope === 'practice' ? 'practiceBoard' : 'examBoard');
    if (question.type === 'single') {
      const options = container.querySelectorAll('[data-role="opt"]');
      options.forEach((optEl) => {
        optEl.addEventListener('click', () => {
          options.forEach((x) => x.classList.remove('selected'));
          optEl.classList.add('selected');

          const selectedIdx = Number(optEl.dataset.idx);
          if (scope === 'practice' && state.practice) {
            state.practice.userAnswers[idx] = selectedIdx;
          }
          if (scope === 'exam' && state.exam) {
            state.exam.answers[idx] = selectedIdx;
          }
        });
      });
      return;
    }

    const input = container.querySelector('[data-role="numericInput"]');
    if (!input) return;

    input.addEventListener('input', () => {
      if (scope === 'practice' && state.practice) {
        state.practice.userAnswers[idx] = input.value;
      }
      if (scope === 'exam' && state.exam) {
        state.exam.answers[idx] = input.value;
      }
    });
  }

  function readQuestionInput(scope, question) {
    const container = document.getElementById(scope === 'practice' ? 'practiceBoard' : 'examBoard');

    if (question.type === 'single') {
      const selected = container.querySelector('[data-role="opt"].selected');
      return selected ? Number(selected.dataset.idx) : null;
    }

    const input = container.querySelector('[data-role="numericInput"]');
    return input ? input.value : null;
  }

  function evaluateAnswer(question, rawAnswer) {
    if (question.type === 'single') {
      const userIdx = rawAnswer == null || rawAnswer === '' ? null : Number(rawAnswer);
      const isCorrect = userIdx === Number(question.answer);
      return {
        isCorrect,
        userDisplay: userIdx == null ? 'No answer' : `${String.fromCharCode(65 + userIdx)}. ${question.options[userIdx]}`,
        correctDisplay: `${String.fromCharCode(65 + question.answer)}. ${question.options[question.answer]}`
      };
    }

    const parsed = parseNumeric(rawAnswer);
    const expected = Number(question.answer);
    const tolerance = Number(question.tolerance ?? Math.max(Math.abs(expected) * 0.01, 0.01));

    if (!Number.isFinite(parsed)) {
      return {
        isCorrect: false,
        userDisplay: 'No answer / non-numeric',
        correctDisplay: fmtSmart(expected)
      };
    }

    const candidates = [parsed];
    if (Math.abs(expected) < 1 && Math.abs(parsed) > 1 && Math.abs(parsed) <= 100) {
      candidates.push(parsed / 100);
    }

    let best = Infinity;
    for (const c of candidates) {
      const diff = Math.abs(c - expected);
      if (diff < best) best = diff;
    }

    const isCorrect = best <= tolerance;

    return {
      isCorrect,
      userDisplay: fmtSmart(parsed),
      correctDisplay: fmtSmart(expected)
    };
  }

  function recordAttempt(question, isCorrect, userDisplay) {
    state.progress.answered += 1;
    if (isCorrect) state.progress.correct += 1;

    const ts = state.progress.topic[question.topic] || { answered: 0, correct: 0 };
    ts.answered += 1;
    if (isCorrect) ts.correct += 1;
    state.progress.topic[question.topic] = ts;

    updateStreak();

    if (!isCorrect) {
      addMistake(question.id, userDisplay);
    }
  }

  function updateStreak() {
    const today = dateKey(new Date());
    const last = state.progress.lastAnswerDate;

    if (last === today) return;

    const yesterday = dateKey(new Date(Date.now() - DAY_MS));
    if (last === yesterday) {
      state.progress.streak += 1;
    } else {
      state.progress.streak = 1;
    }

    state.progress.lastAnswerDate = today;
  }

  function addMistake(questionId, userAnswer) {
    const now = Date.now();
    const idx = state.mistakes.findIndex((m) => m.id === questionId);
    if (idx >= 0) {
      state.mistakes[idx].wrongCount += 1;
      state.mistakes[idx].lastWrong = now;
      state.mistakes[idx].lastAnswer = String(userAnswer ?? 'No answer');
    } else {
      state.mistakes.push({
        id: questionId,
        wrongCount: 1,
        lastWrong: now,
        lastAnswer: String(userAnswer ?? 'No answer')
      });
    }
  }

  function renderMistakeList() {
    const list = document.getElementById('mistakeList');
    if (!state.mistakes.length) {
      list.innerHTML = '<p>No mistakes yet. They will appear automatically after you practice.</p>';
      return;
    }

    const sorted = [...state.mistakes].sort((a, b) => {
      if (b.wrongCount !== a.wrongCount) return b.wrongCount - a.wrongCount;
      return b.lastWrong - a.lastWrong;
    });

    list.innerHTML = sorted.map((m) => {
      const q = appData.questions.find((x) => x.id === m.id);
      if (!q) return '';
      return `
        <article class="mistake-item">
          <h4>${q.stem}</h4>
          <p>Topic: ${getTopicName(q.topic)} | Mistakes: ${m.wrongCount}</p>
          <p>Most recent wrong answer: ${escapeHtml(m.lastAnswer || 'No answer')}</p>
          <p>Correct answer: ${escapeHtml(formatCorrectAnswer(q))}</p>
        </article>
      `;
    }).join('');
  }

  function retryMistakesSession() {
    if (!state.mistakes.length) {
      window.alert('Mistake book is empty.');
      return;
    }

    const sorted = [...state.mistakes].sort((a, b) => {
      if (b.wrongCount !== a.wrongCount) return b.wrongCount - a.wrongCount;
      return b.lastWrong - a.lastWrong;
    });

    const ids = sorted.slice(0, 10).map((m) => m.id);
    const qs = ids
      .map((id) => appData.questions.find((q) => q.id === id))
      .filter(Boolean);

    startPracticeWithQuestions(qs, 'Mistake Retry');
  }

  function startMemorySession() {
    const due = getDueCards();
    const board = document.getElementById('memoryBoard');

    if (!due.length) {
      board.classList.remove('hidden');
      board.innerHTML = '<p>No cards are due today. Practice questions first and the system will schedule more cards.</p>';
      return;
    }

    due.sort((a, b) => {
      const ab = state.flash[a.id]?.box || 1;
      const bb = state.flash[b.id]?.box || 1;
      return ab - bb;
    });

    state.memory = {
      cards: due,
      index: 0,
      revealed: false
    };

    renderMemoryBoard();
  }

  function renderMemoryBoard() {
    const board = document.getElementById('memoryBoard');
    board.classList.remove('hidden');

    if (!state.memory) {
      board.innerHTML = '<p>Click "Start Today’s Review" to begin flashcard training.</p>';
      return;
    }

    const session = state.memory;

    if (session.index >= session.cards.length) {
      board.innerHTML = `
        <h3>Today's Flashcard Review Complete</h3>
        <p>${session.cards.length} cards reviewed.</p>
      `;
      state.memory = null;
      renderMemoryDueCount();
      renderHeroStats();
      saveAll();
      return;
    }

    const card = session.cards[session.index];
    const fs = state.flash[card.id] || { box: 1 };

    board.innerHTML = `
      <div class="qa-meta">
        <span>Card ${session.index + 1} / ${session.cards.length}</span>
        <span>Topic: ${getTopicName(card.topic)} | Box: ${fs.box}</span>
      </div>
      <div class="memory-card">
        <h3>${session.revealed ? 'Back' : 'Front'}</h3>
        <p>${session.revealed ? card.back : card.front}</p>
      </div>
      <div class="memory-actions" id="memoryActionRow"></div>
    `;

    const actionRow = document.getElementById('memoryActionRow');

    if (!session.revealed) {
      actionRow.innerHTML = '<button id="memoryRevealBtn">Show Answer</button>';
      document.getElementById('memoryRevealBtn').addEventListener('click', () => {
        session.revealed = true;
        renderMemoryBoard();
      });
    } else {
      actionRow.innerHTML = `
        <button class="danger" id="memoryForgotBtn">Forgot</button>
        <button id="memoryRememberBtn">Remembered</button>
      `;

      document.getElementById('memoryForgotBtn').addEventListener('click', () => {
        updateFlashCard(card.id, false);
        session.index += 1;
        session.revealed = false;
        renderMemoryBoard();
      });

      document.getElementById('memoryRememberBtn').addEventListener('click', () => {
        updateFlashCard(card.id, true);
        session.index += 1;
        session.revealed = false;
        renderMemoryBoard();
      });
    }
  }

  function updateFlashCard(cardId, remembered) {
    const cardState = state.flash[cardId] || {
      box: 1,
      nextReview: 0,
      seen: 0,
      lastReviewed: null,
      lastResult: null
    };

    const intervals = [1, 3, 7, 14, 30];
    let newBox;
    let intervalDay;

    if (remembered) {
      newBox = Math.min(5, cardState.box + 1);
      intervalDay = intervals[newBox - 1];
    } else {
      newBox = Math.max(1, cardState.box - 1);
      intervalDay = 1;
    }

    const next = startOfTodayTs() + intervalDay * DAY_MS;

    state.flash[cardId] = {
      box: newBox,
      nextReview: next,
      seen: (cardState.seen || 0) + 1,
      lastReviewed: Date.now(),
      lastResult: remembered ? 'remember' : 'forget'
    };

    saveAll();
    renderMemoryDueCount();
    renderHeroStats();
  }

  function renderMemoryDueCount() {
    const due = getDueCards().length;
    const el = document.getElementById('memoryDueCount');
    el.textContent = `Due today: ${due} cards`;
  }

  function getDueCards() {
    const today = startOfTodayTs();
    return appData.flashcards.filter((card) => {
      const st = state.flash[card.id];
      if (!st) return true;
      return (st.nextReview || 0) <= today;
    });
  }

  function switchToTab(tabId) {
    const tabBtn = document.querySelector(`.tab[data-tab="${tabId}"]`);
    if (tabBtn) tabBtn.click();
  }

  function formatCorrectAnswer(question) {
    if (question.type === 'single') {
      const idx = Number(question.answer);
      return `${String.fromCharCode(65 + idx)}. ${question.options[idx]}`;
    }
    return fmtSmart(question.answer);
  }

  function getTopicName(topicId) {
    return appData.topics.find((t) => t.id === topicId)?.title || topicId;
  }

  function pickRandom(arr, n) {
    const cloned = [...arr];
    for (let i = cloned.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [cloned[i], cloned[j]] = [cloned[j], cloned[i]];
    }
    return cloned.slice(0, Math.min(n, cloned.length));
  }

  function parseNumeric(raw) {
    if (raw == null) return NaN;
    const text = String(raw).trim();
    if (!text) return NaN;
    const cleaned = text.replace(/,/g, '').replace(/[^0-9.+\-]/g, '');
    if (!cleaned) return NaN;
    return Number(cleaned);
  }

  function fmtMoney(v) {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'HKD',
      maximumFractionDigits: 0
    }).format(v);
  }

  function fmtInt(v) {
    return new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(Number(v) || 0);
  }

  function fmtSmart(v) {
    const n = Number(v);
    if (!Number.isFinite(n)) return String(v);
    if (Math.abs(n) >= 1000) {
      return new Intl.NumberFormat('en-US', { maximumFractionDigits: 3 }).format(n);
    }
    return String(Number(n.toFixed(6)));
  }

  function dateKey(d) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function startOfTodayTs() {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d.getTime();
  }

  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function escapeAttr(s) {
    return escapeHtml(s).replace(/`/g, '&#96;');
  }

  function loadJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return deepClone(fallback);
      return JSON.parse(raw);
    } catch {
      return deepClone(fallback);
    }
  }

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function saveAll() {
    localStorage.setItem(STORAGE_KEYS.progress, JSON.stringify(state.progress));
    localStorage.setItem(STORAGE_KEYS.mistakes, JSON.stringify(state.mistakes));
    localStorage.setItem(STORAGE_KEYS.flash, JSON.stringify(state.flash));
  }

  init();
})();
