// Jarvis : page d'accueil en système solaire. Chaque planète ouvre une de mes applis.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// ---------- Textures (Solar System Scope, CC BY 4.0, copiées dans textures/) ----------
const TEX = Object.fromEntries(['soleil', 'mercure', 'terre', 'nuages', 'lune', 'jupiter', 'uranus']
  .map((n) => [n, `textures/${n}.jpg`]));

// ---------- Les astres et leurs applis ----------
const JARVIS = {
  id: 'jarvis', astre: 'Le soleil', nom: 'Jarvis', soleil: true,
  url: 'https://claude.ai/code/routines/trig_01NPGkYChWpRknLvhVKRuuwB', bouton: 'Ouvrir le point du matin',
  desc: "Le cœur du système. Chaque matin à 5h30 : mails, agenda, courses, rappels et créneaux de don de plasma.",
};
const ASTRES = [
  { id: 'depenses', astre: 'Mercure', nom: 'Dépenses', tex: 'mercure', couleur: 0x8c8178, taille: .55, periode: 40, depart: .4,
    url: 'https://maxmaxconstant-sudo.github.io/Depenses/',
    desc: "Les dépenses Trade Republic et BoursoBank triées chaque jour, avec bilans et graphiques. Mercure, dieu du commerce." },
  { id: 'factures', astre: 'Vénus', nom: 'Factures Sky Max', chantier: true, taille: .85, periode: 58, depart: 2.2,
    desc: "Générer les factures des pliages directement depuis les relevés Sky Max." },
  { id: 'courses', astre: 'La Terre', nom: 'Courses', tex: 'terre', couleur: 0x2f5f99, taille: .9, periode: 78, depart: 4.1, lune: true,
    url: 'https://maxmaxconstant-sudo.github.io/Courses/',
    desc: "Les listes de courses, de bricolage et de matériel para, synchronisées entre le téléphone et le PC." },
  { id: 'chantier', astre: 'Mars', nom: 'Chantier GP', chantier: true, taille: .65, periode: 100, depart: 1.1,
    desc: "Le suivi de la réfection électrique chez mon grand-père : circuits, matériel, photos." },
  { id: 'cap', astre: 'Jupiter', nom: 'CAP Élec', tex: 'jupiter', couleur: 0xb8916b, taille: 1.85, periode: 150, depart: 5.3,
    url: 'https://maxmaxconstant-sudo.github.io/CAP/',
    desc: "Réviser le CAP Électricien : quiz du jour, fiches et progression. Jupiter, le maître de la foudre." },
  { id: 'voiture', astre: 'Saturne', nom: 'Entretien voiture', chantier: true, anneaux: true, taille: 1.5, periode: 190, depart: 3.0,
    desc: "Vidanges, pneus et contrôle technique de la C3 Aircross, avec les rappels au bon moment." },
  { id: 'skymax', astre: 'Uranus', nom: 'Sky Max', tex: 'uranus', couleur: 0x9fd6de, taille: 1.15, periode: 240, depart: .15, inclinaison: 1.7,
    url: 'https://maxmaxconstant-sudo.github.io/SkyMax/',
    desc: "Compter les pliages sur le tapis, fiches des parachutistes, relevés URSSAF. Uranus, le dieu du ciel." },
  { id: 'para', astre: 'Neptune', nom: 'Carnet de sauts', chantier: true, taille: 1.1, periode: 300, depart: 4.7,
    desc: "Mes sauts, le repliage du secours, la licence et le certificat médical." },
];

const reduit = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (id) => document.getElementById(id);

// ---------- Liste simple (accessible, et secours sans 3D) ----------
function remplirListe(ul) {
  ul.innerHTML = [JARVIS, ...ASTRES].map((a) => a.url
    ? `<li><a href="${a.url}" target="_blank" rel="noopener">${a.nom} <small>${a.astre}</small></a></li>`
    : `<li><span>${a.nom} <small>en construction</small></span></li>`).join('');
}
remplirListe($('liste-applis'));
$('btn-liste').addEventListener('click', () => {
  const ouvert = $('liste').hidden;
  $('liste').hidden = !ouvert;
  $('btn-liste').setAttribute('aria-expanded', String(ouvert));
});

