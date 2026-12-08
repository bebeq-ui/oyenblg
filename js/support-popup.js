(function() {
  var overlay = document.getElementById('lo-support-overlay');
  if (!overlay) return;

  // Pastikan hanya muncul di halaman Chapter (bukan Series)
  var isChapter = !!(
    document.getElementById('reader') ||
    document.getElementById('lo-novel-reader') ||
    document.getElementById('video-reader') ||
    document.getElementById('nextPrevJSbottom') ||
    document.querySelector('a[rel="tag"][href*="/search/label/Chapter"]')
  );
  if (!isChapter) return;

  var STORAGE_KEY = 'lo_support_popup_last';
  var COOLDOWN_MS = 6 * 60 * 60 * 1000;

  function closePopup() {
    overlay.style.display = 'none';
    overlay.classList.remove('active', 'show', 'open');
    document.body.style.overflow = '';
  }
  window.closeLoSupportPopup = closePopup;

  function openPopup() {
    try {
      var last = parseInt(localStorage.getItem(STORAGE_KEY) || '0', 10);
      if (last && (Date.now() - last) < COOLDOWN_MS) return;
      localStorage.setItem(STORAGE_KEY, String(Date.now()));
    } catch(e) {}
    overlay.style.display = 'flex';
    overlay.classList.add('active');
  }

  overlay.addEventListener('click', function(e) {
    if (e.target === overlay) {
      closePopup();
      return;
    }
    var btn = e.target.closest('button, [role="button"], .lo-support-close, [data-close-support]');
    if (btn && !btn.closest('a[href]')) {
      e.preventDefault();
      closePopup();
    }
  }, true);

  document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') closePopup();
  });

  var shown = false;
  function triggerOnce() {
    if (shown) return;
    var docH = Math.max(document.body.scrollHeight, document.documentElement.scrollHeight);
    var winH = window.innerHeight;
    var scY  = window.scrollY || window.pageYOffset;
    if (docH > winH * 1.2 && (scY + winH) >= docH * 0.55) {
      shown = true;
      openPopup();
    }
  }
  window.addEventListener('scroll', triggerOnce, { passive: true });
})();
