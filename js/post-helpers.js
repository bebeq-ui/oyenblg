(function() {
  /* 1. Anti Klik Kanan & Anti Drag Gambar di Halaman Chapter */
  if (document.getElementById('reader') || document.querySelector('.chapter-content, #lo-novel-reader')) {
    document.addEventListener('contextmenu', function(e) {
      if (e.target && (e.target.tagName === 'IMG' || e.target.closest('#reader, #lo-novel-reader'))) {
        e.preventDefault();
      }
    });
    document.addEventListener('dragstart', function(e) {
      if (e.target && e.target.tagName === 'IMG') e.preventDefault();
    });
  }

  /* 2. Tombol Toggle Sinopsis di Halaman Series */
  var synBtn = document.getElementById('toggle-synopsis');
  var synBox = document.getElementById('synopsis');
  if (synBtn && synBox) {
    synBtn.addEventListener('click', function() {
      var expanded = synBox.classList.toggle('expanded');
      synBtn.textContent = expanded ? 'Sembunyikan' : 'Selengkapnya';
    });
  }

  /* 3. Tombol Scroll to Top */
  var topBtn = document.getElementById('scrollTopBtn');
  if (topBtn) {
    window.addEventListener('scroll', function() {
      var y = window.scrollY || document.documentElement.scrollTop;
      topBtn.style.display = y > 350 ? 'flex' : 'none';
    }, { passive: true });
    topBtn.addEventListener('click', function() {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* 4. Format Waktu Relatif (.timeago) */
  function fmtTimeAgo(dateStr) {
    var d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    var sec = Math.floor((Date.now() - d.getTime()) / 1000);
    if (sec < 60) return 'Baru saja';
    var min = Math.floor(sec / 60);
    if (min < 60) return min + ' menit lalu';
    var hr = Math.floor(min / 60);
    if (hr < 24) return hr + ' jam lalu';
    var day = Math.floor(hr / 24);
    if (day < 30) return day + ' hari lalu';
    var mo = Math.floor(day / 30);
    if (mo < 12) return mo + ' bulan lalu';
    return Math.floor(mo / 12) + ' tahun lalu';
  }
  function runTimeAgo() {
    document.querySelectorAll('.timeago[datetime], time.timeago').forEach(function(el) {
      var dt = el.getAttribute('datetime') || el.getAttribute('title') || el.textContent.trim();
      if (dt) el.textContent = fmtTimeAgo(dt);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', runTimeAgo);
  else runTimeAgo();
})();