// ---------- Horloge ----------
const fmt = new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Paris' });
const tic = () => { $('horloge').textContent = fmt.format(new Date()); };
tic(); setInterval(tic, 20000);

// ---------- Moteur 3D ----------
const canvas = $('scene');
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
} catch {
  $('sans-3d').hidden = false;
  const ul = document.createElement('ul'); ul.className = 'liste'; remplirListe(ul);
  $('sans-3d').append(ul);
  throw new Error('WebGL indisponible');
}
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x02040a);
const camera = new THREE.PerspectiveCamera(42, 1, .1, 3000);
// Sur un écran en hauteur, les orbites deviennent des ellipses allongées vers le haut de l'écran :
// le système reste droit, le soleil au centre, et il remplit l'écran du téléphone.
let controls = null;
function creerControles(haut) {
  if (controls) controls.dispose();
  camera.up.copy(haut);
  controls = new OrbitControls(camera, canvas);
  Object.assign(controls, { enableDamping: true, dampingFactor: .06, enablePan: false, rotateSpeed: .5, zoomSpeed: .7, autoRotateSpeed: .12 });
}
const tourne = () => !reduit && L && !L.vertical;

scene.add(new THREE.AmbientLight(0x8899bb, .3));
const lumiere = new THREE.PointLight(0xfff0dc, 3.2, 0, 0);
scene.add(lumiere);

const chargeur = new THREE.TextureLoader();
function habiller(mat, cle, champ = 'map') {
  chargeur.load(TEX[cle], (t) => {
    if (champ === 'map') { t.colorSpace = THREE.SRGBColorSpace; mat.color.set(0xffffff); }
    t.anisotropy = renderer.capabilities.getMaxAnisotropy();
    mat[champ] = t; mat.needsUpdate = true;
  });
}

function toile(taille, dessin) {
  const cv = document.createElement('canvas'); cv.width = cv.height = taille;
  const g = cv.getContext('2d'); dessin(g, taille);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function degrade(arrets) {
  return toile(256, (g, n) => {
    const r = g.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2);
    arrets.forEach(([o, c]) => r.addColorStop(o, c));
    g.fillStyle = r; g.fillRect(0, 0, n, n);
  });
}
const lueur = (texture, opacite = 1) => new THREE.Sprite(new THREE.SpriteMaterial({
  map: texture, transparent: true, opacity: opacite, depthWrite: false, blending: THREE.AdditiveBlending,
}));

// ---------- Étoiles et voie lactée ----------
(function etoiles() {
  const point = toile(64, (g, n) => {
    const r = g.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2);
    r.addColorStop(0, '#fff'); r.addColorStop(.35, 'rgba(255,255,255,.6)'); r.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = r; g.fillRect(0, 0, n, n);
  });
  const axe = new THREE.Vector3(1, 0, .35).normalize();
  const couche = (n, taille, bande) => {
    const pos = new Float32Array(n * 3), col = new Float32Array(n * 3), c = new THREE.Color(), v = new THREE.Vector3();
    for (let i = 0; i < n; i++) {
      v.randomDirection();
      if (Math.random() < bande) { v.y *= .09 + Math.random() * .06; v.normalize(); v.applyAxisAngle(axe, 1.05); }
      v.multiplyScalar(900 + Math.random() * 300);
      pos.set([v.x, v.y, v.z], i * 3);
      const t = Math.random();
      c.setHSL(t < .12 ? .08 : .6, t < .12 ? .7 : (t < .4 ? .5 : .05), .6 + Math.random() * .35);
      col.set([c.r, c.g, c.b], i * 3);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    scene.add(new THREE.Points(geo, new THREE.PointsMaterial({
      size: taille, sizeAttenuation: false, map: point, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    })));
  };
  couche(6000, 2.2, .55);
  couche(500, 4, .2);
  // Voile laiteux le long de la bande
  for (let i = 0; i < 26; i++) {
    const v = new THREE.Vector3().randomDirection(); v.y *= .05; v.normalize().applyAxisAngle(axe, 1.05).multiplyScalar(1000);
    const s = lueur(degrade([[0, 'rgba(120,150,200,.10)'], [1, 'rgba(120,150,200,0)']]));
    s.position.copy(v); s.scale.setScalar(260 + Math.random() * 260); scene.add(s);
  }
})();

