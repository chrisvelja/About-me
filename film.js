(function(){
'use strict';
// IMDb ID, original title, US theatrical release, director, TMDB poster, tint, optional type.
const library = [
  ["tt0068646","The Godfather","1972-03-24","Francis Ford Coppola","3bhkrj58Vtu7enYsRolD1fZdja1","#151310"],
  ["tt0071562","The Godfather Part II","1974-12-20","Francis Ford Coppola","hek3koDUyRQk7FIhPXsa6mT2Zc3","#201d19"],
  ["tt0086250","Scarface","1983-12-09","Brian De Palma","iQ5ztdjvteGeboxtmRdXEChJOHh","#cac5bf"],
  ["tt0099674","The Godfather Part III","1990-12-25","Francis Ford Coppola","lm3pQ2QoQ16pextRsmnUbG2onES","#211c15"],
  ["tt0105323","Scent of a Woman","1992-12-23","Martin Brest","j4fDIiv0N78Sfp9Wn0BaYzbIj1B","#d5c6ad"],
  ["tt0110912","Pulp Fiction","1994-10-14","Quentin Tarantino","d5iIlFn5s0ImszYzBPb8JPIfbXD","#812319"],
  ["tt0118971","The Devil’s Advocate","1997-10-17","Taylor Hackford","5ZzBGpxy55OQzHxKVY11IpY6a0o","#8c3123"],
  ["tt0119217","Good Will Hunting","1997-12-05","Gus Van Sant","bABCBKYBK7A5G1x0FzoeoNfuj2","#c59a7a"],
  ["tt0120815","Saving Private Ryan","1998-07-24","Steven Spielberg","uqx37cS8cpHg8U35f9U5IBlrCV3","#807962"],
  ["tt0145487","Spider-Man","2002-05-03","Sam Raimi","gh4cZbhZxyTbgxQPxD0dOudNPTn","#962e23"],
  ["tt0258463","The Bourne Identity","2002-06-14","Doug Liman","aP8swke3gmowbkfZ6lmNidu0y9p","#505d74"],
  ["tt0266697","Kill Bill: Vol. 1","2003-10-10","Quentin Tarantino","v7TaX8kXMXs5yFFGR41guUDNcnB","#edb311"],
  ["tt0378194","Kill Bill: Vol. 2","2004-04-16","Quentin Tarantino","2yhg0mZQMhDyvUQ4rG1IZ4oIA8L","#a91c1c"],
  ["tt0316654","Spider-Man 2","2004-06-30","Sam Raimi","aGuvNAaaZuWXYQQ6N2v7DeuP6mB","#975334"],
  ["tt0372183","The Bourne Supremacy","2004-07-23","Paul Greengrass","g09UIYfShY8uWGMGP3HkvWp8L8n","#35404d"],
  ["tt0372784","Batman Begins","2005-06-15","Christopher Nolan","4MpN4kIEqUjW8OPtOQJXlTdHiJV","#6e5e47"],
  ["tt0413300","Spider-Man 3","2007-05-04","Sam Raimi","qFmwhVUoUSXjkKRmca5yGDEXBIj","#354659"],
  ["tt0440963","The Bourne Ultimatum","2007-08-03","Paul Greengrass","15rMz5MRXFp7CP4VxhjYw4y0FUn","#657982"],
  ["tt0468569","The Dark Knight","2008-07-18","Christopher Nolan","qJ2tW6WMUDux911r6m7haRef0WH","#253f50"],
  ["tt1119646","The Hangover","2009-06-05","Todd Phillips","uluhlXubGu1VxU63X9VHCLWDAYP","#b98954"],
  ["tt0361748","Inglourious Basterds","2009-08-21","Quentin Tarantino","7sfbEnaARXDDhKm0CZ7D7uc2sbo","#ae6143"],
  ["tt1375666","Inception","2010-07-16","Christopher Nolan","oYuLEt3zVCKq57qu2F8dT7NIa6f","#304e63"],
  ["tt1411697","The Hangover Part II","2011-05-26","Todd Phillips","jrP9zmdSUpOzzUXpEqPqg3dryUr","#ba9443"],
  ["tt0948470","The Amazing Spider-Man","2012-07-03","Marc Webb","jexoNYnPd6vVrmygwF6QZmWPFdu","#37404e"],
  ["tt1345836","The Dark Knight Rises","2012-07-20","Christopher Nolan","hr0L2aueqlP2BYUblTTjmtn0hw4","#252420"],
  ["tt1853728","Django Unchained","2012-12-25","Quentin Tarantino","7oWY8VDWW7thTzWh3OKYRkWUlD5","#b33328"],
  ["tt1951261","The Hangover Part III","2013-05-23","Todd Phillips","vtxuPWkdllLNLVyGjKYa267ntuH","#735444"],
  ["tt1872181","The Amazing Spider-Man 2","2014-05-02","Marc Webb","dGjoPttcbKR5VWg1jQuNFB247KL","#3a526a"],
  ["tt0816692","Interstellar","2014-11-05","Christopher Nolan","gEU2QniE6E77NI6lCU6MxlNBvIx","#becbd3"],
  ["tt3659388","The Martian","2015-10-02","Ridley Scott","5BHuvQ6p9kfc091Z8RiFNhCwL4b","#bd713a"],
  ["tt2119532","Hacksaw Ridge","2016-11-04","Mel Gibson","jhWbYeUNOA5zAb6ufK6pXQFXqTX","#625a49"],
  ["tt3783958","La La Land","2016-12-09","Damien Chazelle","uDO8zWDhfWwoFdKS4fzkUJt0Rf0","#322762"],
  ["tt2250912","Spider-Man: Homecoming","2017-07-07","Jon Watts","c24sv2weTHPsmDa7jEMN0m2P3RT","#47749b"],
  ["tt6320628","Spider-Man: Far From Home","2019-07-02","Jon Watts","4q2NNj4S5dG2RLF9CpXsej7yXl","#93352c"],
  ["tt6723592","Tenet","2020-09-03","Christopher Nolan","aCIFMriQh8rvhxpN1IWGgvH0Tlg","#598197"],
  ["tt10872600","Spider-Man: No Way Home","2021-12-17","Jon Watts","1g0dhYtq4irTY1GPXvft6k4YLjm","#564d75"],
  ["tt15398776","Oppenheimer","2023-07-21","Christopher Nolan","8Gxv8gSFCU0XGDykEGv7zR1n2ua","#ae5524"],
  ["tt22084616","Spider-Man: Brand New Day","2026-07-31","Destin Daniel Cretton","bjiS5ipwxb9JFy3XRRN4OAilSeX","#972f2d"]
].map(([id,title,release,maker,poster,tint,kind='film'])=>({
  id,title,release,year:Number(release.slice(0,4)),maker,poster,tint,kind
})).sort((a,b)=>a.release.localeCompare(b.release));

// One frame per title. Position spans the available travel from first to last.
const page = document.getElementById('page-film');
if (!page) return;
const $ = selector => page.querySelector(selector);
const stage = $('.cinema-stage'), stock = $('.cinema-stock'), strip = $('.cinema-strip');
const falloff = $('.cinema-falloff');
const spool = $('.cinema-mechanism'), wheel = $('.film-spool');
const slate = $('.cinema-slate-position'), stick = $('.film-stick');
const now = $('.cinema-current'), byline = $('.cinema-byline');
const play = $('.cinema-toggle'), replay = $('.cinema-repeat');
const detail = $('.cinema-detail'), art = $('.cinema-art');
const buttons = Array.from(page.querySelectorAll('[data-kind]'));
const portrait = matchMedia('(max-width:700px), (pointer:coarse) and (max-width:960px) and (orientation:landscape)');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (x,min,max) => Math.max(min, Math.min(max,x));
const range = (x,a,b) => clamp((x-a)/(b-a),0,1);
const smooth = t => t*t*(3-2*t);
const out = t => 1-Math.pow(1-t,3);
const units = n => n.toFixed(3)+'px';
const translate = (x,y) => 'translate3d('+units(x)+','+units(y)+',0)';
const two = n => String(n).padStart(2,'0');
const typeName = movie => movie.kind==='tv' ? 'TV series' : 'Film';
const hasSeries=library.some(m=>m.kind==='tv');
$('.cinema-kinds').hidden=!(hasSeries && library.some(m=>m.kind==='film'));
const dateFormat = new Intl.DateTimeFormat('en-GB',{day:'numeric', month:'long',year:'numeric',timeZone:'UTC'});
let catalogue=library, active=false, vertical=false, paused=reduced.matches;
let width,height,extent,pitch,step,diameter,phase=0,spin=0,current=-1,raf=0,prev=0;
let opening=-1, drag=null, speed=0, resumeAt=0, stopped=false, mounted=null;
function setPoster(img,movie) {
  const url=size=>'https://image.tmdb.org/t/p/'+size+'/'+movie.poster+'.jpg';
  img.referrerPolicy='no-referrer';
  img.onerror=()=>{
    img.onerror=()=>{
      img.onerror=null;
      const label=document.createElement('span');
      label.className='cinema-unavailable';
      label.textContent=movie.title;
      img.replaceWith(label);
    };
    img.src=url('w342');
  };
  img.src=url('w500');
}
function frame(movie,index) {
  const button = document.createElement('button');
  button.type='button';
  button.className='cinema-frame';
  button.tabIndex=-1;
  button.dataset.position=index;
  button.setAttribute('aria-haspopup','dialog');
  button.setAttribute('aria-label',movie.title+', '+typeName(movie)+', '+movie.year);
  button.style.setProperty('--tint',movie.tint);
  const number=two(index+1);
  button.innerHTML='<span class="cinema-edge cinema-edge-a" aria-hidden="true"><span class="cinema-mark"><i></i>'+
    '<span>CV &nbsp; 35MM</span><b>▸ '+number+'</b></span></span>'+
    '<span class="cinema-print"><img alt="" draggable="false"></span>'+
    '<span class="cinema-edge cinema-edge-b" aria-hidden="true"><span class="cinema-mark">'+
    '<b>'+number+'A ◂</b><span>'+typeName(movie)+' &nbsp; '+movie.year+'</span><i></i></span></span>';
  setPoster(button.querySelector('img'),movie);
  return button;
}
function measure() {
  if (!active) return;
  width=stage.clientWidth; height=stage.clientHeight;
  if (!width || !height) return;
  vertical=portrait.matches;
  extent=vertical ? height : width;
  const stockSize=vertical ? Math.min(width-32,Math.max(144,height*.485),368)
                           : Math.min(height*.92, Math.max(365,width*.545),566);
  const rail=Math.round(stockSize*(vertical ? .099 : .075));
  const gap=Math.max(4,Math.round(stockSize*.014));
  pitch=Math.round((stockSize-rail*2)*(vertical?1.5:2/3))+gap*2;
  diameter=Math.round(Math.min(width*.81,height*.85,440));
  // Align the outside edges of the two real posters with the viewport.
  const travel=Math.max(0,pitch*catalogue.length-extent);
  step=travel/Math.max(1,catalogue.length-1);
  const vars={'stock-h':stockSize, 'stock-w':stockSize, pitch, rail, gap, diameter,
              marks:Math.max(6,Math.floor(rail*.307)), vignette:diameter*.50};
  for (const [k,v] of Object.entries(vars)) stage.style.setProperty('--'+k,units(v));
  const spoolNote=vertical?'Swipe up or down. Tap for details.':'Drag to explore';
  $('.cinema-hint span').textContent=spoolNote;
  if(mounted!==catalogue){
    const first=catalogue[0].year, last=catalogue[catalogue.length-1].year;
    $('.cinema-period').textContent=first===last?String(first):first+' – '+last;
    strip.replaceChildren(...catalogue.map(frame));
    mounted=catalogue;
  }
  current=-1;
  draw();
  if (opening>=0) intro(opening); else rest();
  page.classList.add('cinema-ready');
}
function draw() {
  const next=Math.round(phase);
  const pos=-phase*step;
  strip.style.transform=vertical?translate(0,pos):translate(pos,0);
  if (opening<0 && !vertical) {
    placeReel(1);
    wheel.style.transform='rotate('+spin+'rad)';
  }
  if (next!==current) {
    current=next;
    const movie=catalogue[next];
    now.textContent=movie.title;
    byline.textContent=typeName(movie)+' · '+movie.year+'  ·  '+two(next+1)+' / '+two(catalogue.length);
    $('.cinema-now').setAttribute('aria-label','View details for '+movie.title);
  }
}
function feed(dx) {
  const last=catalogue.length-1, previous=phase;
  if(!step)return;
  phase=clamp(phase-dx/step,0,last);
  if(last-phase<1e-8) phase=last;
  if(phase<1e-8) phase=0;
  // The wheel only turns for travel actually made inside the strip.
  spin+=(previous-phase)*step/(diameter*.32);
  if(phase===last || (phase===0 && dx>0)){
    speed=0;
    stopped=true;
    updateButtons();
  } else if(previous===last) updateButtons();
  draw();
}
function updateButtons(){
  const label=phase===catalogue.length-1?'Play from start':paused||stopped?'Play reel':'Pause reel';
  play.classList.toggle('is-paused',paused||stopped);
  play.title=label;
  play.setAttribute('aria-label',label);
  replay.hidden=reduced.matches;
}
function placeReel(t,clearance=1-smooth(range(phase,0,1))){
  const s=1-(vertical ? .42 : .28)*t;
  // Keep the full first poster readable when the film is at its left limit.
  const x=vertical?0:(-width*.5-diameter*(.09+.35*clearance))*t;
  const y=vertical?(-height*.5-diameter*.34)*t:0;
  falloff.style.opacity=vertical?'1':String(1-.8*clearance);
  spool.style.transform='translate(-50%,-50%) '+translate(x,y)+' scale('+s+')';
}
function rest(){
  stage.classList.remove('is-opening');
  spool.hidden=vertical;
  spool.style.opacity='1';
  stock.style.transform='none';
  stock.style.visibility='visible';
  placeReel(1);
  wheel.style.transform='rotate('+spin+'rad)';
}
function finishIntro() {
  if (opening<0) return;
  opening=-1;
  resumeAt=performance.now()+680;
  rest();
}
function intro(ms){
  // The clap follows a hinge, with a damped rebound before the board exits left.
  const clap=range(ms,245,528), exit=smooth(range(ms,690,1170));
  const bounce=range(ms,528,695);
  const angle=-24*(1-clap*clap)-3.4*Math.sin(Math.PI*bounce)*(1-bounce);
  const lift=out(range(ms,0,290));
  stick.style.transform='rotate('+angle+'deg)';
  slate.style.opacity=String(Math.min(range(ms,0,130),1-range(ms,1000,1170)));
  slate.style.transform='translate(-50%,-50%) '+translate(-exit*(width*.61+226),32*(1-lift)-diameter*.073*clap+exit*12)+
    ' rotate('+(-4+4*clap-8*exit)+'deg) scale('+(.91+.09*lift)+')';
  const appear=out(range(ms,900,1300)),move=smooth(range(ms,1190,1840));
  const pull=out(range(ms,1590,2660));
  spool.hidden=false;
  spool.style.opacity=String(appear);
  placeReel(move,smooth(range(ms,1840,2540)));
  // Only spin the flange. Its outer shadow stays in the scene's lighting.
  spin=-2.3*(1-appear)+move*2.35+pull*extent/(diameter*.32);
  wheel.style.transform='perspective(1050px) rotateY('+(1-appear)*-58+'deg) rotate('+spin+'rad) scale('+(.5+.5*appear)+')';
  const offset=(pull-1)*(extent+3);
  stock.style.visibility=pull?'visible':'hidden';
  stock.style.transform=vertical?translate(0,offset):translate(offset,0);
  if (ms>=2660) finishIntro();
}
function startIntro(){
  drag=null; speed=0; stopped=false; phase=0; spin=0; prev=0;
  updateButtons();
  opening=reduced.matches?-1:0;
  stage.classList.toggle('is-opening',opening>=0);
  measure(); request();
}
function request(){
  if(!raf && active && !detail.open && !document.hidden) raf=requestAnimationFrame(tick);
}
function tick(time){
  raf=0;
  if(!active||document.hidden||detail.open) return;
  const elapsed=prev?Math.max(0,time-prev):0;
  const dt=Math.min(.064,elapsed/1000);
  prev=time;
  if(opening>=0) {
    opening+=elapsed;
    intro(opening);
  } else if(!drag) {
    if(Math.abs(speed)>.75) {
      // Exponential drag, integrated using elapsed time so a 120 Hz screen travels as far as a 60 Hz one.
      const k=4.2, damp=Math.exp(-k*dt);
      feed(speed*(1-damp)/k); speed*=damp;
    } else {
      speed=0;
      if(!paused && !stopped && time>resumeAt){
        const pace=vertical?13:18;
        feed(-pace*dt*smooth(range(time,resumeAt,resumeAt+650)));
      }
    }
  }
  if(opening>=0||(!drag && (Math.abs(speed)>.75 || (!paused&&!stopped)))) request();
  else prev=0;
}
function stopFrame(){ if(raf) cancelAnimationFrame(raf);raf=0;prev=0; }
function suspend(ms){resumeAt=performance.now()+ms;request()}
function toggleMotion(){
  finishIntro();
  if(phase===catalogue.length-1){phase=0;spin=0;draw()}
  paused=!(paused||stopped);stopped=false;speed=0;
  resumeAt=performance.now()-650;updateButtons();request();
}
function activate(){
  const visible=!page.hidden;
  if (visible===active) return;
  active=visible;
  if(active) {
    startIntro();
  } else {
    stopFrame();drag=null;speed=0;opening=-1;
    if(detail.open)detail.close();
    page.classList.remove('cinema-ready');
  }
}
function showTitle(movie){
  if (!movie || detail.open) return;
  finishIntro();stopFrame();drag=null;speed=0;
  $('#cinema-name').textContent=movie.title;
  $('.cinema-facts').textContent=typeName(movie)+' · '+dateFormat.format(new Date(movie.release));
  $('.cinema-maker').textContent=(movie.kind==='tv'?'Created by ':'Directed by ')+movie.maker;
  $('.cinema-link').href='https://www.imdb.com/title/'+movie.id+'/';
  const img=new Image();
  img.alt='Poster for '+movie.title;
  setPoster(img,movie);
  art.replaceChildren(img);
  detail.showModal();
}
$('.cinema-close').addEventListener('click',()=>detail.close());
detail.addEventListener('click',e=>{ if(e.target===detail) detail.close() });
detail.addEventListener('close',()=>{ art.replaceChildren();suspend(1200) });
$('.cinema-now').addEventListener('click',()=>showTitle(catalogue[current]));
play.addEventListener('click',toggleMotion);
replay.addEventListener('click',startIntro);
buttons.forEach(btn=>btn.addEventListener('click',()=>{
  finishIntro();
  const kind=btn.dataset.kind;
  if(btn.getAttribute('aria-pressed')==='true')return;
  buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));
  catalogue=kind==='all'?library:library.filter(m=>m.kind===kind);
  phase=0;speed=0;drag=null;stopped=false;updateButtons();measure();suspend(1200);
}));
function coord(e){return vertical?e.clientY:e.clientX}
stage.addEventListener('pointerdown',e=>{
  if(!e.isPrimary || e.button!==0 || drag || detail.open)return;
  const skipped=opening>=0;
  finishIntro();
  const button=e.target.closest('.cinema-frame');
  const at=coord(e);
  drag={id:e.pointerId, down:at, last:at, when:e.timeStamp, moving:false, movie:!skipped&&button?catalogue[+button.dataset.position]:null};
  speed=0;
  stage.setPointerCapture(e.pointerId);
  stage.classList.add('is-dragging');
  if (e.pointerType==='mouse') e.preventDefault();
});
stage.addEventListener('pointermove',e=>{
  if(!drag||drag.id!==e.pointerId)return;
  const at=coord(e);
  if(!drag.moving && Math.abs(at-drag.down)<5)return;
  const delta=at-drag.last,dt=Math.max(4,e.timeStamp-drag.when);
  drag.moving=true;
  const v=clamp(delta*1000/dt,-3600,3600);
  speed+=(v-speed)*(1-Math.exp(-dt/35));
  feed(delta);
  drag.last=at; drag.when=e.timeStamp;
});
function release(e) {
  if(!drag||drag.id!==e.pointerId)return;
  const d=drag;drag=null;
  stage.classList.remove('is-dragging');
  if(stage.hasPointerCapture(e.pointerId))stage.releasePointerCapture(e.pointerId);
  const ended=e.type==='pointerup';
  if(!ended || !d.moving || e.timeStamp-d.when>95 || reduced.matches)speed=0;
  if(ended && !d.moving && d.movie)showTitle(d.movie);
  else suspend(1800);
}
['pointerup','pointercancel','lostpointercapture'].forEach(type=>stage.addEventListener(type,release));
stage.addEventListener('click',e=>{
  const target=e.target.closest('.cinema-frame');
  if(e.detail===0 && target) showTitle(catalogue[+target.dataset.position]);
});
stage.addEventListener('wheel',e=>{
  if(e.ctrlKey||e.metaKey||drag||detail.open)return;
  const axis=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY;
  if(!axis)return;
  e.preventDefault();finishIntro();
  const px=-axis*(e.deltaMode===1?17:e.deltaMode===2?extent:1);
  // Trackpad events already have momentum. Smooth only the coarse wheel steps.
  if(reduced.matches||Math.abs(px)<55){speed=0;feed(px)}
  else speed=clamp(speed+px*4.2,-3200,3200);
  suspend(1650);
},{passive:false});
document.addEventListener('keydown',e=>{
  if(!active||detail.open||e.altKey||e.ctrlKey||e.metaKey||e.defaultPrevented)return;
  if(opening>=0&&e.key==='Escape'){e.preventDefault();finishIntro();return}
  if(e.key==='Enter'&&e.target===stage){e.preventDefault();showTitle(catalogue[current]);return}
  if(e.key===' '&&!e.target.closest('button,a')){e.preventDefault();toggleMotion();return}
  if(e.key==='Home'||e.key==='End'){
    e.preventDefault();finishIntro();
    const target=e.key==='Home'?0:catalogue.length-1;
    speed=0;stopped=true;feed((phase-target)*step);updateButtons();return;
  }
  if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key))return;
  e.preventDefault();finishIntro();
  const direction=e.key==='ArrowRight'||e.key==='ArrowDown'?-1:1;
  if(reduced.matches){speed=0;feed(direction*step)}
  else speed+=direction*step*4.2;
  speed=clamp(speed,-5000,5000);
  suspend(2400);
});
new MutationObserver(activate).observe(page,{attributes:true,attributeFilter:['hidden']});
new ResizeObserver(measure).observe(stage);
portrait.addEventListener('change',()=>{drag=null;speed=0;stage.classList.remove('is-dragging');measure()});
reduced.addEventListener('change',()=>{paused=reduced.matches;if(paused){finishIntro();speed=0}updateButtons();request()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopFrame();else request()});
window.addEventListener('hashchange',()=>{
  if(location.hash==='#film'&&page.hidden)document.querySelector('[data-page="film"]').click();
});
activate();

})();