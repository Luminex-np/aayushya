'use strict';
/* ================= Birthday letter: slow writing, gift box, scratch reveals, audio ================= */
var bdLetter = null, bdParts = [], bdTyping = false, bdTimer = null, bdPart = 0, bdChar = 0;
var bdSlide = 0, bdAudios = [], bdHearts = null, bdCelebrateTimer = null, bdScratchActive = false, bdIgnoreTapUntil = 0, bdDrumAudio = null;
var bdAsked = false, bdYesCount = 0, bdNoClicks = 0, bdLocked = false, bdAskTimers = [], bdLineTimer = null, bdStageW = 0, bdBtnW = 0;
var bdYesLines = [
  'Will you love me in my grumpy days too? 😌',
  'When life gets hard, will you hold my hand?',
  'Will you choose me first, no matter what?',
  'Will you still choose us after our worst fight?',
  'Halfway, kuchuri. Sadhai mero haat samatchau? ♡',
  'If life takes me far away, will you wait and still be my home?',
  'Promise to tell me when something hurts, not hide it?',
  'Will you grow old and silly with me?',
  'Last one. Yo janma ra arko pani, will you be mine?',
  "Then it's settled. Us, only us ♡"
];
var bdNoLines = [
  'Ouchhhh… please? I am just asking 🥺',
  'You know this is not the answer, my love ♡',
  'Try the other button, my love ♡',
  'Are you seriously thinking no? 🥺',
  'There is never a no for you, my love ♡'
];
function bdVal(name){
  return String((bdLetter && bdLetter['bd' + name]) || (S.cfg && S.cfg['birthday' + name]) || '').trim();
}
function bdShow(id, on){ var e = $(id); if(e) e.hidden = !on; }
function bdCleanup(){
  bdTyping = false; clearTimeout(bdTimer);
  bdAudios.forEach(function(a){ a._stopped = true; try{ a.pause(); }catch(e){} }); bdAudios = [];
  if(bdHearts){ clearInterval(bdHearts); bdHearts = null; }
  if(bdCelebrateTimer){ clearTimeout(bdCelebrateTimer); bdCelebrateTimer = null; }
  $('bdHearts').textContent = '';
  bdGiftReset();
  if($('bdAsk')) bdAskReset();
  if(window.__musicRestore) window.__musicRestore();
}
function bdPlayFile(path, next, duck){
  if(!path){ if(next) next(); return null; }
  /* mark replaced clips as stopped: a paused clip whose play() was still pending rejects,
     and its done() would otherwise resume the background music over the new clip */
  bdAudios.forEach(function(old){ if(old === bdDrumAudio){ bdDrumAudio = null; if(window.__musicDuck) window.__musicDuck(false); } old._stopped = true; try{ old.pause(); }catch(e){} });
  bdAudios = [];
  if(duck && window.__musicDuck) window.__musicDuck(true); else if(window.__musicPause) window.__musicPause();
  var a = el('audio'), finished = false;
  a.src = path; a.preload = 'auto'; bdAudios.push(a);
  function done(){ if(finished || a._stopped) return; finished = true; if(duck && window.__musicDuck) window.__musicDuck(false); else if(window.__musicResume) window.__musicResume(); if(next) next(); }
  a.addEventListener('ended', done);
  a.addEventListener('error', done);
  try{ var p = a.play(); if(p && p.catch) p.catch(done); }
  catch(e){ done(); }
  return a;
}
/* stopping the drum roll early (she scratched before it ended) must hand the birthday tune back,
   because the clip's own 'ended' never fires once it is marked stopped */
