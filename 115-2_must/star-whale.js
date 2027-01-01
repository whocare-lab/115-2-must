/* 星空鯨魚：像無人機燈光秀，每一點都固定在座頭鯨的立體表面上，由地面升空、排列成形 */
(() => {
  const cv = document.getElementById('star-whale-canvas'); if (!cv) return;
  const gl = cv.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: true }); if (!gl) return;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches, hero = cv.parentElement, box = hero.querySelector('.hero-content');
  const small = innerWidth < 900;
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  // 座頭鯨的體型剖面
  const K = [0, .02, .06, .12, .2, .28, .36, .45, .55, .65, .75, .84, .91, .96, 1],
    WD = [.02, .30, .55, .80, 1.02, 1.16, 1.20, 1.14, .98, .76, .54, .35, .22, .14, .10], TP = [.01, .13, .24, .36, .52, .68, .76, .78, .72, .60, .46, .33, .24, .18, .10],
    BT = [.02, .26, .52, .84, 1.14, 1.26, 1.20, 1.02, .80, .60, .44, .32, .24, .18, .10], CY = [-.10, -.08, -.04, 0, .04, .06, .06, .06, .08, .12, .17, .20, .21, .20, .20];
  const at = (A, u) => { u = Math.max(0, Math.min(1, u)); let i = 0; while (i < K.length - 2 && K[i + 1] < u) i++; const f = (u - K[i]) / (K[i + 1] - K[i]), a = A[Math.max(0, i - 1)], b = A[i], c = A[i + 1], d = A[Math.min(14, i + 2)], m0 = (c - a) / 2, m1 = (d - b) / 2, f2 = f * f, f3 = f2 * f; return (2 * f3 - 3 * f2 + 1) * b + (f3 - 2 * f2 + f) * m0 + (-2 * f3 + 3 * f2) * c + (f3 - f2) * m1 };
  const body = (u, v) => { const a = v * Math.PI * 2, s = Math.sin(a), c = Math.cos(a), h = c > 0 ? at(TP, u) : at(BT, u); let y = c * h + at(CY, u); if (c > 0) { const d = (u - .655) / .045; y += Math.max(0, 1 - Math.abs(d > 0 ? d * .55 : d)) ** 1.4 * .46 * Math.pow(c, 26) } return [(.5 - u) * 13, y, s * at(WD, u)] };
  const pec = (a, b, sd) => { const ch = (.95 * (1 - a) ** .55 + .10) * (1 - a ** 7 * .85); return [2.55 - a * 1.75 - a * a * 1.15 - (b - .12) * ch, -.62 - a * 1.15 - Math.sin(a * 2.6) * .18, (.82 + a * 3.7) * sd] };
  const fluke = (a, b, sd) => { const ch = 1.55 * (1 - a) ** .72 * (1 - .22 * Math.exp(-a * 9)) + .05; return [-6.15 - a * 1.05 - a * a * .95 - b * ch * (.72 + .28 * a), .2 + a * .1, sd * (.05 + a * 2.65)] };
  const D = [], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], len = a => Math.hypot(...a);
  const nrm = (u, v) => { const e = .004, a = sub(body(u + e, v), body(u - e, v)), b = sub(body(u, v + e), body(u, v - e)), n = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], p = body(u, v), l = len(n) || 1, s = n[1] * (p[1] - at(CY, u)) + n[2] * p[2] < 0 ? -1 : 1; return n.map(x => x / l * s) };
  // part：0 身體 1 胸鰭 2 尾鰭 3 光帶 4 背景星
  const put = (p, n, c, part, size = 1) => D.push(...p, ...n, ...c, part, size, rnd());
  const mix = (a, b, k) => a.map((x, i) => x + (b[i] - x) * k), W = [.86, .86, 1], B = [.34, .55, 1], V = [.66, .50, 1], P = [1, .46, .74], R = [1, .30, .42], G = [1, .74, .36], C = [.50, .88, 1];
  const d = small ? .245 : .185;
  // 沿一條曲線等距放點
  const line = (f, gap, cb) => { let q = f(0), acc = 0; cb(q, 0); for (let i = 1; i <= 400; i++) { const r = f(i / 400); acc += len(sub(r, q)); q = r; if (acc >= gap) { acc = 0; cb(r, i / 400) } } };
  // 身體：一圈一圈等距、交錯排列
  const nu = Math.round(13 / d); for (let i = 1; i < nu; i++) { const u = i / nu; let L = 0, q = body(u, 0); for (let j = 1; j <= 60; j++) { const r = body(u, j / 60); L += len(sub(r, q)); q = r } const m = Math.max(3, Math.round(L / d)); for (let j = 0; j < m; j++) { const v = (j + (i % 2) * .5) / m, bel = .5 - Math.abs(v - .5); if (u < .40 && bel > .33) continue; if (Math.hypot((u - .175) * 13, (bel - .292) * 6.5) < .34) continue;
    let c = mix(B, W, Math.min(1, Math.max(0, (bel - .06) * 5))); c = mix(c, V, Math.max(0, (u - .45)) * 1.5); if (bel > .30) c = mix(c, P, Math.min(1, (bel - .30) * 6)); put(body(u, v), nrm(u, v), c, 0, .92) } }
  // 喉腹長溝：金線
  const gn = small ? 9 : 13; for (let k = 0; k < gn; k++) { const v = .5 + (k / (gn - 1) - .5) * .33, e = .40 - Math.abs(k / (gn - 1) - .5) * .12; line(s => body(.035 + s * (e - .035), v), d * .78, (p, s) => put(p, nrm(.035 + s * (e - .035), v), mix(G, P, s * .75), 0, .95)) }
  for (const sd of [1, -1]) {
    const V2 = x => sd > 0 ? x : 1 - x;
    // 背脊、嘴線、眼睛
    if (sd > 0) line(s => body(.02 + s * .96, 0), d * .55, (p, s) => put(p, [0, 1, 0], mix(C, B, s), 0, 1.15));
    line(s => body(.012 + s * .20, V2(.325 - .05 * Math.sin(s * 2.4))), d * .5, (p, s) => put(p, nrm(.012 + s * .20, V2(.31)), mix(G, R, s), 0, 1.1));
    for (let k = 0; k < 10; k++) { const a = k / 10 * 6.283; put(body(.175 + Math.cos(a) * .019, V2(.292 + Math.sin(a) * .032)), nrm(.175, V2(.292)), G, 0, 1.05) } put(body(.175, V2(.292)), nrm(.175, V2(.292)), [1, 1, 1], 0, 2.1);
    // 頭頂的瘤突：小花
    for (const [u, v] of [[.045, .16], [.075, .11], [.105, .17], [.135, .10], [.06, .235]]) for (let k = 0; k < 6; k++) { const a = k / 6 * 6.283; put(body(u + Math.cos(a) * .0085, V2(v + Math.sin(a) * .022)), nrm(u, V2(v)), P, 0, .95) }
    // 胸鰭、尾鰭：邊緣亮，內部等距
    for (const [f, part, L, cc] of [[pec, 1, 4.6, P], [fluke, 2, 3.4, V]]) {
      for (const b of [0, 1]) line(s => f(s, b, sd), d * .55, (p, s) => put(p, [0, 1, 0], b ? mix(cc, W, .35) : mix(cc, R, s * .55), part, 1.1));
      const na = Math.round(L / d); for (let i = 1; i < na; i++) { const a = i / na, w = len(sub(f(a, 0, sd), f(a, 1, sd))), m = Math.floor(w / d); for (let j = 1; j < m; j++) put(f(a, (j + (i % 2) * .5 - .25) / m, sd), [0, 1, 0], mix(B, W, j / m), part, .85) }
    }
    // 水袖般的光帶：從尾鰭與胸鰭尖端飄出（x 存進度，y 存第幾條，z 存起點）
    const nr = small ? 3 : 4; for (const [o, LL] of [[fluke, 9.5], [pec, 6.5]]) for (let k = 0; k < nr; k++) { const q = o(o === fluke ? .45 + k / nr * .53 : .99 - k * .09, 1, sd), n = Math.round(LL / (d * 1.35)); for (let i = 1; i <= n; i++) { const s = i / n; put(q, [s * LL, k, sd], mix(o === fluke ? V : P, W, .25 + .5 * s), o === fluke ? 3 : 3.4, .95 - s * .3) } }
  }
  const whaleN = D.length / 12;
  for (let i = 0; i < (small ? 130 : 260); i++) put([rnd(), rnd(), rnd()], [0, 0, 1], mix(W, rnd() < .25 ? G : B, .35), 4, .5 + rnd() * .9);
  const N = D.length / 12;
  const vs = `attribute vec3 p,n,c;attribute vec3 a;uniform vec2 res,spot,lim;uniform float t,S,px,Z,form;uniform mat3 R;varying vec4 C;
  vec3 swim(vec3 p,float part){float u=(6.5-p.x)/13.,am=.12+u*u*.95,ph=t*1.9-u*2.9;if(part>.5&&part<1.5){float s=abs(p.z)-.8;p.y+=sin(t*.6-s*.35)*s*s*.06+sin(t*.6)*s*.12;p.x+=cos(t*.6)*s*.06;}if(part>1.5){float d=-6.-p.x;p.y+=cos(ph+.5)*d*.46;}p.y+=sin(ph)*am;return p;}
  void main(){float part=a.x,r=a.z;
   if(part>3.9){vec2 q=vec2(fract(p.x+t*.004*(.3+p.z)),p.y);gl_Position=vec4(q*2.-1.,0.,1.);float tw=.5+.5*sin(t*(.5+r*1.6)+r*60.);C=vec4(c,(.25+.75*tw*r));gl_PointSize=px*a.y*2.6;return;}
   vec3 q,N=n;float al=1.;
   if(part>2.9){float s=n.x,k=n.y,sd=n.z,f=step(3.2,part);q=swim(p,f>.5?1.:2.);float w=s*(f>.5?.34:.30);
     q.x-=s*.80;q.y+=sin(t*.9-s*.62+k*.75)*w*(.55+.13*k)-s*(f>.5?.10:.04)+k*s*.035;q.z+=sd*(cos(t*.7-s*.5+k*.6)*w*.5+s*.10*(k-1.));al=1.-smoothstep(.45,1.,s/(f>.5?6.5:9.5))*.85;}
   else{q=swim(p,part);}
   q+=.022*vec3(sin(t*1.7+r*40.),sin(t*1.3+r*70.),cos(t*1.5+r*55.));
   // 升空：從下方的停機陣列依序飛到定位
   float e=clamp((form-r*1.5-(6.5-p.x)*.085)/2.3,0.,1.);e=e*e*(3.-2.*e);vec3 g=vec3(floor(r*41.)*.42-8.5,${small ? '-4.9' : '-6.6'},fract(r*41.)*6.-3.);vec3 z=mix(g,q,e);z.y+=sin(e*3.1416)*.9*(r-.4);z.xz+=vec2(sin(e*6.283),cos(e*6.283)-1.)*.5*(r-.5);
   vec3 v=R*z,m=R*N;float per=26./(26.-v.z-Z);vec2 s=spot+vec2(v.x,-v.y)*S*per;
   gl_Position=vec4(s.x/res.x*2.-1.,1.-s.y/res.y*2.,0.,1.);
   float fc=part<.5?smoothstep(-.10,.32,m.z):part<2.9?.62+.38*abs(m.z):1.;if(part>.5&&part<1.5&&(R*vec3(0.,.3,sign(p.z))).z<0.)fc*=smoothstep(.5,2.3,abs(p.z)-.8);float dp=clamp(.74+(v.z+Z)*.07,.30,1.12);
   float w=exp(-pow(((6.5-p.x)-mod(t*2.6,30.))*.75,2.));      // 一道光從頭走到尾
   float fly=1.-e;C=vec4(mix(mix(c,vec3(1.),w*.55),vec3(1.,.96,.88),fly*.7),al*mix(fc*dp,.55,fly)*(.80+.20*sin(t*(1.+r)+r*50.))*(1.+w*.7)*smoothstep(0.,.5,form-r*.6)*mix(.04,1.,smoothstep(lim.x-24.,lim.x+26.,s.x)*(1.-smoothstep(lim.y-34.,lim.y-4.,s.y))));
   gl_PointSize=px*a.y*4.3*per*(1.+w*.35);}`;
  const fs = `precision mediump float;varying vec4 C;void main(){float d=length(gl_PointCoord-.5)*2.;float k=smoothstep(.50,.26,d),h=pow(max(0.,1.-d),2.2)*.42;vec3 c=mix(C.rgb,vec3(1.),k*.22)*1.25*(k+h)*C.a;gl_FragColor=vec4(c,(k+h)*C.a*.35);}`;
  const sh = (k, s) => { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o)); return o };
  const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(pr); gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(D), gl.STATIC_DRAW);
  ['p', 'n', 'c', 'a'].forEach((k, i) => { const l = gl.getAttribLocation(pr, k); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 3, gl.FLOAT, false, 48, i * 12) });
  const U = k => gl.getUniformLocation(pr, k), u = {}; ['res', 'spot', 'lim', 't', 'S', 'px', 'Z', 'form', 'R'].forEach(k => u[k] = U(k));
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  let Wd = 1, Ht = 1, dpr = 1, sp = { x: 0, y: 0, s: 20, d: 10 };
  const size = () => {
    const h = hero.getBoundingClientRect(), b = box.getBoundingClientRect(); dpr = Math.min(devicePixelRatio || 1, 2); Wd = h.width; Ht = h.height;
    cv.width = Math.round(Wd * dpr); cv.height = Math.round(Ht * dpr); gl.viewport(0, 0, cv.width, cv.height);
    if (Wd >= 900) { const l = b.right - h.left, f = Math.max(240, Wd - l); sp = { x: l + f * .50, y: Math.max(200, Ht * .35), s: Math.min(f / 15.5, 40), A: f * .25, lx: l, ly: (hero.querySelector('.portal-grid') || hero).getBoundingClientRect().top - h.top } }
    else { const top = box.getBoundingClientRect().top - h.top; sp = { x: Wd * .5, y: top * .46, s: Math.min(Wd / 19, top / 9.6), A: Wd * .24, lx: -99, ly: top } }
  };
  let mx = 0, my = 0, ax = 0, ay = 0; addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5 }, { passive: true });
  const draw = (t, form) => { 
    // 游的路線：往左游、朝觀眾轉身、往右游、再轉回來；一圈約 32 秒。排好隊形後才慢慢起游
    const g = Math.max(0, t - 2.5), w = g < 4 ? g * g / 8 : g - 2, a = w * .196 + .16 * Math.sin(w * .392), hx = -Math.cos(a), hz = Math.sin(a);
    const X = -Math.sin(a) * sp.A, Z = -Math.cos(a) * 4.2, y = Math.atan2(-hz, hx) + ax * .3, x = .36 + Math.sin(t * .17) * .06 + ay * .2, cl = .10 + Math.sin(t * .31) * .09, bk = -.30 * hz * (hz > 0 ? 1 : .6);
    const cy = Math.cos(y), sy = Math.sin(y), cx = Math.cos(x), sx = Math.sin(x), cz = Math.cos(cl), sz = Math.sin(cl), cb = Math.cos(bk), sb = Math.sin(bk);
    const mul = (P, Q) => { const o = []; for (let i = 0; i < 3; i++)for (let k = 0; k < 3; k++)o.push(P[i * 3] * Q[k] + P[i * 3 + 1] * Q[3 + k] + P[i * 3 + 2] * Q[6 + k]); return o };
    const M = mul([1, 0, 0, 0, cx, -sx, 0, sx, cx], mul([cy, 0, sy, 0, 1, 0, -sy, 0, cy], mul([cz, -sz, 0, sz, cz, 0, 0, 0, 1], [1, 0, 0, 0, cb, -sb, 0, sb, cb])));
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniformMatrix3fv(u.R, false, [M[0], M[3], M[6], M[1], M[4], M[7], M[2], M[5], M[8]]); gl.uniform2f(u.res, Wd, Ht); gl.uniform2f(u.spot, sp.x + X, sp.y + Math.sin(t * .42) * sp.s * .35 + Z * sp.s * .07);
    gl.uniform2f(u.lim, sp.lx, sp.ly); gl.uniform1f(u.t, t); gl.uniform1f(u.S, sp.s); gl.uniform1f(u.px, dpr * Math.max(.82, Math.min(1.25, sp.s / 30))); gl.uniform1f(u.Z, Z); gl.uniform1f(u.form, form); gl.drawArrays(gl.POINTS, 0, N)
  };
  let T = 0, last = 0, on = true, q; const loop = n => { if (!on) return; const dt = Math.min(.05, (n - last) / 1000 || .016); last = n; T += dt; draw(T, T); requestAnimationFrame(loop) };
  const go = v => { if (still) return; if (v && !on) { on = true; last = performance.now(); requestAnimationFrame(loop) } else if (!v) on = false };
  size(); addEventListener('resize', () => { clearTimeout(q); q = setTimeout(() => { size(); if (still) draw(8, 99) }, 120) });
  document.fonts?.ready.then(() => { size(); if (still) draw(8, 99) });
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); on = false });
  window.__whale = { draw, size, whaleN, stop: () => on = false };
  if (still) draw(8, 99); else { requestAnimationFrame(loop); new IntersectionObserver(e => go(e[0].isIntersecting && !document.hidden)).observe(cv); document.addEventListener('visibilitychange', () => go(!document.hidden && cv.getBoundingClientRect().bottom > 0)) }
})();
