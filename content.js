(() => {
  const BAR_ID = 'fb-auto-sort-bar';
  const BTN_ID = 'fb-auto-sort-btn';
  const STATUS_ID = 'fb-auto-sort-status';

  const DELAYS = {
    afterExpand: 250,
    afterWrench: 200,
    afterSort: 250,
    afterCollapse: 150,
  };

  let isRunning = false;
  let stopRequested = false;

  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  const getIdNum = (header) => {
    const m = header.id && header.id.match(/^AccordionButton(\d+)$/);
    return m ? m[1] : null;
  };

  const getTitle = (header) =>
    header.querySelector('.AccordionLabel')?.textContent?.trim() || header.id || 'Unknown';

  const getBody = (n) => (n ? document.getElementById(`AccordionBodyContent${n}`) : null);

  const getWrenchBtn = (n) => {
    const container = n ? document.getElementById(`accordionBonusContainerToolBar${n}`) : null;
    if (!container) return null;
    const svg = container.querySelector('svg.icon-tabler-tool');
    return svg ? svg.closest('button') : null;
  };

  const getSortBtn = (body) => {
    if (!body) return null;
    let btn = body.querySelector('button[id^="tierListToolBar_eco_sort"]');
    if (btn) return btn;
    const tb = body.querySelector('.TierListToolbarContainer');
    if (tb) {
      btn = [...tb.querySelectorAll('button')].find((b) =>
        b.textContent.includes('Naive Price Sort')
      );
    }
    return btn || null;
  };

  const getCurrencySection = () => {
    const root = document.getElementById('visual') || document;
    const broadTitles = [...root.querySelectorAll('.BroadTitle')];
    const startIdx = broadTitles.findIndex(
      (el) => el.textContent.trim().toLowerCase() === 'currency & rewards'
    );
    if (startIdx === -1) return null;

    const currencyTitle = broadTitles[startIdx];
    const nextTitle = broadTitles[startIdx + 1] || null;

    const topHeaders = [...root.querySelectorAll('div.accordion.AccordionBtnStep1')].filter(
      (h) => {
        const afterStart =
          currencyTitle.compareDocumentPosition(h) & Node.DOCUMENT_POSITION_FOLLOWING;
        const beforeEnd =
          !nextTitle || h.compareDocumentPosition(nextTitle) & Node.DOCUMENT_POSITION_FOLLOWING;
        return Boolean(afterStart && beforeEnd);
      }
    );

    return { currencyTitle, topHeaders };
  };

  const expandIfCollapsed = async (header) => {
    // In FilterBlade, the AccordionOpen class is present when the section is COLLAPSED
    if (header.classList.contains('AccordionOpen')) {
      const label =
        header.querySelector('.AccordionLabel') || header.querySelector('.AccordionIcon');
      if (!label) return false;
      label.click();
      await sleep(DELAYS.afterExpand);
    }
    return true;
  };

  const collapseIfExpanded = async (header) => {
    if (!header.classList.contains('AccordionOpen')) {
      const label =
        header.querySelector('.AccordionLabel') || header.querySelector('.AccordionIcon');
      if (!label) return;
      label.click();
      await sleep(DELAYS.afterCollapse);
    }
  };

  const setStatus = (text, state = '') => {
    const statusEl = document.getElementById(STATUS_ID);
    if (!statusEl) return;
    statusEl.textContent = text;
    statusEl.className = state ? `fb-auto-sort-status ${state}` : 'fb-auto-sort-status';
  };

  const setButtonRunning = (running) => {
    const btn = document.getElementById(BTN_ID);
    if (!btn) return;
    btn.classList.toggle('is-running', running);
    btn.textContent = running ? 'Stop' : 'Update Prices';
  };

  async function runSortAll() {
    if (isRunning) {
      stopRequested = true;
      setStatus('Stopping...', 'is-working');
      return;
    }

    const section = getCurrencySection();
    if (!section || section.topHeaders.length === 0) {
      setStatus('Sections not found', 'is-error');
      return;
    }

    isRunning = true;
    stopRequested = false;
    setButtonRunning(true);
    setStatus('Starting...', 'is-working');

    const updated = [];
    const skipped = [];
    let lastTopHeader = null;

    async function processAccordion(header, path = []) {
      if (stopRequested) return;

      const n = getIdNum(header);
      const title = getTitle(header);
      const fullPath = [...path, title];
      const pathStr = fullPath.join(' → ');
      if (!n) return;

      await expandIfCollapsed(header);
      const body = getBody(n);
      if (!body) return;

      let sortBtn = getSortBtn(body);
      if (!sortBtn) {
        const wrenchBtn = getWrenchBtn(n);
        if (wrenchBtn) {
          wrenchBtn.click();
          await sleep(DELAYS.afterWrench);
          sortBtn = getSortBtn(body);
        }
      }

      if (sortBtn) {
        document.documentElement.dataset.fbAutoSortBypass = '1';
        try {
          sortBtn.click();
        } finally {
          delete document.documentElement.dataset.fbAutoSortBypass;
        }
        updated.push(pathStr);
        setStatus(`Updated ${updated.length}: ${title}`, 'is-working');
        console.log(`[FB Auto Sort] UPDATED: ${pathStr}`);
        await sleep(DELAYS.afterSort);
      } else {
        skipped.push(pathStr);
      }

      const directChildren = [...body.querySelectorAll('div.accordion[id^="AccordionButton"]')].filter(
        (child) => child.parentElement?.closest('.AccordionContent') === body
      );

      for (const child of directChildren) {
        if (stopRequested) return;
        await processAccordion(child, fullPath);
      }
    }

    try {
      for (const header of section.topHeaders) {
        if (stopRequested) break;
        lastTopHeader = header;
        await processAccordion(header, []);
      }

      // Collapse the last expanded section neatly
      if (lastTopHeader && !stopRequested) {
        await collapseIfExpanded(lastTopHeader);
      }

      if (stopRequested) {
        setStatus(`Stopped (updated: ${updated.length})`, 'is-warn');
      } else {
        setStatus(`Done! Updated: ${updated.length}`, 'is-done');
        console.log(
          `[FB Auto Sort] Done! Updated: ${updated.length}, skipped: ${skipped.length}`,
          updated
        );
      }
    } catch (err) {
      console.error('[FB Auto Sort] Error:', err);
      setStatus('Error (check console)', 'is-error');
    } finally {
      isRunning = false;
      stopRequested = false;
      setButtonRunning(false);
    }
  }

  function injectBar() {
    if (document.getElementById(BAR_ID)) return;
    const section = getCurrencySection();
    if (!section) return;

    const { currencyTitle } = section;
    const bar = document.createElement('div');
    bar.id = BAR_ID;
    bar.className = 'fb-auto-sort-bar';

    const btn = document.createElement('button');
    btn.id = BTN_ID;
    btn.type = 'button';
    btn.className = 'fb-auto-sort-btn';
    btn.textContent = 'Update Prices';
    btn.title = 'Run Naive Price Sort for all sections inside Currency & Rewards';
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      runSortAll();
    });

    const status = document.createElement('span');
    status.id = STATUS_ID;
    status.className = 'fb-auto-sort-status';

    bar.appendChild(btn);
    bar.appendChild(status);

    currencyTitle.insertAdjacentElement('afterend', bar);
  }

  let debounceTimer = null;
  const observer = new MutationObserver(() => {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(injectBar, 250);
  });

  observer.observe(document.body, { childList: true, subtree: true });
  injectBar();
})();
