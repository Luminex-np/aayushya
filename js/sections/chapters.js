'use strict';
/* ================= Endless Chapters ================= */
var chList = [], chAll = [], chIdx = 0, chFilter = 'all';
function renderChapters(){
  var ci = 0, di = 0; chAll = sorted(S.chapters).map(function(c){ var o = Object.assign({}, c); if(c.kind === 'date'){ di++; o._label = 'Date ' + di; o._date = true; } else { ci++; o._label = c.num || roman(ci); } return o; });
  $('chSeg').hidden = !di; if(!di) chFilter = 'all';
  document.querySelectorAll('#chSeg button').forEach(function(b){ b.setAttribute('aria-selected', b.dataset.f === chFilter); });
  chList = chAll.filter(function(c){ return chFilter === 'all' || (chFilter === 'date') === !!c._date; }); var box = $('chapterCards'), dots = $('chapterDots'); box.textContent = ''; dots.textContent = '';
  chList.forEach(function(c, i){
    var b = el('button','page-card'); b.type = 'button'; b.setAttribute('aria-label','Read chapter: ' + (c.title || ''));
    var pic = el('div','pic'); var pid = c.photo || (c.photos && c.photos[0]); pic.appendChild(media(pid,false,c.title) || placeholder()); b.appendChild(pic);
    var t = el('div','txt'); t.appendChild(el('span','rn' + (c._date ? ' sm' : ''), c._label)); t.appendChild(el('h3',null, c.title || 'Untitled')); t.appendChild(el('span','cs', c._date && c.date ? c.date : c.body ? (c.date || 'Read') : (CAN_WRITE ? 'Waiting for your words' : 'Coming soon'))); b.appendChild(t);
    b.addEventListener('click', function(){ openChapter(i); }); box.appendChild(b); dots.appendChild(el('i', i===0?'on':''));
  });
}
enableDragScroll($('chapterCards')); linkDots($('chapterCards'), $('chapterDots'));
enableDragScroll($('chGallery'));
function openChapter(i){
  chIdx = ((i % chList.length) + chList.length) % chList.length; var c = chList[chIdx];
  $('chNum').textContent = c._label; $('chTitle').textContent = c.title || '';
  var ex = $('chExtra'); ex.textContent = ''; var meta = [c.date, c.location].filter(Boolean).join(' · '); if(meta){ var mt = el('p','date-tag', meta); mt.style.marginBottom = '16px'; ex.appendChild(mt); } if(c.map) ex.appendChild(distanceBlock());
  var g = $('chGallery'); g.textContent = ''; var photos = [].concat(c.photo ? [c.photo] : [], c.photos || []), items = [];
  if(photos.length) photos.forEach(function(p){ g.appendChild(frame(p,'3/2',c.title)); items.push({id:p, video:false, caption:c.title}); });
  else if(!c.map){ g.appendChild(frame(null,'3/2',c.title)); items.push({id:null, video:false, caption:c.title}); }
  setupGallery(g, $('chDots'), items, c.title);
  var b = $('chBody'); b.textContent = ''; b.appendChild(words(c.body, c.prompt));
  var nx = chList[(chIdx+1)%chList.length]; $('chNext').textContent = nx ? 'Next: ' + (nx._date ? nx._label + (nx.title ? ', ' + nx.title : '') : nx.title) : 'Next'; $('chPrev').disabled = $('chNext').disabled = chList.length < 2;
  $('chPaper').scrollTop = 0; if(!$('chModal').classList.contains('open')) openModal('chModal','chClose');
}
$('chPrev').addEventListener('click', function(){ openChapter(chIdx-1); }); $('chNext').addEventListener('click', function(){ openChapter(chIdx+1); });
document.querySelectorAll('#chSeg button').forEach(function(b){ b.addEventListener('click', function(){ chFilter = b.dataset.f; renderChapters(); $('chapterCards').scrollTo({left:0}); }); });
$('newChapterBtn').addEventListener('click', function(){ openRoom('chapters', 'new'); });
function distanceBlock(){
  var cfg = S.cfg, km = Math.round(haversine(+cfg.aLat,+cfg.aLon,+cfg.sLat,+cfg.sLon)), NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS,'svg');
  svg.setAttribute('viewBox','0 0 600 200'); svg.setAttribute('class','distance-svg'); svg.setAttribute('role','img'); svg.setAttribute('aria-label', (cfg.aCity||'') + ' to ' + (cfg.sCity||'') + ', ' + km + ' kilometres');
  svg.innerHTML = '<path id="distArc" class="arc" d="M80 150 Q300 -20 520 120"/><circle class="halo" cx="80" cy="150" r="12"/><circle class="pt" cx="80" cy="150" r="4"/><circle class="halo" cx="520" cy="120" r="12"/><circle class="pt" cx="520" cy="120" r="4"/>' +
    '<g class="traveller"><path d="M0 4 C-7 -2 -3 -8 0 -4 C3 -8 7 -2 0 4Z" transform="scale(1.3)"/>' + (reduce ? '' : '<animateMotion dur="10s" repeatCount="indefinite" keyPoints="0;1;0" keyTimes="0;.5;1" calcMode="spline" keySplines=".45 0 .55 1;.45 0 .55 1"><mpath href="#distArc"/></animateMotion>') + '</g>';
  function txt(x,y,cls,t){ var e = document.createElementNS(NS,'text'); e.setAttribute('x',x); e.setAttribute('y',y); e.setAttribute('class',cls); e.setAttribute('text-anchor','middle'); e.textContent = t; svg.appendChild(e); }
  txt(80,186,'city',cfg.aCity||''); txt(80,126,'who','AAYUSH'); txt(520,156,'city',cfg.sCity||''); txt(520,96,'who','SANDHYA'); txt(300,52,'km', km + ' KM');
  return svg;
}
