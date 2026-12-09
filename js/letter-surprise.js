'use strict';
/* ================= A letter from us: your own words, unfolded ================= */
var olTimers = [];
function olClear(){ olTimers.forEach(clearTimeout); olTimers = []; }
function olAt(ms, fn){ olTimers.push(setTimeout(fn, reduce ? 0 : ms)); }
function olPick(list){ return list && list.length ? list[Math.floor(Math.random()*list.length)] : null; }
function olVoices(){
  var out = [];
  (S.letters || []).forEach(function(l){ if(l.from && out.indexOf(l.from) < 0) out.push(l.from); });
  return out.length >= 2 ? out : ['Aayush','Sandhya'];
}
function olLines(){
  var own = String(S.cfg.letterLines || '').split('\n').map(function(s){ return s.trim(); }).filter(Boolean);
  if(own.length) return own;
  var out = [], m = olPick((S.memories || []).filter(function(x){ return x.title; }));
  var mo = olPick((S.moments || []).filter(function(x){ return x.caption; }));
  var b = olPick((S.bucket || []).filter(function(x){ return x.text; }));
  var t = olPick((S.travel || []).filter(function(x){ return x.place; }));
  if(m) out.push('I still remember ' + m.title + (m.date ? ' — ' + m.date : '') + '.');
  if(mo) out.push('I keep coming back to ' + mo.caption + '.');
  if(b) out.push('We promised: ' + b.text);
  if(t) out.push('And we still dream of ' + t.place + '.');
  return out.length ? out : ['Every little thing about us still feels like the beginning.', 'I would choose you again, in every lifetime.'];
}
function openOurLetter(){
  olClear();
  var c = $('olMoon'), g = c.getContext('2d'); g.clearRect(0,0,72,72);
  try{ paintMoon(g, 36, 36, 30, MV.T || moonView(nptDate(S.cfg.together))); }catch(e){}
  $('olLines').textContent = ''; $('olPhoto').textContent = '';
  var lines = olLines(), voices = olVoices(), t0 = 300, step = 760;
  lines.forEach(function(text, i){
    var p = el('p','ol-line', text);
    p.appendChild(el('span','ol-sign','— ' + voices[i % voices.length]));
    $('olLines').appendChild(p);
    olAt(t0 + i*step, function(){ p.classList.add('in'); });
    if(i < lines.length - 1){
      var d = el('div','ol-div','♡'); $('olLines').appendChild(d);
      olAt(t0 + i*step + 380, function(){ d.classList.add('in'); });
    }
  });
  var mem = olPick((S.memories || []).filter(function(x){ return x.photos && x.photos.length; }));
  if(mem){
    var f = frame(mem.photos[0], '4/3', mem.title);
    f.appendChild(el('figcaption','ol-cap', mem.date || ''));
    makeZoomable(f, [{id:mem.photos[0], video:false, caption:mem.title}], 0, mem.title);
    $('olPhoto').appendChild(f);
    olAt(t0 + lines.length*step + 200, function(){ $('olPhoto').classList.add('in'); });
  } else $('olPhoto').classList.add('in');
  $('olClosing').textContent = String(S.cfg.finalText || DEFAULT_FINAL);
  var days = Math.max(0, split(Date.now() - S.cfg.together).d);
  var when = fmtDay.format(new Date(S.cfg.together + NPT));
  $('olSeal').innerHTML = '<b>A ♡ S</b><span>since ' + when + '</span><span>' + nf.format(days) + ' days together</span>';
  if(!$('loveLetterModal').classList.contains('open')) openModal('loveLetterModal','olClose', olClear);
}
$('loveEnv').addEventListener('click', openOurLetter);
$('olAgain').addEventListener('click', function(){ closeModal('loveLetterModal'); setTimeout(openOurLetter, reduce ? 0 : 350); });
