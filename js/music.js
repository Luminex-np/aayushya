'use strict';
/* ================= Site-wide soundtrack: quiet, opt-in, and remembers your choice ================= */
(function(){
  var audio = $('siteMusic'), btn = $('musicBtn'), on = false, saved = null, ducked = false;
  function src(){ return String((S.cfg && S.cfg.soundtrack) || '').trim(); }
  function paint(){
    if(!btn) return;
    btn.hidden = !src();
    btn.classList.toggle('on', on);
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    btn.setAttribute('aria-label', on ? 'Turn music off' : 'Turn music on');
  }
  function setAudio(){
    if(!audio) return;
    var p = src();
    if(!p){ audio.pause(); audio.removeAttribute('src'); audio.load(); on = false; paint(); return; }
    if(audio.getAttribute('src') !== p) audio.src = p;
    audio.volume = 0.35;
  }
  function play(){
    var p = audio.play();
    if(p && p.catch) p.catch(function(){ on = false; ls('aayushya_music', false); paint(); });
  }
  window.__musicUpdate = function(){
    audio = $('siteMusic'); btn = $('musicBtn');
    setAudio();
    if(src() && ls('aayushya_music') === true){ on = true; play(); }
    paint();
  };
  window.__musicPause = function(){
    if(audio && !audio.paused && !ducked){ ducked = true; audio.pause(); }
  };
  /* duck: keep the tune playing but very quiet (drum roll on top), then bring it straight back */
  var duckTimer = null;
  window.__musicDuck = function(down){
    if(!audio) return; clearInterval(duckTimer);
    var target = down ? 0.05 : 0.35;
    if(down){ audio.volume = target; return; }
    duckTimer = setInterval(function(){ audio.volume = Math.min(target, audio.volume + 0.06); if(audio.volume >= target) clearInterval(duckTimer); }, 40);
  };
  window.__musicResume = function(){
    if(!ducked) return;
    ducked = false;
    if(audio){ clearInterval(duckTimer); audio.volume = 0.35; }
    if(audio && on){ try{ var p = audio.play(); if(p && p.catch) p.catch(function(){}); }catch(e){} }
  };
  window.__musicSpecial = function(path){
    if(!path || saved) return;
    saved = {src:audio.getAttribute('src'), on:on};
    on = false; audio.pause();
    audio.src = path; audio.volume = 0.35; on = true;
    try{ var p = audio.play(); if(p && p.catch) p.catch(function(){}); }catch(e){}
    paint();
  };
  window.__musicRestore = function(){
    if(!saved) return;
    var s = saved; saved = null; ducked = false; audio.pause();
    if(s.src){
      audio.src = s.src;
      if(s.on){ on = true; try{ var p = audio.play(); if(p && p.catch) p.catch(function(){}); }catch(e){} }
      else on = false;
    } else { audio.removeAttribute('src'); audio.load(); on = false; }
    paint();
  };
  btn.addEventListener('click', function(){
    if(!src()){ toast('Add a soundtrack in the Private room first.'); return; }
    if(on){ audio.pause(); on = false; }
    else { on = true; play(); }
    ls('aayushya_music', on); paint();
  });
  document.addEventListener('visibilitychange', function(){
    if(!audio || !on || ducked) return; /* stay quiet while a birthday clip has the floor */
    if(document.hidden) audio.pause(); else { var p = audio.play(); if(p && p.catch) p.catch(function(){}); }
  });
  window.__musicUpdate();
})();
