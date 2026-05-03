/* ═══════════════════════════════════════════
   KAARYA — App Logic
   ═══════════════════════════════════════════ */

// ── Storage helpers ──────────────────────────
const store = {
  get: key => JSON.parse(localStorage.getItem(key) || '[]'),
  set: (key, val) => localStorage.setItem(key, JSON.stringify(val))
};

// ── Navigation ───────────────────────────────
function navigate(pageId) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  const target = document.getElementById(pageId);
  target.classList.add('active');
  target.style.animation = 'none';
  requestAnimationFrame(() => { target.style.animation = ''; });
  window.scrollTo(0, 0);
  updateAllCounts();
}

// ── Date display ─────────────────────────────
function updateDate() {
  const el = document.getElementById('homeDate');
  if (!el) return;
  const d = new Date();
  const opts = { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' };
  el.textContent = d.toLocaleDateString('en-IN', opts);
}
updateDate();
setInterval(updateDate, 60000);

// ── Set today's date as default for all date inputs ──
function setDefaultDates() {
  const today = new Date().toISOString().split('T')[0];
  document.querySelectorAll('input[type="date"]').forEach(inp => { inp.value = today; });
}
setDefaultDates();

// ── Toast ────────────────────────────────────
let toastTimer;
function showToast(msg, type = 'success') {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.className = `toast ${type} show`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { t.className = 'toast'; }, 2400);
}

// ── Count badges ─────────────────────────────
function updateAllCounts() {
  const map = [
    ['count-kaam',     'kaam'],
    ['count-habit',    'habits'],
    ['count-learning', 'learning'],
    ['count-notes',    'notes'],
  ];
  map.forEach(([elId, storeKey]) => {
    const el = document.getElementById(elId);
    if (el) el.textContent = store.get(storeKey).length;
  });
}

// ══════════════════════════════════════════════
//  PAGE 2 — KAAM & PROJECTS
// ══════════════════════════════════════════════
function addKaam() {
  const title    = document.getElementById('kaam-title').value.trim();
  const task     = document.getElementById('kaam-task').value.trim();
  const deadline = document.getElementById('kaam-deadline').value;
  const notes    = document.getElementById('kaam-notes').value.trim();

  if (!task) { showToast('Enter a task description!', 'error'); return; }

  const items = store.get('kaam');
  items.push({ id: Date.now(), title, task, deadline, notes, done: false });
  store.set('kaam', items);

  document.getElementById('kaam-task').value = '';
  document.getElementById('kaam-notes').value = '';
  renderKaam();
  showToast('Task added ✓');
}

function renderKaam() {
  const list  = document.getElementById('kaam-list');
  const badge = document.getElementById('kaam-badge');
  const items = store.get('kaam');
  badge.textContent = items.length;
  updateAllCounts();

  if (!items.length) {
    list.innerHTML = `<div class="empty-state">
      <svg viewBox="0 0 48 48" fill="none"><rect x="8" y="8" width="28" height="34" rx="4" stroke="currentColor" stroke-width="2" opacity="0.3"/><path d="M16 20h14M16 27h10" stroke="currentColor" stroke-width="2" stroke-linecap="round" opacity="0.3"/></svg>
      <p>No tasks yet. Add one above!</p></div>`;
    return;
  }

  list.innerHTML = items.map((it, i) => `
    <div class="list-item" id="kaam-${it.id}">
      <div class="item-num">${i + 1}</div>
      <div class="item-content">
        <div class="item-main ${it.done ? 'done' : ''}">${escHtml(it.task)}</div>
        <div class="item-sub">
          ${it.title ? `<span class="item-tag tag-kaam">${escHtml(it.title)}</span>` : ''}
          ${it.deadline ? `<span>📅 ${formatDate(it.deadline)}</span>` : ''}
          ${it.notes ? `<span>💬 ${escHtml(it.notes)}</span>` : ''}
        </div>
      </div>
      <div class="item-actions">
        <button class="btn-icon check ${it.done ? 'done-btn' : ''}" title="Toggle done" onclick="toggleKaam(${it.id})">
          <svg viewBox="0 0 16 16" fill="none"><path d="M3 8l3 3 7-7" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>
        </button>
        <button class="btn-icon edit" title="Edit" onclick="editItem('kaam',${it.id})">
          <svg viewBox="0 0 16 16" fill="none"><path d="M3 12l8-8 2 2-8 8H3v-2z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>
        </button>
        <button class="btn-icon del" title="Delete" onclick="deleteItem('kaam',${it.id})">
          <svg viewBox="0 0 16 16" fill="none"><path d="M3 4h10M6 4V3h4v1M5 4l.5 9h5L11 4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>
        </button>
      </div>
    </div>`).join('');
}

