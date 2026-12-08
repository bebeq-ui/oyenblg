(function(){
  if (!document.getElementById('imgLb-style')) {
    var st = document.createElement('style');
    st.id = 'imgLb-style';
    st.textContent = 'img.fb-img,img.cbx-img{cursor:zoom-in}#imgLb{position:fixed;inset:0;z-index:2147483647;display:none;flex-direction:column;background:rgba(0,0,0,.92)}#imgLb.open{display:flex}#imgLb .lb-bar{display:flex;justify-content:flex-end;gap:8px;padding:12px}#imgLb .lb-bar a,#imgLb .lb-bar button{background:rgba(255,255,255,.15);color:#fff;border:0;border-radius:8px;padding:8px 14px;font-size:13px;font-weight:600;cursor:pointer}#imgLb .lb-stage{flex:1;min-height:0;overflow:auto;display:flex;padding:0 12px 12px}#imgLb .lb-stage img{margin:auto;max-width:100%;max-height:100%;cursor:zoom-in}#imgLb .lb-stage.zoom img{max-width:none;max-height:none;width:200%;cursor:zoom-out}';
    document.head.appendChild(st);
  }

  var SEL = 'img.fb-img, img.cbx-img';
  var box, stage, big, link, oldOverflow = '', pushed = false;

  function build(){
    box = document.createElement('div');
    box.id = 'imgLb';
    box.setAttribute('role','dialog');
    box.setAttribute('aria-modal','true');
    box.setAttribute('aria-label','Pratinjau gambar');
    box.innerHTML = '<div class="lb-bar"><a target="_blank" rel="noopener noreferrer">Buka asli</a>'
      + '<button type="button">✕ Tutup</button></div>'
      + '<div class="lb-stage"><img alt="gambar"/></div>';
    document.body.appendChild(box);
    stage = box.querySelector('.lb-stage');
    big = stage.querySelector('img');
    link = box.querySelector('a');
    box.querySelector('button').addEventListener('click', close);
    big.addEventListener('click', function(){ stage.classList.toggle('zoom'); });
    stage.addEventListener('click', function(e){ if(e.target === stage) close(); });
  }

  function open(src){
    if(!box) build();
    big.src = src;
    var isWeb = /^https?:\/\//i.test(src);
    link.style.display = isWeb ? '' : 'none';
    if(isWeb) link.href = src; else link.removeAttribute('href');
    stage.classList.remove('zoom');
    box.classList.add('open');
    oldOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    if(!pushed){ history.pushState({imgLb:1}, ''); pushed = true; }
  }

  function hide(){
    if(!box || !box.classList.contains('open')) return;
    box.classList.remove('open');
    big.removeAttribute('src');
    document.body.style.overflow = oldOverflow;
  }

  function close(){
    hide();
    if(pushed){ pushed = false; history.back(); }
  }

  document.addEventListener('click', function(e){
    var img = e.target.closest ? e.target.closest(SEL) : null;
    if(!img) return;
    var sp = img.closest('.fb-spoiler, .cbx-spoiler');
    if(sp && !sp.classList.contains('revealed')) return;
    e.preventDefault();
    e.stopPropagation();
    open(img.currentSrc || img.src);
  }, true);

  document.addEventListener('keydown', function(e){ if(e.key === 'Escape' && box && box.classList.contains('open')) close(); });
  window.addEventListener('popstate', function(){ pushed = false; hide(); });
})();
