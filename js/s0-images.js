/* Ubah semua URL gambar Blogger di #reader menjadi s0 (ukuran asli, anti pecah untuk manhwa panjang) */
(function () {
  var HOST  = /(?:^|\.)(?:googleusercontent\.com|bp\.blogspot\.com|ggpht\.com)$/i;
  var PATH  = /\/((?:s|w|h)\d+(?:-[a-z0-9]+)*)\/([^\/]+)$/i;
  var PARAM = /=((?:s|w|h)\d+(?:-[a-z0-9]+)*)$/i;
  var IMG_A = /\/img\/a\/[^\/=]+$/i;

  function upgradeBloggerUrl(u) {
    if (!u || typeof u !== 'string') return u;
    var parsed;
    try { parsed = new URL(u, location.href); } catch (e) { return u; }
    if (!HOST.test(parsed.hostname)) return u;

    var qIdx = u.search(/[?#]/);
    var base = qIdx === -1 ? u : u.slice(0, qIdx);
    var tail = qIdx === -1 ? '' : u.slice(qIdx);

    if (PATH.test(base))  return base.replace(PATH, '/s0/$2') + tail;
    if (PARAM.test(base)) return base.replace(PARAM, '=s0') + tail;
    if (IMG_A.test(base)) return base + '=s0' + tail;
    return u;
  }

  function toS0(u) {
    if (!u || typeof u !== 'string') return u;

    // 1. Jika URL dibungkus proxy CMS (/cdn/<base64>)
    try {
      var parsed = new URL(u, location.href);
      var m = parsed.pathname.match(/^\/cdn\/([A-Za-z0-9\-_+=]+)$/);
      if (m) {
        var raw = m[1];
        var isUrlSafe = /[-_]/.test(raw) || raw.indexOf('=') === -1;
        var std = raw.replace(/-/g, '+').replace(/_/g, '/');
        while (std.length % 4) std += '=';
        var decoded = atob(std);
        var upgraded = upgradeBloggerUrl(decoded);
        if (upgraded !== decoded) {
          var enc = btoa(upgraded);
          if (isUrlSafe) enc = enc.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
          parsed.pathname = '/cdn/' + enc;
          return parsed.toString();
        }
        return u;
      }
    } catch (e) {}

    // 2. URL Blogger langsung
    return upgradeBloggerUrl(u);
  }

  function fix(img) {
    if (!img || img.tagName !== 'IMG') return;
    var attrs = ['src', 'data-src', 'data-lazy-src', 'data-original'];
    for (var i = 0; i < attrs.length; i++) {
      var attr = attrs[i];
      var val = img.getAttribute(attr);
      if (!val) continue;
      var next = toS0(val);
      if (next !== val) {
        img.removeAttribute('srcset');
        img.removeAttribute('sizes');
        img.setAttribute(attr, next);
      }
    }
  }

  function fixAll(root) {
    if (!root) return;
    var imgs = root.querySelectorAll('img');
    for (var i = 0; i < imgs.length; i++) fix(imgs[i]);
  }

  function start() {
    var r = document.getElementById('reader') || document.querySelector('.post-body.chapter');
    if (!r) return;
    fixAll(r);

    new MutationObserver(function (muts) {
      for (var i = 0; i < muts.length; i++) {
        var m = muts[i];
        if (m.type === 'attributes') {
          fix(m.target);
        } else if (m.addedNodes && m.addedNodes.length) {
          for (var j = 0; j < m.addedNodes.length; j++) {
            var node = m.addedNodes[j];
            if (node.nodeType !== 1) continue;
            if (node.tagName === 'IMG') fix(node);
            else if (node.querySelectorAll) fixAll(node);
          }
        }
      }
    }).observe(r, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['src', 'data-src', 'data-lazy-src', 'srcset']
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();