function toggleKaam(id) {
  const items = store.get('kaam');
  const idx = items.findIndex(i => i.id === id);
  if (idx > -1) { items[idx].done = !items[idx].done; store.set('kaam', items); renderKaam(); }
}

// ══════════════════════════════════════════════
//  PAGE 3 — HABITS
// ══════════════════════════════════════════════
function addHabit() {
  const title = document.getElementById('habit-title').value.trim();
  const name  = document.getElementById('habit-name').value.trim();
  const start = document.getElementById('habit-start').value;
  const notes = document.getElementById('habit-notes').value.trim();

  if (!name) { showToast('Enter a habit name!', 'error'); return; }

  const items = store.get('habits');
  items.push({ id: Date.now(), title, name, start, notes });
  store.set('habits', items);

  document.getElementById('habit-name').value = '';
  document.getElementById('habit-notes').value = '';
  renderHabits();
  showToast('Habit added ✓');
}

function renderHabits() {
  const list  = document.getElementById('habit-list');
  const badge = document.getElementById('habit-badge');
  const items = store.get('habits');
  badge.textContent = items.length;
  updateAllCounts();

  if (!items.length) {
    list.innerHTML = `<div class="empty-state">
      <svg viewBox="0 0 48 48" fill="none"><circle cx="24" cy="24" r="18" stroke="currentColor" stroke-width="2" opacity="0.3"/><path d="M24 16v8l4 2" stroke="currentColor" stroke-width="2" stroke-linecap="round" opacity="0.3"/></svg>
      <p>No habits tracked yet. Start one above!</p></div>`;
    return;
  }

  list.innerHTML = items.map((it, i) => `
    <div class="list-item">
      <div class="item-num">${i + 1}</div>
      <div class="item-content">
        <div class="item-main">${escHtml(it.name)}</div>
        <div class="item-sub">
          ${it.title ? `<span class="item-tag tag-habit">${escHtml(it.title)}</span>` : ''}
          ${it.start ? `<span>🗓 Started ${formatDate(it.start)}</span>` : ''}
          ${it.notes ? `<span>💬 ${escHtml(it.notes)}</span>` : ''}
        </div>
      </div>
      <div class="item-actions">
        <button class="btn-icon edit" title="Edit" onclick="editItem('habits',${it.id})">
          <svg viewBox="0 0 16 16" fill="none"><path d="M3 12l8-8 2 2-8 8H3v-2z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>
        </button>
        <button class="btn-icon del" title="Delete" onclick="deleteItem('habits',${it.id})">
          <svg viewBox="0 0 16 16" fill="none"><path d="M3 4h10M6 4V3h4v1M5 4l.5 9h5L11 4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>
        </button>
      </div>
    </div>`).join('');
}

// ══════════════════════════════════════════════
//  PAGE 4 — LEARNING
// ══════════════════════════════════════════════
function addLearning() {
  const title    = document.getElementById('learn-title').value.trim();
  const item     = document.getElementById('learn-item').value.trim();
  const category = document.getElementById('learn-category').value.trim();

  if (!item) { showToast('Enter a resource or topic!', 'error'); return; }

  const items = store.get('learning');
  items.push({ id: Date.now(), title, item, category });
  store.set('learning', items);

  document.getElementById('learn-item').value = '';
  document.getElementById('learn-category').value = '';
  renderLearning();
  showToast('Resource added ✓');
}

