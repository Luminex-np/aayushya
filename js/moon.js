'use strict';
/* ================= The moon as it really looked from Nepal ================= */
var RAD = Math.PI/180;
function moonPhase(ms){
  var jd = ms/86400000 + 2440587.5, T = (jd-2451545)/36525;
  var D = 297.8501921 + 445267.1114034*T - 0.0018819*T*T, M = 357.5291092 + 35999.0502909*T, Mp = 134.9633964 + 477198.8675055*T + 0.0087414*T*T;
  var i = 180 - D - 6.289*Math.sin(Mp*RAD) + 2.100*Math.sin(M*RAD) - 1.274*Math.sin((2*D-Mp)*RAD) - 0.658*Math.sin(2*D*RAD) - 0.214*Math.sin(2*Mp*RAD) - 0.110*Math.sin(D*RAD);
  return { illum:(1+Math.cos(i*RAD))/2, elong:(((180-i)%360)+360)%360 };
}
function sunEq(J){ var T=(J-2451545)/36525,L0=280.46646+36000.76983*T,M=357.52911+35999.05029*T,C=(1.914602-0.004817*T)*Math.sin(M*RAD)+0.019993*Math.sin(2*M*RAD)+0.000289*Math.sin(3*M*RAD),O=125.04-1934.136*T,lam=(L0+C-0.00569-0.00478*Math.sin(O*RAD))*RAD,eps=(23.439291-0.0130042*T+0.00256*Math.cos(O*RAD))*RAD; return {ra:Math.atan2(Math.cos(eps)*Math.sin(lam),Math.cos(lam)),dec:Math.asin(Math.sin(eps)*Math.sin(lam))}; }
function moonEq(J){ var T=(J-2451545)/36525,Lp=218.3164477+481267.88123421*T,D=(297.8501921+445267.1114034*T)*RAD,M=(357.5291092+35999.0502909*T)*RAD,Mp=(134.9633964+477198.8675055*T)*RAD,F=(93.2720950+483202.0175233*T)*RAD,s=Math.sin;
  var lon=Lp+6.288774*s(Mp)+1.274027*s(2*D-Mp)+0.658314*s(2*D)+0.213618*s(2*Mp)-0.185116*s(M)-0.114332*s(2*F)+0.058793*s(2*D-2*Mp)+0.057066*s(2*D-M-Mp)+0.053322*s(2*D+Mp)+0.045758*s(2*D-M)-0.040923*s(M-Mp)-0.034720*s(D)-0.030383*s(M+Mp);
  var lat=5.128122*s(F)+0.280602*s(Mp+F)+0.277693*s(Mp-F)+0.173237*s(2*D-F)+0.055413*s(2*D-Mp+F)+0.046271*s(2*D-Mp-F);
  var eps=23.439291*RAD,l=lon*RAD,b=lat*RAD; return {ra:Math.atan2(Math.sin(l)*Math.cos(eps)-Math.tan(b)*Math.sin(eps),Math.cos(l)),dec:Math.asin(Math.sin(b)*Math.cos(eps)+Math.cos(b)*Math.sin(eps)*Math.sin(l))}; }
