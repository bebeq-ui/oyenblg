(function() {
  var overlay = document.getElementById('lo-support-overlay');
  if (!overlay) return;

  var STORAGE_KEY = 'lo_support_popup_last';
  var COOLDOWN_MS = 6 * 60 * 60 * 1000; // muncul maksimal 1x per 6 jam

  function closePopup() {
    overlay.style.display = 'none';
    overlay.classList.remove('active');
    document.body.style.overflow = '';
  }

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
    if (e.target === overlay || e.target.closest('.lo-support-close, [data-close-support]')) {
      closePopup();
    }
  });
  document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape' && overlay.style.display === 'flex') closePopup();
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
