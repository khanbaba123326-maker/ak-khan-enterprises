
// header: transparent over the hero, solid white on scroll; solid from the
// start on pages without a hero.
var header=document.getElementById('siteHeader');
function headerState(){
  if(!header)return;
  if(!document.querySelector('.hero')){header.classList.add('solid');document.body.classList.add('no-hero');return;}
  header.classList.toggle('solid',window.scrollY>10);
}
window.addEventListener('scroll',headerState,{passive:true});
headerState();
// mobile menu
var btn=document.getElementById('menuBtn'),nav=document.getElementById('mainNav');
if(btn&&nav){btn.addEventListener('click',function(){var o=nav.classList.toggle('open');btn.setAttribute('aria-expanded',o?'true':'false');btn.setAttribute('aria-label',o?'Close menu':'Open menu');document.body.classList.toggle('drawer-open',o);});}
// Round 53 -- Shop/Brands mega-menu on mobile tap: desktop opens on
// hover/focus via CSS, but touch has no hover and the mobile CSS hid the
// menu outright. Tap toggles .open on the button's own .nav-item; opening
// one closes the other; tap outside the nav or Escape closes both.
var megaBtns=document.querySelectorAll('.nav-item.has-mega>button.nav-link');
megaBtns.forEach(function(b){
  b.addEventListener('click',function(e){
    e.stopPropagation();
    var item=b.parentElement,was=item.classList.contains('open');
    megaBtns.forEach(function(x){x.parentElement.classList.remove('open');x.setAttribute('aria-expanded','false');});
    if(!was){item.classList.add('open');b.setAttribute('aria-expanded','true');}
  });
});
document.addEventListener('click',function(e){
  if(!e.target.closest||!e.target.closest('#mainNav')){
    megaBtns.forEach(function(x){x.parentElement.classList.remove('open');x.setAttribute('aria-expanded','false');});
  }
});
document.addEventListener('keydown',function(e){
  if(e.key==='Escape'){
    closeAllMenus();
  }
});
// Round 68 -- drawer + menu behaviour fixes.
// (a) The menu must close when a search starts, on a tap outside the
// header, or on any link tap inside the drawer. The old outside-click
// handler above only closed the open mega-menus, never the drawer itself,
// and nothing closed anything when the search box was used. (b) The menu
// button's aria-label now flips open/closed (set in the toggle above).
// closeAllMenus is a function declaration, so the Escape handler above
// can call it even though it is defined here.
function closeAllMenus(){
  if(nav){nav.classList.remove('open');}
  document.body.classList.remove('drawer-open'); // Round 68 D-9: float returns when the drawer closes
  if(btn){btn.setAttribute('aria-expanded','false');btn.setAttribute('aria-label','Open menu');}
  megaBtns.forEach(function(x){x.parentElement.classList.remove('open');x.setAttribute('aria-expanded','false');});
}
document.addEventListener('click',function(e){
  if(!e.target||!e.target.closest)return;
  if(e.target.closest('#mainNav a')){closeAllMenus();return;}
  if(!e.target.closest('#siteHeader')){closeAllMenus();}
});
var sForm=document.getElementById('searchForm'),sInput=document.getElementById('searchInput');
if(sForm){sForm.addEventListener('submit',function(){closeAllMenus();});}
if(sInput){sInput.addEventListener('input',function(){closeAllMenus();});}
// scroll reveal
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('visible');io.unobserve(e.target);}});},{threshold:.05,rootMargin:'0px 0px 100px 0px'}); // Round 69 (L-5): fire earlier so a fast flick-scroll does not leave cards invisible.
document.querySelectorAll('.reveal').forEach(function(el){io.observe(el);});
// Round 20 -- CGI reveal: cards + category tiles fade/slide in on scroll,
// same .reveal language as the tiles. Class added by JS only, so without
// JS the cards stay visible.
document.querySelectorAll('.card,.cat-tile').forEach(function(el){el.classList.add('reveal');io.observe(el);});
// video facade: sharp maxresdefault thumbnail; click loads the real player.
document.querySelectorAll('.video-thumb').forEach(function(t){
  if(!t.dataset.vid)return; // Round 14: self-hosted Shot on cards are plain links, not YouTube facades.
  t.addEventListener('click',function(){
    var vid=t.dataset.vid,title=t.dataset.title||'Video';
    var f=document.createElement('iframe');
    f.src='https://www.youtube-nocookie.com/embed/'+vid+'?autoplay=1';
    f.title=title;f.allow='accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';f.allowFullscreen=true;
    t.replaceWith(f);
  });
});

