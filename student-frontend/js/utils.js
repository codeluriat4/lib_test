// ── Utility Helpers ────────────────────────────────────────────────────────

/**
 * Escape a string for safe insertion into HTML text content.
 * @param {string} s
 * @returns {string}
 */
export function escHtml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Escape a string for safe use inside a single-quoted HTML attribute
 * or inline onclick string literal.
 * @param {string} s
 * @returns {string}
 */
export function escAttr(s) {
  return String(s)
    .replace(/\\/g, '\\\\')
    .replace(/'/g, "\\'");
}

// ── Toast ──────────────────────────────────────────────────────────────────
let _toastTimer;

/**
 * Display a temporary toast notification.
 * @param {string} msg    - Message text
 * @param {'success'|'error'|''} type - Visual style
 */
export function showToast(msg, type = '') {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.className = 'toast' + (type ? ` ${type}` : '') + ' show';
  clearTimeout(_toastTimer);
  _toastTimer = setTimeout(() => t.classList.remove('show'), 3500);
}
