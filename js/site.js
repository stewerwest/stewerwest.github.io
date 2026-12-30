{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const NS = 'http://www.w3.org/2000/svg', racine = document.documentElement;
if (!window.gsap || !window.ScrollTrigger) racine.classList.remove('anime', 'debut');
const anime = racine.classList.contains('anime'), hasard = (a, b) => a + Math.random() * (b - a);
const petit = () => innerWidth <= 860;

/* ---------- Contenus fabriqués ---------- */
const etapes = [
  ['2023', 'Giphar', 'technicien indépendant, YourProxIT', 42],
  ['2019', 'Linklaters', 'coordinateur, jusqu’en janvier 2023', 46],
  ['2018', 'BNP Paribas, Valentino, DLA Piper', 'coordination, puis support VIP', 6],
  ['2017', 'Hermès', 'coordinateur, par Econocom', 11],
  ['2015', 'Ministères, BNP Paribas, SNCF', 'support de proximité et VIP', 20],
  ['2012', 'Louis Vuitton', 'support de proximité VIP, par Neurones-IT', 25],
  ['2009', 'Canal+, Natixis, Bolloré, Carrefour…', 'missions en intérim', 40],
  ['2007', 'Devoteam', 'technicien sur site, BNP Paribas et LCL', 17],
];
$('.frise').innerHTML = etapes.map(([an, n, d, m], i) => `<li${i ? '' : ' class="ici"'}><time>${an}</time><span><b>${n}</b><small>${d}</small></span><i style="width:${m / 46 * 100}%"></i></li>`).join('');
for (const p of $$('.hommes')) {
  const g = document.createElement('span'); g.className = 'gens'; g.ariaHidden = 'true';
  g.innerHTML = '<svg viewBox="0 0 22 30"><circle cx="11" cy="7" r="6" fill="#271a2c"/><path d="M1 30V24Q1 15 11 15T21 24V30Z" fill="#271a2c"/></svg>'.repeat(+p.dataset.n);
  p.prepend(g);
}
$('.petales').innerHTML = Array.from({ length: 26 }, () => `<i style="left:${hasard(45, 98)}%;--d:${hasard(4, 9)}s;--r:${-hasard(0, 9)}s;--x:${-hasard(160, 640)}px;--y:${hasard(360, 700)}px;--a:${hasard(400, 1200)}deg;scale:${hasard(.7, 1.8)}"></i>`).join('');
$('#trainee').setAttribute('pathLength', 1);
const dessinRoue = classe => `<svg class="${classe}" viewBox="0 0 44 44" aria-hidden="true"><path d="M8 34V16Q8 4 22 4T36 16V34Z" fill="#fff6e6"/><path d="M8 34V16Q8 4 22 4V34Z" fill="#fff"/><rect x="15" y="8" width="14" height="4" rx="2" fill="#ff5c86"/><g class="pneu"><circle cx="22" cy="28" r="14" fill="#17101a"/><circle cx="22" cy="28" r="6.5" fill="#7df2c9"/><path d="M22 15V20M22 36V41M9 28H14M30 28H35" stroke="#6b5f70" stroke-width="3"/></g></svg>`;

/* Découpe un titre en mots puis en lettres, sans gêner les lecteurs d'écran */
const coupe = el => {
  const texte = el.textContent.trim(); el.setAttribute('aria-label', texte);
  el.innerHTML = texte.split(/\s+/).map(m => `<span class="titre-l" aria-hidden="true">${[...m].map(c => `<i>${c}</i>`).join('')}</span>`).join(' ');
  return $$('i', el);
};
const lettresNom = $$('h1 span').flatMap(s => { const t = s.textContent; s.ariaHidden = 'true'; s.innerHTML = [...t].map(c => `<i>${c}</i>`).join(''); return $$('i', s); });
$('h1').setAttribute('aria-label', 'Younès Dakiche');

/* ---------- Marche et arrêt ---------- */
const choisit = v => { try { localStorage.setItem('animations', v); } catch {} scrollTo({ top: 0, behavior: 'instant' }); location.reload(); };
$('#mouvement').textContent = anime ? 'Couper les animations' : 'Lancer les animations';
$('#mouvement').addEventListener('click', () => choisit(anime ? 'non' : 'oui'));
$('#lancer').hidden = anime;
$('#lancer').addEventListener('click', () => choisit('oui'));

/* Prévient une scène quand elle entre à l'écran ou en sort */
const visibles = new Set();
const guetteur = new IntersectionObserver(l => { for (const x of l) { const oui = x.isIntersecting; if (oui === visibles.has(x.target)) continue; oui ? visibles.add(x.target) : visibles.delete(x.target); x.target.guet(oui); } }, { threshold: .3 });
const guette = (el, f) => { el.guet = f; guetteur.observe(el); };

/* ---------- Le fil de lumière, suivi par la gyroroue ---------- */
const bandes = $$('.bande').slice(1).map(el => {
  const s = document.createElementNS(NS, 'svg'); s.setAttribute('class', 'fil'); s.ariaHidden = 'true';
  s.innerHTML = '<path class="lueur"/><path/>' + (el.id === 'relief' ? '<path class="double"/>' : '');
  el.prepend(s); s.insertAdjacentHTML('afterend', dessinRoue('roue'));
  return { el, s, p: $$('path', s), r: $('.roue', el), pneu: $('.pneu', el), fait: -1 };
});
const mesure = () => {
  const p = petit(), bord = p ? 13 : Math.max(24, Math.min(innerWidth * .028, 54));
  let gauche = true;
  bandes.forEach((b, i) => {
    const l = b.el.clientWidth, h = b.el.clientHeight, A = gauche ? bord : p ? l - 9 : l - bord, B = gauche ? l - bord : bord;
    const y = h - Math.min(parseFloat(getComputedStyle(b.el).paddingBottom) || 60, 120), tete = i ? `M${A} 0` : `M${l / 2} 0C${l / 2} 60 ${A} 10 ${A} 130`;
    let c;
    if (i === bandes.length - 1) { const f = $('.signe').offsetTop - 26; c = `${tete}V${f - 110}C${A} ${f} ${A} ${f - 4} ${l * .5} ${f}`; }
    else if (p) c = `${tete}V${h}`;
    else { c = `${tete}V${y - 20}C${A} ${h - 6} ${B} ${y + 6} ${B} ${h}`; gauche = !gauche; }
    b.s.setAttribute('viewBox', `0 0 ${l} ${h}`);
    for (const q of b.p) q.setAttribute('d', c);
    b.lg = b.p[1].getTotalLength(); b.h = h; b.haut = b.el.offsetTop; b.fait = -1;
    b.t = Array.from({ length: 41 }, (_, k) => b.p[1].getPointAtLength(b.lg * k / 40).y);
    if (anime) for (const q of b.p) q.style.strokeDasharray = b.lg;
  });
};
const suit = () => {
  const fin = racine.scrollHeight - innerHeight, av = fin > 0 ? scrollY / fin : 0, vise = scrollY + innerHeight * (.62 + .38 * Math.max(0, av * 12 - 11));
  for (const b of bandes) {
    if (b.haut > scrollY + innerHeight * 1.2 || b.haut + b.h < scrollY - innerHeight * .2) { b.r.style.visibility = 'hidden'; b.fait = -1; continue; }
    const y = vise - b.haut; let k = 0;
    while (k < 40 && b.t[k + 1] < y) k++;
    const s = b.t[k + 1] - b.t[k], q = y <= b.t[0] ? 0 : k >= 40 ? 1 : (k + Math.min(1, Math.max(0, s > 0 ? (y - b.t[k]) / s : 1))) / 40;
    if (q === b.fait) continue; b.fait = q;
    for (const p of b.p) p.style.strokeDashoffset = b.lg * (1 - q);
    const la = q > 0 && (q < 1 || b === bandes.at(-1)); b.r.style.visibility = la ? 'visible' : 'hidden';
    if (la) {
      const P = b.p[1].getPointAtLength(b.lg * q), Q = b.p[1].getPointAtLength(Math.max(0, b.lg * q - 14));
      b.r.style.transform = `translate(${P.x}px,${P.y}px) rotate(${Math.max(-24, Math.min(24, (P.x - Q.x) * 2.2))}deg)`;
      b.pneu.setAttribute('transform', `rotate(${b.lg * q * 1.6} 22 28)`);
    }
  }
};
new ResizeObserver(() => { mesure(); if (anime) suit(); }).observe(document.body);
mesure();
if (anime) addEventListener('scroll', () => requestAnimationFrame(suit), { passive: true });

/* ---------- Agents IA : le schéma ---------- */
const reseau = $('.reseau svg'), noeuds = [['Claude', 'Mac, coordination', 110, 90, '#ff8a5c'], ['Codex', 'Mac, compilation iOS', 530, 90, '#fff'], ['Claude', 'PC, code Android', 110, 370, '#ff8a5c'], ['Codex', 'PC, compilation Android', 530, 370, '#fff']];
const paires = [[0, 1], [0, 2], [2, 3], [1, 3], [0, 4], [1, 4], [2, 4], [3, 4]], place = i => i === 4 ? [320, 230] : noeuds[i].slice(2, 4);
const courbe = (i, j) => { const [a, b] = place(i), [c, d] = place(j); return `M${a} ${b}Q${(a + c) / 2 + (d - b) * .16} ${(b + d) / 2 - (c - a) * .16} ${c} ${d}`; };
reseau.innerHTML = paires.map(([i, j]) => `<path d="${courbe(i, j)}" fill="none" stroke="#8f9aff" stroke-width="3" stroke-dasharray="2 9" stroke-linecap="round"/>`).join('') + '<g class="paquets"></g>'
  + noeuds.map(([n, r, x, y, c]) => `<g class="agent"><rect x="${x - 62}" y="${y - 34}" width="124" height="68" rx="22" fill="${c}"/><text x="${x}" y="${y + 7}" fill="#141a5e">${n}</text><text class="sous" x="${x}" y="${y + (y < 200 ? -46 : 58)}" fill="#fff">${r}</text></g>`).join('')
  + '<g class="chef"><circle cx="320" cy="230" r="64" fill="#ffd23f"/><text x="320" y="228" fill="#141a5e">Younès</text><text class="sous" x="320" y="249" fill="#141a5e">décide</text></g>';

/* ---------- Vivavoix ---------- */
const vv = $('#vv'); let voix = 0;
if (vv) {
  const phrases = [$('.vv-t', vv).textContent, 'La réunion de demain est déplacée à quinze heures. Je préviens l’équipe.', 'Bien reçu, je passe te voir en fin de journée. Bon courage !'];
  const onde = $('svg', vv), texte = $('.vv-t', vv), bouton = $('#vv-b'); let n = 0, tl;
  onde.innerHTML = Array.from({ length: 13 }, (_, i) => `<rect x="${i * 17 + 3}" y="36" width="9" height="18" rx="4.5"/>`).join('');
  const barres = $$('rect', onde);
  const dicte = () => {
    tl?.kill();
    texte.replaceChildren(...phrases[n++ % phrases.length].split(' ').map(m => { const s = document.createElement('span'); s.textContent = m + ' '; return s; }));
    if (!anime) return;
    const o = onde.getBoundingClientRect();
    tl = gsap.timeline({ onComplete: () => { if (visibles.has(vv)) dicte(); } });
    tl.to({}, { duration: .3, onStart: () => { voix = 1; } });
    [...texte.children].forEach((m, i) => { const r = m.getBoundingClientRect(); tl.from(m, { x: o.left + o.width / 2 - r.left - r.width / 2, y: o.top - r.top + 20, scale: .15, rotation: hasard(-50, 50), opacity: 0, duration: .6, ease: 'back.out(1.5)' }, .3 + i * .2); });
    tl.add(() => { voix = 0; }).to({}, { duration: 1.8 });
  };
  bouton.addEventListener('click', dicte);
  if (anime) {
    let force = 0;
    const titres = () => $$('#vivavoix h3 i');
    gsap.ticker.add(t => {
      force += (voix - force) * .12; if (force < .004 && !voix) return;
      barres.forEach((b, i) => { const h = Math.max(9, (.16 + force * .84 * Math.abs(Math.sin(t * 7.7 + i * 1.7) * Math.cos(t * 3.2 + i * .8)) * (1 - Math.abs(i - 6) / 10)) * 88); b.setAttribute('height', h); b.setAttribute('y', 45 - h / 2); });
      titres().forEach((l, i) => { l.style.scale = `1 ${1 + force * .42 * Math.sin(t * 9 + i * .9)}`; });
    });
    guette(vv, oui => { if (oui) dicte(); else { tl?.kill(); voix = 0; } });
  }
}

/* ---------- Combat ---------- */
const combat = $('#combat');
if (combat) {
  let vie = 100, fini = false, temps = 99, horloge, demo;
  const barre = $('#vie'), annonce = $('.annonce', combat);
  const frappe = d => {
    if (fini) return;
    vie = Math.max(0, vie - d); barre.style.transform = `scaleX(${vie / 100})`;
    if (anime) { combat.classList.remove('frappe'); void combat.offsetWidth; combat.classList.add('frappe'); gsap.fromTo('.cadre img', { x: 34, rotation: 2.5 }, { x: 0, rotation: 0, duration: .35, ease: 'back.out(3)' }); }
    if (!vie) { fini = true; combat.classList.add('fini'); setTimeout(() => { fini = false; vie = 100; barre.style.transform = ''; combat.classList.remove('fini'); }, 1900); }
  };
  for (const [i, d] of [['poing', 9], ['pied', 14], ['furie', 38]]) $('#' + i).addEventListener('click', () => { demo?.kill(); gsapSans(annonce); frappe(d); });
  const gsapSans = el => { if (anime) gsap.set(el, { opacity: 0 }); };
  if (anime) guette(combat, oui => {
    clearInterval(horloge); demo?.kill();
    if (!oui) return;
    horloge = setInterval(() => { temps = temps > 1 ? temps - 1 : 99; $('#round').textContent = temps; }, 700);
    const dit = m => ({ onStart: () => { annonce.textContent = m; } });
    demo = gsap.timeline({ repeat: -1, repeatDelay: 1.4 })
      .fromTo(annonce, { opacity: 0, scale: 4, rotation: -14 }, { opacity: 1, scale: 1, rotation: -4, duration: .35, ease: 'power4.in', ...dit('Round 1') }).to(annonce, { opacity: 0, scale: .6, duration: .2 }, '+=.55')
      .fromTo(annonce, { opacity: 0, scale: 6, rotation: 10 }, { opacity: 1, scale: 1.15, rotation: 0, duration: .3, ease: 'power4.in', immediateRender: false, ...dit('Fight !') }).fromTo(combat, { x: -14 }, { x: 0, duration: .5, ease: 'elastic.out(1.6,.16)' }).to(annonce, { opacity: 0, duration: .15 }, '-=.1');
    for (const [t, d] of [[.25, 9], [.3, 9], [.45, 14], [.7, 14], [.3, 9], [.6, 14], [.8, 38]]) demo.add(() => frappe(d), '+=' + t);
  });
}

/* ---------- Relief ---------- */
document.fonts.ready.then(() => {
  const toile = $('#nuage'), nuage = window.creeNuage?.(toile, anime), c = $('#profondeur');
  if (!nuage) return;
  nuage.relief(c.value / 100); c.addEventListener('input', () => nuage.relief(c.value / 100));
  if (anime) guette(toile, oui => nuage.marche(oui));
});

/* ---------- Atelier ---------- */
const presse = $('#presse'), motif = $('.motif', presse), film = $('.film', presse), choix = $$('.motifs button');
const imprime = (nom, suite) => {
  for (const b of choix) b.setAttribute('aria-pressed', b.dataset.m === nom);
  const src = `img/${nom}.webp`; $('img', film).src = src;
  if (!anime) { motif.src = src; return; }
  presse.tl?.kill(); gsap.killTweensOf($$('.vapeur', presse));
  const tee = $('svg', presse), vap = $$('.vapeur', presse);
  presse.tl = gsap.timeline({ onComplete: suite })
    .set(film, { opacity: 1 }).set(tee, { scale: 1, transformOrigin: '50% 60%' }).to(motif, { opacity: 0, duration: .25 }, 0)
    .fromTo(film, { xPercent: 150, yPercent: -90, rotation: 70, scale: 1.3 }, { xPercent: 0, yPercent: 0, rotation: 0, scale: 1, duration: .75, ease: 'back.out(1.3)' }, 0)
    .fromTo('.platine', { yPercent: -130, autoAlpha: 0, scaleY: 1 }, { yPercent: 0, autoAlpha: 1, duration: .38, ease: 'power4.in', immediateRender: false })
    .addLabel('choc').to(tee, { scaleX: 1.06, scaleY: .9, duration: .09, yoyo: true, repeat: 1 }, 'choc').to('.platine', { scaleY: .94, duration: .09, yoyo: true, repeat: 1 }, 'choc')
    .fromTo(vap, { opacity: .85, scale: .3, x: 0, y: 0 }, { opacity: 0, scale: () => hasard(1.6, 3), x: () => hasard(-260, 260), y: () => hasard(-240, 60), duration: 1.1, ease: 'power2.out', stagger: .02, immediateRender: false }, 'choc')
    .add(() => { motif.src = src; }, 'choc').set(motif, { opacity: 1 }, 'choc+=.1')
    .to('.platine', { yPercent: -130, autoAlpha: 0, duration: .5, ease: 'power3.in' }, 'choc+=.7').set('.platine', { autoAlpha: 0 })
    .to(film, { xPercent: 130, yPercent: -60, rotation: 60, skewX: 20, duration: .6, ease: 'power2.in' }).set(film, { opacity: 0, skewX: 0 })
    .fromTo(tee, { rotation: -4 }, { rotation: 0, duration: 1.1, ease: 'elastic.out(1.2,.3)' }, '-=.15').to({}, { duration: 1 });
};
let main = false;
for (const b of choix) b.addEventListener('click', () => { main = true; imprime(b.dataset.m); });
if (anime) {
  presse.insertAdjacentHTML('beforeend', '<span class="vapeur" style="left:16%;top:62%"></span><span class="vapeur" style="left:30%;top:66%"></span><span class="vapeur" style="left:44%;top:66%"></span><span class="vapeur" style="left:58%;top:66%"></span><span class="vapeur" style="left:70%;top:62%"></span><span class="vapeur" style="left:10%;top:34%"></span><span class="vapeur" style="left:76%;top:34%"></span>'.repeat(2));
  let k = 0; const suivant = () => { if (!main && visibles.has(presse)) imprime(choix[k++ % choix.length].dataset.m, suivant); };
  guette(presse, oui => { if (oui && !presse.tl?.isActive()) suivant(); });
}

/* ======================================================================
   Tout ce qui suit ne concerne que la version animée
   ====================================================================== */
if (anime) {
gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });
const plateau = $('.plateau-h'), entete = $('#haut'), toileH = $('.toile-h');

