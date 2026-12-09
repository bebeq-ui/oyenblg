/* langitoren: contributor-modal.js */
function _cmHexToRgb(hex) {
  hex = (hex || '').replace('#', '');
  if (hex.length === 3) hex = hex.split('').map(function(c){ return c + c; }).join('');
  var n = parseInt(hex, 16);
  if (isNaN(n)) return null;
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}
function _cmRgbToHex(r, g, b) {
  return '#' + [r, g, b].map(function(v) {
    return Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0');
  }).join('');
}
function _cmDarken(rgb, amount) {
  return _cmRgbToHex(rgb.r * (1 - amount), rgb.g * (1 - amount), rgb.b * (1 - amount));
}
function _cmLighten(rgb, amount) {
  return _cmRgbToHex(
    rgb.r + (255 - rgb.r) * amount,
    rgb.g + (255 - rgb.g) * amount,
    rgb.b + (255 - rgb.b) * amount
  );
}
function _cmIsDark() {
  return document.documentElement.classList.contains('dark');
}

// Pastikan warna aksen selalu terbaca jelas baik di Dark Mode maupun Light Mode
function _cmGetReadableAccent(hex, isDark) {
  var rgb = _cmHexToRgb(hex);
  if (!rgb) return '#58a1c8';
  var lum = (0.299 * rgb.r + 0.587 * rgb.g + 0.114 * rgb.b) / 255;
  if (isDark) {
    if (lum < 0.50) {
      var lift = Math.min(0.78, Math.max(0.28, (0.58 - lum) * 1.35));
      return _cmLighten(rgb, lift);
    }
    return _cmRgbToHex(rgb.r, rgb.g, rgb.b);
  } else {
    if (lum > 0.78) {
      var drop = Math.min(0.45, (lum - 0.62) * 1.2);
      return _cmDarken(rgb, drop);
    }
    return _cmRgbToHex(rgb.r, rgb.g, rgb.b);
  }
}
window.LO_cmGetReadableAccent = _cmGetReadableAccent;

function openContribModal(encodedName, encodedAvatar) {
  var name = decodeURIComponent(encodedName);
  var avatar = decodeURIComponent(encodedAvatar);
  var overlay = document.getElementById('contrib-modal-overlay');
  var box = document.getElementById('contrib-modal-box');
  var avatarImg = document.getElementById('contrib-modal-avatar');
  var nameEl = document.getElementById('contrib-modal-name');
  var seriesEl = document.getElementById('contrib-modal-series');
  var bannerWrap = document.getElementById('contrib-modal-banner');
  var bannerImg = document.getElementById('contrib-modal-banner-img');
  var avatarWrap = document.getElementById('contrib-modal-avatar-wrap');
  var publicLink = document.getElementById('contrib-modal-public-link');
  var isDark = _cmIsDark();

  bannerWrap.style.display = 'none';
  bannerImg.src = '';
  avatarWrap.style.transform = '';
  avatarWrap.style.marginBottom = '0.75rem';
  publicLink.style.display = 'none';
  box.style.fontFamily = "'Poppins', sans-serif";
  box.style.background = isDark ? '#1f2937' : '#f7f5f2';
  box.style.setProperty('--cm-accent', '#58a1c8');
  box.style.setProperty('--cm-accent-raw', '#58a1c8');
  box.style.setProperty('--cm-accent-dark', '#2d7aaa');

  nameEl.textContent = name;
  if (avatar) {
    avatarImg.src = avatar;
    avatarImg.alt = name;
    avatarImg.style.display = 'block';
  } else {
    avatarImg.style.display = 'none';
  }

  seriesEl.innerHTML = '<div style="text-align:center;padding:1.5rem 0;"><div style="width:24px;height:24px;border:2px solid #4b5563;border-top-color:var(--cm-accent,#58a1c8);border-radius:50%;animation:cmspin .6s linear infinite;margin:0 auto;"></div></div>';
  overlay.style.display = 'flex';
  document.body.style.overflow = 'hidden';

  if (typeof window.LO_resolveUploaderDisplay === 'function') {
    window.LO_resolveUploaderDisplay(name, function(res) {
      var aliases = [name];
      if (res) {
        if (res.name) aliases.push(res.name);
        if (res.html) nameEl.innerHTML = res.html;
        if (res.avatar) { avatarImg.src = res.avatar; avatarImg.style.display = 'block'; }
        if (res.uid) {
          publicLink.href = '/u?uid=' + encodeURIComponent(res.uid);
          publicLink.style.display = 'inline-block';
          publicLink.style.color = 'var(--cm-accent)';
          publicLink.style.borderColor = 'var(--cm-accent)';
        }
        var rgb = res.themeColor ? _cmHexToRgb(res.themeColor) : null;
        if (rgb) {
          var readableAccent = _cmGetReadableAccent(res.themeColor, isDark);
          box.style.setProperty('--cm-accent-raw', res.themeColor);
          box.style.setProperty('--cm-accent', readableAccent);
          box.style.setProperty('--cm-accent-dark', _cmDarken(rgb, .3));
          var mix = isDark
            ? { base: { r: 31, g: 41, b: 55 }, amt: .22 }
            : { base: { r: 255, g: 253, b: 250 }, amt: .14 };
          var blended = _cmRgbToHex(
            rgb.r * mix.amt + mix.base.r * (1 - mix.amt),
            rgb.g * mix.amt + mix.base.g * (1 - mix.amt),
            rgb.b * mix.amt + mix.base.b * (1 - mix.amt)
          );
          box.style.background = blended;
        }
        if (res.banner) {
          bannerImg.src = res.banner;
          bannerWrap.style.display = 'block';
          avatarWrap.style.transform = 'translateY(-44px)';
          avatarWrap.style.marginBottom = '-44px';
        }
      }
      fetchContribSeries(aliases, seriesEl);
    });
  } else {
    fetchContribSeries([name], seriesEl);
  }
}

