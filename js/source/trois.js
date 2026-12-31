/* Les appareils en 3D de la page d'accueil. Compilé dans js/trois.js (voir outils/compiler-3d.sh). */
import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, Shape, ExtrudeGeometry, ShapeGeometry, PlaneGeometry, CylinderGeometry, SphereGeometry, BoxGeometry,
  MeshStandardMaterial, MeshBasicMaterial, ShaderMaterial, TextureLoader, CanvasTexture, PMREMGenerator, DirectionalLight, SRGBColorSpace, NeutralToneMapping, Color, LinearMipmapLinearFilter,
} from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const borne = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const doux = v => { v = borne(v); return v * v * (3 - 2 * v); };
const vers = (a, b, k) => a + (b - a) * k;

/* ---------- Formes ---------- */
const rond = (w, h, r) => {
  const s = new Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0); s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2);
  s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI); s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5); return s;
};
const plaque = (w, h, r, e, b = .018) => { const g = new ExtrudeGeometry(rond(w - b * 2, h - b * 2, Math.max(.001, r - b)), { depth: e - b * 2, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 5, curveSegments: 20 }); g.translate(0, 0, -(e - b * 2) / 2); return g; };
const face = (w, h, r) => { const g = new ShapeGeometry(rond(w, h, r), 20), p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / w + .5, p.getY(i) / h + .5); return g; };
const metal = (c, rough = .32, m = 1) => new MeshStandardMaterial({ color: c, roughness: rough, metalness: m });
const mat = (c, rough = .6) => new MeshStandardMaterial({ color: c, roughness: rough, metalness: 0 });
const peint = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; return t; };

/* ---------- Écrans ---------- */
const SOMMET = 'varying vec2 vUv;varying vec3 vN,vV;void main(){vUv=uv;vec4 p=modelViewMatrix*vec4(position,1.);vN=normalMatrix*normal;vV=-p.xyz;gl_Position=projectionMatrix*p;}';
const ENTETE = 'uniform sampler2D a,b;uniform float m,t;uniform vec3 teinte;varying vec2 vUv;varying vec3 vN,vV;';
const FIN = `float f=1.-abs(dot(normalize(vN),normalize(vV)));c+=vec3(.9,.95,1.)*pow(f,3.)*.55;gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}`;
const EFFETS = {
  /* L'eau de Vivavoix monte et découvre la capture suivante */
  vague: `void main(){vec2 u=vUv;float vif=smoothstep(0.,.06,m)*smoothstep(1.,.94,m);float y=u.y-(m*1.36-.18)+(sin(u.x*7.+t*2.2)*.03+sin(u.x*15.-t*3.3)*.012)*vif;
vec2 r=u+vec2(sin(u.y*46.+t*7.)*.006*exp(-abs(y)*14.)*vif,0.);vec3 c=y<0.?texture2D(b,r).rgb:texture2D(a,r).rgb;
float y2=y-.055-.02*sin(u.x*9.-t*2.7);c=mix(c,teinte,(step(0.,y)*step(y2,0.)*.5+smoothstep(.02,.0,abs(y))*.7)*vif);`,
  glisse: 'void main(){vec2 u=vUv;float k=u.x+m;vec3 c=k<1.?texture2D(a,vec2(k,u.y)).rgb:texture2D(b,vec2(k-1.,u.y)).rgb;c*=1.-.35*smoothstep(.06,0.,abs(k-1.))*step(.001,m)*step(m,.999);',
  /* Tube cathodique : bombé, lignes, léger mouvement de caméra */
  tube: `void main(){vec2 q=vUv*2.-1.;q*=1.+.055*dot(q.yx,q.yx);vec2 u=q*.5+.5;float bord=smoothstep(1.,.985,max(abs(q.x),abs(q.y)));float choc=exp(-fract(t*.42)*9.);
u=(u-.5)*(.94-.05*choc)+.5+vec2(sin(t*.7)*.012+sin(t*90.)*.006*choc,cos(t*.5)*.008);vec3 c=vec3(texture2D(a,u+vec2(.0016+.004*choc,0.)).r,texture2D(a,u).g,texture2D(a,u-vec2(.0016+.004*choc,0.)).b);
c*=.86+.2*sin(vUv.y*760.);c*=1.12+.5*choc;c+=vec3(1.,.7,.35)*choc*.12;c*=bord*(1.-.35*dot(q,q)*.5);`,
  /* Le tunnel ne finit jamais */
  tunnel: `void main(){vec2 o=vec2(.5,.535);vec3 c=vec3(0.);float s=0.;for(int i=0;i<3;i++){float f=fract(t*.55+float(i)/3.);float z=exp2(f*1.7);float p=sin(f*3.14159);p*=p;vec2 d=(vUv-o)/z;
c+=texture2D(a,o+d+vec2(sin(t*.8)*.012,0.)).rgb*p;s+=p;}c/=s;`,
};
const charge = new TextureLoader(), textures = new Map(), noir = peint(4, 4, (x, w, h) => { x.fillStyle = '#0b0d12'; x.fillRect(0, 0, w, h); });
let reveil = () => {};
const texture = src => {
  if (!textures.has(src)) textures.set(src, new Promise(ok => charge.load(src, x => { x.colorSpace = SRGBColorSpace; x.anisotropy = 8; x.minFilter = LinearMipmapLinearFilter; ok(x); reveil(); }, undefined, () => ok(noir))));
  return textures.get(src);
};
const ecran = (w, h, r, effet, sources) => {
  const u = { a: { value: noir }, b: { value: noir }, m: { value: 0 }, t: { value: 0 }, teinte: { value: new Color('#fff') } };
  const o = new Mesh(face(w, h, r), new ShaderMaterial({ uniforms: u, vertexShader: SOMMET, fragmentShader: ENTETE + EFFETS[effet] + FIN }));
  const tex = sources.map(() => noir); let i = 0, cible = 0, debut = -1;
  const prend = k => { if (tex[k] === noir) texture(sources[k]).then(x => { tex[k] = x; if (k === i) u.a.value = x; if (k === cible) u.b.value = x; }); };
  prend(0);
  o.userData = {
    va(k) { k = ((k % sources.length) + sources.length) % sources.length; if (k === cible) return; if (debut >= 0) { i = cible; u.a.value = tex[i]; } cible = k; prend(k); u.b.value = tex[k]; debut = -2; },
    prepare() { sources.forEach((_, k) => prend(k)); },
    suivant() { this.va(cible + 1); },
    teinte(c) { u.teinte.value.set(c); },
    tic(t) { u.t.value = t; if (debut === -2) debut = t; if (debut >= 0) { const k = (t - debut) / (effet === 'vague' ? 1.15 : .7); u.m.value = doux(k); if (k >= 1) { i = cible; u.a.value = tex[i]; u.m.value = 0; debut = -1; } } },
  };
  return o;
};