/* Les bandes entrent derrière un rideau à leur image */
const rideaux = { vivavoix: 'barres', 'wheelers-fighter-crew': 'pics', 'wmc-championship': 'damier' };
for (const { el } of bandes) {
  const r = document.createElement('div'), genre = rideaux[el.id] || ''; r.className = 'rideau ' + genre; r.ariaHidden = 'true'; el.append(r);
  if (genre === 'barres') {
    r.innerHTML = '<i></i>'.repeat(11);
    gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 135%', end: 'top 35%', scrub: .4 } })
      .fromTo(r.children, { scaleY: 0 }, { scaleY: i => .35 + .65 * Math.abs(Math.sin(i * 1.9 + 1)), duration: .5, ease: 'sine.out', stagger: { each: .03, from: 'center' } })
      .to(r.children, { scaleY: 0, duration: .5, ease: 'sine.in', stagger: { each: .02, from: 'edges' } });
  } else gsap.timeline({ scrollTrigger: { trigger: el, start: 'top bottom', end: 'top 25%', scrub: .3 } }).fromTo(r, { scaleY: 0 }, { scaleY: 1, duration: .4, ease: 'sine.out' }).to(r, { scaleY: 0, duration: .6, ease: 'sine.in' });
}

/* Les titres : une entrée par univers */
const entrees = {
  wmc: l => gsap.from(l, { x: () => -innerWidth * .7, rotation: -720, duration: 1.3, ease: 'power3.out', stagger: -.09 }),
  'wheelers-fighter-crew': (l, h) => gsap.timeline().from($$('.titre-l', h), { scale: 6, opacity: 0, rotation: () => hasard(-25, 25), duration: .32, ease: 'power4.in', stagger: .2 }).fromTo(h.closest('.dans'), { x: -18, y: 9 }, { x: 0, y: 0, duration: .6, ease: 'elastic.out(1.8,.14)' }),
  'wmc-championship': l => gsap.from(l, { x: () => innerWidth, skewX: -55, scaleX: 2.6, duration: .95, ease: 'expo.out', stagger: .035 }),
  autre: l => gsap.from(l, { yPercent: 130, scaleY: 2.2, rotation: () => hasard(-24, 24), opacity: 0, duration: .85, ease: 'back.out(2)', stagger: .026 }),
};
for (const h of $$('.bande:not(.heros) h2, .appli h3')) {
  const l = coupe(h), f = entrees[h.closest('.bande').id] || entrees.autre, a = f(l, h); a.pause(0);
  ScrollTrigger.create({ trigger: h, start: 'top 88%', once: true, onEnter: () => a.play() });
}

