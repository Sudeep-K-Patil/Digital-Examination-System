const adminExamList = document.getElementById('admin-exam-list');
const createExamButton = document.getElementById('create-exam');
const adminLogout = document.getElementById('admin-logout');
const questionCard = document.getElementById('question-card');
const questionFor = document.getElementById('question-for');
const addQuestionButton = document.getElementById('add-question');

let selectedExamId = null;

function ensureAdmin() {
  const user = getUser();
  if (!user || user.role !== 'admin') {
    handleLogout('/');
  }
}

async function fetchExams() {
  const res = await authFetch('/api/exams');
  const exams = await res.json();
  if (!res.ok) {
    return adminExamList.innerHTML = `<div class="message">${exams.message || 'Unable to load exams.'}</div>`;
  }

  adminExamList.innerHTML = exams.length ? exams.map((exam) => `
    <div class="admin-exam-card">
      <h3>${exam.title}</h3>
      <p>${exam.description || 'No description'} • ${exam.duration} min</p>
      <button onclick="selectExam('${exam._id}', '${exam.title}')">Add Questions</button>
    </div>
  `).join('') : '<div class="message">No exams have been created yet.</div>';
}

function selectExam(examId, title) {
  selectedExamId = examId;
  questionCard.classList.remove('hidden');
  questionFor.textContent = `Exam: ${title}`;
}

async function createExam() {
  const title = document.getElementById('exam-title').value.trim();
  const description = document.getElementById('exam-description').value.trim();
  const duration = Number(document.getElementById('exam-duration').value);
  if (!title || !duration) return showError('Title and duration are required.');

  const res = await authFetch('/api/exams', {
    method: 'POST',
    body: JSON.stringify({ title, description, duration }),
  });

  const data = await res.json();
  if (!res.ok) return showError(data.message);
  document.getElementById('exam-title').value = '';
  document.getElementById('exam-description').value = '';
  document.getElementById('exam-duration').value = '30';
  fetchExams();
}

async function addQuestion() {
  if (!selectedExamId) return showError('Select an exam first.');
  const text = document.getElementById('question-text').value.trim();
  const options = [
    document.getElementById('option-1').value.trim(),
    document.getElementById('option-2').value.trim(),
    document.getElementById('option-3').value.trim(),
    document.getElementById('option-4').value.trim(),
  ].filter(Boolean);
  const correctAnswer = document.getElementById('correct-answer').value.trim();
  const marks = Number(document.getElementById('question-marks').value) || 1;

  if (!text || options.length < 2 || !correctAnswer) {
    return showError('Question, options, and correct answer are required.');
  }

  const res = await authFetch('/api/questions', {
    method: 'POST',
    body: JSON.stringify({ examId: selectedExamId, text, options, correctAnswer, marks }),
  });

  const data = await res.json();
  if (!res.ok) return showError(data.message);

  document.getElementById('question-text').value = '';
  document.getElementById('option-1').value = '';
  document.getElementById('option-2').value = '';
  document.getElementById('option-3').value = '';
  document.getElementById('option-4').value = '';
  document.getElementById('correct-answer').value = '';
  document.getElementById('question-marks').value = '1';
  alert('Question added successfully.');
}

function setupAdminEvents() {
  createExamButton.addEventListener('click', createExam);
  addQuestionButton.addEventListener('click', addQuestion);
  adminLogout.addEventListener('click', () => handleLogout('/'));
}

function initAdmin() {
  ensureAdmin();
  fetchExams();
  setupAdminEvents();
}

initAdmin();
