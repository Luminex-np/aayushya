'use strict';
/* ================= Photo dots and fullscreen viewer for multi-photo albums ================= */
var phItems = [], phIdx = 0;
function showPhoto(i){
  var n = phItems.length; if(!n) return;
  phIdx = ((i % n) + n) % n;
  var it = phItems[phIdx], st = $('phStage');
  st.textContent = ''; st.classList.remove('zoomed');
  st.appendChild(media(it.id, !!it.video, it.caption) || placeholder());
  $('phCount').textContent = (phIdx+1) + ' / ' + n;
  $('phCap').textContent = it.caption || '';
  var dots = $('phDots'); dots.textContent = '';
  for(var k=0;k<n;k++){
    var d = el('button','gdot' + (k===phIdx ? ' on' : '')); d.type = 'button';
    d.setAttribute('aria-label', 'Photo ' + (k+1));
    d.addEventListener('click', function(){ var idx = k; return function(){ showPhoto(idx); }; }());
    dots.appendChild(d);
  }
}
function makeZoomable(fig, items, i, caption){
  if(!fig) return fig;
  fig.classList.add('zoomable');
  fig.addEventListener('click', function(e){ e.stopPropagation(); openPhotoViewer(items, i, caption); });
  return fig;
}
function asPhotoItems(list){
  return (list || []).filter(function(x){ return x && (x.photo || x.id); }).map(function(x){ return {id:x.photo || x.id, video:!!x.video, caption:x.caption || x.title || x.place || x.text || ''}; });
}
function openPhotoViewer(items, i, caption){
  phItems = items || []; if(!phItems.length) return;
  showPhoto(i);
  if(!$('photoModal').classList.contains('open')) openModal('photoModal','phClose');
}
function setupGallery(box, dots, items, caption){
  box.scrollLeft = 0; dots.textContent = '';
  items.forEach(function(it,k){
    var d = el('button','gdot'); d.type = 'button'; d.setAttribute('aria-label','Photo ' + (k+1));
    d.addEventListener('click', function(){ var c = box.children[k]; if(c) box.scrollTo({left:c.offsetLeft - box.offsetLeft, behavior: reduce ? 'auto' : 'smooth'}); });
    dots.appendChild(d);
  });
  linkDots(box, dots);
  Array.prototype.forEach.call(box.children, function(fig,k){
    fig.classList.add('zoomable');
    fig.addEventListener('click', function(){ openPhotoViewer(items, k, caption); });
  });
  if(dots.children[0]) dots.children[0].classList.add('on');
}
$('photoModal').addEventListener('click', function(e){
  if(e.target === $('photoModal') || e.target === $('phStage')) closeModal('photoModal');
});
$('phClose').addEventListener('click', function(){ closeModal('photoModal'); });
$('phPrev').addEventListener('click', function(){ showPhoto(phIdx-1); });
$('phNext').addEventListener('click', function(){ showPhoto(phIdx+1); });
$('phStage').addEventListener('click', function(e){
  var im = e.target.closest ? e.target.closest('img') : null; if(!im) return;
  im.classList.toggle('zoom'); $('phStage').classList.toggle('zoomed', im.classList.contains('zoom'));
});
swipeHandler($('phStage'), function(){ showPhoto(phIdx+1); }, function(){ showPhoto(phIdx-1); });
document.addEventListener('keydown', function(e){
  if(!$('photoModal').classList.contains('open')) return;
  if(e.key === 'ArrowRight'){ showPhoto(phIdx+1); e.preventDefault(); }
  else if(e.key === 'ArrowLeft'){ showPhoto(phIdx-1); e.preventDefault(); }
  else if(e.key === 'Escape'){ closeModal('photoModal'); }
});
