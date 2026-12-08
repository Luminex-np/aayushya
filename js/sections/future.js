'use strict';
/* ================= Our Future ================= */
function nextOcc(m, d, h, mi, from){ var y = npt(from).y, t = nptMs(y,m,d,h,mi); if(t <= from) t = nptMs(y+1,m,d,h,mi); return t; }
function celebrations(now){
  var c = S.cfg, T = npt(c.together), out = [], months = monthsBetween(c.together, now);
  for(var k=1;k<=14;k++){ var mm = months + k, t = nptMs(T.y, T.m + mm, T.d, T.h, T.mi); out.push({t:t, start:nptMs(T.y, T.m + mm - 1, T.d, T.h, T.mi), label: mm % 12 === 0 ? ('Our ' + ordinal(mm/12) + ' anniversary') : (mm + ' months together')}); }
  return out;
}
function todayCelebration(now){ var n = npt(now), T = npt(S.cfg.together); if(n.m === T.m && n.d === T.d && n.y > T.y) return 'Happy ' + ordinal(n.y - T.y) + ' anniversary, my love.'; if(n.d === T.d && (n.y > T.y || n.m > T.m)) return 'Happy ' + monthsBetween(S.cfg.together, now + 86400000) + ' months, my love.'; return ''; }
var celebList = [];
function renderCelebrations(){
  var now = Date.now(); celebList = celebrations(now); var first = celebList[0]; if(!first) return;
  $('rtWhat').textContent = first.label; $('rtWhen').textContent = fmtWeek.format(first.t);
  var tb = $('todayBanner'), msg = todayCelebration(now); tb.hidden = !msg; tb.textContent = msg;
  tickCelebrations(now);
}
function tickCelebrations(now){
  var f = celebList[0]; if(!f) return; if(f.t <= now){ renderCelebrations(); return; }
  var s = split(f.t - now); $('rtDays').textContent = s.d; $('rtHms').innerHTML = '<b>'+pad(s.h)+'</b>h <b>'+pad(s.m)+'</b>m <b>'+pad(s.s)+'</b>s';
  var prog = clamp((now - f.start)/(f.t - f.start), 0, 1), C = 578.05; $('ringProg').style.strokeDashoffset = (C*(1 - prog)).toFixed(2);
}
var DREAMS = [['Places we want to visit','dreamsPlaces','Cities, mountains and beaches on your list.'],['Experiences we want to have','dreamsDo','Firsts you want to share.'],['Closing the distance','dreamsDistance','How and when you plan to be in one city.'],['Our first home','dreamsHome','The city, the window, the kitchen, the light.'],['A perfect ordinary day','dreamsDay','From waking up to falling asleep, together.'],['Traditions we will start','dreamsTraditions','The small rituals that will be only ours.'],['Promises we are making','dreamsPromises','What you will always do for each other.'],['Our hopes and dreams','dreamsHope','The life you picture, years from now.']];
function renderDreams(){ var box = $('dreams'); box.textContent = ''; DREAMS.forEach(function(d, i){ var c = el('div','reveal'); c.style.setProperty('--d', (i%2)*.12+'s'); c.appendChild(el('h4',null,d[0])); c.appendChild(words(S.cfg[d[1]], d[2])); box.appendChild(c); }); observeReveals(box); }
