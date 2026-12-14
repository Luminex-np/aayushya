'use strict';
/* ================= Birthday letter: slow writing, gift box, scratch reveals, audio ================= */
var bdLetter = null, bdParts = [], bdTyping = false, bdTimer = null, bdPart = 0, bdChar = 0;
var bdSlide = 0, bdAudios = [], bdHearts = null, bdCelebrateTimer = null, bdScratchActive = false, bdIgnoreTapUntil = 0, bdDrumAudio = null;
var bdAsked = false, bdYesCount = 0, bdNoClicks = 0;
var bdYesLines = [
  'I knew you would say yes, my kuchuri ♡',
  'Two yeses… and you promise never to cheat me? 😜',
  'Will you struggle with me too, my love? ♡',
  'Be mine till death do us apart ♡',
  'And in every lifetime, again ♡',
  'Choose me first, no matter what ♡',
  'Sure you want to be with me? Think more 😘',
  'Only two more yeses, my love ♡',
  'Almost there… you are mine now 😘',
  'There it is — stuck with me forever ♡'
];
function bdVal(name){
  return String((bdLetter && bdLetter['bd' + name]) || (S.cfg && S.cfg['birthday' + name]) || '').trim();
}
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
  if(!path){ if(next) next(); return null; }
  bdAudios.forEach(function(old){ if(old === bdDrumAudio) bdDrumAudio = null; try{ old.pause(); }catch(e){} });
  bdAudios = [];
  if(window.__musicPause) window.__musicPause();
  var a = el('audio'), finished = false;
  a.src = path; a.preload = 'auto'; bdAudios.push(a);
  function done(){ if(finished) return; finished = true; if(window.__musicResume) window.__musicResume(); if(next) next(); }
  a.addEventListener('ended', done);
  a.addEventListener('error', done);
  try{ var p = a.play(); if(p && p.catch) p.catch(done); }
  catch(e){ done(); }
  return a;
}
function bdStopDrum(){
  if(bdDrumAudio){ try{ bdDrumAudio.pause(); }catch(e){} bdDrumAudio = null; }
}
function bdDrum(next){
  bdStopDrum();
  bdDrumAudio = bdPlayFile(bdVal('Drumroll'), next);
}
function bdGiftBox(kind){
  var b = el('button','bd-giftbox'); b.type = 'button';
  b.setAttribute('aria-label', kind === 'first' ? 'Open your gift' : 'One last gift for you');
  b.innerHTML = '<span class="bd-box-lid"></span><span class="bd-box-base"></span><span class="bd-box-ribbon"></span><span class="bd-box-bow">♡</span>';
  b.addEventListener('click', function(){ if(kind === 'first') bdPrank(b); else bdFinalGift(b); });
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
      var d = 60 + Math.random()*30;
      if(/[.,!?…]/.test(ch)) d += /[,]/.test(ch) ? 260 : 600;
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
  var grad = ctx.createLinearGradient(0,0,w,h); grad.addColorStop(0,'#f0d99f'); grad.addColorStop(.5,'#e2c075'); grad.addColorStop(1,'#f3e1b4');
  ctx.fillStyle = grad; ctx.fillRect(0,0,w,h);
  ctx.fillStyle = 'rgba(142,43,43,.18)';
  for(var gx=18;gx<w;gx+=34) for(var gy=18;gy<h;gy+=34){ ctx.beginPath(); ctx.arc(gx,gy,2,0,Math.PI*2); ctx.fill(); }
  ctx.fillStyle = 'rgba(142,43,43,.3)'; ctx.font = '72px Georgia'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('♡', w/2, h/2);
  var drawing = false, lastX = null;
  function pt(e){ var r = cv.getBoundingClientRect(); return {x:e.clientX-r.left, y:e.clientY-r.top}; }
  function sw(e){
    if(!drawing) return; var p = pt(e), s = 55; lastX = e.clientX;
    ctx.globalCompositeOperation = 'destination-out'; ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.moveTo(p.x, p.y + s*.4);
    ctx.bezierCurveTo(p.x - s*1.3, p.y - s*.45, p.x - s*.55, p.y - s*1.2, p.x, p.y - s*.5);
    ctx.bezierCurveTo(p.x + s*.55, p.y - s*1.2, p.x + s*1.3, p.y - s*.45, p.x, p.y + s*.4);
    ctx.closePath(); ctx.fill();
  }
  function check(){
    var data = ctx.getImageData(0,0,w,h).data, clear = 0, total = 0;
    for(var k=3;k<data.length;k+=160){ total++; if(data[k] < 40) clear++; }
    if(total && clear/total > .12){
      cv.remove(); bdIgnoreTapUntil = Date.now() + 700; bdScratchActive = false;
      if(box.id === 'bdStage' && drawing && lastX !== null) bdSwipeX = lastX;
      if(onReveal) onReveal();
    }
  }
  cv.addEventListener('pointerdown', function(e){
    e.stopPropagation(); bdScratchActive = true; drawing = true; cv.classList.add('scratching');
    try{ cv.setPointerCapture(e.pointerId); }catch(err){} sw(e); check();
  });
  cv.addEventListener('pointermove', function(e){ e.stopPropagation(); sw(e); check(); });
  function endScratch(e){
    if(e) e.stopPropagation();
    drawing = false; cv.classList.remove('scratching'); check();
    bdScratchActive = false;
  }
  cv.addEventListener('pointerup', endScratch);
  cv.addEventListener('pointercancel', endScratch);
}
function bdPrank(btn){
  btn.remove();
  bdShow('bdLetterView', false); bdShow('bdPrankView', true);
  var t = $('bdPrankText'); t.classList.remove('revealed'); bdShow('bdBack', false);
  bdScratch($('bdPrankStage'), '', function(){
    bdStopDrum();
    t.classList.add('revealed'); bdShow('bdBack', true);
    bdPlayFile(bdVal('Prank'));
  });
  bdDrum();
}
function bdBack(){ bdShow('bdPrankView', false); bdShow('bdLetterView', true); bdTypeFrom(3); }
function bdSlides(){
  var p = (bdLetter.photos || []).filter(Boolean);
  return [
    {id:p[0] || null, cap:'The skirt you once wished for ♡', pop:'', text:bdVal('SkirtText') || 'You once said you would love to wear a skirt — I remembered. ♡'},
    {id:p[1] || null, cap:'Nah, there is more…', pop:"You thought this boy just gave you that? nah there's more...", text:''},
    {id:bdVal('RingPhoto') || p[2] || null, cap:'A little promise for you ♡', pop:'', text:bdVal('RingText') || 'Marquise crystal, silver, minimal — a small promise that I am always yours. ♡'},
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
  if(s.text && !s.better) st.appendChild(el('p','bd-slide-cap', s.text));
  if(!reduce && st.animate) st.animate([{opacity:.25,transform:'translateX(18px)'},{opacity:1,transform:'none'}], {duration:450,easing:'ease-out'});
  bdShow('bdPop', false); bdShow('bdFinal', false); bdShow('bdReplay', false);
}
function bdStageSlide(i, scratch){
  bdSlide = i; bdRenderSlide(i);
  if(scratch){
    bdScratch($('bdStage'), '', function(){
      bdStopDrum();
      var s = bdSlides()[i];
      if(s.pop){ $('bdPop').textContent = s.pop; bdShow('bdPop', true); }
      if(s.better) setTimeout(bdFinishCelebration, reduce ? 200 : 2800);
    });
    bdDrum();
  }
}
function bdGo(i){
  if(i < 0 || i > 3 || bdScratchActive || $('bdStage .bd-scratch')) return;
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
function bdReturnToLetters(){
  var c = $('bdCelebrate'), v = $('bdVideo');
  c.hidden = true; c.setAttribute('aria-hidden','true'); c.classList.remove('film');
  $('bdCelebrateTitle').hidden = false;
  try{ v.pause(); }catch(e){} v.hidden = true; v.removeAttribute('src'); v.onended = v.onerror = v.ontimeupdate = null;
  $('bdAsk').hidden = true; $('bdYesField').textContent = ''; bdAsked = true;
  $('bdBalloons').textContent = ''; $('bdPetals').textContent = ''; $('bdPhotos').textContent = '';
  if(bdCelebrateTimer){ clearTimeout(bdCelebrateTimer); bdCelebrateTimer = null; }
  if(window.__musicResume) window.__musicResume();
  var card = document.querySelector('#envGrid .birthday-env') || document.getElementById('letters');
  if(card){
    if(card.scrollIntoView) card.scrollIntoView({behavior: reduce ? 'auto' : 'smooth', block:'center'});
    card.classList.remove('bd-return'); void card.offsetWidth; card.classList.add('bd-return');
    setTimeout(function(){ card.classList.remove('bd-return'); }, 1900);
  }
}
function bdRomance(){
  var box = $('bdPhotos'), petals = $('bdPetals'); box.textContent = ''; petals.textContent = '';
  var chosen = (bdLetter && bdLetter.celebrationPhotos || []).filter(Boolean);
  if(!chosen.length && bdLetter && bdLetter.photos) chosen = bdLetter.photos.filter(Boolean);
  chosen.slice(0,3).forEach(function(id){ box.appendChild(frame(id, '1/1', bdLetter.title || '')); });
  for(var k=0;k<16;k++){
    var s = el('span','bd-petal', k % 3 ? '♥' : '❀');
    s.style.left = (3 + Math.random()*94) + '%';
    s.style.animationDelay = (Math.random()*7) + 's';
    s.style.animationDuration = (7 + Math.random()*4) + 's';
    petals.appendChild(s);
  }
}
function bdParty(){
  var c = $('bdCelebrate'), box = $('bdBalloons'), colors = ['#c4574a','#e0b358','#8e2b2b','#d9a24a','#b03a3a','#e8c77c'];
  c.classList.remove('film'); $('bdCelebrateTitle').hidden = false;
  box.textContent = '';
  for(var k=0;k<22;k++){
    var b = el('span','bd-balloon');
    b.style.setProperty('--c', colors[k % colors.length]);
    b.style.left = (3 + Math.random()*92) + '%';
    b.style.animationDelay = (Math.random()*2.5) + 's';
    b.style.animationDuration = (5 + Math.random()*3) + 's';
    box.appendChild(b);
  }
  var fin = bdVal('Final'), voice = bdVal('Voice'), tune = bdVal('Tune');
  if(fin || voice || tune){
    bdPlayFile(fin, function(){ bdPlayFile(voice, function(){ bdPlayFile(tune); }); });
  } else if(window.__musicResume) window.__musicResume();
  bdCelebrateTimer = setTimeout(bdReturnToLetters, 11000);
}
function bdShowAsk(){
  bdYesCount = 0; bdNoClicks = 0;
  $('bdAskQ').textContent = bdVal('AskQuestion') || 'Be mine, in this life and every one after? ♡';
  $('bdAskSub').textContent = 'There is only one right answer, my love ♡';
  $('bdAskCount').textContent = ''; $('bdYes').style.transform = 'scale(1)';
  $('bdNo').style.transform = ''; $('bdNo').style.opacity = '1'; $('bdNo').style.display = '';
  $('bdAskArrow').hidden = true;
  $('bdYesField').textContent = '';
  var prog = $('bdAskProgress'), noprog = $('bdAskNoProgress'), petals = $('bdAskPetals');
  prog.textContent = ''; noprog.textContent = ''; petals.textContent = '';
  for(var k=0;k<10;k++) prog.appendChild(el('i','','♥'));
  for(var n=0;n<5;n++) noprog.appendChild(el('i','','♥'));
  for(var p=0;p<16;p++){
    var s = el('span','bd-ask-petal', p % 3 ? '♥' : '❀');
    s.style.left = (3 + Math.random()*94) + '%';
    s.style.animationDelay = (Math.random()*8) + 's';
    s.style.animationDuration = (8 + Math.random()*4) + 's';
    petals.appendChild(s);
  }
  $('bdAsk').hidden = false;
}
function bdSprinkleYes(n, big, from){
  var words = from === 'no' ? ['Yes? ♡'] : ['Yes 😘','YES🫶🏻','yes ♡','YES ♡','Yes forever ♡'];
  for(var k=0;k<n;k++){
    var w = el('span','bd-yes-word', words[Math.floor(Math.random()*words.length)]);
    w.style.left = (3 + Math.random()*92) + '%'; w.style.top = (4 + Math.random()*88) + '%';
    w.style.fontSize = (big ? 1.6 + Math.random()*2.6 : 1 + Math.random()*2.2) + 'rem';
    w.style.animationDelay = (Math.random()*.4) + 's';
    $('bdYesField').appendChild(w);
  }
}
function bdTrackYes(grow){
  $('bdYes').style.transform = 'scale(' + (1 + Math.min(bdYesCount,10)*grow + bdNoClicks*.12) + ')';
  $('bdAskCount').textContent = bdYesCount + ' / 10';
  Array.prototype.forEach.call($('bdAskProgress').children, function(h,k){ h.classList.toggle('on', k < bdYesCount); });
}
function bdCheckDone(){
  if(bdYesCount < 10) return;
  bdSprinkleYes(44, true, 'yes');
  setTimeout(function(){
    $('bdAsk').hidden = true; $('bdYesField').textContent = ''; bdAsked = true;
    var v = $('bdVideo'); try{ var p = v.play(); if(p && p.catch) p.catch(function(){}); }catch(e){}
  }, reduce ? 200 : 1600);
}
function bdYesClick(){
  bdYesCount++;
  $('bdAskSub').textContent = bdYesLines[Math.min(bdYesCount,10) - 1];
  bdTrackYes(.2); bdSprinkleYes(1, false, 'yes'); bdCheckDone();
}
function bdNoClick(){
  bdNoClicks++;
  var lines = [
    'Please? I am just asking 🥺',
    'You know this is not the answer, my love ♡',
    'Try the other button, my love ♡',
    'Are you seriously thinking no? 🥺',
    'There is never a no for you, my love ♡'
  ];
  $('bdAskSub').textContent = lines[Math.min(bdNoClicks,5) - 1];
  Array.prototype.forEach.call($('bdAskNoProgress').children, function(h,k){ h.classList.toggle('on', k < bdNoClicks); });
  $('bdAskArrow').hidden = bdNoClicks !== 4;
  bdTrackYes(.3); bdSprinkleYes(2, true, 'no');
  var no = $('bdNo');
  if(bdNoClicks >= 5){ no.style.display = 'none'; $('bdAskArrow').hidden = true; }
  else {
    no.style.transform = 'translate(' + ((Math.random()*24-12)|0) + 'px,' + ((Math.random()*12-6)|0) + 'px) scale(' + (1 - bdNoClicks*.16) + ')';
    no.style.opacity = String(Math.max(.25, 1 - bdNoClicks*.16));
  }
}
function bdFinishCelebration(){
  closeModal('birthdayModal');
  var c = $('bdCelebrate'), v = $('bdVideo');
  $('bdBalloons').textContent = ''; c.hidden = false; c.setAttribute('aria-hidden','false');
  $('bdQuote').textContent = bdVal('Quote') || 'Wherever you go, I will go;\nwhere you live, I will live.\nYour circle will be my circle,\nand your God will be my God.\nWherever you die, I will die,\nand there I shall be buried.\nMay God punish me\nif anything but death separates us.';
  bdRomance();
  var vp = bdVal('Video');
  if(!vp){ bdParty(); return; }
  c.classList.add('film'); $('bdCelebrateTitle').hidden = true;
  bdAsked = false; $('bdAsk').hidden = true; $('bdYesField').textContent = '';
  var askAt = Number(bdVal('AskAt') || 12);
  v.ontimeupdate = function(){
    if(!bdAsked && v.currentTime >= askAt){ bdAsked = true; try{ v.pause(); }catch(e){} bdShowAsk(); }
  };
  v.src = vp; v.hidden = false; v.controls = false;
  if(window.__musicPause) window.__musicPause();
  function done(){ c.classList.remove('film'); v.hidden = true; v.removeAttribute('src'); bdParty(); }
  v.onended = done; v.onerror = done;
  try{ var p = v.play(); if(p && p.catch) p.catch(function(){ v.controls = true; }); }catch(e){ v.controls = true; }
}
function openBirthday(l, env){
  if(isSealed(l, Date.now())){ toast('Sealed until ' + fmtLong.format(l.unlockAt) + '.'); return; }
  bdCleanup(); bdLetter = l; bdSlide = 0;
  $('bdPaper').classList.remove('opened');
  bdShow('bdLetterView', true); bdShow('bdPrankView', false); bdShow('bdGiftView', false); bdShow('bdSkip', true);
  bdShow('bdFinal', false); bdShow('bdReplay', false); $('bdBody').textContent = '';
  if(env && env.animate && !reduce) env.animate([{transform:'rotateY(0deg)'},{transform:'rotateY(-25deg)'}], {duration:600, easing:'ease-in-out'});
  if(window.__musicSpecial) window.__musicSpecial(bdVal('Track'));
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
var bdSwipeX = null;
$('bdStage').addEventListener('pointerdown', function(e){
  if(bdScratchActive || $('bdStage .bd-scratch')) return;
  bdSwipeX = e.clientX;
});
function bdSwipeEnd(e){
  if(bdSwipeX === null) return;
  var dx = e.clientX - bdSwipeX; bdSwipeX = null;
  if(dx < -25 && bdSlide < 3) bdGo(bdSlide+1);
  else if(dx > 25 && bdSlide > 0) bdGo(bdSlide-1);
  else if(Math.abs(dx) <= 25 && Date.now() > bdIgnoreTapUntil && bdSlide < 3) bdGo(bdSlide+1);
}
window.addEventListener('pointerup', bdSwipeEnd);
window.addEventListener('pointercancel', function(){ bdSwipeX = null; });
$('bdCelebrate').addEventListener('click', bdReturnToLetters);
$('bdYes').addEventListener('click', bdYesClick);
$('bdNo').addEventListener('click', bdNoClick);