// Round 69 (L-7) -- the Shot on wiring lived here and is removed: no page
// carries such a video element any more (grep: 0 files), so it was dead
// code. The video-thumb facade above is KEPT: it is live on explore.html
// (11 buttons with data-vid).
// Round 21 -- NATIVE-RES CHUNK LOADER (top-level, so the hero loader AND
// the detail-hero loader both use it): each film is split into <=2.8MB
// part files (assets/<kind>/<key>-p<N>.js, push limit) holding
// window.__AK_FILM_PARTS['<key>-hero'|'...-detail'][i] base64 pieces.
// Parts load sequentially and are assembled into one base64 string;
// `done` gets it, `fail` runs if any part is missing/broken.
function akLoadFilm(key,kind,parts,base,done,fail){
  var idx=0;
  (function next(){
    if(idx>=parts){
      var P=(window.__AK_FILM_PARTS||{})[key+'-'+kind]||{},b='';
      for(var i=0;i<parts;i++){b+=P[i]||'';}
      if(b){done(b);}else{fail();}
      return;
    }
    var s=document.createElement('script');
    s.src=base+key+'-p'+(idx+1)+'.js';
    idx++;
    s.onload=next;
    s.onerror=function(){fail();};
    document.head.appendChild(s);
  })();
}
// Round 21 -- NATIVE-RES DETAIL HEROES: each product page's
// <video class="detail-hero-video" data-film="..."> gets its native-res film from
// the chunk files; the poster shows until the film plays. The assets base
// is derived from this script's own src, so it works from any page depth.
(function(){
  var vids=document.querySelectorAll('video.detail-hero-video[data-film]');
  if(!vids.length)return;
  var parts={air3s:2,mavic3pro:5,mini3pro:2,mini4pro:5}; // Round 21 native-res detail parts (manifest)
  var base='assets/';
  var ss=document.getElementsByTagName('script');
  for(var i=0;i<ss.length;i++){var s=ss[i].getAttribute('src')||'';if(s.indexOf('site.js')>=0){base=s.slice(0,s.lastIndexOf('/')+1);break;}}
  vids.forEach(function(v){
    var key=v.getAttribute('data-film');
    akLoadFilm(key,'detail',parts[key]||1,base+'detail-film/',function(b64){
      try{
        var bin=atob(b64),arr=new Uint8Array(bin.length);
        for(var j=0;j<bin.length;j++){arr[j]=bin.charCodeAt(j);}
        v.src=URL.createObjectURL(new Blob([arr],{type:'video/mp4'}));
        v.addEventListener('playing',function(){v.classList.add('playing');});
        var p=v.play();if(p&&p.catch){p.catch(function(){});}
      }catch(_){}
    },function(){});
  });
})();
// category filter + sort
var grid=document.getElementById('catGrid');
if(grid){
  var brandSel=document.getElementById('brandFilter'),sortSel=document.getElementById('sortSel'),countEl=document.getElementById('resultCount');
  var kids=Array.prototype.slice.call(grid.children),heads=Array.prototype.slice.call(grid.querySelectorAll('.group-head')),groupNav=document.getElementById('groupNav');
  function applyFilter(){
    var cards=kids.filter(function(c){return c.classList.contains('card');});
    var b=brandSel?brandSel.value:'';
    var visible=cards.filter(function(c){var ok=!b||c.dataset.brand===b;c.style.display=ok?'':'none';return ok;});
    var s=sortSel?sortSel.value:'featured';
    // 'featured' keeps the generator's order (drones are flagship-first
    // like DJI); any other value re-sorts the visible cards.
    if(s!=='featured')visible.sort(function(a,c){
      if(s==='name-asc')return a.dataset.name.localeCompare(c.dataset.name);
      if(s==='name-desc')return c.dataset.name.localeCompare(a.dataset.name);
      if(s==='price-asc'){var pa=parseFloat(a.dataset.price)||Infinity,pb=parseFloat(c.dataset.price)||Infinity;return pa-pb;}
      if(s==='price-desc'){var pa=parseFloat(a.dataset.price)||0,pb=parseFloat(c.dataset.price)||0;return pb-pa;}
      return 0;
    });
    // 'featured' puts every range back in its place under its heading
    var ranged=s==='featured';
    grid.classList.toggle('flat',!ranged||!!b);
    (ranged?kids:visible).forEach(function(c){grid.appendChild(c);});
    heads.forEach(function(h){
      var left=visible.filter(function(c){return c.dataset.group===h.dataset.group;}).length;
      h.style.display=ranged&&left?'':'none';
    });
    if(groupNav)groupNav.style.display=ranged&&!b?'':'none';
    if(countEl)countEl.textContent=visible.length+' product'+(visible.length===1?'':'s');
  }
  if(brandSel)brandSel.addEventListener('change',applyFilter);
  if(sortSel)sortSel.addEventListener('change',applyFilter);
  applyFilter();
}
// hero carousel: DJI's official YouTube films, ~5s autoplay, crossfade,
// fixed 4-tab list (one tab per slide, static names); click a tab name to
// jump; pause on real mouse hover only — touch never pauses (see below).
var hc=document.getElementById('heroCarousel');
if(hc){
  var hSlides=Array.prototype.slice.call(hc.querySelectorAll('.hero-slide'));
  var hList=hc.querySelectorAll('.hero-list button');
  var hIdx=0,hTimer=null,hLastGo=Date.now(),hPending=-1;
  // Round 50 -- PROGRESSIVE MP4s: the films are real files now
  // (assets/videos/<key>.mp4 -- the original masters, no re-encode,
  // faststart moov-first). A <video src> starts playing after a few
  // hundred KB buffer instead of waiting for the whole 2.5-7MB base64
  // download + decode, so the hero moves on a slow phone connection.
  // (The base64 chunks are why the hero NEVER started on the boss's
  // phone: the video stayed opacity:0 until 'playing', and 'playing'
  // could not fire until every chunk had downloaded.) The DJI poster
  // stays the cover until a video really plays (hero-film-on fires on
  // the video 'playing' event, never on a timer). Reduced-motion users
  // get the poster still. The base is derived from this script's own
  // src (same trick as the detail loader) so the URL works from any
  // page depth; on the homepage it is simply assets/videos/<key>.mp4.
  var hReduced=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Round 21 -- NATIVE RES serves every screen: one film per product at
  // its native resolution (2560x1440; Mini 3 Pro 1920x1080). Round 20's
  // 3840 "4K" files were upscales of these same masters, so native is the
  // same picture ~35% lighter and starts sooner on slow connections.
  var hVideos={};   // slide index -> <video> element
  window.__akHeroVideos=hVideos; // debug handle: harness reads state via this
  var hAssetsBase='assets/';
  (function(){var ss=document.getElementsByTagName('script');for(var i=0;i<ss.length;i++){var s=ss[i].getAttribute('src')||'';if(s.indexOf('site.js')>=0){hAssetsBase=s.slice(0,s.lastIndexOf('/')+1);break;}}})();
  function hFilmUrl(key){
    return hAssetsBase+'videos/'+key+'.mp4';
  }
  window.__akFilmUrl=hFilmUrl; // Round 14: Shot on cards share the hero films' URLs.
  function hPlayVideo(j){
    var v=hVideos[j];if(!v)return;
    if(v.readyState>=2){var p=v.play();if(p&&p.catch){p.catch(function(){});}}
  }
  // Round 13 -- CAROUSEL WAITS FOR FILMS: on a slow connection the 5s
  // timer used to advance to a slide whose film had not arrived yet, so
  // the hero sat on a poster still. A slide is "ready" only when its
  // video exists, has data (readyState>=2) and is actually playing.
  // The timer advances ONLY to a ready slide; otherwise it stays on the
  // current (playing, looping) slide, so the hero ALWAYS shows motion,
  // never a poster. Reduced-motion users get posters by design, so every
  // slide counts as ready for them. If a film script fails to load, its
  // slide also counts as ready (poster fallback) so one dead film can
  // never freeze the carousel.
  var hFilmFailed={};
  function hReady(j){
    if(hReduced)return true;
    var v=hVideos[j];
    if(v)return v.readyState>=2&&!v.paused;
    return !!hFilmFailed[hSlides[j].dataset.film];
  }
  // Called whenever a video starts playing or a film lands: if a manual
  // jump is waiting on that slide, go there; else, if the next slide is
  // ready and the current slide has already shown for a full 5s, advance
  // now instead of waiting for the next timer tick.
  function hMaybeAdvance(){
    if(hPending>=0){
      if(hReady(hPending)){var p=hPending;hPending=-1;hGo(p);hStart();}
      return;
    }
    var nxt=(hIdx+1)%hSlides.length;
    if(hReady(nxt)&&Date.now()-hLastGo>=5000){hGo(nxt);}
  }
  function hWireVideo(j){
    if(hVideos[j]||hReduced)return;
    var s=hSlides[j],key=s.dataset.film,url=hFilmUrl(key);
    if(!url)return;
    var v=document.createElement('video');
    v.className='hero-video';
    v.muted=true;v.loop=true;v.playsInline=true;v.preload='auto';v.autoplay=true;
    v.setAttribute('aria-hidden','true');
    v.addEventListener('playing',function(){s.classList.add('hero-film-on');hLoadBelowfoldImages();hMaybeAdvance();});
    v.addEventListener('canplay',function(){if(j===hIdx||j===(hIdx+1)%hSlides.length){hPlayVideo(j);}});
    // Insert BEFORE the overlay/text so the video sits under them
    // (z-index 0, same as the poster) and never covers the copy.
    var ov=s.querySelector('.hero-overlay');
    if(ov){s.insertBefore(v,ov);}else{s.appendChild(v);}
    v.src=url;
    hVideos[j]=v;
    if(j===hIdx){hPlayVideo(j);}
  }
  // Round 50 -- with progressive MP4s there is no film script to wait
  // for: a film is "arrived" the moment its URL is known. Wiring stays
  // lazy (hFilm wires only the current + next slide) so a slow pipe is
  // never split four ways at once.
  window.__heroFilmArrived=function(key){
    hFilm();
    hMaybeAdvance();
  };
  function hFilm(){
    hSlides.forEach(function(s,j){
      var keep=(j===hIdx)||(j===(hIdx+1)%hSlides.length)||(j===hPending); // Round 68: a pending manual jump's film stays wired/playing too
      if(keep&&!hReduced){
        hWireVideo(j);
        var v=hVideos[j];
        // Round 13: PRE-ROLL -- play the next slide's video too (it is
        // hidden, non-active slides are opacity:0, so this is invisible)
        // so it is already playing when the carousel advances to it.
        if(v){hPlayVideo(j);}
      }else{
        var v2=hVideos[j];
        if(v2){v2.pause();}
        s.classList.remove('hero-film-on');
      }
    });
  }
  function hGo(i){
    hIdx=(i+hSlides.length)%hSlides.length;
    hLastGo=Date.now();
    hSlides.forEach(function(s,j){s.classList.toggle('active',j===hIdx);});
    // Round 34 -- FIXED hero tabs: one button per slide, static names +
    // data-go in the markup. hGo only marks which tab is current; it never
    // rewrites a tab's text or target, so a label can never slide under the
    // cursor and a click can never land on the wrong slide.
    hList.forEach(function(b,j){b.classList.toggle('current',j===hIdx);b.setAttribute('aria-selected',j===hIdx?'true':'false');});
    hFilm();
  }
  // Round 50 -- the queue is kept (active slide first, then the next)
  // and a manual jump still moves its film to the FRONT (hQueueFilmFirst),
  // but nothing is downloaded here any more: the MP4 URL is known at
  // once, so each film is marked loaded in turn and the <video> elements
  // are wired lazily by hFilm (current + next slide only).
  var hFilmQueue=[],hFilmLoading=null,hFilmLoaded={};
  function hQueueFilm(key){
    if(!key||hFilmLoaded[key]||hFilmLoading===key||hFilmQueue.indexOf(key)>=0)return;
    hFilmQueue.push(key);
  }
  function hQueueFilmFirst(key){
    if(!key||hFilmLoaded[key]||hFilmLoading===key)return;
    var ix=hFilmQueue.indexOf(key);
    if(ix>=0)hFilmQueue.splice(ix,1);
    hFilmQueue.unshift(key);
  }
  window.__heroFilmFailed=function(key){hFilmFailed[key]=1;hMaybeAdvance();};
  // Round 50 -- no base64 download any more: the film URL is known
  // immediately, so a film is "loaded" the moment its turn comes.
  // Below-fold images are NOT released here any more (they used to wait
  // for all films to land); they load on first hero motion instead
  // (see the 'playing' listener) or on first scroll, so the hero
  // keeps the slow pipe first. Reduced-motion users never play a
  // film, so their below-fold images load at once.
  function hLoadNextFilm(){
    if(hFilmLoading)return;
    var key=hFilmQueue.shift();
    if(!key)return;
    hFilmLoading=key;
    hFilmLoaded[key]=1;hFilmLoading=null;
    if(window.__heroFilmArrived)window.__heroFilmArrived(key);
    if(hReduced){hLoadBelowfoldImages();}
    hLoadNextFilm();
  }
  (function(){
    var order=[];
    [hIdx,(hIdx+1)%hSlides.length].forEach(function(j){var k=hSlides[j].dataset.film;if(k)order.push(k);});
    ['air3s','mavic3pro','mini3pro','mini4pro'].forEach(function(k){if(order.indexOf(k)<0)order.push(k);});
    order.forEach(function(k){hQueueFilm(k);});
    hLoadNextFilm();
  })();
  // Round 13 -- BELOW-FOLD IMAGES: the 10 product/feature/field-tile photos
  // used to be inline base64 in index.html (1.55MB), so the browser had to
  // download them before it could reach site.js and start the hero films
  // (first motion ~58s on Slow 3G even with the films shrunk). They now
  // live in assets/belowfold-images.js and load only AFTER the hero films
  // are all in -- or when the user scrolls toward them -- so the hero gets
  // the slow pipe first. The tiles show a dark placeholder until then.
  var hBfLoaded=false;
  function hLoadBelowfoldImages(){
    if(hBfLoaded)return;hBfLoaded=true;
    var sc=document.createElement('script');
    sc.src='assets/belowfold-images.js';
    document.head.appendChild(sc);
  }
  function hFilmsDone(){
    var keys=['air3s','mavic3pro','mini3pro','mini4pro'];
    for(var i=0;i<keys.length;i++){if(!hFilmLoaded[keys[i]]&&!hFilmFailed[keys[i]])return false;}
    return true;
  }
  window.addEventListener('scroll',function(){hLoadBelowfoldImages();},{once:true,passive:true});
  // Round 13: the 5s timer advances ONLY to a film-ready slide; if the
  // next film has not arrived yet it stays on the current (playing)
  // slide and tries again on the next tick -- the hero never shows a
  // poster after the first motion.
  // Round 68 -- a pending manual jump owns the next advance: autoplay
  // must never jump PAST the slide the user asked for (it used to:
  // Previous from slide 1 landed on slide 2).
  function hTryAdvance(){
    if(hPending>=0){
      if(hReady(hPending)){var p=hPending;hPending=-1;hGo(p);}
      else{hFilm();}
      return;
    }
    var nxt=(hIdx+1)%hSlides.length;
    if(hReady(nxt)){hGo(nxt);}
    else{hFilm();}
  }
  function hStart(){hStop();hTimer=setInterval(function(){hTryAdvance();},5000);}
  function hStop(){if(hTimer){clearInterval(hTimer);hTimer=null;}}
  // Manual navigation: switch AT ONCE (poster until the film plays; a
  // stall is not acceptable). The old code only queued the jump and
  // waited for the target film to play, but hFilm() wired only the
  // current + next slides, so a jump to any other slide could never
  // resolve on its own and autoplay could jump past it. Wiring +
  // playing the target first means hReady can become true; the slide
  // itself switches immediately, and hStart() keeps autoplay running
  // from the new slide.
  function hRequestGo(i){
    var t=(i+hSlides.length)%hSlides.length;
    if(t===hIdx){hStart();return;}
    hPending=-1;
    if(!hReduced){hWireVideo(t);hPlayVideo(t);}
    hGo(t);hStart();
  }
  hList.forEach(function(b){b.addEventListener('click',function(){hRequestGo(parseInt(b.dataset.go,10));});});
  hc.querySelectorAll('.hero-arrow').forEach(function(a){a.addEventListener('click',function(){hRequestGo(hIdx+parseInt(a.dataset.dir,10));});});
  // Pause ONLY on a real mouse hover. On touch screens a tap fires an
  // emulated mouseenter with no matching mouseleave, which used to stop
  // the autoplay forever after the first tap on the hero.
  function hHover(e){if(e.pointerType==='mouse'){hStop();}}
  function hUnhover(e){if(e.pointerType==='mouse'){hStart();}}
  hc.addEventListener('pointerenter',hHover);
  hc.addEventListener('pointerleave',hUnhover);
  // Safety net: any touch end or scroll restarts autoplay, so a stray
  // pause can never freeze the hero on a phone.
  hc.addEventListener('touchend',hStart,{passive:true});
  window.addEventListener('scroll',function(){if(!hTimer){hStart();}},{passive:true});
  document.addEventListener('visibilitychange',function(){if(document.hidden){hStop();}else{hStart();hFilm();}});
  hGo(0);hStart();
  // Round 20 -- hero parallax (CGI feel): the playing film drifts down
  // slower than the page scroll. Only the film (it has no CSS animation);
  // the poster keeps its kb-zoom and sits behind, so no gap ever shows.
  // Reduced-motion: off.
  if(!hReduced){
    var hParTicking=false;
    function hParallax(){
      hParTicking=false;
      var y=window.scrollY||0;
      var off=y>330?40:Math.round(y*0.12);
      var vs=hc.querySelectorAll('video.hero-video');
      for(var i=0;i<vs.length;i++){vs[i].style.transform='translateY('+off+'px)';}
    }
    window.addEventListener('scroll',function(){if(!hParTicking){hParTicking=true;requestAnimationFrame(hParallax);}},{passive:true});
  }
}
// films carousel: FULL-BLEED films (DJI "Shot on"), ‹ › arrows at
// mid-height on the video edges, dash indicators below.
var fc=document.getElementById('filmsCarousel');
if(fc){
  var fTrack=fc.querySelector('.films-track');
  var fCards=Array.prototype.slice.call(fTrack.querySelectorAll('.video-card'));
  var fIdx=0;
  var fDotsWrap=document.createElement('div');
  fDotsWrap.className='films-dots';
  fCards.forEach(function(c,i){var d=document.createElement('button');d.type='button';d.setAttribute('aria-label','Go to film '+(i+1));d.addEventListener('click',function(){fGo(i);});fDotsWrap.appendChild(d);});
  fc.appendChild(fDotsWrap);
  var fDots=Array.prototype.slice.call(fDotsWrap.querySelectorAll('button'));
  // Round 20 -- films FULL-BLEED (DJI): each film fills the whole
  // carousel width, no peeking side cards; the track slides by exactly
  // one card width.
  // Round 34 -- percentage translate: each film is exactly 100% of the
  // carousel width, so -100% per index can never leave a sliver of the
  // next film peeking through (measured px could, on fractional widths).
  function fLayout(){
    fTrack.style.transform='translateX('+(-fIdx*100)+'%)';
  }
  function fGo(i){fIdx=(i+fCards.length)%fCards.length;fLayout();fDots.forEach(function(d,j){d.classList.toggle('active',j===fIdx);});}
  fc.querySelector('.films-arrow.prev').addEventListener('click',function(){fGo(fIdx-1);});
  fc.querySelector('.films-arrow.next').addEventListener('click',function(){fGo(fIdx+1);});
  window.addEventListener('resize',fLayout);
  fLayout();
}
// back-to-top button
var toTop=document.getElementById('toTop');
if(toTop){
  window.addEventListener('scroll',function(){toTop.classList.toggle('show',window.scrollY>600);},{passive:true});
  toTop.addEventListener('click',function(){window.scrollTo({top:0,behavior:'smooth'});});
}
// compare: add from product pages
document.querySelectorAll('[data-compare]').forEach(function(b){
  b.addEventListener('click',function(){
    var slug=b.dataset.compare, list=[];
    try{list=JSON.parse(localStorage.getItem('akCompare')||'[]');}catch(e){list=[];}
    if(list.indexOf(slug)===-1){if(list.length>=3){alert('Compare holds up to 3 products. Remove one on the Compare page first.');return;}list.push(slug);localStorage.setItem('akCompare',JSON.stringify(list));}
    b.textContent='Added to compare';
  });
});