/* ---------- Appareils ---------- */
const telephone = (sources, effet = 'glisse', couche = false) => {
  const g = new Group(), L = 1.04, H = 2.2, corps = new Group(); g.add(corps);
  corps.add(new Mesh(plaque(L, H, .16, .1, .03), metal('#3a3f49', .28)));
  const verre = new Mesh(face(L - .035, H - .035, .145), new MeshStandardMaterial({ color: '#05060a', roughness: .12, metalness: .2 })); verre.position.z = .0505; corps.add(verre);
  const dos = new Mesh(face(L - .035, H - .035, .145), mat('#1b1e26', .5)); dos.rotation.y = Math.PI; dos.position.z = -.0505; corps.add(dos);
  const e = couche ? ecran(H - .09, L - .09, .12, effet, sources) : ecran(L - .09, H - .09, .12, effet, sources); e.position.z = .053; if (couche) e.rotation.z = -Math.PI / 2; corps.add(e);
  const oeil = new Mesh(new CylinderGeometry(.021, .021, .004, 24), mat('#000', .2)); oeil.rotation.x = Math.PI / 2; oeil.position.set(0, H / 2 - .1, .055); corps.add(oeil);
  for (const [y, h] of [[.45, .3], [.12, .16]]) { const b = new Mesh(new BoxGeometry(.02, h, .04), metal('#2b2f38', .3)); b.position.set(L / 2 + .004, y, 0); corps.add(b); }
  if (couche) corps.rotation.z = Math.PI / 2;
  return { g, ecrans: [e], h: couche ? L : H };
};
const portable = (sources, effet = 'vague') => {
  const g = new Group(), alu = metal('#c3c8d0', .34), base = new Mesh(plaque(3.5, 2.36, .13, .11, .03), alu); base.rotation.x = -Math.PI / 2; g.add(base);
  const clavier = new Mesh(new PlaneGeometry(3.1, 2.1), new MeshStandardMaterial({ transparent: true, roughness: .7, map: peint(1240, 840, x => {
    x.fillStyle = '#14171d'; x.beginPath(); x.roundRect(40, 40, 1160, 440, 18); x.fill();
    const rangs = [14, 14, 13, 12, 9]; rangs.forEach((n, j) => { const y = 54 + j * 84, w = (1132 - (n - 1) * 10) / n; for (let i = 0; i < n; i++) { let X = 54 + i * (w + 10); x.fillStyle = '#262a33'; x.beginPath(); x.roundRect(X, y, w, 74, 10); x.fill(); } });
    x.strokeStyle = 'rgba(40,46,58,.35)'; x.lineWidth = 3; x.fillStyle = 'rgba(255,255,255,.12)'; x.beginPath(); x.roundRect(400, 520, 440, 280, 18); x.fill(); x.stroke();
  }) })); clavier.rotation.x = -Math.PI / 2; clavier.position.set(0, .0565, .02); g.add(clavier);
  const capot = new Group(); capot.position.set(0, .05, -1.13); g.add(capot);
  const dos = new Mesh(plaque(3.5, 2.16, .13, .07, .025), alu); dos.position.set(0, 1.08, -.03); capot.add(dos);
  const cadre = new Mesh(face(3.44, 2.1, .1), mat('#07080b', .25)); cadre.position.set(0, 1.08, .0065); capot.add(cadre);
  const e = ecran(3.3, 3.3 * 9 / 16, .03, effet, sources); e.position.set(0, 1.12, .009); capot.add(e);
  capot.rotation.x = -.26;
  return { g, ecrans: [e], capot, h: 2.2 };
};
const borneArcade = (sources, nom, effet = 'tube') => {
  const g = new Group(), profil = k => { const s = new Shape(); [[-.62, 0], [.56, 0], [.56, 1.32], [.9, 1.5], [.9, 1.66], [.38, 1.84], [.12, 3.02], [.48, 3.12], [.48, 3.66], [-.62, 3.66]].forEach(([z, y], i) => s[i ? 'lineTo' : 'moveTo'](z - (z > 0 ? k : -k), y + (y > 3.6 ? -k : y > 1 ? (y < 1.4 ? 0 : -k * .4) : k))); return s; };
  const bloc = (s, w, m) => { const o = new ExtrudeGeometry(s, { depth: w, bevelEnabled: true, bevelSize: .012, bevelThickness: .012, bevelSegments: 2 }); o.translate(0, 0, -w / 2); const x = new Mesh(o, m); x.rotation.y = -Math.PI / 2; return x; };
  g.add(bloc(profil(.05), 1.6, mat('#15121d', .55)));
  const decor = peint(512, 1500, (x, w, h) => {
    const d = x.createLinearGradient(0, 0, 0, h); d.addColorStop(0, '#2a1450'); d.addColorStop(.42, '#8a2f7d'); d.addColorStop(.66, '#ff6a3d'); d.addColorStop(1, '#ffc24a'); x.fillStyle = d; x.fillRect(0, 0, w, h);
    x.fillStyle = '#fff1c9'; x.beginPath(); x.arc(250, 850, 150, 0, 7); x.fill(); x.fillStyle = '#ff6a3d'; for (let i = 0; i < 6; i++) x.fillRect(90, 850 + i * 27, 330, 5 + i * 3);
    x.fillStyle = '#1a0f33'; for (let i = 0; i < 12; i++) { const X = i * 45; x.fillRect(X, 1080 - (i * 137 % 210), 40, 460); }
  });
  decor.repeat.set(1 / 1.6, 1 / 3.7); decor.offset.set(.42, 0);
  const cote = new MeshStandardMaterial({ map: decor, roughness: .45 });
  for (const s of [-1, 1]) { const p = bloc(profil(0), .06, [cote, metal('#d9dbe3', .3)]); p.position.x = s * .84; g.add(p); }
  const pente = Math.atan2(.26, 1.18), e = ecran(1.42, 1.075, .05, effet, sources);
  const vitre = new Mesh(face(1.6, 1.2, .02), mat('#050507', .2)); vitre.position.set(0, 2.43, .222); vitre.rotation.x = -pente; g.add(vitre);
  e.position.set(0, 2.43, .232); e.rotation.x = -pente; g.add(e);
  const fronton = new Mesh(new PlaneGeometry(1.6, .5), new MeshBasicMaterial({ toneMapped: false, map: peint(1280, 400, (x, w, h) => {
    const d = x.createLinearGradient(0, 0, 0, h); d.addColorStop(0, '#ffd45a'); d.addColorStop(1, '#ff6a3d'); x.fillStyle = d; x.fillRect(0, 0, w, h);
    const m = nom.toUpperCase().split(' '), l = m.length > 2 ? [m.slice(0, -2).join(' ') || m[0], m.slice(-2).join(' ')] : [nom.toUpperCase()];
    x.fillStyle = '#22103f'; x.textAlign = 'center'; x.textBaseline = 'middle'; l.forEach((t, i) => { let c = 170; do { x.font = `900 ${c}px Archivo,Arial`; x.fontStretch = 'expanded'; c -= 6; } while (x.measureText(t).width > 1160); x.fillText(t, w / 2, h / 2 + (i - (l.length - 1) / 2) * 168 + 8); });
  }) })); fronton.position.set(0, 3.38, .448); g.add(fronton);
  const pupitre = new Group(); pupitre.position.set(0, 1.735, .6); pupitre.rotation.x = Math.atan2(.18, .52); g.add(pupitre);
  const tige = new Mesh(new CylinderGeometry(.018, .018, .2, 12), metal('#cfd3da', .2)), boule = new Mesh(new SphereGeometry(.062, 24, 16), mat('#e2182f', .22)); tige.position.set(-.45, .1, 0); boule.position.set(-.45, .22, 0); pupitre.add(tige, boule);
  ['#ffd23f', '#fff', '#e2182f', '#33c5ff', '#7de39a', '#ff6a3d'].forEach((c, i) => { const b = new Mesh(new CylinderGeometry(.056, .06, .05, 24), mat(c, .25)); b.position.set(.05 + (i % 3) * .2, .03, -.08 + (i / 3 | 0) * .17); pupitre.add(b); });
  const trappe = new Mesh(face(.7, .62, .03), mat('#241f30', .5)); trappe.position.set(0, .66, .5241); g.add(trappe);
  for (const x of [-.14, .14]) { const f = new Mesh(new PlaneGeometry(.035, .13), new MeshBasicMaterial({ color: '#ff5a2a' })); f.position.set(x, .78, .527); g.add(f); }
  g.children.forEach(o => { o.position.y -= 1.83; });
  return { g, ecrans: [e], h: 3.66 };
};
const lettre = (nom, c) => { const x = document.createElement('canvas'); x.width = 390; x.height = 844; const k = x.getContext('2d'); k.fillStyle = c; k.fillRect(0, 0, 390, 844); k.fillStyle = '#fff'; k.font = '800 230px Archivo,Arial'; k.textAlign = 'center'; k.fillText(nom[0], 195, 500); return x.toDataURL(); };

