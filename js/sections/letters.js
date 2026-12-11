'use strict';
/* ================= Love Letters ================= */
function isSealed(l, now){ return l.unlockAt && l.unlockAt > now; }
function readKey(id){ return 'aayushya_read_' + id; }
function renderLetters(){
  var grid = $('envGrid'), now = Date.now(); grid.textContent = '';
  sorted(S.letters).forEach(function(l, i){
    var sealed = isSealed(l, now), special = !!l.birthday, card = el('button','env-card reveal' + (special ? ' birthday-env' : '')); card.type = 'button'; card.style.setProperty('--d', (i%3)*.12+'s');
    var env = el('div','envelope' + (sealed ? ' sealed' : '') + (special ? ' birthday-inner' : '')); env.innerHTML = '<div class="peek"></div><div class="pocket"></div>' + (sealed ? '<div class="ribbon"></div>' : '') + '<div class="flap"></div><div class="seal"><svg viewBox="0 0 24 24"><use href="#i-' + (sealed ? 'heart' : 'moon') + '"/></svg></div>';
    env.appendChild(el('div','to','For ' + (l.to || 'you')));
    card.appendChild(env); card.appendChild(el('span','env-title', l.title || 'A letter'));
    var st = el('span','env-state'); st.id = 'envst-' + l.id; card.appendChild(st);
    card.addEventListener('click', function(){ if(special) openBirthday(l, env); else openLetter(l, env); }); grid.appendChild(card);
  });
  observeReveals(grid); tickLetters(now);
}
function tickLetters(now){
  S.letters.forEach(function(l){ var st = $('envst-' + l.id); if(!st) return;
    if(isSealed(l, now)){ var s = split(l.unlockAt - now); st.className = 'tag'; st.innerHTML = '<svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg><b>' + s.d + 'd ' + pad(s.h) + ':' + pad(s.m) + ':' + pad(s.s) + '</b><small>to open</small>'; }
    else { st.className = 'env-state'; var unread = !ls(readKey(l.id)); st.innerHTML = unread ? '<span class="dot"></span>Unread' : 'Read'; } });
}
function openLetter(l, env){
  if(l.birthday){ openBirthday(l, env); return; }
  var now = Date.now(), sealed = isSealed(l, now);
  if(sealed && !canReadSealed(l)){ toast('Sealed until ' + fmtLong.format(l.unlockAt) + '.'); if(env.animate && !reduce) env.animate([{transform:'rotate(0)'},{transform:'rotate(-2.5deg)'},{transform:'rotate(2.5deg)'},{transform:'rotate(0)'}],{duration:500, easing:'ease-in-out'}); return; }
  env.classList.add('open');
  var show = function(body){
    $('lmOwner').hidden = !sealed; $('lmOwner').textContent = sealed ? 'Only you can see this. ' + (l.to || 'They') + ' can open it on ' + fmtLong.format(l.unlockAt) + '.' : '';
    $('lmDate').textContent = l.unlockAt ? fmtLong.format(l.unlockAt) : ''; $('lmTitle').textContent = l.title || '';
    var ph = $('lmPhoto'); ph.textContent = ''; if(l.photo) makeZoomable(ph.appendChild(frame(l.photo,'3/2',l.title)), [{id:l.photo, video:false, caption:l.title}], 0, l.title);
    var b = $('lmBody'); b.textContent = ''; b.appendChild(words(body, 'Write it in the Private room, under Letters.')); $('lmSig').textContent = l.from || '';
    setTimeout(function(){ openModal('letterModal','lmClose', function(){ env.classList.remove('open'); }); }, reduce ? 0 : 1100);
    if(!sealed){ ls(readKey(l.id), true); tickLetters(Date.now()); }
  };
  if(sealed && DB){ DB.doc('sealed/' + l.id).get().then(function(s){ show(s.exists ? s.data().body : ''); }).catch(function(){ show(''); }); } else show(l.body);
}
$('newLetterBtn').addEventListener('click', function(){ openRoom('letters', 'new'); });
