// ---- config ----
// While developing locally the Express server runs on port 3000.
// After deploying the backend, put its URL here (no trailing slash).
const API_URL = (location.hostname === 'localhost' || location.hostname === '127.0.0.1')
  ? 'http://localhost:3000'
  : 'https://YOUR-BACKEND-URL.onrender.com';

// ---- skills data ----
const skills = [
  { name: 'HTML & CSS',   level: 85, group: 'frontend' },
  { name: 'JavaScript',   level: 70, group: 'frontend' },
  { name: 'Responsive design', level: 75, group: 'frontend' },
  { name: 'Node.js & Express', level: 55, group: 'backend' },
  { name: 'SQLite / SQL', level: 65, group: 'backend' },
  { name: 'Python',       level: 75, group: 'data' },
  { name: 'scikit-learn', level: 65, group: 'data' },
  { name: 'Streamlit',    level: 70, group: 'data' },
  { name: 'C++ (OOP)',    level: 70, group: 'tools' },
  { name: 'Git & GitHub', level: 65, group: 'tools' },
  { name: 'VS Code',      level: 85, group: 'tools' }
];

const grid = document.getElementById('skillGrid');

function renderSkills(filter) {
  grid.innerHTML = '';
  skills
    .filter(s => filter === 'all' || s.group === filter)
    .forEach(s => {
      const el = document.createElement('div');
      el.className = 'skill';
      el.innerHTML =
        '<div class="skill-top"><span>' + s.name + '</span><span>' + s.level + '%</span></div>' +
        '<div class="bar"><div class="bar-fill" data-w="' + s.level + '"></div></div>';
      grid.appendChild(el);
    });
  // let the browser paint the 0-width bars first, then animate them
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      grid.querySelectorAll('.bar-fill').forEach(b => { b.style.width = b.dataset.w + '%'; });
    });
  });
}

document.getElementById('skillFilters').addEventListener('click', e => {
  const btn = e.target.closest('.chip');
  if (!btn) return;
  document.querySelectorAll('.chip').forEach(c => c.classList.remove('active'));
  btn.classList.add('active');
  renderSkills(btn.dataset.filter);
});
renderSkills('all');

// ---- resume tabs ----
document.querySelectorAll('.tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
    tab.classList.add('active');
    document.getElementById(tab.dataset.tab).classList.add('active');
  });
});

// ---- typing effect ----
const words = ['full stack projects.', 'machine learning apps.', 'clean, responsive interfaces.'];
const typedEl = document.getElementById('typed');
let w = 0, c = 0, deleting = false;

function type() {
  const word = words[w];
  typedEl.textContent = word.slice(0, c);
  if (!deleting && c < word.length) { c++; return setTimeout(type, 70); }
  if (!deleting) { deleting = true; return setTimeout(type, 1400); }
  if (c > 0) { c--; return setTimeout(type, 35); }
  deleting = false;
  w = (w + 1) % words.length;
  setTimeout(type, 300);
}
type();

// ---- theme toggle (remembered between visits) ----
const root = document.documentElement;
try {
  const saved = localStorage.getItem('theme');
  if (saved) root.setAttribute('data-theme', saved);
} catch (e) { /* storage blocked, ignore */ }

document.getElementById('themeBtn').addEventListener('click', () => {
  const next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
  root.setAttribute('data-theme', next);
  try { localStorage.setItem('theme', next); } catch (e) {}
});

// ---- mobile menu ----
const navToggle = document.getElementById('navToggle');
const navLinks = document.getElementById('navLinks');
navToggle.addEventListener('click', () => {
  const open = navLinks.classList.toggle('open');
  navToggle.setAttribute('aria-expanded', open);
});
navLinks.addEventListener('click', e => {
  if (e.target.tagName === 'A') navLinks.classList.remove('open');
});

// ---- contact form ----
const form = document.getElementById('contactForm');
const statusEl = document.getElementById('formStatus');
const sendBtn = document.getElementById('sendBtn');

function setStatus(msg, type) {
  statusEl.textContent = msg;
  statusEl.className = 'form-status ' + (type || '');
}

form.addEventListener('submit', async e => {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(form).entries());

  if (!data.name.trim() || !data.message.trim()) {
    return setStatus('Please fill in your name and a message.', 'err');
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    return setStatus('That email address does not look right.', 'err');
  }

  sendBtn.disabled = true;
  setStatus('Sending...', '');

  try {
    const res = await fetch(API_URL + '/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    const out = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(out.error || 'Something went wrong.');
    form.reset();
    setStatus('Thanks! Your message has been sent.', 'ok');
  } catch (err) {
    setStatus(err.message === 'Failed to fetch'
      ? 'Could not reach the server. Please email me directly instead.'
      : err.message, 'err');
  } finally {
    sendBtn.disabled = false;
  }
});

document.getElementById('year').textContent = new Date().getFullYear();
