'use strict';
/* ================= Private room ================= */
var SCHEMAS = {
  config:{label:'Dates and words', single:true, fields:[
    ['together','The day we met and began (Nepal time)','datetime'],['aBirth',"Aayush's birth date (for his moon)",'date'],['sBirth',"Sandhya's birth date (for her moon)",'date'],
    ['skyLat','Sky location latitude (where the moons are seen from)','number'],['skyLon','Sky location longitude','number'],
    ['aCity',"Aayush's city",'text'],['aLat','Latitude','number'],['aLon','Longitude','number'],
    ['sCity',"Sandhya's city",'text'],['sLat','Latitude','number'],['sLon','Longitude','number'],
    ['dreamsPlaces','Future: places we want to visit','textarea'],['dreamsDo','Future: experiences we want to have','textarea'],['dreamsDistance','Future: closing the distance','textarea'],['dreamsHome','Future: our first home','textarea'],['dreamsDay','Future: a perfect ordinary day','textarea'],['dreamsTraditions','Future: traditions we will start','textarea'],['dreamsPromises','Future: promises we are making','textarea'],['dreamsHope','Future: our hopes and dreams','textarea'],
    ['finalText','The last words of the site (a blank line makes a pause)','textarea'],
    ['letterLines','A letter from us','textarea'],
    ['soundtrack','Soundtrack file','text'],
    ['secret','Secret message, shown when all five hidden hearts are found','textarea']]},
  memories:{label:'Memories', titleKey:'title', fields:[['title','Title','text'],['date','Date, as you want it shown','text'],['caption','Short caption','text'],['body','Your words','textarea'],['location','Location','text'],['photos','Photos','photos'],['video','Video (optional)','video'],['prompt','Hint, shown only to you until you write','text']]},
  moments:{label:'Heart moments', titleKey:'caption', fields:[['photo','Photo','photo'],['caption','Caption','text'],['date','Date','text']]},
  chapters:{label:'Chapters and dates', titleKey:'title', fields:[['kind','Type (a chapter, or one of our dates)','select',['chapter','date']],['num','Chapter number (leave empty to number automatically)','text'],['title','Title','text'],['date','Date or season (optional)','text'],['location','Where (optional)','text'],['body','Your words','textarea'],['photo','Main photo','photo'],['photos','More photos','photos'],['map','Show the map between our cities','check'],['prompt','Hint, shown only to you','text']]},
  letters:{label:'Letters', titleKey:'title', fields:[['title','Title','text'],['to','To','select',['Sandhya','Aayush']],['from','From','select',['Aayush','Sandhya']],['unlockAt','Opens on (Nepal time). Leave empty to open now.','datetime'],['body','The letter','textarea'],['photo','Photo','photo'],['birthday','Birthday letter (special experience)','check'],['bdCakePhoto','Gift slide 1: cake photo (tomorrow\'s real cake)','photo'],['bdCupcakePhoto','Gift slide 1: cupcake photo (tonight, shown next to the cake)','photo'],['bdFlowersPhoto','Gift slide 2: flowers photo','photo'],['bdSkirtPhoto','Gift slide 3: skirt photo','photo'],['bdSweaterPhoto','Gift slide 3: sweater photo (shown next to the skirt)','photo'],['bdCakeZoom','Story when she zooms the cake photo','text'],['bdCupcakeZoom','Story when she zooms the cupcake photo','text'],['bdFlowersZoom','Story when she zooms the flowers photo','text'],['bdSkirtZoom','Story when she zooms the skirt photo','text'],['bdSweaterZoom','Story when she zooms the sweater photo','text'],
    ['bdTrack','Music while this letter is open (audio/...)','text'],['bdDrumroll','Drum roll sound (audio/...)','text'],['bdPrank','Prank reveal sound (audio/...)','text'],['bdFinal','Happy audio in celebration (audio/...)','text'],['bdVoice','Voice saying I love you (audio/...)','text'],['bdTune','Birthday tune (audio/...)','text'],['bdVideoFile','Celebration video (upload - encrypted)','video'],['bdSkirtText','Caption under the skirt + sweater photos (leave empty for the default)','text'],['bdQuote','Quote in the celebration','textarea'],['bdAskQuestion','Question before the final Yes','text'],['bdAskAt','Second in the video when the question appears','text'],['bdAskAudio','Loop audio while the question is open (audio/...)','text']]},
  bucket:{label:'Bucket list', titleKey:'text', fields:[['text','Activity','text'],['date','Target date (optional)','date'],['note','Note','textarea'],['done','Done','check'],['photo','Photo','photo']]},
  travel:{label:'Travel', titleKey:'place', fields:[['place','Place','text'],['region','Region or country','text'],['why','Why we want to go (back of the postcard)','text'],['status','Status','select',['dream','planned','been']],['visitedAt','Visited on','date'],['lat','Latitude (pins it on the map or globe; in Google Maps, right-click a place to copy its coordinates)','number'],['lon','Longitude','number'],['photo','Photo (front of the postcard)','photo']]},
  silly:{label:'Silly photos', titleKey:'caption', fields:[['photo','Photo','photo'],['caption','Caption (optional)','text']]},
  ideas:{label:'Date ideas', titleKey:'text', fields:[['text','Idea','text']]}
};
var roomTab = 'config', roomEdit = null, ASSETS = null;
function openRoom(tab, editId){
  if(!CAN_WRITE){ toast('The Private room opens for Aayush and Sandhya when signed in.'); return; }
  setMenu(false); roomTab = tab || roomTab; roomEdit = editId || null;
  $('room').classList.add('open'); document.documentElement.style.overflow = 'hidden';
  if(BACKEND && !ASSETS) BACKEND.use('assets').then(function(a){ ASSETS = a; });
  renderRoom(); setTimeout(function(){ $('roomClose').focus(); }, 50);
}
$('roomLock').addEventListener('click', function(){ BACKEND.logout().then(function(){ history.replaceState(null, '', location.pathname); location.reload(); }); });
function nameOf(u){ return u ? u.charAt(0).toUpperCase() + u.slice(1) : 'the writer'; }
function closeRoom(){ if(location.hash === '#room') history.replaceState(null, '', location.pathname); $('room').classList.remove('open'); document.documentElement.style.overflow = ''; roomEdit = null; }
$('roomClose').addEventListener('click', closeRoom);
function renderRoom(){
  var tabs = $('roomTabs'); tabs.textContent = '';
  Object.keys(SCHEMAS).forEach(function(k){ var b = el('button',null,SCHEMAS[k].label); b.type='button'; b.setAttribute('role','tab'); b.setAttribute('aria-selected', k===roomTab); b.addEventListener('click', function(){ roomTab = k; roomEdit = null; renderRoom(); }); tabs.appendChild(b); });
  var body = $('roomBody'); body.textContent = ''; var sch = SCHEMAS[roomTab];
  if(sch.single){ body.appendChild(buildForm(roomTab, 'config', S.cfg)); return; }
  if(roomTab === 'letters') body.appendChild(el('p','room-note','A letter with a future date is sealed with red wax. Only you can read it until then.'));
  if(roomTab === 'chapters') body.appendChild(el('p','room-note','Add as many as you like. Chapters get I, II, III and dates get Date 1, Date 2 in order, automatically.'));
  var addB = el('button','btn','Add new'); addB.type='button'; addB.addEventListener('click', function(){ roomEdit = 'new'; renderRoom(); });
  var row = el('div','row'); row.appendChild(addB); body.appendChild(row);
  if(roomEdit === 'new') body.appendChild(buildForm(roomTab, null, {}));
  var items = sorted(S[roomTab]);
  items.forEach(function(it, i){
    var r = el('div','ritem'), th = el('div','thumb'), pid = it.photo || (it.photos && it.photos[0]); if(pid) th.appendChild(media(pid,false,'')); r.appendChild(th);
    var t = el('div','rt', it[sch.titleKey] || '(untitled)'), sub = '';
    if(roomTab === 'letters') sub = it.unlockAt ? (it.unlockAt > Date.now() ? 'Sealed until ' + fmtLong.format(it.unlockAt) : 'Opened ' + fmtLong.format(it.unlockAt)) : 'Open now';
    if(roomTab === 'bucket') sub = it.done ? 'Done' : 'Not yet'; if(roomTab === 'travel') sub = STATUS_TEXT[it.status||'dream'];
    if(roomTab === 'memories' || roomTab === 'chapters') sub = (it.kind === 'date' ? 'Date · ' : '') + (it.body ? 'Written' : 'Waiting for your words');
    if(sub) t.appendChild(el('span','rs',sub)); r.appendChild(t);
    var up = el('button','icon-btn','↑'); up.type='button'; up.setAttribute('aria-label','Move up'); up.disabled = i===0; up.addEventListener('click', function(){ swapOrder(roomTab, items[i-1], it); });
    var dn = el('button','icon-btn','↓'); dn.type='button'; dn.setAttribute('aria-label','Move down'); dn.disabled = i===items.length-1; dn.addEventListener('click', function(){ swapOrder(roomTab, it, items[i+1]); });
    var ed = el('button','btn ghost small','Edit'); ed.type='button'; ed.addEventListener('click', function(){ roomEdit = roomEdit === it.id ? null : it.id; renderRoom(); });
    r.appendChild(up); r.appendChild(dn); r.appendChild(ed); body.appendChild(r);
    if(roomEdit === it.id) body.appendChild(buildForm(roomTab, it.id, it));
  });
}
function swapOrder(coll, a, b){ if(!a || !b) return; var ao = a.order||0, bo = b.order||0; if(ao === bo) bo = ao + 1; save(coll, a.id, {order:bo}, true).then(function(ok){ if(ok) save(coll, b.id, {order:ao}, true); }); }
function toLocalInput(ms){ return ms ? new Date(ms + NPT).toISOString().slice(0,16) : ''; }
function fromLocalInput(v){ if(!v) return 0; var p = v.split(/[-T:]/).map(Number); return nptMs(p[0],p[1]-1,p[2],p[3],p[4]); }
function compressImage(file){
  return new Promise(function(res){
    if(!/^image\//.test(file.type) || /svg|gif/.test(file.type)){ res(file); return; }
    var img = new Image(), url = URL.createObjectURL(file);
    img.onload = function(){ var max = 2000, w = img.naturalWidth, h = img.naturalHeight, s = Math.min(1, max/Math.max(w,h)), c = document.createElement('canvas'); c.width = Math.round(w*s); c.height = Math.round(h*s); c.getContext('2d').drawImage(img,0,0,c.width,c.height); URL.revokeObjectURL(url); c.toBlob(function(b){ res(b || file); }, 'image/jpeg', .86); };
    img.onerror = function(){ URL.revokeObjectURL(url); res(file); };
    img.src = url;
  });
}
function upload(file){
  if(!ASSETS){ toast('Uploads are not available here.'); return Promise.resolve(null); }
  return compressImage(file).then(function(b){ return ASSETS.upload(b); }).then(function(r){ return r.id; }).catch(function(){ toast('Upload failed. Files must be under 20 MB.'); return null; });
}
function buildForm(coll, id, item){
  var sch = SCHEMAS[coll], form = el('form','rform glass'), vals = {}, uid = (id||'new') + '-' + coll; form.noValidate = true;
  sch.fields.forEach(function(f){
    var key = f[0], type = f[2], wrap = el('div'), fid = 'f-' + uid + '-' + key, lab = el('label','lab',f[1]), input; lab.htmlFor = fid; wrap.appendChild(lab);
    if(type === 'textarea'){ input = el('textarea','field'); input.value = item[key] || ''; }
    else if(type === 'select'){ input = el('select','field'); f[3].forEach(function(o){ var op = el('option',null, ({dream:'Dreaming of it',planned:'Planned',been:'Been there',chapter:'Chapter',date:'Date'})[o] || o); op.value = o; input.appendChild(op); }); input.value = item[key] || f[3][0]; }
    else if(type === 'check'){ input = el('input'); input.type = 'checkbox'; input.checked = !!item[key]; input.style.width = '22px'; input.style.height = '22px'; }
    else if(type === 'datetime'){ input = el('input','field'); input.type = 'datetime-local'; input.value = toLocalInput(item[key]); }
    else if(type === 'date'){ input = el('input','field'); input.type = 'date'; input.value = item[key] || ''; }
    else if(type === 'number'){ input = el('input','field'); input.type = 'number'; input.step = 'any'; input.value = item[key] != null ? item[key] : ''; }
    else if(type === 'text'){ input = el('input','field'); input.value = item[key] || ''; }
    else {
      vals[key] = type === 'photos' ? (item[key] || []).slice() : (item[key] || '');
      var pe = el('div','photos-edit');
      var draw = function(){ pe.textContent = ''; var list = type === 'photos' ? vals[key] : (vals[key] ? [vals[key]] : []);
        list.forEach(function(pid, k){ var c = el('div','pe'); c.appendChild(media(pid, type==='video', '')); var x = el('button',null,'×'); x.type='button'; x.setAttribute('aria-label','Remove'); x.addEventListener('click', function(){ if(type==='photos') vals[key].splice(k,1); else vals[key] = ''; draw(); }); c.appendChild(x); pe.appendChild(c); }); };
      draw(); wrap.appendChild(pe);
      input = el('input'); input.type = 'file'; input.accept = type === 'video' ? 'video/*' : 'image/*'; if(type === 'photos') input.multiple = true;
      input.addEventListener('change', function(){ var files = Array.prototype.slice.call(input.files); if(!files.length) return; toast('Uploading ' + files.length + ' file' + (files.length>1?'s':'') + '...');
        files.reduce(function(p, file){ return p.then(function(){ return upload(file).then(function(nid){ if(!nid) return; if(type==='photos') vals[key].push(nid); else vals[key] = nid; draw(); }); }); }, Promise.resolve()).then(function(){ toast('Uploaded. Press Save to keep it.'); input.value = ''; }); });
    }
    input.id = fid; wrap.appendChild(input); form.appendChild(wrap);
    if(!/photo|video/.test(type)) vals[key] = input;
  });
  var lockedLetter = coll === 'letters' && id && item.unlockAt > Date.now() && !canReadSealed(item);
  if(coll === 'letters' && id && item.unlockAt > Date.now() && DB){ if(lockedLetter){ vals.body.disabled = true; vals.body.placeholder = 'Sealed by ' + nameOf(item.by || 'aayush') + '. Only they can read or change it until it opens.'; vals.unlockAt.disabled = true; } else DB.doc('sealed/' + id).get().then(function(s){ if(s.exists) vals.body.value = s.data().body || ''; }); }
  var err = el('p','error'); err.setAttribute('role','alert'); form.appendChild(err);
  var row = el('div','row'), sv = el('button','btn','Save'); sv.type = 'submit'; row.appendChild(sv);
  var cn = el('button','btn ghost','Cancel'); cn.type='button'; cn.addEventListener('click', function(){ roomEdit = null; renderRoom(); }); row.appendChild(cn);
  if(id && !sch.single){ var dl = el('button','btn danger','Delete'), armed = false; dl.type='button';
    dl.addEventListener('click', function(){ if(!armed){ armed = true; dl.textContent = 'Press again to delete'; setTimeout(function(){ armed = false; dl.textContent = 'Delete'; }, 4000); return; }
      del(coll, id).then(function(ok){ if(ok){ if(coll==='letters' && canReadSealed(item)) DB.doc('sealed/'+id).delete().catch(function(){}); roomEdit = null; renderRoom(); toast('Deleted.'); } }); }); row.appendChild(dl); }
  form.appendChild(row);
  form.addEventListener('submit', function(e){
    e.preventDefault(); var out = {};
    sch.fields.forEach(function(f){ var k = f[0], t = f[2], v = vals[k];
      if(/photo|video/.test(t)) out[k] = v; else if(t === 'check') out[k] = v.checked; else if(t === 'datetime') out[k] = fromLocalInput(v.value); else if(t === 'number') out[k] = v.value === '' ? null : Number(v.value); else out[k] = v.value.trim(); });
    var tk = sch.titleKey; if(tk && !out[tk] && coll !== 'moments' && coll !== 'silly'){ err.textContent = 'Please fill in the ' + sch.fields.filter(function(f){ return f[0]===tk; })[0][1].toLowerCase() + '.'; return; }
    if((coll === 'moments' || coll === 'silly') && !out.photo){ err.textContent = 'Add a photo first.'; return; }
    if(coll === 'config'){ if(!out.together){ err.textContent = 'The day you met is needed for the timer.'; return; }
      sv.disabled = true; DB.doc('site/config').set(Object.assign({}, S.cfg, out)).then(function(){ toast('Saved.'); sv.disabled = false; }).catch(function(){ toast('Could not save. Try again.'); sv.disabled = false; }); return; }
    if(coll === 'bucket') out.doneAt = out.done ? (item.doneAt || Date.now()) : null;
    var pSealed = Promise.resolve();
    if(coll === 'letters'){ var future = out.unlockAt && out.unlockAt > Date.now(); out.released = !future;
      if(lockedLetter){ delete out.body; out.unlockAt = item.unlockAt; out.released = false; }
      else if(future){ var bodyText = out.body; out.body = ''; out.by = ME || item.by || null; id = id || ('L' + Date.now().toString(36)); pSealed = DB.doc('sealed/' + id).set({body: bodyText, unlockAt: out.unlockAt}); }
      else if(ME) out.by = item.by || ME; }
    sv.disabled = true;
    pSealed.then(function(){
      var nextOrder = (S[coll]||[]).reduce(function(m,x){ return Math.max(m,x.order||0); },0) + 1;
      if(id){ var ref = DB.collection(coll).doc(id); if((S[coll]||[]).some(function(x){ return x.id === id; })) return ref.update(out); out.order = nextOrder; return ref.set(out); }
      out.order = nextOrder; return DB.collection(coll).add(out);
    }).then(function(){ toast('Saved.'); roomEdit = null; renderRoom(); }).catch(function(e){ toast(e && e.code === 'quota_exceeded' ? 'Storage is full. Remove something first.' : 'Could not save. Try again.'); sv.disabled = false; });
  });
  return form;
}
