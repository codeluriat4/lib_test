// ── API Layer ──────────────────────────────────────────────────────────────
// All network requests live here. Nothing else talks to fetch() directly.

import { API_BASE } from './config.js';

/**
 * Fetch the full book catalogue.
 * @returns {Promise<Array>} array of book objects
 */
export async function fetchBooks() {
  const res = await fetch(`${API_BASE}/api/books`);
  if (!res.ok) throw new Error(`Failed to fetch books (${res.status})`);
  return res.json();
}

/**
 * Fetch approved books for a given student name.
 * @param {string} studentName
 * @returns {Promise<Array>} array of approved book objects
 */
export async function fetchApproved(studentName) {
  const res = await fetch(
    `${API_BASE}/api/requests/approved?student_name=${encodeURIComponent(studentName)}`
  );
  if (!res.ok) throw new Error(`Failed to fetch approved books (${res.status})`);
  return res.json();
}

/**
 * Submit a book request.
 * @param {string} studentName
 * @param {number} bookId
 * @returns {Promise<Object>} created request object
 */
export async function postRequest(studentName, bookId) {
  const res = await fetch(`${API_BASE}/api/requests`, {
    method:  'POST',
    headers: { 'Content-Type': 'application/json' },
    body:    JSON.stringify({ student_name: studentName, book_id: bookId }),
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.detail || `Server error ${res.status}`);
  }
  return res.json();
}

/**
 * Build the URL for a book's cover image.
 * @param {number} bookId
 * @returns {string}
 */
export function coverUrl(bookId) {
  return `${API_BASE}/api/books/${bookId}/cover`;
}

/**
 * Build the URL for a book's PDF.
 * @param {number} bookId
 * @returns {string}
 */
export function pdfUrl(bookId) {
  return `${API_BASE}/api/books/${bookId}/pdf`;
}
