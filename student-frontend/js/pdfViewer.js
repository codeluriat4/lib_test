// ── PDF Viewer ─────────────────────────────────────────────────────────────

import { pdfUrl }           from './api.js';
import { closeApprovedPanel } from './approvedPanel.js';

const VIEWER_ID = 'pdfViewer';

/**
 * Open the full-screen PDF viewer for an approved book.
 * @param {number} bookId
 * @param {string} title
 * @param {string} author
 */
export function openPdfViewer(bookId, title, author) {
  closeApprovedPanel();

  // Set metadata in the bar
  document.getElementById('pdfViewerTitle').textContent  = title;
  document.getElementById('pdfViewerAuthor').textContent = `by ${author}`;

  // Set download link
  const url  = pdfUrl(bookId);
  const link = document.getElementById('pdfDownloadLink');
  link.href     = url;
  link.download = `${title}.pdf`;

  // Reset iframe state
  const frame  = document.getElementById('pdfFrame');
  const loader = document.getElementById('pdfLoading');
  frame.style.display  = 'none';
  loader.style.display = 'flex';
  frame.src = '';

  // Open overlay
  document.getElementById(VIEWER_ID).classList.add('open');

  // Small delay so the overlay paints before the browser starts loading the PDF
  setTimeout(() => {
    frame.src = url;
    frame.onload = () => {
      loader.style.display = 'none';
      frame.style.display  = 'block';
    };
  }, 80);
}

/** Close the PDF viewer and unload the iframe. */
export function closePdfViewer() {
  document.getElementById(VIEWER_ID).classList.remove('open');
  const frame  = document.getElementById('pdfFrame');
  const loader = document.getElementById('pdfLoading');
  frame.src            = '';
  frame.style.display  = 'none';
  loader.style.display = 'flex';
}

/** Returns true if the PDF viewer is currently open. */
export function isPdfViewerOpen() {
  return document.getElementById(VIEWER_ID).classList.contains('open');
}
