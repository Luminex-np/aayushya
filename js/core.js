'use strict';
document.documentElement.classList.add('js');
/* ================= Defaults (shown until the shared store answers, or when opened as a local file) ================= */
var NPT = 345*60000;
var DEFAULT_FINAL = "If I could write our story again,\nI wouldn't change how it began.\nI wouldn't skip a single chapter.\nAnd I would never write an ending.\n\nBecause my favourite story is, and always will be, us.";
var DEFAULT_CFG = { together: Date.UTC(2026,6,26,7,15), aBirth:'2000-11-14', sBirth:'2000-12-19', aCity:'Chitwan', aLat:27.6233, aLon:84.5197, sCity:'Kathmandu', sLat:27.7172, sLon:85.3240, skyLat:27.7172, skyLon:85.3240,
  dreamsPlaces:'', dreamsDo:'', dreamsDistance:'', dreamsHope:'', dreamsHome:'', dreamsDay:'', dreamsTraditions:'', dreamsPromises:'', secret:'', finalText:DEFAULT_FINAL, letterLines:'', soundtrack:'' };
var DEF = {
  memories:[
    {id:'m1',order:1,title:'The day we met',date:'26 July 2026',prompt:'Where were you, and what do you remember first?'},
    {id:'m2',order:2,title:'Our first conversations',date:'The first days',prompt:'Who texted first? What did you talk about?'},
    {id:'m3',order:3,title:'Our little beginnings',date:'Little firsts',prompt:'The first call, the first nickname, the first plan.'},
    {id:'m4',order:4,title:'The long-distance journey',date:'Chitwan and Kathmandu',prompt:'What is it like being in different cities?'},
    {id:'m5',order:5,title:'Little surprises',date:'Unexpected',prompt:"Something one of you did that the other didn't expect."},
    {id:'m6',order:6,title:'Birthdays and anniversaries',date:'Every 26th',prompt:'How you two mark the special days.'},
    {id:'m7',order:7,title:'Everything in between',date:'And the rest',prompt:'Small days that turned out to matter.'}
  ],
  moments:[],
  chapters:[
    {id:'c1',order:1,num:'I',title:'Endless Talks',prompt:'What do you two talk about for hours?'},
    {id:'c2',order:2,num:'II',title:'Endless Nights',prompt:'The late calls. What keeps you up?'},
    {id:'c3',order:3,num:'III',title:'Endless Distance',prompt:'What the distance is like, honestly.',map:true},
    {id:'c4',order:4,num:'IV',title:'Endless Missing',prompt:"What you miss most when you're apart."},
    {id:'c5',order:5,num:'V',title:'Endless Laughter',prompt:'The jokes only you two get.'},
    {id:'c6',order:6,num:'VI',title:'Endless Love',prompt:'What you love about her, in plain words.'},
    {id:'c7',order:7,num:'VII',title:'Endless Tomorrows',prompt:'What you want next, together.'}
  ],
  letters:[
    {id:'l1',order:1,title:'For your birthday',to:'Sandhya',from:'Aayush',unlockAt:Date.UTC(2026,11,18,18,15),released:false},
    {id:'l2',order:2,title:'For our 1st anniversary',to:'Sandhya',from:'Aayush',unlockAt:Date.UTC(2027,6,26,7,15),released:false},
    {id:'l3',order:3,title:'Open when you miss me',to:'Sandhya',from:'Aayush',unlockAt:0},
    {id:'l4',order:4,title:"Open when you can't sleep",to:'Sandhya',from:'Aayush',unlockAt:0}
  ],
  bucket:['Watch the sunrise together.','Watch the stars together.','Go on our first proper road trip.','Have a candlelight dinner.','Visit a dream destination.','Take matching photographs.','Spend an entire day together without distractions.','Celebrate another anniversary.','Make a scrapbook of our memories.','Try something neither of us has done before.','Go on a spontaneous adventure.','Create a new tradition together.'].map(function(t,i){ return {id:'b'+(i+1),order:i+1,text:t,done:false}; }),
  travel:[
    {id:'t1',order:1,place:'Pokhara',region:'Gandaki, Nepal',why:'Sunrise over the Annapurnas from Sarangkot.',status:'dream',lat:28.2096,lon:83.9856},
    {id:'t2',order:2,place:'Rara Lake',region:'Karnali, Nepal',why:'The bluest water in Nepal.',status:'dream',lat:29.5263,lon:82.0884},
    {id:'t3',order:3,place:'Bandipur',region:'Tanahun, Nepal',why:'Old streets and a slow weekend.',status:'dream',lat:27.9384,lon:84.4089},
    {id:'t4',order:4,place:'Ilam',region:'Koshi, Nepal',why:'Tea gardens in the fog.',status:'dream',lat:26.9112,lon:87.9236},
    {id:'t5',order:5,place:'Upper Mustang',region:'Gandaki, Nepal',why:'The road trip of a lifetime.',status:'dream',lat:29.1820,lon:83.9600},
    {id:'t6',order:6,place:'A dream destination',region:'Somewhere far',why:'Our first trip abroad.',status:'dream'}
  ],
  silly:[],
  coupons:['One long call, and I never hang up first.','A whole day where you choose everything.','Breakfast, made by me.','One honest compliment, every day for a week.','A surprise visit, whenever you need it.'].map(function(t,i){ return {id:'k'+(i+1),order:i+1,text:t,used:false}; }),
  ideas:['Watch the same film on a call, pressed play together.','Cook the same dish in two kitchens.','Write each other a letter tonight.','Stargaze from two cities at 9 PM.','Plan our next trip, one place each.','Make a playlist for each other.','Morning walk, phones on, no talking needed.','Answer twenty questions we have never asked.'].map(function(t,i){ return {id:'i'+(i+1),order:i+1,text:t}; })
};
var S = { cfg:Object.assign({},DEFAULT_CFG) }; Object.keys(DEF).forEach(function(k){ S[k] = DEF[k]; });
var DB = null, USER = null, CAN_WRITE = false, IS_OWNER = false, BACKEND = null, LOCAL = false, GATED = false, ME = null;
/* who may read a sealed letter before its date: the person who wrote it */
function canReadSealed(l){ return l.by ? (!!ME && l.by === ME) : IS_OWNER; }
var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
var TZ = 'Asia/Kathmandu';