/* Les textes et les cartes montent par vagues */
const blocs = '.dit > p:not(.liens),.points li,.boutiques li,.liens a,.tete .chapeau,.vip li,.savoirs > div,dl > div,.motifs button,.outils-ia,.avant,.fin .dans > p,.deux > div > h3,.equipes > h3';
gsap.set(blocs.split(',').map(s => '.bande:not(.heros) ' + s).join(','), { y: 56, opacity: 0 });
ScrollTrigger.batch(blocs.split(',').map(s => '.bande:not(.heros) ' + s).join(','), { start: 'top 96%', once: true, onEnter: l => gsap.to(l, { y: 0, opacity: 1, duration: .8, ease: 'back.out(1.7)', stagger: .07, clearProps: 'transform' }) });
gsap.from('.actuel', { rotation: -7, xPercent: -60, opacity: 0, duration: 1, ease: 'back.out(1.3)', scrollTrigger: { trigger: '.actuel', start: 'top 92%' } });
gsap.from('.gipha', { rotation: 7, xPercent: 60, opacity: 0, duration: 1, ease: 'back.out(1.3)', scrollTrigger: { trigger: '.actuel', start: 'bottom 88%' } });
gsap.from('.equipes article', { y: 260, rotation: i => [-14, 6, 14][i], opacity: 0, duration: 1, ease: 'back.out(1.5)', stagger: .14, scrollTrigger: { trigger: '.equipes article', start: 'top 98%' } });
gsap.from('.saison', { rotationY: 50, x: 200, opacity: 0, transformPerspective: 900, duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: '.saison', start: 'top 90%' } });