// ---------- Le soleil Jarvis ----------
const soleil = new THREE.Group();
scene.add(soleil);
const matSoleil = new THREE.MeshBasicMaterial({ color: 0xffa040, toneMapped: false });
habiller(matSoleil, 'soleil');
const sphereSoleil = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 48), matSoleil);
soleil.add(sphereSoleil);
const couronne = lueur(degrade([[0, 'rgba(255,230,170,1)'], [.2, 'rgba(255,175,70,.85)'], [.38, 'rgba(255,120,30,.25)'], [1, 'rgba(255,90,0,0)']]));
couronne.scale.setScalar(4.6); soleil.add(couronne);
const voileHolo = lueur(degrade([[0, 'rgba(111,231,255,0)'], [.42, 'rgba(111,231,255,0)'], [.55, 'rgba(111,231,255,.16)'], [.75, 'rgba(111,231,255,.04)'], [1, 'rgba(111,231,255,0)']]), .9);
voileHolo.scale.setScalar(7.5); soleil.add(voileHolo);

await document.fonts.load('600 30px Oxanium').catch(() => {});
const CYAN = (a) => `rgba(111,231,255,${a})`;
function anneau(dessin, vitesse, opacite = .9) {
  const s = lueur(toile(1024, (g) => { g.translate(512, 512); dessin(g); }), opacite);
  s.scale.setScalar(5); s.userData.vitesse = vitesse; soleil.add(s); return s;
}
function arc(g, r, de, a, largeur, alpha) {
  g.beginPath(); g.strokeStyle = CYAN(alpha); g.lineWidth = largeur;
  g.arc(0, 0, r, de * Math.PI / 180, a * Math.PI / 180); g.stroke();
}
function texteCourbe(g, texte, r, centreDeg, alpha, bas = false) {
  g.font = '600 26px Oxanium, sans-serif'; g.fillStyle = CYAN(alpha); g.textAlign = 'center'; g.textBaseline = 'middle';
  const pas = bas ? -4.2 : 4.2, debut = centreDeg - (texte.length - 1) * pas / 2;
  [...texte].forEach((ch, i) => {
    const ang = (debut + i * pas) * Math.PI / 180;
    g.save(); g.rotate(ang); g.translate(0, -r); if (bas) g.rotate(Math.PI); g.fillText(ch, 0, 0); g.restore();
  });
}
const anneaux = [
  anneau((g) => { // graduations
    arc(g, 300, 0, 360, 2, .45);
    for (let d = 0; d < 360; d += 3) {
      const long = d % 30 === 0 ? 26 : 10, a = d * Math.PI / 180;
      g.strokeStyle = CYAN(d % 30 === 0 ? .9 : .45); g.lineWidth = d % 30 === 0 ? 3 : 1.6;
      g.beginPath(); g.moveTo(Math.cos(a) * 300, Math.sin(a) * 300); g.lineTo(Math.cos(a) * (300 + long), Math.sin(a) * (300 + long)); g.stroke();
    }
  }, .05),
  anneau((g) => { // segments épais
    [[0, 70], [95, 150], [172, 250], [268, 332]].forEach(([d, f]) => arc(g, 368, d, f, 14, .5));
    arc(g, 348, 0, 360, 2, .3);
  }, -.11),
  anneau((g) => { // anneau extérieur pointillé avec inscription
    g.setLineDash([4, 12]); arc(g, 446, 0, 360, 3, .4); g.setLineDash([]);
    texteCourbe(g, 'JARVIS', 412, 0, .9);
    texteCourbe(g, 'SYSTÈME PERSONNEL', 412, 180, .55, true);
    arc(g, 482, 200, 340, 1.5, .25);
    [[200, 0], [340, 0], [270, 0]].forEach(([d]) => { const a = d * Math.PI / 180; g.fillStyle = CYAN(.8); g.beginPath(); g.arc(Math.cos(a) * 482, Math.sin(a) * 482, 5, 0, 7); g.fill(); });
  }, .025),
  anneau((g) => { // crochets intérieurs
    [20, 110, 200, 290].forEach((d) => arc(g, 250, d, d + 24, 7, .85));
    for (let d = 0; d < 360; d += 90) {
      const a = (d + 65) * Math.PI / 180;
      g.fillStyle = CYAN(.85); g.save(); g.rotate(a); g.beginPath(); g.moveTo(0, -226); g.lineTo(-8, -212); g.lineTo(8, -212); g.fill(); g.restore();
    }
  }, .24),
];

