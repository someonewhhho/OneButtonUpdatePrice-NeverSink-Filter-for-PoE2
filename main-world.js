(() => {
  if (window.__fbAutoSortConfirmPatched) return;
  window.__fbAutoSortConfirmPatched = true;

  const originalConfirm = window.confirm.bind(window);
  window.confirm = function (message) {
    const bypass = document.documentElement.dataset.fbAutoSortBypass === '1';
    const text = String(message || '');
    if (bypass && text.includes('This will revert all of your current tiering changes')) {
      console.log('[FB Auto Sort] Auto-confirmed:', text);
      return true;
    }
    return originalConfirm(message);
  };
})();
