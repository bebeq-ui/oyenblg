/* ==========================================================================
   global-widgets.js
   Widget global & homepage:
   - initCollapsibleWidgets()
   - Widget Lanjutkan Melihat (#ctWrap) & Komentar Terbaru (#lcWrap)
   - Widget Popular Posts (#HTML100 - tab Views & Likes)
   - _multiTab (#mTP_Slider) & .carousel__wrapper
   - RandomPost()
   - Theme Toggle (#theme-toggle) & Scroll To Top (#scrollTopBtn)
   - Lazy-load & proteksi drag gambar #reader img
   ========================================================================== */
(function () {
  'use strict';

  var ctx = window.LO_PAGE_CTX || {};
  var BLOG_ID = ctx.blogId || '7136353989302788145';
  var API_KEY = ctx.apiKey || 'AIzaSyC7KzzyDxOWAgulH1nSB5jbeukfPsP4Exk';
  var API_BASE = 'https://api.langitoren.my.id';

  function esc(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /* 1. Collapsible Widgets (Sidebar & Pembaruan Terakhir) */
  window.initCollapsibleWidgets = function () {
    document.querySelectorAll('.widget-collapsible-title').forEach(function (titleEl) {
      if (titleEl.dataset.collapseBound === '1') return;
      titleEl.dataset.collapseBound = '1';

      var bodyEl = titleEl.nextElementSibling;
      if (!bodyEl || !bodyEl.classList.contains('widget-collapse-body')) return;

      var key = 'lo_wcollapse_' + (titleEl.id || titleEl.textContent.trim().slice(0, 24));
      if (localStorage.getItem(key) === '1') {
        titleEl.classList.add('is-collapsed');
        bodyEl.classList.add('is-collapsed');
      }

      titleEl.addEventListener('click', function (e) {
        if (e.target.closest('a, button, input, select')) return;
        var collapsed = titleEl.classList.toggle('is-collapsed');
        bodyEl.classList.toggle('is-collapsed', collapsed);
        try { localStorage.setItem(key, collapsed ? '1' : '0'); } catch (_) {}
      });
    });
  };

  /* 2. Widget Lanjutkan Melihat / Membaca (#ctWrap) */
  function initContinueWatchingWidget() {
    var wrap = document.getElementById('ctWrap');
    if (!wrap) return;

    var items = [];
    try {
      var raw = localStorage.getItem('lo_reading_history') || localStorage.getItem('ignielHistory');
      if (raw) {
        var parsed = JSON.parse(raw);
        items = Array.isArray(parsed) ? parsed : Object.values(parsed || {});
      }
    } catch (_) {}

    items = items.filter(function (x) { return x && x.url && x.title; }).slice(0, 6);
    if (!items.length) {
      wrap.innerHTML = '<p class="text-xs text-gray-400 dark:text-gray-500">Belum ada riwayat baca.</p>';
      return;
    }

    wrap.innerHTML = items.map(function (it) {
      var thumb = it.thumb || it.image || 'https://placehold.co/88x116/1e293b/94a3b8?text=LO';
      var sub = it.chapter || it.time || '';
      return '<a href="' + esc(it.url) + '" class="ct-item group">'
        + '<img src="' + esc(thumb) + '" alt="' + esc(it.title) + '" class="ct-thumb" loading="lazy"/>'
        + '<div class="min-w-0 flex-1">'
        + '<div class="text-xs font-semibold text-gray-800 dark:text-gray-200 group-hover:text-accent truncate">' + esc(it.title) + '</div>'
        + (sub ? '<div class="text-[11px] text-gray-500 dark:text-gray-400 truncate mt-0.5">' + esc(sub) + '</div>' : '')
        + '</div>'
        + '</a>';
    }).join('');
  }

  /* 3. Widget Komentar Terbaru (#lcWrap) */
  function initRecentCommentsWidget() {
    var wrap = document.getElementById('lcWrap');
    if (!wrap) return;

    var max = parseInt(wrap.getAttribute('data-max') || '5', 10);
    fetch('/feeds/comments/default?alt=json&max-results=' + max)
      .then(function (r) { return r.json(); })
      .then(function (data) {
        var entries = (data.feed && data.feed.entry) || [];
        if (!entries.length) {
          wrap.innerHTML = '<p class="text-xs text-gray-400">Belum ada komentar.</p>';
          return;
        }
        wrap.innerHTML = entries.map(function (e) {
          var author = (e.author && e.author[0] && e.author[0].name && e.author[0].name.$t) || 'Anonim';
          var avatar = (e.author && e.author[0] && e.author[0].gd$image && e.author[0].gd$image.src) || '';
          if (avatar.indexOf('blank.gif') !== -1 || avatar.indexOf('b16-rounded') !== -1) avatar = '';
          var rawText = (e.summary && e.summary.$t) || (e.content && e.content.$t) || '';
          var cleanText = rawText.replace(/<[^>]+>/g, '').trim().slice(0, 90);
          var linkObj = (e.link || []).find(function (l) { return l.rel === 'alternate'; });
          var href = linkObj ? linkObj.href : '#';

          return '<a href="' + esc(href) + '" class="flex items-start gap-2.5 py-2 border-b border-gray-200/60 dark:border-gray-700/60 last:border-none group">'
            + '<span class="w-7 h-7 rounded-full bg-accent/20 text-accent font-bold text-xs flex items-center justify-center overflow-hidden shrink-0">'
            + (avatar ? '<img src="' + esc(avatar) + '" alt="" class="w-full h-full object-cover" loading="lazy"/>' : esc(author.charAt(0).toUpperCase()))
            + '</span>'
            + '<div class="min-w-0 flex-1">'
            + '<div class="text-xs font-semibold text-gray-800 dark:text-gray-200 group-hover:text-accent truncate">' + esc(author) + '</div>'
            + '<p class="text-[11px] text-gray-500 dark:text-gray-400 line-clamp-2 mt-0.5">' + esc(cleanText) + '</p>'
            + '</div>'
            + '</a>';
        }).join('');
      })
      .catch(function () {});
  }

  /* 4. Widget Popular Posts (#HTML100 - Tab Views & Likes) */
  function initPopularPostsTabs() {
    var box = document.getElementById('HTML100');
    if (!box) return;

    var btns = box.querySelectorAll('.pop-tab-btn');
    var panels = box.querySelectorAll('[data-pop-panel]');
    if (!btns.length || !panels.length) return;

    btns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var target = btn.getAttribute('data-pop-tab');
        btns.forEach(function (b) {
          var active = b === btn;
          b.classList.toggle('active', active);
          b.setAttribute('aria-selected', active ? 'true' : 'false');
        });
        panels.forEach(function (p) {
          p.style.display = p.getAttribute('data-pop-panel') === target ? '' : 'none';
        });
      });
    });

    var likesPanel = box.querySelector('[data-pop-panel="likes"]');
    if (likesPanel && likesPanel.getAttribute('data-loaded') !== '1') {
      fetch(API_BASE + '/likes/top?limit=10')
        .then(function (r) { return r.json(); })
        .then(function (d) {
          var list = (d && (d.items || d.top)) || [];
          if (!list.length) return;
          likesPanel.setAttribute('data-loaded', '1');
          likesPanel.innerHTML = list.map(function (it, idx) {
            return '<a href="' + esc(it.url || '#') + '" class="pop-item group">'
              + '<span class="w-5 h-5 rounded-full bg-accent/15 text-accent text-[11px] font-bold flex items-center justify-center shrink-0">' + (idx + 1) + '</span>'
              + '<div class="min-w-0 flex-1">'
              + '<div class="text-xs font-semibold text-gray-800 dark:text-gray-200 group-hover:text-accent truncate">' + esc(it.title || it.series || 'Series') + '</div>'
              + '<div class="text-[11px] text-rose-500 font-medium">♥ ' + Number(it.total || it.likes || 0).toLocaleString('id-ID') + '</div>'
              + '</div>'
              + '</a>';
          }).join('');
        })
        .catch(function () {});
    }
  }

  /* 5. Multi-Tab Slider (#mTP_Slider) & Carousel (.carousel__wrapper) */
  function initMultiTabAndCarousel() {
    var slider = document.getElementById('mTP_Slider');
    if (slider) {
      var tabs = slider.querySelectorAll('[data-mtp-tab]');
      var panes = slider.querySelectorAll('[data-mtp-pane]');
      tabs.forEach(function (t) {
        t.addEventListener('click', function () {
          var key = t.getAttribute('data-mtp-tab');
          tabs.forEach(function (x) { x.classList.toggle('active', x === t); });
          panes.forEach(function (p) {
            p.style.display = p.getAttribute('data-mtp-pane') === key ? '' : 'none';
          });
        });
      });
    }

    document.querySelectorAll('.carousel__wrapper').forEach(function (wrap) {
      var track = wrap.querySelector('.carousel__track, .carousel__list') || wrap.firstElementChild;
      var prev = wrap.querySelector('.carousel__prev, [data-carousel-prev]');
      var next = wrap.querySelector('.carousel__next, [data-carousel-next]');
      if (!track) return;

      var step = function () { return Math.max(220, Math.floor(track.clientWidth * 0.75)); };
      if (prev) prev.addEventListener('click', function () { track.scrollBy({ left: -step(), behavior: 'smooth' }); });
      if (next) next.addEventListener('click', function () { track.scrollBy({ left: step(), behavior: 'smooth' }); });
    });
  }

  /* 6. Random Post / Series (RandomPost) */
  window.RandomPost = function () {
    var url = 'https://www.googleapis.com/blogger/v3/blogs/' + BLOG_ID
      + '/posts?labels=Series&maxResults=50&fields=items(url)&key=' + API_KEY;

    fetch(url)
      .then(function (r) { return r.json(); })
      .then(function (data) {
        var items = data.items || [];
        if (!items.length) return;
        var pick = items[Math.floor(Math.random() * items.length)];
        if (pick && pick.url) window.location.href = pick.url;
      })
      .catch(function () {});
  };

  /* 7. Theme Toggle (Dark/Light) & Scroll To Top (#scrollTopBtn) */
  function initThemeAndScrollTop() {
    var toggleBtn = document.getElementById('theme-toggle');
    if (toggleBtn) {
      toggleBtn.addEventListener('click', function () {
        var html = document.documentElement;
        var isDark = html.classList.toggle('dark');
        try { localStorage.setItem('theme', isDark ? 'dark' : 'light'); } catch (_) {}
      });
    }

    var topBtn = document.getElementById('scrollTopBtn');
    if (topBtn) {
      window.addEventListener('scroll', function () {
        topBtn.classList.toggle('show', window.scrollY > 300);
      }, { passive: true });

      topBtn.addEventListener('click', function () {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }
  }

  /* 8. Lazy-Load & Proteksi Drag Gambar Reader (#reader img) */
  function initReaderImageProtection() {
    var reader = document.getElementById('reader');
    if (!reader) return;

    function enhanceImages(root) {
      (root || reader).querySelectorAll('img').forEach(function (img) {
        if (!img.getAttribute('loading')) img.setAttribute('loading', 'lazy');
        var dataSrc = img.getAttribute('data-src');
        if (dataSrc && !img.getAttribute('src')) {
          img.setAttribute('src', dataSrc);
        }
        img.setAttribute('draggable', 'false');
      });
    }

    enhanceImages(reader);
    reader.addEventListener('dragstart', function (e) {
      if (e.target && e.target.tagName === 'IMG') e.preventDefault();
    });
    reader.addEventListener('contextmenu', function (e) {
      if (e.target && e.target.tagName === 'IMG') e.preventDefault();
    });

    var obs = new MutationObserver(function (muts) {
      muts.forEach(function (m) {
        if (m.addedNodes && m.addedNodes.length) enhanceImages(reader);
      });
    });
    obs.observe(reader, { childList: true, subtree: true });
  }

  function boot() {
    window.initCollapsibleWidgets();
    initContinueWatchingWidget();
    initRecentCommentsWidget();
    initPopularPostsTabs();
    initMultiTabAndCarousel();
    initThemeAndScrollTop();
    initReaderImageProtection();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
