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

// Original, self-contained prints for the sample reel in Film.
function cvFilmArt(id) {
  let seed = 4139, defs = '', ink = '';
  const r = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const n = v => Math.round(v * 10) / 10;
  const rep = (count, f) => { for (let i=0; i<count; ++i) f(i); };
  const rect = (x,y,w,h,c) => ink += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`;
  const p = (d,c='none',s='none',w=1) => ink += `<path d="${d}" fill="${c}" stroke="${s}" stroke-width="${w}"/>`;
  const oval = (x,y,a,b,c,s='none',w=1) => ink += `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${c}" stroke="${s}" stroke-width="${w}"/>`;
  const dot = (x,y,a,c,s,w) => oval(x,y,a,a,c,s,w);
  const group = (t,f,opacity=1) => { ink += `<g transform="${t}" opacity="${opacity}">`; f(); ink += '</g>'; };
  const grad = (...colors) => {
    const key = 'g' + defs.length;
    defs += `<linearGradient id="${key}" x1="0%" y1="0%" x2="0%" y2="100%">${colors.map((c,i)=>`<stop offset="${n(100*i/(colors.length-1))}%" stop-color="${c}"/>`).join('')}</linearGradient>`;
    return 'url(#'+key+')';
  };
  const bg = (...c) => rect(0,0,400,600,c.length===1 ? c[0] : grad(...c));
  const sans = 'Arial,Helvetica,sans-serif', serif = 'Georgia,Times New Roman,serif';
  const title = (t,y,size,c,k=0,font=sans,weight=700,x=200,anchor='middle') => {
    ink += `<text x="${x}" y="${y}" text-anchor="${anchor}" font-family="${font}" font-size="${size}" font-weight="${weight}" letter-spacing="${k}" fill="${c}">${t}</text>`;
  };
  const by = (t,y,c) => title(t.toUpperCase(),y,14,c,2.1,sans,600);
  const stars = (h,c) => {
    let d='';
    rep(210,()=>{d+='M'+n(400*r())+' '+n(h*r())+'h'+n(.4+1.6*r());});
    p(d,'none',c,1.1);
    rep(8,()=>group('translate('+n(400*r())+' '+n(h*r())+')',()=>p('M-3 0L-.55-.6 0-5 .55-.6 3 0 .55.6 0 5-.55.6Z',c)));
  };
  const pine = (x,y,h,c) => group(`translate(${x} ${y}) scale(${n(h/100)})`,()=>{
    p('M-1 0v-11h-15l8-10h-6l7-12h-5l7-14h-5l6-14h-4l6-15h-3l5-24 5 24h-3l6 15h-4l6 14H5l7 14H7l7 12H8l8 10H1V0Z',c);
  });
  const ivory='#fff4df';
  switch (id) {
    case 'tt2278388': {
      const plum='#5e163d', snow='#fff1db';
      bg('#ffa598','#ffcfc0','#f4e3c9');
      dot(200,284,119,'#ffe7c0');
      p('M-5 245L49 193 141 306 264 260 316 184 413 262V425H-5Z','#906899');
      p('M-5 245L49 193 88 241 51 214 36 241 32 221ZM273 238L316 184 373 232 316 207 326 236 300 216Z',snow);
      p('M0 266L60 335 92 315 207 388 326 280 342 302 400 240V600H0Z','#75476f');
      rep(2,i=>group(i?'translate(400 0) scale(-1 1)':'translate(0 0)',()=>{
        rect(26,361,174,126,'#ee818b');
        rect(71,307,129,161,'#fc9aa1');
        p('M21 363L34 339H91V363ZM65 310L85 275H160V310Z','#873c63');
        p('M18 364H77M62 310H169M70 352H180M19 402H174M19 448H164','none',snow,5);
        rep(4,j=>rep(j===0?3:5,i=>{
          const x=34+i*24+(j===0?48:0),y=319+j*44;
          rect(x,y,13,22,snow); rect(x+2,y+2,9,18,plum); rect(x+2,y+10,9,2,snow);
        }));
        rect(128,286,72,194,'#ffa5a1'); rect(129,280,8,194,snow);
        p('M120 288L140 254H200V288Z',plum);
        rect(120,288,80,5,snow);
        rep(3,j=>rep(2,i=>{rect(146+i*24,306+j*46,14,24,plum);rect(144+i*24,305+j*46,18,3,snow);}));
        rep(7,i=>pine(n(r()*57),510,n(85+85*r()),'#3b254d'));
      }));
      p('M155 279V242L200 207 245 242V279Z','#e67483',snow,4);
      p('M148 245L200 202 252 245','none',plum,8);dot(200,249,15,plum);dot(200,249,12,snow);
      p('M200 240V249L206 253M200 204V167','none',plum,2);p('M201 168L231 174 201 184Z','#ca3247');
      p('M180 490V451A20 20 0 0 1 220 451V490Z',plum,snow,4);
      rect(0,482,400,118,plum);
      rep(5,i=>rect(161-i*9,483+i*7,78+i*18,3,'#f9a895'));
      title('THE GRAND',59,28,plum,4,serif); title('BUDAPEST',116,57,plum,1,serif); title('HOTEL',153,30,plum,7,serif);
      by('Wes Anderson',563,'#ffb3a5');
      break;
    }
    case 'tt0816692': {
      bg('#000710','#091222','#1e3341','#070a0d');stars(510,'#d7e9ef');
      group('rotate(-19 200 255)',()=>{
        for(let i=40;i>0;i--) dot(200,247,119+i,'none','#f89345',1.8);
      },.055);
      group('rotate(-19 200 255)',()=>{
        oval(200,247,356,42,'#d88b54');
        dot(200,247,126,'#ffb15e');dot(200,247,121,ivory);dot(200,247,114,'#020509');
        group('translate(0 0)',()=>{rep(37,i=>oval(200,247,119+r()*10,120+r()*12,'none',ivory,1));},.32);
        p('M-67 227Q127 250 190 265Q350 303 470 239Q304 313 171 283Q39 253-67 260Z','#fff2c3');
        rep(26,i=>p(`M-50 ${210+i*2}Q117 ${252+i} 195 ${252+i*1.6}T462 ${224+i}`,'none',i%3?'#ffeecc':'#dc8d51',.7));
      });
      p('M0 459L55 415 72 430 101 394 132 430 211 451 327 391 338 408 400 378V600H0Z','#5d7281');
      p('M0 458L55 415 50 432 101 394 70 447 52 450 0 479ZM197 457L327 391 296 422 308 420 268 449 400 378V403L315 452Z','#b6c8cd');
      p('M0 466L60 452 114 438 166 457 256 448 329 439 400 402V600H0Z','#040b13');
      title('INTERSTELLAR',525,36,'#edfaff',3.3,sans,500);by('Christopher Nolan',560,'#a4bfcd');
      break;
    }
    case 'tt2543164': {
      bg('#687e83','#c3cebe','#e9dcbf','#737c66');
      oval(202,268,69,178,grad('#1d2c2d','#273634','#617063'));
      oval(195,264,63,171,grad('#122121','#172525','#6b7a70'));
      rep(8,j=>{
        let d='M-10 550';
        rep(44,i=>{d+=`L${i*10-10} ${n(327+j*23+Math.sin(i*.22+j*.84)*16-r()*4)}`;});
        p(d+' V600H-10Z',['#e8ddc0','#d3cdb3','#abb4a2','#879d8a','#586b5b','#374f48','#223c37','#112c29'][j]);
      });
      rect(0,535,400,65,'#112c29');title('ARRIVAL',535,41,ivory,12,sans,400);by('Denis Villeneuve',570,'#d5d4b8');
      break;
    }
    case 'tt27503384': {
      bg('#0e4882','#318fb0','#aae1cc');dot(215,250,114,'#fff6b8');
      group('rotate(-12 196 260)',()=>{
        p('M-70 586Q59 407 125 268L206 78Q160 251 138 292L313 179Q175 282 106 375L83 441L215 388L62 480L4 600Z','#062e3a');
        p('M36 444L42 117 64 312 158 215M130 287L96 98 116 260M268 216L451 44 380 147 431 150M-46 216L142 33 37 179','none','#0d3a36',5);
        rep(82,i=>{
          const x=r()*450-46,y=r()*550-50;
          if(Math.hypot(x-228,y-218)<120 || y<153 && x>53) return;
          group('translate('+n(x)+' '+n(y)+') rotate('+n(r()*270)+')',()=>{
            const c=['#0f403a','#00806f','#083638','#95c440','#2f9854'][i%5];
            p('M0 0Q-16-26 13-65Q31-34 0 0ZM2-3Q21-33 50-17Q33 10 2-3ZM-3 0Q-45-49-24-67Q-4-39-3 0Z',c);
          });
        });
      });
      title('PERFECT',77,53,ivory,-1,sans,700,371,'end'); title('DAYS',128,53,ivory,-1,sans,700,371,'end');
      p('M0 497L400 441V600H0Z','#0a344e');p('M0 514L400 458','none','#a0e8d2',2);
      by('Wim Wenders',562,'#ffdf67');
      break;
    }
    case 'tt0118694': {
      bg('#380d15','#b21c1c','#f44022','#700713');
      group('rotate(-16 200 260)',()=>{
        rep(21,i=>rect(-120,-30+i*32,660,12,'#230d14'));
      },.55);
      dot(266,369,116,'#ed4929');
      p('M-10 607V459Q119 412 242 245Q182 377 131 419Q263 383 342 310L195 421Q72 475 69 608Z','#260e15');
      rep(6,i=>{
        const [x,y,a]=[[232,254,1.2],[160,356,.65],[315,335,1],[212,404,.55],[60,439,.85],[270,283,.42]][i];
        group(`translate(${x} ${y}) scale(${a})`,()=>{
          rep(5,j=>group('rotate('+j*72+')',()=>p('M0 0C-50-35-15-58 3-39C29-56 34-28 0 0','#ffcb86','#e89966',1)));
          dot(0,0,8,'#be2715');
        });
      });
      title('In the Mood',86,57,ivory,-2,serif,400,28,'start');title('for Love',144,66,ivory,-2,serif,400,28,'start');
      by('Wong Kar-wai',558,'#ffe5b1');
      break;
    }
    case 'tt3783958': {
      bg('#070b52','#3a2aa2','#b03e84','#ff9042','#ffae4b');stars(345,'#f0d7ff');
      dot(182,405,69,'#ffbc5c');
      rep(2,j=>rep(51,i=>{
        let h=n((.2+r())*86*Math.exp(-Math.abs(i-26)/22)+30);
        rect(i*8,493+j*48-h,11,h+15,j?'#261949':'#713969');
      }));
      p('M0 397Q77 490 240 506L400 441V600H0Z','#110c30');
      const palm=(x,y,k,lean)=>group(`translate(${x} ${y}) scale(${k}) rotate(${lean})`,()=>{
        p('M-10 360Q-29 195 0 0Q-11 149 14 360Z','#110c30');
        rep(9,i=>group('rotate('+(-138+i*34)+')',()=>{
          p('M0 0C-24-48 24-89 66-70Q13-64 0 0Z','#110c30');
          rep(7,j=>p('M0 0Q0-54 '+(24+6*j)+' '+(-46-j*4),'none','#110c30',1.7));
        }));
      });
      palm(339,269,.88,7);palm(66,346,.56,-9);
      title('LA LA LAND',154,51,'#ffe599',1,serif,700);by('Damien Chazelle',559,'#f9b979');
      break;
    }
    case 'tt6751668': {
      bg('#77b7ac','#c3dbb7');dot(292,140,73,'#ffd9a1');
      p('M0 191L167 143 400 199V388H0Z','#071b23');
      p('M0 191L167 143V172L0 232Z','#f0dcad');
      p('M167 143L400 199V223L167 172Z','#31504a');
      rect(104,246,257,103,'#edb670');rect(117,258,230,91,'#123733');
      p('M118 258L347 258 348 349H290Z','#ffde98');rect(264,258,6,91,'#112e2c');rect(182,258,6,91,'#112e2c');
      rect(0,349,400,251,'#03181c');p('M0 349H400V364L0 472Z','#7aaa47');
      p('M0 363L125 363 244 391 0 457Z','#315f49');
      rep(13,i=>rect(84+i*17,359+10*i,44,10,'#eee0ba'));
      rect(334,443,25,46,'#e25333');
      title('PARASITE',102,60,'#092528',1,sans,700);rect(70,80,74,8,'#f3d9ae');rect(271,80,61,8,'#071c22');
      by('Bong Joon Ho',555,ivory);
      break;
    }
    case 'tt19770238': {
      bg('#007bb2','#0291ba','#48c9bd');
      group('rotate(-23 200 300)',()=>{
        rep(13,i=>rect(-225+64*i,-120,2,900,'#367aa1'));rep(14,i=>rect(-250,-120+64*i,900,2,'#367aa1'));
        rep(41,i=>p('M-130 '+(i*15-20)+'q23 -16 46 0t46 0t46 0t46 0t46 0t46 0t46 0t46 0t46 0t46 0t46 0t46 0t46 0t46 0t46 0','none',i%3?'#67cdbc':'#b4ddcb',i%3?1:2));
      },.55);
      p('M-5 342L409 519V610H-5Z','#f2d497');
      p('M-12 366L407 545','none','#d69772',2);
      group('translate(128 376)',()=>dot(12,48,119,'#113350'),.42);
      group('translate(82 353)',()=>{
        rep(12,i=>group('rotate('+i*30+')',()=>p('M0 0L0-127 63.5-110Z',i%2?'#f46540':'#fff3c9')));
        dot(0,0,7,'#ecad7c');dot(0,0,3,ivory);
      });
      rect(0,0,400,135,grad('#005078','#006e9d'));
      title('aftersun',102,85,'#f9edcb',-4,serif,400);by('Charlotte Wells',568,'#094c69');
      break;
    }
    case 'tt0062622': {
      bg('#0a0512','#250e37','#4e2457');stars(600,'#d7dfef');
      dot(200,168,26,'#d4967e');dot(197,162,28,'#110e23');
      dot(200,312,82,grad('#120818','#472045','#eb5143','#ffbd5b'));
      dot(200,305,81,'#150d22');dot(200,409,66,ivory);
      rep(70,i=>group('rotate('+(i*360/70)+' 200 405)',()=>rect(199,226+Math.round(r()*77),2,195,'#ffd698'),.45));
      dot(200,412,60,'#fff2b0');
      dot(200,844,479,'#b35d5b');dot(200,848,479,'#ffb385');dot(200,855,479,grad('#335d85','#091420','#050812'));
      p('M0 445Q200 367 400 445V600H0Z','#080712');
      title('2001',95,85,ivory,12,sans,500);title('A SPACE ODYSSEY',126,19,ivory,5,sans,500);by('Stanley Kubrick',555,'#ffbf95');
      break;
    }
    case 'tt11280740': {
      bg('#d9f1e7');rect(0,156,400,287,'#87bbb9');
      p('M0 156L185 272 194 365 0 450Z','#287782');p('M400 156L215 272 208 365 400 450Z','#135564');
      p('M0 156H400L224 275H174Z','#c5e1d8');
      p('M0 446L164 339H236L400 446V600H0Z',grad('#216863','#003d4d'));
      rep(9,i=>{const s=Math.pow(.76,i);
        group('translate(200 302) scale('+s+')',()=>{
          p('M-200-146L-175-131V133L-200 149ZM200-146L175-131V133L200 149Z','#d4eeeb');
          p('M-57-145H57L51-126H-51Z','#fffefa');
          p('M-200 148H200','none','#569492',1);
        });
      });
      rect(180,274,40,59,'#062f41');rect(186,278,29,55,'#ff6a44');
      p('M186 333H215L352 600H104Z',grad('#d0795b','#1c545c'));
      title('Severance',108,67,'#023647',-4,sans,600);by('Dan Erickson',557,ivory);
      break;
    }
    case 'tt5753856': {
      bg('#081317','#b0aa83','#091517');
      rep(2,j=>group(j?'translate(400 600) rotate(180)':'translate(0 0)',()=>{
        rep(55,i=>pine(i*8-15,582,n(349-r()*107-135*Math.sin(i/50*Math.PI)),'#324443'));
        rep(44,i=>pine(i*10-12,602,n(330-r()*94-112*Math.sin(i/40*Math.PI)),'#152528'));
        p('M0 372Q194 565 400 373V610H0Z','#061215');
      }));
      group('translate(200 310)',()=>{
        rep(3,i=>group('rotate('+i*120+')',()=>{
          p('M-126 72L0-146 122 67H96L0-101-98 72Z','#eeb541','#1b2425',3);
          p('M-111 66L0-122 106 58','none','#fef0a3',1.5);
        }));
      });
      title('DARK',106,50,ivory,15,sans,600);by('Baran bo Odar · Jantje Friese',550,'#f4d497');
      break;
    }
    case 'tt14452776': {
      bg('#f7e9c5');const blue='#133ca2', red='#e23721';
      rep(2,i=>group(i?'translate(400 600) rotate(180)':'translate(0 0)',()=>{
        rep(20,j=>rect(j*20,j%2?10:0,20,10,blue));
      }));
      title('THE',87,44,blue,1,sans,800);title('BEAR',169,96,blue,-5,sans,800);
      dot(200,352,146,blue);dot(200,352,138,'#f1e2c1');dot(200,352,124,'none',blue,3);dot(200,352,101,blue);
      group('rotate(24 200 352)',()=>{
        p('M110 357C103 297 148 291 192 306C259 266 308 329 279 385C251 454 128 451 110 357Z', red);
        p('M193 311L147 330L171 305 132 288 182 294 197 257 201 293 249 273 219 306 262 326 210 316 204 346Z','#042c48');
        p('M120 349Q124 323 155 319Q131 332 127 358Z',ivory);
      });
      group('rotate(-20 200 340)',()=>{
        p('M335 535L341 207Q295 245 302 380H321V535Z',blue,ivory,4);
        p('M55 511L61 310Q39 301 44 262L48 172H53L54 268H61L63 172H69L71 268H79L79 172H86L90 266Q91 300 75 310L81 511Z',blue,ivory,3);
      });
      by('Christopher Storer',564,blue);break;
    }
    default: return '';
  }
  // Subtle printed specks. Paths and patterns avoid per-frame filter work.
  let flecks = '';
  rep(140,i=>{flecks+='M'+n(53*r())+' '+n(59*r())+'h'+n(.4+1.1*r());});
  defs += `<pattern id="paper" width="53" height="59" patternUnits="userSpaceOnUse"><path d="${flecks}" stroke="#fff" opacity=".14"/><path d="${flecks}" transform="rotate(180 26.5 29.5)" stroke="#120900" opacity=".15"/></pattern>`;
  rect(0,0,400,600,'url(#paper)');
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="400" height="600" viewBox="0 0 400 600"><defs>${defs}</defs>${ink}</svg>`);
}

// An endless film transport. Position is in frames, velocity in pixels per second.
const page = document.getElementById('page-film');
if (!page) return;
const $ = selector => page.querySelector(selector);
const stage = $('.cinema-stage'), stock = $('.cinema-stock'), strip = $('.cinema-strip');
const spool = $('.cinema-mechanism'), wheel = $('.film-spool');
const slate = $('.cinema-slate-position'), stick = $('.film-stick');
const now = $('.cinema-current'), byline = $('.cinema-byline');
const play = $('.cinema-toggle'), replay = $('.cinema-repeat');
const detail = $('.cinema-detail'), art = $('.cinema-art'), edition = $('.cinema-edition');
const credit = $('.cinema-credit'), buttons = Array.from(page.querySelectorAll('[data-kind]'));
const portrait = matchMedia('(max-width:700px), (pointer:coarse) and (max-width:960px) and (orientation:landscape)');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const mod = (x,k) => (x%k+k)%k;
const clamp = (x,min,max) => Math.max(min, Math.min(max,x));
const range = (x,a,b) => clamp((x-a)/(b-a),0,1);
const smooth = t => t*t*(3-2*t);
const out = t => 1-Math.pow(1-t,3);
const units = n => n.toFixed(3)+'px';
const translate = (x,y) => 'translate3d('+units(x)+','+units(y)+',0)';
const two = n => String(n).padStart(2,'0');
const typeName = movie => movie.kind==='tv' ? 'TV series' : 'Film';
let catalogue=samples, active=false, vertical=false, paused=reduced.matches;
let width,height,extent,pitch,pad,diameter,phase=0,spin=0,current=-1,raf=0,prev=0;
let opening=-1, drag=null, speed=0, resumeAt=0, direction=1, onScreen=null;
const posterCache = new Map();
function printFor(movie) {
  if (!posterCache.has(movie.id)) posterCache.set(movie.id,cvFilmArt(movie.id));
  return posterCache.get(movie.id);
}
function frame(movie,index,copy) {
  const button = document.createElement('button');
  button.type='button';
  button.className='cinema-frame';
  button.tabIndex=-1;
  button.dataset.position=index;
  button.setAttribute('aria-haspopup','dialog');
  button.setAttribute('aria-label',movie.title+', '+typeName(movie)+', '+movie.year);
  if (copy) button.setAttribute('aria-hidden','true');
  button.style.setProperty('--tint',movie.tint);
  const number=two(index+1);
  button.innerHTML='<span class="cinema-edge cinema-edge-a" aria-hidden="true"><span class="cinema-mark"><i></i>'+
    '<span>CV &nbsp; 35MM</span><b>▸ '+number+'</b></span></span>'+
    '<span class="cinema-print"><img alt="" draggable="false"></span>'+
    '<span class="cinema-edge cinema-edge-b" aria-hidden="true"><span class="cinema-mark">'+
    '<b>'+number+'A ◂</b><span>'+typeName(movie)+' &nbsp; '+movie.year+'</span><i></i></span></span>';
  button.querySelector('img').src=printFor(movie);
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
  pad=Math.ceil(extent/(2*pitch))+1;
  diameter=Math.round(Math.min(width*.81,height*.85,440));
  const vars={'stock-h':stockSize, 'stock-w':stockSize, pitch, rail, gap, diameter,
              marks:Math.max(6,Math.floor(rail*.307)), vignette:diameter*.50};
  for (const [k,v] of Object.entries(vars)) stage.style.setProperty('--'+k,units(v));
  const spoolNote=vertical?'Swipe up or down. Tap for details.':'Drag to explore';
  $('.cinema-hint span').textContent=spoolNote;
  // Duplicate both ends by more than half a viewport. Modulo then never exposes a seam.
  const frag=document.createDocumentFragment(),n=catalogue.length;
  for(let i=-pad;i<n+pad;i++){
    const index=mod(i,n);
    frag.append(frame(catalogue[index],index,i<0||i>=n));
  }
  strip.replaceChildren(frag);
  current=-1;
  draw();
  if (opening>=0) intro(opening); else rest();
  page.classList.add('cinema-ready');
}
function draw() {
  const next=mod(Math.round(phase),catalogue.length);
  const pos=(extent-pitch)*.5-(pad+phase)*pitch;
  strip.style.transform=vertical?translate(0,pos):translate(pos,0);
  if (opening<0 && !vertical) wheel.style.transform='rotate('+spin+'rad)';
  if (next!==current) {
    current=next;
    const movie=catalogue[next];
    now.textContent=movie.title;
    byline.textContent=typeName(movie)+' · '+movie.year;
    $('.cinema-now').setAttribute('aria-label','View details for '+movie.title);
  }
}
function feed(dx) {
  phase=mod(phase-dx/pitch,catalogue.length);
  spin=mod(spin+dx/(diameter*.32),Math.PI*2);
  draw();
}
function updateButtons(){
  const label=paused?'Play reel':'Pause reel';
  play.classList.toggle('is-paused',paused);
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
  drag=null; speed=0; direction=1; phase=0; spin=0; prev=0;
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
      if(!paused && time>resumeAt){
        const pace=vertical?13:18;
        feed(direction*pace*dt*smooth(range(time,resumeAt,resumeAt+650)));
      }
    }
  }
  if(opening>=0||(!drag && (Math.abs(speed)>.75 || !paused))) request();
  else prev=0;
}
function stopFrame(){ if(raf) cancelAnimationFrame(raf);raf=0;prev=0; }
function suspend(ms){resumeAt=performance.now()+ms;request()}
function toggleMotion(){
  finishIntro(); paused=!paused;speed=0;resumeAt=performance.now()-650;updateButtons();request();
}
function activate(){
  const visible=!page.hidden;
  if (visible===active) return;
  active=visible;
  if(active) {
    updateButtons();startIntro();
  } else {
    stopFrame();drag=null;speed=0;opening=-1;
    if(detail.open)detail.close();
    page.classList.remove('cinema-ready');
  }
}
function showTitle(movie){
  if (!movie || detail.open) return;
  finishIntro();stopFrame();drag=null;speed=0;
  onScreen=movie;
  $('#cinema-name').textContent=movie.title;
  $('.cinema-facts').textContent=typeName(movie)+' · '+movie.year;
  $('.cinema-maker').textContent=(movie.kind==='tv'?'Created by ':'Directed by ')+movie.maker;
  $('.cinema-link').href='https://www.imdb.com/title/'+movie.id+'/';
  showPrint(movie);
  detail.showModal();
}
function showPrint(movie){
  const img=new Image();
  img.alt='Illustrated poster for '+movie.title;
  img.src=printFor(movie);art.replaceChildren(img);
  credit.textContent='';
  edition.hidden=!movie.poster;
  edition.dataset.print='illustrated';
  edition.textContent='Show original poster';
}
edition.addEventListener('click',()=>{
  const movie=onScreen;
  if(edition.dataset.print!=='illustrated') {showPrint(movie);return}
  const img=new Image();
  edition.dataset.print='waiting';
  edition.textContent='Cancel';
  credit.textContent='Loading poster…';
  img.referrerPolicy='no-referrer';
  img.alt='Poster for '+movie.title;
  const valid=()=>onScreen===movie&&edition.dataset.print==='waiting';
  img.onload=()=>{
    if(!valid())return;
    art.replaceChildren(img);
    edition.dataset.print='original';
    edition.textContent='Show illustrated poster';
    credit.textContent='Poster via TMDB';
  };
  img.onerror=()=>{
    if(!valid())return;
    showPrint(movie);credit.textContent='Original unavailable. Try IMDb.';
  };
  img.src='https://image.tmdb.org/t/p/w500/'+movie.poster+'.jpg';
});
$('.cinema-close').addEventListener('click',()=>detail.close());
detail.addEventListener('click',e=>{ if(e.target===detail) detail.close() });
detail.addEventListener('close',()=>{ onScreen=null;art.replaceChildren();suspend(1200) });
$('.cinema-now').addEventListener('click',()=>showTitle(catalogue[current]));
play.addEventListener('click',toggleMotion);
replay.addEventListener('click',startIntro);
buttons.forEach(btn=>btn.addEventListener('click',()=>{
  finishIntro();
  const kind=btn.dataset.kind;
  if(btn.getAttribute('aria-pressed')==='true')return;
  buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));
  catalogue=kind==='all'?samples:samples.filter(m=>m.kind===kind);
  phase=0;speed=0;drag=null;measure();suspend(1200);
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
  if(Math.abs(speed)>40)direction=Math.sign(speed);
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
  direction=Math.sign(px);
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
  if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key))return;
  e.preventDefault();finishIntro();
  direction=e.key==='ArrowRight'||e.key==='ArrowDown'?-1:1;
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