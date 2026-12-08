'use strict';
/* ================= Local backend: talks to serve.js so the Private room works on your own computer ================= */
/* Gives the same small API the site uses inside Claude (db, user, assets). Used only when the page is not running
   inside Claude and serve.js answers at /api. On a plain static host (GitHub Pages) it stays off and the site is read-only. */
window.__localClaude = (function(){
  if(!/^https?:$/.test(location.protocol)) return null;
  var meP = null, cache = null, loading = null, listeners = [], es = null;
  function me(){ return meP || (meP = fetch('/api/me', {cache:'no-store', credentials:'same-origin'}).then(function(r){ return r.ok && /json/.test(r.headers.get('content-type') || '') ? r.json() : null; }).catch(function(){ return null; })); }
  function clone(o){ return o == null ? o : JSON.parse(JSON.stringify(o)); }
  function notify(){ listeners.slice().forEach(function(f){ try{ f(); }catch(e){ console.error(e); } }); }
  function load(){ return loading = fetch('/api/db', {cache:'no-store', credentials:'same-origin'}).then(function(r){ return r.json(); }).then(function(j){ cache = j.docs || {}; notify(); }); }
  function post(url, body){
    return fetch(url, {method:'POST', credentials:'same-origin', headers:{'Content-Type':'application/json'}, body: JSON.stringify(body || {})})
      .then(function(r){ return r.json().catch(function(){ return {}; }).then(function(j){ if(!r.ok){ var e = new Error(j.error || 'Request failed'); e.code = j.code; throw e; } return j; }); });
  }
  function write(op, path, data){ return post('/api/write', {op:op, path:path, data:data}).then(function(j){ return load().then(function(){ return j; }); }); }
  function listen(f, err){ listeners.push(f); if(cache) f(); else (loading || load()).catch(function(e){ if(err) err(e); }); live(); return function(){ listeners = listeners.filter(function(x){ return x !== f; }); }; }
  function live(){ if(es || !window.EventSource) return; es = new EventSource('/api/events'); es.onmessage = function(){ load(); }; }
  function docRef(path){
    var p = path.split('/'), coll = p[0], id = p[1];
    function snap(){ var d = cache && cache[coll] && cache[coll][id]; return {id:id, exists: !!d, data: function(){ return clone(d); }}; }
    return {
      id: id,
      get: function(){
        if(coll === 'sealed') return fetch('/api/doc?path=' + encodeURIComponent(path), {cache:'no-store', credentials:'same-origin'}).then(function(r){ return r.ok ? r.json() : {exists:false}; }).then(function(j){ return {id:id, exists: !!j.exists, data: function(){ return clone(j.data); }}; });
        return (cache ? Promise.resolve() : load()).then(snap);
      },
      set: function(d){ return write('set', path, d); },
      update: function(d){ return write('update', path, d); },
      delete: function(){ return write('delete', path); },
      onSnapshot: function(cb, err){ return listen(function(){ cb(snap()); }, err); }
    };
  }
  var db = {
    doc: docRef,
    collection: function(coll){ return {
      doc: function(id){ return docRef(coll + '/' + id); },
      add: function(d){ return write('add', coll, d).then(function(j){ return docRef(coll + '/' + j.id); }); },
      orderBy: function(field){ return { onSnapshot: function(cb, err){ return listen(function(){
        var m = (cache && cache[coll]) || {}, docs = Object.keys(m).map(function(id){ return {id:id, v:m[id], data: function(){ return clone(m[id]); }}; });
        docs.sort(function(a, b){ return (a.v[field] || 0) - (b.v[field] || 0); });
        cb({docs:docs, metadata:{fromCache:false}}); }, err); } }; }
    }; }
  };
  return {
    me: me,
    login: function(user, pw){ return post('/api/login', {user:user, password:pw}); },
    logout: function(){ return post('/api/logout'); },
    use: function(name){ return me().then(function(m){
      if(!m) return null;
      if(name === 'db') return db;
      if(name === 'user') return {name: function(){ return m.user; }, canEdit: function(){ return m.authed; }, can: function(){ return m.authed; }, isOwner: function(){ return m.authed; }};
      if(name === 'assets') return m.authed ? {upload: function(blob){
        return fetch('/api/upload', {method:'POST', credentials:'same-origin', headers:{'Content-Type': blob.type || 'application/octet-stream', 'X-Aay':'1'}, body: blob})
          .then(function(r){ return r.json().then(function(j){ if(!r.ok){ var e = new Error(j.error || 'Upload failed'); e.code = j.code; throw e; } return j; }); });
      }} : null;
      return null;
    }); }
  };
})();
