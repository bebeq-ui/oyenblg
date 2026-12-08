(function() {
  var overlay = document.getElementById('lo-support-overlay');
  if (!overlay) return;

  // 1. Wajib berhenti jika ini halaman Series
  var ctxLabels = (window.LO_PAGE_CTX && Array.isArray(window.LO_PAGE_CTX.labels))
    ? window.LO_PAGE_CTX.labels
    : [];
  var isSeries = !!(
    document.getElementById('clwd') ||
    document.getElementById('extra-info') ||
    document.getElementById('synopsis') ||
    ctxLabels.indexOf('Series') !== -1
  );
  if (isSeries) return;

  // 2. Pastikan benar-benar halaman Chapter
  var postContainer = document.querySelector('.post, article, main');
  var hasChapterTag = ctxLabels.indexOf('Chapter') !== -1 || !!(
    postContainer && postContainer.querySelector('a[rel="tag"][href*="/search/label/Chapter"]')
  );
  var hasReaderEl = !!(
    document.getElementById('reader') ||
    document.getElementById('lo-novel-reader') ||
    document.getElementById('video-reader')
  );
  if (!hasChapterTag && !hasReaderEl) return;

  var STORAGE_KEY = 'lo_support_popup_last';
  var COOLDOWN_MS = 20 * 60 * 1000; // 20 menit (ubah jadi 20 * 1000 jika ingin 20 detik)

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

  // Tutup saat klik latar gelap atau tombol "Nanti Saja" / tutup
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