function moonSky(ms, latD, lonD){
  var J = ms/86400000 + 2440587.5, m = moonEq(J), su = sunEq(J), phi = latD*RAD, gmst = (280.46061837 + 360.98564736629*(J-2451545))%360, H = (gmst + lonD)*RAD - m.ra;
  var alt = Math.asin(Math.sin(phi)*Math.sin(m.dec) + Math.cos(phi)*Math.cos(m.dec)*Math.cos(H));
  var q = Math.atan2(Math.sin(H), Math.tan(phi)*Math.cos(m.dec) - Math.sin(m.dec)*Math.cos(H));
  var chi = Math.atan2(Math.cos(su.dec)*Math.sin(su.ra-m.ra), Math.sin(su.dec)*Math.cos(m.dec) - Math.cos(su.dec)*Math.sin(m.dec)*Math.cos(su.ra-m.ra));
  return {alt:alt, Z:chi - q, rho:-q};
}
/* the moon at its highest point on the night of a given Nepal date (6 PM to 6 AM) */
var viewCache = {};
function moonView(dateStr){
  var p = dateParts(dateStr); if(!p) return {e:180, Z:-Math.PI/2, rho:0, illum:1, t:0};
  var key = dateStr + '|' + S.cfg.skyLat + '|' + S.cfg.skyLon; if(viewCache[key]) return viewCache[key];
  var start = nptMs(p[0], p[1]-1, p[2], 18, 0), best = null;
  for(var k=0;k<=48;k++){ var t = start + k*15*60000, sk = moonSky(t, +S.cfg.skyLat, +S.cfg.skyLon); if(!best || sk.alt > best.sk.alt) best = {t:t, sk:sk}; }
  var ph = moonPhase(best.t);
  return (viewCache[key] = {e:ph.elong, illum:ph.illum, Z:best.sk.Z, rho:best.sk.rho, t:best.t, alt:best.sk.alt});
}
function nptDate(ms){ var n = npt(ms); return n.y + '-' + pad(n.m+1) + '-' + pad(n.d); }
var MV = {};
function computeViews(){ viewCache = {}; MV.A = moonView(S.cfg.aBirth); MV.B = moonView(S.cfg.sBirth); MV.T = moonView(nptDate(S.cfg.together)); }
computeViews();
function phaseName(e){ e = ((e%360)+360)%360; if(e < 12 || e > 348) return 'New moon'; if(e < 80) return 'Waxing crescent'; if(e < 100) return 'First quarter'; if(e < 168) return 'Waxing gibbous'; if(e < 192) return 'Full moon'; if(e < 260) return 'Waning gibbous'; if(e < 280) return 'Last quarter'; return 'Waning crescent'; }

