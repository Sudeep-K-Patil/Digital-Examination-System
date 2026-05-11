const examContent = document.getElementById('exam-content');
const examHeading = document.getElementById('exam-heading');
const viewResultsButton = document.getElementById('view-results');
const examLogout = document.getElementById('exam-logout');

let currentExam = null;
let timerHandle = null;
let remainingSeconds = 0;

function getQueryParam(name) {
  const urlParams = new URLSearchParams(window.location.search);
  return urlParams.get(name);
}

async function loadExams() {
  const res = await authFetch('/api/exams');
  const exams = await res.json();
  if (!res.ok) return examContent.innerHTML = `<div class="message">${exams.message || 'Cannot load exams.'}</div>`;

  examContent.innerHTML = exams.length ? exams.map((exam) => `
    <div class="exam-card">
      <h3>${exam.title}</h3>
      <p>${exam.description || 'No description available.'}</p>
      <p><strong>Duration:</strong> ${exam.duration} minutes</p>
      <button onclick="window.location.href='exam.html?examId=${exam._id}'">Start Exam</button>
    </div>
  `).join('') : '<div class="message">No exams are available at this time.</div>';
}

function renderTimer() {
  const minutes = Math.floor(remainingSeconds / 60);
  const seconds = remainingSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}

function startTimer() {
  const timerElement = document.getElementById('timer');
  if (!timerElement) return;
  timerElement.textContent = renderTimer();
  timerHandle = setInterval(() => {
    remainingSeconds -= 1;
    if (remainingSeconds <= 0) {
      clearInterval(timerHandle);
      submitExam();
      return;
    }
    timerElement.textContent = renderTimer();
  }, 1000);
}

async function submitExam() {
  clearInterval(timerHandle);
  const questions = Array.from(document.querySelectorAll('.question-block'));
  const answers = questions.map((block) => {
    const questionId = block.dataset.questionId;
    const selected = block.querySelector('input[type="radio"]:checked');
    return {
      questionId,
      selectedAnswer: selected ? selected.value : '',
    };
  });

  const res = await authFetch('/api/results/submit', {
    method: 'POST',
    body: JSON.stringify({ examId: currentExam._id, answers }),
  });

  const data = await res.json();
  if (!res.ok) return examContent.innerHTML = `<div class="message">${data.message || 'Submission failed.'}</div>`;

  examContent.innerHTML = `
    <div class="message">
      <h3>Exam Submitted</h3>
      <p><strong>Score:</strong> ${data.score} / ${data.totalMarks}</p>
      <button onclick="window.location.href='result.html'">View Results</button>
      <button onclick="window.location.href='exam.html'">Back to Exam List</button>
    </div>
  `;
}

async function loadExamDetails(examId) {
  const res = await authFetch(`/api/exams/${examId}`);
  const exam = await res.json();
  if (!res.ok) return examContent.innerHTML = `<div class="message">${exam.message || 'Exam not found.'}</div>`;

  currentExam = exam;
  remainingSeconds = exam.duration * 60;
  examHeading.textContent = exam.title;

  examContent.innerHTML = `
    <div class="exam-card">
      <p>${exam.description || 'No description'}</p>
      <p><strong>Time remaining:</strong> <span id="timer"></span></p>
      <form id="exam-form">
        ${exam.questions.map((question, index) => `
          <div class="admin-exam-card question-block" data-question-id="${question._id}">
            <h3>Q${index + 1}. ${question.text}</h3>
            ${question.options.map((option) => `
              <label>
                <input type="radio" name="question-${question._id}" value="${option}" /> ${option}
              </label>
            `).join('')}
          </div>
        `).join('')}
        <button type="button" id="submit-exam">Submit Exam</button>
      </form>
    </div>
  `;

  document.getElementById('submit-exam').addEventListener('click', submitExam);
  startTimer();
}

function setupEvents() {
  viewResultsButton.addEventListener('click', () => window.location.href = 'result.html');
  examLogout.addEventListener('click', () => handleLogout('/'));
}

function initExamPage() {
  const user = getUser();
  if (!user) return handleLogout('/');

  const examId = getQueryParam('examId');
  setupEvents();
  if (examId) {
    loadExamDetails(examId);
  } else {
    loadExams();
  }
}

initExamPage();
