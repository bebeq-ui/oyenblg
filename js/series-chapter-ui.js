/* ==========================================================================
   series-chapter-ui.js
   Logika UI khusus halaman Series & Chapter:
   - initSeriesAsideInfo (views, tombol Read Now/Lanjutkan, toggle sinopsis)
   - initSeriesFormatTabs (tab Comic <-> Novel)
   - cbxReportErrBtn (lapor error chapter ke chatbox)
   - Observer status ikon chapter terkunci (#clwd)
   - searchList() (pencarian & urutkan daftar chapter)
   - moveExtraAndSynopsis() & initHeaderBgGlow()
   - Sinkronisasi total_series_like di halaman chapter
   ========================================================================== */
(function () {
  'use strict';

  var API_BASE = 'https://api.langitoren.my.id';
  var ctx = window.LO_PAGE_CTX || {};

  function normSlug(str) {
    return String(str || '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }

  /* 1. Header Background Glow (Efek Blur Cover saat #bg-series Kosong) */
  function initHeaderBgGlow() {
    var headerBg = document.getElementById('series-header-bg') || document.querySelector('.series-bg-blur');
    if (!headerBg) return;
    if (headerBg.style.backgroundImage && headerBg.style.backgroundImage !== 'none') return;

    var explicitBg = document.querySelector('#bg-series img, [data-series-bg]');
    var coverImg = document.querySelector('#series-cover img, .series-cover img, .post-body .separator img');
    var src = explicitBg
      ? (explicitBg.getAttribute('data-series-bg') || explicitBg.src)
      : (coverImg ? coverImg.src : '');

    if (src) {
      headerBg.style.backgroundImage = 'url("' + src.replace(/"/g, '%22') + '")';
    }
  }

  /* 2. Pindahkan #extra-info & #synopsis ke Slot Layout Series */
  function moveExtraAndSynopsis() {
    var extraSrc = document.getElementById('extra-info');
    var extraDst = document.getElementById('series-extra-slot') || document.getElementById('aside-extra-info');
    if (extraSrc && extraDst && !extraDst.contains(extraSrc)) {
      extraDst.innerHTML = '';
      extraDst.appendChild(extraSrc);
    }

    var synSrc = document.getElementById('synopsis');
    var synDst = document.getElementById('series-synopsis-slot');
    if (synSrc && synDst && !synDst.contains(synSrc)) {
      synDst.innerHTML = '';
      synDst.appendChild(synSrc);
    }
  }

  /* 3. Series Aside Info (View Counter, Tombol Baca Pertama/Lanjutkan, Sinopsis) */
  function initSeriesAsideInfo() {
    var postId = ctx.postId || (document.body.dataset ? document.body.dataset.postId : '');
    var labels = Array.isArray(ctx.labels) ? ctx.labels : [];

    var viewEl = document.getElementById('series-view-count') || document.querySelector('[data-series-views]');
    if (viewEl && postId) {
      fetch(API_BASE + '/views?id=' + encodeURIComponent(postId))
        .then(function (r) { return r.json(); })
        .then(function (d) {
          if (d && typeof d.views !== 'undefined') {
            viewEl.textContent = Number(d.views).toLocaleString('id-ID');
          }
        })
        .catch(function () {});
    }

    var synBox = document.getElementById('synopsis');
    var synToggle = document.getElementById('synopsis-toggle-btn');
    if (synBox && synToggle) {
      synToggle.addEventListener('click', function () {
        var expanded = synBox.classList.toggle('expanded');
        synBox.classList.toggle('line-clamp-4', !expanded);
        synToggle.textContent = expanded ? 'Sembunyikan' : 'Baca Selengkapnya';
      });
    }

    var readBtn = document.getElementById('series-read-btn');
    if (!readBtn) return;

    function updateReadButton() {
      var clwdBox = document.getElementById('clwd');
      if (!clwdBox) return;
      var links = Array.prototype.slice.call(clwdBox.querySelectorAll('a[href]'));
      if (!links.length) return;

      var firstLink = links[links.length - 1];
      var targetHref = firstLink.getAttribute('href');
      var targetLabel = 'Baca Chapter 1';

      try {
        var rawHist = localStorage.getItem('lo_reading_history') || localStorage.getItem('ignielHistory');
        if (rawHist) {
          var hist = JSON.parse(rawHist);
          var list = Array.isArray(hist) ? hist : Object.values(hist || {});
          var match = list.find(function (item) {
            if (!item || !item.url) return false;
            return links.some(function (a) { return a.getAttribute('href') === item.url; })
              || (labels.length && item.series && labels.indexOf(item.series) !== -1);
          });
          if (match && match.url) {
            targetHref = match.url;
            targetLabel = 'Lanjutkan' + (match.chapter ? ' (' + match.chapter + ')' : '');
          }
        }
      } catch (_) {}

      readBtn.setAttribute('href', targetHref);
      var txtNode = readBtn.querySelector('.read-btn-text') || readBtn;
      txtNode.textContent = targetLabel;
      readBtn.classList.remove('opacity-50', 'pointer-events-none');
    }

    updateReadButton();
    var clwdTarget = document.getElementById('clwd');
    if (clwdTarget) {
      var obs = new MutationObserver(updateReadButton);
      obs.observe(clwdTarget, { childList: true, subtree: true });
    }
  }

  /* 4. Tab Format Series (Comic <-> Novel) */
  function initSeriesFormatTabs() {
    var tabBtns = document.querySelectorAll('[data-format-tab]');
    if (!tabBtns.length) return;

    tabBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var target = btn.getAttribute('data-format-tab');
        tabBtns.forEach(function (b) {
          var isAct = b === btn;
          b.classList.toggle('active', isAct);
          b.setAttribute('aria-selected', isAct ? 'true' : 'false');
        });
        document.querySelectorAll('[data-format-panel]').forEach(function (panel) {
          panel.style.display = panel.getAttribute('data-format-panel') === target ? '' : 'none';
        });
      });
    });
  }

  /* 5. Pencarian & Urutkan Daftar Chapter (#scInput & #clwd) */
  window.searchList = function () {
    var input = document.getElementById('scInput');
    var clwd = document.getElementById('clwd');
    if (!input || !clwd) return;

    var filter = input.value.toLowerCase().trim();
    var items = clwd.querySelectorAll('li, .ch-item, [data-ch-item]');
    items.forEach(function (item) {
      var text = (item.textContent || '').toLowerCase();
      item.style.display = !filter || text.indexOf(filter) !== -1 ? '' : 'none';
    });
  };

  function initChapterSortButton() {
    var sortBtn = document.getElementById('chSortBtn') || document.querySelector('[data-ch-sort]');
    var clwd = document.getElementById('clwd');
    if (!sortBtn || !clwd) return;

    sortBtn.addEventListener('click', function () {
      var listParent = clwd.querySelector('ul') || clwd;
      var items = Array.prototype.slice.call(listParent.children).filter(function (el) {
        return el.tagName === 'LI' || el.classList.contains('ch-item') || el.hasAttribute('data-ch-item');
      });
      if (items.length < 2) return;
      items.reverse().forEach(function (el) {
        listParent.appendChild(el);
      });
      sortBtn.classList.toggle('is-asc');
    });
  }

  /* 6. Observer Ikon Status Chapter Terkunci di #clwd */
  function initLockedChapterObserver() {
    var clwd = document.getElementById('clwd');
    if (!clwd) return;

    function decorateLockItems() {
      clwd.querySelectorAll('[data-lock-type]:not([data-lock-decorated]), .ch-locked:not([data-lock-decorated])').forEach(function (el) {
        el.setAttribute('data-lock-decorated', '1');
        var type = (el.getAttribute('data-lock-type') || '').toLowerCase();
        if (type === 'free') {
          el.classList.add('border-emerald-500/40');
        } else if (type === 'pw') {
          el.classList.add('border-purple-500/40');
        } else {
          el.classList.add('border-amber-500/40');
        }
      });
    }

    decorateLockItems();
    var obs = new MutationObserver(decorateLockItems);
    obs.observe(clwd, { childList: true, subtree: true });
  }

  /* 7. Tombol Lapor Error Chapter ke Chatbox (#cbxReportErrBtn) */
  function initReportErrorButton() {
    var btn = document.getElementById('cbxReportErrBtn');
    if (!btn) return;

    btn.addEventListener('click', function () {
      var title = ctx.postTitle || document.title || 'Chapter';
      var url = window.location.href;
      var msg = '[LAPOR ERROR] ' + title + ' (' + url + ') - ';

      var cbxToggle = document.getElementById('cbxToggleBtn') || document.querySelector('[data-cbx-open]');
      if (cbxToggle) cbxToggle.click();

      setTimeout(function () {
        var cbxInput = document.getElementById('cbxInput') || document.querySelector('#cbxWrap textarea, #cbxWrap input[type="text"]');
        if (cbxInput) {
          cbxInput.value = msg;
          cbxInput.focus();
          cbxInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }, 200);
    });
  }

  /* 8. Listener Total Series Like di Halaman Chapter */
  function initChapterSeriesLikeSync() {
    var targetEl = document.getElementById('total_series_like');
    if (!targetEl) return;

    var seriesLabel = targetEl.getAttribute('data-series-label') || ctx.seriesLabel || '';
    if (!seriesLabel) return;

    var slug = normSlug(seriesLabel);
    if (!slug) return;

    function refreshSeriesLikeCount() {
      fetch(API_BASE + '/likes?series=' + encodeURIComponent(slug))
        .then(function (r) { return r.json(); })
        .then(function (d) {
          if (d && typeof d.total !== 'undefined') {
            targetEl.textContent = Number(d.total).toLocaleString('id-ID');
          } else if (d && typeof d.likes !== 'undefined') {
            targetEl.textContent = Number(d.likes).toLocaleString('id-ID');
          }
        })
        .catch(function () {});
    }

    refreshSeriesLikeCount();
    window.addEventListener('lo:like-updated', refreshSeriesLikeCount);
  }

  function boot() {
    initHeaderBgGlow();
    moveExtraAndSynopsis();
    initSeriesAsideInfo();
    initSeriesFormatTabs();
    initChapterSortButton();
    initLockedChapterObserver();
    initReportErrorButton();
    initChapterSeriesLikeSync();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
