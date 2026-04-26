// ── Request Modal ──────────────────────────────────────────────────────────

import { postRequest }          from './api.js';
import { state }                from './state.js';
import { showToast }            from './utils.js';
import { loadApproved }         from './approvedPanel.js';

const OVERLAY_ID = 'requestModal';

/** Open the request modal for a given book ID. */
export function openRequestModal(bookId) {
  state.selectedBook = state.allBooks.find(b => b.id === bookId);
  if (!state.selectedBook) return;

  document.getElementById('modalBookTitle').textContent  = state.selectedBook.title;
  document.getElementById('modalBookAuthor').textContent = `by ${state.selectedBook.author}`;

  const nameInput = document.getElementById('studentName');
  nameInput.value = state.currentStudentName;

  document.getElementById(OVERLAY_ID).classList.add('open');
  setTimeout(() => nameInput.focus(), 100);
}

/** Close the request modal. */
export function closeRequestModal() {
  document.getElementById(OVERLAY_ID).classList.remove('open');
  state.selectedBook = null;
}

/** Submit the book request to the API. */
export async function submitRequest() {
  if (!state.selectedBook) return;

  const name = document.getElementById('studentName').value.trim();
  if (!name) {
    showToast('Please enter your full name.', 'error');
    document.getElementById('studentName').focus();
    return;
  }

  try {
    await postRequest(name, state.selectedBook.id);

    // Persist student name for future sessions
    state.currentStudentName = name;
    localStorage.setItem('uni_student_name', name);

    closeRequestModal();
    showToast(`✓ Request submitted for "${state.selectedBook.title}"`, 'success');

    // Refresh approved list in case this student already has other approvals
    await loadApproved(name);
  } catch (err) {
    console.error(err);
    showToast(`Error: ${err.message}`, 'error');
  }
}

/** Wire up overlay backdrop click and Enter-key shortcut. */
export function initRequestModal() {
  document.getElementById(OVERLAY_ID).addEventListener('click', function (e) {
    if (e.target === this) closeRequestModal();
  });

  document.getElementById('studentName').addEventListener('keydown', e => {
    if (e.key === 'Enter') submitRequest();
  });
}
