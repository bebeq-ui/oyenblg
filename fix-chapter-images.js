/*!
 * fix-chapter-images.js (v2)
 * Memaksa gambar chapter dari Blogger tampil di ukuran ASLI (/s0/),
 * supaya strip panjang (manhwa/webtoon) tidak blur.
 */
(function () {
  var SEL = '#reader img, .manga-reader img, .manga-pages img, #output_chapter img';

  function toOriginalSize(src) {
    if (!src || src.indexOf('data:') === 0) return src;
    if (!/(blogger\.googleusercontent\.com|bp\.blogspot\.com|\.googleusercontent\.com\/img\/)/.test(src)) return src;

    // Format path: /s1600/x.jpg, /w400-h640/x.jpg, /s1600-rw/x.jpg, /s1600-h/x.jpg
    src = src.replace(/\/(?:s|w|h)\d+(?:-[a-z0-9]+)*\/(?=[^\/]*$)/i, '/s0/');
    // Format akhiran: =s1600, =w640-h8000, =w400-rw
    src = src.replace(/=(?:s|w|h)\d+(?:-[a-z0-9]+)*$/i, '=s0');
    // Format /img/a/ tanpa parameter ukuran (default-nya diperkecil)
    if (/\/img\/a\/[^=?\/]+$/.test(src)) src += '=s0';
    return src;
  }

  function fix(img) {
    var orig = img.getAttribute('src');
    var fixed = toOriginalSize(orig);
    if (!orig || fixed === orig) return;
    if (!img.hasAttribute('loading')) img.setAttribute('loading', 'lazy');
    img.setAttribute('decoding', 'async');
    img.removeAttribute('srcset');
    img.setAttribute('src', fixed);
  }

  function fixAll() {
    Array.prototype.forEach.call(document.querySelectorAll(SEL), fix);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', fixAll);
  } else {
    fixAll();
  }

  // Tangkap gambar yang dimuat belakangan, termasuk yang disisipkan satu per satu
  // atau yang src-nya diganti oleh skrip reader lain
  if ('MutationObserver' in window) {
    new MutationObserver(function (mutations) {
      mutations.forEach(function (m) {
        if (m.type === 'attributes') {
          if (m.target.matches && m.target.matches(SEL)) fix(m.target);
          return;
        }
        Array.prototype.forEach.call(m.addedNodes, function (n) {
          if (n.nodeType !== 1) return;
          if (n.matches(SEL)) fix(n);
          Array.prototype.forEach.call(n.querySelectorAll('img'), function (img) {
            if (img.matches(SEL)) fix(img);
          });
        });
      });
    }).observe(document.documentElement, {
      childList: true, subtree: true, attributes: true, attributeFilter: ['src']
    });
  }
})();