function renderLearning() {
  const list  = document.getElementById('learning-list');
  const badge = document.getElementById('learning-badge');
  const items = store.get('learning');
  badge.textContent = items.length;
  updateAllCounts();

  if (!items.length) {
    list.innerHTML = `<div class="empty-state">
      <svg viewBox="0 0 48 48" fill="none"><path d="M24 8L4 18l20 10 20-10-20-10z" stroke="currentColor" stroke-width="2" opacity="0.3" stroke-linejoin="round"/><path d="M4 18v14M44 18v10" stroke="currentColor" stroke-width="2" stroke-linecap="round" opacity="0.3"/></svg>
      <p>Nothing to learn yet. Add a resource!</p></div>`;
    return;
  }

  list.innerHTML = items.map((it, i) => `
    <div class="list-item">
      <div class="item-num">${i + 1}</div>
      <div class="item-content">
        <div class="item-main">${escHtml(it.item)}</div>
        <div class="item-sub">
          ${it.title ? `<span class="item-tag tag-learn">${escHtml(it.title)}</span>` : ''}
          ${it.category ? `<span class="item-tag tag-cat">📌 ${escHtml(it.category)}</span>` : ''}
        </div>
      </div>
      <div class="item-actions">
        <button class="btn-icon edit" title="Edit" onclick="editItem('learning',${it.id})">
          <svg viewBox="0 0 16 16" fill="none"><path d="M3 12l8-8 2 2-8 8H3v-2z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>
        </button>
        <button class="btn-icon del" title="Delete" onclick="deleteItem('learning',${it.id})">
          <svg viewBox="0 0 16 16" fill="none"><path d="M3 4h10M6 4V3h4v1M5 4l.5 9h5L11 4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>
        </button>
      </div>
    </div>`).join('');
}

// ══════════════════════════════════════════════
//  PAGE 5 — NOTES
// ══════════════════════════════════════════════
function addNote() {
  const title = document.getElementById('note-title').value.trim();
  const text  = document.getElementById('note-text').value.trim();
  const date  = document.getElementById('note-date').value;

  if (!text) { showToast('Write something for the note!', 'error'); return; }

  const items = store.get('notes');
  items.push({ id: Date.now(), title, text, date });
  store.set('notes', items);

  document.getElementById('note-title').value = '';
  document.getElementById('note-text').value = '';
  renderNotes();
  showToast('Note saved ✓');
}

function renderNotes() {
  const list  = document.getElementById('notes-list');
  const badge = document.getElementById('notes-badge');
  const items = store.get('notes');
  badge.textContent = items.length;
  updateAllCounts();

  if (!items.length) {
    list.innerHTML = `<div class="empty-state">
      <svg viewBox="0 0 48 48" fill="none"><path d="M10 6h22l8 8v28H10V6z" stroke="currentColor" stroke-width="2" opacity="0.3" stroke-linejoin="round"/><path d="M18 22h12M18 29h12M18 36h6" stroke="currentColor" stroke-width="2" stroke-linecap="round" opacity="0.3"/></svg>
      <p>No notes saved yet. Write your first!</p></div>`;
    return;
  }

  list.innerHTML = items.map((it, i) => `
    <div class="list-item">
      <div class="item-num">${i + 1}</div>
      <div class="item-content">
        <div class="item-main">${escHtml(it.text)}</div>
        <div class="item-sub">
          ${it.title ? `<span class="item-tag tag-notes">${escHtml(it.title)}</span>` : ''}
          ${it.date ? `<span>📅 ${formatDate(it.date)}</span>` : ''}
        </div>
      </div>
      <div class="item-actions">
        <button class="btn-icon edit" title="Edit" onclick="editItem('notes',${it.id})">
          <svg viewBox="0 0 16 16" fill="none"><path d="M3 12l8-8 2 2-8 8H3v-2z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>
        </button>
        <button class="btn-icon del" title="Delete" onclick="deleteItem('notes',${it.id})">
          <svg viewBox="0 0 16 16" fill="none"><path d="M3 4h10M6 4V3h4v1M5 4l.5 9h5L11 4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>
        </button>
      </div>
    </div>`).join('');
}