/* Compteurs */
for (const n of [...$$('.hommes b'), ...$$('dd')]) {
  const [, v, s] = n.textContent.match(/(\d+)(.*)/), o = { v: 0 };
  gsap.to(o, { v: +v, duration: 1.5, ease: 'power2.out', scrollTrigger: { trigger: n, start: 'top 92%' }, onUpdate: () => { n.textContent = Math.round(o.v) + s; } });
}
for (const g of $$('.gens')) gsap.from(g.children, { y: () => hasard(-420, -240), rotation: () => hasard(-200, 200), opacity: 0, duration: 1.1, ease: 'bounce.out', stagger: .06, scrollTrigger: { trigger: g, start: 'top 88%' } });
for (const li of $$('.frise li')) {
  gsap.fromTo($('i', li), { scaleX: 0 }, { scaleX: 1, ease: 'none', scrollTrigger: { trigger: li, start: 'top 92%', end: 'top 58%', scrub: .5 } });
  gsap.from($('span', li), { x: 90, opacity: 0, duration: .7, ease: 'power3.out', scrollTrigger: { trigger: li, start: 'top 94%' } });
}

/* Le nom des outils Gipha défile comme une machine à sous */
{
  const c = $('.machine span'), noms = ['Save', 'Teams', 'AD', 'Mail', 'Sync', 'Check', 'Visor', 'Matrice', 'Liste', 'Audio'];
  c.innerHTML = [...noms, noms[0]].map(n => `<i>${n}</i>`).join('');
  const tl = gsap.timeline({ repeat: -1, paused: true });
  noms.forEach((_, i) => tl.to(c, { y: () => -(i + 1) * c.firstChild.offsetHeight, duration: .5, ease: 'back.inOut(1.6)' }, i * 1.05 + .55));
  guette($('.gipha'), oui => tl.paused(!oui));
}

