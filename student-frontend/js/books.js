// ── Book Catalogue ─────────────────────────────────────────────────────────

import { fetchBooks, coverUrl } from './api.js';
import { state }               from './state.js';
import { escHtml, showToast }  from './utils.js';
import { openRequestModal }    from './requestModal.js';

/**
 * Load books from the API, store in state, then render.
 */
export async function loadBooks() {
  try {
    state.allBooks = await fetchBooks();
    renderBooks(state.allBooks);
  } catch (err) {
    console.error(err);
    document.getElementById('booksContainer').innerHTML =
      `<div class="empty">⚠️ Could not connect to the server.<br>
       Make sure the backend is running.</div>`;
    document.getElementById('countLabel').textContent = '';
  }
}

/**
 * Render a list of books into #booksContainer.
 * @param {Array} books
 */
export function renderBooks(books) {
  const container = document.getElementById('booksContainer');
  const label     = document.getElementById('countLabel');

  label.textContent = `${books.length} book${books.length !== 1 ? 's' : ''} available`;

  if (!books.length) {
    container.innerHTML = '<div class="empty">No books found matching your search.</div>';
    return;
  }

  container.innerHTML = books.map(book => `
    <div class="book-card" data-id="${book.id}">
      <div class="book-info">
        <div class="book-title"
             data-book-id="${book.id}"
             title="Click to request this book">
          ${escHtml(book.title)}
        </div>
        <div class="book-author">by ${escHtml(book.author)}</div>
        <div class="book-date">Published: <span>${escHtml(book.published_date)}</span></div>
      </div>
      <div class="book-cover">
        <img src="${coverUrl(book.id)}"
             alt="Cover of ${escHtml(book.title)}"
             onerror="this.parentElement.innerHTML='📚'" />
      </div>
    </div>
  `).join('');

  // Attach click listeners (avoids inline onclick in template strings)
  container.querySelectorAll('.book-title[data-book-id]').forEach(el => {
    el.addEventListener('click', () => openRequestModal(Number(el.dataset.bookId)));
  });
}

/**
 * Wire up the search input to filter the rendered book list.
 */
export function initSearch() {
  document.getElementById('searchInput').addEventListener('input', function () {
    const q = this.value.toLowerCase().trim();
    const filtered = q
      ? state.allBooks.filter(b =>
          b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q)
        )
      : state.allBooks;
    renderBooks(filtered);
  });
}
