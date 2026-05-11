const resultList = document.getElementById('result-list');
const resultsLogout = document.getElementById('results-logout');

async function loadResults() {
  const res = await authFetch('/api/results/me');
  const results = await res.json();
  if (!res.ok) return resultList.innerHTML = `<div class="message">${results.message || 'Unable to load results.'}</div>`;

  resultList.innerHTML = results.length ? results.map((item) => `
    <div class="result-card">
      <h3>${item.exam.title}</h3>
      <p><strong>Score:</strong> ${item.score} / ${item.totalMarks}</p>
      <p><strong>Date:</strong> ${new Date(item.submittedAt).toLocaleString()}</p>
      <p><strong>Questions answered:</strong> ${item.answers.length}</p>
    </div>
  `).join('') : '<div class="message">No results found yet. Take an exam to see your scores.</div>';
}

function initResultPage() {
  const user = getUser();
  if (!user) return handleLogout('/');
  resultsLogout.addEventListener('click', () => handleLogout('/'));
  loadResults();
}

initResultPage();
