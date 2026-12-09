'use strict';
/* ================= Data ================= */
var COLLS = ['memories','moments','chapters','letters','bucket','travel','silly','coupons','ideas'];
var RENDER = { memories:renderMemories, moments:renderMoments, chapters:renderChapters, letters:renderLetters, bucket:renderWishes, travel:renderTravel, silly:renderSilly, coupons:renderCoupons, ideas:function(){} };
function renderAll(){ renderMoments(); renderMemories(); renderChapters(); renderWishes(); renderTravel(); renderCelebrations(); renderDreams(); renderLetters(); renderCoupons(); renderSilly(); renderFinal(); applyAccess(); if($('room').classList.contains('open')) renderRoom(); }
function applyAccess(){ document.querySelectorAll('.write-only').forEach(function(e){ e.hidden = !CAN_WRITE; }); document.querySelectorAll('.room-link').forEach(function(e){ e.hidden = !CAN_WRITE; }); $('roomLock').hidden = !GATED; }
function save(coll, id, data, merge){
  if(!DB || !CAN_WRITE){ toast('Changes are made in the Private room.'); return Promise.resolve(false); }
  var ref = DB.collection(coll).doc(id);
  return (merge ? ref.update(data) : ref.set(data)).then(function(){ return true; }).catch(function(e){ toast(e && e.code === 'quota_exceeded' ? 'Storage is full. Remove something first.' : 'Could not save. Try again.'); return false; });
}
function del(coll, id){ if(!DB) return Promise.resolve(false); return DB.collection(coll).doc(id).delete().then(function(){ return true; }).catch(function(){ toast('Could not delete. Try again.'); return false; }); }
function releaseLetters(){
  if(!DB || !CAN_WRITE) return; var now = Date.now();
  S.letters.forEach(function(l){ if(l.unlockAt && l.unlockAt <= now && !l.released){ DB.doc('sealed/' + l.id).get().then(function(s){ return DB.collection('letters').doc(l.id).update({body: s.exists ? (s.data().body || '') : (l.body || ''), released: true}); }).catch(function(){}); } });
}
/* Which backend: inside Claude, the local server (serve.js), Supabase (js/config.js), or none (read-only). */
function connect(){
  if(window.claude && typeof window.claude.use === 'function'){ BACKEND = window.claude; openingReady(); return loadData(); }
  var local = window.__localClaude, stat = window.__staticClaude, supa = window.__supaClaude;
  (local ? local.me() : Promise.resolve(null)).then(function(m){
    if(m){ BACKEND = local; LOCAL = true; return m; }
    return (stat ? stat.available() : Promise.resolve(false)).then(function(ok){
      if(ok){ BACKEND = stat; return stat.me(); }
      if(supa){ BACKEND = supa; return supa.me(); }
      return null;
    });
  }).then(function(m){
    if(!BACKEND){ openingReady(); renderAll(); return; }
    GATED = true;
    if(!m || !m.authed){ showGate(m || {}); return; }
    ME = m.user; openingReady(); loadData();
  }).catch(function(){ openingReady(); renderAll(); });
}
function loadData(){
  Promise.all([BACKEND.use('db'), BACKEND.use('user')]).then(function(r){
    DB = r[0]; USER = r[1];
    if(!DB){ renderAll(); return; }
    CAN_WRITE = !!(USER && (USER.canEdit() || USER.can('data.write') !== false)); IS_OWNER = !!(USER && USER.isOwner());
    renderAll();
    var loadTimer = setTimeout(function(){ toast('Our world is taking a moment to load.'); }, 10000);
    DB.doc('site/config').onSnapshot(function(s){ if(!s.exists) return; S.cfg = Object.assign({}, DEFAULT_CFG, s.data()); computeViews(); renderMoons(); renderCelebrations(); renderDreams(); renderFinal(); renderTravel(); if(window.__musicUpdate) window.__musicUpdate(); if($('room').classList.contains('open') && roomTab==='config') renderRoom(); }, function(){});
    COLLS.forEach(function(c){
      DB.collection(c).orderBy('order').onSnapshot(function(snap){
        if(!snap.metadata.fromCache) clearTimeout(loadTimer);
        S[c] = snap.docs.map(function(d){ var o = Object.assign({}, d.data()); o.id = d.id; return o; });
        if(c === 'ideas' && !S.ideas.length) S.ideas = DEF.ideas; if(c === 'coupons' && !snap.docs.length) S.coupons = [];
        RENDER[c](); if(c === 'letters') releaseLetters();
        if($('room').classList.contains('open') && roomTab === c && !roomEdit) renderRoom();
      }, function(){ clearTimeout(loadTimer); });
    });
  }).catch(function(){ renderAll(); });
}
