const loginForm = document.getElementById('login-form');
const registerForm = document.getElementById('register-form');
const loginTab = document.getElementById('show-login');
const registerTab = document.getElementById('show-register');
const authSection = document.getElementById('auth-section');
const dashboardSection = document.getElementById('dashboard-section');
const examList = document.getElementById('exam-list');
const studentMessage = document.getElementById('student-message');

function showLogin() {
  loginTab.classList.add('active');
  registerTab.classList.remove('active');
  loginForm.classList.remove('hidden');
  registerForm.classList.add('hidden');
}

function showRegister() {
  registerTab.classList.add('active');
  loginTab.classList.remove('active');
  registerForm.classList.remove('hidden');
  loginForm.classList.add('hidden');
}

async function login() {
  const email = document.getElementById('login-email').value.trim();
  const password = document.getElementById('login-password').value.trim();
  if (!email || !password) return showError('Email and password are required.');
  const res = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });

  const data = await res.json();
  if (!res.ok) return showError(data.message);
  setAuth(data.token, data.user);
  if (data.user.role === 'admin') {
    window.location.href = 'admin.html';
  } else {
    loadStudentDashboard();
  }
}

async function registerStudent() {
  const name = document.getElementById('register-name').value.trim();
  const email = document.getElementById('register-email').value.trim();
  const password = document.getElementById('register-password').value.trim();
  if (!name || !email || !password) return showError('All fields are required.');

  const res = await fetch('/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, email, password }),
  });

  const data = await res.json();
  if (!res.ok) return showError(data.message);
  setAuth(data.token, data.user);
  loadStudentDashboard();
}

async function loadStudentDashboard() {
  const user = getUser();
  if (!user) return;
  authSection.classList.add('hidden');
  dashboardSection.classList.remove('hidden');

  const res = await authFetch('/api/exams');
  const exams = await res.json();
  if (!res.ok) {
    studentMessage.textContent = exams.message || 'Unable to load exams.';
    return;
  }

  examList.innerHTML = exams.length ? exams.map((exam) => `
    <div class="exam-card">
      <h3>${exam.title}</h3>
      <p>${exam.description || 'No description provided.'}</p>
      <p><strong>Duration:</strong> ${exam.duration} minutes</p>
      <button onclick="window.location.href='exam.html?examId=${exam._id}'">Start Exam</button>
    </div>
  `).join('') : '<div class="message">No exams are currently available.</div>';
}

function setupEvents() {
  loginTab.addEventListener('click', showLogin);
  registerTab.addEventListener('click', showRegister);
  document.getElementById('login-button').addEventListener('click', login);
  document.getElementById('register-button').addEventListener('click', registerStudent);
  document.getElementById('logout-button').addEventListener('click', () => handleLogout('/'));
}

function init() {
  setupEvents();
  const user = getUser();
  if (user) {
    if (user.role === 'admin') {
      window.location.href = 'admin.html';
    } else {
      loadStudentDashboard();
    }
  }
}

init();
