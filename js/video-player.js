(function(){
  var root=document.getElementById('video-reader');
  if(!root) return;
  if(!document.getElementById('vp-style')){var st=document.createElement('style');st.id='vp-style';st.textContent=String.raw`
.vp{position:relative;width:100%;max-width:1100px;margin:12px auto;background:#000;border-radius:12px;overflow:hidden;aspect-ratio:16/9;user-select:none;-webkit-user-select:none;font-family:inherit;color:#fff}
.vp:fullscreen{max-width:none;border-radius:0;margin:0;aspect-ratio:auto;width:100vw;height:100vh}
.vp video{width:100%;height:100%;display:block;background:#000;object-fit:contain}
.vp video::cue{background:rgba(0,0,0,.65);color:#fff;font-size:1.05em;line-height:1.3}
.vp-msg{position:absolute;inset:0;display:none;align-items:center;justify-content:center;text-align:center;padding:16px;background:rgba(0,0,0,.72);font-size:14px;z-index:6}
.vp-msg.show{display:flex}
.vp-gate{display:flex;flex-direction:column;align-items:center;gap:10px;max-width:340px}
.vp-gate p{margin:0;line-height:1.4}
.vp-gate button,.vp-gate a{background:var(--accent,#58a1c8);color:#fff;border:0;border-radius:8px;padding:8px 16px;font-size:14px;cursor:pointer;text-decoration:none;font-family:inherit}
.vp-gate input{width:100%;padding:8px 10px;border-radius:8px;border:1px solid rgba(255,255,255,.35);background:rgba(255,255,255,.12);color:#fff;font-size:14px;text-align:center;outline:0}
.vp-gate .vp-sec{background:rgba(255,255,255,.18)}
.vp-gate small{opacity:.75}
.vp-spin{position:absolute;left:50%;top:50%;width:46px;height:46px;margin:-23px 0 0 -23px;border:4px solid rgba(255,255,255,.25);border-top-color:var(--accent,#58a1c8);border-radius:50%;animation:vpspin .8s linear infinite;display:none;z-index:4;pointer-events:none}
.vp.loading .vp-spin{display:block}
@keyframes vpspin{to{transform:rotate(360deg)}}
.vp-big{position:absolute;left:50%;top:50%;width:68px;height:68px;margin:-34px 0 0 -34px;border-radius:50%;background:var(--accent,#58a1c8);border:0;color:#fff;font-size:28px;cursor:pointer;z-index:5;display:flex;align-items:center;justify-content:center;opacity:.95}
.vp.playing .vp-big,.vp.loading .vp-big{display:none}
.vp-ctl{position:absolute;left:0;right:0;bottom:0;padding:26px 10px 8px;background:linear-gradient(transparent,rgba(0,0,0,.85));z-index:5;transition:opacity .25s}
.vp.hide-ui .vp-ctl{opacity:0;pointer-events:none}
.vp.hide-ui{cursor:none}
.vp-bar{position:relative;height:16px;cursor:pointer;touch-action:none}
.vp-bar i{position:absolute;left:0;right:0;top:6px;height:4px;border-radius:2px;background:rgba(255,255,255,.28)}
.vp-bar .vp-buf{right:auto;background:rgba(255,255,255,.45);transition:width .2s linear}
.vp-bar .vp-played{right:auto;background:var(--accent,#58a1c8)}
.vp-bar b{position:absolute;top:2px;width:12px;height:12px;margin-left:-6px;border-radius:50%;background:#fff;transform:scale(0);transition:transform .15s}
.vp-bar:hover b,.vp.seeking .vp-bar b{transform:scale(1)}
.vp-tip{position:absolute;bottom:20px;padding:2px 6px;border-radius:4px;background:rgba(0,0,0,.85);font-size:12px;transform:translateX(-50%);display:none;pointer-events:none}
.vp-bar:hover .vp-tip{display:block}
.vp-row{display:flex;align-items:center;gap:2px;flex-wrap:nowrap}
.vp-row button{background:none;border:0;color:#fff;cursor:pointer;min-width:34px;height:34px;padding:0 6px;border-radius:6px;font-size:15px;line-height:1;display:inline-flex;align-items:center;justify-content:center;white-space:nowrap}
.vp-row button:hover{background:rgba(255,255,255,.18)}
.vp-row button.on{color:var(--accent,#58a1c8)}
.vp-time{font-size:12px;opacity:.9;padding:0 8px;white-space:nowrap}
.vp-sp{flex:1}
.vp-vol{width:70px;accent-color:var(--accent,#58a1c8)}
.vp-menu{position:absolute;right:10px;bottom:62px;min-width:150px;max-height:60%;overflow:auto;background:rgba(18,18,18,.96);border-radius:8px;padding:6px;display:none;z-index:7;font-size:13px}
.vp-menu.show{display:block}
.vp-menu h6{margin:2px 8px 6px;font-size:11px;opacity:.6;text-transform:uppercase;letter-spacing:.05em}
.vp-menu button{display:flex;width:100%;text-align:left;background:none;border:0;color:#fff;padding:7px 10px;border-radius:6px;cursor:pointer;font-size:13px;gap:8px}
.vp-menu button:hover{background:rgba(255,255,255,.12)}
.vp-menu button.sel{color:var(--accent,#58a1c8);font-weight:600}
.vp-menu button.sel:before{content:"\2713";}
.vp-menu button:not(.sel):before{content:"";display:inline-block;width:.9em}
@media(max-width:600px){.vp-vol{display:none}.vp-time{padding:0 4px;font-size:11px}.vp-row button{min-width:30px;padding:0 4px}.vp{border-radius:0}}
.vp-fb{position:absolute;top:50%;width:90px;height:90px;margin-top:-45px;border-radius:50%;background:rgba(255,255,255,.22);display:none;align-items:center;justify-content:center;font-size:14px;font-weight:600;text-align:center;line-height:1.2;z-index:6;pointer-events:none}
.vp-fb.l{left:12%}.vp-fb.r{right:12%}
.vp-fb.show{display:flex;animation:vpfb .6s ease forwards}
@keyframes vpfb{0%{opacity:0;transform:scale(.8)}20%{opacity:1;transform:scale(1)}100%{opacity:0;transform:scale(1.05)}}
.vp-2x{position:absolute;top:12px;left:50%;transform:translateX(-50%);background:rgba(0,0,0,.7);padding:4px 12px;border-radius:99px;font-size:12px;z-index:6;display:none;pointer-events:none}
.vp.hold2x .vp-2x{display:block}
`;document.head.appendChild(st);}

  var API='https://api.langitoren.my.id';
  var KEY_RE=/anime\/[a-z0-9][a-z0-9-]*\/[a-z0-9][a-z0-9._-]*\.mp4/i;
  function findKey(){
    var srcs=[];
    var b=document.getElementById('video-src');
    if(b) srcs.push(b.textContent||'');
    srcs.push(root.getAttribute('data-vkey')||'');
    for(var i=0;i<srcs.length;i++){
      var t=srcs[i].replace(/[\u00a0\u200b]/g,' ').replace(/&nbsp;/g,' ');
      var m=t.match(KEY_RE);
      if(m) return m[0];
    }
    return (srcs[0]||srcs[1]||'').replace(/\s+/g,' ').trim().slice(0,60);
  }
  var key=findKey();
  var LS={get:function(k){try{return localStorage.getItem(k)}catch(e){return null}},set:function(k,v){try{localStorage.setItem(k,v)}catch(e){}},del:function(k){try{localStorage.removeItem(k)}catch(e){}}};

  root.innerHTML='<div class="vp-fb l"></div><div class="vp-fb r"></div><div class="vp-2x">2x &#9654;&#9654;</div><div class="vp-msg"></div><div class="vp-spin"></div><button class="vp-big" type="button" aria-label="Play">&#9654;</button>'+
  '<div class="vp-menu" data-m="cc"></div><div class="vp-menu" data-m="spd"></div>'+
  '<div class="vp-ctl"><div class="vp-bar"><i></i><i class="vp-buf"></i><i class="vp-played"></i><b></b><span class="vp-tip">0:00</span></div>'+
  '<div class="vp-row"><button class="vp-pp" type="button" aria-label="Play/Pause">&#9654;</button>'+
  '<button class="vp-back" type="button" title="Mundur 10 detik" aria-label="Mundur 10 detik"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 17l-5-5 5-5"/><path d="M18 17l-5-5 5-5"/></svg></button><button class="vp-fwd" type="button" title="Maju 10 detik" aria-label="Maju 10 detik"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13 17l5-5-5-5"/><path d="M6 17l5-5-5-5"/></svg></button>'+
  '<button class="vp-mute" type="button" aria-label="Mute">&#128266;</button><input class="vp-vol" type="range" min="0" max="1" step="0.05" value="1" aria-label="Volume">'+
  '<span class="vp-time">0:00 / 0:00</span><span class="vp-sp"></span>'+
  '<button class="vp-next" type="button" style="display:none" title="Episode berikutnya">&#9197;</button>'+
  '<button class="vp-cc" type="button" title="Subtitle (C)">CC</button><button class="vp-spd" type="button" title="Kecepatan">1x</button>'+
  '<button class="vp-dl" type="button" title="Unduh video (khusus Gembokers)"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12"/><path d="M7 10l5 5 5-5"/><path d="M5 21h14"/></svg></button><button class="vp-pip" type="button" title="Picture in Picture">&#10064;</button><button class="vp-fs" type="button" title="Fullscreen (F)">&#9974;</button></div></div>';

  function $(s){return root.querySelector(s)}
  var msg=$('.vp-msg'),big=$('.vp-big'),bar=$('.vp-bar'),buf=$('.vp-buf'),played=$('.vp-played'),knob=$('.vp-bar b'),tip=$('.vp-tip'),
      pp=$('.vp-pp'),mute=$('.vp-mute'),vol=$('.vp-vol'),timeEl=$('.vp-time'),nextBtn=$('.vp-next'),ccBtn=$('.vp-cc'),spdBtn=$('.vp-spd'),
      ccMenu=$('[data-m=cc]'),spdMenu=$('[data-m=spd]'),ctl=$('.vp-ctl');
  var v=document.createElement('video');
  v.setAttribute('playsinline','');v.setAttribute('webkit-playsinline','');v.preload='metadata';v.crossOrigin='anonymous';
  v.disablePictureInPicture=false;
  v.setAttribute('controlsList','nodownload');
  v.addEventListener('contextmenu',function(e){e.preventDefault()});
  root.insertBefore(v,root.firstChild);

  function fmt(t){if(!isFinite(t)||t<0)t=0;var h=Math.floor(t/3600),m=Math.floor(t%3600/60),s=Math.floor(t%60);
    return (h?h+':'+(m<10?'0':'')+m:m)+':'+(s<10?'0':'')+s;}
  function showMsg(t){clearSpin();msg.textContent=t;msg.classList.add('show');root.classList.remove('loading')}
  function hideMsg(){msg.classList.remove('show')}

  if(!/^anime\/[a-z0-9][a-z0-9-]*\/[a-z0-9][a-z0-9._-]*\.mp4$/i.test(key)){showMsg('Video belum tersedia (key tidak valid'+(key?': '+key:' - isi postingan kosong')+').');return;}

  var tok={exp:0,subs:[],url:''},fetching=null,retries=0,resumeAt=0,wasPlaying=false,tokenTime=0,spinTimer=null,isLoadingSrc=false;
  function showSpinDelayed(ms){
    clearTimeout(spinTimer);
    spinTimer=setTimeout(function(){root.classList.add('loading')}, ms||600);
  }
  function clearSpin(){
    clearTimeout(spinTimer);
    root.classList.remove('loading');
  }

  var LOCK=(root.getAttribute('data-lock')||'none');
  var PWK='vp_pwt_'+key,PWSK='vp_pws';
  function getPwt(){try{var o=JSON.parse(sessionStorage.getItem(PWK)||'null');if(o&&o.exp>Date.now())return o.t}catch(e){}return ''}
  function setPwt(t,exp){try{sessionStorage.setItem(PWK,JSON.stringify({t:t,exp:exp||(Date.now()+25*60*1000)}))}catch(e){}}
  function clearPwt(){try{sessionStorage.removeItem(PWK)}catch(e){}}
  var pwTimer=null;
  function pwExpireNow(){clearPwt();try{v.pause()}catch(e){}location.reload()}
  function pwCheck(){
    if(LOCK!=='pw') return;
    var exp=0;try{var o=JSON.parse(sessionStorage.getItem(PWK)||'null');exp=o&&o.exp||0}catch(e){}
    if(exp&&Date.now()>=exp) pwExpireNow();
  }
  function armPwExpiry(){
    if(LOCK!=='pw') return;
    var exp=0;try{var o=JSON.parse(sessionStorage.getItem(PWK)||'null');exp=o&&o.exp||0}catch(e){}
    if(!exp) return;
    clearTimeout(pwTimer);pwTimer=setTimeout(pwExpireNow,Math.max(0,exp-Date.now())+300);
  }
  document.addEventListener('visibilitychange',function(){if(!document.hidden)pwCheck()});
  function authHeaders(){
    if(LOCK!=='sub'&&LOCK!=='free') return Promise.resolve(null);
    return authReady().then(function(u){
      if(!u) return null;
      var fresh=forceFresh;forceFresh=false;
      return u.getIdToken(fresh).then(function(t){return {Authorization:'Bearer '+t}},function(){return null});
    });
  }
  var forceFresh=false,authRetried=false,authPromise=null;
  function getAuth(){
    var fb=(typeof window.siteGetFirebase==='function')?window.siteGetFirebase():null;
    return fb&&fb.auth||null;
  }
  function authReady(){
    var a=getAuth();
    if(a&&a.currentUser) return Promise.resolve(a.currentUser);
    if(!authPromise) authPromise=new Promise(function(resolve){
      var tries=0;
      (function wait(){
        var a=getAuth();
        if(!a){if(++tries>50){authPromise=null;resolve(null);}else setTimeout(wait,200);return;}
        var done=false,off=null;
        off=a.onAuthStateChanged(function(u){if(done)return;done=true;if(off)off();resolve(u);});
        if(done&&off) off();
      })();
    });
    return authPromise.then(function(u){var a=getAuth();return a?a.currentUser:u;});
  }
  function getToken(){
    if(fetching) return fetching;
    fetching=authHeaders().then(function(h){
      var q='?key='+encodeURIComponent(key);
      if(LOCK==='pw'){var pt=getPwt();if(pt) q+='&pwt='+encodeURIComponent(pt);}
      var opt={cache:'no-store'};if(h) opt.headers=h;
      return fetch(API+'/video/token'+q,opt);
    })
      .then(function(r){return r.json().then(function(j){return {s:r.status,j:j}})})
      .then(function(o){
        fetching=null;
        if(!o.j||!o.j.ok){
          var e=new Error(o.j&&o.j.reason||'error');e.status=o.s;e.reason=o.j&&o.j.reason;e.bot=o.j&&o.j.bot;throw e;
        }
        authRetried=false;tok=o.j;tokenTime=Date.now();armPwExpiry();return tok;
      },function(e){fetching=null;throw e;});
    return fetching;
  }

  function showGate(html){clearSpin();msg.innerHTML='<div class="vp-gate">'+html+'</div>';msg.classList.add('show');root.classList.remove('loading');return msg.firstChild}
  function gateLogin(){
    var g=showGate('<p>Video ini khusus member. Silakan login dulu.</p><button type="button">Login</button>');
    g.querySelector('button').onclick=function(e){e.stopPropagation();if(typeof window.openLoginModal==='function')window.openLoginModal();};
    watchAuth();
  }
  function gateSub(){
    var g=showGate('<p>Video ini khusus Gembokers (subscriber).</p><button type="button">Berlangganan</button>');
    g.querySelector('button').onclick=function(e){e.stopPropagation();if(typeof window.openLockSubPopup==='function')window.openLockSubPopup(dlTitle());};
    watchAuth();
  }
  function gatePw(err,bot){
    var sid;try{sid=sessionStorage.getItem(PWSK);}catch(e){}
    if(!sid){sid=Array.prototype.map.call(crypto.getRandomValues(new Uint8Array(12)),function(b){return ('0'+b.toString(16)).slice(-2)}).join('');try{sessionStorage.setItem(PWSK,sid)}catch(e){}}
    var g=showGate('<p>Video ini butuh password. Ambil password di bot Telegram, lalu masukkan di sini.</p>'
      +(bot?'<a href="https://t.me/'+bot+'?start='+sid+'" target="_blank" rel="noopener">Ambil Password (Telegram)</a>':'<p>Bot Telegram belum dikonfigurasi (TELEGRAM_BOT_USERNAME).</p>')
      +'<input type="text" placeholder="Password" autocomplete="off" autocapitalize="off" spellcheck="false">'
      +'<button type="button" class="vp-sec">Buka Video</button><small></small>');
    var inp=g.querySelector('input'),sm=g.querySelector('small');
    if(err) sm.textContent=err;
    ['click','pointerdown','keydown'].forEach(function(ev){g.addEventListener(ev,function(e){e.stopPropagation()})});
    g.querySelector('button').onclick=function(){
      var pw=inp.value.trim();if(!pw){sm.textContent='Isi password dulu.';return;}
      sm.textContent='Memeriksa...';
      fetch(API+'/content/pw-verify',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({sessionId:sid,password:pw})})
        .then(function(r){return r.json().then(function(j){return {s:r.status,j:j}})})
        .then(function(o){
          if(o.j&&o.j.ok&&o.j.token){setPwt(o.j.token,o.j.expiresAt);load(0,true,true);}
          else sm.textContent=(o.s===429)?'Terlalu banyak percobaan. Tunggu sebentar.':'Password salah atau kadaluarsa.';
        }).catch(function(){sm.textContent='Gagal terhubung. Coba lagi.'});
    };
  }
  var authWatch=null;
  function watchAuth(){
    if(authWatch) return;
    var fb=(typeof window.siteGetFirebase==='function')?window.siteGetFirebase():null;
    if(!fb||!fb.auth||!fb.auth.onAuthStateChanged) return;
    authWatch=fb.auth.onAuthStateChanged(function(u){
      if(!u||!msg.querySelector('.vp-gate')) return;
      hideMsg();msg.innerHTML='';
      setTimeout(function(){load(0,true,true)},600);
    });
  }

  var subPref=LS.get('vp_sub');
  function buildTracks(){
    Array.prototype.slice.call(v.querySelectorAll('track')).forEach(function(t){t.remove()});
    var chosen=null;
    (tok.subs||[]).forEach(function(s){
      var t=document.createElement('track');
      t.kind='subtitles';t.label=s.label;t.srclang=s.lang;t.src=s.url;t.setAttribute('data-lang',s.lang);
      v.appendChild(t);
      if(subPref===s.lang) chosen=s.lang;
    });
    if(subPref===null&&tok.subs&&tok.subs.length) chosen=tok.subs[0].lang;
    setTimeout(function(){applySub(chosen)},0);
    ccBtn.style.display=(tok.subs&&tok.subs.length)?'':'none';
  }
  var curSub=null;
  function applySub(lang){
    curSub=lang||null;
    for(var i=0;i<v.textTracks.length;i++){
      var t=v.textTracks[i];
      t.mode=(lang&&t.language===lang)?'showing':'disabled';
    }
    ccBtn.classList.toggle('on',!!lang);
    renderCC();
  }
  function renderCC(){
    var h='<h6>Subtitle</h6><button type="button" data-l=""'+(curSub?'':' class="sel"')+'>Off</button>';
    (tok.subs||[]).forEach(function(s){
      h+='<button type="button" data-l="'+s.lang+'"'+(curSub===s.lang?' class="sel"':'')+'></button>';
    });
    ccMenu.innerHTML=h;
    var bs=ccMenu.querySelectorAll('button');
    for(var i=1;i<bs.length;i++) bs[i].textContent=tok.subs[i-1].label;
  }
  ccMenu.addEventListener('click',function(e){
    var b=e.target.closest('button');if(!b)return;
    var l=b.getAttribute('data-l');subPref=l||'off';LS.set('vp_sub',l||'off');
    applySub(l);closeMenus();kick();
  });
  var SPEEDS=[0.5,0.75,1,1.25,1.5,1.75,2];
  function renderSpd(){
    var h='<h6>Kecepatan</h6>';
    SPEEDS.forEach(function(s){h+='<button type="button" data-s="'+s+'"'+(v.playbackRate===s?' class="sel"':'')+'>'+(s===1?'Normal':s+'x')+'</button>'});
    spdMenu.innerHTML=h;spdBtn.textContent=(v.playbackRate)+'x';
  }
  spdMenu.addEventListener('click',function(e){
    var b=e.target.closest('button');if(!b)return;
    v.playbackRate=parseFloat(b.getAttribute('data-s'));LS.set('vp_spd',String(v.playbackRate));renderSpd();closeMenus();kick();
  });
  function closeMenus(){ccMenu.classList.remove('show');spdMenu.classList.remove('show')}
  ccBtn.addEventListener('click',function(e){e.stopPropagation();var o=ccMenu.classList.contains('show');closeMenus();if(!o)ccMenu.classList.add('show');kick()});
  spdBtn.addEventListener('click',function(e){e.stopPropagation();var o=spdMenu.classList.contains('show');closeMenus();if(!o){renderSpd();spdMenu.classList.add('show')};kick()});
  document.addEventListener('click',function(e){if(!e.target.closest||!e.target.closest('.vp-menu'))closeMenus()});

  ctl.addEventListener('pointerdown',function(){kick()});
  ctl.addEventListener('click',function(){kick()});

  function load(startAt,autoplay,forceReload){
    if(autoplay) wasPlaying=true;
    if(startAt) resumeAt=startAt;
    if(isLoadingSrc && !forceReload) return fetching || Promise.resolve();
    isLoadingSrc=true;
    root.classList.add('loading');hideMsg();
    return getToken().then(function(){
      isLoadingSrc=false;
      if(v.getAttribute('data-loaded-url')!==tok.url || forceReload){
        v.setAttribute('data-loaded-url', tok.url);
        v.src=tok.url;
        buildTracks();
        v.load();
      }else if(wasPlaying){
        wasPlaying=false;
        v.preload='auto';
        var p=v.play();
        if(p&&p.catch) p.catch(function(){});
      }
    }).catch(function(e){
      isLoadingSrc=false;
      var rs=e.reason||'';
      if(rs==='missing_token'||rs==='invalid_token'){
        var a=getAuth();
        if(!a||!a.currentUser) gateLogin();
        else if(!authRetried){authRetried=true;forceFresh=true;load(0,false,true);}
        else showMsg('Gagal memverifikasi akun. Muat ulang halaman lalu coba lagi.');
      }
      else if(rs==='no_active_subscription'||rs==='sub_not_found'||rs==='user_not_found') gateSub();
      else if(rs==='pw_required') gatePw('',e.bot);
      else if(rs==='invalid_pw'){clearPwt();gatePw('Password kadaluarsa, ambil yang baru.',e.bot);}
      else if(e.status===404) showMsg('Video belum tersedia.');
      else if(e.status===403) showMsg('Akses ditolak. Buka lewat situs resmi.');
      else if(e.status===429) showMsg('Terlalu banyak permintaan. Coba lagi sebentar.');
      else showMsg('Gagal memuat video: '+(e.message||'Periksa koneksi lalu muat ulang halaman.'));
    });
  }

  v.addEventListener('loadedmetadata',function(){
    clearSpin();
    var s=resumeAt;
    if(!s){var sv=parseFloat(LS.get('vp_pos_'+key));if(sv>5&&v.duration&&sv<v.duration-30)s=sv;}
    if(s&&isFinite(s)) try{v.currentTime=s}catch(e){}
    var sp=parseFloat(LS.get('vp_spd'));if(sp&&SPEEDS.indexOf(sp)!==-1)v.playbackRate=sp;
    var vo=parseFloat(LS.get('vp_vol'));if(isFinite(vo)){v.volume=Math.min(1,Math.max(0,vo));vol.value=v.volume}
    renderSpd();
    if(wasPlaying){
      wasPlaying=false;
      v.preload='auto';
      var p=v.play();
      if(p&&p.catch) p.catch(function(){});
    }
    updTime();
  });
  v.addEventListener('waiting',function(){showSpinDelayed(600)});
  v.addEventListener('canplay',function(){clearSpin()});
  v.addEventListener('canplaythrough',function(){clearSpin()});
  v.addEventListener('playing',function(){
    var firstPlay = !root.classList.contains('playing');
    clearSpin();
    hideMsg();
    root.classList.add('playing');
    pp.innerHTML='&#10074;&#10074;';
    retries=0;
    if(firstPlay) kick();
  });
  v.addEventListener('pause',function(){clearSpin();root.classList.remove('playing');pp.innerHTML='&#9654;';clearTimeout(hideT);root.classList.remove('hide-ui');savePos()});
  v.addEventListener('ended',function(){
    LS.del('vp_pos_'+key);
    var n=nextUrl();
    if(n&&LS.get('vp_auto')!=='0'){location.href=n}
  });
  v.addEventListener('error',function(){
    clearSpin();
    var errCode = v.error ? v.error.code : 0;
    if(retries>=2){var hint=errCode===4?' Format tidak didukung HP (kemungkinan HEVC/H.265). Export ulang ke H.264.':'';showMsg('Video gagal diputar (Kode '+errCode+').'+hint);return}
    retries++;
    var at=v.currentTime||resumeAt||0,was=!v.paused||wasPlaying;
    tokenTime=0;
    setTimeout(function(){load(at,was,true)},1000*retries);
  });

  function updTime(){
    var d=v.duration||0,c=v.currentTime||0,p=d?c/d*100:0;
    played.style.width=p+'%';knob.style.left=p+'%';
    timeEl.textContent=fmt(c)+' / '+fmt(d);
    try{
      var b=v.buffered;
      if(b&&b.length){
        var e=0;
        for(var i=0;i<b.length;i++){
          if(b.start(i)<=c+1 && b.end(i)>e) e=b.end(i);
        }
        buf.style.width=(d?Math.min(100,e/d*100):0)+'%';
      }
    }catch(_){}
  }
  var lastSave=0;
  function savePos(){if(v.duration&&v.currentTime>5)LS.set('vp_pos_'+key,String(Math.floor(v.currentTime)))}
  v.addEventListener('timeupdate',function(){
    if(root.classList.contains('loading')) clearSpin();
    updTime();
    var n=Date.now();if(n-lastSave>5000){lastSave=n;savePos()}
  });
  v.addEventListener('progress',updTime);
  v.addEventListener('durationchange',updTime);
  window.addEventListener('pagehide',savePos);

  function toggle(){
    hideMsg();
    if(!tok.url || isLoadingSrc){
      showSpinDelayed(100);
      load(0,true);
      return;
    }
    if(v.paused){
      v.preload='auto';
      showSpinDelayed(400);
      var p=v.play();
      if(p&&p.catch) p.catch(function(err){
        clearSpin();
        if(err && (err.name==='AbortError' || String(err.message).indexOf('interrupted')!==-1)) return;
        showMsg('Gagal memulai pemutaran: '+err.message);
      });
    }else{
      v.pause();
    }
  }
  function seekBy(s, fromPip){
    v.currentTime=Math.max(0,Math.min(v.duration||1e9,v.currentTime+s));
    if(!fromPip) kick();
  }
  pp.addEventListener('click',function(){toggle();kick()});
  big.addEventListener('click',function(){toggle();kick()});
  $('.vp-back').addEventListener('click',function(){seekBy(-10)});
  $('.vp-fwd').addEventListener('click',function(){seekBy(10)});
  mute.addEventListener('click',function(){v.muted=!v.muted;kick()});
  v.addEventListener('volumechange',function(){mute.innerHTML=(v.muted||v.volume===0)?'&#128263;':'&#128266;';vol.value=v.muted?0:v.volume;LS.set('vp_vol',String(v.volume))});
  vol.addEventListener('input',function(){v.muted=false;v.volume=parseFloat(vol.value);kick()});

  var dlBtn=$('.vp-dl'),dlBusy=false,DL_SVG=dlBtn.innerHTML;
  function dlMsg(t){showMsg(t);setTimeout(hideMsg,3500);}
  function dlTitle(){return (document.title||'Video').replace(/\s*[-|].*$/,'')||'Video';}
  function doDownload(){
    var fb=(typeof window.siteGetFirebase==='function')?window.siteGetFirebase():null;
    var u=fb&&fb.auth&&fb.auth.currentUser;
    if(!u){dlMsg('Gagal membaca akun. Muat ulang halaman lalu coba lagi.');return;}
    dlBusy=true;dlBtn.style.opacity='.5';
    u.getIdToken().then(function(idt){
      return fetch(API+'/download/ticket?key='+encodeURIComponent(key),{headers:{Authorization:'Bearer '+idt},cache:'no-store'});
    }).then(function(r){return r.json().then(function(j){return {s:r.status,j:j}})}).then(function(o){
      if(o.j&&o.j.ok&&o.j.url){
        window.location.href=o.j.url;
        (tok.subs||[]).forEach(function(s,i){
          if(!s||!s.lang)return;
          setTimeout(function(){
            var b=document.createElement('a');b.href=o.j.url+'&l='+encodeURIComponent(s.lang);b.rel='noopener';b.style.display='none';
            document.body.appendChild(b);b.click();setTimeout(function(){b.remove()},1000);
          },3000*(i+1));
        });
      }else if(o.j&&o.j.reason==='no_active_subscription'){
        if(typeof window.openLockSubPopup==='function')window.openLockSubPopup(dlTitle());
      }else if(o.s===429){dlMsg('Terlalu banyak permintaan. Coba lagi sebentar.');}
      else{dlMsg('Gagal menyiapkan unduhan. Coba lagi nanti.');}
    }).catch(function(){dlMsg('Gagal menyiapkan unduhan. Periksa koneksi lalu coba lagi.');})
    .then(function(){dlBusy=false;dlBtn.innerHTML=DL_SVG;dlBtn.style.opacity='';});
  }
  dlBtn.addEventListener('click',function(e){
    e.stopPropagation();
    if(dlBusy)return;
    var logged=(typeof window.siteIsLoggedIn==='function')?window.siteIsLoggedIn():false;
    if(!logged){
      if(typeof window.openLockPopup==='function')window.openLockPopup(dlTitle());
      return;
    }
    if(typeof window.siteWaitSubscribed==='function'){
      window.siteWaitSubscribed(function(sub){
        if(!sub){if(typeof window.openLockSubPopup==='function')window.openLockSubPopup(dlTitle());return;}
        doDownload();
      },5000);
    }else{
      var sub=(typeof window.siteIsSubscribed==='function')?window.siteIsSubscribed():false;
      if(!sub){if(typeof window.openLockSubPopup==='function')window.openLockSubPopup(dlTitle());return;}
      doDownload();
    }
  });
  var pipBtn=$('.vp-pip');
  var hasStdPip=!!document.pictureInPictureEnabled&&!v.disablePictureInPicture;
  var hasWebkitPip=typeof v.webkitSetPresentationMode==='function';
  if(!hasStdPip&&!hasWebkitPip) pipBtn.style.display='none';
  pipBtn.addEventListener('click',function(){
    try{
      if(hasStdPip){
        if(document.pictureInPictureElement) document.exitPictureInPicture().catch(function(){});
        else v.requestPictureInPicture().catch(function(){});
      }else if(hasWebkitPip){
        v.webkitSetPresentationMode(v.webkitPresentationMode==='picture-in-picture'?'inline':'picture-in-picture');
      }
    }catch(e){}
  });
  function fs(){
    var d=document;
    if(d.fullscreenElement||d.webkitFullscreenElement){(d.exitFullscreen||d.webkitExitFullscreen).call(d)}
    else if(root.requestFullscreen){root.requestFullscreen().catch(function(){})}
    else if(root.webkitRequestFullscreen){root.webkitRequestFullscreen()}
    else if(v.webkitEnterFullscreen){v.webkitEnterFullscreen()}
    kick();
  }
  $('.vp-fs').addEventListener('click',fs);

  var lastPtr='mouse',lastTap=0,tapTimer=null,holdTimer=null,held=false,prevRate=1,downX=0,downY=0,moved=false,wasHiddenOnDown=false;
  var fbL=$('.vp-fb.l'),fbR=$('.vp-fb.r');
  function flash(el,txt){el.textContent=txt;el.classList.remove('show');void el.offsetWidth;el.classList.add('show')}
  function endHold(){clearTimeout(holdTimer);if(held){v.playbackRate=prevRate;root.classList.remove('hold2x');renderSpd();}}
  v.addEventListener('pointerdown',function(e){
    lastPtr=e.pointerType||'mouse';
    wasHiddenOnDown=root.classList.contains('hide-ui');
    if(lastPtr!=='touch')return;
    held=false;moved=false;downX=e.clientX;downY=e.clientY;
    clearTimeout(holdTimer);
    holdTimer=setTimeout(function(){
      if(v.paused||moved)return;
      held=true;prevRate=v.playbackRate;v.playbackRate=2;root.classList.add('hold2x');
    },450);
  });
  v.addEventListener('pointermove',function(e){
    if(lastPtr==='touch'){
      if(Math.abs(e.clientX-downX)>12||Math.abs(e.clientY-downY)>12){moved=true;clearTimeout(holdTimer)}
    } else {
      kick();
    }
  });
  ['pointerup','pointercancel','pointerleave'].forEach(function(n){v.addEventListener(n,function(){endHold()})});
  v.addEventListener('dblclick',function(){if(lastPtr!=='touch')fs()});
  v.addEventListener('click',function(e){
    closeMenus();
    if(lastPtr!=='touch'){toggle();kick();return}
    if(held){held=false;return}
    var now=Date.now(),r=v.getBoundingClientRect(),rel=(e.clientX-r.left)/r.width;
    if(now-lastTap<320){
      clearTimeout(tapTimer);lastTap=0;
      if(rel<0.35){seekBy(-10);flash(fbL,'-10s')}
      else if(rel>0.65){seekBy(10);flash(fbR,'+10s')}
      else {toggle();kick();}
    }else{
      lastTap=now;
      var hiddenSnapshot = wasHiddenOnDown;
      tapTimer=setTimeout(function(){
        if(hiddenSnapshot){
          kick();
        }else{
          clearTimeout(hideT);
          root.classList.add('hide-ui');
        }
      },320);
    }
  });

  var dragging=false;
  function posFromEvent(e){var r=bar.getBoundingClientRect();return Math.min(1,Math.max(0,(e.clientX-r.left)/r.width))}
  bar.addEventListener('pointerdown',function(e){dragging=true;root.classList.add('seeking');try{bar.setPointerCapture(e.pointerId)}catch(_){}scrub(e);kick()});
  bar.addEventListener('pointermove',function(e){
    var p=posFromEvent(e);tip.style.left=(p*100)+'%';tip.textContent=fmt(p*(v.duration||0));
    if(dragging){scrub(e);kick();}
  });
  bar.addEventListener('pointerup',function(){dragging=false;root.classList.remove('seeking');kick()});
  bar.addEventListener('pointercancel',function(){dragging=false;root.classList.remove('seeking')});
  function scrub(e){if(!v.duration)return;var p=posFromEvent(e);v.currentTime=p*v.duration;played.style.width=(p*100)+'%';knob.style.left=(p*100)+'%'}

  var hideT=null;
  function kick(){
    root.classList.remove('hide-ui');clearTimeout(hideT);
    hideT=setTimeout(function(){if(!v.paused&&!dragging&&!ccMenu.classList.contains('show')&&!spdMenu.classList.contains('show'))root.classList.add('hide-ui')},4000);
  }

  function nextUrl(){
    var nav=document.querySelectorAll('#nextPrevJSbottom a, .nextprevJs_navigasi a');
    for(var i=0;i<nav.length;i++){
      var a=nav[i],h=a.getAttribute('href');if(!h||h==='#')continue;
      var rel=(a.getAttribute('rel')||'').toLowerCase(),txt=((a.textContent||'')+' '+(a.className||'')+' '+(a.getAttribute('aria-label')||'')).toLowerCase();
      if(rel==='next'||/(^|\s)(next|selanjutnya|berikut|newer)/.test(txt)||/›|»|▶/.test(a.textContent||'')) return a.href;
    }
    return null;
  }
  function checkNext(){
    var n=nextUrl();nextBtn.style.display=n?'':'none';
  }
  nextBtn.addEventListener('click',function(){var n=nextUrl();if(n)location.href=n});
  var navEl=document.getElementById('nextPrevJSbottom');
  if(navEl&&window.MutationObserver) new MutationObserver(checkNext).observe(navEl,{childList:true,subtree:true,attributes:true});
  setInterval(checkNext,3000);

  (function(){
    if(!('mediaSession' in navigator)) return;
    var ms=navigator.mediaSession,lastPos=0;
    function meta(){
      var title=(document.querySelector('h1.post-title,h1')||{}).textContent||document.title;
      var og=document.querySelector('meta[property="og:image"]');
      try{ms.metadata=new MediaMetadata({title:(title||'').trim().slice(0,120),artist:'Langitoren',artwork:og&&og.content?[{src:og.content,sizes:'512x512'}]:[]})}catch(e){}
    }
    function set(a,f){try{ms.setActionHandler(a,f)}catch(e){}}
    function bindHandlers(){
      set('play',function(){v.play()});
      set('pause',function(){v.pause()});
      set('seekbackward',function(d){seekBy(-((d&&d.seekOffset)||10), true)});
      set('seekforward',function(d){seekBy((d&&d.seekOffset)||10, true)});
      set('seekto',function(d){if(d&&isFinite(d.seekTime))v.currentTime=d.seekTime});
      set('previoustrack',null);
      set('nexttrack',null);
    }
    meta();
    bindHandlers();
    v.addEventListener('loadedmetadata',bindHandlers);
    v.addEventListener('enterpictureinpicture',bindHandlers);
    v.addEventListener('playing',function(){meta();ms.playbackState='playing';bindHandlers()});
    v.addEventListener('pause',function(){ms.playbackState='paused'});
    v.addEventListener('timeupdate',function(){
      var n=Date.now();if(n-lastPos<1000||!v.duration||!ms.setPositionState)return;lastPos=n;
      try{ms.setPositionState({duration:v.duration,playbackRate:v.playbackRate||1,position:Math.min(v.currentTime,v.duration)})}catch(e){}
    });
  })();

  (function(){
    var M=document.getElementById('video-meta');
    var nav=document.getElementById('nextPrevJSbottom');
    var label=(nav&&nav.getAttribute('data-label'))||'';
    var slug=((key.match(/^anime\/([^/]+)\//)||[])[1])||'';
    function slugify(x){return (x||'').toString().toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'')||'item'}
    var id=label?slugify(label):slug; if(!id) return;
    var seriesTitle=label||slug.replace(/-/g,' ').replace(/\b\w/g,function(c){return c.toUpperCase()});
    var epTitle=(M&&M.getAttribute('data-title'))||document.title||'';
    var url=((M&&M.getAttribute('data-url'))||location.href).slice(0,500);
    var img=((M&&M.getAttribute('data-img'))||'').slice(0,500);
    var seriesUrl=((nav&&nav.getAttribute('data-series-url'))||'').slice(0,500);
    var lastLocal=0,lastRemote=0;
    function ctx(){
      try{
        var fb=(typeof window.siteGetFirebase==='function')?window.siteGetFirebase():null;
        var u=fb&&fb.auth&&fb.auth.currentUser;
        return (u&&fb.db)?{db:fb.db,uid:u.uid}:null;
      }catch(e){return null}
    }
    function save(force,done){
      var d=v.duration,p=done?d:v.currentTime;
      if(!d||isNaN(d)||!(p>=5)) return;
      var now=Date.now();
      if(!force&&now-lastLocal<5000) return;
      var c=ctx(); if(!c) return;
      lastLocal=now;
      var item={id:id,title:seriesTitle.slice(0,300),img:img,url:url,seriesUrl:seriesUrl,chapterTitle:epTitle.slice(0,300),pos:Math.floor(p),dur:Math.floor(d),updatedAt:now};
      try{
        var k='lo_anime_hist_'+c.uid,m=JSON.parse(localStorage.getItem(k)||'{}');
        m[id]=item;localStorage.setItem(k,JSON.stringify(m));
      }catch(e){}
      if(force||now-lastRemote>=30000){
        lastRemote=now;
        var r={id:id,title:item.title,img:img,url:url,seriesUrl:seriesUrl,chapterTitle:item.chapterTitle,pos:item.pos,dur:item.dur,updatedAt:firebase.firestore.FieldValue.serverTimestamp()};
        try{c.db.collection('user_history').doc(c.uid).collection('anime').doc(id).set(r,{merge:true}).catch(function(){})}catch(e){}
      }
    }
    v.addEventListener('timeupdate',function(){save(false)});
    v.addEventListener('pause',function(){save(true)});
    v.addEventListener('ended',function(){save(true,true)});
    window.addEventListener('pagehide',function(){save(true)});
    document.addEventListener('visibilitychange',function(){if(document.hidden)save(true)});
  })();

  checkNext();
  load(0,false);
})();
