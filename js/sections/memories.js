'use strict';
/* ================= Memories ================= */
function renderMemories(){
  var box = $('stories'), dots = $('storyDots'); box.textContent = ''; dots.textContent = '';
  sorted(S.memories).forEach(function(m, i){
    var c = el('button','card glass'); c.type = 'button'; c.setAttribute('aria-label', 'Open memory: ' + (m.title || ''));
    var f = frame(m.photos && m.photos[0], '4/5', m.title); if(m.photos && m.photos.length > 1) f.appendChild(el('span','count', m.photos.length + ' photos')); c.appendChild(f);
    var b = el('div','body'); b.appendChild(el('span','date-tag', m.date || '')); b.appendChild(el('h3',null,m.title || 'Untitled')); if(m.caption) b.appendChild(el('p','cap',m.caption));
    c.appendChild(b); c.addEventListener('click', function(){ openMemory(m); }); box.appendChild(c); dots.appendChild(el('i', i===0?'on':''));
  });
}
enableDragScroll($('stories')); linkDots($('stories'), $('storyDots'));
enableDragScroll($('mmGallery'));
function openMemory(m){
  $('mmDate').textContent = m.date || ''; $('mmTitle').textContent = m.title || '';
  var g = $('mmGallery'), items = []; g.textContent = '';
  (m.photos && m.photos.length ? m.photos : [null]).forEach(function(p){ g.appendChild(frame(p, '4/3', m.title)); items.push({id:p, video:false, caption:m.title}); });
  if(m.video){ var vf = el('figure','frame'); vf.style.setProperty('--ar','16/9'); vf.appendChild(media(m.video,true)); g.appendChild(vf); items.push({id:m.video, video:true, caption:m.title}); }
  setupGallery(g, $('mmDots'), items, m.title);
  var body = $('mmBody'); body.textContent = ''; if(m.location){ var loc = el('p','date-tag', m.location); loc.style.marginBottom = '12px'; body.appendChild(loc); }
  body.appendChild(words(m.body, m.prompt)); openModal('memModal', 'mmClose');
}
