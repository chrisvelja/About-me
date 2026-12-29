(function(){
'use strict';
// Temporary programme. Replace these entries when Chris supplies the watch list.
// IMDb ID, title, first release, director / creator, TMDB poster path, background, type.
const samples = [
  ['tt2278388','The Grand Budapest Hotel',2014,'Wes Anderson','eWdyYQreja6JGCzqHWXpWHDrrPo','#d6a5a4'],
  ['tt0816692','Interstellar',2014,'Christopher Nolan','gEU2QniE6E77NI6lCU6MxlNBvIx','#BECBD3'],
  ['tt0118694','In the Mood for Love',2000,'Wong Kar-wai','8BgGbbWiLNhPtkMkN0gGTnbtvBv','#8a3627'],
  ['tt11280740','Severance',2022,'Dan Erickson','pPHpeI2X1qEd1CS1SeyrdhZ4qnT','#9bbeca','tv'],
  ['tt19770238','Aftersun',2022,'Charlotte Wells','evKz85EKouVbIr51zy5fOtpNRPg','#688aa6'],
  ['tt6751668','Parasite',2019,'Bong Joon Ho','7IiTTgloJzvGI1TAYymCfbfl3vT','#45534b'],
  ['tt27503384','Perfect Days',2023,'Wim Wenders','tvUHVSTJV9ITON3oyHaWp7oaAc8','#42718b'],
  ['tt5753856','Dark',2017,'Baran bo Odar & Jantje Friese','1DLjjvSWMYo17B7wuz6YikB96hH','#34413a','tv'],
  ['tt0062622','2001: A Space Odyssey',1968,'Stanley Kubrick','ve72VxNqjGM69Uky4WTo2bK6rfq','#212434'],
  ['tt2543164','Arrival',2016,'Denis Villeneuve','x2FJsf1ElAgr63Y3PNPtJrcmpoe','#818d88'],
  ['tt14452776','The Bear',2022,'Christopher Storer','eKfVzzEazSIjJMrw9ADa2x8ksLz','#233953','tv'],
  ['tt3783958','La La Land',2016,'Damien Chazelle','uDO8zWDhfWwoFdKS4fzkUJt0Rf0','#322762']
].map(([id,title,year,maker,poster,tint,kind='film'])=>({id,title,year,maker,poster,tint,kind}));

// One frame per title. Position is in frames, velocity in pixels per second.
const page = document.getElementById('page-film');
if (!page) return;
const $ = selector => page.querySelector(selector);
const stage = $('.cinema-stage'), stock = $('.cinema-stock'), strip = $('.cinema-strip');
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
let catalogue=samples, active=false, vertical=false, paused=reduced.matches;
let width,height,extent,pitch,diameter,phase=0,spin=0,current=-1,raf=0,prev=0;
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
function leader(side) {
  const el=document.createElement('div');
  el.className='cinema-leader cinema-'+side;
  el.setAttribute('aria-hidden','true');
  el.innerHTML='<span class="cinema-edge cinema-edge-a"></span><span class="cinema-cue">'+side+
    '</span><span class="cinema-edge cinema-edge-b"></span>';
  return el;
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
  const margin=Math.max(0,(extent-pitch)*.5);
  const vars={'stock-h':stockSize, 'stock-w':stockSize, pitch, rail, gap, diameter,
              leader:margin, cue:Math.min(stockSize*.42,margin*.66),
              marks:Math.max(6,Math.floor(rail*.307)), vignette:diameter*.50};
  for (const [k,v] of Object.entries(vars)) stage.style.setProperty('--'+k,units(v));
  const spoolNote=vertical?'Swipe up or down. Tap for details.':'Drag to explore';
  $('.cinema-hint span').textContent=spoolNote;
  if(mounted!==catalogue){
    strip.replaceChildren(leader('start'),...catalogue.map(frame),leader('end'));
    mounted=catalogue;
  }
  current=-1;
  draw();
  if (opening>=0) intro(opening); else rest();
  page.classList.add('cinema-ready');
}
function draw() {
  const next=Math.round(phase);
  const pos=Math.min(0,(extent-pitch)*.5)-phase*pitch;
  strip.style.transform=vertical?translate(0,pos):translate(pos,0);
  if (opening<0 && !vertical) wheel.style.transform='rotate('+spin+'rad)';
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
  phase=clamp(phase-dx/pitch,0,last);
  // The wheel only turns for travel actually made inside the strip.
  spin+=(previous-phase)*pitch/(diameter*.32);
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
function placeReel(t){
  const s=1-(vertical ? .42 : .28)*t;
  const x=vertical?0:(-width*.5-diameter*.09)*t;
  const y=vertical?(-height*.5-diameter*.34)*t:0;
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
  placeReel(move);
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
  $('.cinema-facts').textContent=typeName(movie)+' · '+movie.year;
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
  catalogue=kind==='all'?samples:samples.filter(m=>m.kind===kind);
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
    speed=0;stopped=true;feed((phase-target)*pitch);updateButtons();return;
  }
  if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key))return;
  e.preventDefault();finishIntro();
  const direction=e.key==='ArrowRight'||e.key==='ArrowDown'?-1:1;
  if(reduced.matches){speed=0;feed(direction*pitch)}
  else speed+=direction*pitch*4.2;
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