// Round 23 -- YouTube hero fallback: the 8 detail pages with a YouTube
// iframe hero (agras, air-3, avata-2, matrice-30t, mini-2, mini-3,
// mini-5-pro, neo) show a dead grey error surface when youtube.com is
// unreachable -- YouTube is blocked on the boss's own network, so the
// hero looks dead to him. Probe the video's thumbnail (same i.ytimg.com
// host the film facades already use); on error/timeout hide the iframe
// and let the bg photo show with Ken Burns, so the hero stays alive.
// On a network where YouTube loads, nothing changes.
(function(){
  var frames=document.querySelectorAll('iframe.detail-hero-yt');
  if(!frames.length)return;
  frames.forEach(function(f){
    var m=(f.src||'').match(/\/embed\/([A-Za-z0-9_-]{6,})/);
    if(!m)return;
    var hero=f.closest('.detail-hero');
    if(!hero)return;
    var done=false,img=new Image(),t=setTimeout(fail,4000);
    function fail(){if(done)return;done=true;hero.classList.add('yt-dead');hero.classList.add('kenburns');}
    img.onload=function(){if(done)return;done=true;clearTimeout(t);};
    img.onerror=fail;
    img.src='https://i.ytimg.com/vi/'+m[1]+'/hqdefault.jpg';
  });
})();