/* WebGL sphere with the real lunar surface: true phase, true tilt, and it can turn */
var GLM = (function(){
  var c = document.createElement('canvas'); c.width = c.height = 1024;
  var gl = null; try{ gl = c.getContext('webgl', {premultipliedAlpha:true, preserveDrawingBuffer:true, alpha:true, antialias:false}); }catch(e){}
  if(!gl) return null;
  function sh(type, src){ var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null; }
  var vs = sh(gl.VERTEX_SHADER, 'attribute vec2 p; varying vec2 v; void main(){ v = p; gl_Position = vec4(p, 0.0, 1.0); }');
  var fs = sh(gl.FRAGMENT_SHADER, [
    'precision highp float; varying vec2 v; uniform sampler2D tex; uniform vec3 L; uniform float px; uniform float rho; uniform float spin;',
    'void main(){',
    '  float r = length(v); float edge = 1.0 - smoothstep(1.0 - px*1.5, 1.0, r); if(r > 1.0) discard;',
    '  float z = sqrt(max(0.0, 1.0 - r*r)); vec3 n = vec3(v, z);',
    '  float cr = cos(rho), sr = sin(rho); vec3 m = vec3(cr*n.x + sr*n.y, -sr*n.x + cr*n.y, n.z);',
    '  float lon = atan(m.x, m.z) + spin; float lat = asin(clamp(m.y, -1.0, 1.0));',
    '  vec2 uv = vec2(0.5 + lon / 6.2831853, 0.5 - lat / 3.1415926);',
    '  vec3 a = pow(texture2D(tex, uv).rgb, vec3(0.95)) * 1.04;',
    '  float mu0 = dot(n, L); float mu = max(z, 0.02);',
    '  float lsd = mu0 > 0.0 ? 2.0 * mu0 / (mu0 + mu) : 0.0;',
    '  float lit = mix(max(mu0, 0.0), lsd, 0.65) * smoothstep(-0.02, 0.08, mu0);',
    '  vec3 sun = vec3(1.0, 0.965, 0.9) * a * lit * 1.05;',
    '  vec3 earth = vec3(0.55, 0.6, 0.72) * a * 0.05 * (1.0 - smoothstep(-0.1, 0.2, mu0));',
    '  float limb = mix(0.88, 1.0, pow(z, 0.4));',
    '  gl_FragColor = vec4((sun + earth) * limb * edge, edge);',
    '}'].join('\n'));
  if(!vs || !fs) return null;
  var pr = gl.createProgram(); gl.attachShader(pr, vs); gl.attachShader(pr, fs); gl.linkProgram(pr); if(!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
  gl.useProgram(pr);
  var buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,1,-1,-1,1,1,1]), gl.STATIC_DRAW);
  var loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  var uL = gl.getUniformLocation(pr,'L'), uPx = gl.getUniformLocation(pr,'px'), uRho = gl.getUniformLocation(pr,'rho'), uSpin = gl.getUniformLocation(pr,'spin'), tex = gl.createTexture(), ready = false, img = new Image();
  img.onload = function(){
    gl.bindTexture(gl.TEXTURE_2D, tex); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img); gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    ready = true; if(window.__moonReady) window.__moonReady();
  };
  img.src = 'moon_map.jpg';
  return { ready: function(){ return ready; }, draw: function(ctx, x, y, r, view, spin, eOverride){
    var d = Math.min(1024, Math.ceil(r*2)), e = (eOverride != null ? eOverride : view.e)*RAD, th = view.Z, se = Math.sin(e);
    gl.viewport(0, 0, d, d); gl.clearColor(0,0,0,0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform3f(uL, -Math.sin(th)*se, Math.cos(th)*se, -Math.cos(e)); gl.uniform1f(uPx, 2/d); gl.uniform1f(uRho, view.rho); gl.uniform1f(uSpin, spin || 0);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    ctx.drawImage(c, 0, 1024 - d, d, d, x - r, y - r, r*2, r*2); } };
})();
function fallbackMoon(ctx, x, y, r, view, eo){
  var e = ((((eo != null ? eo : view.e))%360)+360)%360, k = Math.cos(e*RAD);
  ctx.save(); ctx.translate(x,y); ctx.rotate(-(view.Z + Math.PI/2));
  ctx.fillStyle = '#1b1a17'; ctx.beginPath(); ctx.arc(0,0,r,0,Math.PI*2); ctx.fill();
  var g = ctx.createRadialGradient(-r*.2,-r*.2,r*.1,0,0,r); g.addColorStop(0,'#f4efe4'); g.addColorStop(1,'#c9c2b4'); ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(0,0,r,-Math.PI/2,Math.PI/2,false); ctx.ellipse(0,0,Math.abs(k)*r,r,0,Math.PI/2,-Math.PI/2,k>0); ctx.closePath(); ctx.fill(); ctx.restore();
}
function paintMoon(ctx, x, y, r, view, spin, eo){ if(GLM && GLM.ready()) GLM.draw(ctx, x, y, r, view, spin, eo); else fallbackMoon(ctx, x, y, r, view, eo); }
function heartXY(t){ var x = 16*Math.pow(Math.sin(t),3), y = -(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t)); return {x:x/17, y:y/17 - .16}; }
var HT = (function(){ var N=720, pts=[heartXY(0)], len=[0], L=0; for(var i=1;i<=N;i++){ var p=heartXY(i/N*Math.PI*2), q=pts[i-1]; L+=Math.hypot(p.x-q.x,p.y-q.y); len.push(L); pts.push(p); } return {pts:pts,len:len,L:L,N:N}; })();
function heartAt(u){ u=((u%1)+1)%1; var target=u*HT.L, lo=0, hi=HT.N; while(hi-lo>1){ var mid=(lo+hi)>>1; if(HT.len[mid]<target) lo=mid; else hi=mid; } var a=HT.pts[lo], b=HT.pts[hi], seg=(HT.len[hi]-HT.len[lo])||1, f=(target-HT.len[lo])/seg; return {x:a.x+(b.x-a.x)*f, y:a.y+(b.y-a.y)*f}; }