/* Bandeau des clients : il accélère et se retourne avec le défilement */
{
  const d = $('.defile'), p = $('p', d); d.style.display = 'flex'; d.append(p.cloneNode(true), p.cloneNode(true));
  let x = 0, v = 0, vis = false; guette(d, o => { vis = o; });
  gsap.ticker.add((_, dt) => {
    if (!vis) return; v += ((ScrollTrigger.getById('page')?.getVelocity() || 0) / 9 - v) * .1;
    const l = p.offsetWidth; x = (((x - (130 + v) * dt / 1000) % l) - l) % l; for (const q of d.children) q.style.transform = `translateX(${x}px) skewX(${Math.max(-18, Math.min(18, -v / 22))}deg)`;
  });
  ScrollTrigger.create({ id: 'page', start: 0, end: 'max' });
}

/* WMC : les téléphones se déploient */
const tels = $('.tels');
if (tels) {
  const [logo, g, m, d] = tels.children, st = { trigger: tels, start: 'top 95%', end: 'center 58%', scrub: .6 };
  gsap.timeline({ scrollTrigger: st, defaults: { duration: 1, ease: 'power2.out' } })
    .fromTo(g, { xPercent: 105, y: 260, rotation: 40, rotationY: -80, scale: .6 }, { xPercent: 0, y: 16, rotation: -7, rotationY: 0, scale: 1 }, 0)
    .fromTo(d, { xPercent: -105, y: 260, rotation: -40, rotationY: 80, scale: .6 }, { xPercent: 0, y: 16, rotation: 7, rotationY: 0, scale: 1 }, 0)
    .fromTo(m, { y: 340, rotationX: 60, scale: .5 }, { y: 0, rotationX: 0, scale: 1.14 }, 0)
    .fromTo(logo, { scale: .1, rotation: -300 }, { scale: 1.12, rotation: 8 }, .1);
  const f = tels.closest('figure'); tels.style.transformStyle = 'preserve-3d';
  const rx = gsap.quickTo(tels, 'rotationX', { duration: .6 }), ry = gsap.quickTo(tels, 'rotationY', { duration: .6 }); gsap.set(tels, { transformPerspective: 1100 });
  f.addEventListener('pointermove', e => { const b = f.getBoundingClientRect(); ry(((e.clientX - b.left) / b.width - .5) * 26); rx((.5 - (e.clientY - b.top) / b.height) * 18); });
  f.addEventListener('pointerleave', () => { rx(0); ry(0); });
}
/* Agents IA : les messages circulent, la décision revient au centre */
{
  const P = $('.paquets', reseau), ag = [...$$('.agent', reseau), $('.chef', reseau)], centre = i => { const [x, y] = place(i); return `${x} ${y}`; };
  gsap.from(ag, { scale: 0, rotation: () => hasard(-120, 120), svgOrigin: i => centre(i), duration: 1, ease: 'elastic.out(1.1,.5)', stagger: .12, scrollTrigger: { trigger: reseau, start: 'top 82%' } });
  const tours = [[0, 2, 'demande'], [0, 1, 'demande'], [2, 3, 'code'], [1, 0, 'résultat'], [3, 0, 'tests'], [2, 0, 'résultat'], [0, 4, 'à valider'], [4, 0, 'accord'], [0, 3, 'livraison'], [0, 1, 'livraison']];
  const lignes = $$(':scope > path', reseau); gsap.to(lignes, { strokeDashoffset: -44, duration: 1.6, repeat: -1, ease: 'none' });
  const envoie = ([i, j, m]) => {
    let k = paires.findIndex(([a, b]) => a === i && b === j), inv = false; if (k < 0) { k = paires.findIndex(([a, b]) => a === j && b === i); inv = true; }
    const l = k < 0 ? null : lignes[k], lg = l?.getTotalLength(), [a, b] = place(i), [c, d] = place(j), g = document.createElementNS(NS, 'g'), w = m.length * 9.4 + 26, o = { p: 0 };
    g.innerHTML = `<rect x="${-w / 2}" y="-17" width="${w}" height="34" rx="17" fill="#141a5e" stroke="#ffd23f" stroke-width="3"/><text class="sous" y="5" fill="#fff">${m}</text>`; P.append(g);
    const rebond = n => gsap.fromTo(ag[n], { scale: 1.22 }, { scale: 1, svgOrigin: centre(n), duration: .7, ease: 'elastic.out(1.3,.35)', overwrite: 'auto' }); rebond(i);
    gsap.to(o, { p: 1, duration: 1.15, ease: 'power2.inOut', onUpdate: () => { const q = l ? l.getPointAtLength(lg * (inv ? 1 - o.p : o.p)) : { x: a + (c - a) * o.p, y: b + (d - b) * o.p }; g.setAttribute('transform', `translate(${q.x} ${q.y}) scale(${Math.min(1, Math.sin(o.p * Math.PI) * 2.4)})`); }, onComplete: () => { g.remove(); rebond(j); } });
  };
  let n = 0; const boucle = gsap.timeline({ repeat: -1, paused: true }).add(() => envoie(tours[n++ % tours.length]), .62).to({}, { duration: .1 });
  guette(reseau, oui => boucle.paused(!oui));
  gsap.set('.cartes article', { y: 160, rotation: i => [-9, 5, 9][i % 3], opacity: 0 });
  ScrollTrigger.batch('.cartes article', { start: 'top 98%', once: true, onEnter: l => gsap.to(l, { y: 0, rotation: 0, opacity: 1, duration: .95, ease: 'back.out(1.6)', stagger: .11 }) });
}

