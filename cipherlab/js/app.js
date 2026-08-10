/**
 * app.js
 * ---------------------------------------------------------------------------
 * Application entry point: wires together UI events and the Caesar
 * cipher logic. Handles validation, keyboard shortcuts, and orchestration
 * of the brute force run.
 * ---------------------------------------------------------------------------
 */

(() => {
  const MAX_CHARS = 5000;
  const EXAMPLE_TEXT = 'KHOOR ZRUOG';
  const PROCESSING_DELAY_MS = 550; // Short simulated processing time for UX.

  const textarea = document.getElementById('ciphertext-input');
  const runBtn = document.getElementById('run-btn');
  const clearBtn = document.getElementById('clear-btn');
  const loadExampleBtn = document.getElementById('load-example-btn');
  const searchInput = document.getElementById('search-input');
  const sortSelect = document.getElementById('sort-select');
  const clearSelectionBtn = document.getElementById('clear-selection-btn');
  const resultsList = document.getElementById('results-list');

  let currentResults = [];
  let isRunning = false;

  /** Reads current textarea state and refreshes the character counter. */
  function syncCharCounter() {
    UI.updateCharCounter(textarea.value.length, MAX_CHARS);
  }

  /** Runs the full brute force flow: validate, decrypt, render. */
  function runBruteForce() {
    if (isRunning) return;

    const text = textarea.value;

    if (text.trim().length === 0) {
      UI.showInputError(true);
      textarea.focus();
      return;
    }

    UI.showInputError(false);
    isRunning = true;
    UI.setRunButtonLoading(true);
    UI.setStatusLine('analyzing');
    UI.updateSummary('analyzing');

    // Clear previous results immediately.
    currentResults = [];
    resultsList.innerHTML = '';
    UI.setToolbarEnabled(false);

    // Simulate a very short processing sequence for UX feedback.
    // The actual computation is effectively instant.
    window.setTimeout(() => {
      currentResults = bruteForceCaesar(text);

      UI.renderResults(currentResults);
      UI.updateSummary('complete');
      UI.setStatusLine('complete');
      UI.setRunButtonLoading(false);
      UI.setToolbarEnabled(true);
      sortSelect.value = 'asc';
      searchInput.value = '';

      isRunning = false;
      UI.scrollToResults();
    }, PROCESSING_DELAY_MS);
  }

  /** Resets the textarea, results, and summary back to initial state. */
  function clearAll() {
    textarea.value = '';
    syncCharCounter();
    UI.showInputError(false);
    currentResults = [];
    UI.renderEmptyState();
    UI.updateSummary('waiting');
    UI.setStatusLine('idle');
    UI.setToolbarEnabled(false);
    textarea.focus();
  }

  /** Copies decrypted text to the clipboard with graceful fallback. */
  async function copyResultText(button, text) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        throw new Error('Clipboard API unavailable');
      }
      UI.flashCopySuccess(button);
    } catch (err) {
      // Fallback: select a temporary textarea and use execCommand as a last resort.
      try {
        const temp = document.createElement('textarea');
        temp.value = text;
        temp.style.position = 'fixed';
        temp.style.opacity = '0';
        document.body.appendChild(temp);
        temp.select();
        document.execCommand('copy');
        document.body.removeChild(temp);
        UI.flashCopySuccess(button);
      } catch (fallbackErr) {
        UI.showToast('Unable to copy to clipboard.');
      }
    }
  }

  // ---------------------------------------------------------------------
  // Event listeners
  // ---------------------------------------------------------------------

  textarea.addEventListener('input', () => {
    syncCharCounter();
    if (textarea.value.trim().length > 0) {
      UI.showInputError(false);
    }
  });

  textarea.addEventListener('keydown', (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
      event.preventDefault();
      runBruteForce();
    }
  });

  runBtn.addEventListener('click', runBruteForce);
  clearBtn.addEventListener('click', clearAll);

  loadExampleBtn.addEventListener('click', () => {
    textarea.value = EXAMPLE_TEXT;
    syncCharCounter();
    UI.showInputError(false);
    textarea.focus();
  });

  searchInput.addEventListener('input', () => {
    UI.filterResults(searchInput.value);
  });

  sortSelect.addEventListener('change', () => {
    UI.sortResults(sortSelect.value);
  });

  clearSelectionBtn.addEventListener('click', () => {
    UI.clearSelection();
  });

  // Event delegation for result card clicks (selection) and copy buttons.
  resultsList.addEventListener('click', (event) => {
    const copyBtn = event.target.closest('.copy-btn');
    if (copyBtn) {
      const card = copyBtn.closest('.result-card');
      const text = card.querySelector('.result-text').textContent;
      copyResultText(copyBtn, text);
      return;
    }

    const card = event.target.closest('.result-card');
    if (card) {
      UI.selectResultCard(card);
    }
  });

  // Keyboard accessibility: allow Enter/Space to select a focused result card.
  resultsList.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    const card = event.target.closest('.result-card');
    if (!card) return;
    event.preventDefault();
    UI.selectResultCard(card);
  });

  // ---------------------------------------------------------------------
  // Initialization
  // ---------------------------------------------------------------------

  function init() {
    syncCharCounter();
    UI.updateSummary('waiting');
    UI.setStatusLine('idle');
    UI.setToolbarEnabled(false);
    UI.renderEmptyState();
  }

  init();
})();
