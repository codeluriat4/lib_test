// ── Approved Books Panel ───────────────────────────────────────────────────

import { fetchApproved, coverUrl } from './api.js';
import { state }                   from './state.js';
import { escHtml, escAttr, showToast } from './utils.js';
import { openPdfViewer }           from './pdfViewer.js';

const OVERLAY_ID = 'approvedModal';

// ── Load ───────────────────────────────────────────────────────────────────

/**
 * Fetch approved books for a student and refresh the badge.
 * @param {string} name
 */
export async function loadApproved(name) {
  if (!name) return;
  try {
    state.approvedBooks = await fetchApproved(name);
    updateApprovedBadge();
  } catch (err) {
    console.error(err);
    state.approvedBooks = [];
  }
}

// ── Badge ──────────────────────────────────────────────────────────────────

/** Update the count badge on the header Approved button. */
export function updateApprovedBadge() {
  const badge = document.getElementById('approvedCount');
  badge.textContent    = state.approvedBooks.length;
  badge.style.display  = state.approvedBooks.length > 0 ? 'flex' : 'none';
}

// ── Open / Close ───────────────────────────────────────────────────────────

export function openApprovedPanel() {
  renderApprovedPanel();
  document.getElementById(OVERLAY_ID).classList.add('open');
}

export function closeApprovedPanel() {
  document.getElementById(OVERLAY_ID).classList.remove('open');
}

// ── Render ─────────────────────────────────────────────────────────────────

function renderApprovedPanel() {
  const body = document.getElementById('approvedPanelBody');

  if (!state.currentStudentName) {
    body.innerHTML = `
      <div class="name-prompt">
        <p>Enter your name to see books the admin has approved for you.</p>
        <input type="text" id="approvedNameInput" placeholder="Your full name…" />
        <div style="display:flex;justify-content:flex-end;">
          <button type="button" class="btn btn-success" id="lookupBtn">🔍 Check My Books</button>
        </div>
      </div>`;
    setTimeout(() => document.getElementById('approvedNameInput')?.focus(), 100);
    document.getElementById('lookupBtn').addEventListener('click', lookupApproved);
    return;
  }

  body.innerHTML =
    `<div class="approved-name-label">
       Approved for: ${escHtml(state.currentStudentName)}
       <span id="forgetNameBtn" style="cursor:pointer;color:var(--muted);font-size:.75rem;
             margin-left:.5rem;text-decoration:underline;font-weight:400;">not you?</span>
     </div>`
    + renderApprovedList();

  document.getElementById('forgetNameBtn')?.addEventListener('click', forgetName);

  // Attach read button listeners
  body.querySelectorAll('[data-read-book]').forEach(el => {
    el.addEventListener('click', () => {
      const { bookId, title, author } = el.dataset;
      openPdfViewer(Number(bookId), title, author);
    });
  });
}

function renderApprovedList() {
  if (!state.approvedBooks.length) {
    return `<div class="empty" style="padding:2rem 0;">
              No approved books yet.<br>
              <small style="font-size:.82rem">Submit requests and wait for admin approval.</small>
            </div>`;
  }

  return state.approvedBooks.map(book => `
    <div class="approved-book-row">
      <div class="approved-cover">
        <img src="${coverUrl(book.book_id)}"
             alt="Cover" onerror="this.parentElement.innerHTML='📚'" />
      </div>
      <div class="approved-info">
        <div class="approved-title"
             data-read-book
             data-book-id="${book.book_id}"
             data-title="${escAttr(book.title)}"
             data-author="${escAttr(book.author)}">
          ${escHtml(book.title)}
        </div>
        <div class="approved-author">by ${escHtml(book.author)}</div>
      </div>
      <button type="button" class="approved-read-btn"
              data-read-book
              data-book-id="${book.book_id}"
              data-title="${escAttr(book.title)}"
              data-author="${escAttr(book.author)}">
        📖 Read
      </button>
    </div>
  `).join('');
}

// ── Helpers ────────────────────────────────────────────────────────────────

async function lookupApproved() {
  const name = document.getElementById('approvedNameInput')?.value.trim();
  if (!name) { showToast('Please enter your name.', 'error'); return; }
  state.currentStudentName = name;
  localStorage.setItem('uni_student_name', name);
  await loadApproved(name);
  renderApprovedPanel();
}

function forgetName() {
  state.currentStudentName = '';
  localStorage.removeItem('uni_student_name');
  state.approvedBooks = [];
  updateApprovedBadge();
  renderApprovedPanel();
}

// ── Init ───────────────────────────────────────────────────────────────────

export function initApprovedPanel() {
  document.getElementById(OVERLAY_ID).addEventListener('click', function (e) {
    if (e.target === this) closeApprovedPanel();
  });
}