function bdStopDrum(keepQuiet){
  if(bdDrumAudio){
    bdDrumAudio._stopped = true; try{ bdDrumAudio.pause(); }catch(e){} bdDrumAudio = null;
    if(!keepQuiet && window.__musicDuck) window.__musicDuck(false);
  }
}
function bdDrum(next){
  bdStopDrum(true);
  bdDrumAudio = bdPlayFile(bdVal('Drumroll'), next, true); /* tune keeps playing quietly under the drum roll */
}
function bdGiftBox(kind){
  var b = el('button','bd-giftbox'); b.type = 'button';
  b.setAttribute('aria-label', kind === 'first' ? 'Open your gift' : 'One last gift for you');
  b.innerHTML = '<span class="bd-box-lid"></span><span class="bd-box-base"></span><span class="bd-box-ribbon"></span><span class="bd-box-bow">♡</span><span class="bd-box-knot"></span><span class="bd-box-tag">for you</span>';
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
  $('bdBody').appendChild(el('p','bd-cont','Jiskako matra maya 🤣 Aba chai timro real gift.'));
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
  /* red silk cover with a gold lattice, a gold frame and a medallion, like a hongbao */
  var grad = ctx.createLinearGradient(0,0,w,h); grad.addColorStop(0,'#b8262c'); grad.addColorStop(.55,'#8f1a20'); grad.addColorStop(1,'#a52128');
  ctx.fillStyle = grad; ctx.fillRect(0,0,w,h);
  ctx.strokeStyle = 'rgba(240,205,140,.16)'; ctx.lineWidth = 1;
  for(var gx=-h; gx<w+h; gx+=22){ ctx.beginPath(); ctx.moveTo(gx,0); ctx.lineTo(gx+h,h); ctx.stroke(); ctx.beginPath(); ctx.moveTo(gx+h,0); ctx.lineTo(gx,h); ctx.stroke(); }
  var sheen = ctx.createLinearGradient(0,0,w,0); sheen.addColorStop(.2,'rgba(255,230,200,0)'); sheen.addColorStop(.5,'rgba(255,230,200,.12)'); sheen.addColorStop(.8,'rgba(255,230,200,0)');
  ctx.fillStyle = sheen; ctx.fillRect(0,0,w,h);
  ctx.strokeStyle = 'rgba(233,199,125,.9)'; ctx.lineWidth = 2; ctx.strokeRect(9,9,w-18,h-18);
  ctx.strokeStyle = 'rgba(233,199,125,.45)'; ctx.lineWidth = 1; ctx.strokeRect(14,14,w-28,h-28);
  var mr = Math.min(46, Math.min(w,h)*.17), my = h/2 - mr*.45;
  var med = ctx.createRadialGradient(w/2 - mr*.3, my - mr*.35, 2, w/2, my, mr);
  med.addColorStop(0,'#fff4d0'); med.addColorStop(.55,'#e9c77d'); med.addColorStop(1,'#a87a2c');
  ctx.fillStyle = med; ctx.beginPath(); ctx.arc(w/2, my, mr, 0, Math.PI*2); ctx.fill();
  ctx.strokeStyle = 'rgba(120,70,10,.5)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(w/2, my, mr - 5, 0, Math.PI*2); ctx.stroke();
  ctx.fillStyle = '#9b1d22'; ctx.font = Math.round(mr*1.1) + 'px Georgia'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('♡', w/2, my + mr*.06);
  ctx.font = 'italic ' + Math.round(Math.max(16, Math.min(22, w/20))) + 'px "Cormorant Garamond", Georgia, serif'; ctx.fillStyle = '#f3d892';
  ctx.fillText(hint || 'Scratch here, maya ♡', w/2, my + mr + 30);
  ctx.font = 'italic 13px "Cormorant Garamond", Georgia, serif'; ctx.fillStyle = 'rgba(243,216,146,.7)';
  ctx.fillText('scratch to open', w/2, my + mr + 54);
  /* brush scales with the card; strokes are interpolated so fast swipes leave no gaps */
  var drawing = false, last = null, done = false, pending = false, s = Math.max(60, Math.min(w, h) * .26);
  function pt(e){ var r = cv.getBoundingClientRect(); return {x:(e.clientX-r.left)*(w/r.width), y:(e.clientY-r.top)*(h/r.height)}; }
  function stamp(x, y){
    ctx.beginPath();
    ctx.moveTo(x, y + s*.4);
    ctx.bezierCurveTo(x - s*1.3, y - s*.45, x - s*.55, y - s*1.2, x, y - s*.5);
    ctx.bezierCurveTo(x + s*.55, y - s*1.2, x + s*1.3, y - s*.45, x, y + s*.4);
    ctx.closePath(); ctx.fill();
  }
  function sw(e){
    if(!drawing || done) return; var p = pt(e);
    ctx.globalCompositeOperation = 'destination-out'; ctx.fillStyle = '#000';
    if(last){
      var dx = p.x - last.x, dy = p.y - last.y, n = Math.ceil(Math.sqrt(dx*dx + dy*dy) / (s*.35));
      for(var j=1;j<=n;j++) stamp(last.x + dx*j/n, last.y + dy*j/n);
    } else stamp(p.x, p.y);
    last = p;
    if(!reduce && Math.random() < .35){
      var sp = el('span','bd-spark', Math.random() < .5 ? '✦' : '·'), r = cv.getBoundingClientRect(), br = box.getBoundingClientRect();
      sp.style.left = (p.x * r.width / w + r.left - br.left) + 'px'; sp.style.top = (p.y * r.height / h + r.top - br.top) + 'px';
      sp.style.setProperty('--dx', (Math.random()*40 - 20) + 'px'); box.appendChild(sp); setTimeout(function(){ sp.remove(); }, 900);
    }
  }
  function reveal(){
    done = true; drawing = false; bdIgnoreTapUntil = Date.now() + 700; bdScratchActive = false;
    cv.style.transition = 'opacity .45s ease-out'; cv.style.opacity = '0'; cv.style.pointerEvents = 'none';
    setTimeout(function(){ cv.remove(); }, 460);
    if(onReveal) onReveal();
  }
  function check(){
    pending = false; if(done) return;
    var data = ctx.getImageData(0,0,w,h).data, clear = 0, total = 0;
    for(var k=3;k<data.length;k+=160){ total++; if(data[k] < 40) clear++; }
    if(total && clear/total > .15) reveal();
  }
  function queueCheck(){ if(!pending && !done){ pending = true; requestAnimationFrame(check); } }
  cv.addEventListener('pointerdown', function(e){
    e.stopPropagation(); if(done) return; bdScratchActive = true; drawing = true; last = null; cv.classList.add('scratching');
    try{ cv.setPointerCapture(e.pointerId); }catch(err){} sw(e); queueCheck();
  });
  cv.addEventListener('pointermove', function(e){ e.stopPropagation(); sw(e); queueCheck(); });
  function endScratch(e){
    if(e) e.stopPropagation();
    drawing = false; last = null; cv.classList.remove('scratching'); check();
    if(!done) bdScratchActive = false;
  }
  cv.addEventListener('pointerup', endScratch);
  cv.addEventListener('pointercancel', endScratch);
}
var bdGiftTimers = [], bdRun = 0;
function bdLater(fn, ms){ bdGiftTimers.push(setTimeout(fn, ms)); }
/* short synthesized effects: 'error' = two descending beeps, 'yay' = rising chime */
var bdSfxCtx = null;
/* unlock sound on the first tap: Safari/iOS keep Web Audio silent unless it starts inside a tap */
(function(){
  try{ if(navigator.audioSession) navigator.audioSession.type = 'playback'; }catch(e){} /* iOS 17+: play even with the silent switch on */
  function unlock(){
    var AC = window.AudioContext || window.webkitAudioContext; if(!AC) return;
    try{ bdSfxCtx = bdSfxCtx || new AC(); }catch(e){ return; }
    if(bdSfxCtx.state === 'suspended' && bdSfxCtx.resume) bdSfxCtx.resume();
    try{ var b = bdSfxCtx.createBuffer(1, 1, 22050), s = bdSfxCtx.createBufferSource(); s.buffer = b; s.connect(bdSfxCtx.destination); s.start(0); }catch(e){}
    if(bdSfxCtx.state === 'running'){ ['pointerdown','touchend','keydown'].forEach(function(ev){ document.removeEventListener(ev, unlock, true); }); }
  }
  ['pointerdown','touchend','keydown'].forEach(function(ev){ document.addEventListener(ev, unlock, true); });
})();
function bdSfx(kind){
  var AC = window.AudioContext || window.webkitAudioContext; if(!AC) return;
  try{ bdSfxCtx = bdSfxCtx || new AC(); }catch(e){ return; }
  var ac = bdSfxCtx; if(ac.state === 'suspended' && ac.resume) ac.resume();
  function tone(f, t, dur, type, vol){
    var o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + dur + .02);
  }
  var t = ac.currentTime + .02;
  if(kind === 'chime'){
    var base = [659.25, 783.99, 987.77, 1174.66][(Math.random()*4)|0];
    tone(base, t, 1.6, 'sine', .16); tone(base * 2, t, .9, 'sine', .04); return;
  }
  if(kind === 'tick'){ tone(1046.5, t, .18, 'sine', .14); tone(523.25, t, .25, 'triangle', .05); return; }
  if(kind === 'bless'){ [392, 493.88, 587.33, 783.99].forEach(function(f, i){ tone(f, t + i*.18, 2.4, 'sine', .12); }); return; }
  if(kind === 'blow'){
    var len = ac.sampleRate * .7, buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0);
    for(var n=0;n<len;n++) d[n] = (Math.random()*2 - 1) * Math.pow(1 - n/len, 2);
    var src = ac.createBufferSource(), f = ac.createBiquadFilter(), gg = ac.createGain();
    src.buffer = buf; f.type = 'bandpass'; f.frequency.value = 900; gg.gain.value = .25;
    src.connect(f); f.connect(gg); gg.connect(ac.destination); src.start(t); return;
  }
  if(kind === 'thud'){
    var o = ac.createOscillator(), g = ac.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(42, t + .35);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.7, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + .5);
    o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + .55);
    var nl = ac.sampleRate * .18, nb = ac.createBuffer(1, nl, ac.sampleRate), nd = nb.getChannelData(0);
    for(var u=0;u<nl;u++) nd[u] = (Math.random()*2 - 1) * Math.pow(1 - u/nl, 3);
    var ns = ac.createBufferSource(), nf = ac.createBiquadFilter(), ng = ac.createGain();
    ns.buffer = nb; nf.type = 'lowpass'; nf.frequency.value = 700; ng.gain.value = .5; ns.connect(nf); nf.connect(ng); ng.connect(ac.destination); ns.start(t); return;
  }
  if(kind === 'whoosh'){
    var wl = ac.sampleRate * .28, wb = ac.createBuffer(1, wl, ac.sampleRate), wd = wb.getChannelData(0);
    for(var q=0;q<wl;q++) wd[q] = (Math.random()*2 - 1) * Math.sin(Math.PI * q / wl);
    var ws = ac.createBufferSource(), wf = ac.createBiquadFilter(), wg = ac.createGain();
    ws.buffer = wb; wf.type = 'bandpass'; wf.Q.value = 2; wf.frequency.setValueAtTime(500, t); wf.frequency.exponentialRampToValueAtTime(2600, t + .26);
    wg.gain.value = .35; ws.connect(wf); wf.connect(wg); wg.connect(ac.destination); ws.start(t);
    tone(880, t + .05, .12, 'sine', .05); return;
  }
  if(kind === 'error'){ tone(520, t, .16, 'square', .12); tone(390, t + .2, .26, 'square', .12); }
  else { [523.25, 659.25, 783.99, 1046.5].forEach(function(f, i){ tone(f, t + i*.11, i === 3 ? .7 : .22, 'triangle', .28); }); tone(1568, t + .44, .6, 'sine', .08); }
}
function bdGiftReset(){
  bdRun++; bdGiftTimers.forEach(clearTimeout); bdGiftTimers = [];
  document.querySelectorAll('.bd-load,.bd-after,.bd-chase').forEach(function(n){ n.remove(); });
}
function bdLoader(host){
  var w = el('div','bd-load'), msg = el('p','bd-load-msg'), track = el('div','bd-load-track'), bar = el('div','bd-load-bar'), fill = el('i'), pct = el('small');
  var heart = el('span','bd-load-heart'), beat = el('span', null, '✿'), cur = 0, raf = 0;
  heart.appendChild(beat); bar.appendChild(fill); track.appendChild(bar); track.appendChild(heart);
  w.appendChild(msg); w.appendChild(track); w.appendChild(pct); host.appendChild(w); pct.textContent = '0%';
  w.style.visibility = 'hidden'; /* nothing to peek at under the scratch card */
  return {
    box:w,
    say:function(t, cb){ bdTypeInto(msg, t, cb); },
    show:function(){ w.style.visibility = ''; },
    to:function(n, sec){
      var ease = 'cubic-bezier(.25,.8,.3,1)';
      fill.style.transition = 'width ' + sec + 's ' + ease; heart.style.transition = 'left ' + sec + 's ' + ease;
      void fill.offsetWidth; fill.style.width = n + '%'; heart.style.left = n + '%';
      /* count the number up alongside the bar */
      var from = cur, t0 = performance.now(), ms = sec * 1000; cancelAnimationFrame(raf);
      (function tick(now){
        var k = Math.min(1, (now - t0) / ms), e = 1 - Math.pow(1 - k, 3);
        cur = Math.round(from + (n - from) * e); pct.textContent = cur + '%';
        if(k < 1 && w.isConnected) raf = requestAnimationFrame(tick);
      })(t0);
    },
    fail:function(t, cb){ cancelAnimationFrame(raf); beat.textContent = '✿'; w.classList.remove('fail'); void w.offsetWidth; w.classList.add('fail'); bdTypeInto(msg, t, cb); },
    retry:function(){ w.classList.remove('fail'); beat.textContent = '✿'; },
    win:function(t, cb){
      w.classList.remove('fail'); w.classList.add('win'); beat.textContent = '❀'; bdTypeInto(msg, t, cb);
      /* the red thread ties itself into a heart between the two moons */
      var knot = document.createElementNS('http://www.w3.org/2000/svg','svg'); knot.setAttribute('class','bd-load-knot'); knot.setAttribute('viewBox','0 0 46 42'); knot.setAttribute('overflow','visible');
      knot.innerHTML = '<path pathLength="100" d="M2 36 C10 36 14 33 23 38 C14 30 4 22 6 13 C8 4 19 3 23 13 C27 3 38 4 40 13 C42 22 32 30 23 38 C32 33 36 36 44 36"/>';
      track.appendChild(knot);
      if(reduce) return;
      for(var k=0;k<14;k++){
        var h = el('span','bd-load-burst', k % 3 ? '✿' : '✦'), a = Math.PI*2*k/14, r = 60 + Math.random()*50;
        h.style.setProperty('--dx', Math.cos(a)*r + 'px'); h.style.setProperty('--dy', Math.sin(a)*r + 'px');
        h.style.animationDelay = (Math.random()*.15) + 's'; track.appendChild(h);
      }
    }
  };
}
/* type text into a node letter by letter; timers go through bdLater so bdGiftReset stops them */
function bdTypeInto(node, text, cb, slow){
  text = String(text).replace(/ (\S+)$/, '\u00a0$1'); /* keep the last word + emoji together so an emoji never wraps onto a line alone */
  var chars = Array.from(text), i = 0; node.textContent = '';
  if(reduce){ node.textContent = text; if(cb) bdLater(cb, 0); return; }
  (function next(){
    if(i >= chars.length){ if(cb) cb(); return; }
    var ch = chars[i++]; node.textContent += ch;
    /* slow mode reads like a person typing: a pause after each line and sentence */
    bdLater(next, !slow ? 38 : ch === '\n' ? 650 : /[?.,!]/.test(ch) ? 260 : 85 + Math.random()*35);
  })();
}
/* run [delay, action] pairs one after another */
function bdSteps(list){
  var at = 0; list.forEach(function(x){ at += x[0]; bdLater(x[1], at); });
}
function bdPrank(btn){
  btn.remove(); bdGiftReset();
  bdShow('bdLetterView', false); bdShow('bdPrankView', true);
  var stage = $('bdPrankStage'), t = $('bdPrankText');
  t.hidden = true; bdShow('bdBack', false); $('bdBack').textContent = 'Continue Letter ♡';
  var L = bdLoader(stage);
  var run = bdRun;
  bdScratch(stage, '', function(){
    bdStopDrum(); L.show();
    L.say('Wait, maya… the best gifts take their time to unwrap 🎁', function(){
      L.to(40, 1.4);
      bdLater(function(){
        L.say('Wrapping it with all the love I have for you… this might take forever 💕', function(){
          L.to(80, 1.4);
          bdLater(function(){
            L.say('99%… almost thereee', function(){
              L.to(99, 3);
              bdLater(function(){
                bdSfx('error'); L.fail('Gift unpacking failed 💔 Nothing I found came close to being as cute as you. Try again next year 😉');
                bdPlayFile(bdVal('Prank'), function(){
                  if(run !== bdRun) return;
                  bdLater(function(){
                    var after = el('p','bd-after'); L.box.appendChild(after);
                    bdTypeInto(after, 'The real gift was never in a box. It’s me, yours for every birthday to come. No returns, no exchanges ❤️', function(){ bdShow('bdBack', true); });
                  }, 1200);
                });
              }, 3400);
            });
          }, 1500);
        });
      }, 1500);
    });
  });
  bdDrum();
}
/* second gift teaser: the box runs from her taps a few times, then lets itself be caught */
var bdChaseLines = [
  'Catch it first, maya 😉',
  'Too slow, kuchuri 😌',
  'Nope. You have to want it more 😏',
  'Okay, last time… maybe',
  'Fine, you win. You always do 🙈'
];
function bdChase(stage, run, done){
  var wrap = el('div','bd-chase'), say = el('p','bd-chase-say'), hud = el('div','bd-chase-hud');
  var box = el('button','bd-giftbox bd-runner'); box.type = 'button'; box.setAttribute('aria-label','Catch your gift');
  box.innerHTML = '<span class="bd-box-lid"></span><span class="bd-box-base"></span><span class="bd-box-ribbon"></span><span class="bd-box-bow">♡</span><span class="bd-box-knot"></span>';
  var tries = 0, dodges = 3, caught = false, x = 0, y = 0;
  wrap.appendChild(say); wrap.appendChild(hud); wrap.appendChild(box); stage.appendChild(wrap);
  function setHud(){ hud.innerHTML = 'tries <b>' + tries + '</b>'; }
  function tease(t){ say.textContent = t; say.classList.remove('pop'); void say.offsetWidth; say.classList.add('pop'); }
  function place(first){
    var W = wrap.clientWidth, H = wrap.clientHeight, bw = box.offsetWidth, bh = box.offsetHeight, top = say.offsetTop + say.offsetHeight + 8;
    var nx, ny, k = 0;
    do {
      nx = 10 + Math.random() * Math.max(0, W - bw - 20);
      ny = top + Math.random() * Math.max(0, H - bh - top - 10);
      k++;
    } while(!first && k < 20 && Math.hypot(nx - x, ny - y) < Math.min(W, 320) * .38);
    if(first){ nx = (W - bw) / 2; ny = top + Math.max(0, (H - bh - top) / 2); }
    x = nx; y = ny; box.style.left = x + 'px'; box.style.top = y + 'px';
  }
  setHud(); tease(bdChaseLines[0]); place(true);
  box.addEventListener('pointerdown', function(e){
    e.preventDefault(); e.stopPropagation();
    if(caught || run !== bdRun) return;
    tries++; setHud();
    if(tries <= dodges){
      bdSfx('whoosh'); tease(bdChaseLines[tries]); box.classList.remove('dodge'); void box.offsetWidth; box.classList.add('dodge'); place(false);
      return;
    }
    caught = true; bdSfx('chime'); tease(bdChaseLines[4]); wrap.classList.add('caught');
    bdLater(function(){ if(run !== bdRun) return; wrap.remove(); done(); }, 1700);
  });
}
function bdBack(){
  bdGiftReset();
  bdAudios.forEach(function(a){ a._stopped = true; try{ a.pause(); }catch(e){} }); bdAudios = [];
  if(window.__musicResume) window.__musicResume();
  bdShow('bdPrankView', false); bdShow('bdLetterView', true);
  if(!$('bdBody').querySelector('.bd-cont')) bdTypeFrom(3);
}
function bdSlides(){
  var p = (bdLetter.photos || []).filter(Boolean);
  return [
    /* slide 1: tonight's cupcake (cut together on call) beside tomorrow's real cake, when both photos are in */
    (function(){ var cake = bdLetter.bdCakePhoto || p[0] || null, cup = bdLetter.bdCupcakePhoto || null;
      var cz = bdLetter.bdCakeZoom || 'Next year, the first bite is from my hands. I hope this cake came out sweet, and as cute as I pictured it. Just like you 🎂 Now tell me… when can I expect you to be delivered to my place? 😏', uz = bdLetter.bdCupcakeZoom || 'Raati aba k garna sakinchha… yeslai nai hamro maya ko cake samjhera katamla. Tara aile hoina, hold it, ok? Call ma sangai 🧁 Ani wish garda… I am listening ♡';
      return cup && cake ? {id:cup, id2:cake, lab1:'tonight, on call', lab2:'tomorrow, all yours', clue:'Something sweet for you…', cap:'Your cakes 🎂', zoom:uz, zoom2:cz, text:'Sorry I couldn’t feed you this myself, maya. Aaja lai cupcake, call ma sangai katamla 🧁 Bholi yo vanilla timro… ani I hope I get my vanilla somewhere else also 😏'}
                         : {id:cake || cup, clue:'Something sweet for you…', cap:'Your cake 🎂', zoom:cake ? cz : uz, text:'Sorry I couldn’t feed you this myself, maya. Aaja lai cupcake, call ma sangai katamla 🧁 Bholi yo vanilla timro… ani I hope I get my vanilla somewhere else also 😏'}; })(),
    {id:bdLetter.bdFlowersPhoto || p[1] || null, clue:'Something that blooms…', cap:'Your flowers 💐', zoom:bdLetter.bdFlowersZoom || 'Flowers yei aaunchha ki arkai, I don’t know… maile pink sanga mix garera magako, cake ra box sanga match hos bhanera. Pink, because that is the colour you turn when I tease you 🌸', text:'And a cake can’t come alone. Flowers for my queen 💐👑'},
    /* slide 3 is a set: skirt + matching woolen sweater, shown side by side */
    {id:bdLetter.bdSkirtPhoto || p[2] || bdLetter.bdSweaterPhoto || null, id2:(bdLetter.bdSkirtPhoto || p[2]) ? (bdLetter.bdSweaterPhoto || null) : null, lab1:'the skirt you wanted', lab2:'so you stay warm in it', clue:'Something you once asked for 😌', cap:'Your set ♡', zoom:bdLetter.bdSkirtZoom || 'Story time: k diun, k chaiyo hola… sochdai sochdai harin bhaye ni. Lah aba yesto kura dinchhu jun timilai ramro lagos. K lagla ta? Kapda ma lagbhag sabai try garisakeu… then I remembered, you wanted one proper skirt. There it is. Click a pic for me 📸', zoom2:bdLetter.bdSweaterZoom || 'Ofc only skirt? Ani mathi k, bra matra laune? Haha 😏 Aba jaado season ma k hola… ali jun nabhako cardigan, uff, chha ta timro hai, bhanera sweater khojeko. Hope this suits your taste 🤍 Ani yo sab timro haat ma aaye pachhi… you know the drill. Wear it for me, right? 😌', text:bdLetter.bdSkirtText || 'You said you wanted to wear a skirt. So here it is, with a woolen sweater to match, a full set for my kuchuri. Aba your boo wants to see. Wear it for me 😜'},
    {better:true, clue:'One more… the last one 😏', cap:'Better luck next year 😜', text:'Kina? Ajhai chaiyo? Cake payau (aaja lai cupcake mai katam, hai 😌). Flowers pauchhau cake sangai. Skirt ra sweater payau, mero baby lai warm ra sexy banauna 😏. Ani boyfriend pani free ma. Kati lobi vako budi ammai 🤣'}
  ];
}
function bdRenderSlide(i){
  var s = bdSlides()[i], st = $('bdStage'); st.textContent = '';
  if(s.better){
    var card = el('div','bd-better-card'); card.appendChild(el('p','bd-better','Better luck next year 😜'));
    card.appendChild(el('p','bd-better-text')); st.appendChild(card);
  }
  else if(s.id){ /* tap the photo to see it full screen; arrows move between the gift photos */
    var items = [], gi = 0; /* only gifts she has opened, no spoilers */
    bdSlides().slice(0, i + 1).forEach(function(x){
      if(!x.id || x.better) return;
      if(x.id === s.id) gi = items.length;
      items.push({id:x.id, caption:x.zoom || x.text || x.cap || '', bdType:true});
      if(x.id2) items.push({id:x.id2, caption:x.zoom2 || '', bdType:true});
    });
    if(s.id2){
      var set = el('div','bd-set');
      var f1 = frame(s.id, '3/4', s.lab1 || ''), f2 = frame(s.id2, '3/4', s.lab2 || '');
      f1.appendChild(el('span','bd-pol-label',s.lab1 || '')); f2.appendChild(el('span','bd-pol-label',s.lab2 || ''));
      set.appendChild(makeZoomable(f1, items, gi)); set.appendChild(makeZoomable(f2, items, gi + 1));
      st.appendChild(set);
    }
    else st.appendChild(makeZoomable(frame(s.id, '4/3', s.cap), items, gi));
  }
  else {
    var ph = el('div','bd-ph'), art = el('div','bd-ph-art');
    art.innerHTML = '<svg viewBox="0 0 24 24"><use href="#i-' + (i === 1 ? 'moon' : 'heart') + '"/></svg>';
    ph.appendChild(art); ph.appendChild(el('p','bd-ph-msg', s.cap));
    ph.appendChild(el('small',null,'Add your real photo in Private room ♡')); st.appendChild(ph);
  }
  if(s.text && !s.better) st.appendChild(el('p','bd-slide-cap'));
  if(i < 3){ var dots = el('div','bd-slide-count'); for(var di=0;di<3;di++){ var dd = el('i'); if(di <= i) dd.className = 'on'; dots.appendChild(dd); } st.appendChild(dots); }
  if(!reduce && st.animate) st.animate([{opacity:.25,transform:'translateX(18px)'},{opacity:1,transform:'none'}], {duration:450,easing:'ease-out'});
  bdShow('bdPop', false); bdShow('bdFinal', false); bdShow('bdReplay', false);
}
/* once every gift has been opened, small arrows let her flip back and forth through them */
var bdAllSeen = false, bdMaxSeen = -1, bdCelebAuto = null;
function bdSlideNav(){
  var st = $('bdStage'), old = st.querySelector('.bd-slide-nav'); if(old) old.remove();
  if(!bdAllSeen) return;
  var nav = el('div','bd-slide-nav'), prev = el('button','bd-nav-btn','‹'), next = el('button','bd-nav-btn','›');
  prev.type = next.type = 'button'; prev.setAttribute('aria-label','Previous gift'); next.setAttribute('aria-label','Next gift');
  prev.disabled = bdSlide <= 0; next.disabled = bdSlide >= 3;
  prev.addEventListener('click', function(e){ e.stopPropagation(); bdGo(bdSlide - 1); });
  next.addEventListener('click', function(e){ e.stopPropagation(); bdGo(bdSlide + 1); });
  nav.appendChild(prev);
  if(true){ /* once every gift is open, every card carries her own way into the celebration, since flipping back cancels the automatic start */
    var go = el('button','btn bd-celeb-go','Celebrate ♡'); go.type = 'button';
    go.addEventListener('click', function(e){ e.stopPropagation(); if(bdCelebAuto){ clearTimeout(bdCelebAuto); bdCelebAuto = null; } bdFinishCelebration(); });
    nav.appendChild(go);
  }
  nav.appendChild(next); st.appendChild(nav);
}
function bdStageSlide(i, scratch){
  bdSlide = i; if(!scratch) bdMaxSeen = Math.max(bdMaxSeen, i); bdRenderSlide(i);
  if(!scratch && bdSlides()[i].better) bdAllSeen = true;
  bdSlideNav();
  if(!scratch){ var cn = $('bdStage').querySelector('.bd-slide-cap'); if(cn) cn.textContent = bdSlides()[i].text; }
  if(!scratch && bdSlides()[i].better){ var sb = $('bdStage').querySelector('.bd-better'), tb = $('bdStage').querySelector('.bd-better-text'); sb.classList.add('slam'); tb.textContent = bdSlides()[i].text; }
  if(scratch){
    bdScratch($('bdStage'), bdSlides()[i].clue, function(){
      bdStopDrum(); bdMaxSeen = Math.max(bdMaxSeen, i);
      var capEl = $('bdStage').querySelector('.bd-slide-cap'); if(capEl){ capEl.classList.add('typing'); bdTypeInto(capEl, bdSlides()[i].text, function(){ capEl.classList.remove('typing'); }, true); }
      if(bdSlides()[i].better){
        bdPageFullscreen(true); /* still inside her scratch gesture, so the browser allows it; the stamp and celebration play full screen */
        /* the tease types itself out line by line after the reveal, then the celebration begins */
        var bst = $('bdStage'), bt = bst.querySelector('.bd-better-text'), stamp = bst.querySelector('.bd-better');
        /* a beat of silence, then the verdict slams down like a stamp */
        bdLater(function(){
          bdSfx('thud'); stamp.classList.add('slam'); bst.classList.remove('bd-quake'); void bst.offsetWidth; bst.classList.add('bd-quake');
          if(!reduce) for(var d=0;d<14;d++){
            var dot = el('span','bd-ink'), ang = Math.PI*2*d/14 + Math.random()*.3, dist = 70 + Math.random()*70;
            dot.style.setProperty('--dx', Math.cos(ang)*dist + 'px'); dot.style.setProperty('--dy', Math.sin(ang)*dist*.55 + 'px');
            dot.style.width = dot.style.height = (4 + Math.random()*7) + 'px'; stamp.parentNode.appendChild(dot);
          }
          bdLater(function(){ bt.classList.add('typing');
        bdTypeInto(bt, bdSlides()[i].text.replace(/\? /g, '?\n').replace(/, ani /, ',\nani ').replace(/\. /g, '.\n'), function(){ bt.classList.remove('typing'); bdAllSeen = true; bdSlideNav(); bdCelebAuto = setTimeout(function(){ bdCelebAuto = null; if(bdSlide === 3) bdFinishCelebration(); }, 3500); }, true);
          }, 1100);
        }, 700);
      }
    });
    bdDrum();
  }
}
function bdGo(i){
  if(bdCelebAuto){ clearTimeout(bdCelebAuto); bdCelebAuto = null; } /* she is browsing her gifts: don't pull her into the celebration */
  if(i < 0 || i > 3 || bdScratchActive || $('bdStage').querySelector('.bd-scratch')) return;
  bdStageSlide(i, i > bdMaxSeen); /* slides she already opened come back without the scratch cover */
}
function bdFinalGift(btn){
  btn.remove(); bdGiftReset(); bdAllSeen = false; bdMaxSeen = -1; bdShow('bdLetterView', false); bdShow('bdGiftView', true);
  bdShow('bdPop', false); bdShow('bdFinal', false); bdShow('bdReplay', false);
  var st = $('bdStage'); st.textContent = '';
  var L = bdLoader(st), run = bdRun;
  /* each step gets next(); typed lines call next when the last letter lands */
  function wait(ms){ return function(next){ bdLater(next, ms); }; }
  function say(t){ return function(next){ L.say(t, next); }; }
  function fail(t){ return function(next){ L.fail(t, next); }; }
  function go(n, sec){ return function(next){ L.to(n, sec); next(); }; }
  function seq(list){ var i = 0; (function next(){ if(run !== bdRun || i >= list.length) return; list[i++](next); })(); }
  bdScratch(st, '', function(){
    bdStopDrum();
    bdChase(st, run, function(){ L.show();
    seq([
      say('Loading your real gift… wrapped slowly, with all my love 🎁'), go(95, 1.2), wait(1500),
      go(97, 2), wait(2300),
      function(next){ bdSfx('error'); next(); }, fail('Error 💔 Gift too precious to unpack. Even the server is jealous of you 😌'), wait(1800),
      function(next){ L.retry(); L.to(20, .2); next(); }, say('Retrying… for you, I would try a thousand times 💕'), go(97, 1.8), wait(2100),
      function(next){ bdSfx('error'); next(); }, fail('Error 💔 I forgot the password. I only remember your smile 🤦'), wait(1800),
      function(next){ L.retry(); next(); }, say('One last try… hold my hand, maya 🤍'), go(100, 1.8), wait(2100),
      function(next){ bdSfx('yay'); L.win('Yayyy! It’s yours now, just like me 🎉', next); }, wait(1800),
      function(){ bdStageSlide(0, false); } /* she already scratched to open the gift: show the cake straight away */
    ]);
    });
  });
  bdDrum();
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
  bdPageFullscreen(false);
  var c = $('bdCelebrate'), v = $('bdVideo');
  c.hidden = true; c.setAttribute('aria-hidden','true'); c.classList.remove('film','bd-dusk');
  bdQuoteStop(); $('bdQuote').textContent = ''; bdShowCelebrateClose(false); bdBalloonStop(); bdShowHint('');
  bdReplayBtn(false); if($('bdVideoClose')) $('bdVideoClose').hidden = true; if($('bdStay')) $('bdStay').hidden = true;
  var oldCandles = $('bdCandles'); if(oldCandles) oldCandles.remove();
  $('bdCelebrateTitle').hidden = false;
  try{ v.pause(); }catch(e){} v.hidden = true; v.removeAttribute('src'); v.onended = v.onerror = v.ontimeupdate = null;
  bdAskReset(); $('bdAsk').hidden = true; bdAsked = true;
  /* her songs and the voice note end with the celebration; they must not follow her back to the letters */
  bdAudios.forEach(function(a){ a._stopped = true; try{ a.pause(); }catch(e){} }); bdAudios = [];
  $('bdBalloons').textContent = ''; $('bdPetals').textContent = '';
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
  var petals = $('bdPetals'); petals.textContent = '';
  for(var k=0;k<16;k++){
    var s = el('span','bd-petal', k % 3 ? '♥' : '❀');
    s.style.left = (3 + Math.random()*94) + '%';
    s.style.animationDelay = (Math.random()*7) + 's';
    s.style.animationDuration = (7 + Math.random()*4) + 's';
    petals.appendChild(s);
  }
}
/* lines from his letter, revealed one by one as she pops balloons */
var bdBalloonNotes = ['Sadhai yestai hasi rakha la','Mero bholi timi bana la maya','Yo janma ra arko pani timi nai hau mero','Aaja pani, bholi pani, for the rest of our life','A spark that never ends','Thakda mero kaadh ma adesh lagnu','Darauda mero haat samatnu','I never want to stop learning you'];
var bdBalloonTimer = null, bdNoteIdx = 0;
function bdBalloonStop(){ if(bdBalloonTimer){ clearInterval(bdBalloonTimer); bdBalloonTimer = null; } }
function bdSpawnBalloon(){
  /* a slow paper lantern; touching one releases a line from the letter */
  var box = $('bdBalloons');
  if(!box || box.querySelectorAll('.bd-lantern').length > 9) return;
  var b = el('button','bd-lantern'); b.type = 'button'; b.setAttribute('aria-label','Open a lantern');
  b.style.left = (4 + Math.random()*88) + '%';
  b.style.setProperty('--s', (.75 + Math.random()*.5).toFixed(2));
  b.style.setProperty('--sway', ((Math.random()*2 - 1) * 40).toFixed(0) + 'px');
  b.style.animationDuration = (14 + Math.random()*6) + 's';
  b.addEventListener('animationend', function(e){ if(e.target === b && e.animationName === 'bdlantern') b.remove(); });
  b.addEventListener('pointerdown', function(e){
    e.stopPropagation(); if(b.classList.contains('opened')) return;
    var r = b.getBoundingClientRect(), br = box.getBoundingClientRect();
    b.classList.add('opened'); bdSfx('chime');
    var note = el('span','bd-balloon-note', bdBalloonNotes[bdNoteIdx++ % bdBalloonNotes.length]);
    note.style.left = Math.min(Math.max(r.left - br.left + r.width/2, 140), br.width - 140) + 'px'; note.style.top = (r.top - br.top) + 'px';
    box.appendChild(note); setTimeout(function(){ note.remove(); }, 4200);
  });
  box.appendChild(b);
}
function bdParty(){
  var c = $('bdCelebrate'), box = $('bdBalloons');
  c.classList.remove('film'); $('bdCelebrateTitle').hidden = false;
  c.classList.add('bd-dusk'); /* evening sky so the lanterns glow */
  bdReplayBtn(!!bdVal('VideoFile'));
  box.textContent = ''; bdNoteIdx = 0; bdBalloonStop();
  for(var k=0;k<5;k++) setTimeout(bdSpawnBalloon, k * 700);
  if(!reduce) bdBalloonTimer = setInterval(bdSpawnBalloon, 2200);
  bdShowHint('Each lantern carries a few words from me. Touch one, maya');
  var fin = bdVal('Final'), voice = bdVal('Voice'), tune = bdVal('Tune');
  if(fin || voice || tune){
    bdPlayFile(fin, function(){ bdPlayFile(voice, function(){ bdPlayFile(tune); }); });
  } else if(window.__musicResume) window.__musicResume();
  /* the quote belongs to the end: type it once the video is over, then the wish, then she may leave */
  bdTypeQuote(bdWish);
}
function bdShowHint(t){
  var h = $('bdCHint');
  if(!h){ h = el('p','bd-c-hint'); h.id = 'bdCHint'; $('bdScene').insertBefore(h, $('bdQuote')); }
  h.hidden = !t; h.textContent = t || '';
}
function bdWish(){
  var num = $('bdScene').querySelector('.bd-c-num'); if(!num){ bdShowCelebrateClose(true); return; }
  var cake = $('bdCandles');
  if(!cake){
    cake = el('div','bd-candles'); cake.id = 'bdCandles';
    for(var k=0;k<2;k++){ var cd = el('span','bd-candle'); cd.appendChild(el('i','bd-flame')); cake.appendChild(cd); }
    num.parentNode.insertBefore(cake, num);
  }
  cake.className = 'bd-candles lit'; num.classList.add('wish');
  bdShowHint('Close your eyes and make a wish… then tap the candles to blow them out');
  function blow(e){
    if(e) e.stopPropagation();
    cake.removeEventListener('click', blow); num.removeEventListener('click', blow);
    bdSfx('blow'); cake.className = 'bd-candles out'; num.classList.remove('wish');
    setTimeout(function(){ bdSfx('bless'); bdConfetti(); }, 500);
    bdShowHint(''); /* let the smoke clear first, then the promise fades in */
    setTimeout(function(){ bdShowHint('Your wish is safe with me. I will spend my life making it come true ♡'); var h = $('bdCHint'); if(h){ h.classList.remove('bd-hint-in'); void h.offsetWidth; h.classList.add('bd-hint-in'); } }, 1700);
    setTimeout(function(){ bdShowCelebrateClose(true); }, 3400);
  }
  cake.addEventListener('click', blow); num.addEventListener('click', blow);
}
function bdConfetti(){
  /* slow rose petals and a few gold sparks drifting down */
  if(reduce) return;
  var box = $('bdBalloons');
  for(var k=0;k<36;k++){
    var p = el('span', k % 3 ? 'bd-fall petal' : 'bd-fall spark', k % 3 ? '❀' : '✦');
    p.style.left = (Math.random()*100) + '%';
    p.style.setProperty('--sway', ((Math.random()*2 - 1) * 60).toFixed(0) + 'px');
    p.style.setProperty('--rot', ((Math.random()*2 - 1) * 360).toFixed(0) + 'deg');
    p.style.animationDuration = (5 + Math.random()*4) + 's'; p.style.animationDelay = (Math.random()*2.5) + 's';
    box.appendChild(p); (function(n){ setTimeout(function(){ n.remove(); }, 12000); })(p);
  }
}
/* before she leaves the celebration: a soft 'stay a little longer?' card */
function bdStayAsk(){
  var w = $('bdStay');
  if(!w){
    w = el('div','bd-stay'); w.id = 'bdStay';
    var card = el('div','bd-stay-card');
    card.appendChild(el('p','bd-stay-q','Leaving already?'));
    card.appendChild(el('p','bd-stay-sub','Stay a little longer with me, kuchuri ♡'));
    var row = el('div','bd-stay-row'), stay = el('button','btn bd-stay-yes','Stay ♡'), go = el('button','btn ghost bd-stay-go','Go back to letters');
    stay.type = go.type = 'button';
    stay.addEventListener('click', function(e){ e.stopPropagation(); w.hidden = true; bdSfx('chime'); });
    go.addEventListener('click', function(e){ e.stopPropagation(); w.hidden = true; bdReturnToLetters(); });
    row.appendChild(stay); row.appendChild(go); card.appendChild(row); w.appendChild(card);
    w.addEventListener('click', function(e){ e.stopPropagation(); if(e.target === w) w.hidden = true; });
    $('bdCelebrate').appendChild(w);
  }
  w.hidden = false;
}
/* after the video: a small corner button to watch it again (no question popup the second time) */
function bdReplayBtn(on){
  var b = $('bdVideoAgain');
  if(!b){
    b = el('button','bd-video-again','🔁 Watch again'); b.id = 'bdVideoAgain'; b.type = 'button';
    b.addEventListener('click', function(e){ e.stopPropagation(); bdReplayVideo(); });
    $('bdCelebrate').appendChild(b);
  }
  b.hidden = !on;
}
function bdReplayVideo(){
  var c = $('bdCelebrate'), v = $('bdVideo'), vfile = bdVal('VideoFile'); if(!vfile) return;
  bdAudios.forEach(function(a){ try{ a.pause(); }catch(e){} });
  bdReplayBtn(false); bdAsked = true; c.classList.add('film');
  var x = $('bdVideoClose');
  if(!x){ x = el('button','bd-video-again bd-video-x','✕ Close video'); x.id = 'bdVideoClose'; x.type = 'button'; c.appendChild(x); }
  function back(){ bdExitFullscreen(); try{ v.pause(); }catch(e){} v.hidden = true; v.removeAttribute('src'); v.onended = v.onerror = v.ontimeupdate = null; c.classList.remove('film'); x.hidden = true; bdReplayBtn(true); }
  x.onclick = function(e){ e.stopPropagation(); back(); }; x.hidden = false;
  v.ontimeupdate = null; v.setAttribute('data-media', vfile); v.src = photoUrl(vfile);
  if(window.__mediaLoad) window.__mediaLoad(v, vfile);
  v.hidden = false; v.controls = true; v.onended = back; v.onerror = back;
  try{ var p = v.play(); if(p && p.catch) p.catch(function(){}); }catch(e){}
}
function bdShowCelebrateClose(on){
  var b = $('bdCelebrateClose');
  if(!b){
    b = el('button','btn bd-c-close','Back to our letters ♡'); b.id = 'bdCelebrateClose'; b.type = 'button';
    b.addEventListener('click', function(e){ e.stopPropagation(); bdStayAsk(); });
    $('bdScene').appendChild(b);
  }
  b.hidden = !on;
}
function bdAskTimer(fn, ms){ bdAskTimers.push(setTimeout(fn, reduce ? Math.min(ms,60) : ms)); }
function bdAskReset(){
  bdAskTimers.forEach(clearTimeout); bdAskTimers = []; if(bdLineTimer){ clearTimeout(bdLineTimer); bdLineTimer = null; }
  bdYesCount = 0; bdNoClicks = 0; bdLocked = false;
  var ask = $('bdAsk'); if(!ask) return;
  ask.classList.remove('warm','dim','shake','droop','revealed','frozen');
  ask.style.setProperty('--warm', 0);
  ['bdAskWords','bdAskPetals','bdAskSparkles','bdYesField','bdAskFx'].forEach(function(id){ $(id).textContent = ''; }); $('bdAskWords').style.opacity = '';
  $('bdAskFinale').hidden = true; $('bdFinaleText').textContent = '';
  $('bdAskQ').classList.remove('typing'); $('bdAskSeal').classList.remove('ring','spin'); $('bdYes').classList.remove('cap');
  $('bdYes').style.setProperty('--bdScale', 1); $('bdNo').style.display = ''; $('bdNo').style.opacity = '1'; $('bdNo').style.transform = '';
  $('bdNo').textContent = 'No'; $('bdNo').classList.remove('fade-heart');
  $('bdAskArrow').hidden = true; $('bdBars').classList.remove('mode-yes','mode-no');
  var sm = $('siteMusic'); if(sm && window.__bdVolOld !== undefined){ sm.volume = window.__bdVolOld; window.__bdVolOld = undefined; }
  bdAskMusic(false);
}
/* the question's own music (bdAskAudio), faded in while the video waits, faded out when she leaves */
var bdAskFade = null;
/* phones only let audio start from a tap: the popup opens from the video's timer, so warm its player up silently on an earlier tap */
var bdAskPrimed = false;
function bdPrimeAsk(){
  if(bdAskPrimed) return;
  var a = $('bdAskLoop'), src; try{ src = bdLetter && bdVal('AskAudio'); }catch(e){ return; }
  if(!a || !src || !a.paused) return;
  if(a.getAttribute('src') !== src) a.src = src;
  a.muted = true;
  var p = a.play();
  function done(){ try{ a.pause(); a.currentTime = 0; }catch(e){} a.muted = false; }
  if(p && p.then) p.then(function(){ bdAskPrimed = true; done(); }, function(){ a.muted = false; });
  else { bdAskPrimed = true; done(); }
}
['pointerdown','touchend'].forEach(function(ev){ document.addEventListener(ev, function(){ if(!bdAskPrimed && $('birthdayModal') && $('birthdayModal').classList.contains('open')) bdPrimeAsk(); }, true); });
function bdAskMusic(on){
  var a = $('bdAskLoop'), src = bdVal('AskAudio'); if(!a) return;
  clearInterval(bdAskFade); bdAskFade = null;
  if(!on){
    if(a.paused) return;
    /* fade out over ~0.6s so the handoff back to the video's own sound is soft */
    bdAskFade = setInterval(function(){ a.volume = Math.max(0, a.volume - .1); if(a.volume <= 0){ clearInterval(bdAskFade); bdAskFade = null; try{ a.pause(); }catch(e){} } }, 80);
    return;
  }
  if(!src) return;
  if(a.getAttribute('src') !== src) a.src = src;
  a.loop = true; a.volume = 0; try{ a.currentTime = 0; }catch(e){}
  var p = a.play(); if(p && p.catch) p.catch(function(){});
  bdAskFade = setInterval(function(){ a.volume = Math.min(.7, a.volume + .05); if(a.volume >= .7){ clearInterval(bdAskFade); bdAskFade = null; } }, 120);
}
function bdTypeLine(text){
  var box = $('bdAskSub'); if(bdLineTimer){ clearTimeout(bdLineTimer); bdLineTimer = null; } box.textContent = '';
  if(reduce){ box.textContent = text; return; }
  var chars = Array.from(text), i = 0;
  (function step(){ if(i >= chars.length){ bdLineTimer = null; return; } box.textContent += chars[i++]; bdLineTimer = setTimeout(step, 22); })();
}
function bdTypeQuestion(){
  var box = $('bdAskQ'), text = bdVal('AskQuestion') || 'Be mine, in this life and every one after? ♡';
  box.textContent = ''; if(reduce){ box.textContent = text; $('bdAsk').classList.add('revealed'); bdLocked = false; return; }
  box.classList.add('typing'); var chars = Array.from(text), i = 0;
  (function step(){
    if(i >= chars.length){ box.classList.remove('typing'); $('bdAsk').classList.add('revealed'); bdLocked = false; return; }
    box.textContent += chars[i++]; bdAskTimer(step, 46);
  })();
}
function bdFx(kind){
  var fx = $('bdAskFx'), cx = window.innerWidth/2, cy = window.innerHeight/2;
  function put(cls, text, x, y, vars){
    var s = el('span','fx ' + cls, text); s.style.left = x + 'px'; s.style.top = y + 'px';
    for(var k in vars) s.style.setProperty(k, vars[k]); fx.appendChild(s); bdAskTimer(function(){ s.remove(); }, 2400);
  }
  if(kind === 'petalBurst') for(var k=0;k<10;k++) put('fx-petal','❀',cx,cy,{'--dx':((Math.random()*360-180)|0)+'px','--dy':((Math.random()*300-160)|0)+'px'});
  if(kind === 'twoHearts'){ put('fx-heart','♥',cx-90,cy,{'--x1':'-20px','--x2':'70px'}); put('fx-heart','♥',cx+90,cy,{'--x1':'20px','--x2':'-70px'}); }
  if(kind === 'ring'){ $('bdAskSeal').classList.add('ring'); bdAskTimer(function(){ $('bdAskSeal').classList.remove('ring'); }, 1200); }
  if(kind === 'broken'){ put('fx-half','♥',cx,cy,{'--half':'-70px'}); put('fx-half','♥',cx,cy,{'--half':'70px'}); }
  if(kind === 'spinShower'){ $('bdAskSeal').classList.add('spin'); bdAskTimer(function(){ $('bdAskSeal').classList.remove('spin'); }, 1200); put('fx-petal','♥',cx,cy,{'--dx':'120px','--dy':'-140px'}); put('fx-petal','♥',cx,cy,{'--dx':'-120px','--dy':'-140px'}); }
  if(kind === 'travel') put('fx-travel','♥',cx,cy,{});
  if(kind === 'glow'){ $('bdAsk').querySelector('.bd-ask-inner').classList.add('glow'); bdAskTimer(function(){ $('bdAsk').querySelector('.bd-ask-inner').classList.remove('glow'); }, 1800); }
  if(kind === 'wobble'){ put('fx-wobble','♥',cx-24,cy,{}); put('fx-wobble','♥',cx+24,cy,{}); }
  if(kind === 'slowDim'){ $('bdAsk').classList.add('dim'); Array.prototype.forEach.call(document.querySelectorAll('.bd-ask-petal'), function(p){ p.style.animationDuration = '18s'; }); }
  if(kind === 'heartbeat') $('bdYes').classList.add('cap');
  if(kind === 'shake'){ $('bdAsk').classList.add('shake'); bdAskTimer(function(){ $('bdAsk').classList.remove('shake'); }, 600); }
  if(kind === 'droop') $('bdAsk').classList.add('droop');
  if(kind === 'slideAside'){ var no = $('bdNo'); no.style.transform = 'translateX(26px)'; bdAskTimer(function(){ no.style.transform = ''; }, 900); }
  if(kind === 'shrinkHeart'){
    var no = $('bdNo'); no.classList.add('fade-heart'); no.textContent = '♡'; no.style.opacity = '0';
    bdAskTimer(function(){ no.style.display = 'none'; }, 800);
  }
  if(kind === 'hurt'){ put('fx-half','♥',cx,cy,{'--half':'-26px'}); put('fx-half','♥',cx,cy,{'--half':'26px'}); }
  if(kind === 'heartBreak'){
    $('bdAsk').classList.add('sad'); bdAskTimer(function(){ $('bdAsk').classList.remove('sad'); }, 1400);
    put('fx-half','♥',cx,cy,{'--half':'-34px'}); put('fx-half','♥',cx,cy,{'--half':'34px'});
  }
  if(kind === 'sadDroop'){
    $('bdAsk').classList.add('sad','droop'); bdAskTimer(function(){ $('bdAsk').classList.remove('sad','droop'); }, 1400);
    put('fx-half','♥',cx,cy,{'--half':'-20px'});
  }
  if(kind === 'sadSlide'){
    var nb = $('bdNo'); nb.style.transform = 'translateX(26px)'; bdAskTimer(function(){ nb.style.transform = ''; }, 900);
    $('bdAsk').classList.add('sad'); bdAskTimer(function(){ $('bdAsk').classList.remove('sad'); }, 1200);
  }
  if(kind === 'arrow'){
    $('bdAskArrow').hidden = false;
    for(var a=0;a<5;a++) put('fx-petal','✦',cx+40,cy,{'--dx':((Math.random()*80-40)|0)+'px','--dy':((Math.random()*60-30)|0)+'px'});
  }
  if(kind === 'bloom'){
    for(var b=0;b<12;b++) put('fx-petal','♥',cx,cy,{'--dx':((Math.random()*420-210)|0)+'px','--dy':((Math.random()*360-180)|0)+'px'});
  }
  if(kind === 'ripple'){
    var r = $('bdYesRipple'); if(r){ r.classList.remove('go'); void r.offsetWidth; r.classList.add('go'); }
  }
}
var bdYesMoments = ['petalBurst','twoHearts','ring','broken','spinShower','travel','glow','wobble','slowDim','heartbeat'];
var bdNoMoments = ['heartBreak','sadDroop','sadSlide','arrow','shrinkHeart'];
/* a wave of words that fills the sky a little more with each tap; kind is 'no' (begging) or 'yes' (happy) */
var bdFlood = {kind:null, queue:[], total:0};
var bdFloodWords = {
  no: ['Please select Yes ♡','Yes','Just say yes','YES','Yes please 🥺','Yes ♡','Select Yes','Say yes, maya','Only Yes','Yes, kuchuri'],
  yes: ['Yes 😘','YES 🫶🏻','Forever ♡','Mine','Always yes','Us ♡','Sadhai','My kuchuri','Yes, yes, yes','Only you']
};
function bdFloodWave(kind, share){
  var field = $('bdYesField');
  if(bdFlood.kind !== kind || !field.querySelector('.bd-flood')){
    Array.prototype.forEach.call(field.children, function(w){ w.classList.add('out'); bdAskTimer(function(){ w.remove(); }, 600); });
    $('bdAskWords').style.transition = 'opacity .6s'; $('bdAskWords').style.opacity = '0';
    var words = bdFloodWords[kind];
    var W = field.clientWidth || window.innerWidth, H = field.clientHeight || window.innerHeight, phone = W < 600;
    var cw = phone ? 150 : 190, rh = phone ? 44 : 52, cols = Math.max(2, Math.floor(W / cw)), rows = Math.max(4, Math.floor(H / rh));
    cw = W / cols; rh = H / rows; bdFlood = {kind:kind, queue:[], total:0};
    for(var r=0;r<rows;r++) for(var c=0;c<cols;c++){
      var txt = words[(r*cols + c + r) % words.length];
      /* even coverage from the grid, with a loose jitter so a few words brush against each other */
      bdFlood.queue.push({t:txt, x:c*cw + cw/2 + (Math.random() - .5) * cw * .55, y:r*rh + rh/2 + (Math.random() - .5) * rh * .7,
        f:(txt.length > 12 ? (phone ? .88 : 1.02) : (phone ? 1.1 : 1.35)) * (.85 + Math.random() * .45), rot:Math.random() * 16 - 8});
    }
    var Q = bdFlood.queue;
    for(var q=Q.length-1;q>0;q--){ var z = (Math.random()*(q+1))|0, tmp = Q[q]; Q[q] = Q[z]; Q[z] = tmp; }
    bdFlood.total = Q.length;
  }
  var want = Math.ceil(bdFlood.total * Math.min(1, share)) - (bdFlood.total - bdFlood.queue.length);
  for(var i=0;i<want && bdFlood.queue.length;i++){
    var d = bdFlood.queue.shift(), fw = el('span','bd-yes-word bd-flood bd-flood-' + kind, d.t);
    fw.style.left = d.x + 'px'; fw.style.top = d.y + 'px'; fw.style.fontSize = d.f + 'rem'; fw.style.rotate = d.rot + 'deg';
    fw.style.animationDelay = (i * 35) + 'ms'; field.appendChild(fw);
  }
}
function bdSprinkleYes(from){
  var field = $('bdYesField');
  /* from the 3rd tap either way, the words become a wave that grows until the screen is full */
  if(from === 'yes' && bdYesCount >= 3){ bdFloodWave('yes', (bdYesCount - 2) / 8); return; }
  if(from === 'no' && bdNoClicks >= 3){ bdFloodWave('no', bdNoClicks >= 5 ? 1 : bdNoClicks === 4 ? .65 : .3); return; }
  if(from === 'yes'){
    Array.prototype.forEach.call(field.children, function(w){ w.classList.add('out'); bdAskTimer(function(){ w.remove(); }, 600); });
    var w = el('span','bd-yes-word', Math.random() < .5 ? 'Yes 😘' : 'YES🫶🏻');
    w.style.left = (3 + Math.random()*92) + '%'; w.style.top = (4 + Math.random()*88) + '%'; w.style.fontSize = (1.4 + Math.random()*2) + 'rem';
    field.appendChild(w);
  } else {
    for(var k=0;k<2;k++){
      var y = el('span','bd-yes-word','Yes? ♡'); y.style.left = (3 + Math.random()*92) + '%'; y.style.top = (4 + Math.random()*88) + '%';
      y.style.fontSize = (1 + Math.random()*1.8) + 'rem'; field.appendChild(y);
    }
  }
}
function bdScaleYes(){
  var phone = window.matchMedia('(max-width:600px)').matches, cap = phone ? 1.9 : 2.3;
  var stage = bdStageW || $('bdYesStage').clientWidth || 300, btn = bdBtnW || $('bdYes').offsetWidth || 120;
  cap = Math.min(cap, Math.max(1.1, (stage - 24) / btn));
  var progress = (bdYesCount + bdNoClicks*.5) / 10, scale = 1 + Math.min(progress,1) * (cap - 1);
  $('bdYes').style.setProperty('--bdScale', scale.toFixed(3));
  $('bdYes').classList.toggle('cap', scale >= cap - .01);
}
function bdFillBar(id, count){
  Array.prototype.forEach.call($(id).children, function(seg,k){ seg.classList.toggle('on', k < count); });
}
function bdFinishYes(){
  bdFx('petalBurst'); bdFx('spinShower'); bdFx('wobble');
  $('bdAsk').classList.add('frozen');
  var sm = $('siteMusic'); if(sm){ window.__bdVolOld = sm.volume; sm.volume = Math.max(.08, sm.volume*.35); }
  var fin = $('bdAskFinale'), stamp = $('bdAskStamp'), text = $('bdFinaleText');
  $('bdStampDate').textContent = new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',year:'numeric'}).format(new Date());
  fin.hidden = false; text.textContent = '';
  var lines = ['Us, only us.'], li = 0;
  (function typeLine(){
    if(li >= lines.length) return;
    var chars = Array.from(lines[li]), ci = 0;
    (function step(){
      if(ci >= chars.length){ li++; text.textContent += '\n'; bdAskTimer(typeLine, li === 1 ? 3000 : 200); return; }
      text.textContent += chars[ci++]; bdAskTimer(step, 46);
    })();
  })();
  bdAskTimer(function(){
    fin.hidden = true; $('bdAsk').hidden = true; bdAsked = true; bdAskReset(); /* not bdCleanup: that would restart the site music over the video */
    if(window.__musicPause) window.__musicPause();
    /* back to the video straight away; if the browser still refuses, show its controls so one tap resumes */
    var v = $('bdVideo'); v.hidden = false;
    /* skip the ring-to-promise fade and land on the promise card (bdResumeAt, default 1.7s after the ask) */
    var resumeAt = Number(bdVal('ResumeAt')) || (Number(bdVal('AskAt') || 12) + 1.7);
    try{ if(v.duration && resumeAt < v.duration) v.currentTime = resumeAt; }catch(e){}
    try{ var p = v.play(); if(p && p.catch) p.catch(function(){ v.controls = true; }); }catch(e){ v.controls = true; }
  }, reduce ? 300 : 3200);
}
function bdYesClick(){
  if(bdLocked || bdYesCount >= 10) return;
  bdLocked = true; bdAskTimer(function(){ bdLocked = false; }, 800);
  bdYesCount++;
  bdTypeLine(bdYesLines[bdYesCount-1]); bdFx('ripple'); bdFx(bdYesMoments[bdYesCount-1]);
  $('bdAsk').style.setProperty('--warm', (bdYesCount/10).toFixed(2)); $('bdAsk').classList.remove('cool');
  bdFillBar('bdAskProgress', bdYesCount); bdSprinkleYes('yes'); bdScaleYes();
  $('bdBars').classList.add('mode-yes'); $('bdBars').classList.remove('mode-no');
  if(bdYesCount >= 10) bdFinishYes();
}
function bdNoClick(){
  if(bdLocked || bdNoClicks >= 5) return;
  bdLocked = true; bdAskTimer(function(){ bdLocked = false; }, 800);
  bdNoClicks++;
  bdTypeLine(bdNoLines[(bdNoClicks-1) % bdNoLines.length]); bdFx(bdNoMoments[Math.min(bdNoClicks,5)-1]);
  $('bdAsk').classList.add('cool','sway'); bdAskTimer(function(){ $('bdAsk').classList.remove('cool','sway'); }, 900);
  if(bdNoClicks === 4) $('bdAskArrow').hidden = false;
  if(bdNoClicks >= 5) $('bdAskArrow').hidden = true;
  $('bdBars').classList.add('mode-no'); $('bdBars').classList.remove('mode-yes');
  bdFillBar('bdAskNoProgress', bdNoClicks); bdSprinkleYes('no'); bdScaleYes();
  if(bdNoClicks >= 5){ var no = $('bdNo'); no.style.transition = 'opacity .8s, transform .8s'; no.style.opacity = '0'; no.style.transform = 'scale(.6)'; bdAskTimer(function(){ no.style.display = 'none'; }, 850); }
}
function bdShowAsk(){
  bdAskReset();
  var ask = $('bdAsk'); ask.hidden = false; bdLocked = true;
  var prog = $('bdAskProgress'), noprog = $('bdAskNoProgress'); prog.textContent = ''; noprog.textContent = '';
  for(var k=0;k<10;k++) prog.appendChild(el('i'));
  for(var n=0;n<5;n++) noprog.appendChild(el('i'));
  var phone = window.matchMedia('(max-width:600px)').matches;
  var words = ['mine','sadhai','us','my kuchuri','forever','maya'];
  for(var w=0;w<(phone?5:11);w++){
    var s = el('span','bd-ask-word', words[w % words.length]);
    s.style.left = (2 + Math.random()*88) + '%'; s.style.top = (5 + Math.random()*85) + '%';
    s.style.animationDelay = (Math.random()*12) + 's'; s.style.animationDuration = (12 + Math.random()*8) + 's';
    $('bdAskWords').appendChild(s);
  }
  for(var p=0;p<(phone?9:20);p++){
    var q = el('span','bd-ask-petal', p % 3 ? '♥' : '❀');
    q.style.left = (2 + Math.random()*94) + '%'; q.style.animationDelay = (Math.random()*9) + 's';
    q.style.animationDuration = (7 + Math.random()*6) + 's'; $('bdAskPetals').appendChild(q);
  }
  for(var g=0;g<(phone?5:12);g++){
    var sp = el('span','bd-ask-sparkle'); sp.style.left = (3 + Math.random()*94) + '%'; sp.style.top = (3 + Math.random()*94) + '%';
    sp.style.animationDelay = (Math.random()*3) + 's'; $('bdAskSparkles').appendChild(sp);
  }
  bdStageW = $('bdYesStage').clientWidth || 300;
  bdBtnW = $('bdYes').offsetWidth || 120;
  bdAskMusic(true);
  bdTypeQuestion();
}
var bdQuoteTimer = null;
function bdQuoteStop(){ if(bdQuoteTimer){ clearTimeout(bdQuoteTimer); bdQuoteTimer = null; } }
function bdTypeQuote(done){
  bdQuoteStop();
  var box = $('bdQuote'), text = bdVal('Quote') || 'Wherever you go, I will go;\nwhere you live, I will live.\nYour circle will be my circle,\nand your God will be my God.\nWherever you die, I will die,\nand there I shall be buried.\nMay God punish me\nif anything but death separates us.';
  box.textContent = '';
  if(reduce){ box.textContent = text; if(done) done(); return; }
  var chars = Array.from(text), i = 0;
  (function step(){
    if(i >= chars.length){ bdQuoteTimer = null; if(done) bdQuoteTimer = setTimeout(done, 900); return; }
    var ch = chars[i++]; box.textContent += ch;
    bdQuoteTimer = setTimeout(step, ch === '\n' ? 520 : (ch === ',' || ch === ';' ? 200 : 48 + Math.random()*26));
  })();
}
/* the celebration takes over the whole screen where the browser allows it (Android, desktop); iPhone Safari keeps its normal view */
function bdPageFullscreen(on){
  var d = document, r = d.documentElement;
  try{
    if(on){ if(!d.fullscreenElement && !d.webkitFullscreenElement){ var p = r.requestFullscreen ? r.requestFullscreen({navigationUI:'hide'}) : (r.webkitRequestFullscreen ? r.webkitRequestFullscreen() : null); if(p && p.catch) p.catch(function(){}); } }
    else if(d.fullscreenElement === r && d.exitFullscreen){ var q = d.exitFullscreen(); if(q && q.catch) q.catch(function(){}); }
    else if(d.webkitFullscreenElement === r && d.webkitExitFullscreen) d.webkitExitFullscreen();
  }catch(e){}
}
function bdFinishCelebration(){
  bdPageFullscreen(true);
  closeModal('birthdayModal');
  var c = $('bdCelebrate'), v = $('bdVideo');
  $('bdBalloons').textContent = ''; c.hidden = false; c.setAttribute('aria-hidden','false'); c.classList.remove('bd-dusk');
  bdQuoteStop(); $('bdQuote').textContent = ''; bdShowCelebrateClose(false); bdBalloonStop(); bdShowHint('');
  var oldCandles = $('bdCandles'); if(oldCandles) oldCandles.remove();
  bdReplayBtn(false); if($('bdVideoClose')) $('bdVideoClose').hidden = true; if($('bdStay')) $('bdStay').hidden = true;
  bdRomance();
  var vfile = bdVal('VideoFile');
  if(!vfile){ bdParty(); return; }
  c.classList.add('film'); $('bdCelebrateTitle').hidden = true;
  bdAsked = false; $('bdAsk').hidden = true; $('bdYesField').textContent = '';
  var askAt = Number(bdVal('AskAt') || 12);
  v.ontimeupdate = function(){
    if(!bdAsked && v.currentTime >= askAt){ bdAsked = true; try{ v.pause(); }catch(e){} bdExitFullscreen(); bdShowAsk(); }
  };
  v.setAttribute('data-media', vfile); v.src = photoUrl(vfile);
  if(window.__mediaLoad) window.__mediaLoad(v, vfile);
  v.hidden = false; v.controls = false;
  if(window.__musicPause) window.__musicPause();
  function done(){ bdExitFullscreen(); c.classList.remove('film'); v.hidden = true; v.removeAttribute('src'); bdVideoHint(''); bdParty(); }
  v.onended = done; v.onerror = done;
  try{ var p = v.play(); if(p && p.catch) p.catch(function(){ v.controls = true; }); }catch(e){ v.controls = true; }
}
/* video taps: one tap = play/pause, two quick taps = full screen (works on touch, where dblclick is unreliable) */
function bdExitFullscreen(){
  var v = $('bdVideo');
  try{
    /* only leave full screen if the video itself is full screen; the whole-page full screen of the celebration stays */
    if(document.fullscreenElement === v && document.exitFullscreen) document.exitFullscreen();
    else if(document.webkitFullscreenElement === v && document.webkitExitFullscreen) document.webkitExitFullscreen();
    if(v && v.webkitDisplayingFullscreen && v.webkitExitFullscreen) v.webkitExitFullscreen();
  }catch(e){}
}
function bdToggleFullscreen(){
  var v = $('bdVideo');
  if(document.fullscreenElement || document.webkitFullscreenElement || v.webkitDisplayingFullscreen){ bdExitFullscreen(); return; }
  try{
    if(v.requestFullscreen) v.requestFullscreen();
    else if(v.webkitRequestFullscreen) v.webkitRequestFullscreen();
    else if(v.webkitEnterFullscreen) v.webkitEnterFullscreen();
  }catch(e){}
}
function bdVideoHint(t){
  var h = $('bdVideoHint');
  if(!h){ h = el('p','bd-video-hint'); h.id = 'bdVideoHint'; $('bdCelebrate').appendChild(h); }
  h.textContent = t || ''; h.hidden = !t;
  h.classList.remove('fade'); void h.offsetWidth; if(t) h.classList.add('fade');
}
function bdVideoFlash(playing){
  var f = $('bdVideoFlash');
  if(!f){ f = el('span','bd-video-flash'); f.id = 'bdVideoFlash'; $('bdCelebrate').appendChild(f); }
  f.textContent = playing ? '▶' : '❚❚';
  f.classList.remove('go'); void f.offsetWidth; f.classList.add('go');
}
(function(){
  var v = $('bdVideo'), lastTap = 0, tapTimer = null;
  v.addEventListener('click', function(e){
    e.stopPropagation();
    var now = Date.now();
    if(now - lastTap < 320){ clearTimeout(tapTimer); tapTimer = null; lastTap = 0; bdToggleFullscreen(); return; }
    lastTap = now;
    tapTimer = setTimeout(function(){
      tapTimer = null;
      if(!$('bdAsk').hidden || v.controls) return; /* the question owns the pause; native controls handle their own taps */
      if(v.paused){ var p = v.play(); if(p && p.catch) p.catch(function(){}); bdVideoFlash(true); }
      else { v.pause(); bdVideoFlash(false); }
    }, 320);
  });
  v.addEventListener('dblclick', function(e){ e.preventDefault(); e.stopPropagation(); });
})();
function openBirthday(l, env){
  if(isSealed(l, Date.now())){ toast('Sealed until ' + fmtLong.format(l.unlockAt) + '.'); return; }
  bdCleanup(); bdLetter = l; bdSlide = 0;
  $('bdPaper').classList.remove('opened');
  bdShow('bdLetterView', true); bdShow('bdPrankView', false); bdShow('bdGiftView', false); bdShow('bdSkip', true);
  bdShow('bdFinal', false); bdShow('bdReplay', false); $('bdBody').textContent = '';
  if(env && env.animate && !reduce) env.animate([{transform:'rotateY(0deg)'},{transform:'rotateY(-25deg)'}], {duration:600, easing:'ease-in-out'});
  if(window.__musicSpecial) window.__musicSpecial(bdVal('Track'));
  /* the video is big and, on the published site, encrypted: start fetching it while she reads */
  if(window.__mediaPrefetch && bdVal('VideoFile')) window.__mediaPrefetch(bdVal('VideoFile'));
  if(!$('birthdayModal').classList.contains('open')) openModal('birthdayModal','bdClose', bdCleanup);
  /* a letter that was sealed keeps its words in sealed/<id>; the published (read-only) site never copies them back, so read them from there */
  var t0 = Date.now(), ready = (!String(l.body || '').trim() && typeof DB !== 'undefined' && DB && DB.doc)
    ? DB.doc('sealed/' + l.id).get().then(function(s){ if(s && s.exists && s.data().body) l.body = s.data().body; }).catch(function(){})
    : Promise.resolve();
  ready.then(function(){ setTimeout(function(){ $('bdPaper').classList.add('opened'); bdType(); }, Math.max(0, (reduce ? 0 : 1100) - (Date.now() - t0))); });
}
$('bdClose').addEventListener('click', function(){ closeModal('birthdayModal'); });
$('bdSkip').addEventListener('click', bdSkip);
$('bdBack').addEventListener('click', bdBack);
$('bdReplay').addEventListener('click', function(){
  bdAudios.forEach(function(a){ a._stopped = true; try{ a.pause(); }catch(e){} }); bdAudios = [];
  bdShow('bdFinal', false); bdShow('bdReplay', false); bdSlide = 0; bdAllSeen = false; bdMaxSeen = -1; bdStageSlide(0, true);
});
var bdSwipeX = null, bdSwipeOnPhoto = false;
$('bdStage').addEventListener('pointerdown', function(e){
  if(bdScratchActive || $('bdStage').querySelector('.bd-scratch,.bd-chase,.bd-load')) return;
  bdSwipeX = e.clientX; bdSwipeOnPhoto = !!(e.target.closest && e.target.closest('.zoomable,.bd-slide-nav'));
});
function bdSwipeEnd(e){
  if(bdSwipeX === null) return;
  var dx = e.clientX - bdSwipeX; bdSwipeX = null;
  if(dx < -25 && bdSlide < 3) bdGo(bdSlide+1);
  else if(dx > 25 && bdSlide > 0) bdGo(bdSlide-1);
  else if(Math.abs(dx) <= 25 && !bdSwipeOnPhoto && Date.now() > bdIgnoreTapUntil && bdSlide < 3) bdGo(bdSlide+1); /* a tap on a photo opens it full screen instead */
}
window.addEventListener('pointerup', bdSwipeEnd);
window.addEventListener('pointercancel', function(){ bdSwipeX = null; });
$('bdYes').addEventListener('click', bdYesClick);
$('bdNo').addEventListener('click', bdNoClick);
/* gift photos in the full-screen viewer: their story types itself out instead of appearing at once */
(function(){
  if(typeof showPhoto !== 'function') return;
  var base = showPhoto, timer = null;
  showPhoto = function(i){
    base(i);
    clearTimeout(timer); var cap = $('phCap'), it = phItems[phIdx]; cap.classList.remove('typing');
    if(!it || !it.bdType || !it.caption || reduce) return;
    var chars = Array.from(it.caption), k = 0; cap.textContent = ''; cap.classList.add('typing');
    (function step(){
      if(k >= chars.length || phItems[phIdx] !== it){ cap.classList.remove('typing'); return; }
      var ch = chars[k++]; cap.textContent += ch;
      timer = setTimeout(step, /[?.,!…]/.test(ch) ? 240 : 55 + Math.random()*30);
    })();
  };
})();
/* midnight unlock: if she is on the site as the birthday letter's lock runs out, the last 10 seconds count down
   full screen, then the envelope opens itself up for her. Arriving after midnight skips all of this. */
