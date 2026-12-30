/* Nuage de points façon Kinect, rendu en vrai relief rouge et cyan (WebGL, sans bibliothèque). */
window.creeNuage = (toile, anime) => {
  const gl = toile.getContext('webgl', { antialias: true, alpha: false });
  if (!gl) return null;
  const N = 9000, SOL = 2600, T = N + SOL;
  let graine = 7;
  const r = () => (graine = (graine * 16807) % 2147483647) / 2147483647;
  const boule = () => { const u = r() * 2 - 1, a = r() * 6.2832, k = Math.sqrt(1 - u * u); return [k * Math.cos(a), u, k * Math.sin(a)]; };

  /* Un membre : des points à la surface d'une capsule de A vers B */
  const membre = (A, B, ra, rb) => {
    const t = r(), d = boule(), R = ra + (rb - ra) * t;
    return [0, 1, 2].map(i => A[i] + (B[i] - A[i]) * t + d[i] * R);
  };
  const parties = [
    [14, () => { const d = boule(); return [d[0] * .125, .83 + d[1] * .155, .02 + d[2] * .135]; }],
    [30, () => { const d = boule(); return [d[0] * .25, .36 + d[1] * .34, d[2] * .15]; }],
    [8, () => membre([-.2, .56, 0], [.2, .56, 0], .1, .1)],
    [9, () => membre([.25, .55, 0], [.4, .36, .22], .075, .06)], [9, () => membre([.4, .36, .22], [.1, .5, .6], .06, .045)],
    [9, () => membre([-.25, .55, 0], [-.36, .33, .26], .075, .06)], [9, () => membre([-.36, .33, .26], [.05, .46, .54], .06, .045)],
    [3, () => { const d = boule(); return [.08 + d[0] * .07, .5 + d[1] * .07, .64 + d[2] * .07]; }],
    [13, () => membre([.12, .06, 0], [.24, -.42, .16], .115, .08)], [11, () => membre([.24, -.42, .16], [.26, -.93, .02], .075, .05)],
    [13, () => membre([-.12, .06, 0], [-.22, -.42, -.02], .115, .08)], [11, () => membre([-.22, -.42, -.02], [-.27, -.93, -.2], .075, .05)],
    [3, () => membre([.26, -.95, .02], [.29, -.95, .2], .055, .05)], [3, () => membre([-.27, -.95, -.2], [-.3, -.95, -.02], .055, .05)],
  ];
  const poids = parties.reduce((s, p) => s + p[0], 0);
  const joueur = i => { let k = (i / N) * poids; for (const [p, f] of parties) { if ((k -= p) < 0) return f(); } return parties[0][1](); };
  const roue = i => {
    const q = i / N, a = r() * 6.2832;
    if (q < .5) { const b = r() * 6.2832, R = .56 + .13 * Math.cos(b); return [.15 * Math.sin(b), -.3 + R * Math.sin(a), R * Math.cos(a)]; }
    if (q < .58) { const R = .3 * Math.sqrt(r()); return [(r() < .5 ? -1 : 1) * .13, -.3 + R * Math.sin(a), R * Math.cos(a)]; }
    if (q < .9) { const t = r() * Math.PI, y = r(), c = r() < .5 ? -1 : 1; return y < .55 ? [c * .21, -.3 + .76 * Math.sin(t) * (y / .55) ** .5, .66 * Math.cos(t)] : [(r() * 2 - 1) * .21, -.3 + .76 * Math.sin(t), .66 * Math.cos(t)]; }
    if (q < .96) { const c = r() < .5 ? -1 : 1; return [c * (.22 + r() * .3), -.42 + (r() - .5) * .03, (r() - .5) * .46]; }
    const t = r() * Math.PI; return [(r() - .5) * .06 + .12 * Math.cos(t), .46 + .13 * Math.sin(t), (r() - .5) * .05];
  };
  const mot = (() => {
    const c = document.createElement('canvas'); c.width = 240; c.height = 130;
    const x = c.getContext('2d', { willReadFrequently: true }); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.font = '900 118px Anybody,"Arial Black",sans-serif'; x.fillText('3D', 120, 70);
    const d = x.getImageData(0, 0, 240, 130).data, p = [];
    for (let i = 0; i < 240 * 130; i++) if (d[i * 4 + 3] > 128) p.push([i % 240, i / 240 | 0]);
    return () => { const [a, b] = p[r() * p.length | 0] || [0, 0]; return [(a + r() - 120) / 122, (65 - b - r()) / 122 - .1, (r() < .75 ? (r() < .5 ? -1 : 1) : r() * 2 - 1) * .2]; };
  })();
  const formes = [joueur, roue, mot].map(f => { const t = new Float32Array(T * 3); for (let i = 0; i < N; i++) t.set(f(i), i * 3); return t; });
  for (let i = N; i < T; i++) { const p = [Math.round((r() * 2 - 1) * 30) / 16, -1.01, Math.round((r() * 2 - 1) * 27) / 16]; for (const f of formes) f.set(p, i * 3); }
  const alea = new Float32Array(T); for (let i = 0; i < T; i++) alea[i] = r();

  const pr = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, `attribute vec3 a,b;attribute float h;uniform float t,m,ang,pen,oeil,ecart,asp,taille,scan;varying float l;
void main(){float k=smoothstep(h*.45,h*.45+.55,m);vec3 p=mix(a,b,k);float v=sin(k*3.1416)*step(.001,distance(a,b));
p+=v*vec3(sin(h*90.+t*2.),cos(h*70.+t),sin(h*50.))*.42;
float c=cos(ang),s=sin(ang);p=vec3(c*p.x+s*p.z,p.y,c*p.z-s*p.x);float cp=cos(pen),sp=sin(pen);p.yz=vec2(cp*p.y-sp*p.z,sp*p.y+cp*p.z);
float d=3.1-p.z;float f=2.55;gl_Position=vec4((p.x*f+oeil*ecart*(d/3.1-1.)*f)/asp,p.y*f,0.,d);
float raie=exp(-pow((p.y-scan)*13.,2.));l=clamp(.2+(p.z+.7)*.42,.08,.8)+raie*.8;gl_PointSize=taille*(1.+raie*.7)/d;}`],
    [gl.FRAGMENT_SHADER, 'precision mediump float;varying float l;void main(){vec2 q=gl_PointCoord-.5;if(dot(q,q)>.25)discard;gl_FragColor=vec4(vec3(l),1.);}']]) {
    const o = gl.createShader(type); gl.shaderSource(o, src); gl.compileShader(o); gl.attachShader(pr, o);
    if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) { console.error(gl.getShaderInfoLog(o)); return null; }
  }
  gl.linkProgram(pr); gl.useProgram(pr);
  const tampon = d => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); return b; };
  const bufs = formes.map(tampon), bh = tampon(alea);
  const at = (n, b, k) => { const l = gl.getAttribLocation(pr, n); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, k, gl.FLOAT, false, 0, 0); };
  at('h', bh, 1);
  const u = Object.fromEntries(['t', 'm', 'ang', 'pen', 'oeil', 'ecart', 'asp', 'taille', 'scan'].map(n => [n, gl.getUniformLocation(pr, n)]));
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.clearColor(.0275, .0314, .0588, 1);

  const etat = { relief: .45, ang: 0, vise: 0, pris: null };
  let de = 0, vers = 1, debut = 0, actif = false, image = 0;
  const PAUSE = 3.6, PASSE = 1.8;
  const dessine = ms => {
    const t = ms / 1000, d = Math.min(devicePixelRatio || 1, 2), w = Math.round(toile.clientWidth * d), h = Math.round(toile.clientHeight * d);
    if (!w) return;
    if (toile.width !== w || toile.height !== h) { toile.width = w; toile.height = h; gl.viewport(0, 0, w, h); }
    let m = 0;
    if (anime) {
      if (!debut) debut = t;
      const e = t - debut; m = Math.max(0, Math.min(1, (e - PAUSE) / PASSE));
      if (e > PAUSE + PASSE) { de = vers; vers = (vers + 1) % 3; debut = t; m = 0; }
      etat.ang += (etat.vise - etat.ang) * .08;
    }
    at('a', bufs[de], 3); at('b', bufs[vers], 3);
    gl.uniform1f(u.t, anime ? t : 0); gl.uniform1f(u.m, m); gl.uniform1f(u.ang, etat.ang - .5 + (anime ? Math.sin(t * .55) * .62 : 0)); gl.uniform1f(u.pen, .12);
    gl.uniform1f(u.ecart, etat.relief * .34 * (anime ? 1 + .18 * Math.sin(t * .9) : 1)); gl.uniform1f(u.asp, w / h); gl.uniform1f(u.taille, h / 620 * 9.5); gl.uniform1f(u.scan, anime ? 1.3 - (t * .75 % 2.9) : 9);
    gl.colorMask(true, true, true, true); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.colorMask(true, false, false, true); gl.uniform1f(u.oeil, -1); gl.drawArrays(gl.POINTS, 0, T);
    gl.colorMask(false, true, true, true); gl.uniform1f(u.oeil, 1); gl.drawArrays(gl.POINTS, 0, T);
  };
  const boucle = ms => { if (!actif) return; dessine(ms); image = requestAnimationFrame(boucle); };
  toile.addEventListener('pointerdown', e => { etat.pris = [e.clientX, etat.vise]; toile.setPointerCapture(e.pointerId); });
  toile.addEventListener('pointermove', e => { if (etat.pris) { etat.vise = etat.pris[1] + (e.clientX - etat.pris[0]) / 130; if (!anime) { etat.ang = etat.vise; dessine(0); } } });
  for (const n of ['pointerup', 'pointercancel']) toile.addEventListener(n, () => { etat.pris = null; });
  new ResizeObserver(() => { if (!actif) dessine(performance.now()); }).observe(toile);
  return {
    relief(v) { etat.relief = v; if (!actif) dessine(performance.now()); },
    marche(oui) { if (!anime || oui === actif) return; actif = oui; if (oui) image = requestAnimationFrame(boucle); else cancelAnimationFrame(image); },
  };
};