// ---------- Réticule (survol / sélection) ----------
const reticule = lueur(toile(256, (g) => {
  g.strokeStyle = CYAN(.95); g.lineWidth = 6; const m = 20, l = 50, n = 256;
  [[m, m, 1, 1], [n - m, m, -1, 1], [m, n - m, 1, -1], [n - m, n - m, -1, -1]].forEach(([x, y, sx, sy]) => {
    g.beginPath(); g.moveTo(x, y + sy * l); g.lineTo(x, y); g.lineTo(x + sx * l, y); g.stroke();
  });
}), 0);
scene.add(reticule);

// ---------- Planètes ----------
const UP = new THREE.Vector3(0, 1, 0);
const cercle = (() => {
  const pts = []; for (let i = 0; i <= 256; i++) { const a = i / 256 * Math.PI * 2; pts.push(new THREE.Vector3(Math.cos(a), 0, Math.sin(a))); }
  return new THREE.BufferGeometry().setFromPoints(pts);
})();
const cibles = [];

function hologramme(a) {
  const g = new THREE.Group();
  g.add(new THREE.Mesh(new THREE.SphereGeometry(1, 32, 24), new THREE.MeshBasicMaterial({ color: 0x6fe7ff, transparent: true, opacity: .06, depthWrite: false, blending: THREE.AdditiveBlending })));
  g.add(new THREE.LineSegments(new THREE.WireframeGeometry(new THREE.SphereGeometry(1.002, 18, 12)),
    new THREE.LineBasicMaterial({ color: 0x6fe7ff, transparent: true, opacity: .22, depthWrite: false, blending: THREE.AdditiveBlending })));
  const bord = lueur(degrade([[0, 'rgba(111,231,255,0)'], [.36, 'rgba(111,231,255,0)'], [.45, 'rgba(111,231,255,.35)'], [.52, 'rgba(111,231,255,0)'], [1, 'rgba(0,0,0,0)']]));
  bord.scale.setScalar(4.2); g.add(bord);
  if (a.anneaux) {
    [1.35, 1.55, 1.8, 2.05, 2.2].forEach((r, i) => {
      const l = new THREE.LineLoop(cercle, new THREE.LineBasicMaterial({ color: 0x6fe7ff, transparent: true, opacity: .14 + i * .03, depthWrite: false, blending: THREE.AdditiveBlending }));
      l.scale.setScalar(r); g.add(l);
    });
  }
  return g;
}

ASTRES.forEach((a, i) => {
  a.rang = i; a.angle = a.depart;
  a.pivot = new THREE.Group(); scene.add(a.pivot);
  a.corps = new THREE.Group(); a.corps.rotation.z = a.inclinaison ?? (a.anneaux ? .47 : .3); a.pivot.add(a.corps);
  if (a.chantier) {
    a.tourne = hologramme(a); a.corps.add(a.tourne);
  } else {
    const mat = new THREE.MeshStandardMaterial({ color: a.couleur, roughness: 1, metalness: 0 });
    habiller(mat, a.tex);
    a.tourne = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 48), mat); a.corps.add(a.tourne);
    if (a.id === 'courses') {
      const matNuages = new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: .85, depthWrite: false });
      habiller(matNuages, 'nuages', 'alphaMap');
      a.nuages = new THREE.Mesh(new THREE.SphereGeometry(1.015, 64, 48), matNuages); a.corps.add(a.nuages);
      const atmo = lueur(degrade([[0, 'rgba(90,160,255,0)'], [.4, 'rgba(90,160,255,0)'], [.47, 'rgba(110,180,255,.45)'], [.62, 'rgba(90,160,255,0)']]));
      atmo.scale.setScalar(2.6); a.pivot.add(atmo); a.atmo = atmo;
    }
  }
  if (a.lune) {
    const matLune = new THREE.MeshStandardMaterial({ color: 0x999999, roughness: 1 }); habiller(matLune, 'lune');
    a.lune = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 24), matLune); a.pivot.add(a.lune); a.angleLune = 0;
  }
  const matOrbite = a.chantier
    ? new THREE.LineDashedMaterial({ color: 0xffc86b, transparent: true, opacity: .22, dashSize: .018, gapSize: .03, depthWrite: false })
    : new THREE.LineBasicMaterial({ color: 0x6fe7ff, transparent: true, opacity: .2, depthWrite: false });
  a.orbite = new THREE.LineLoop(cercle, matOrbite); if (a.chantier) a.orbite.computeLineDistances();
  scene.add(a.orbite);
  a.cible = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), new THREE.MeshBasicMaterial({ visible: false }));
  a.cible.userData.astre = a; a.pivot.add(a.cible); cibles.push(a.cible);
});
JARVIS.cible = new THREE.Mesh(new THREE.SphereGeometry(1.4, 12, 8), new THREE.MeshBasicMaterial({ visible: false }));
JARVIS.cible.userData.astre = JARVIS; soleil.add(JARVIS.cible); cibles.push(JARVIS.cible);

