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
function _cmIsDark() {
  return document.documentElement.classList.contains('dark');
}

/* Sesuaikan aksen supaya terbaca: diterangkan di mode gelap, digelapkan di mode terang */
function _cmReadable(rgb) {
  function lum(r, g, b) {
    var v = [r, g, b].map(function(x){ x /= 255; return x <= .03928 ? x / 12.92 : Math.pow((x + .055) / 1.055, 2.4); });
    return .2126 * v[0] + .7152 * v[1] + .0722 * v[2];
  }
  var dark = _cmIsDark(), to = dark ? 255 : 0;
  var bg = dark ? lum(31, 41, 55) : 1, r, g, b;
  for (var t = 0; t <= 1.001; t += .05) {
    r = rgb.r + (to - rgb.r) * t; g = rgb.g + (to - rgb.g) * t; b = rgb.b + (to - rgb.b) * t;
    if ((Math.max(lum(r, g, b), bg) + .05) / (Math.min(lum(r, g, b), bg) + .05) >= 4.5) break;
  }
  return _cmRgbToHex(r, g, b);
}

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

  bannerWrap.style.display = 'none';
  bannerImg.src = '';
  avatarWrap.style.transform = '';
  avatarWrap.style.marginBottom = '0.75rem';
  publicLink.style.display = 'none';
  box.style.background = ''; /* warna latar diatur CSS tema */
  box.style.setProperty('--cm-accent', '#58a1c8');
  box.style.setProperty('--cm-accent-dark', '#2d7aaa');

  nameEl.textContent = name;
  if (avatar) {
    avatarImg.src = avatar;
    avatarImg.alt = name;
    avatarImg.style.display = 'block';
  } else {
    avatarImg.style.display = 'none';
  }

  seriesEl.innerHTML = '<div style="text-align:center;padding:1.5rem 0;"><div style="width:24px;height:24px;border:2px solid #4b5563;border-top-color:#58a1c8;border-radius:50%;animation:cmspin .6s linear infinite;margin:0 auto;"></div></div>';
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
        }
        var rgb = res.themeColor ? _cmHexToRgb(res.themeColor) : null;
        if (rgb) {
          box.style.setProperty('--cm-accent', _cmReadable(rgb));
          box.style.setProperty('--cm-accent-dark', _cmDarken(rgb, .3));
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

var LO_CM_SERIES_CACHE_KEY = 'lo_cm_series_cache_v3';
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
          var isAnime = labels.indexOf('Anime') !== -1;
          if (isAnime && labels.indexOf('Series') === -1) return;
          var seriesKey = LO_cmExtractClwdLabel(p.content) || LO_cmExtractSeriesLabel(labels);
          if (!seriesKey) return;
          seriesMasters.push({
            title: (p.title || '').trim(),
            link: LO_cmBuildCleanLink(p.url, labels),
            image: LO_cmSeriesImage(p),
            seriesKey: seriesKey,
            isAnime: isAnime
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
      + '&fields=' + encodeURIComponent('items(title,labels,author/displayName,updated),nextPageToken')
      + '&key=' + API_KEY;
    if (pageToken) url += '&pageToken=' + encodeURIComponent(pageToken);

    fetch(url)
      .then(function(r){ return r.json(); })
      .then(function(data){
        var items = data.items || [];
        items.forEach(function(p){
          var t = p.updated ? Date.parse(p.updated) : 0;
          if (t && t > updatedRef.value) updatedRef.value = t;
          // Hanya catat pengunggah Chapter/Episode (abaikan post info Series)
          if (LO_cmIsSeriesInfoPost(p.labels || [])) return;
          var n = LO_cmPostUploader(p);
          if (!n) return;
          var isEp = (p.labels || []).indexOf('Anime') !== -1 || /(^|[\s\-:])(episode|eps?\.?)\s*\d/i.test(p.title || '');
          authorsSet[n.toLowerCase()] = true;
          authorsSet[(isEp ? 'a:' : 'k:') + n.toLowerCase()] = true;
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
        var id = (sm.isAnime ? 'a:' : 'k:') + sm.seriesKey;
        if (!uniqueMasters[id]) uniqueMasters[id] = sm;
      });
      var keys = Object.keys(uniqueMasters);
      if (keys.length === 0) {
        resolveAll({ masters: [], labelAuthors: {}, labelUpdated: {} });
        return;
      }
      var labelAuthors = {};
      var labelUpdated = {};
      var masters = keys.map(function(k){ return uniqueMasters[k]; });
      var names = masters.map(function(m){ return m.seriesKey; }).filter(function(n, i, a){ return a.indexOf(n) === i; });
      var pending = names.length;
      names.forEach(function(key){
        fetchAuthorsForSeries(key, null, {}, { value: 0 }, function(authorsSet, lastUpdated){
          labelAuthors[key] = authorsSet;
          labelUpdated[key] = lastUpdated || 0;
          pending--;
          if (pending <= 0) {
            resolveAll({
              masters: masters,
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

function LO_cmRenderContribSeriesGrid(container, foundSeries) {
  if (foundSeries.length === 0) {
    container.innerHTML = '<div style="text-align:center;padding:1rem 0;color:var(--cm-muted);font-size:0.8rem;">Belum ada series.</div>';
    return;
  }
  LO_cmGetPopularCandidatesMap().then(function(map){
    foundSeries.forEach(function(s){
      if (map[s.title]) s.link = map[s.title];
    });
  }).catch(function(){}).then(function(){
    var html = '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:0.5rem;">';
    foundSeries.forEach(function(s) {
      html += '<a href="' + s.link + '" style="display:block;text-decoration:none;border-radius:0.5rem;overflow:hidden;background:var(--cm-card);">'
        + '<div style="position:relative;padding-bottom:140%;overflow:hidden;">'
        + '<img src="' + s.image + '" alt="' + s.title.replace(/"/g, '&quot;') + '" loading="lazy" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;"/>'
        + '</div>'
        + '<div style="padding:0.35rem 0.4rem;font-size:0.65rem;color:var(--cm-text);line-height:1.3;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;">' + s.title + '</div>'
        + '</a>';
    });
    html += '</div>';
    container.innerHTML = html;
  });
}

function LO_cmRenderContribTabs(container, found) {
  var tabs = document.createElement('div');
  var body = document.createElement('div');
  tabs.style.cssText = 'display:flex;gap:0.4rem;padding-bottom:0.6rem;position:sticky;top:0;z-index:1;background:var(--cm-bg);';
  var buttons = [['Komik & Novel', false], ['Anime', true]].map(function(t) {
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = t[0];
    btn.onclick = function() {
      buttons.forEach(function(x) {
        var on = x === btn;
        x.style.background = on ? 'var(--cm-card)' : 'transparent';
        x.style.color = on ? 'var(--cm-text)' : 'var(--cm-muted)';
        x.style.borderColor = on ? 'var(--cm-accent)' : 'var(--cm-line)';
      });
      var pane = document.createElement('div');
      body.innerHTML = '';
      body.appendChild(pane);
      LO_cmRenderContribSeriesGrid(pane, found.filter(function(s){ return !!s.isAnime === t[1]; }));
    };
    btn.style.cssText = 'padding:0.3rem 0.8rem;border-radius:99px;border:1px solid var(--cm-line);font:600 0.72rem Poppins,sans-serif;cursor:pointer;';
    tabs.appendChild(btn);
    return btn;
  });
  container.innerHTML = '';
  container.appendChild(tabs);
  container.appendChild(body);
  buttons[0].click();
}

function fetchContribSeries(authorNames, container) {
  var nameList = (Array.isArray(authorNames) ? authorNames : [authorNames])
    .map(function(n){ return String(n || '').trim().toLowerCase(); })
    .filter(Boolean);

  LO_cmGetSeriesData().then(function(data){
    var result = (data.masters || []).filter(function(m){
      var authorsSet = data.labelAuthors[m.seriesKey] || {};
      /* Label sama dipakai komik & anime: pisahkan pengunggah chapter vs episode */
      var shared = data.masters.some(function(o){ return o.seriesKey === m.seriesKey && !!o.isAnime !== !!m.isAnime; });
      var prefix = shared ? (m.isAnime ? 'a:' : 'k:') : '';
      return nameList.some(function(n){ return !!authorsSet[prefix + n]; });
    });
    result.forEach(function(m){
      m.updated = (data.labelUpdated && data.labelUpdated[m.seriesKey]) || 0;
    });
    result.sort(function(a, b){ return b.updated - a.updated; });
    LO_cmRenderContribTabs(container, result);
  }).catch(function(){
    LO_cmRenderContribTabs(container, []);
  });
}