(function(){
  var armed = false, shown = false, last = -1, box = null;
  function bdLetterFor(){ return (S.letters || []).filter(function(l){ return l.birthday && l.unlockAt; })[0]; }
  function build(){
    box = el('div','bd-count'); box.id = 'bdCount';
    box.appendChild(el('p','bd-count-pre','Almost your day, coco…'));
    var n = el('div','bd-count-n'); n.id = 'bdCountN'; box.appendChild(n);
    var sub = el('p','bd-count-sub','Twenty-six looks beautiful on you.'); sub.id = 'bdCountSub'; sub.hidden = true; box.appendChild(sub);
    var go = el('button','btn bd-count-go','Let’s open the letter, my love ♡'); go.id = 'bdCountGo'; go.type = 'button'; go.hidden = true;
    go.addEventListener('click', function(e){ e.stopPropagation(); openNow(); });
    box.appendChild(go);
    document.body.appendChild(box);
  }
  function openNow(){
    var l = bdLetterFor(); if(!l) return;
    /* a breath, then the curtain lifts on her envelope, glowing, with an arrow: she opens it herself */
    if(typeof renderLetters === 'function') renderLetters();
    var card = document.querySelector('#envGrid .birthday-env');
    if(card && card.scrollIntoView) card.scrollIntoView({behavior:'auto', block:'center'});
    if(card){
      card.classList.add('bd-unsealed');
      var tip = el('span','bd-tap-arrow'); tip.appendChild(el('span','bd-tap-txt','Open it, my love')); tip.appendChild(el('span','bd-tap-ar','↓'));
      card.appendChild(tip);
      card.addEventListener('click', function(){ tip.remove(); card.classList.remove('bd-unsealed'); }, {once:true, capture:true});
    }
    if(box){
      $('bdCountGo').hidden = true; bdSfx('thud');
      $('bdCountSub').hidden = true; box.classList.remove('finale');
      box.querySelector('.bd-count-pre').textContent = 'Close your eyes for a second…';
      var num = $('bdCountN'); num.textContent = 'Now, my love. Open them ♡'; num.classList.remove('pop'); void num.offsetWidth; num.classList.add('pop');
      box.classList.add('curtain');
      setTimeout(function(){ box.classList.remove('in'); bdSfx('chime'); }, reduce ? 300 : 2300);
      setTimeout(function(){ box.hidden = true; box.classList.remove('curtain'); }, reduce ? 800 : 2900);
    }
  }
  setInterval(function(){
    var l = bdLetterFor(); if(!l || shown) return;
    var rem = l.unlockAt - Date.now();
    if(rem > 0) armed = true;
    if(!armed) return;
    if(rem > 10500 || document.hidden) return;
    if(!box) build();
    if(box.hidden !== false || !box.classList.contains('in')){ if(window.__musicPause) window.__musicPause(); } /* the room goes quiet for the last seconds */
    box.hidden = false; box.classList.add('in');
    var sec = Math.ceil(rem / 1000), num = $('bdCountN');
    if(rem > 0){
      if(sec !== last){ last = sec; num.textContent = sec; num.classList.remove('pop'); void num.offsetWidth; num.classList.add('pop'); bdSfx('tick'); }
      return;
    }
    shown = true;
    num.textContent = ''; num.classList.remove('pop'); num.classList.add('done');
    num.appendChild(document.createTextNode('Happy birthday, my love ')); num.appendChild(el('span','bd-count-heart','♡'));
    box.querySelector('.bd-count-pre').textContent = 'It’s time, coco… the day has come. All the waiting is over.';
    $('bdCountSub').hidden = false; box.classList.add('finale'); bdSfx('bless');
    /* hearts drift up behind the words */
    if(!reduce){ var sky = el('div','bd-count-sky'); box.insertBefore(sky, box.firstChild);
      for(var k = 0; k < 26; k++){ var h = el('span','bd-count-float', k % 3 ? '♡' : '❤'); h.style.left = (Math.random()*100) + '%';
        h.style.fontSize = (12 + Math.random()*22) + 'px'; h.style.animationDuration = (7 + Math.random()*6) + 's'; h.style.animationDelay = (Math.random()*6) + 's'; sky.appendChild(h); } }
    setTimeout(function(){ $('bdCountGo').hidden = false; }, reduce ? 0 : 2600);
    if(typeof renderLetters === 'function') renderLetters();
    var card = document.querySelector('#envGrid .birthday-env'); if(card) card.classList.add('bd-unsealed');
  }, 200);
})();
