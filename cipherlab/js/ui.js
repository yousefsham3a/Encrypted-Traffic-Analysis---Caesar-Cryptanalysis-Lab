/**
 * ui.js
 * ---------------------------------------------------------------------------
 * Everything related to reading/writing the DOM: rendering results,
 * updating statistics, empty state, search/filter, selection, and
 * copy-to-clipboard feedback.
 *
 * This module does not know anything about the Caesar algorithm itself —
 * it only renders data it is given.
 * ---------------------------------------------------------------------------
 */

const UI = (() => {
  // Cache DOM references once.
  const els = {
    charCounter: document.getElementById('char-counter'),
    inputError: document.getElementById('input-error'),
    runBtn: document.getElementById('run-btn'),
    statusLine: document.getElementById('status-line'),

    statAttempts: document.getElementById('stat-attempts'),
    statStatus: document.getElementById('stat-status'),

    emptyState: document.getElementById('empty-state'),
    resultsList: document.getElementById('results-list'),
    resultsCount: document.getElementById('results-count'),

    searchInput: document.getElementById('search-input'),
    sortSelect: document.getElementById('sort-select'),

    selectedPanel: document.getElementById('selected-panel'),
    selectedKeyDisplay: document.getElementById('selected-key-display'),
    selectedTextDisplay: document.getElementById('selected-text-display'),
    clearSelectionBtn: document.getElementById('clear-selection-btn'),

    toast: document.getElementById('toast'),
  };

  let toastTimer = null;

  /** Pads a key number to two digits, e.g. 3 -> "03". */
  function formatKey(key) {
    return String(key).padStart(2, '0');
  }

  /** Updates the live character counter under the textarea. */
  function updateCharCounter(length, max) {
    els.charCounter.textContent = `Characters: ${length} / ${max}`;
    els.charCounter.classList.toggle('limit-reached', length >= max);
  }

  /** Shows or hides the "please enter ciphertext" validation message. */
  function showInputError(show) {
    els.inputError.hidden = !show;
  }

  /** Switches the Run button between idle and loading visual states. */
  function setRunButtonLoading(isLoading) {
    els.runBtn.classList.toggle('is-loading', isLoading);
    els.runBtn.disabled = isLoading;
    const label = els.runBtn.querySelector('.btn-label');
    label.textContent = isLoading ? 'Analyzing...' : 'Run Brute Force';
  }

  /** Updates the small terminal-style status line in the hero. */
  function setStatusLine(state) {
    els.statusLine.classList.remove('is-analyzing', 'is-complete');
    if (state === 'analyzing') {
      els.statusLine.classList.add('is-analyzing');
      els.statusLine.innerHTML = '<span class="terminal-prompt">&gt;</span> ANALYZING KEYSPACE...';
    } else if (state === 'complete') {
      els.statusLine.classList.add('is-complete');
      els.statusLine.innerHTML = '<span class="terminal-prompt">&gt;</span> ANALYSIS COMPLETE — 26 KEYS TESTED';
    } else {
      els.statusLine.innerHTML = '<span class="terminal-prompt">&gt;</span> SYSTEM READY';
    }
  }

  /** Updates the four analysis summary stat cards. */
  function updateSummary(state) {
    if (state === 'waiting') {
      els.statAttempts.textContent = '—';
      els.statStatus.textContent = 'Waiting';
      els.statStatus.className = 'stat-value status-waiting';
    } else if (state === 'analyzing') {
      els.statAttempts.textContent = '—';
      els.statStatus.textContent = 'Analyzing';
      els.statStatus.className = 'stat-value status-analyzing';
    } else if (state === 'complete') {
      els.statAttempts.textContent = '26';
      els.statStatus.textContent = 'Complete';
      els.statStatus.className = 'stat-value status-complete';
    }
  }

  /**
   * Renders the full list of brute force results.
   * @param {Array<{key:number, text:string}>} results
   */
  function renderResults(results) {
    els.resultsList.innerHTML = '';
    els.emptyState.hidden = true;

    results.forEach(({ key, text }, index) => {
      const li = document.createElement('li');
      li.className = 'result-card';
      li.dataset.key = String(key);
      li.dataset.text = text.toLowerCase();
      li.tabIndex = 0;
      li.setAttribute('role', 'button');
      li.setAttribute('aria-pressed', 'false');
      li.style.animationDelay = `${Math.min(index * 18, 260)}ms`;

      const top = document.createElement('div');
      top.className = 'result-top';

      const keyGroup = document.createElement('div');
      keyGroup.className = 'result-key-group';

      const keySpan = document.createElement('span');
      keySpan.className = 'result-key';
      keySpan.textContent = `KEY ${formatKey(key)}`;
      keyGroup.appendChild(keySpan);

      top.appendChild(keyGroup);

      const copyBtn = document.createElement('button');
      copyBtn.type = 'button';
      copyBtn.className = 'copy-btn';
      copyBtn.textContent = 'Copy';
      copyBtn.setAttribute('aria-label', `Copy decrypted text for key ${formatKey(key)}`);
      top.appendChild(copyBtn);

      const textDiv = document.createElement('div');
      textDiv.className = 'result-text';
      // Use textContent (never innerHTML) to avoid any injection risk.
      textDiv.textContent = text;

      const shiftDiv = document.createElement('div');
      shiftDiv.className = 'result-shift';
      shiftDiv.textContent = `Caesar shift: -${key}`;

      li.appendChild(top);
      li.appendChild(textDiv);
      li.appendChild(shiftDiv);

      els.resultsList.appendChild(li);
    });

    updateResultsCount(results.length, results.length);
  }

  /** Clears all rendered results and shows the empty state. */
  function renderEmptyState() {
    els.resultsList.innerHTML = '';
    els.emptyState.hidden = false;
    els.resultsCount.textContent = '';
    hideSelectedPanel();
  }

  /** Updates the "Showing X of 26 results" counter. */
  function updateResultsCount(visible, total) {
    if (total === 0) {
      els.resultsCount.textContent = '';
      return;
    }
    els.resultsCount.textContent = `Showing ${visible} of ${total} results`;
  }

  /** Filters rendered result cards by a lowercase search query. */
  function filterResults(query) {
    const cards = els.resultsList.querySelectorAll('.result-card');
    const normalized = query.trim().toLowerCase();
    let visibleCount = 0;

    cards.forEach((card) => {
      const matches = normalized === '' || card.dataset.text.includes(normalized);
      card.classList.toggle('is-hidden', !matches);
      if (matches) visibleCount += 1;
    });

    let noMatches = els.resultsList.querySelector('.no-matches');
    if (visibleCount === 0 && cards.length > 0) {
      if (!noMatches) {
        noMatches = document.createElement('li');
        noMatches.className = 'no-matches';
        noMatches.textContent = 'No results match your search.';
        els.resultsList.appendChild(noMatches);
      }
    } else if (noMatches) {
      noMatches.remove();
    }

    updateResultsCount(visibleCount, cards.length);
  }

  /** Reorders result cards in the DOM by ascending or descending key. */
  function sortResults(direction) {
    const cards = Array.from(els.resultsList.querySelectorAll('.result-card'));
    cards.sort((a, b) => {
      const aKey = Number(a.dataset.key);
      const bKey = Number(b.dataset.key);
      return direction === 'asc' ? aKey - bKey : bKey - aKey;
    });
    cards.forEach((card) => els.resultsList.appendChild(card));
  }

  /** Marks a single result card as selected, clearing any prior selection. */
  function selectResultCard(card) {
    els.resultsList.querySelectorAll('.result-card.is-selected').forEach((c) => {
      c.classList.remove('is-selected');
      c.setAttribute('aria-pressed', 'false');
      const tag = c.querySelector('.selected-tag');
      if (tag) tag.remove();
    });

    card.classList.add('is-selected');
    card.setAttribute('aria-pressed', 'true');

    const keyGroup = card.querySelector('.result-key-group');
    const tag = document.createElement('span');
    tag.className = 'selected-tag';
    tag.textContent = 'Selected Candidate';
    keyGroup.appendChild(tag);

    const key = card.dataset.key;
    const text = card.querySelector('.result-text').textContent;
    showSelectedPanel(formatKey(Number(key)), text);
  }

  /** Clears any currently selected result card. */
  function clearSelection() {
    els.resultsList.querySelectorAll('.result-card.is-selected').forEach((c) => {
      c.classList.remove('is-selected');
      c.setAttribute('aria-pressed', 'false');
      const tag = c.querySelector('.selected-tag');
      if (tag) tag.remove();
    });
    hideSelectedPanel();
  }

  function showSelectedPanel(keyLabel, text) {
    els.selectedKeyDisplay.textContent = `KEY ${keyLabel}`;
    els.selectedTextDisplay.textContent = text;
    els.selectedPanel.hidden = false;
    els.clearSelectionBtn.hidden = false;
  }

  function hideSelectedPanel() {
    els.selectedPanel.hidden = true;
    els.clearSelectionBtn.hidden = true;
  }

  /** Enables or disables the search box and sort dropdown. */
  function setToolbarEnabled(enabled) {
    els.searchInput.disabled = !enabled;
    els.sortSelect.disabled = !enabled;
    if (!enabled) {
      els.searchInput.value = '';
    }
  }

  /** Briefly flashes a copy button to show success. */
  function flashCopySuccess(button) {
    const original = button.textContent;
    button.textContent = 'Copied!';
    button.classList.add('copied');
    window.setTimeout(() => {
      button.textContent = original;
      button.classList.remove('copied');
    }, 1500);
  }

  /** Shows a small toast message (used as a fallback for clipboard errors). */
  function showToast(message) {
    els.toast.textContent = message;
    els.toast.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      els.toast.hidden = true;
    }, 2200);
  }

  /** Smoothly scrolls the results section into view. */
  function scrollToResults() {
    document.getElementById('results-section').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  return {
    els,
    formatKey,
    updateCharCounter,
    showInputError,
    setRunButtonLoading,
    setStatusLine,
    updateSummary,
    renderResults,
    renderEmptyState,
    filterResults,
    sortResults,
    selectResultCard,
    clearSelection,
    setToolbarEnabled,
    flashCopySuccess,
    showToast,
    scrollToResults,
  };
})();