/* Sites : les fenêtres se redressent, les pages défilent dedans */
for (const f of $$('.fenetre')) {
  const im = $$('.ecran img', f), grande = f.classList.contains('grande'); let i = 0, minuteur;
  gsap.fromTo(f, { rotationX: 58, y: 180, scale: .72, transformOrigin: '50% 100%' }, { rotationX: 0, y: 0, scale: 1, ease: 'power1.out', scrollTrigger: { trigger: f, start: 'top 105%', end: 'top 42%', scrub: .5 } });
  gsap.set(im, { visibility: 'visible', yPercent: j => j ? 100 : 0 });
  const passe = () => { const a = im[i], b = im[i = (i + 1) % im.length]; im.forEach(e => { e.style.zIndex = e === b ? 1 : 0; }); gsap.fromTo(b, { yPercent: 100, scale: 1 }, { yPercent: 0, duration: .9, ease: 'expo.inOut' }); gsap.to(a, { yPercent: -40, duration: .9, ease: 'expo.inOut' }); gsap.fromTo(b, { scale: 1 }, { scale: 1.07, duration: 3, delay: .9, ease: 'none' }); };
  guette(f, oui => { clearInterval(minuteur); if (oui) minuteur = setInterval(passe, grande ? 2600 : 3300); });
}
if (combat) gsap.from(combat, { scale: .3, rotation: -16, opacity: 0, duration: .8, ease: 'back.out(1.8)', scrollTrigger: { trigger: combat, start: 'top 85%' } });