// ---------- Fusées ----------
class Fusee {
  constructor() {
    this.g = new THREE.Group();
    const blanc = new THREE.MeshStandardMaterial({ color: 0xe8edf2, roughness: .35, metalness: .55 });
    const rouge = new THREE.MeshStandardMaterial({ color: 0xc93a2b, roughness: .5, metalness: .2 });
    const fut = new THREE.Mesh(new THREE.CylinderGeometry(.07, .08, .38, 20), blanc); fut.rotation.x = Math.PI / 2; this.g.add(fut);
    const nez = new THREE.Mesh(new THREE.ConeGeometry(.07, .2, 20), rouge); nez.rotation.x = Math.PI / 2; nez.position.z = .29; this.g.add(nez);
    for (let k = 0; k < 3; k++) {
      const ang = k * Math.PI * 2 / 3, aile = new THREE.Mesh(new THREE.BoxGeometry(.1, .014, .13), rouge);
      aile.position.set(Math.cos(ang) * .11, Math.sin(ang) * .11, -.13); aile.rotation.z = ang; this.g.add(aile);
    }
    this.flamme = lueur(degrade([[0, 'rgba(255,255,230,1)'], [.25, 'rgba(255,190,90,.9)'], [.6, 'rgba(255,90,30,.25)'], [1, 'rgba(255,60,0,0)']]));
    this.flamme.position.z = -.3; this.g.add(this.flamme);
    scene.add(this.g);
    this.n = 60; this.points = Array.from({ length: this.n }, () => new THREE.Vector3());
    const pos = new Float32Array(this.n * 3), col = new Float32Array(this.n * 3);
    for (let i = 0; i < this.n; i++) { const f = (1 - i / this.n) ** 1.6; col.set([.55 * f, .85 * f, 1 * f], i * 3); }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    this.trainee = new THREE.Line(geo, new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    this.trainee.frustumCulled = false; scene.add(this.trainee);
    this.t = Math.random(); this.vol(true);
  }
  vol(premier) {
    const corps = [JARVIS, ...ASTRES];
    this.a = corps[Math.floor(Math.random() * corps.length)];
    do { this.b = corps[Math.floor(Math.random() * corps.length)]; } while (this.b === this.a);
    if (!premier) this.t = 0;
    this.duree = 8 + Math.random() * 7; this.haut = .15 + Math.random() * .3; this.cote = Math.random() < .5 ? 1 : -1;
    this.vide = true;
  }
  maj(dt) {
    this.t += dt / this.duree;
    if (this.t >= 1) this.vol(false);
    const pa = position(this.a), pb = position(this.b);
    const dir = pb.clone().sub(pa).normalize();
    const p0 = pa.addScaledVector(dir, rayon(this.a) * 1.25), p2 = pb.addScaledVector(dir, -rayon(this.b) * 1.25);
    const d = p0.distanceTo(p2);
    const c = p0.clone().add(p2).multiplyScalar(.5)
      .addScaledVector(dir.clone().cross(UP).normalize(), d * .28 * this.cote).addScaledVector(UP, d * this.haut);
    const e = this.t < .5 ? 2 * this.t * this.t : 1 - (-2 * this.t + 2) ** 2 / 2;
    const bez = (u) => p0.clone().multiplyScalar((1 - u) ** 2).addScaledVector(c, 2 * u * (1 - u)).addScaledVector(p2, u * u);
    const p = bez(e);
    this.g.position.copy(p); this.g.lookAt(bez(Math.min(e + .01, 1)));
    const echelle = L.fusee * Math.min(1, this.t / .06, (1 - this.t) / .06);
    this.g.scale.setScalar(Math.max(echelle, .001));
    this.flamme.scale.setScalar(.32 + Math.random() * .12);
    if (this.vide) { this.points.forEach((q) => q.copy(p)); this.vide = false; }
    this.points.pop(); this.points.unshift(p.clone());
    const attr = this.trainee.geometry.attributes.position;
    this.points.forEach((q, i) => attr.setXYZ(i, q.x, q.y, q.z)); attr.needsUpdate = true;
  }
}

// ---------- Disposition selon l'écran ----------
let L = null, mode = '';
function disposition() {
  const ratio = innerWidth / innerHeight;
  if (ratio < .9) {
    const elev = 62;
    // allongement des orbites : hauteur visible / largeur visible, en gardant de la place pour le haut et le bas
    const allonge = Math.min(2.1, Math.max(1, (.74 / ratio) / Math.sin(elev * Math.PI / 180)));
    return { mode: 'portrait', vertical: true, r0: 6.6, pas: 3.0, taille: 1.75, soleil: 2.6, elev, allonge, fusee: 2, nFusees: 5, recul: 1 };
  }
  return { mode: 'paysage', r0: 6.6, pas: 3.0, taille: 1.25, soleil: 2.4, elev: 56, allonge: 1, fusee: 1.8, nFusees: 7, recul: 1 };
}
const position = (a) => (a.soleil ? new THREE.Vector3() : a.pivot.position.clone());
const rayon = (a) => (a.soleil ? L.soleil : a.taille * L.taille);
const accueil = { cible: new THREE.Vector3(), pos: new THREE.Vector3() };

function appliquer() {
  soleil.scale.setScalar(L.soleil);
  ASTRES.forEach((a) => {
    a.R = L.r0 + a.rang * L.pas;
    a.orbite.scale.set(a.R, 1, a.R * L.allonge);
    const r = a.taille * L.taille;
    a.corps.scale.setScalar(r);
    if (a.atmo) a.atmo.scale.setScalar(r * 2.6);
    if (a.lune) a.lune.scale.setScalar(r * .27);
    a.cible.scale.setScalar(Math.max(r * 1.5, 1.1));
  });
  const R = L.r0 + 7 * L.pas + 1.6;
  const tv = Math.tan(camera.fov * Math.PI / 360), th = tv * camera.aspect;
  const el = L.elev * Math.PI / 180;
  let d;
  if (L.vertical) {
    // largeur = petit axe ; hauteur = grand axe vu en biais (le côté proche paraît plus grand : + Rz·cos)
    const Rz = R * L.allonge;
    d = Math.max((R + 2.2) / th, (Rz * Math.sin(el) + 5) / tv + Rz * Math.cos(el)) * L.recul;
    accueil.pos.set(0, d * Math.sin(el), d * Math.cos(el));
    creerControles(new THREE.Vector3(0, 1, 0));
  } else {
    d = Math.max(R / th + 2, (R * Math.sin(el) + 2) / tv + R * Math.cos(el) * .9) * L.recul;
    accueil.pos.setFromSphericalCoords(d, Math.PI / 2 - el, .5);
    creerControles(new THREE.Vector3(0, 1, 0));
  }
  camera.position.copy(accueil.pos); controls.target.set(0, 0, 0); controls.update();
  controls.minDistance = 3; controls.maxDistance = d * 1.8;
  if (L.vertical) {
    const az = controls.getAzimuthalAngle(), po = controls.getPolarAngle();
    Object.assign(controls, { minAzimuthAngle: az - .6, maxAzimuthAngle: az + .6, minPolarAngle: Math.max(.05, po - .4), maxPolarAngle: po + .4 });
  } else Object.assign(controls, { minPolarAngle: .12, maxPolarAngle: 1.42 });
  controls.autoRotate = tourne();
  while (fusees.length < L.nFusees) fusees.push(new Fusee());
  fusees.forEach((f, i) => { f.g.visible = f.trainee.visible = i < L.nFusees && !reduit; });
}
const fusees = [];

function redimensionner() {
  renderer.setSize(innerWidth, innerHeight, false);
  camera.aspect = innerWidth / innerHeight;
  const nouveau = disposition();
  const change = nouveau.mode !== mode || (!selection && Math.abs(nouveau.allonge - L.allonge) > .08);
  if (change) { L = nouveau; mode = nouveau.mode; camera.updateProjectionMatrix(); appliquer(); }
  decalerVue();
  camera.updateProjectionMatrix();
}

// Décale l'image pour que l'astre choisi ne soit pas caché par la fiche.
function decalerVue() {
  if (selection) {
    if (L.mode === 'portrait') camera.setViewOffset(innerWidth, innerHeight, 0, innerHeight * .2, innerWidth, innerHeight);
    else camera.setViewOffset(innerWidth, innerHeight, innerWidth * .16, 0, innerWidth, innerHeight);
  } else camera.clearViewOffset();
}

// ---------- Étiquettes ----------
const etiquettes = new Map();
[JARVIS, ...ASTRES].forEach((a) => {
  const b = document.createElement('button');
  b.className = 'etiquette' + (a.chantier ? ' chantier' : '') + (a.soleil ? ' soleil' : '');
  b.innerHTML = a.soleil ? `<b>JARVIS</b><small>point du matin</small>`
    : `<b>${a.nom}</b><small>${a.chantier ? 'en construction' : a.astre}</small>`;
  b.addEventListener('click', () => choisir(a));
  $('etiquettes').append(b); etiquettes.set(a, b);
});
const v = new THREE.Vector3();
function placerEtiquettes() {
  const h = innerHeight, w = innerWidth;
  const fovTan = Math.tan(camera.fov * Math.PI / 360);
  etiquettes.forEach((el, a) => {
    const p = position(a); v.copy(p).project(camera);
    const dist = camera.position.distanceTo(p);
    const pxR = rayon(a) / (dist * fovTan) * (h / 2) * (a.soleil ? 1.25 : (a.anneaux ? 1.4 : 1));
    const x = (v.x + 1) / 2 * w, y = (-v.y + 1) / 2 * h;
    const cache = v.z > 1 || (selection && selection !== a);
    el.classList.toggle('cachee', cache);
    el.style.transform = `translate(${x}px, ${y + pxR + 4}px) translate(-50%, 0)`;
  });
}

// ---------- Choix d'une planète ----------
let selection = null, transition = 0, retour = 0;
function choisir(a) {
  selection = a; transition = 4; retour = 0;
  controls.autoRotate = false;
  $('fiche-astre').textContent = a.astre;
  $('fiche-nom').textContent = a.nom;
  $('fiche-etat').textContent = a.chantier ? 'En construction' : 'En ligne';
  $('fiche-etat').classList.toggle('chantier', !!a.chantier);
  $('fiche-desc').textContent = a.desc;
  const lien = $('fiche-ouvrir');
  if (a.url) { lien.href = a.url; lien.textContent = a.bouton || `Ouvrir ${a.nom}`; lien.classList.remove('inactif'); lien.removeAttribute('aria-disabled'); }
  else { lien.removeAttribute('href'); lien.textContent = 'Demande à Jarvis de la construire'; lien.classList.add('inactif'); lien.setAttribute('aria-disabled', 'true'); }
  $('fiche').hidden = false; $('liste').hidden = true; $('btn-liste').setAttribute('aria-expanded', 'false');
  $('aide').classList.add('partie');
  decalerVue(); camera.updateProjectionMatrix();
}
function fermer() {
  if (!selection) return;
  selection = null; retour = 4; transition = 0;
  $('fiche').hidden = true;
  controls.autoRotate = tourne();
  decalerVue(); camera.updateProjectionMatrix();
}
$('fiche-fermer').addEventListener('click', fermer);
addEventListener('keydown', (e) => { if (e.key === 'Escape') { fermer(); $('liste').hidden = true; } });

// Clic / toucher sur la scène
const rayonneur = new THREE.Raycaster(), souris = new THREE.Vector2();
let depart = null, survol = null;
function viser(e) {
  const r = canvas.getBoundingClientRect();
  souris.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1);
  rayonneur.setFromCamera(souris, camera);
  const t = rayonneur.intersectObjects(cibles, false)[0];
  return t ? t.object.userData.astre : null;
}
canvas.addEventListener('pointerdown', (e) => { depart = { x: e.clientX, y: e.clientY }; $('aide').classList.add('partie'); });
canvas.addEventListener('pointerup', (e) => {
  if (!depart || Math.hypot(e.clientX - depart.x, e.clientY - depart.y) > 8) return;
  const a = viser(e);
  if (a) choisir(a); else fermer();
});
canvas.addEventListener('pointermove', (e) => {
  if (e.pointerType !== 'mouse') return;
  survol = viser(e); canvas.style.cursor = survol ? 'pointer' : '';
});
setTimeout(() => $('aide').classList.add('partie'), 9000);

