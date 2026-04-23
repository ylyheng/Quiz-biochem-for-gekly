const letters = ["A", "B", "C", "D"];

let current = 0;
let score = 0;
let answered = false;
let sectionScores = [];
let selectedSessions = sections.map(() => true); // Track selected sessions
let filteredQuestions = []; // Questions for selected sessions only
let sessionIndexMap = {}; // Map question index in filteredQuestions to original section

function resetSectionScores() {
  sectionScores = sections.map(() => [0, 0]);
}

function initSessionSelection() {
  const sessionList = document.getElementById('session-list');
  const btnSelectAll = document.getElementById('btn-select-all');
  const btnSelectNone = document.getElementById('btn-select-none');
  const btnStartQuiz = document.getElementById('btn-start-quiz');

  if (sessionList) {
    sessionList.innerHTML = '';

    sections.forEach((section, index) => {
      const label = document.createElement('label');
      label.className = 'session-item';
      label.innerHTML = `
        <input type="checkbox" id="session-${index}" class="session-checkbox" ${selectedSessions[index] ? 'checked' : ''}>
        <span class="session-label">${section}</span>
      `;
      label.onclick = () => {
        updateSessionSelection();
      };
      sessionList.appendChild(label);
    });
  }

  if (btnSelectAll) {
    btnSelectAll.onclick = () => {
      document.querySelectorAll('.session-checkbox').forEach(cb => cb.checked = true);
      updateSessionSelection();
    };
  }

  if (btnSelectNone) {
    btnSelectNone.onclick = () => {
      document.querySelectorAll('.session-checkbox').forEach(cb => cb.checked = false);
      updateSessionSelection();
    };
  }

  if (btnStartQuiz) {
    btnStartQuiz.onclick = startQuiz;
    btnStartQuiz.disabled = false;
  }

  resetSectionScores();
}

function updateSessionSelection() {
  const checkboxes = document.querySelectorAll('.session-checkbox');

  if (checkboxes.length === 0) {
    selectedSessions = sections.map(() => true);
    document.getElementById('btn-start-quiz').disabled = false;
    return;
  }

  selectedSessions = [];
  checkboxes.forEach((cb, index) => {
    selectedSessions[index] = cb.checked;
  });
  
  const anySelected = selectedSessions.some(s => s);
  document.getElementById('btn-start-quiz').disabled = !anySelected;
}

function buildFilteredQuestions() {
  filteredQuestions = [];
  sessionIndexMap = {};
  
  questions.forEach((q, originalIndex) => {
    if (selectedSessions[q.s]) {
      sessionIndexMap[filteredQuestions.length] = originalIndex;
      filteredQuestions.push(q);
    }
  });
}

function startQuiz() {
  buildFilteredQuestions();
  if (filteredQuestions.length === 0) return;
  
  current = 0;
  score = 0;
  answered = false;
  resetSectionScores();
  
  document.getElementById('session-select').style.display = 'none';
  document.getElementById('quiz-wrap').style.display = 'flex';
  document.getElementById('results').style.display = 'none';
  render();
}

function render() {
  const q = filteredQuestions[current];
  document.getElementById('section-label').textContent = sections[q.s];
  document.getElementById('q-counter').textContent = `Question ${current + 1} of ${filteredQuestions.length}`;
  document.getElementById('q-text').textContent = q.q;
  document.getElementById('progress-bar-bg').value = Math.round(((current) / filteredQuestions.length) * 100 + 2);
  document.getElementById('score-mini').textContent = `Score: ${score}/${current}`;
  
  const opts = document.getElementById('options');
  opts.innerHTML = '';
  q.o.forEach((o, i) => {
    const d = document.createElement('div');
    d.className = 'opt';
    d.style.color = '#1a1a1a';
    d.innerHTML = `<div class="opt-letter">${letters[i]}</div><div class="opt-text" style="color: #1a1a1a; font-size: 15px;">${o}</div>`;
    d.onclick = () => select(i);
    opts.appendChild(d);
  });
  
  document.getElementById('feedback').style.display = 'none';
  document.getElementById('btn-next').disabled = true;
  answered = false;
}

function select(i) {
  if (answered) return;
  answered = true;
  
  const q = filteredQuestions[current];
  const opts = document.getElementById('options').children;
  const fb = document.getElementById('feedback');
  
  sectionScores[q.s][1]++;
  
  if (i === q.a) {
    score++;
    sectionScores[q.s][0]++;
    opts[i].className = 'opt correct';
    fb.className = 'correct';
    fb.textContent = '✓ Correct!';
  } else {
    opts[i].className = 'opt wrong';
    opts[q.a].className = 'opt correct';
    fb.className = 'wrong';
    fb.textContent = `✗ Incorrect. The correct answer is: ${q.o[q.a]}`;
  }
  
  fb.style.display = 'block';
  document.getElementById('btn-next').disabled = false;
  document.getElementById('score-mini').textContent = `Score: ${score}/${current + 1}`;
}

function nextQ() {
  current++;
  if (current >= filteredQuestions.length) {
    showResults();
    return;
  }
  render();
}

function showResults() {
  document.getElementById('quiz-wrap').style.display = 'none';
  const r = document.getElementById('results');
  r.style.display = 'block';
  
  document.getElementById('r-correct').textContent = score;
  document.getElementById('r-wrong').textContent = filteredQuestions.length - score;
  document.getElementById('r-pct').textContent = Math.round((score / filteredQuestions.length) * 100) + '%';
  
  const sr = document.getElementById('sec-rows');
  sr.innerHTML = '';
  
  sections.forEach((name, i) => {
    if (!selectedSessions[i]) return; // Only show selected sessions
    const [c, t] = sectionScores[i];
    const pct = t ? Math.round((c / t) * 100) : 0;
    sr.innerHTML += `<div class="sec-row">
      <div class="sec-name">${name.replace(/Section \d+: /, '')}</div>
      <div class="sec-bar-bg"><div class="sec-bar" style="width:${pct}%"></div></div>
      <div class="sec-score">${c}/${t}</div>
    </div>`;
  });
}

function restart() {
  current = 0;
  score = 0;
  answered = false;
  resetSectionScores();
  document.getElementById('results').style.display = 'none';
  document.getElementById('session-select').style.display = 'flex';
  document.getElementById('quiz-wrap').style.display = 'none';
  initSessionSelection();
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', initSessionSelection);
