'use strict';
/* ================= Birthday letter: slow writing, gift box, scratch reveals, audio ================= */
var bdLetter = null, bdParts = [], bdTyping = false, bdTimer = null, bdPart = 0, bdChar = 0;
var bdPranked = false, bdSlide = 0, bdAudios = [], bdHearts = null, bdCelebrateTimer = null;
function bdShow(id, on){ var e = $(id); if(e) e.hidden = !on; }
function bdCleanup(){
  bdTyping = false; clearTimeout(bdTimer);
  bdAudios.forEach(function(a){ try{ a.pause(); }catch(e){} }); bdAudios = [];
  if(bdHearts){ clearInterval(bdHearts); bdHearts = null; }
  if(bdCelebrateTimer){ clearTimeout(bdCelebrateTimer); bdCelebrateTimer = null; }
  $('bdHearts').textContent = '';
  if(window.__musicRestore) window.__musicRestore();
}
function bdPlayFile(path, next){
  if(!path){ if(next) next(); return; }
  var a = el('audio'); a.src = path; a.preload = 'auto'; bdAudios.push(a);
  a.addEventListener('ended', function(){ if(next) next(); });
  a.addEventListener('error', function(){ if(next) next(); });
  try{ var p = a.play(); if(p && p.catch) p.catch(function(){ if(next) next(); }); }
  catch(e){ if(next) next(); }
}
function bdDrum(next){ bdPlayFile(String(S.cfg.birthdayDrumroll || '').trim(), next); }
function bdGiftBox(kind){
  var b = el('button','bd-giftbox'); b.type = 'button';
  b.setAttribute('aria-label', kind === 'first' ? 'Open your gift' : 'One last gift for you');
  b.innerHTML = '<span class="bd-box-lid"></span><span class="bd-box-base"></span><span class="bd-box-ribbon"></span><span class="bd-box-bow">♡</span>';
  b.addEventListener('click', function(){ if(kind === 'first' && !bdPranked) bdPrank(b); else bdFinalGift(b); });
  return b;
}
function bdTypeFrom(start){
  bdPart = start; bdChar = 0; bdTyping = true;
  var p = el('p'); $('bdBody').appendChild(p);
  (function step(){
    if(!bdTyping) return;
    var chars = Array.from(bdParts[bdPart] || '');
    if(bdChar < chars.length){
      var ch = chars[bdChar++]; p.textContent += ch;
      $('bdPaper').scrollTop = $('bdPaper').scrollHeight;
      var d = 40 + Math.random()*30;
      if(/[.,!?…]/.test(ch)) d += 220 + Math.random()*160;
      else if(ch === ' ') d += 15;
      else if(ch === '\n') d += 150;
      bdTimer = setTimeout(step, d); return;
    }
    bdPart++;
    if(bdPart === 3){ bdTyping = false; $('bdBody').appendChild(bdGiftBox('first')); $('bdPaper').scrollTop = $('bdPaper').scrollHeight; return; }
    if(bdPart >= bdParts.length){ bdTyping = false; bdAddFinalGift(); return; }
    p = el('p'); $('bdBody').appendChild(p); bdChar = 0;
    $('bdPaper').scrollTop = $('bdPaper').scrollHeight;
    bdTimer = setTimeout(step, 600 + Math.random()*300);
  })();
}
function bdAddFinalGift(){
  $('bdBody').appendChild(el('p','bd-cont','Lah aba chai gift heram hai kuchuri 😘'));
  $('bdBody').appendChild(bdGiftBox('final'));
  $('bdPaper').scrollTop = $('bdPaper').scrollHeight;
}
function bdType(){
  bdParts = String(bdLetter.body || '').split(/\n\s*\n/).map(function(s){ return s.trim(); }).filter(Boolean);
  if(!bdParts.length) bdParts = [''];
  $('bdBody').textContent = ''; $('bdPaper').scrollTop = 0;
  bdShow('bdSkip', true); bdTypeFrom(0);
}
function bdSkip(){
  bdTyping = false; clearTimeout(bdTimer); $('bdBody').textContent = '';
  bdParts.forEach(function(t, i){ $('bdBody').appendChild(el('p', null, t)); if(i === 2) $('bdBody').appendChild(bdGiftBox('first')); });
  bdAddFinalGift(); bdShow('bdSkip', false);
}
function bdScratch(box, hint, onReveal){
  var cv = el('canvas','bd-scratch'), w = box.clientWidth || 420, h = box.clientHeight || 260;
  cv.width = w; cv.height = h; box.style.position = box.style.position || 'relative'; box.appendChild(cv);
  var ctx = cv.getContext('2d'); if(!ctx){ cv.remove(); if(onReveal) onReveal(); return; }
  ctx.fillStyle = '#8e2b2b'; ctx.fillRect(0,0,w,h);
  ctx.fillStyle = 'rgba(255,222,160,.4)';
  for(var gx=14;gx<w;gx+=30) for(var gy=14;gy<h;gy+=30){ ctx.beginPath(); ctx.arc(gx,gy,1.6,0,Math.PI*2); ctx.fill(); }
  ctx.fillStyle = 'rgba(255,231,184,.6)'; ctx.font = '64px Georgia'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('♡', w/2, h/2);
  var drawing = false;
  function pt(e){ var r = cv.getBoundingClientRect(); return {x:e.clientX-r.left, y:e.clientY-r.top}; }
  function sw(e){ if(!drawing) return; var p = pt(e); ctx.globalCompositeOperation = 'destination-out'; ctx.beginPath(); ctx.arc(p.x,p.y,58,0,Math.PI*2); ctx.fill(); }
  function check(){
    var data = ctx.getImageData(0,0,w,h).data, clear = 0, total = 0;
    for(var k=3;k<data.length;k+=160){ total++; if(data[k] < 40) clear++; }
    if(total && clear/total > .16){ cv.remove(); if(onReveal) onReveal(); }
  }
  cv.addEventListener('pointerdown', function(e){ drawing = true; cv.classList.add('scratching'); try{ cv.setPointerCapture(e.pointerId); }catch(err){} sw(e); check(); });
  cv.addEventListener('pointermove', function(e){ sw(e); check(); });
  cv.addEventListener('pointerup', function(){ drawing = false; cv.classList.remove('scratching'); check(); });
  cv.addEventListener('pointercancel', function(){ drawing = false; cv.classList.remove('scratching'); check(); });
}
function bdPrank(btn){
  btn.remove(); bdPranked = true; ls('aayushya_bd_pranked', true);
  bdShow('bdLetterView', false); bdShow('bdPrankView', true);
  var t = $('bdPrankText'); t.classList.remove('revealed'); bdShow('bdBack', false);
  bdDrum(function(){
    bdScratch(t, '', function(){
      t.classList.add('revealed'); bdShow('bdBack', true);
      bdPlayFile(String(S.cfg.birthdayPrank || '').trim());
    });
  });
}
function bdBack(){ bdShow('bdPrankView', false); bdShow('bdLetterView', true); bdTypeFrom(3); }
function bdSlides(){
  var p = (bdLetter.photos || []).filter(Boolean);
  return [
    {id:p[0] || null, cap:'A little something just for you ♡', pop:''},
    {id:p[1] || null, cap:'Nah, there is more…', pop:"You thought this boy just gave you that? nah there's more..."},
    {id:p[2] || null, cap:'The next one…', pop:'Coming soon to your location... once this man arrives by your side. 🤭❤️'},
    {better:true, cap:'better luck next year 😜', pop:''}
  ];
}
function bdRenderSlide(i){
  var s = bdSlides()[i], st = $('bdStage'); st.textContent = '';
  if(s.better) st.appendChild(el('p','bd-better','better luck next year 😜'));
  else if(s.id) st.appendChild(frame(s.id, '4/3', s.cap));
  else {
    var ph = el('div','bd-ph'), art = el('div','bd-ph-art');
    art.innerHTML = '<svg viewBox="0 0 24 24"><use href="#i-' + (i === 1 ? 'moon' : 'heart') + '"/></svg>';
    ph.appendChild(art); ph.appendChild(el('p','bd-ph-msg', s.cap));
    ph.appendChild(el('small',null,'Add your real photo in Private room ♡')); st.appendChild(ph);
  }
  if(!reduce && st.animate) st.animate([{opacity:.25,transform:'translateX(18px)'},{opacity:1,transform:'none'}], {duration:450,easing:'ease-out'});
  bdShow('bdPop', false); bdShow('bdFinal', false); bdShow('bdReplay', false);
}
function bdStageSlide(i, scratch){
  bdSlide = i; bdRenderSlide(i);
  if(scratch) bdDrum(function(){
    bdScratch($('bdStage'), '', function(){
      var s = bdSlides()[i];
      if(s.pop){ $('bdPop').textContent = s.pop; bdShow('bdPop', true); }
      if(s.better) setTimeout(bdFinishCelebration, reduce ? 200 : 2800);
    });
  });
}
function bdGo(i){
  if(i < 0 || i > 3 || $('bdStage .bd-scratch')) return;
  bdStageSlide(i, i > bdSlide);
}
function bdFinalGift(btn){
  btn.remove(); bdShow('bdLetterView', false); bdShow('bdGiftView', true); bdStageSlide(0, true);
}
function bdFloatHearts(){
  $('bdHearts').textContent = ''; if(reduce) return;
  if(bdHearts) clearInterval(bdHearts);
  bdHearts = setInterval(function(){
    var h = el('span','bd-heart','♥'); h.style.left = (8 + Math.random()*84) + '%'; h.style.animationDelay = (Math.random()*.8) + 's';
    $('bdHearts').appendChild(h); setTimeout(function(){ h.remove(); }, 5000);
  }, 260);
}
function bdFinishCelebration(){
  closeModal('birthdayModal');
  var c = $('bdCelebrate'), box = $('bdBalloons'), colors = ['#c4574a','#e0b358','#8e2b2b','#d9a24a','#b03a3a','#e8c77c'];
  box.textContent = '';
  for(var k=0;k<14;k++){
    var b = el('span','bd-balloon');
    b.style.setProperty('--c', colors[k % colors.length]);
    b.style.left = (3 + Math.random()*92) + '%';
    b.style.animationDelay = (Math.random()*3) + 's';
    b.style.animationDuration = (6 + Math.random()*3) + 's';
    box.appendChild(b);
  }
  c.hidden = false; c.setAttribute('aria-hidden','false');
  bdPlayFile(String(S.cfg.birthdayVoice || '').trim(), function(){ bdPlayFile(String(S.cfg.birthdayTune || '').trim()); });
  bdCelebrateTimer = setTimeout(function(){ c.hidden = true; box.textContent = ''; c.setAttribute('aria-hidden','true'); }, 12000);
}
function openBirthday(l, env){
  if(isSealed(l, Date.now())){ toast('Sealed until ' + fmtLong.format(l.unlockAt) + '.'); return; }
  bdCleanup(); bdLetter = l; bdSlide = 0; bdPranked = ls('aayushya_bd_pranked') === true;
  $('bdPaper').classList.remove('opened');
  bdShow('bdLetterView', true); bdShow('bdPrankView', false); bdShow('bdGiftView', false); bdShow('bdSkip', true);
  bdShow('bdFinal', false); bdShow('bdReplay', false); $('bdBody').textContent = '';
  if(env && env.animate && !reduce) env.animate([{transform:'rotateY(0deg)'},{transform:'rotateY(-25deg)'}], {duration:600, easing:'ease-in-out'});
  if(window.__musicSpecial) window.__musicSpecial(String(S.cfg.birthdayTrack || '').trim());
  if(!$('birthdayModal').classList.contains('open')) openModal('birthdayModal','bdClose', bdCleanup);
  setTimeout(function(){ $('bdPaper').classList.add('opened'); bdType(); }, reduce ? 0 : 650);
}
$('bdClose').addEventListener('click', function(){ closeModal('birthdayModal'); });
$('bdSkip').addEventListener('click', bdSkip);
$('bdBack').addEventListener('click', bdBack);
$('bdReplay').addEventListener('click', function(){
  bdAudios.forEach(function(a){ try{ a.pause(); }catch(e){} }); bdAudios = [];
  bdShow('bdFinal', false); bdShow('bdReplay', false); bdSlide = 0; bdStageSlide(0, true);
});
swipeHandler($('bdStage'), function(){ if(bdSlide < 3) bdGo(bdSlide+1); }, function(){ if(bdSlide > 0) bdGo(bdSlide-1); });
$('bdCelebrate').addEventListener('click', function(){
  this.hidden = true; this.setAttribute('aria-hidden','true'); $('bdBalloons').textContent = '';
  if(bdCelebrateTimer){ clearTimeout(bdCelebrateTimer); bdCelebrateTimer = null; }
});
