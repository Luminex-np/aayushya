'use strict';
/* ================= Time ================= */
function monthsBetween(a,b){ var A = npt(a), B = npt(b), n = (B.y-A.y)*12 + (B.m-A.m); if(B.d < A.d || (B.d === A.d && (B.h*60+B.mi) < (A.h*60+A.mi))) n--; return Math.max(0,n); }
function tick(){
  var now = Date.now(), ms = now - S.cfg.together, c = split(ms);
  $('cDays').textContent = c.d; $('cHours').textContent = pad(c.h); $('cMins').textContent = pad(c.m); $('cSecs').textContent = pad(c.s);
  $('cTotal').textContent = nf.format(Math.max(0, Math.floor(ms/1000)));
  tickCelebrations(now); tickLetters(now);
}
