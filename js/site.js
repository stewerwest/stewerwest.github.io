/* Page d'accueil. Tout l'affichage tient sans WebGL : transformations, opacité et canvas 2D, lus par tous les navigateurs.
   Trois réglages : anime (complet), anime + doux (fondus seuls, quand l'appareil demande moins de mouvement), rien. */
const $ = (s, d = document) => d.querySelector(s), $$ = (s, d = document) => [...d.querySelectorAll(s)];
const racine = document.documentElement, anime = racine.classList.contains('anime'), doux = racine.classList.contains('doux'), plein = anime && !doux;
gsap.registerPlugin(ScrollTrigger); ScrollTrigger.config({ ignoreMobileResize: true });
const vu = (el, f, o) => new IntersectionObserver(x => f(x[x.length - 1].isIntersecting), o).observe(el);

/* ---------- Réglage des animations ---------- */
const choisir = v => { try { localStorage.setItem('animations', v); } catch (e) {} scrollTo(0, 0); location.reload(); };
const mvt = $('#mouvement'); mvt.textContent = anime ? 'Couper les animations' : 'Lancer les animations';
mvt.addEventListener('click', () => choisir(anime ? 'non' : 'oui'));
if (doux) {
  const b = document.createElement('button'); b.type = 'button'; b.className = 'activer'; b.textContent = 'Activer toutes les animations';
  b.addEventListener('click', () => choisir('oui')); $('.scene').append(b);
}

/* ---------- Barre du haut ---------- */
const barre = $('.barre'), laScene = $('.scene');
const posee = () => barre.classList.toggle('pose', scrollY > laScene.offsetHeight - 80);
addEventListener('scroll', posee, { passive: true }); addEventListener('resize', posee); posee();

