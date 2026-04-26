// ── Application Entry Point ────────────────────────────────────────────────
// Imports all modules and initialises the app.

import { state }                            from './state.js';
import { loadBooks, initSearch }            from './books.js';
import { loadApproved, initApprovedPanel,
         openApprovedPanel, updateApprovedBadge } from './approvedPanel.js';
import { initRequestModal, submitRequest }  from './requestModal.js';
import { closePdfViewer, isPdfViewerOpen }  from './pdfViewer.js';
import { closeApprovedPanel }               from './approvedPanel.js';
import { closeRequestModal }                from './requestModal.js';

// ── Wire up UI event listeners ─────────────────────────────────────────────

// Header — Approved button
document.getElementById('approvedHeaderBtn')
  .addEventListener('click', openApprovedPanel);

// Request modal — submit button
document.getElementById('submitRequestBtn')
  .addEventListener('click', submitRequest);

// PDF viewer — close button
document.getElementById('closePdfBtn')
  .addEventListener('click', closePdfViewer);

// Keyboard shortcuts
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  if (isPdfViewerOpen()) {
    closePdfViewer();
  } else if (document.getElementById('approvedModal').classList.contains('open')) {
    closeApprovedPanel();
  } else if (document.getElementById('requestModal').classList.contains('open')) {
    closeRequestModal();
  }
});

// ── Init modules ───────────────────────────────────────────────────────────
initRequestModal();
initApprovedPanel();
initSearch();

// ── Boot sequence ──────────────────────────────────────────────────────────
(async () => {
  await loadBooks();

  // If we already know the student's name, silently fetch their approved books
  if (state.currentStudentName) {
    await loadApproved(state.currentStudentName);
    updateApprovedBadge();
  }
})();