// ══════════════════════════════════════════════
//  SHARED — Edit & Delete
// ══════════════════════════════════════════════
let editState = { key: null, id: null };

const fieldDefs = {
  kaam: [
    { field: 'title',    label: 'Project Title',   type: 'text'  },
    { field: 'task',     label: 'Task',             type: 'text'  },
    { field: 'deadline', label: 'Deadline',         type: 'date'  },
    { field: 'notes',    label: 'Notes',            type: 'text'  },
  ],
  habits: [
    { field: 'title', label: 'Collection Title', type: 'text' },
    { field: 'name',  label: 'Habit Name',       type: 'text' },
    { field: 'start', label: 'Start Date',       type: 'date' },
    { field: 'notes', label: 'Notes',            type: 'text' },
  ],
  learning: [
    { field: 'title',    label: 'Collection Title', type: 'text' },
    { field: 'item',     label: 'Resource / Topic', type: 'text' },
    { field: 'category', label: 'Type / Category',  type: 'text' },
  ],
  notes: [
    { field: 'title', label: 'Note Title', type: 'text' },
    { field: 'text',  label: 'Note Text',  type: 'text' },
    { field: 'date',  label: 'Date',       type: 'date' },
  ],
};

const titleMap = { kaam: 'Edit Task', habits: 'Edit Habit', learning: 'Edit Resource', notes: 'Edit Note' };

function editItem(key, id) {
  const items = store.get(key);
  const item  = items.find(i => i.id === id);
  if (!item) return;

  editState = { key, id };
  document.getElementById('modal-title').textContent = titleMap[key] || 'Edit';

  const fields = fieldDefs[key] || [];
  document.getElementById('modal-fields').innerHTML = fields.map(f => `
    <div class="modal-field">
      <label class="modal-label">${f.label}</label>
      <input class="inp full" type="${f.type}" id="medit-${f.field}" value="${escAttr(item[f.field] || '')}"/>
    </div>`).join('');

  document.getElementById('edit-modal').classList.add('open');
}

function saveEdit() {
  const { key, id } = editState;
  if (!key) return;

  const items = store.get(key);
  const idx   = items.findIndex(i => i.id === id);
  if (idx === -1) return;

  const fields = fieldDefs[key] || [];
  fields.forEach(f => {
    const el = document.getElementById(`medit-${f.field}`);
    if (el) items[idx][f.field] = el.value;
  });
  store.set(key, items);

  closeModalDirect();
  rerenderPage(key);
  showToast('Changes saved ✓');
}

function deleteItem(key, id) {
  let items = store.get(key);
  items = items.filter(i => i.id !== id);
  store.set(key, items);
  rerenderPage(key);
  showToast('Deleted', 'error');
}

function rerenderPage(key) {
  const renderMap = { kaam: renderKaam, habits: renderHabits, learning: renderLearning, notes: renderNotes };
  if (renderMap[key]) renderMap[key]();
}

function closeModal(e) {
  if (e.target.id === 'edit-modal') closeModalDirect();
}
function closeModalDirect() {
  document.getElementById('edit-modal').classList.remove('open');
  editState = { key: null, id: null };
}

// ── Keyboard: Escape closes modal ───────────
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeModalDirect();
});

// ── Enter key submits forms ──────────────────
document.getElementById('kaam-notes').addEventListener('keydown',  e => { if (e.key === 'Enter') addKaam(); });
document.getElementById('habit-notes').addEventListener('keydown', e => { if (e.key === 'Enter') addHabit(); });
document.getElementById('learn-category').addEventListener('keydown', e => { if (e.key === 'Enter') addLearning(); });
document.getElementById('note-text').addEventListener('keydown',   e => { if (e.key === 'Enter') addNote(); });

// ── Helpers ─────────────────────────────────
function escHtml(s) {
  return String(s || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}
function escAttr(s) {
  return String(s || '').replace(/"/g, '&quot;');
}
function formatDate(s) {
  if (!s) return '';
  const d = new Date(s + 'T00:00:00');
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

// ── Initial render ───────────────────────────
renderKaam();
renderHabits();
renderLearning();
renderNotes();
updateAllCounts();