/* ---------- Scène ---------- */
const vues = $$('.vue'), onglets = $$('.rail li button'), jauges = $$('.jauge i'), pause = $('.pause');
const DUREE = 7.5; let ici = 0, arret = !anime, visible = true, passe = null, marche = null, idle = null;
const reprendre = () => { const ok = !arret && visible; if (marche) marche.paused(!ok); if (idle) idle.paused(!visible); };
const compter = () => {
  if (marche) marche.kill();
  jauges.forEach((j, k) => { j.style.transform = k === ici && arret ? 'scaleX(1)' : 'scaleX(0)'; });
  if (arret) { marche = null; return; }
  marche = gsap.fromTo(jauges[ici], { scaleX: 0 }, { scaleX: 1, duration: DUREE, ease: 'none', onComplete: () => aller((ici + 1) % vues.length, 1) });
  reprendre();
};
const respirer = v => {
  if (idle) idle.kill();
  if (plein) idle = gsap.fromTo($('.image picture', v), { scale: 1, xPercent: 0 }, { scale: 1.07, xPercent: -1.2, duration: DUREE + 3, ease: 'sine.inOut', yoyo: true, repeat: -1 });
};
const barres = v => {
  const c = $$('.crans i', v);
  gsap.fromTo(c, { '--p': 0 }, { '--p': i => c[i].classList.contains('fait') ? 1 : c[i].classList.contains('ici') ? .5 : 0, duration: .45, ease: 'power2.out', stagger: .07, delay: doux ? .2 : .55 });
};
function aller(n, sens) {
  if (n === ici) return;
  if (passe) passe.progress(1);
  const de = vues[ici], a = vues[n]; ici = n;
  onglets.forEach((o, k) => k === n ? o.setAttribute('aria-current', 'true') : o.removeAttribute('aria-current'));
  const finir = () => { de.classList.remove('ici'); a.classList.add('ici'); a.classList.remove('entre'); gsap.set([a, de, $('.image', de), $('.mot', de)], { clearProps: 'all' }); de.style.setProperty('--fond', de.dataset.fond); a.style.setProperty('--fond', a.dataset.fond); passe = null; };
  a.classList.add('entre');
  const im = $('img', a); im.loading = 'eager';
  if (!anime) { finir(); compter(); return; }
  if (doux) passe = gsap.timeline({ onComplete: finir }).fromTo(a, { opacity: 0 }, { opacity: 1, duration: .7, ease: 'power1.inOut' });
  else {
    const d = sens > 0;
    passe = gsap.timeline({ onComplete: finir })
      .fromTo(a, { clipPath: d ? 'inset(0% 0% 0% 100%)' : 'inset(0% 100% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.15, ease: 'expo.inOut' }, 0)
      .fromTo($('.image', a), { xPercent: d ? 22 : -22, scale: 1.14 }, { xPercent: 0, scale: 1, duration: 1.5, ease: 'expo.out' }, .18)
      .to($('.image', de), { xPercent: d ? -16 : 16, duration: 1.15, ease: 'expo.inOut' }, 0)
      .to($('.mot', de), { x: d ? -90 : 90, opacity: 0, duration: .5, ease: 'power2.in' }, 0)
      .fromTo($$('.mot > *', a), { y: 46, opacity: 0 }, { y: 0, opacity: 1, duration: .85, ease: 'power4.out', stagger: .065 }, .52);
  }
  respirer(a); barres(a); compter();
}
vues.forEach(v => { v.dataset.fond = v.style.getPropertyValue('--fond'); });
const ordre = n => (n - ici + vues.length) % vues.length <= vues.length / 2 ? 1 : -1;
onglets.forEach((o, n) => o.addEventListener('click', () => aller(n, ordre(n))));
pause.addEventListener('click', () => { arret = !arret; pause.classList.toggle('arret', arret); pause.setAttribute('aria-label', arret ? 'Reprendre le défilement' : 'Arrêter le défilement'); compter(); });
laScene.addEventListener('keydown', e => { const s = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (s) { aller((ici + s + vues.length) % vues.length, s); if (e.target.closest('.rail li')) onglets[ici].focus(); } });
let doigt = null;
laScene.addEventListener('touchstart', e => { doigt = [e.touches[0].clientX, e.touches[0].clientY]; }, { passive: true });
laScene.addEventListener('touchend', e => { if (!doigt) return; const x = e.changedTouches[0].clientX - doigt[0], y = e.changedTouches[0].clientY - doigt[1]; doigt = null; if (Math.abs(x) > 50 && Math.abs(x) > Math.abs(y) * 1.5) { const s = x < 0 ? 1 : -1; aller((ici + s + vues.length) % vues.length, s); } }, { passive: true });
vu(laScene, o => { visible = o; reprendre(); }, { threshold: .25 });
addEventListener('load', () => $$('.vue img').forEach(i => { i.loading = 'eager'; }));
if (anime) { barres(vues[0]); respirer(vues[0]); }
compter();

/* ---------- Une suite d'images qui se remplacent ---------- */
const volets = (boite, images, { attente = 3.6, auto = true, quand } = {}) => {
  let k = 0, t = null, actif = false, tl = null;
  const montre = j => {
    if (j === k) return; if (tl) tl.progress(1);
    const a = images[k], b = images[j], d = j > k || (j === 0 && k === images.length - 1); k = j; if (quand) quand(j);
    b.loading = 'eager';
    const fin = () => { gsap.set([a, b], { clearProps: 'all' }); images.forEach(i => { i.style.visibility = i === b ? 'visible' : 'hidden'; }); tl = null; };
    gsap.set(images, { zIndex: 0 }); gsap.set(a, { zIndex: 1, visibility: 'visible' }); gsap.set(b, { zIndex: 2, visibility: 'visible' });
    if (!anime) fin();
    else if (doux) tl = gsap.timeline({ onComplete: fin }).fromTo(b, { opacity: 0 }, { opacity: 1, duration: .6 });
    else tl = gsap.timeline({ onComplete: fin }).fromTo(b, { clipPath: d ? 'inset(0% 0% 0% 100%)' : 'inset(0% 100% 0% 0%)', scale: 1.08 }, { clipPath: 'inset(0% 0% 0% 0%)', scale: 1, duration: 1.05, ease: 'expo.inOut' }, 0).to(a, { xPercent: d ? -9 : 9, duration: 1.05, ease: 'expo.inOut' }, 0);
  };
  const relance = () => { clearInterval(t); if (actif && auto && anime) t = setInterval(() => montre((k + 1) % images.length), attente * 1000); };
  vu(boite, o => { actif = o; relance(); }, { threshold: .35 });
  return { montre: j => { montre(j); auto = false; relance(); } };
};

/* Vivavoix : les fonctions pilotent l'écran */
for (const p of $$('.panneau.ecrans')) {
  const f = p.closest('figure'), b = $$('.fonctions button', f), l = $$('.dire li', p.closest('.appli')), rangee = $('.fonctions', f);
  const v = volets(p, $$('img', p), { attente: 4.2, quand: j => {
    b.forEach((x, i) => x.setAttribute('aria-pressed', i === j)); l.forEach((x, i) => x.classList.toggle('ici', i === j));
    if (rangee.scrollWidth > rangee.clientWidth) rangee.scrollTo({ left: b[j].offsetLeft - 40, behavior: doux ? 'auto' : 'smooth' });
  } });
  b.forEach((x, i) => x.addEventListener('click', () => v.montre(i)));
}
for (const p of $$('.panneau.images')) volets(p, $$('img', p), { attente: 4 });
$$('.fenetre').forEach((f, k) => volets($('.ecran', f), $$('.ecran img', f), { attente: 3.4 + k * .5 }));

/* ---------- Maubo : la photo d'un côté, le relief de l'autre ---------- */
for (const c of $$('.relief canvas')) {
  const x = c.getContext('2d'), L = c.width, H = c.height, p = c.parentNode, trait = $('.coupe', p), curseur = $('#coupe'), sources = JSON.parse(c.dataset.vues);
  let im = null, pret = 0, coupe = .5, but = .5, main = false, actif = false, avant = '';
  const couches = [];
  /* Rouge de la vue de gauche, vert et bleu de la vue de droite */
  const relief = v => {
    if (couches[v]) return couches[v];
    const teinte = (i, t) => { const d = document.createElement('canvas'); d.width = L; d.height = H; const y = d.getContext('2d'); y.drawImage(im[i], 0, 0, L, H); y.globalCompositeOperation = 'multiply'; y.fillStyle = t; y.fillRect(0, 0, L, H); return d; };
    const g = teinte(v - 1, '#f00'), y = g.getContext('2d'); y.globalCompositeOperation = 'lighter'; y.drawImage(teinte(v + 1, '#0ff'), 0, 0);
    return couches[v] = g;
  };
  /* Position du trait dans la boîte, puis dans l'image recadrée */
  const dessine = v => {
    const b = p.getBoundingClientRect(), e = Math.max(b.width / L, b.height / H), px = innerWidth < 760 ? .68 : .6;
    const X = Math.max(0, Math.min(L, (coupe * b.width + (L * e - b.width) * px) / e)), cle = v + '|' + Math.round(X);
    trait.style.left = coupe * 100 + '%'; if (cle === avant) return; avant = cle;
    x.clearRect(0, 0, L, H); if (X < L) x.drawImage(relief(v), X, 0, L - X, H, X, 0, L - X, H); if (X > 0) x.drawImage(im[v], 0, 0, X, H, 0, 0, X, H);
  };
  const tic = t => {
    if (!actif || pret < sources.length) return;
    const s = plein ? Math.sin(t * 1.3) : 0;
    if (plein && !main) but = .5 + .3 * Math.sin(t * .55);
    coupe += (but - coupe) * (plein ? .12 : 1); if (!main && curseur) curseur.value = coupe * 100;
    dessine(Math.round(3 + s * 2));
  };
  vu(p, o => { if (o && !im) im = sources.map(u => { const i = new Image(); i.onload = () => { pret++; }; i.src = u; return i; }); actif = o; }, { rootMargin: '30% 0px' });
  gsap.ticker.add(tic);
  const suit = e => { const b = p.getBoundingClientRect(); main = true; but = Math.max(.02, Math.min(.98, (e.clientX - b.left) / b.width)); if (curseur) curseur.value = but * 100; };
  c.addEventListener('pointermove', suit); c.addEventListener('pointerdown', suit); c.addEventListener('pointerleave', () => { main = false; });
  if (curseur) curseur.addEventListener('input', () => { main = true; but = curseur.value / 100; });
}

/* ---------- Agents IA : le schéma ---------- */
const NS = 'http://www.w3.org/2000/svg', reseau = $('.reseau svg'), noeuds = [['Claude', 'Mac, coordination', 120, 84], ['Codex', 'Mac, version iPhone', 520, 84], ['Claude', 'PC, code Android', 120, 366], ['Codex', 'PC, version Android', 520, 366]];
const paires = [[0, 1], [0, 2], [2, 3], [1, 3], [0, 4], [1, 4], [2, 4], [3, 4]], place = i => i === 4 ? [320, 225] : noeuds[i].slice(2, 4);
reseau.innerHTML = paires.map(([i, j]) => { const [a, b] = place(i), [c, d] = place(j); return `<path d="M${a} ${b}L${c} ${d}" stroke="#4a5361" stroke-width="2"/>`; }).join('') + '<g class="paquets"></g>'
  + noeuds.map(([n, r, x, y]) => `<g class="agent"><rect x="${x - 66}" y="${y - 32}" width="132" height="64" rx="14" fill="${n === 'Claude' ? '#ff8468' : '#eef2f6'}"/><text x="${x}" y="${y + 7}" fill="#13161b">${n}</text><text class="sous" x="${x}" y="${y + (y < 200 ? -46 : 58)}" fill="#b9c0cb">${r}</text></g>`).join('')
  + '<g class="chef"><circle cx="320" cy="225" r="62" fill="#0f1217" stroke="#fff" stroke-width="2.500"/><text x="320" y="223" fill="#fff">Younès</text><text class="sous" x="320" y="246" fill="#b9c0cb">décide</text></g>';

/* ---------- Mouvements au défilement ---------- */
if (anime) {
  for (const p of $$('.projet')) {
    const c = $$('.crans i', p), v = c.map(x => x.classList.contains('fait') ? 1 : x.classList.contains('ici') ? .5 : 0);
    const t = gsap.timeline({ scrollTrigger: { trigger: p, start: 'top 90%' } });
    if (plein) t.from(p, { y: 40, opacity: 0, duration: .7, ease: 'power3.out', clearProps: 'transform,opacity' }, 0);
    t.fromTo(c, { '--p': 0 }, { '--p': i => v[i], duration: .5, ease: 'power2.inOut', stagger: .09 }, .15);
  }
  const P = $('.paquets', reseau), ag = [...$$('.agent', reseau), $('.chef', reseau)];
  const tours = [[0, 2, 'demande'], [0, 1, 'demande'], [2, 3, 'code'], [1, 0, 'résultat'], [3, 1, 'tests'], [2, 0, 'résultat'], [0, 4, 'à valider'], [4, 0, 'accord'], [4, 3, 'accord'], [0, 1, 'livraison']];
  const envoie = ([i, j, m]) => {
    const [a, b] = place(i), [c, d] = place(j), g = document.createElementNS(NS, 'g'), w = m.length * 9 + 28, o = { p: 0 };
    g.innerHTML = `<rect x="${-w / 2}" y="-17" width="${w}" height="34" rx="9" fill="#fff"/><text class="sous" y="6" fill="#13161b">${m}</text>`; P.append(g);
    gsap.to(o, { p: 1, duration: 1.3, ease: 'power2.inOut', onUpdate: () => g.setAttribute('transform', `translate(${a + (c - a) * o.p} ${b + (d - b) * o.p}) scale(${Math.min(1, Math.sin(o.p * Math.PI) * 3)})`), onComplete: () => { g.remove(); gsap.fromTo(ag[j], { scale: 1.08 }, { scale: 1, svgOrigin: place(j).join(' '), duration: .5, ease: 'power2.out', overwrite: 'auto' }); } });
  };
  let n = 0; const boucle = gsap.timeline({ repeat: -1, paused: true }).add(() => envoie(tours[n++ % tours.length]), .7).to({}, { duration: .15 });
  vu(reseau, o => boucle.paused(!o), { threshold: .3 });
}
if (plein) {
  gsap.timeline({ delay: .1 }).from('.vue.ici .image', { scale: 1.16, duration: 1.8, ease: 'expo.out' }, 0).from('.vue.ici .mot > *', { y: 50, opacity: 0, duration: .9, ease: 'power4.out', stagger: .07, clearProps: 'all' }, .15).from('.barre > *,.scene h1', { opacity: 0, duration: .8, clearProps: 'opacity' }, .3).from('.rail li,.pause', { y: 30, opacity: 0, duration: .7, ease: 'power3.out', stagger: .06, clearProps: 'all' }, .5);
  gsap.to('.vues', { yPercent: 18, ease: 'none', scrollTrigger: { trigger: '.scene', start: 'top top', end: 'bottom top', scrub: true } });
  for (const p of $$('.panneau')) {
    gsap.fromTo(p, { clipPath: 'inset(9% 7% 9% 7% round 16px)' }, { clipPath: 'inset(0% 0% 0% 0% round 16px)', ease: 'none', scrollTrigger: { trigger: p, start: 'top 96%', end: 'top 32%', scrub: .5 } });
    const a = p.closest('.appli');
    gsap.from($$('.fiche > *', a), { y: 44, opacity: 0, duration: .85, ease: 'power3.out', stagger: .1, clearProps: 'all', scrollTrigger: { trigger: $('.fiche', a), start: 'top 90%' } });
  }
  $$('.tel').forEach((t, i) => gsap.fromTo(t, { y: () => innerHeight * [.34, .2, .46][i] }, { y: 0, ease: 'power1.out', scrollTrigger: { trigger: t.parentNode, start: 'top 95%', end: 'top 12%', scrub: .6, invalidateOnRefresh: true } }));
  for (const d of $$('.duel')) {
    const [a, b] = $$('div', d);
    gsap.timeline({ scrollTrigger: { trigger: d, start: 'top 90%', end: 'top 22%', scrub: .5 } }).from(a, { xPercent: -46, ease: 'power2.out' }, 0).from(b, { xPercent: 46, ease: 'power2.out' }, 0);
    if (matchMedia('(hover:hover)').matches) d.addEventListener('pointermove', e => { const r = d.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5; gsap.to($('img', a), { x: x * -34, scale: 1.07, duration: .8, ease: 'power2.out', overwrite: 'auto' }); gsap.to($('img', b), { x: x * 34, scale: 1.07, duration: .8, ease: 'power2.out', overwrite: 'auto' }); });
    else gsap.fromTo($$('img', d), { scale: 1.1 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: d, start: 'top bottom', end: 'bottom top', scrub: true } });
  }
  for (const t of $$('.tete > *,.logiciel figure,.trio article,.fenetre,.ia-principal')) gsap.from(t, { y: 44, opacity: 0, duration: .85, ease: 'power3.out', clearProps: 'all', scrollTrigger: { trigger: t, start: 'top 92%' } });
  if (matchMedia('(hover:hover)').matches) laScene.addEventListener('pointermove', e => { const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5; gsap.to('.vues', { x: x * -18, rotationY: 0, duration: 1.2, ease: 'power2.out', overwrite: false }); gsap.to('.vue.ici .mot', { x: x * 12, y: y * 8, duration: 1.2, ease: 'power2.out', overwrite: 'auto' }); });
}
addEventListener('load', () => ScrollTrigger.refresh());
