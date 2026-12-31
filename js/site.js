/* Page d'accueil : les applications. L'animation 3D est dans js/trois.js. */
const $ = (s, d = document) => d.querySelector(s), $$ = (s, d = document) => [...d.querySelectorAll(s)];
const racine = document.documentElement, anime = racine.classList.contains('anime'), q = new URLSearchParams(location.search);
gsap.registerPlugin(ScrollTrigger); ScrollTrigger.config({ ignoreMobileResize: true });

/* ---------- Marche et arrêt ---------- */
const mvt = $('#mouvement'); mvt.textContent = anime ? 'Couper les animations' : 'Lancer les animations';
mvt.addEventListener('click', () => { try { localStorage.setItem('animations', anime ? 'non' : 'oui'); } catch {} scrollTo({ top: 0, behavior: 'instant' }); location.reload(); });
const descend = () => document.body.classList.toggle('descendu', scrollY > innerHeight * .6); addEventListener('scroll', descend, { passive: true }); descend();

/* ---------- Appareils en 3D ---------- */
const applis = $$('.appli').map((el, i) => ({ el, gauche: i % 2 === 1, ...JSON.parse(el.dataset.appli) }));
let trois = null;
for (const [n, a] of applis.entries()) {
  const l = $$('.fonctions li', a.el); if (!l.length) continue;
  let k = 0;
  const montre = j => { if (j === k) return; k = j; l.forEach((x, i) => x.classList.toggle('ici', i === j)); const [f, e] = a.tons[j]; a.el.style.setProperty('--fond', f); a.el.style.setProperty('--encre', e); trois?.montre(n, j, f); };
  a.pas = p => montre(Math.min(l.length - 1, p * l.length | 0));
  l.forEach((x, j) => $('button', x).addEventListener('click', () => {
    if (!trois) return montre(j);
    const r = a.el.getBoundingClientRect(); scrollTo({ top: scrollY + r.top + (r.height - innerHeight) * (j + .5) / l.length, behavior: 'smooth' });
  }));
}
if (racine.classList.contains('trois')) {
  const go = () => {
    trois = window.lanceTrois?.($('#trois'), applis, { force: q.has('3d') });
    if (!trois) { racine.classList.remove('trois'); ScrollTrigger.refresh(); return; }
    applis.forEach((a, i) => new IntersectionObserver((x, o) => { if (x[0].isIntersecting) { trois.prepare(i); o.disconnect(); } }, { rootMargin: '100% 0px' }).observe(a.el));
    $$('.liste li').forEach((x, i) => { for (const [e, v] of [['pointerenter', true], ['pointerleave', false], ['focusin', true], ['focusout', false]]) x.addEventListener(e, () => trois.avance(i, v)); });
  };
  Promise.race([document.fonts.load('900 80px Archivo'), new Promise(r => setTimeout(r, 1500))]).then(go, go);
}

/* ---------- Agents IA : le schéma ---------- */
const NS = 'http://www.w3.org/2000/svg', reseau = $('.reseau svg'), noeuds = [['Claude', 'Mac, coordination', 110, 84], ['Codex', 'Mac, compilation iOS', 530, 84], ['Claude', 'PC, code Android', 110, 366], ['Codex', 'PC, compilation Android', 530, 366]];
const paires = [[0, 1], [0, 2], [2, 3], [1, 3], [0, 4], [1, 4], [2, 4], [3, 4]], place = i => i === 4 ? [320, 225] : noeuds[i].slice(2, 4);
reseau.innerHTML = paires.map(([i, j]) => { const [a, b] = place(i), [c, d] = place(j); return `<path d="M${a} ${b}L${c} ${d}" stroke="#5b6675" stroke-width="2"/>`; }).join('') + '<g class="paquets"></g>'
  + noeuds.map(([n, r, x, y]) => `<g class="agent"><rect x="${x - 66}" y="${y - 32}" width="132" height="64" rx="12" fill="${n === 'Claude' ? '#ff8468' : '#eef2f6'}"/><text x="${x}" y="${y + 8}" fill="#11151c">${n}</text><text class="sous" x="${x}" y="${y + (y < 200 ? -46 : 58)}" fill="#c3cbd6">${r}</text></g>`).join('')
  + '<g class="chef"><circle cx="320" cy="225" r="62" fill="#11151c" stroke="#fff" stroke-width="2.500"/><text x="320" y="223" fill="#fff">Younès</text><text class="sous" x="320" y="245" fill="#c3cbd6">décide</text></g>';