/* Course : feux, départ, vitesse */
const tunnel = $('.tunnel');
if (tunnel) {
  const c = $$('i', tunnel), feux = $$('.feux s'), go = $('.go'), num = $('.compteur em'), traits = $('.traits'), pilote = $('.course > img'), V = { v: 0 };
  let phase = 0, depart, vis = false;
  gsap.ticker.add((t, dt) => {
    if (!vis) return;
    phase += V.v * dt / 1000;
    c.forEach((e, i) => { const p = (phase + i / 3) % 1; e.style.transform = `scale(${1 + p * p * 2.2})`; e.style.opacity = p < .3 ? p / .3 : p > .7 ? (1 - p) / .3 : 1; });
    traits.style.opacity = Math.min(.85, V.v * .42); traits.style.transform = `scale(${1 + (phase * 2 % 1) * .3}) rotate(${phase * 24}deg)`;
    num.textContent = Math.round(Math.max(0, V.v * 38 + (V.v > .1 ? Math.sin(t * 9) * 1.4 : 0)));
    gsap.set(pilote, { rotation: 3 + Math.sin(t * 1.6) * 5 * Math.min(1, V.v), x: Math.sin(t * 1.6) * 22 * Math.min(1, V.v) });
  });
  guette(tunnel, oui => {
    vis = oui; depart?.kill(); if (!oui) return;
    V.v = 0; gsap.set(feux, { background: '#3a2a22' }); gsap.set('.feux', { yPercent: -260 }); gsap.set(go, { opacity: 0 });
    depart = gsap.timeline().to('.feux', { yPercent: 0, duration: .4, ease: 'back.out(2)' });
    feux.forEach(f => depart.to(f, { background: '#ff2d2d', duration: .06 }, '+=.42').fromTo(f, { scale: 1.6 }, { scale: 1, duration: .3 }, '<'));
    depart.to(feux, { background: '#3dff6e', duration: .06 }, '+=.55').fromTo(go, { opacity: 1, scale: .2 }, { opacity: 0, scale: 3.4, duration: .9, ease: 'power2.in', immediateRender: false }, '<')
      .fromTo(tunnel, { x: -12 }, { x: 0, duration: .6, ease: 'elastic.out(2,.14)' }, '<').to(V, { v: 2.1, duration: 2.6, ease: 'power2.out' }, '<').to('.feux', { yPercent: -260, duration: .4 }, '<.6')
      .to(V, { v: 1.35, duration: 1.6, ease: 'sine.inOut', yoyo: true, repeat: -1 });
  });
}

/* Saison : la roue descend la route et allume les étapes */
{
  const ol = $('.saison ol'), li = $$('li', ol);
  ol.insertAdjacentHTML('beforeend', dessinRoue('ride')); const r = $('.ride', ol);
  gsap.fromTo(r, { y: 0 }, { y: () => li.at(-1).offsetTop, ease: 'none', scrollTrigger: { trigger: ol, start: 'top 62%', end: () => `+=${li.at(-1).offsetTop}`, scrub: .3, onUpdate: s => { const y = s.progress * li.at(-1).offsetTop; li.forEach(e => e.classList.toggle('passe', e.offsetTop <= y + 2)); $('.pneu', r).setAttribute('transform', `rotate(${y * 3} 22 28)`); } } });
  for (const e of li) gsap.from(e.querySelectorAll('time,b,span'), { x: 120, opacity: 0, duration: .7, ease: 'back.out(1.6)', stagger: .06, scrollTrigger: { trigger: e, start: 'top 90%' } });
}
gsap.from('.nuage', { scale: .2, rotation: -30, opacity: 0, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '.nuage', start: 'top 88%' } });
gsap.from('#presse', { y: 200, rotation: 18, opacity: 0, duration: 1, ease: 'back.out(1.4)', scrollTrigger: { trigger: '#presse', start: 'top 92%' } });

/* Signature du bas de page */
{
  const s = $('.signe'); s.innerHTML = [...s.textContent].map(c => `<i>${c}</i>`).join('');
  gsap.from(s.children, { yPercent: 110, scaleY: .2, ease: 'back.out(1.4)', stagger: .06, scrollTrigger: { trigger: s, start: 'top 108%', end: 'bottom 100%', scrub: .5 } });
}

/* ---------- Ouverture ---------- */
$('.arches').innerHTML = '<i></i>'.repeat(10);
const couleurs = ['#7df2c9', '#ff7354', '#ffb0c4', '#d3182f', '#ffd23f', '#7a4fe0', '#7df2c9', '#ff7354', '#ffb0c4', '#7df2c9'];
$$('.arches i').forEach((e, i) => { e.style.borderColor = couleurs[i]; });
/* Au défilement, on plonge dans le tunnel jusqu'au titre des applications */
const plongee = gsap.timeline({ scrollTrigger: { trigger: entete, start: 'top top', end: 'bottom bottom', scrub: .5 }, defaults: { ease: 'none' } })
  .to('.heros .dit', { xPercent: -70, scale: .8, autoAlpha: 0, duration: .24, ease: 'power1.in' }, 0).to('.heros nav', { yPercent: -120, autoAlpha: 0, duration: .12 }, 0)
  .to('.tableau', { x: () => petit() ? 0 : -innerWidth * .24, scale: 5.2, transformOrigin: '50% 38%', duration: .56, ease: 'power2.in' }, 0).to('.tableau', { autoAlpha: 0, duration: .16 }, .4);
$$('.arches i').forEach((e, i) => plongee.fromTo(e, { scale: .02, opacity: 0, rotation: i % 2 ? 14 : -14 }, { scale: 5.5, rotation: 0, duration: .44, ease: 'power3.in' }, .14 + i * .045).to(e, { opacity: 1, duration: .1 }, .14 + i * .045));
plongee.fromTo('.intro', { scale: .04, autoAlpha: 0, rotation: -12 }, { scale: 1, autoAlpha: 1, rotation: 0, duration: .24, ease: 'power3.out' }, .6).to({}, { duration: .16 });
for (const a of $$('a[href="#applications"]')) a.addEventListener('click', e => { e.preventDefault(); scrollTo({ top: entete.offsetHeight - innerHeight * 1.14, behavior: 'smooth' }); });

