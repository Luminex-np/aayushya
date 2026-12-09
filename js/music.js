'use strict';
/* ================= Site-wide soundtrack: quiet, opt-in, and remembers your choice ================= */
(function(){
  var audio = $('siteMusic'), btn = $('musicBtn'), on = false;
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
  btn.addEventListener('click', function(){
    if(!src()){ toast('Add a soundtrack in the Private room first.'); return; }
    if(on){ audio.pause(); on = false; }
    else { on = true; play(); }
    ls('aayushya_music', on); paint();
  });
  document.addEventListener('visibilitychange', function(){
    if(!audio || !on) return;
    if(document.hidden) audio.pause(); else { var p = audio.play(); if(p && p.catch) p.catch(function(){}); }
  });
  window.__musicUpdate();
})();
