/* langitoren: contributor-list.js */
(function(){
  var API_KEY_CONTRIB = 'AIzaSyC7KzzyDxOWAgulH1nSB5jbeukfPsP4Exk';
  var BLOG_ID_CONTRIB = '7136353989302788145';
  var SERIES_TYPES = ['Manga','Manhwa','Manhua','Novel','LN','WN','Doujin','Anime','Web Novel','Light Novel'];

  function isSeriesInfoPost(labels) {
    if (!Array.isArray(labels) || !labels.length) return false;
    if (labels.indexOf('Chapter') !== -1) return false;
    if (labels.indexOf('Series') !== -1) return true;
    return labels.some(function(l){ return SERIES_TYPES.indexOf(l) !== -1; });
  }

  function extractUploader(post) {
    var labels = post.labels || [];
    var upTag = null;
    for (var i = 0; i < labels.length; i++) {
      if (labels[i] && labels[i].indexOf('~up:') === 0) {
        upTag = labels[i];
        break;
      }
    }
    if (upTag) {
      var cmsName = upTag.slice(4).trim();
      if (cmsName) return { displayName: cmsName, image: null };
    }
    var a = post.author || {};
    var name = (a.displayName || '').trim();
    return name ? { displayName: name, image: a.image || null } : null;
  }

  function renderContrib(a) {
    var avatarUrl = (a.image && a.image.url)
      ? a.image.url.replace(/=s\d+(-c)?/, '=s80-c')
      : '';
    var avatarHires = (a.image && a.image.url)
      ? a.image.url.replace(/=s\d+(-c)?/, '=s0')
      : '';
    var name = a.displayName || 'Unknown';
    var safeName = name.replace(/"/g, '&quot;');
    var key = name.toLowerCase();

    return '<div data-contrib-key="' + safeName.toLowerCase() + '" onclick="openContribModal(\x27' + encodeURIComponent(name) + '\x27,\x27' + encodeURIComponent(avatarHires) + '\x27)" class="flex items-center gap-2 group mb-1.5 cursor-pointer" title="' + safeName + '">'
      + '<span class="block w-8 h-8 rounded-full flex-shrink-0 relative overflow-hidden" style="padding:2px;background:linear-gradient(135deg,var(--accent,#58a1c8),var(--accent-dark,#2d7aaa));box-shadow:0 0 0 2px var(--accent,#58a1c8)">'
      + '<span class="w-full h-full rounded-full bg-accent flex items-center justify-center text-white text-xs font-bold absolute inset-0">' + name.charAt(0).toUpperCase() + '</span>'
      + '<img src="' + (avatarUrl || '') + '" alt="' + safeName + '" data-lo-uploader-avatar="' + safeName + '" class="w-full h-full rounded-full object-cover absolute inset-0" loading="lazy" style="display:' + (avatarUrl ? 'block' : 'none') + '" onerror="this.style.display=\x27none\x27"/>'
      + '</span>'
      + '<span class="text-gray-700 dark:text-gray-300 text-xs font-medium group-hover:text-accent transition-colors" data-lo-uploader="' + safeName + '">' + name + '</span>'
      + '</div>';
  }

  // Hapus kartu duplikat jika dua nama berbeda (mis. "oyen" & "langitoren") ternyata menuju UID Firebase yang sama
  function dedupeByFirebaseUid(box) {
    if (typeof window.LO_resolveUploaderDisplay !== 'function') return;
    var seenUid = {};
    box.querySelectorAll('[data-contrib-key]').forEach(function(card) {
      var span = card.querySelector('[data-lo-uploader]');
      var raw = span ? (span.getAttribute('data-lo-uploader') || '') : '';
      if (!raw) return;
      window.LO_resolveUploaderDisplay(raw, function(res) {
        if (!res || !res.uid) return;
        if (seenUid[res.uid] && seenUid[res.uid] !== card) {
          card.remove();
        } else {
          seenUid[res.uid] = card;
        }
      });
    });
  }

  function fetchContribByLabel(label, pageToken, seen, box) {
    var url = 'https://www.googleapis.com/blogger/v3/blogs/' + BLOG_ID_CONTRIB
      + '/posts?labels=' + encodeURIComponent(label)
      + '&maxResults=50'
      + '&fields=' + encodeURIComponent('items(labels,author/displayName,author/url,author/image/url),nextPageToken')
      + '&key=' + API_KEY_CONTRIB;
    if (pageToken) url += '&pageToken=' + encodeURIComponent(pageToken);

    fetch(url)
      .then(function(r){ return r.json(); })
      .then(function(data){
        var items = data.items || [];
        items.forEach(function(p){
          // Hanya hitung pengunggah Chapter/Episode, abaikan post induk Series
          if (isSeriesInfoPost(p.labels || [])) return;
          var info = extractUploader(p);
          if (!info || !info.displayName) return;
          var normKey = info.displayName.toLowerCase();
          if (seen[normKey]) return;
          seen[normKey] = info;
          box.insertAdjacentHTML('beforeend', renderContrib(info));
        });

        var placeholder = box.querySelector('.contrib-placeholder');
        if (placeholder && Object.keys(seen).length > 0) placeholder.remove();

        if (typeof window.LO_scanUploaderSpans === 'function') window.LO_scanUploaderSpans(box);
        if (typeof window.LO_scanUploaderAvatars === 'function') window.LO_scanUploaderAvatars(box);
        dedupeByFirebaseUid(box);

        if (data.nextPageToken) {
          fetchContribByLabel(label, data.nextPageToken, seen, box);
        } else if (Object.keys(seen).length === 0 && !box.querySelector('[data-lo-uploader]')) {
          box.innerHTML = '<span class="text-gray-400 dark:text-gray-500 text-xs">-</span>';
        }
      })
      .catch(function(){
        if (Object.keys(seen).length === 0 && !box.querySelector('[data-lo-uploader]')) {
          box.innerHTML = '<span class="text-gray-400 dark:text-gray-500 text-xs">-</span>';
        }
      });
  }

  function loadContributors() {
    var box = document.getElementById('aside-contributor-list');
    if (!box) return;

    var label = '';
    if (typeof clwd !== 'undefined' && clwd.settings && clwd.settings.cat) {
      label = clwd.settings.cat;
    } else {
      var labelMeta = document.querySelector('meta[property="article:tag"]');
      if (labelMeta) label = labelMeta.getAttribute('content').split(',')[0].trim();
    }

    if (!label) {
      if (!box.querySelector('[data-lo-uploader]')) {
        box.innerHTML = '<span class="text-gray-400 dark:text-gray-500 text-xs">-</span>';
      }
      return;
    }

    var ph = box.querySelector('.flex.items-center');
    if (ph) ph.classList.add('contrib-placeholder');

    var seenInit = {};
    box.querySelectorAll('[data-lo-uploader]').forEach(function(el){
      var n = (el.getAttribute('data-lo-uploader') || '').trim().toLowerCase();
      if (n) seenInit[n] = true;
    });

    fetchContribByLabel(label, null, seenInit, box);
  }

  function tryLoadContrib(attempt) {
    var box = document.getElementById('aside-contributor-list');
    if (!box) return;
    var hasClwd = typeof clwd !== 'undefined' && clwd.settings && clwd.settings.cat;
    var hasMeta = !!document.querySelector('meta[property="article:tag"]');
    if (hasClwd || hasMeta) {
      loadContributors();
    } else if (attempt < 10) {
      setTimeout(function(){ tryLoadContrib(attempt + 1); }, 400);
    } else {
      loadContributors();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function(){ setTimeout(function(){ tryLoadContrib(0); }, 500); });
  } else {
    setTimeout(function(){ tryLoadContrib(0); }, 500);
  }
})();
