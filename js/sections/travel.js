'use strict';
/* ================= Travel: Nepal map, the whole world on a globe, a postcard for every place ================= */
var STATUS_TEXT = {dream:'Dreaming of it', planned:'Planned', been:'Been there'};
function escapeXml(s){ return String(s).replace(/[<>&"']/g, function(ch){ return {'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'}[ch]; }); }
function hasPin(t){ return t.lat !== '' && t.lat != null && t.lon !== '' && t.lon != null && isFinite(+t.lat) && isFinite(+t.lon); }
function inNepal(t){ return hasPin(t) && +t.lat > 26.3 && +t.lat < 30.5 && +t.lon > 80 && +t.lon < 88.3; }
function proj(lon, lat){ var x0 = 79.7, x1 = 88.5, y0 = 26.25, y1 = 30.5, k = Math.cos(28.3*RAD), sx = 800/((x1-x0)*k), H2 = (y1-y0)*sx; return {x:(lon - x0)*k*sx, y:(y1 - lat)*sx + (480 - H2)/2}; }
var travelView = 'nepal';
function renderTravel(){
  var svg = $('nepalMap'), NS = 'http://www.w3.org/2000/svg', items = sorted(S.travel), cfg = S.cfg;
  var d = NEPAL.map(function(p,i){ var q = proj(p[0],p[1]); return (i?'L':'M') + q.x.toFixed(1) + ',' + q.y.toFixed(1); }).join('') + 'Z';
  var a = proj(+cfg.aLon, +cfg.aLat), b = proj(+cfg.sLon, +cfg.sLat);
  svg.innerHTML = '<path class="land" d="'+d+'"/><path class="route" d="M'+a.x+','+a.y+' Q'+((a.x+b.x)/2)+','+(Math.min(a.y,b.y)-40)+' '+b.x+','+b.y+'"/>' +
    '<circle class="home" cx="'+a.x+'" cy="'+a.y+'" r="3.5"/><text class="home-l" x="'+a.x+'" y="'+(a.y+18)+'" text-anchor="middle">'+escapeXml((cfg.aCity||'').toUpperCase())+'</text>' +
    '<circle class="home" cx="'+b.x+'" cy="'+b.y+'" r="3.5"/><text class="home-l" x="'+b.x+'" y="'+(b.y-12)+'" text-anchor="middle">'+escapeXml((cfg.sCity||'').toUpperCase())+'</text>';
  items.filter(inNepal).forEach(function(t){ var q = proj(+t.lon, +t.lat), g = document.createElementNS(NS,'g'); g.setAttribute('class','pin ' + (t.status||'dream')); g.setAttribute('tabindex','0'); g.setAttribute('role','button'); g.setAttribute('aria-label', t.place + ', ' + STATUS_TEXT[t.status||'dream'] + '. Open postcard.');
    g.innerHTML = '<circle class="pulse" cx="'+q.x+'" cy="'+q.y+'" r="7"/><circle class="dot" cx="'+q.x+'" cy="'+q.y+'" r="7"/><text x="'+(q.x+12)+'" y="'+(q.y+5)+'">'+escapeXml(t.place)+'</text>';
    g.addEventListener('click', function(){ openPostcard(t); }); g.addEventListener('keydown', function(e){ if(e.key === 'Enter' || e.key === ' '){ e.preventDefault(); openPostcard(t); } });
    svg.appendChild(g); });
  var abroad = items.filter(function(t){ return hasPin(t) && !inNepal(t); }).length;
  $('worldTab').textContent = abroad ? 'The world · ' + abroad : 'The world';
  var un = $('unpinned'); un.textContent = ''; var unp = items.filter(function(t){ return !hasPin(t); });
  if(unp.length){ un.appendChild(el('span','date-tag','Still choosing where')); unp.forEach(function(t){ var c = el('button','chip', t.place || 'Somewhere'); c.type = 'button'; c.addEventListener('click', function(){ openPostcard(t); }); un.appendChild(c); }); }
  if(travelView === 'world') gDraw();
}
function setTravelView(v){ travelView = v; document.querySelectorAll('#travelSeg button').forEach(function(b){ b.setAttribute('aria-selected', b.dataset.v === v); }); $('vNepal').hidden = v !== 'nepal'; $('vWorld').hidden = v !== 'world'; if(v === 'world'){ gLayout(); gDraw(); gStart(); } }
document.querySelectorAll('#travelSeg button').forEach(function(b){ b.addEventListener('click', function(){ setTravelView(b.dataset.v); }); });

/* the globe: real coastlines as dots, drag to turn it */
var gCv = $('globe'), gx = gCv.getContext('2d'), gDots = (function(){ var a = []; for(var i=0;i<GEO.length;i+=6){ a.push([(parseInt(GEO.substr(i,3),36)/10 - 90)*RAD, (parseInt(GEO.substr(i+3,3),36)/10 - 180)*RAD]); } return a; })();
var gLam = 84*RAD, gPhi = 22*RAD, gVis = false, gRun = false, gLast = 0, gDrag = null, gPins = [], gS = 0, gD = 1, gHover = -1;
function gLayout(){ if(!gCv.clientWidth) return; gD = Math.min(window.devicePixelRatio||1, 2); gS = gCv.clientWidth; gCv.width = gCv.height = Math.round(gS*gD); }
function gProj(lat, lon){ var cl = Math.cos(lat), dl = lon - gLam; return {x:cl*Math.sin(dl), y:Math.cos(gPhi)*Math.sin(lat) - Math.sin(gPhi)*cl*Math.cos(dl), z:Math.sin(gPhi)*Math.sin(lat) + Math.cos(gPhi)*cl*Math.cos(dl)}; }
function gDraw(){
  if(!gS) gLayout(); if(!gS) return; var R = gS*.42, c = gS/2, t = performance.now();
  gx.setTransform(gD,0,0,gD,0,0); gx.clearRect(0,0,gS,gS);
  var halo = gx.createRadialGradient(c,c,R*.92,c,c,R*1.22); halo.addColorStop(0,'rgba(214,186,128,.4)'); halo.addColorStop(1,'rgba(214,186,128,0)'); gx.fillStyle = halo; gx.beginPath(); gx.arc(c,c,R*1.22,0,Math.PI*2); gx.fill();
  var sph = gx.createRadialGradient(c - R*.35, c - R*.4, R*.1, c, c, R); sph.addColorStop(0,'rgba(255,253,247,.96)'); sph.addColorStop(1,'rgba(230,214,182,.92)'); gx.fillStyle = sph; gx.beginPath(); gx.arc(c,c,R,0,Math.PI*2); gx.fill();
  gx.strokeStyle = 'rgba(183,154,92,.55)'; gx.lineWidth = 1; gx.stroke();
  for(var i=0;i<gDots.length;i++){ var dd = gDots[i], p = gProj(dd[0], dd[1]); if(p.z <= 0) continue; var np = dd[0] > 26.3*RAD && dd[0] < 30.5*RAD && dd[1] > 80*RAD && dd[1] < 88.3*RAD;
    gx.fillStyle = np ? 'rgba(168,103,93,'+(.55+.45*p.z)+')' : 'rgba(125,101,50,'+(.14+.56*p.z)+')'; gx.beginPath(); gx.arc(c + p.x*R, c - p.y*R, np ? 2.4 : 1.4*(.55+.45*p.z), 0, Math.PI*2); gx.fill(); }
  [[+S.cfg.aLat, +S.cfg.aLon],[+S.cfg.sLat, +S.cfg.sLon]].forEach(function(h){ var p = gProj(h[0]*RAD, h[1]*RAD); if(p.z > 0){ gx.fillStyle = '#2a251c'; gx.beginPath(); gx.arc(c+p.x*R, c-p.y*R, 2.2, 0, Math.PI*2); gx.fill(); } });
  gPins = [];
  sorted(S.travel).forEach(function(tr){ if(!hasPin(tr)) return; var p = gProj(+tr.lat*RAD, +tr.lon*RAD); if(p.z <= .03) return; var x = c+p.x*R, y = c-p.y*R, st = tr.status||'dream', pu = reduce ? .5 : (t/1000 % 2.4)/2.4;
    gx.strokeStyle = 'rgba(183,154,92,'+(.6*(1-pu))+')'; gx.lineWidth = 1; gx.beginPath(); gx.arc(x,y,5+pu*12,0,Math.PI*2); gx.stroke();
    gx.fillStyle = st === 'been' ? '#b79a5c' : st === 'planned' ? '#f1dfb5' : '#fff'; gx.strokeStyle = '#b79a5c'; gx.lineWidth = 1.6; gx.beginPath(); gx.arc(x,y,5,0,Math.PI*2); gx.fill(); gx.stroke();
    gPins.push({x:x, y:y, t:tr}); });
  gx.font = 'italic 14px "Cormorant Garamond", serif'; gx.fillStyle = '#2a251c';
  gPins.forEach(function(p, k){ if(inNepal(p.t) && k !== gHover) return; gx.fillText(p.t.place, p.x + 9, p.y + 4); });
}
function gLoop(now){ if(!gVis || travelView !== 'world'){ gRun = false; return; } var dt = Math.min(.05,(now-(gLast||now))/1000); gLast = now; if(!gDrag && !reduce && gHover < 0) gLam += dt*.1; gDraw(); requestAnimationFrame(gLoop); }
function gStart(){ if(gRun || !gVis || travelView !== 'world') return; gRun = true; gLast = 0; requestAnimationFrame(gLoop); }
function hitPin(x,y){ var b = -1, bd = 22; gPins.forEach(function(p,k){ var d = Math.hypot(p.x-x, p.y-y); if(d < bd){ bd = d; b = k; } }); return b; }
gCv.addEventListener('pointerdown', function(e){ gDrag = {x:e.clientX, y:e.clientY, lam:gLam, phi:gPhi, moved:false}; });
gCv.addEventListener('pointermove', function(e){ var r = gCv.getBoundingClientRect();
  if(gDrag){ var dx = e.clientX - gDrag.x, dy = e.clientY - gDrag.y; if(Math.abs(dx) + Math.abs(dy) > 5){ if(!gDrag.moved){ try{ gCv.setPointerCapture(e.pointerId); }catch(err){} } gDrag.moved = true; } if(gDrag.moved){ gLam = gDrag.lam - dx/(gS*.42)*.9; gPhi = clamp(gDrag.phi + dy/(gS*.42)*.9, -1.1, 1.1); if(reduce) gDraw(); } return; }
  gHover = hitPin(e.clientX - r.left, e.clientY - r.top); gCv.style.cursor = gHover > -1 ? 'pointer' : 'grab'; });
gCv.addEventListener('pointerup', function(e){ var r = gCv.getBoundingClientRect(), h = hitPin(e.clientX - r.left, e.clientY - r.top), moved = gDrag && gDrag.moved; gDrag = null; if(!moved && h > -1) openPostcard(gPins[h].t); });
gCv.addEventListener('pointercancel', function(){ gDrag = null; });
gCv.addEventListener('pointerleave', function(){ gHover = -1; });
if('IntersectionObserver' in window) new IntersectionObserver(function(es){ gVis = es[0].isIntersecting; if(gVis) gStart(); }).observe($('travel'));

/* postcard popup */
function openPostcard(t){
  var c = $('pcCard'); c.classList.remove('flip'); c.textContent = ''; c.setAttribute('aria-label', (t.place||'') + '. Tap to turn the postcard over.');
  var front = el('div','face front'), pic = media(t.photo,false,t.place) || placeholder(); if(t.photo) makeZoomable(pic, [{id:t.photo, video:false, caption:t.place}], 0, t.place); front.appendChild(pic); var lbl = el('div','lbl'); lbl.appendChild(el('span',null,t.region||'')); lbl.appendChild(el('b',null,t.place||'')); front.appendChild(lbl);
  var back = el('div','face back'); back.appendChild(el('div','msg', t.why || ''));
  var addr = el('div','addr'); addr.appendChild(el('span',null,'To')); addr.appendChild(el('b',null,'Aayush & Sandhya')); addr.appendChild(el('span',null, STATUS_TEXT[t.status||'dream'])); back.appendChild(addr);
  back.appendChild(el('div','stampbox', inNepal(t) ? 'Nepal' : (t.region || 'Abroad')));
  if(t.status === 'been'){ var pm = el('div','postmark'), sp = el('span'); sp.appendChild(document.createTextNode('Visited')); if(t.visitedAt){ sp.appendChild(el('br')); sp.appendChild(document.createTextNode(fmtDay.format(new Date(t.visitedAt+'T00:00:00Z')))); } pm.appendChild(sp); back.appendChild(pm); }
  c.appendChild(front); c.appendChild(back); openModal('pcModal','pcClose');
}
$('pcCard').addEventListener('click', function(){ $('pcCard').classList.toggle('flip'); });