function closeContribModal(e) {
  if (e && e.target && e.target.id !== 'contrib-modal-overlay') return;
  var overlay = document.getElementById('contrib-modal-overlay');
  overlay.style.display = 'none';
  document.body.style.overflow = '';
}

var LO_CM_SERIES_EXCLUDE = [
  'Chapter','Comic','Project','Lock','Free','pw','New','NSFW','End','Fix','novelread',
  'Series','Manga','Manhwa','Manhua','Novel','LN','WN','Doujin','Anime','video',
  'Ongoing','Completed','Dropped','Hiatus','Cancelled','Coming Soon','Cooming Soon',
  'Ecchi','Hentai','18+','pinned','new project','new anime'
];
var LO_CM_MAIN_TYPES = ['Manga','Manhwa','Manhua','Novel','LN','WN','Doujin','Anime'];
var LO_CM_CHAPTER_REGEX = /^ch\.?\s*\d+/i;

function LO_cmExtractSeriesLabel(labels) {
  var candidates = (labels || []).filter(function(name) {
    if (!name || String(name).indexOf('~up:') === 0) return false;
    if (LO_CM_SERIES_EXCLUDE.indexOf(name) !== -1) return false;
    if (LO_CM_CHAPTER_REGEX.test(name)) return false;
    return true;
  });
  return candidates.length ? candidates[0] : null;
}
function LO_cmSlugifySeriesId(name) {
  return String(name || '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}
function LO_cmBuildSlugWithSeries(rawSlug, seriesLabel) {
  if (!seriesLabel) return rawSlug;
  var seriesSlug = LO_cmSlugifySeriesId(seriesLabel);
  if (!seriesSlug) return rawSlug;
  if (rawSlug.indexOf(seriesSlug) === 0) return rawSlug;
  return seriesSlug + '-' + rawSlug;
}
function LO_cmBuildCleanLink(rawUrl, labels) {
  try {
    var u = new URL(rawUrl);
    var rawSlug = null;
    var m = u.pathname.match(/^\/(\d{4})\/(\d{2})\/([^\/]+)\.html$/);
    if (m) rawSlug = m[3];
    else {
      var pm = u.pathname.match(/^\/p\/([^\/]+)\.html$/);
      if (pm) rawSlug = pm[1];
    }
    if (!rawSlug) return location.origin + u.pathname;
    var seriesLabel = LO_cmExtractSeriesLabel(labels);
    var slug = LO_cmBuildSlugWithSeries(rawSlug, seriesLabel);
    return location.origin + '/' + slug;
  } catch (e) { return rawUrl; }
}

var LO_cmPopularCandidatesPromise = null;
function LO_cmGetPopularCandidatesMap() {
  if (!LO_cmPopularCandidatesPromise) {
    LO_cmPopularCandidatesPromise = fetch('/__popular-candidates')
      .then(function(r){ return r.json(); })
      .then(function(data){
        var map = {};
        (data.items || []).forEach(function(it){
          if (it.title) map[it.title.trim()] = it.url;
        });
        return map;
      })
      .catch(function(){ return {}; });
  }
  return LO_cmPopularCandidatesPromise;
}

var LO_cmSeriesDataPromise = null;

function LO_cmExtractClwdLabel(content) {
  if (!content) return null;
  var m = content.match(/clwd\.run\(\s*['"]([^'"]+)['"]\s*\)/);
  return m ? m[1].trim() : null;
}

function LO_cmIsSeriesInfoPost(labels) {
  if (!Array.isArray(labels) || !labels.length) return false;
  if (labels.indexOf('Chapter') !== -1) return false;
  if (labels.indexOf('Series') !== -1) return true;
  return labels.some(function(l){ return LO_CM_MAIN_TYPES.indexOf(l) !== -1; });
}

function LO_cmPostUploader(p) {
  var labels = p.labels || [];
  for (var i = 0; i < labels.length; i++) {
    if (labels[i] && labels[i].indexOf('~up:') === 0) {
      var up = labels[i].slice(4).trim();
      if (up) return up;
    }
  }
  return ((p.author && p.author.displayName) || '').trim();
}

function LO_cmSeriesImage(p) {
  var img = '';
  if (p.images && p.images[0] && p.images[0].url) {
    img = p.images[0].url.replace(/=s\d+(-c)?/, '=s300');
  } else if (p.content) {
    var m = p.content.match(/<img[^>]+src=["']([^"']+)["']/i);
    if (m && m[1]) img = m[1].replace(/=s\d+(-c)?/, '=s300');
  }
  if (!img) img = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="200" height="280" fill="%23374151"><rect width="200" height="280"/><text x="100" y="150" text-anchor="middle" fill="%236b7280" font-size="14">No Cover</text></svg>');
  return img;
}

var LO_CM_SERIES_CACHE_KEY = 'lo_cm_series_cache_v2';
var LO_CM_SERIES_CACHE_TTL = 10 * 60 * 1000;

function LO_cmLoadSeriesCache() {
  try {
    var raw = localStorage.getItem(LO_CM_SERIES_CACHE_KEY);
    if (!raw) return null;
    var obj = JSON.parse(raw);
    if (!obj || !obj.ts || (Date.now() - obj.ts) > LO_CM_SERIES_CACHE_TTL) return null;
    return obj.data || null;
  } catch (e) { return null; }
}
function LO_cmSaveSeriesCache(data) {
  try {
    localStorage.setItem(LO_CM_SERIES_CACHE_KEY, JSON.stringify({ ts: Date.now(), data: data }));
  } catch (e) {}
}

function LO_cmGetSeriesData() {
  if (LO_cmSeriesDataPromise) return LO_cmSeriesDataPromise;

  var cached = LO_cmLoadSeriesCache();
  if (cached) {
    LO_cmSeriesDataPromise = Promise.resolve(cached);
    return LO_cmSeriesDataPromise;
  }

  var API_KEY = 'AIzaSyC7KzzyDxOWAgulH1nSB5jbeukfPsP4Exk';
  var BLOG_ID = '7136353989302788145';
  var seriesMasters = [];
  var seenMasterUrl = {};

  function fetchMasterPosts(label, pageToken, onDone) {
    var url = 'https://www.googleapis.com/blogger/v3/blogs/' + BLOG_ID
      + '/posts?labels=' + encodeURIComponent(label)
      + '&maxResults=50'
      + '&fields=' + encodeURIComponent('items(title,url,images/url,content,labels),nextPageToken')
      + '&key=' + API_KEY;
    if (pageToken) url += '&pageToken=' + encodeURIComponent(pageToken);

    fetch(url)
      .then(function(r){ return r.json(); })
      .then(function(data){
        var items = data.items || [];
        items.forEach(function(p){
          if (!p.url || seenMasterUrl[p.url]) return;
          seenMasterUrl[p.url] = true;
          var labels = p.labels || [];
          if (labels.indexOf('Chapter') !== -1) return;
          var seriesKey = LO_cmExtractClwdLabel(p.content) || LO_cmExtractSeriesLabel(labels);
          if (!seriesKey) return;
          seriesMasters.push({
            title: (p.title || '').trim(),
            link: LO_cmBuildCleanLink(p.url, labels),
            image: LO_cmSeriesImage(p),
            seriesKey: seriesKey
          });
        });
        if (data.nextPageToken) {
          fetchMasterPosts(label, data.nextPageToken, onDone);
        } else {
          onDone();
        }
      })
      .catch(function(){ onDone(); });
  }

  function fetchAuthorsForSeries(seriesKey, pageToken, authorsSet, updatedRef, onDone) {
    var url = 'https://www.googleapis.com/blogger/v3/blogs/' + BLOG_ID
      + '/posts?labels=' + encodeURIComponent(seriesKey)
      + '&maxResults=50'
      + '&fields=' + encodeURIComponent('items(labels,author/displayName,updated),nextPageToken')
      + '&key=' + API_KEY;
    if (pageToken) url += '&pageToken=' + encodeURIComponent(pageToken);

    fetch(url)
      .then(function(r){ return r.json(); })
      .then(function(data){
        var items = data.items || [];
        items.forEach(function(p){
          var t = p.updated ? Date.parse(p.updated) : 0;
          if (t && t > updatedRef.value) updatedRef.value = t;
          if (LO_cmIsSeriesInfoPost(p.labels || [])) return;
          var n = LO_cmPostUploader(p);
          if (n) authorsSet[n.toLowerCase()] = true;
        });
        if (data.nextPageToken) {
          fetchAuthorsForSeries(seriesKey, data.nextPageToken, authorsSet, updatedRef, onDone);
        } else {
          onDone(authorsSet, updatedRef.value);
        }
      })
      .catch(function(){ onDone(authorsSet, updatedRef.value); });
  }

  LO_cmSeriesDataPromise = new Promise(function(resolveAll){
    var pendingMain = LO_CM_MAIN_TYPES.length;
    LO_CM_MAIN_TYPES.forEach(function(lbl){
      fetchMasterPosts(lbl, null, function(){
        pendingMain--;
        if (pendingMain <= 0) afterMasters();
      });
    });

    function afterMasters() {
      var uniqueMasters = {};
      seriesMasters.forEach(function(sm){
        if (!uniqueMasters[sm.seriesKey]) uniqueMasters[sm.seriesKey] = sm;
      });
      var keys = Object.keys(uniqueMasters);
      if (keys.length === 0) {
        resolveAll({ masters: [], labelAuthors: {}, labelUpdated: {} });
        return;
      }
      var labelAuthors = {};
      var labelUpdated = {};
      var pending = keys.length;
      keys.forEach(function(key){
        fetchAuthorsForSeries(key, null, {}, { value: 0 }, function(authorsSet, lastUpdated){
          labelAuthors[key] = authorsSet;
          labelUpdated[key] = lastUpdated || 0;
          pending--;
          if (pending <= 0) {
            resolveAll({
              masters: keys.map(function(k){ return uniqueMasters[k]; }),
              labelAuthors: labelAuthors,
              labelUpdated: labelUpdated
            });
          }
        });
      });
    }
  }).then(function(data){
    LO_cmSaveSeriesCache(data);
    return data;
  }).catch(function(){ return { masters: [], labelAuthors: {}, labelUpdated: {} }; });

  return LO_cmSeriesDataPromise;
}
window.LO_cmGetSeriesData = LO_cmGetSeriesData;

function LO_cmRenderContribSeriesGrid(container, foundSeries) {
  if (foundSeries.length === 0) {
    container.innerHTML = '<div style="text-align:center;padding:1rem 0;color:#6b7280;font-size:0.8rem;">Belum ada series.</div>';
    return;
  }
  LO_cmGetPopularCandidatesMap().then(function(map){
    foundSeries.forEach(function(s){
      if (map[s.title]) s.link = map[s.title];
    });
  }).catch(function(){}).then(function(){
    var isDark = _cmIsDark();
    var cardBg = isDark
      ? 'background:#374151;background:color-mix(in srgb, var(--cm-accent, #58a1c8) 20%, #1f2937);'
      : 'background:#ffffff;background:color-mix(in srgb, var(--cm-accent, #58a1c8) 12%, #ffffff);border:1px solid color-mix(in srgb, var(--cm-accent, #58a1c8) 25%, #e5e7eb);';
    var titleColor = isDark
      ? 'color:#f3f4f6;color:color-mix(in srgb, var(--cm-accent, #58a1c8) 45%, #f3f4f6);'
      : 'color:#1f2937;color:color-mix(in srgb, var(--cm-accent, #58a1c8) 65%, #111827);';
    var html = '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:0.5rem;">';
    foundSeries.forEach(function(s) {
      html += '<a href="' + s.link + '" style="display:block;text-decoration:none;border-radius:0.5rem;overflow:hidden;' + cardBg + '">'
        + '<div style="position:relative;padding-bottom:140%;overflow:hidden;">'
        + '<img src="' + s.image + '" alt="' + s.title.replace(/"/g, '&quot;') + '" loading="lazy" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;"/>'
        + '</div>'
        + '<div style="padding:0.35rem 0.4rem;font-size:0.65rem;font-weight:600;' + titleColor + 'line-height:1.3;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;">' + s.title + '</div>'
        + '</a>';
    });
    html += '</div>';
    container.innerHTML = html;
  });
}

function fetchContribSeries(authorNames, container) {
  var nameList = (Array.isArray(authorNames) ? authorNames : [authorNames])
    .map(function(n){ return String(n || '').trim().toLowerCase(); })
    .filter(Boolean);

  LO_cmGetSeriesData().then(function(data){
    var result = (data.masters || []).filter(function(m){
      var authorsSet = data.labelAuthors[m.seriesKey] || {};
      return nameList.some(function(n){ return !!authorsSet[n]; });
    });
    result.forEach(function(m){
      m.updated = (data.labelUpdated && data.labelUpdated[m.seriesKey]) || 0;
    });
    result.sort(function(a, b){ return b.updated - a.updated; });
    LO_cmRenderContribSeriesGrid(container, result);
  }).catch(function(){
    LO_cmRenderContribSeriesGrid(container, []);
  });
}