/* Mots qui tournent sous le nom */
const mots = ['Support IT', 'Expertise IA', 'Applications', 'Sites web', 'Image 3D'], tourne = $('.tourne'); let im = 0;
const motSuivant = () => {
  gsap.to($$('i', tourne), { yPercent: -110, rotation: -20, opacity: 0, duration: .3, ease: 'power2.in', stagger: .018, onComplete: () => {
    tourne.innerHTML = [...mots[++im % mots.length]].map(c => `<i>${c}</i>`).join('');
    gsap.from($$('i', tourne), { yPercent: 120, rotation: 25, opacity: 0, duration: .5, ease: 'back.out(2.4)', stagger: .025 }); gsap.delayedCall(1.7, motSuivant);
  } });
};
tourne.innerHTML = [...mots[0]].map(c => `<i>${c}</i>`).join('');

const vivre = () => {
  gsap.set('#trainee', { opacity: 1 }); gsap.fromTo('#trainee', { strokeDashoffset: 0 }, { strokeDashoffset: -.333333, duration: 1.15, repeat: -1, ease: 'none' });
  gsap.to(toileH, { y: -16, rotation: 1.4, duration: 2.4, yoyo: true, repeat: -1, ease: 'sine.inOut' });
  gsap.delayedCall(1, motSuivant);
  const rx = gsap.quickTo(toileH, 'rotationX', { duration: .8 }), ry = gsap.quickTo(toileH, 'rotationY', { duration: .8 }); gsap.set(toileH, { transformPerspective: 1000 });
  plateau.addEventListener('pointermove', e => { ry((e.clientX / innerWidth - .5) * 22); rx((.5 - e.clientY / innerHeight) * 14); });
  /* Le nom s'écarte et s'étire sous le pointeur */
  $('h1').addEventListener('pointermove', e => { for (const l of lettresNom) { const r = l.getBoundingClientRect(), d = Math.hypot(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2), k = Math.exp(-((d / 120) ** 2)); gsap.to(l, { scaleY: 1 + k * .55, y: -k * 16, color: k > .35 ? '#7df2c9' : '#f7e9d2', duration: .3, overwrite: 'auto' }); } });
  $('h1').addEventListener('pointerleave', () => gsap.to(lettresNom, { scaleY: 1, y: 0, color: '#f7e9d2', duration: .8, ease: 'elastic.out(1.2,.4)', stagger: .02, overwrite: 'auto' }));
};
const ouverture = () => {
  if (scrollY > 60) { racine.classList.remove('debut'); vivre(); return; }
  const w = innerWidth, P = plateau.getBoundingClientRect(), t = $('h1').getBoundingClientRect(), R = petit() ? 76 : 120, sol = t.bottom - P.top + 6, D = 1.5;
  plateau.insertAdjacentHTML('beforeend', `<div class="lanceur" style="width:${R}px;height:${R}px">${dessinRoue('')}</div><div class="jet" style="top:${sol}px"></div>`);
  const l = $('.lanceur'), jet = $('.jet'), pneu = $('.pneu', l), quand = x => Math.acos(1 - 2 * Math.max(0, Math.min(1, (x + R) / (w + 2 * R)))) / Math.PI * D;
  gsap.set(l, { y: sol - R * .955, x: -R });
  const tl = gsap.timeline({ onComplete: () => { l.remove(); jet.remove(); } })
    .to(l, { x: w + R, duration: D, ease: 'sine.inOut' }, 0).fromTo(l, { rotation: 0 }, { rotation: 16, duration: D / 2, yoyo: true, repeat: 1, ease: 'sine.inOut' }, 0)
    .to(pneu, { rotation: w / R * 130, svgOrigin: '22 28', duration: D, ease: 'sine.inOut' }, 0)
    .fromTo(jet, { scaleX: 0 }, { scaleX: 1, duration: D, ease: 'sine.inOut' }, 0).to(jet, { scaleY: 0, opacity: 0, duration: .5 }, D);
  for (const e of lettresNom) { const r = e.getBoundingClientRect(), haut = r.top < t.top + t.height * .4; tl.fromTo(e, { y: haut ? t.height * .9 : 90, scaleY: 0, opacity: 0, rotation: hasard(-40, 40), transformOrigin: '50% 100%' }, { y: 0, scaleY: 1, opacity: 1, rotation: 0, duration: haut ? .95 : .8, ease: 'back.out(2.6)' }, quand(r.left + r.width / 2) + (haut ? .05 : 0)); }
  tl.fromTo(toileH, { clipPath: 'circle(0% at 50% 62%)', scale: 1.7, rotation: -24 }, { clipPath: 'circle(80% at 50% 50%)', scale: 1, rotation: 0, duration: 1.5, ease: 'expo.out', clearProps: 'clipPath' }, .85)
    .from('.heros .dit > p', { y: 70, opacity: 0, duration: .7, ease: 'back.out(1.8)', stagger: .1 }, 1.05).from('.heros nav > *', { y: -60, opacity: 0, duration: .5, ease: 'back.out(1.8)', stagger: .04 }, 1.2)
    .add(vivre, 2.3);
  racine.classList.remove('debut');
};
document.fonts.ready.then(() => { mesure(); ScrollTrigger.refresh(); ouverture(); suit(); });
}
}
