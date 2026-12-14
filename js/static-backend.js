'use strict';
/* ================= Static backend: private content on a plain static host ================= */
/* No server and no database. Your content is stored as encrypted files in private/.
   The password you type is turned into an AES-GCM key with PBKDF2; only that key can read the files.
   Used only when there is no local server and no Supabase configured. */
window.__staticClaude = (function(){
  if(!/^https?:$/.test(location.protocol) || !window.crypto || !crypto.subtle) return null;
  var MANIFEST = 'private/manifest.json', VERIFY = 'AAYUSHYA_OK_V1', KEY_STORE = 'aay_static_key';
  var M = null, KEY = null, DBDATA = null, URLS = {}, MEDIA = {}, LOADING = {}, observer = null, listeners = [], manifestP = null, readyP = null;
  var PLACEHOLDER = 'data:image/gif;base64,R0lGODlhAQABAAAAACw=';

  function b64ToBytes(s){
    var bin = atob(String(s).replace(/-/g,'+').replace(/_/g,'/')), out = new Uint8Array(bin.length);
    for(var i=0;i<bin.length;i++) out[i] = bin.charCodeAt(i);
    return out;
  }
  function bytesToB64(b){
    var s = ''; for(var i=0;i<b.length;i++) s += String.fromCharCode(b[i]); return btoa(s);
  }
  function url(p){ return new URL(p, location.href).href; }
  function getManifest(){
    if(manifestP) return manifestP;
    manifestP = fetch(MANIFEST, {cache:'no-store'}).then(function(r){
      if(!r.ok) return false;
      return r.json().then(function(j){
        M = j; MEDIA = {}; (j && j.media || []).forEach(function(it){ MEDIA[it.id] = it; });
        return !!(j && j.salt && j.verifier && j.db && j.media);
      }).catch(function(){ return false; });
    }).catch(function(){ manifestP = null; return false; });
    return manifestP;
  }
  function derive(pw){
    return crypto.subtle.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveKey']).then(function(base){
      return crypto.subtle.deriveKey({name:'PBKDF2', salt:b64ToBytes(M.salt), iterations:M.iterations || 250000, hash:'SHA-256'}, base, {name:'AES-GCM', length:256}, true, ['encrypt','decrypt']);
    });
  }
  function importKey(b64){ return crypto.subtle.importKey('raw', b64ToBytes(b64), {name:'AES-GCM'}, true, ['encrypt','decrypt']); }
  function dec(key, data, iv){
    return crypto.subtle.decrypt({name:'AES-GCM', iv:b64ToBytes(iv), tagLength:128}, key, data);
  }
  function decB64(key, obj){ return dec(key, b64ToBytes(obj.data), obj.iv); }
  function fetchFile(p){ return fetch(url(p), {cache:'no-store'}).then(function(r){ if(!r.ok) throw new Error('Could not load the private content.'); return r.arrayBuffer(); }); }

  function notify(){ listeners.slice().forEach(function(f){ try{ f(); }catch(e){ console.error(e); } }); }
  function loadMedia(id){
    if(URLS[id]) return Promise.resolve(URLS[id]);
    if(LOADING[id]) return LOADING[id];
    var it = MEDIA[id]; if(!it) return Promise.resolve('');
    LOADING[id] = fetchFile(it.file).then(function(buf){ return dec(KEY, buf, it.iv); }).then(function(buf){
      URLS[id] = URL.createObjectURL(new Blob([buf], {type: it.type || 'application/octet-stream'}));
      Array.prototype.forEach.call(document.querySelectorAll('[data-media="' + id + '"]'), function(el){
        el.src = URLS[id]; if(el.tagName === 'VIDEO') el.load(); if(observer) observer.unobserve(el);
      });
      return URLS[id];
    })['catch'](function(){ delete LOADING[id]; return ''; });
    return LOADING[id];
  }
  function loadMediaElement(el, id){
    if(URLS[id]){ el.src = URLS[id]; if(el.tagName === 'VIDEO') el.load(); return; }
    if(!MEDIA[id]) return;
    if(!observer && 'IntersectionObserver' in window){
      observer = new IntersectionObserver(function(entries){
        entries.forEach(function(en){ if(en.isIntersecting){ var e = en.target; observer.unobserve(e); loadMedia(e.getAttribute('data-media')); } });
      }, {rootMargin:'300px'});
    }
    if(observer) observer.observe(el); else loadMedia(id);
  }
  function ensureReady(){
    if(readyP) return readyP;
    if(!KEY) return Promise.reject(new Error('Not signed in.'));
    readyP = fetchFile(M.db.file).then(function(buf){ return dec(KEY, buf, M.db.iv); })
      .then(function(buf){ DBDATA = JSON.parse(new TextDecoder().decode(buf)); })
      .then(function(){
        window.__mediaUrl = function(id){ return URLS[id] || PLACEHOLDER; };
        window.__mediaLoad = loadMediaElement;
        window.__mediaPrefetch = loadMedia; /* fetch + decrypt ahead of time, e.g. the birthday video */
        notify();
      })
      .catch(function(e){ readyP = null; DBDATA = null; URLS = {}; throw e; });
    return readyP;
  }
  function me(){
    return getManifest().then(function(ok){
      if(!ok) return {authed:false};
      var saved = null; try{ saved = sessionStorage.getItem(KEY_STORE); }catch(e){}
      if(!saved) return {authed:false, user:'aayush', setup:false};
      return importKey(saved).then(function(k){ KEY = k; return ensureReady(); }).then(function(){
        return {authed:true, user:(M.user || 'aayush'), setup:false};
      }).catch(function(){ try{ sessionStorage.removeItem(KEY_STORE); }catch(e){} KEY = null; return {authed:false, user:'aayush', setup:false}; });
    });
  }
  function login(user, pw){
    return getManifest().then(function(ok){
      if(!ok) throw new Error('This site has no private content yet.');
      return derive(pw);
    }).then(function(k){
      return decB64(k, M.verifier).then(function(buf){
        if(new TextDecoder().decode(buf) !== VERIFY) throw new Error('That password is not right.');
        return k;
      }, function(){ throw new Error('That password is not right.'); });
    }).then(function(k){
      KEY = k;
      return crypto.subtle.exportKey('raw', k).then(function(raw){ try{ sessionStorage.setItem(KEY_STORE, bytesToB64(new Uint8Array(raw))); }catch(e){} });
    }).then(function(){ return ensureReady(); }).then(function(){
      return {ok:true, user:(M.user || 'aayush')};
    }).catch(function(e){
      KEY = null; readyP = null;
      throw (/password/i.test(e && e.message) ? e : new Error('Could not open the private content.'));
    });
  }
  function logout(){
    try{ sessionStorage.removeItem(KEY_STORE); }catch(e){}
    Object.keys(URLS).forEach(function(id){ try{ URL.revokeObjectURL(URLS[id]); }catch(e){} });
    URLS = {}; DBDATA = null; KEY = null; readyP = null; LOADING = {};
    if(observer){ observer.disconnect(); observer = null; }
    delete window.__mediaUrl; delete window.__mediaLoad; delete window.__mediaPrefetch;
    return Promise.resolve();
  }
  function listen(f, err){
    listeners.push(f);
    ensureReady().then(f)['catch'](function(e){ if(err) err(e); });
    return function(){ listeners = listeners.filter(function(x){ return x !== f; }); };
  }
  function clone(o){ return o == null ? o : JSON.parse(JSON.stringify(o)); }
  function docRef(path){
    var p = path.split('/'), coll = p[0], id = p[1];
    function snap(){ var d = DBDATA && DBDATA[coll] && DBDATA[coll][id]; return {id:id, exists:!!d, data:function(){ return clone(d); }}; }
    return {
      id: id,
      get: function(){ return ensureReady().then(snap); },
      set: function(){ return Promise.resolve(); },
      update: function(){ return Promise.resolve(); },
      delete: function(){ return Promise.resolve(); },
      onSnapshot: function(cb, err){ return listen(function(){ cb(snap()); }, err); }
    };
  }
  var db = {
    doc: docRef,
    collection: function(coll){ return {
      doc: function(id){ return docRef(coll + '/' + id); },
      add: function(){ return Promise.resolve(null); },
      orderBy: function(field){ return { onSnapshot: function(cb, err){ return listen(function(){
        var m = (DBDATA && DBDATA[coll]) || {}, docs = Object.keys(m).map(function(id){ var v = m[id]; return {id:id, v:v, data:function(){ return clone(v); }}; });
        docs.sort(function(a, b){ return (a.v[field] || 0) - (b.v[field] || 0); });
        cb({docs:docs, metadata:{fromCache:false}});
      }, err); } }; }
    }; }
  };
  return {
    available: getManifest,
    me: me,
    login: login,
    logout: logout,
    use: function(name){ return me().then(function(m){
      if(!m || !m.authed) return null;
      if(name === 'db') return db;
      if(name === 'user') return {name:function(){ return m.user; }, canEdit:function(){ return false; }, can:function(){ return false; }, isOwner:function(){ return true; }};
      return null;   // no uploads: the published copy is view-only
    }); }
  };
})();