// ---------- Animation ----------
const horloge = new THREE.Clock();
const vitesse = reduit ? .15 : 1;
function image() {
  const dt = Math.min(horloge.getDelta(), .1), t = horloge.elapsedTime;
  sphereSoleil.rotation.y += dt * .03;
  anneaux.forEach((s) => { s.material.rotation += dt * s.userData.vitesse * vitesse; });
  voileHolo.material.opacity = .75 + Math.sin(t * 1.3) * .2;

  ASTRES.forEach((a) => {
    if (selection !== a) a.angle += dt * Math.PI * 2 / a.periode * vitesse;
    a.pivot.position.set(Math.cos(a.angle) * a.R, 0, -Math.sin(a.angle) * a.R * L.allonge);
    a.tourne.rotation.y += dt * (a.chantier ? .15 : .22) * vitesse;
    if (a.nuages) a.nuages.rotation.y += dt * .27 * vitesse;
    if (a.lune) {
      a.angleLune += dt * .5 * vitesse; const r = a.taille * L.taille * 2.1;
      a.lune.position.set(Math.cos(a.angleLune) * r, Math.sin(a.angleLune) * r * .15, -Math.sin(a.angleLune) * r);
    }
  });
  if (!reduit) fusees.slice(0, L.nFusees).forEach((f) => f.maj(dt));

  // Caméra : vers l'astre choisi, ou retour à la vue d'ensemble
  // (amorti indépendant du nombre d'images par seconde)
  const k = 1 - Math.exp(-dt * 4);
  if (selection) {
    const p = position(selection);
    controls.target.lerp(p, Math.min(1, k * 1.5));
    if (transition > 0) {
      transition -= dt;
      // On se place du côté éclairé de la planète, un peu au-dessus et de biais.
      let dir;
      if (selection.soleil) dir = camera.position.clone().sub(controls.target).normalize();
      else {
        const vers = p.clone().normalize();
        dir = vers.clone().multiplyScalar(-.7).addScaledVector(UP, .55).addScaledVector(UP.clone().cross(vers), .45).normalize();
      }
      const dist = rayon(selection) * (selection.soleil ? 6 : (L.vertical ? 13 : 7.5)) + (L.vertical ? 6 : 3);
      const but = p.clone().addScaledVector(dir, dist);
      camera.position.lerp(but, k);
      if (camera.position.distanceTo(but) < dist * .01) transition = 0;
    }
  } else if (retour > 0) {
    retour -= dt;
    controls.target.lerp(accueil.cible, k);
    camera.position.lerp(accueil.pos, k);
    if (camera.position.distanceTo(accueil.pos) < .05) retour = 0;
  }

  // Réticule sur l'astre survolé ou choisi
  const vise = selection || survol;
  if (vise) {
    reticule.position.copy(position(vise));
    reticule.scale.setScalar(rayon(vise) * (vise.soleil ? 3.2 : (vise.anneaux ? 5.2 : 3.2)) * (selection ? .8 : 1));
    reticule.material.rotation = Math.sin(t * .8) * .15;
    reticule.material.opacity += (1 - reticule.material.opacity) * .15;
  } else reticule.material.opacity *= .85;

  controls.update();
  renderer.render(scene, camera);
  placerEtiquettes();
}

addEventListener('resize', redimensionner);
redimensionner();
renderer.setAnimationLoop(image);
document.addEventListener('visibilitychange', () => renderer.setAnimationLoop(document.hidden ? null : image));

// Appli installable et utilisable sans réseau
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
