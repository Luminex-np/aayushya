'use strict';
/* ================= Bucket list: a heart that draws itself as we go ================= */
var STAR_D = 'M0,-7 L2,-2.2 7,-2.2 3,1 4.5,6 0,3 -4.5,6 -3,1 -7,-2.2 -2,-2.2Z';
function heartPathD(size, cxp, cyp){ var d = ''; for(var i=0;i<=200;i++){ var p = heartAt(i/200); d += (i?'L':'M') + (cxp + p.x*size).toFixed(1) + ',' + (cyp + p.y*size).toFixed(1); } return d + 'Z'; }
function renderWishes(){
  var items = sorted(S.bucket), n = Math.max(items.length,1), done = items.filter(function(x){ return x.done; }).length, box = $('wishHeart');
  var V = 400, sc = 170, c0 = 200, cy0 = 214, d = heartPathD(sc, c0, cy0), NS = 'http://www.w3.org/2000/svg';
  box.textContent = '';
  var svg = document.createElementNS(NS,'svg'); svg.setAttribute('viewBox','0 0 '+V+' '+V); svg.setAttribute('aria-hidden','true');
  svg.innerHTML = '<path class="fill' + (items.length && done === items.length ? ' on' : '') + '" d="'+d+'"/><path class="base" d="'+d+'"/><path class="drawn" id="wishDrawn" d="'+d+'"/>';
  items.forEach(function(it, i){ var p = heartAt(i/n + .5/n), g = document.createElementNS(NS,'g'); g.setAttribute('class','star' + (it.done ? ' done' : '')); g.setAttribute('transform','translate('+(c0 + p.x*sc).toFixed(1)+','+(cy0 + p.y*sc).toFixed(1)+')'); g.innerHTML = '<path d="'+STAR_D+'"/>'; g.dataset.text = it.text; svg.appendChild(g); });
  box.appendChild(svg);
  var mid = el('div','mid', !items.length ? '' : (done === 0 ? 'Every star is waiting for us.' : (done === items.length ? 'All of it, together.' : 'One star at a time.'))); box.appendChild(mid);
  var tip = el('div','tip'); box.appendChild(tip);
  var path = svg.querySelector('#wishDrawn'), len = path.getTotalLength ? path.getTotalLength() : 1200; path.style.strokeDasharray = len; path.style.strokeDashoffset = len;
  requestAnimationFrame(function(){ requestAnimationFrame(function(){ path.style.strokeDashoffset = len * (1 - done/n); }); });
  svg.querySelectorAll('.star').forEach(function(g){ g.style.cursor = 'default';
    g.addEventListener('pointerenter', function(){ var r = box.getBoundingClientRect(), gr = g.getBoundingClientRect(); tip.textContent = g.dataset.text; tip.style.left = (gr.left - r.left + gr.width/2)+'px'; tip.style.top = (gr.top - r.top)+'px'; tip.style.opacity = 1; });
    g.addEventListener('pointerleave', function(){ tip.style.opacity = 0; }); });
  var list = $('wishList'); list.textContent = '';
  items.forEach(function(it){
    var li = el('li','wish' + (it.done?' done':'')), mk = el('span','mk'); mk.innerHTML = '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>'; mk.setAttribute('aria-label', it.done ? 'Done' : 'Still to do');
    var tx = el('div'); tx.appendChild(el('div','t',it.text)); var meta = [];
    if(it.date){ var dd = new Date(it.date+'T00:00:00Z'); if(!isNaN(dd)) meta.push('By ' + fmtDay.format(dd)); }
    if(it.done && it.doneAt) meta.push('Done ' + fmtLong.format(it.doneAt));
    if(meta.length) tx.appendChild(el('div','meta', meta.join(' · '))); if(it.note) tx.appendChild(el('div','note', it.note));
    if(it.photo){ var f = frame(it.photo,'3/2',it.text); f.style.marginTop = '10px'; f.style.maxWidth = '260px'; makeZoomable(f, [{id:it.photo, video:false, caption:it.text}], 0, it.text); tx.appendChild(f); }
    li.appendChild(mk); li.appendChild(tx); list.appendChild(li);
  });
}
