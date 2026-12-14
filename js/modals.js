'use strict';
/* the animated sky and dust are hidden behind any open overlay: skip drawing them then */
window.__bgPaused = function(){ var c = document.getElementById('bdCelebrate'), a = document.getElementById('bdAsk'); return !!document.querySelector('.modal.open') || (c && !c.hidden) || (a && !a.hidden); };
/* ================= Modals ================= */
var lastFocus = null, modalCb = {};
function openModal(id, closeId, onClose){ lastFocus = document.activeElement; $(id).classList.add('open'); modalCb[id] = onClose; setTimeout(function(){ $(closeId).focus(); }, 50); }
function closeModal(id){ $(id).classList.remove('open'); if(modalCb[id]) modalCb[id](); modalCb[id] = null; if(lastFocus && lastFocus.focus) lastFocus.focus(); }
[['birthdayModal','bdClose'],['loveLetterModal','olClose'],['letterModal','lmClose'],['memModal','mmClose'],['secretModal','smClose'],['chModal','chClose'],['pcModal','pcClose']].forEach(function(p){
  $(p[1]).addEventListener('click', function(){ closeModal(p[0]); });
  $(p[0]).addEventListener('click', function(e){ if(e.target === $(p[0])) closeModal(p[0]); });
});
document.addEventListener('keydown', function(e){
  if(viewer.classList.contains('open')){ if(e.key === 'ArrowRight') showViewer(vIdx+1); if(e.key === 'ArrowLeft') showViewer(vIdx-1); if(e.key === 'Escape') closeViewer(); return; }
  if($('photoModal').classList.contains('open')) return;
  if($('chModal').classList.contains('open')){ if(e.key === 'ArrowRight') openChapter(chIdx+1); if(e.key === 'ArrowLeft') openChapter(chIdx-1); }
  if(e.key !== 'Escape') return;
  ['birthdayModal','loveLetterModal','letterModal','memModal','secretModal','chModal','pcModal'].forEach(function(id){ if($(id).classList.contains('open')) closeModal(id); });
  if(menu.classList.contains('open')) setMenu(false); if($('room').classList.contains('open')) closeRoom();
});
