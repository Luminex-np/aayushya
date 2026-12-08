'use strict';
/* ================= Supabase backend: the online version ================= */
/* Same small API the site uses inside Claude (db, user, assets), backed by Supabase.
   Turns on only when js/config.js has a Supabase URL and key and the page is not inside Claude or on the local server. */
window.__supaClaude = (function(){
  var C = window.AAYUSHYA_CONFIG || {};
  if(!C.supabaseUrl || !C.supabaseAnonKey || !/^https?:$/.test(location.protocol)) return null;
  var clientP = null, meP = null, cache = null, loading = null, listeners = [], urls = {}, channel = null, reloadT = null;
  var MEDIA = /^[a-f0-9]{24}\.[a-z0-9]{2,5}$/, EXT = {'image/jpeg':'.jpg','image/png':'.png','image/webp':'.webp','image/gif':'.gif','video/mp4':'.mp4','video/webm':'.webm','video/quicktime':'.mov'};
  function client(){ return clientP || (clientP = import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm').then(function(m){ return m.createClient(C.supabaseUrl, C.supabaseAnonKey, {auth:{persistSession:true, autoRefreshToken:true}}); })); }
  function clone(o){ return o == null ? o : JSON.parse(JSON.stringify(o)); }
  function fail(r){ if(r.error){ var e = new Error(r.error.message || 'Request failed'); e.code = r.error.code; throw e; } return r; }
  function hex(n){ var a = new Uint8Array(n); crypto.getRandomValues(a); return Array.prototype.map.call(a, function(b){ return ('0' + b.toString(16)).slice(-2); }).join(''); }
  function notify(){ listeners.slice().forEach(function(f){ try{ f(); }catch(e){ console.error(e); } }); }
  function mediaIds(o, out){ if(typeof o === 'string'){ if(MEDIA.test(o) && !urls[o]) out[o] = 1; } else if(o && typeof o === 'object'){ for(var k in o) mediaIds(o[k], out); } return out; }
  function sign(ids){
    if(!ids.length) return Promise.resolve();
    return client().then(function(c){ return c.storage.from('media').createSignedUrls(ids, 60*60*24); }).then(function(r){ (r.data || []).forEach(function(x){ if(x.signedUrl) urls[x.path] = x.signedUrl; }); });
  }
  function load(){
    return loading = client().then(function(c){ return c.from('docs').select('coll,id,data').range(0, 9999); }).then(fail).then(function(r){
      var next = {}; r.data.forEach(function(row){ (next[row.coll] = next[row.coll] || {})[row.id] = row.data; });
      return sign(Object.keys(mediaIds(next, {}))).then(function(){ cache = next; notify(); });
    });
  }
  function live(){
    if(channel) return;
    client().then(function(c){ channel = c.channel('docs-live').on('postgres_changes', {event:'*', schema:'public', table:'docs'}, function(){ clearTimeout(reloadT); reloadT = setTimeout(load, 250); }).subscribe(); });
    setInterval(function(){ urls = {}; load(); }, 12*60*60*1000);   // signed photo links last 24 hours
  }
  function listen(f, err){ listeners.push(f); if(cache) f(); else (loading || load()).catch(function(e){ if(err) err(e); }); live(); return function(){ listeners = listeners.filter(function(x){ return x !== f; }); }; }
  function upsert(coll, id, data){ return client().then(function(c){ return c.from('docs').upsert({coll:coll, id:id, data:data || {}, updated_at:new Date().toISOString()}); }).then(fail).then(load); }
  function docRef(path){
    var p = path.split('/'), coll = p[0], id = p[1];
    function snap(){ var d = cache && cache[coll] && cache[coll][id]; return {id:id, exists: !!d, data: function(){ return clone(d); }}; }
    if(coll === 'sealed') return {
      id: id,
      get: function(){ return client().then(function(c){ return c.from('sealed').select('body,unlock_at').eq('id', id).maybeSingle(); }).then(fail).then(function(r){ return {id:id, exists: !!r.data, data: function(){ return r.data ? {body:r.data.body, unlockAt: Date.parse(r.data.unlock_at)} : undefined; }}; }); },
      set: function(d){ return client().then(function(c){ return c.from('sealed').upsert({id:id, body:(d && d.body) || '', unlock_at:new Date((d && d.unlockAt) || Date.now()).toISOString()}); }).then(fail); },
      update: function(d){ return this.set(d); },
      delete: function(){ return client().then(function(c){ return c.from('sealed').delete().eq('id', id); }).then(fail); }
    };
    return {
      id: id,
      get: function(){ return (cache ? Promise.resolve() : load()).then(snap); },
      set: function(d){ return upsert(coll, id, d); },
      update: function(d){ return client().then(function(c){ return c.from('docs').select('data').eq('coll', coll).eq('id', id).maybeSingle(); }).then(fail).then(function(r){ if(!r.data){ var e = new Error('Not found'); e.code = 'not_found'; throw e; } return upsert(coll, id, Object.assign({}, r.data.data, d)); }); },
      delete: function(){ return client().then(function(c){ return c.from('docs').delete().eq('coll', coll).eq('id', id); }).then(fail).then(load); },
      onSnapshot: function(cb, err){ return listen(function(){ cb(snap()); }, err); }
    };
  }
  var db = {
    doc: docRef,
    collection: function(coll){ return {
      doc: function(id){ return docRef(coll + '/' + id); },
      add: function(d){ var id = hex(8); return upsert(coll, id, d).then(function(){ return docRef(coll + '/' + id); }); },
      orderBy: function(field){ return { onSnapshot: function(cb, err){ return listen(function(){
        var m = (cache && cache[coll]) || {}, docs = Object.keys(m).map(function(id){ return {id:id, v:m[id], data: function(){ return clone(m[id]); }}; });
        docs.sort(function(a, b){ return (a.v[field] || 0) - (b.v[field] || 0); });
        cb({docs:docs, metadata:{fromCache:false}}); }, err); } }; }
    }; }
  };
  window.__mediaUrl = function(id){ return urls[id] || ''; };
  function me(){
    return meP || (meP = client().then(function(c){ return c.auth.getSession().then(function(r){
      var s = r.data && r.data.session; if(!s) return {authed:false};
      return c.from('members').select('name').eq('user_id', s.user.id).maybeSingle().then(function(m){ return m.data ? {authed:true, user:m.data.name} : {authed:false, notMember:true}; });
    }); }).catch(function(){ return {authed:false, offline:true}; }));
  }
  return {
    me: me,
    login: function(user, pw){
      var u = C.users && (C.users[user] || C.users.aayush); if(!u || !u.email) return Promise.reject(new Error('This login is not set up yet.'));
      return client().then(function(c){ return c.auth.signInWithPassword({email:u.email, password:pw}); }).then(function(r){ if(r.error) throw new Error(/invalid/i.test(r.error.message) ? 'That password is not right.' : r.error.message); return r; });
    },
    logout: function(){ return client().then(function(c){ return c.auth.signOut(); }); },
    use: function(name){ return me().then(function(m){
      if(!m || !m.authed) return null;
      if(name === 'db') return db;
      if(name === 'user') return {name: function(){ return m.user; }, canEdit: function(){ return true; }, can: function(){ return true; }, isOwner: function(){ return true; }};
      if(name === 'assets') return {upload: function(blob){
        var id = hex(12) + (EXT[blob.type] || '.bin');
        return client().then(function(c){ return c.storage.from('media').upload(id, blob, {contentType: blob.type, upsert:false}); }).then(fail).then(function(){ return sign([id]); }).then(function(){ return {id:id}; });
      }};
      return null;
    }); }
  };
})();
