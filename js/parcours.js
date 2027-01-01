/* Page Parcours */
const $ = (s, d = document) => d.querySelector(s), $$ = (s, d = document) => [...d.querySelectorAll(s)];
const racine = document.documentElement, anime = racine.classList.contains('anime'), doux = racine.classList.contains('doux'), plein = anime && !doux;
gsap.registerPlugin(ScrollTrigger); ScrollTrigger.config({ ignoreMobileResize: true });
const vu = (el, f, o) => new IntersectionObserver(x => f(x[x.length - 1].isIntersecting), o).observe(el);

const mvt = $('#mouvement'); mvt.textContent = anime ? 'Couper les animations' : 'Lancer les animations';
mvt.addEventListener('click', () => { try { localStorage.setItem('animations', anime ? 'non' : 'oui'); } catch (e) {} scrollTo(0, 0); location.reload(); });

/* Compteur des années */
const compteur = $('.compteur'), etapes = $$('.etapes > li');
compteur.innerHTML = [...'2004'].map(c => `<span><i style="--v:${c}">${Array.from({ length: 10 }, (_, n) => `<b>${n}</b>`).join('')}</i></span>`).join('');
const chiffres = $$('i', compteur); let courant = null;
const annee = () => {
  const y = innerHeight * (innerWidth < 760 ? .42 : .5); let e = etapes[0]; for (const x of etapes) if (x.getBoundingClientRect().top <= y) e = x;
  if (e === courant) return; courant = e; etapes.forEach(x => x.classList.toggle('ici', x === e)); [...e.dataset.an].forEach((c, i) => chiffres[i].style.setProperty('--v', c));
};
addEventListener('scroll', annee, { passive: true }); addEventListener('resize', annee); annee();

/* Textile */
const motif = $('.motif'), choix = $$('.motifs button');
const imprime = nom => {
  const src = `img/${nom}.webp`; for (const b of choix) b.setAttribute('aria-pressed', b.dataset.m === nom);
  if (!plein) { motif.src = src; return; }
  gsap.timeline().to(motif, { clipPath: 'inset(0 0 100% 0)', duration: .35, ease: 'power2.in' }).add(() => { motif.src = src; }).fromTo(motif, { clipPath: 'inset(100% 0 0% 0)' }, { clipPath: 'inset(0% 0 0% 0)', duration: .8, ease: 'power3.out' }, '+=.05');
};
for (const b of choix) b.addEventListener('click', () => imprime(b.dataset.m));

/* Nuage de points en relief */
const toile = $('#nuage'), curseur = $('#profondeur');
const lance = () => { const n = window.creeNuage(toile, plein); if (!n) { toile.closest('.nuage').innerHTML = '<img src="img/kinect-relief.webp" alt="Un joueur vu par un Kinect, en relief rouge et cyan">'; curseur.closest('label').remove(); return; } curseur.addEventListener('input', () => n.relief(curseur.value / 100)); n.relief(curseur.value / 100); vu(toile, oui => n.marche(oui), { threshold: .1 }); };
document.fonts.load('900 118px Schibsted').then(lance, lance);

if (plein) {
  gsap.from('.entete h1', { yPercent: 50, opacity: 0, duration: 1, ease: 'power4.out' });
  gsap.from('.entete .role,.entete .liens', { y: 26, opacity: 0, duration: .8, ease: 'power3.out', stagger: .08, delay: .2 });
  for (const d of $$('.chiffres dd')) {
    const t = d.textContent, n = +t.replace(/\D/g, ''), fin = t.endsWith('+') ? '+' : '', o = { v: +d.dataset.de || 0 };
    gsap.to(o, { v: n, duration: 1.5, ease: 'power3.out', scrollTrigger: { trigger: d, start: 'top 96%' }, onUpdate: () => { const v = Math.round(o.v); d.textContent = (v > 2999 ? v.toLocaleString('fr-FR') : v) + fin; }, onComplete: () => { d.textContent = t; } });
  }
  for (const p of $$('.outil')) gsap.timeline({ scrollTrigger: { trigger: p, start: 'top 82%' } }).from(p, { y: 60, opacity: 0, duration: .8, ease: 'power3.out' }).fromTo($$('.points li', p), { '--coche': 0 }, { '--coche': 1, duration: .4, ease: 'back.out(2)', stagger: .2 }, .5);
  /* GiphaSave : la sauvegarde laisse la place à la restauration */
  const pile = $$('.pile img')[1]; let tour = null, k = 0; gsap.set(pile, { visibility: 'visible', clipPath: 'inset(0% 0% 0% 100%)' });
  vu($('.pile'), oui => { clearInterval(tour); if (oui) tour = setInterval(() => gsap.to(pile, { clipPath: ++k % 2 ? 'inset(0% 0% 0% 0%)' : 'inset(0% 0% 0% 100%)', duration: 1.1, ease: 'expo.inOut' }), 3600); }, { threshold: .4 });
  for (const i of $$('.photos img')) { gsap.fromTo(i, { scale: 1.16 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: i.parentNode, start: 'top bottom', end: 'bottom 40%', scrub: true } }); gsap.from(i.parentNode, { clipPath: 'inset(14% 10% 14% 10%)', duration: 1.1, ease: 'power3.inOut', scrollTrigger: { trigger: i.parentNode, start: 'top 88%' } }); }
  for (const h of $$('.saison h3')) gsap.from(h.parentNode, { y: 36, opacity: 0, duration: .8, ease: 'power3.out', scrollTrigger: { trigger: h, start: 'top 94%' } });
}