/* ================= Helpers ================= */
function $(id){ return document.getElementById(id); }
function el(tag, cls, text){ var e = document.createElement(tag); if(cls) e.className = cls; if(text != null) e.textContent = text; return e; }
function pad(n){ return String(n).padStart(2,'0'); }
function ls(key, val){ try{ if(val === undefined){ var v = localStorage.getItem(key); return v ? JSON.parse(v) : null; } localStorage.setItem(key, JSON.stringify(val)); }catch(e){ return null; } }
function clamp(v,a,b){ return Math.max(a,Math.min(b,v)); }
function lerp(a,b,p){ return a+(b-a)*p; }
var fmtLong = new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'long',year:'numeric',timeZone:TZ});
var fmtWeek = new Intl.DateTimeFormat('en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric',timeZone:TZ});
var fmtDay = new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
var fmtTime = new Intl.DateTimeFormat('en-US',{hour:'numeric',minute:'2-digit',timeZone:TZ});
var nf = new Intl.NumberFormat('en-US');
function npt(ms){ var d = new Date(ms + NPT); return {y:d.getUTCFullYear(), m:d.getUTCMonth(), d:d.getUTCDate(), h:d.getUTCHours(), mi:d.getUTCMinutes()}; }
function nptMs(y,m,d,h,mi){ return Date.UTC(y,m,d,h||0,mi||0) - NPT; }
function dateParts(s){ var p = String(s||'').split('-').map(Number); return p.length===3 && p[0] ? p : null; }
function split(ms){ var s = Math.max(0, Math.floor(ms/1000)); return {d:Math.floor(s/86400), h:Math.floor(s%86400/3600), m:Math.floor(s%3600/60), s:s%60}; }
function ordinal(n){ var s=['th','st','nd','rd'], v=n%100; return n+(s[(v-20)%10]||s[v]||s[0]); }
function roman(n){ var r='', m=[[1000,'M'],[900,'CM'],[500,'D'],[400,'CD'],[100,'C'],[90,'XC'],[50,'L'],[40,'XL'],[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I']]; m.forEach(function(p){ while(n>=p[0]){ r+=p[1]; n-=p[0]; } }); return r; }
function photoUrl(id){ return !id ? '' : (window.__mediaUrl ? window.__mediaUrl(id) : '/_blob/' + id); }
function sorted(arr){ return (arr||[]).slice().sort(function(a,b){ return (a.order||0)-(b.order||0); }); }
var toastT;
function toast(msg){ var t = $('toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(function(){ t.classList.remove('on'); }, 3200); }
function moonSvg(){ return '<svg viewBox="0 0 24 24"><use href="#i-moon"/></svg>'; }
function placeholder(){ var d = el('div','ph'); d.innerHTML = moonSvg(); return d; }
function media(id, isVideo, alt){
  if(!id) return null;
  var elm;
  if(isVideo){ elm = el('video'); elm.controls = true; elm.playsInline = true; elm.preload = 'metadata'; }
  else { elm = el('img'); elm.alt = alt || ''; elm.loading = 'lazy'; elm.decoding = 'async'; elm.draggable = false; }
  elm.src = photoUrl(id);
  elm.setAttribute('data-media', id);
  if(window.__mediaLoad) window.__mediaLoad(elm, id);
  return elm;
}
function frame(id, ar, alt){ var f = el('figure','frame'); if(ar) f.style.setProperty('--ar', ar); f.appendChild(media(id, false, alt) || placeholder()); return f; }
function words(body, prompt){
  if(body && String(body).trim()) return el('p','prose', body);
  var d = el('div','pending');
  d.appendChild(el('p','hint', CAN_WRITE ? 'Waiting for your words.' : 'Coming soon.'));
  if(prompt && CAN_WRITE) d.appendChild(el('p','prompt', prompt));
  return d;
}
function haversine(a1,o1,a2,o2){ var r=Math.PI/180, dp=(a2-a1)*r, dl=(o2-o1)*r; var h=Math.sin(dp/2)*Math.sin(dp/2)+Math.cos(a1*r)*Math.cos(a2*r)*Math.sin(dl/2)*Math.sin(dl/2); return 2*6371*Math.asin(Math.sqrt(h)); }
function rng(seed){ return function(){ seed|=0; seed=seed+0x6D2B79F5|0; var t=Math.imul(seed^seed>>>15,1|seed); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }
function ease(p){ return p<.5 ? 4*p*p*p : 1-Math.pow(-2*p+2,3)/2; }
function smooth(cur, target, dt, speed){ return cur + (target - cur)*(1 - Math.exp(-dt*speed)); }
function enableDragScroll(box){
  var down = null;
  box.addEventListener('pointerdown', function(e){ if(e.pointerType !== 'mouse') return; down = {x:e.clientX, left:box.scrollLeft, moved:false}; });
  window.addEventListener('pointermove', function(e){ if(!down) return; var dx = e.clientX - down.x; if(Math.abs(dx) > 4){ down.moved = true; box.classList.add('dragging'); } box.scrollLeft = down.left - dx; });
  window.addEventListener('pointerup', function(){ if(!down) return; var moved = down.moved; down = null; setTimeout(function(){ box.classList.remove('dragging'); }, 0);
    if(moved){ var kids = box.children, best = 0, bd = 1e9, mid = box.scrollLeft + box.clientWidth/2; for(var i=0;i<kids.length;i++){ var c = kids[i].offsetLeft - box.offsetLeft + kids[i].offsetWidth/2, d = Math.abs(c - mid); if(d < bd){ bd = d; best = i; } } if(kids[best]) box.scrollTo({left: kids[best].offsetLeft - box.offsetLeft - (box.clientWidth - kids[best].offsetWidth)/2, behavior: reduce ? 'auto' : 'smooth'}); } });
  box.addEventListener('click', function(e){ if(box.classList.contains('dragging')){ e.preventDefault(); e.stopPropagation(); } }, true);
  box.addEventListener('keydown', function(e){ if(e.key === 'ArrowRight' || e.key === 'ArrowLeft'){ var w = (box.children[0] || box).offsetWidth + 18; box.scrollBy({left: e.key==='ArrowRight' ? w : -w, behavior: reduce ? 'auto' : 'smooth'}); e.preventDefault(); } });
}
function linkDots(box, dots){
  box._dots = dots;
  if(!box._dotsBound){
    box._dotsBound = true;
    box.addEventListener('scroll', function(){
      var cards = box.children, d = box._dots; if(!cards.length || !d) return;
      var step = cards.length > 1 ? cards[1].offsetLeft - cards[0].offsetLeft : (cards[0].offsetWidth || 1);
      var i = Math.max(0, Math.min(cards.length-1, Math.round(box.scrollLeft / step)));
      Array.prototype.forEach.call(d.children, function(x,k){ x.classList.toggle('on', k===i); });
    }, {passive:true});
  }
  if(!dots._navBound){
    dots._navBound = true;
    dots.addEventListener('click', function(e){
      var k = Array.prototype.indexOf.call(dots.children, e.target); if(k < 0) return;
      var c = box.children[k]; if(c) box.scrollTo({left:c.offsetLeft - box.offsetLeft, behavior: reduce ? 'auto' : 'smooth'});
    });
  }
}
function swipeHandler(target, onLeft, onRight){ var sx = null; target.addEventListener('pointerdown', function(e){ sx = e.clientX; }); target.addEventListener('pointerup', function(e){ if(sx === null) return; var dx = e.clientX - sx; sx = null; if(dx < -40) onLeft(); else if(dx > 40) onRight(); }); }
