(function(){
  /* Animasi popup */
  var styleEl = document.createElement('style');
  styleEl.textContent = '@keyframes popupIn{from{opacity:0;transform:scale(0.92) translateY(10px)}to{opacity:1;transform:scale(1) translateY(0)}}';
  document.head.appendChild(styleEl);

  /* Buka popup lock login */
  window.openLockPopup = function(chapterTitle) {
    var popup = document.getElementById('lockLoginPopup');
    var titleEl = document.getElementById('lockPopupChapterTitle');
    if (!popup) return;
    if (titleEl) titleEl.textContent = chapterTitle || 'Chapter terkunci';
    popup.style.removeProperty('display');
    document.body.style.overflow = 'hidden';
  };

  /* Tutup popup lock login */
  window.closeLockPopup = function() {
    var popup = document.getElementById('lockLoginPopup');
    if (!popup) return;
    popup.style.display = 'none';
    document.body.style.overflow = '';
  };

  /* Buka popup lock subscribe */
  window.openLockSubPopup = function(chapterTitle) {
    var popup = document.getElementById('lockSubPopup');
    var titleEl = document.getElementById('lockSubPopupChapterTitle');
    if (!popup) return;
    if (titleEl) titleEl.textContent = chapterTitle || 'Chapter terkunci';
    popup.style.removeProperty('display');
    document.body.style.overflow = 'hidden';
  };

  /* Tutup popup lock subscribe */
  window.closeLockSubPopup = function() {
    var popup = document.getElementById('lockSubPopup');
    if (!popup) return;
    popup.style.display = 'none';
    document.body.style.overflow = '';
  };

  /* Tutup dengan ESC */
  document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') { closeLockPopup(); closeLockSubPopup(); }
  });

  /* Handler utama chapter terkunci */
  window.handleLockedChapter = function(href, chapterTitle, isFreeOverride, isPwOverride) {
    var isPwEvent = isPwOverride === true;
    if (!isPwEvent) {
      try {
        var allLiPw = document.querySelectorAll('li[style*="a855f7"]');
        for (var ip = 0; ip < allLiPw.length; ip++) {
          var apw = allLiPw[ip].querySelector('a[href]');
          if (apw && apw.getAttribute('href') === href) { isPwEvent = true; break; }
        }
      } catch(epw) {}
    }
    if (!isPwEvent) {
      try {
        var artPw = document.querySelector('article[data-locked="pw"][data-post-url]');
        if (artPw && artPw.getAttribute('data-post-url') === href) isPwEvent = true;
      } catch(epw2) {}
    }
    if (isPwEvent) {
      window.location.href = href;
      return;
    }

    var isLoggedIn = (typeof window.siteIsLoggedIn === 'function') ? window.siteIsLoggedIn() : false;
    if (!isLoggedIn) {
      if (typeof window.openLockPopup === 'function') window.openLockPopup(chapterTitle);
      return;
    }

    var isFreeEvent = isFreeOverride === true;
    if (!isFreeEvent) {
      try {
        var allLi = document.querySelectorAll('li[style*="22c55e"]');
        for (var i = 0; i < allLi.length; i++) {
          var a = allLi[i].querySelector('a[href]');
          if (a && a.getAttribute('href') === href) { isFreeEvent = true; break; }
        }
      } catch(e2) {}
    }
    if (!isFreeEvent) {
      try {
        var art = document.querySelector('article[data-locked="free"][data-post-url]');
        if (art && art.getAttribute('data-post-url') === href) isFreeEvent = true;
      } catch(e3) {}
    }

    if (isFreeEvent) {
      window.location.href = href;
      return;
    }

    if (typeof window.siteWaitSubscribed === 'function') {
      window.siteWaitSubscribed(function(isSubscribed) {
        if (!isSubscribed) {
          window.openLockSubPopup(chapterTitle);
        } else {
          window.location.href = href;
        }
      }, 5000);
    } else {
      var isSubscribed = (typeof window.siteIsSubscribed === 'function') ? window.siteIsSubscribed() : false;
      if (!isSubscribed) {
        window.openLockSubPopup(chapterTitle);
      } else {
        window.location.href = href;
      }
    }
  };

  /* Intercept klik chapter Lock di daftar chapter */
  document.addEventListener('click', function(e) {
    var link = e.target.closest('a.eph-num');
    if (!link) return;
    var li = link.closest('li');
    if (!li) return;

    var isLocked = false;
    var isFreeChapter = false;
    var liStyle = li.getAttribute('style') || '';
    if (liStyle.indexOf('22c55e') !== -1) { isLocked = true; isFreeChapter = true; }
    if (!isLocked && liStyle.indexOf('eab308') !== -1) isLocked = true;
    if (!isLocked) {
      var chSpan = li.querySelector('.chapternum');
      if (chSpan && (chSpan.getAttribute('style') || '').indexOf('ca8a04') !== -1) isLocked = true;
    }
    if (!isLocked) return;

    e.preventDefault();
    e.stopPropagation();

    var chSpan2 = li.querySelector('.chapternum');
    var titleText = chSpan2 ? chSpan2.textContent.trim() : 'Chapter terkunci';
    if (typeof window.handleLockedChapter === 'function') {
      window.handleLockedChapter(link.href, titleText, isFreeChapter);
    } else {
      var isLoggedIn = (typeof window.siteIsLoggedIn === 'function') ? window.siteIsLoggedIn() : false;
      if (isLoggedIn) { window.location.href = link.href; } else { openLockPopup(titleText); }
    }
  }, true);

  /* Override siteOpenModal agar cek login & subscribe */
  var _origSiteOpenModal = window.siteOpenModal;
  window.siteOpenModal = function(url, title) {
    if (typeof window.handleLockedChapter === 'function') {
      window.handleLockedChapter(url, title || 'Chapter terkunci');
      return;
    }
    var isLoggedIn = (typeof window.siteIsLoggedIn === 'function') ? window.siteIsLoggedIn() : false;
    if (!isLoggedIn) {
      openLockPopup(title || 'Chapter terkunci');
      return;
    }
    if (typeof _origSiteOpenModal === 'function') {
      _origSiteOpenModal(url, title);
    } else {
      window.location.href = url;
    }
  };

  /* Intercept klik chapter locked di halaman Label Search */
  document.addEventListener('click', function (e) {
    var article = e.target.closest('article[data-locked="true"]');
    if (!article) return;
    var link = e.target.closest('a');
    if (!link) return;
    var href = link.getAttribute('href') || article.getAttribute('data-post-url');
    if (!href) return;

    e.preventDefault();
    e.stopImmediatePropagation();

    var title = article.getAttribute('data-post-title') || 'Chapter terkunci';
    if (typeof window.handleLockedChapter === 'function') {
      window.handleLockedChapter(href, title);
    } else {
      var isLoggedIn = (typeof window.siteIsLoggedIn === 'function') ? window.siteIsLoggedIn() : false;
      if (isLoggedIn) { window.location.href = href; }
      else if (typeof window.openLockPopup === 'function') { window.openLockPopup(title); }
    }
  }, true);

  /* Intercept Next/Prev button -> Locked Chapter */
  function patchNextPrev() {
    var navEl = document.getElementById('nextPrevJSbottom');
    if (!navEl) return;

    navEl.addEventListener('click', function (e) {
      var link = e.target.closest('a[rel="next"], a[rel="prev"]');
      if (!link) return;
      var href = link.getAttribute('href');
      if (!href) return;
      if (typeof npXbottom === 'undefined' || !npXbottom.arr || !npXbottom.arr.length) return;

      var chData = null;
      try {
        var hrefPath = new URL(href, window.location.origin).pathname;
        chData = npXbottom.arr.find(function (c) {
          try { return new URL(c.url, window.location.origin).pathname === hrefPath; }
          catch(ex) { return c.url === href; }
        });
      } catch(ex2) {
        chData = npXbottom.arr.find(function (c) { return c.url === href; });
      }

      if (!chData) return;
      var isLocked = chData.cat && chData.cat.includes('Lock');
      if (!isLocked) return;

      var isFreeNext = chData.cat && chData.cat.includes('Free');
      var isPwNext   = chData.cat && chData.cat.includes('pw');

      e.preventDefault();
      e.stopImmediatePropagation();

      if (isPwNext) {
        window.location.href = href;
      } else if (typeof window.handleLockedChapter === 'function') {
        window.handleLockedChapter(href, chData.title || 'Chapter terkunci', isFreeNext, false);
      } else {
        var isLoggedIn = (typeof window.siteIsLoggedIn === 'function') ? window.siteIsLoggedIn() : false;
        if (isLoggedIn) { window.location.href = href; }
        else if (typeof window.openLockPopup === 'function') { window.openLockPopup(chData.title || 'Chapter terkunci'); }
      }
    }, true);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { setTimeout(patchNextPrev, 900); });
  } else {
    setTimeout(patchNextPrev, 900);
  }
})();