/* ---------- Mise en scène ---------- */
window.lanceTrois = (toile, applis, { force = false, fige = false } = {}) => {
  let rendu;
  try { rendu = new WebGLRenderer({ canvas: toile, alpha: true, antialias: true, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: !force }); } catch { return null; }
  rendu.toneMapping = NeutralToneMapping; rendu.toneMappingExposure = 1.05; rendu.setClearColor(0, 0);
  const scene = new Scene(), camera = new PerspectiveCamera(28, 1, .1, 60); camera.position.z = 11;
  const pm = new PMREMGenerator(rendu); scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .85;
  const cle = new DirectionalLight('#fff', 1.6); cle.position.set(-3, 5, 6); scene.add(cle);
  const tache = new CanvasTexture((() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), d = x.createRadialGradient(64, 64, 0, 64, 64, 64); d.addColorStop(0, 'rgba(8,10,20,.55)'); d.addColorStop(.45, 'rgba(8,10,20,.22)'); d.addColorStop(1, 'rgba(8,10,20,0)'); x.fillStyle = d; x.fillRect(0, 0, 128, 128); return c; })());
  const ombre = (g, y, w, p) => { const o = new Mesh(new PlaneGeometry(w, p), new MeshBasicMaterial({ map: tache, transparent: true, depthWrite: false, toneMapped: false })); o.rotation.x = -Math.PI / 2; o.position.y = y; o.renderOrder = -1; g.add(o); };

  let H = 2 * 11 * Math.tan(14 * Math.PI / 180), W = H, etroit = false, bas = false;
  /* Chaque appli donne un ensemble : un groupe, ses écrans, et sa pose dans la rubrique et à l'accueil */
  const ens = applis.map(a => {
    const g = new Group(), d = a.appareil, src = a.ecrans?.length ? a.ecrans : [lettre(a.nom, a.fond)]; let pieces;
    if (d === 'portable') { const p = portable(src, a.effet); p.g.position.y = -.95; ombre(p.g, -.075, 5.2, 3.9); pieces = [p]; }
    else if (d === 'borne') { const p = borneArcade(src, a.nom); ombre(p.g, -1.82, 3.4, 2.9); pieces = [p]; }
    else if (d === 'paysage') { pieces = src.slice(0, 2).map((s, i) => telephone([s], i ? 'glisse' : a.effet, true)); if (pieces[1]) { pieces[0].g.position.set(-.16, -.3, .3); pieces[1].g.position.set(.34, .62, -.35); pieces[1].g.rotation.z = -.1; } }
    else pieces = src.slice(0, 3).map((_, i) => telephone([...src.slice(i), ...src.slice(0, i)]));
    pieces.forEach(p => g.add(p.g)); scene.add(g); g.visible = false;
    return { a, g, d, pieces, avance: 0, vise: 0, k: 0 };
  });
  const TAILLE = { portable: [1.12, 4.1], borne: [1.12, 1.9], paysage: [1.75, 2.75], telephone: [1.42, 2.9] };
  const accueil = () => {
    const l = W / 2, n = ens.length;
    ens.forEach((e, i) => {
      if (etroit) e.h = [[-.06, .3, -.6, .5, .3], [-.46, -.5, .5, .43, .25], [.7, -.5, .1, .43, -.5], [.04, -1.2, 1.2, .44, -.2]][i] || [0, -2.4, 0, .4, 0];
      else e.h = [[-.24 * l, -.62, 0, .86, .3], [.26 * l, -.62, .7, .86, -.3], [.72 * l, -.4, -.1, .8, -.52], [-.67 * l, -1.02, 1, .7, .34]][i] || [(.62 + (i - 4) * .1) * l, -1.1, 1, .6, -.4];
      if (etroit) { const k = Math.min(1, innerHeight / 800); e.h = [e.h[0] * k, e.h[1] * k + (1 - k) * .5, e.h[2], e.h[3] * k, e.h[4]]; }
      if (!etroit && n > 4 && i > 3) e.h[0] = Math.min(e.h[0], l * .88);
    });
  };
  const taille = () => {
    const w = toile.clientWidth, h = toile.clientHeight; if (!w || !h) return;
    camera.aspect = w / h; camera.updateProjectionMatrix(); W = H * camera.aspect; etroit = w < 760; bas = h < 640;
    rendu.setPixelRatio(Math.min(devicePixelRatio || 1, etroit ? 2 : 1.75)); rendu.setSize(w, h, false); accueil(); dernier = 0;
  };
  const souris = { x: 0, y: 0, a: 0, b: 0 };
  if (matchMedia('(hover:hover)').matches) addEventListener('pointermove', e => { souris.a = e.clientX / innerWidth * 2 - 1; souris.b = e.clientY / innerHeight * 2 - 1; }, { passive: true });

  const heros = document.querySelector('.heros'); let entree = fige ? -9 : null, dernier = 0, actif = true;
  const image = ms => {
    if (actif && !fige) requestAnimationFrame(image);
    const t = ms / 1000, vh = innerHeight, hr = heros.getBoundingClientRect(), sur = hr.bottom > 1; if (entree === null) entree = t;
    let rien = true; souris.x += (souris.a - souris.x) * .05; souris.y += (souris.b - souris.y) * .05;
    ens.forEach((e, i) => {
      const r = e.a.el.getBoundingClientRect(), dedans = r.top < vh && r.bottom > 0; e.g.visible = sur || dedans; if (!e.g.visible) return; rien = false;
      const q = Math.sin(t * .8 + i * 1.7) * (fige ? 0 : 1); e.k += (e.vise - e.k) * .09;
      if (sur && !dedans) {
        const [x, y, z, s, ry] = e.h, a = fige ? 1 : 1 - Math.pow(1 - borne((t - entree - .15 - i * .13) / 1.35), 4), part = borne(-hr.top / hr.height);
        e.g.position.set(x * (1 + part * .5), y - (1 - a) * 4.2 + q * .03 - hr.top / vh * H * (1 - .25 * (i % 2)) + part * .2 + e.k * .16, z - (1 - a) * 3 + e.k * 1.1);
        e.g.scale.setScalar(s); e.g.rotation.set(.13 + souris.y * .05 - (1 - a) * .6, ry + souris.x * .14 + (1 - a) * 2.4 * (i % 2 ? 1 : -1) - e.k * ry * .7 + part * .8 * (i % 2 ? 1 : -1), 0);
        if (e.d === 'telephone') pose(e, .8, t);
        if (e.d === 'portable') e.pieces[0].capot.rotation.x = vers(1.5, -.26, doux((t - entree - .7) / 1.1));
        if (e.d === 'paysage') { e.g.rotation.x -= .32; }
      } else {
        const lieu = r.top > 0 ? r.top : r.bottom < vh ? r.bottom - vh : 0, p = borne(-r.top / Math.max(1, r.height - vh)), ar = borne(r.top / vh), dp = borne((vh - r.bottom) / vh), [s0, larg] = TAILLE[e.d] || TAILLE.telephone, cote = e.a.gauche ? -1 : 1;
        const s = etroit ? Math.min(s0 * .6, W * (e.d === 'telephone' ? .8 : .88) / larg) * Math.min(1, innerHeight / 760) : Math.min(s0, W * .5 / larg) * (bas ? .85 : 1);
        e.g.scale.setScalar(s * (1 - ar * .25)); e.g.position.set(etroit ? 0 : cote * W * .225, (etroit ? H * .165 : -H * .02) - lieu / vh * H + q * .04 + (e.d === 'portable' && !etroit ? .1 : 0), -ar * 1.5);
        e.g.rotation.set(.1 + souris.y * .06 + (e.d === 'portable' ? .04 : 0), -cote * vers(.6, e.d === 'borne' ? .34 : .06, doux(p * 1.6 + .1)) + souris.x * .16 - cote * ar * 1.3 + dp * cote * .9, ar * .12 * cote);
        if (e.d === 'portable') e.pieces[0].capot.rotation.x = vers(1.35, -.26, doux(1.25 - ar * 1.5));
        if (e.d === 'paysage') { e.g.rotation.z += Math.sin(t * .9) * .07 * (fige ? 0 : 1); }
        if (e.d === 'telephone' && e.pieces.length > 1) pose(e, 1 - ar, t);
        e.a.pas?.(p, e);
      }
      e.pieces.forEach(p => p.ecrans.forEach(x => x.userData.tic(fige ? .35 : t)));
    });
    if (rien) { if (dernier !== 1) { rendu.clear(); dernier = 1; } return; } dernier = 2;
    rendu.render(scene, camera);
  };
  /* Trois téléphones qui s'ouvrent en éventail */
  const pose = (e, k, t) => { const n = e.pieces.length; e.pieces.forEach((p, i) => { const c = i - (n - 1) / 2, o = doux(k), prem = n === 3 ? [-1, 0, 1][i] : c; p.g.position.set(prem * (etroit ? .78 : .92) * o, (i === 1 || n === 1 ? .1 : -.12) + (fige ? 0 : Math.sin(t * .9 + i * 2) * .03), i === 1 || n === 1 ? .38 : -.1); p.g.rotation.set(0, -prem * .36 * o, -prem * .05 * o); }); };
  if (ens.some(e => e.pieces.length > 1)) { if (!fige) setInterval(() => { if (!actif) return; for (const e of ens) if (e.g.visible && e.d === 'telephone' && e.pieces.length > 1 && e.a.ecrans.length > 1) [1, 0, 2].forEach((k, j) => setTimeout(() => e.pieces[k]?.ecrans[0].userData.suivant(), j * 140)); }, 3600); }
  new ResizeObserver(taille).observe(toile); taille();
  if (fige) { reveil = () => image(0); image(0); addEventListener('scroll', () => image(0), { passive: true }); }
  else { document.addEventListener('visibilitychange', () => { const o = !document.hidden; if (o && !actif) { actif = true; requestAnimationFrame(image); } else actif = o; }); requestAnimationFrame(image); }
  return { avance(i, oui) { ens.forEach((e, k) => { e.vise = oui && k === i ? 1 : 0; }); }, montre(i, k, c) { const x = ens[i].pieces[0].ecrans[0].userData; if (c) x.teinte(c); x.va(k); }, prepare(i) { ens[i].pieces.forEach(p => p.ecrans[0].userData.prepare()); } };
};