// Round 29 -- DJI-Store buy layout (product pages only): gallery thumbs,
// video tab, variant cards, quantity stepper, WhatsApp order link.
(function(){
  var buy=document.querySelector('.buy'); if(!buy) return;
  var mainImg=buy.querySelector('.buy-main-img');
  var film=buy.querySelector('.buy-film');
  var thumbs=Array.prototype.slice.call(buy.querySelectorAll('.buy-thumb'));
  function setActive(btn){thumbs.forEach(function(t){t.classList.toggle('is-active',t===btn);});}
  function showPhoto(btn){
    if(film){film.hidden=true;if(film.tagName==='VIDEO'){film.pause();}}
    if(mainImg){mainImg.hidden=false;mainImg.src=btn.getAttribute('data-src');}
    setActive(btn);
  }
  function showVideo(btn){
    if(!film)return;
    if(mainImg){mainImg.hidden=true;}
    film.hidden=false;
    if(film.tagName==='VIDEO'){var p=film.play();if(p&&p.catch){p.catch(function(){});}}
    setActive(btn);
  }
  thumbs.forEach(function(t){
    t.addEventListener('click',function(){
      if(t.getAttribute('data-kind')==='video'){showVideo(t);}else{showPhoto(t);}
    });
  });
  var orderLink=document.getElementById('waOrder');
  var qtyEl=document.getElementById('buyQty');
  var productName=buy.getAttribute('data-name')||'';
  var productPrice=buy.getAttribute('data-price')||'';
  function orderText(){
    var qty=qtyEl?parseInt(qtyEl.textContent,10)||1:1;
    var v=buy.querySelector('.buy-variant.is-active');
    var variant=v?v.getAttribute('data-variant'):'';
    var msg='Assalam-o-Alaikum! I would like to order '+productName;
    if(variant){msg+=' — '+variant;}
    msg+='. Quantity: '+qty+'.';
    if(productPrice){msg+=' Price: '+productPrice+'.';}
    msg+=' Please confirm the price, availability and delivery.';
    return msg;
  }
  function refreshOrder(){
    if(orderLink){orderLink.href='https://wa.me/923067000682?text='+encodeURIComponent(orderText());}
  }
  var variants=Array.prototype.slice.call(buy.querySelectorAll('.buy-variant'));
  variants.forEach(function(v){
    v.addEventListener('click',function(){
      variants.forEach(function(x){x.classList.toggle('is-active',x===v);});
      refreshOrder();
    });
  });
  var minus=document.getElementById('qtyMinus'),plus=document.getElementById('qtyPlus');
  function setQty(n){n=Math.max(1,Math.min(99,n));if(qtyEl){qtyEl.textContent=String(n);}refreshOrder();}
  if(minus){minus.addEventListener('click',function(){setQty((parseInt(qtyEl.textContent,10)||1)-1);});}
  if(plus){plus.addEventListener('click',function(){setQty((parseInt(qtyEl.textContent,10)||1)+1);});}
  refreshOrder();
})();

