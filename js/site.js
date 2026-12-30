{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const NS = 'http://www.w3.org/2000/svg';
const racine = document.documentElement;
const calme = matchMedia('(prefers-reduced-motion: reduce)');
let anime = !calme.matches;
try { if (localStorage.getItem('animations') === 'non') anime = false; } catch {}

/* Contenus fabriqués une fois */
const etapes = [
  ['2023', 'Giphar', 'technicien en indépendant, poste actuel', 42],
  ['2019', 'Linklaters', 'coordinateur, jusqu’en janvier 2023', 46],
  ['2018', 'BNP Paribas, Valentino, DLA Piper', 'coordination, puis support VIP', 6],
  ['2017', 'Hermès', 'coordinateur, par Econocom', 11],
  ['2015', 'Ministères, BNP Paribas, SNCF', 'support de proximité et VIP', 20],
  ['2012', 'Louis Vuitton', 'support de proximité, par Neurones-IT', 25],
  ['2009', 'Canal+, Natixis, Bolloré, Carrefour…', 'missions en intérim', 40],
  ['2007', 'Devoteam', 'technicien sur site, BNP Paribas et LCL', 17],
];
$('.frise').innerHTML = etapes.map(([an, n, d, m]) => `<li${an === '2023' ? ' class="ici"' : ''}><time>${an}</time><span><b>${n}</b><small>${d}</small></span><i style="width:${m / 46 * 100}%"></i></li>`).join('');
for (const p of $$('.hommes')) {
  const g = document.createElement('span'); g.className = 'gens'; g.ariaHidden = 'true';
  g.innerHTML = Array.from({ length: +p.dataset.n }, (_, i) => `<svg viewBox="0 0 22 30" style="--i:${i}"><circle cx="11" cy="7" r="6" fill="#271a2c"/><path d="M1 30V24Q1 15 11 15T21 24V30Z" fill="#271a2c"/></svg>`).join('');
  p.prepend(g);
}
$('.petales').innerHTML = Array.from({ length: 16 }, (_, i) => {
  const h = n => ((Math.sin(i * 12.9 + n * 78.2) * 43758.5) % 1 + 1) % 1;
  return `<i style="left:${52 + h(1) * 42}%;--d:${6 + h(2) * 6}s;--r:${-h(3) * 12}s;--x:${-120 - h(4) * 420}px;--y:${360 + h(5) * 280}px;--a:${400 + h(6) * 700}deg;scale:${.6 + h(7) * .8}"></i>`;
}).join('');
$('#trainee').setAttribute('pathLength', 1);

/* Le nom : chaque lettre s'élargit au passage du pointeur */
const titre = $('h1'), lettres = [];
titre.setAttribute('aria-label', titre.textContent.trim());
for (const mot of $$('span', titre)) {
  mot.ariaHidden = 'true';
  const t = mot.textContent; mot.textContent = '';
  for (const c of t) { const i = document.createElement('i'); i.textContent = c; mot.append(i); lettres.push({ e: i, v: 100, c: 100 }); }
}
let nomActif = false, vague = -1;
const nomPas = t => {
  let bouge = false;
  if (vague >= 0) {
    const p = (t - vague) / 1500;
    lettres.forEach((l, i) => { const d = p * 1.7 - i * .05; l.c = 100 + (d > 0 && d < 1 ? Math.sin(d * Math.PI) * 46 * (i % 2 ? -1 : 1) : 0); });
    if (p > 1.2) { vague = -1; for (const l of lettres) l.c = 100; }
    bouge = true;
  }
  for (const l of lettres) {
    l.v += (l.c - l.v) * .16;
    if (Math.abs(l.c - l.v) > .4) bouge = true; else l.v = l.c;
    l.e.style.fontStretch = l.v.toFixed(1) + '%';
  }
  nomActif = bouge && anime;
  if (nomActif) requestAnimationFrame(nomPas); else for (const l of lettres) { l.v = l.c = 100; l.e.style.fontStretch = ''; }
};
const lanceNom = () => { if (!nomActif && anime) { nomActif = true; requestAnimationFrame(nomPas); } };
titre.addEventListener('pointermove', ev => {
  if (!anime || vague >= 0) return;
  const b = lettres.map(l => { const r = l.e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
  lettres.forEach((l, i) => { const d = Math.hypot(ev.clientX - b[i][0], (ev.clientY - b[i][1]) * 1.2); l.c = 82 + 62 * Math.exp(-((d / 110) ** 2)); });
  lanceNom();
});
titre.addEventListener('pointerleave', () => { for (const l of lettres) l.c = 100; lanceNom(); });

/* Le fil de lumière : une descente continue d'une bande à l'autre, suivie par la gyroroue */
const ROUE = `<svg class="roue" viewBox="0 0 44 44" aria-hidden="true"><path d="M8 34V16Q8 4 22 4T36 16V34Z" fill="#fff6e6"/><path d="M8 34V16Q8 4 22 4V34Z" fill="#fff"/><rect x="15" y="8" width="14" height="4" rx="2" fill="#ff5c86"/><g class="pneu"><circle cx="22" cy="28" r="14" fill="#17101a"/><circle cx="22" cy="28" r="6.5" fill="#7df2c9"/><path d="M22 15V20M22 36V41M9 28H14M30 28H35" stroke="#6b5f70" stroke-width="3"/></g></svg>`;
const bandes = $$('.bande').map(el => {
  const s = document.createElementNS(NS, 'svg'); s.setAttribute('class', 'fil'); s.ariaHidden = 'true';
  s.innerHTML = '<path class="lueur"/><path/>' + (el.id === 'relief' ? '<path class="double"/>' : '');
  el.prepend(s); s.insertAdjacentHTML('afterend', ROUE);
  return { el, s, p: $$('path', s), r: $('.roue', el), pneu: $('.pneu', el), h: 0, lg: 0, fait: -1 };
});
const mesure = () => {
  const petit = innerWidth <= 860, bord = petit ? 13 : Math.max(24, Math.min(innerWidth * .028, 54));
  let gauche = true;
  bandes.forEach((b, i) => {
    const l = b.el.clientWidth, h = b.el.clientHeight, g = bord, d = petit ? l - 9 : l - bord;
    const A = gauche ? g : d, B = gauche ? d : g;
    const bas = parseFloat(getComputedStyle(b.el).paddingBottom), n = Math.min(bas || 60, 120), y = h - n;
    let c;
    if (i === 0) {
      const t = $('.tableau').getBoundingClientRect(), z = b.el.getBoundingClientRect();
      const x = t.left - z.left + t.width * .47, y0 = t.top - z.top + t.width * .97;
      c = `M${x} ${y0}C${x} ${h - 4} ${g} ${y0} ${g} ${h}`; gauche = true;
    } else if (i === bandes.length - 1) c = `M${A} 0V${h - 150}C${A} ${h - 40} ${A} ${h - 44} ${l * .5} ${h - 40}`;
    else if (petit || i === 1) c = `M${A} 0V${h}`;
    else { c = `M${A} 0V${y - 20}C${A} ${h - 6} ${B} ${y + 6} ${B} ${h}`; gauche = !gauche; }
    b.s.setAttribute('viewBox', `0 0 ${l} ${h}`);
    for (const p of b.p) p.setAttribute('d', c);
    b.lg = b.p[1].getTotalLength(); b.h = h; b.haut = b.el.offsetTop; b.fait = -1;
    b.t = Array.from({ length: 41 }, (_, k) => b.p[1].getPointAtLength(b.lg * k / 40).y);
    for (const p of b.p) p.style.strokeDasharray = anime ? b.lg : 'none';
  });
};
let prevu = false;
const suit = () => {
  prevu = false;
  if (!anime) return;
  const fin = racine.scrollHeight - innerHeight, av = fin > 0 ? scrollY / fin : 0;
  const vise = scrollY + innerHeight * (.62 + .36 * Math.max(0, av * 8 - 7));
  for (const b of bandes) {
    if (b.haut > scrollY + innerHeight * 1.2 || b.haut + b.h < scrollY - innerHeight * .2) { if (b.fait >= 0) b.r.style.visibility = 'hidden'; continue; }
    const y = vise - b.haut; let k = 0;
    while (k < 40 && b.t[k + 1] < y) k++;
    const s = b.t[k + 1] - b.t[k];
    const q = y <= b.t[0] ? 0 : k >= 40 ? 1 : (k + Math.min(1, Math.max(0, s > 0 ? (y - b.t[k]) / s : 1))) / 40;
    if (q === b.fait) continue; b.fait = q;
    for (const p of b.p) p.style.strokeDashoffset = b.lg * (1 - q);
    const la = q > 0 && (q < 1 || b === bandes.at(-1));
    b.r.style.visibility = la ? 'visible' : 'hidden';
    if (la) {
      const P = b.p[1].getPointAtLength(b.lg * q), Q = b.p[1].getPointAtLength(Math.max(0, b.lg * q - 14));
      b.r.style.transform = `translate(${P.x}px,${P.y}px) rotate(${Math.max(-24, Math.min(24, (P.x - Q.x) * 2.2))}deg)`;
      b.pneu.setAttribute('transform', `rotate(${b.lg * q * 1.6} 22 28)`);
    }
  }
};
const demande = () => { if (!prevu) { prevu = true; requestAnimationFrame(suit); } };
addEventListener('scroll', demande, { passive: true });
const taille = new ResizeObserver(() => { mesure(); demande(); });
taille.observe(document.body);

/* Ce qui est à l'écran seulement */
const visibles = new Set();
const regard = new IntersectionObserver(l => { for (const x of l) { x.isIntersecting ? visibles.add(x.target) : visibles.delete(x.target); x.target.classList.toggle('vu', x.isIntersecting); if (x.isIntersecting) x.target.dispatchEvent(new Event('vu')); } }, { threshold: .35 });
const surveille = el => el && regard.observe(el);
$$('.equipes article').forEach(surveille);

/* Vivavoix : les mots arrivent pendant que l'onde bouge */
const vv = $('#vv');
if (vv) {
  const phrases = [$('.vv-t', vv).textContent, 'La réunion de demain est déplacée à quinze heures. Je préviens l’équipe.', 'Bien reçu, je passe te voir en fin de journée. Bon courage !'];
  const onde = $('svg', vv), texte = $('.vv-t', vv);
  onde.innerHTML = Array.from({ length: 13 }, (_, i) => `<rect x="${i * 17 + 3}" y="0" width="9" height="90" rx="4.5"/>`).join('');
  const barres = $$('rect', onde); let voix = 0, n = 0, tours = 0, minuteur;
  const trace = t => {
    barres.forEach((b, i) => { const v = .18 + voix * .8 * Math.abs(Math.sin(t / 130 + i * 1.7) * Math.cos(t / 310 + i * .8)) * (1 - Math.abs(i - 6) / 9), h = Math.max(9, v * 88); b.setAttribute('height', h); b.setAttribute('y', 45 - h / 2); });
    if (voix > 0) requestAnimationFrame(trace);
  };
  const dicte = () => {
    clearTimeout(minuteur);
    const mots = phrases[n++ % phrases.length].split(' ');
    texte.replaceChildren(...mots.map(m => { const s = document.createElement('span'); s.className = 'tu'; s.textContent = m + ' '; return s; }));
    voix = 1; requestAnimationFrame(trace); let i = 0;
    const mot = () => {
      if (!anime) { for (const s of texte.children) s.className = ''; voix = 0; return; }
      if (i < mots.length) { texte.children[i++].className = ''; minuteur = setTimeout(mot, 190 + Math.random() * 130); }
      else { voix = 0; requestAnimationFrame(trace); if (++tours < 6 && visibles.has(vv)) minuteur = setTimeout(dicte, 3200); }
    };
    minuteur = setTimeout(mot, 350);
  };
  trace(0);
  vv.addEventListener('vu', () => { if (anime && !voix) dicte(); });
  $('#vv-b').addEventListener('click', () => { tours = 0; if (anime) dicte(); else texte.textContent = phrases[++n % phrases.length]; });
  surveille(vv);
}

/* Combat */
const combat = $('#combat');
if (combat) {
  let vie = 100, fini = false;
  const barre = $('#vie');
  const frappe = d => {
    if (fini) return;
    vie = Math.max(0, vie - d); barre.style.transform = `scaleX(${vie / 100})`;
    if (anime) { combat.classList.remove('frappe'); void combat.offsetWidth; combat.classList.add('frappe'); }
    if (!vie) { fini = true; combat.classList.add('fini'); setTimeout(() => { fini = false; vie = 100; barre.style.transform = ''; combat.classList.remove('fini'); }, 1900); }
  };
  for (const [i, d] of [['poing', 9], ['pied', 14], ['furie', 38]]) $('#' + i).addEventListener('click', () => frappe(d));
  let demo = 0;
  combat.addEventListener('vu', () => { if (anime && !demo) { demo = 1; [500, 850, 1300].forEach((t, i) => setTimeout(() => anime && frappe([9, 9, 14][i]), t)); } });
  surveille(combat);
}

/* Relief rouge et cyan : chaque plan est dessiné deux fois, décalé selon sa profondeur */
const ana = $('#ana');
const plans = (a, b, c) => [
  [-1, `<rect x="-60" width="760" height="520" fill="#fff"/><circle cx="470" cy="150" r="92" fill="${a}"/><path d="M40 118H190M80 140H240M400 250H610" stroke="${b}" stroke-width="7" stroke-linecap="round"/>`],
  [-.55, `<path d="M296 392C322 300 334 190 338 60H346C350 190 362 300 388 392H362C356 350 328 350 322 392Z" fill="${b}"/><path d="M322 290H362M331 190H353" stroke="#fff" stroke-width="7"/>`],
  [-.2, `<path d="M-60 520V318H20V288H96V330H150V270H232V340H290V376H420V322H500V282H580V312H700V520Z" fill="#fff" stroke="${b}" stroke-width="5"/><path d="M36 312V332M64 312V332M168 294V314M196 294V314M516 306V326M548 306V326M440 346V364M470 346V364" stroke="${b}" stroke-width="11"/>`],
  [.35, `<path d="M-60 520V436Q300 400 700 436V520Z" fill="${a}"/><path d="M560 470V196M560 196H532L540 158H580L588 196Z" stroke="${c}" stroke-width="10" fill="#fff" stroke-linejoin="round"/>`],
  [1, `<path d="M118 470V330Q118 232 204 232T290 330V470Z" fill="#fff" stroke="${c}" stroke-width="9"/><rect x="166" y="262" width="76" height="22" rx="11" fill="${b}"/><circle cx="204" cy="412" r="92" fill="${c}"/><circle cx="204" cy="412" r="44" fill="#fff"/><circle cx="204" cy="412" r="16" fill="${c}"/><path d="M66 424H112M296 424H342" stroke="${c}" stroke-width="20" stroke-linecap="round"/>`],
];
const oeil = (s, cs) => { const g = document.createElementNS(NS, 'g'); g.innerHTML = plans(...cs).map(([, d]) => `<g>${d}</g>`).join(''); g.style.isolation = 'isolate'; ana.append(g); return { s, g: [...g.children] }; };
const yeux = [oeil(1, ['#c4f1f6', '#5bcfdf', '#00a3bd']), oeil(-1, ['#ffd0d0', '#ff8a92', '#f0243c'])], fonds = plans('', '', '').map(p => p[0]);
const curseur = $('#profondeur');
const relief = x => { const k = x * .2; for (const o of yeux) o.g.forEach((g, i) => g.setAttribute('transform', `translate(${(o.s * fonds[i] * k).toFixed(2)} 0)`)); };
relief(+curseur.value);
curseur.addEventListener('input', () => { touche = true; relief(+curseur.value); });
let touche = false, balance = false;
ana.addEventListener('vu', () => {
  if (!anime || touche || balance) return; balance = true; const t0 = performance.now();
  const pas = t => { const p = (t - t0) / 3200; if (p >= 1 || touche || !anime) { balance = false; relief(+curseur.value); return; } relief(+curseur.value * (1 + Math.sin(p * Math.PI * 2) * .9)); requestAnimationFrame(pas); };
  requestAnimationFrame(pas);
});
surveille(ana);

/* Atelier : le film se pose, chauffe, puis se décolle */
const presse = $('#presse'), motif = $('.motif', presse), film = $('.film img', presse), choix = $$('.motifs button');
const imprime = nom => {
  motif.src = film.src = `img/${nom}.webp`;
  for (const b of choix) b.setAttribute('aria-pressed', b.dataset.m === nom);
  presse.classList.remove('pose'); if (anime) { void presse.offsetWidth; presse.classList.add('pose'); }
};
for (const b of choix) b.addEventListener('click', () => imprime(b.dataset.m));
let presente = false;
presse.addEventListener('vu', () => { if (!presente && anime) { presente = true; presse.classList.add('pose'); } });
surveille(presse);

/* Marche et arrêt des animations */
const bouton = $('#mouvement');
const applique = () => {
  racine.classList.toggle('anime', anime);
  bouton.textContent = anime ? 'Couper les animations' : 'Lancer les animations';
  bouton.removeAttribute('aria-pressed');
  mesure();
  if (anime) demande(); else for (const b of bandes) { b.r.style.visibility = 'hidden'; for (const p of b.p) p.style.strokeDashoffset = 0; }
};
bouton.addEventListener('click', () => { anime = !anime; try { localStorage.setItem('animations', anime ? 'oui' : 'non'); } catch {} applique(); });
calme.addEventListener('change', () => { anime = !calme.matches; applique(); });
applique();
document.fonts.ready.then(() => { mesure(); demande(); if (anime) { vague = performance.now(); lanceNom(); } });
}