/* ---------- Mouvements ---------- */
if (anime) {
  if (racine.classList.contains('trois')) gsap.from('.heros h1 span', { yPercent: 60, opacity: 0, duration: 1.1, ease: 'power4.out', stagger: .1 });
  gsap.from('.heros .role,.liste li', { y: 26, opacity: 0, duration: .8, ease: 'power3.out', stagger: .07, delay: .45, clearProps: 'all' });
  gsap.to('.heros h1', { yPercent: -34, ease: 'none', scrollTrigger: { trigger: '.heros', start: 'top top', end: 'bottom top', scrub: true } });
  for (const p of $$('.projet')) {
    const c = $$('.crans i', p), v = c.map(x => x.classList.contains('fait') ? 1 : x.classList.contains('ici') ? .5 : 0);
    gsap.fromTo(c, { '--p': 0 }, { '--p': i => v[i], duration: .5, ease: 'power2.inOut', stagger: .1, scrollTrigger: { trigger: p, start: 'top 88%' } });
  }
  for (const g of $$('.geant')) gsap.from(g, { xPercent: g.closest('.pair') ? 30 : -30, ease: 'none', scrollTrigger: { trigger: g.parentNode, start: 'top bottom', end: 'top top', scrub: true } });
  /* Les messages circulent entre les agents, la décision revient au centre */
  const P = $('.paquets', reseau), ag = [...$$('.agent', reseau), $('.chef', reseau)];
  const tours = [[0, 2, 'demande'], [0, 1, 'demande'], [2, 3, 'code'], [1, 0, 'résultat'], [3, 1, 'tests'], [2, 0, 'résultat'], [0, 4, 'à valider'], [4, 0, 'accord'], [4, 3, 'accord'], [0, 1, 'livraison']];
  const envoie = ([i, j, m]) => {
    const [a, b] = place(i), [c, d] = place(j), g = document.createElementNS(NS, 'g'), w = m.length * 9 + 26, o = { p: 0 };
    g.innerHTML = `<rect x="${-w / 2}" y="-16" width="${w}" height="32" rx="8" fill="#fff"/><text class="sous" y="6" fill="#11151c">${m}</text>`; P.append(g);
    gsap.to(o, { p: 1, duration: 1.3, ease: 'power2.inOut', onUpdate: () => g.setAttribute('transform', `translate(${a + (c - a) * o.p} ${b + (d - b) * o.p}) scale(${Math.min(1, Math.sin(o.p * Math.PI) * 3)})`), onComplete: () => { g.remove(); gsap.fromTo(ag[j], { scale: 1.08 }, { scale: 1, svgOrigin: place(j).join(' '), duration: .5, ease: 'power2.out', overwrite: 'auto' }); } });
  };
  let n = 0; const boucle = gsap.timeline({ repeat: -1, paused: true }).add(() => envoie(tours[n++ % tours.length]), .7).to({}, { duration: .15 });
  new IntersectionObserver(x => boucle.paused(!x[0].isIntersecting), { threshold: .3 }).observe(reseau);
  /* Sites : les pages se succèdent */
  $$('.fenetre').forEach((f, k) => {
    const im = $$('.ecran img', f); let i = 0, m;
    gsap.from($('.ecran', f), { clipPath: 'inset(16% 12% 16% 12% round 14px)', ease: 'none', scrollTrigger: { trigger: f, start: 'top bottom', end: 'top 35%', scrub: .6 } });
    new IntersectionObserver(x => { clearInterval(m); if (x[0].isIntersecting) m = setInterval(() => { const a = im[i], b = im[i = (i + 1) % im.length]; gsap.set(a, { zIndex: 1 }); gsap.fromTo(b, { opacity: 1, zIndex: 2, clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0% 0 0 0)', duration: 1.1, ease: 'power3.inOut', onComplete: () => { gsap.set(a, { opacity: 0, zIndex: 0 }); } }); }, 3400 + k * 500); }, { threshold: .4 }).observe(f);
  });
  gsap.from('.passage strong', { xPercent: -24, ease: 'none', scrollTrigger: { trigger: '.passage', start: 'top bottom', end: 'bottom bottom', scrub: true } });
}