// ===== Bag: remembers chosen products on this device and takes every Order button to order.html =====
// Only product codes and quantities are kept. The WhatsApp link stays on every button, so ordering still works without this script.
(function(){
  var KEY='akBag',me=document.querySelector('script[src*="assets/site.js"]');
  if(!me)return;
  var ROOT=me.getAttribute('src').split('assets/site.js')[0];
  function read(){
    try{
      var a=JSON.parse(localStorage.getItem(KEY)||'[]');
      return (Array.isArray(a)?a:[]).filter(function(x){return x&&/^[a-z0-9-]{2,90}$/.test(x.s)&&x.q>=1;}).map(function(x){return {s:x.s,q:Math.min(99,Math.floor(x.q))};});
    }catch(e){return [];}
  }
  function write(a){try{localStorage.setItem(KEY,JSON.stringify(a));}catch(e){return false;}paint();return true;}
  function count(){return read().reduce(function(n,x){return n+x.q;},0);}
  function add(s,q){
    var a=read(),f=a.filter(function(x){return x.s===s;})[0];
    if(f)f.q=Math.min(99,f.q+(q||1));else a.push({s:s,q:q||1});
    return write(a);
  }
  function has(s){return read().some(function(x){return x.s===s;});}
  window.AKBag={read:read,write:write,add:add,has:has,count:count};

  // bag in the header
  var link=null;
  var bar=document.querySelector('.header-inner');
  if(bar){
    link=document.createElement('a');link.className='bag-link';link.href=ROOT+'order.html';
    link.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M5.2 8.5h13.6l1 11.2a1.2 1.2 0 0 1-1.2 1.3H5.4a1.2 1.2 0 0 1-1.2-1.3z"/><path d="M8.6 11V7.4a3.4 3.4 0 0 1 6.8 0V11"/></svg><span class="bag-n"></span>';
    bar.appendChild(link);
  }
  function paint(){
    if(!link)return;
    var n=count();link.querySelector('.bag-n').textContent=n?(n>99?'99+':n):'';
    link.setAttribute('aria-label',n?'Your order, '+n+(n===1?' product':' products'):'Your order, empty');
  }
  paint();
  window.addEventListener('storage',function(e){if(e.key===KEY)paint();});
  window.addEventListener('pageshow',paint);

  // small message after "Add to bag"
  var toast=null,timer=0;
  function say(name,pic){
    if(!toast){toast=document.createElement('div');toast.className='bag-toast';toast.setAttribute('role','status');document.body.appendChild(toast);}
    toast.textContent='';
    if(pic){var i=document.createElement('img');i.src=pic;i.alt='';toast.appendChild(i);}
    var p=document.createElement('p'),b=document.createElement('b'),s=document.createElement('span');b.textContent=name;s.textContent='Added to your order';p.appendChild(b);p.appendChild(s);toast.appendChild(p);
    var a=document.createElement('a');a.href=ROOT+'order.html';a.textContent='View order';toast.appendChild(a);
    void toast.offsetWidth;toast.classList.add('on');clearTimeout(timer);timer=setTimeout(function(){toast.classList.remove('on');},5200);
  }

  // which product does this button belong to?
  function slugOf(el){
    var m=location.pathname.match(/\/products\/([a-z0-9-]+)(?:\.html)?$/);
    if(m&&el.closest('.ak-detail,.pp-bar')&&!el.closest('.ak-related'))return m[1];
    var box=el.closest('.hx-big,.hx-tile,.hero-slide,.card,.scard'),a=box&&box.querySelector('a[href*="products/"]');
    m=a&&a.getAttribute('href').match(/products\/([a-z0-9-]+)\.html/);
    return m?m[1]:'';
  }
  document.addEventListener('click',function(e){
    if(!e.target.closest)return;
    var plus=e.target.closest('[data-add]');
    if(plus){
      var s=slugOf(plus)||plus.getAttribute('data-add');
      if(add(s)){var d=document.querySelector('.ak-detail h1'),g=document.getElementById('mainImg');say(d?d.textContent.trim():'Product',g?ROOT+'assets/photos/s/'+s+'.jpg':'');}
      else location.href=ROOT+'order.html';
      return;
    }
    if(e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
    var go=e.target.closest('.d-info-col .wa-btn,.pp-bar-go,.hx-links .hx-btn.line[href*="wa.me"],.hero-cta a[href*="wa.me"]');
    if(!go)return;
    var slug=slugOf(go);
    if(!slug||!(has(slug)||add(slug)))return;
    e.preventDefault();location.href=ROOT+'order.html';
  });
})();
// ===== Bag end =====
