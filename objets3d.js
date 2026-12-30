/* Petits objets du catalogue à faire en impression 3D (9.54, demande de JJ après l'écrase-canettes).
   Chaque pièce de l'objet (un pavé de la fiche) est imprimée à plat, aux cotes réglées. Une pièce plus longue que le
   plateau est coupée en morceaux qui se recouvrent à mi-épaisseur (collés et vissés). Les pièces sont rangées sur des
   plateaux : un fichier 3MF ou STL par plateau, tout hors ligne. Plateau de JJ : 256 × 256 mm (réglable). */
(function (G) {
  "use strict";
  const MARGE = 5, ECART = 6, MORCEAUX_MAX = 4, TAILLE_MAX = 650, PLATEAUX_MAX = 12, GRAMMES_MAX = 3000;
  // jamais proposé en plastique, avec la raison affichée nulle part mais gardée pour les tests
  const EXCLUS = [
    [/tabouret|\bbanc\b|marchepied|tour d.observation|learning|planche d.?[ée]quilibre|[ée]chelle de biblioth|hamac|tablette de fen[eê]tre/i, "on s'assoit, on monte ou un animal saute dessus : en bois"],
    [/fonderie|cuiseur|\bfour\b|barbecue|fumoir|dessous de plat/i, "chaleur : le plastique ramollit vers 60 à 80 °C"],
    [/f[uû]t \(tonneau\)|pneus|kayak|paddle|moxon/i, "forte charge : en bois"],
    [/nichoir|chauve-souris/i, "abri d'animaux : le bois isole et respire, le plastique chauffe au soleil et garde l'humidité"],
    [/planche à découper/i, "les coups de couteau creusent le plastique et y gardent les bactéries"],
    [/xylophone/i, "lames accordées pour le bois : en plastique, les notes seraient fausses"],
    [/niche de douche|caisses de vin|corde enroul/i, "encastré, bois de récupération ou corde : pas de sens en plastique"]
  ];
  const CUISINE = /[ée]pice|\bth[ée]\b|\bpain\b|couverts|[ée]gouttoir|tasses|mugs|plateau de service|couteaux|verres/i;
  const LUMIERE = /lampe|applique|abat-jour|suspension|veilleuse|luminaire|miroir r[ée]tro/i;
  const MAT = { PETG: { d: 1.27, prix: 22, buse: "230 à 245 °C", plateau: "70 à 85 °C" }, PLA: { d: 1.24, prix: 20, buse: "200 à 215 °C", plateau: "55 à 60 °C" }, ASA: { d: 1.07, prix: 28, buse: "240 à 260 °C", plateau: "90 à 110 °C" } };
  const DEF = { bx: 256, by: 256, bz: 256, mat: "PETG", inf: 20 };
  const R1 = (v) => Math.round(v), fr = (v, d) => Number(v).toLocaleString("fr-FR", { maximumFractionDigits: d || 0 });
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  function reglages(o) {
    const r = Object.assign({}, DEF, o || {});
    ["bx", "by", "bz"].forEach((k) => { r[k] = Math.min(600, Math.max(100, Math.round(Number(r[k]) || DEF[k]))); });
    r.inf = Math.min(100, Math.max(5, Math.round(Number(r.inf) || DEF.inf))); if (!MAT[r.mat]) r.mat = DEF.mat;
    return r;
  }
  // ---------- tenir sur le plateau : à plat (L × W au sol, épaisseur T en hauteur), droit ou en biais ----------
  function placement(L, W, Rg) {
    const X = Rg.bx - 2 * MARGE, Y = Rg.by - 2 * MARGE;
    if (L <= X && W <= Y) return { angle: 0 };
    if (L <= Y && W <= X) return { angle: 90 };
    for (let a = 1; a < 90; a++) { const t = a * Math.PI / 180, c = Math.cos(t), s = Math.sin(t); if (L * c + W * s <= X && L * s + W * c <= Y) return { angle: a }; }
    return null;
  }
  // pièce trop longue : n morceaux, recouvrement « lap » à mi-épaisseur ; null si trop large, trop fine ou plus de 4 morceaux
  function decoupe(L, W, T, Rg) {
    if (T > Rg.bz) return null;
    const p = placement(L, W, Rg); if (p) return { n: 1, lap: 0, angle: p.angle };
    if (T < 8 || !placement(60, W, Rg)) return null;
    const lap = R1(Math.min(60, Math.max(30, 2 * T)));
    for (let n = 2; n <= MORCEAUX_MAX; n++) {
      const s = L / n; if (s - (n > 2 ? lap : lap / 2) < 10) break;   // il faut une partie pleine entre deux recouvrements
      const q = placement(n > 2 ? s + lap : s + lap / 2, W, Rg); if (q) return { n, lap, angle: q.angle };
    }
    return null;
  }
  // ---------- pièces de même nom collées côte à côte (lames, épaisseurs contrecollées) : une seule pièce si elle tient ----------
  function fusionne(L, Rg) {
    const B = L.map((b) => ({ nom: b.nom, x: b.x, y: b.y, z: b.z, dx: b.dx, dy: b.dy, dz: b.dz, mat: b.mat, n: 1 })), eq = (a, b) => Math.abs(a - b) <= 0.6;
    const tient = (b) => { const d = [b.dx, b.dy, b.dz].sort((u, v) => v - u); return d[2] <= Rg.bz && !!placement(d[0], d[1], Rg); };
    let change = true;
    while (change) {
      change = false;
      for (let i = 0; i < B.length && !change; i++) for (let j = i + 1; j < B.length && !change; j++) {
        const a = B[i], b = B[j]; if (a.nom !== b.nom || a.mat !== b.mat) continue;
        for (const [k, o1, o2] of [["x", "y", "z"], ["y", "x", "z"], ["z", "x", "y"]]) {
          if (!eq(a[o1], b[o1]) || !eq(a["d" + o1], b["d" + o1]) || !eq(a[o2], b[o2]) || !eq(a["d" + o2], b["d" + o2])) continue;
          const lo = Math.min(a[k], b[k]), hi = Math.max(a[k] + a["d" + k], b[k] + b["d" + k]);
          if (hi - lo > a["d" + k] + b["d" + k] + 0.6) continue;   // pas collées
          const m = Object.assign({}, a, { [k]: lo, ["d" + k]: hi - lo, n: a.n + b.n });
          if (!tient(m)) continue;
          B[i] = m; B.splice(j, 1); change = true; break;
        }
      }
    }
    return B;
  }
  // ---------- maillages : pavé, ou morceau à languettes (profil en « ⊥ » extrudé), languettes toujours côté plateau ----------
  function earcut(P) {
    const id = P.map((_, i) => i), T = [], cr = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    // un sommet posé sur un bord de l'oreille la bloque aussi : sinon jonction en T, maillage mal fermé
    const dedans = (p, a, b, c) => cr(a, b, p) >= -1e-9 && cr(b, c, p) >= -1e-9 && cr(c, a, p) >= -1e-9;
    for (let garde = 0; id.length > 3 && garde < 500; garde++) {
      let ok = false;
      for (let i = 0; i < id.length; i++) {
        const ia = id[(i + id.length - 1) % id.length], ib = id[i], ic = id[(i + 1) % id.length];
        if (cr(P[ia], P[ib], P[ic]) <= 1e-9) continue;
        if (id.some((j) => j !== ia && j !== ib && j !== ic && dedans(P[j], P[ia], P[ib], P[ic]))) continue;
        T.push([ia, ib, ic]); id.splice(i, 1); ok = true; break;
      }
      if (!ok) break;
    }
    if (id.length === 3) T.push(id.slice());
    return T;
  }
  // profil anti-horaire dans le plan (x, z), extrudé selon y de 0 à W ; normales vers l'extérieur
  function extrude(P, W) {
    const t = [], A = (p, y) => [p[0], y, p[1]];
    earcut(P).forEach(([a, b, c]) => { t.push([A(P[a], 0), A(P[b], 0), A(P[c], 0)]); t.push([A(P[a], W), A(P[c], W), A(P[b], W)]); });
    for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length]; t.push([A(p, 0), A(q, W), A(q, 0)]); t.push([A(p, 0), A(p, W), A(q, W)]); }
    return t;
  }
  function pave(L, W, T) {
    const P = [[0, 0, 0], [L, 0, 0], [L, W, 0], [0, W, 0], [0, 0, T], [L, 0, T], [L, W, T], [0, W, T]], F = [[0, 3, 2, 1], [4, 5, 6, 7], [0, 1, 5, 4], [2, 3, 7, 6], [1, 2, 6, 5], [3, 0, 4, 7]], t = [];
    F.forEach((f) => { t.push([P[f[0]], P[f[1]], P[f[2]]]); t.push([P[f[0]], P[f[2]], P[f[3]]]); }); return t;
  }
  function morceaux(L, W, T, n, lap) {
    if (n === 1) return [{ lg: L, tris: pave(L, W, T), g: false, d: false }];
    const s = L / n, h = T / 2, out = [];
    for (let i = 0; i < n; i++) {
      const g = i > 0, d = i < n - 1, x1 = g ? i * s + lap / 2 : 0, x2 = d ? (i + 1) * s - lap / 2 : L, x0 = g ? x1 - lap : x1, x3 = d ? x2 + lap : x2;
      const P = [[g ? x0 : x1, 0], [d ? x3 : x2, 0]];
      if (d) P.push([x3, h], [x2, h]);
      P.push([x2, T], [x1, T]);
      if (g) P.push([x1, h], [x0, h]);
      out.push({ lg: x3 - x0, tris: extrude(P.map(([x, z]) => [x - x0, z]), W), g, d });
    }
    return out;
  }
  function mesure(tris) {   // volume (mm³) et surface (mm²)
    let v = 0, a = 0;
    tris.forEach(([p, q, r]) => {
      v += (p[0] * (q[1] * r[2] - q[2] * r[1]) - p[1] * (q[0] * r[2] - q[2] * r[0]) + p[2] * (q[0] * r[1] - q[1] * r[0])) / 6;
      const u = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], w = [r[0] - p[0], r[1] - p[1], r[2] - p[2]];
      a += Math.hypot(u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]) / 2;
    });
    return { v: Math.abs(v), a };
  }
  // grammes : parois et dessus / dessous pleins (≈ 1,1 mm), le reste au remplissage choisi
  const grammes = (m, Rg) => { const coque = Math.min(m.v, m.a * 1.1); return MAT[Rg.mat].d * (coque + Rg.inf / 100 * (m.v - coque)) / 1000; };
  const nomPiece = (b) => String(b.nom).replace(/\s*\((?:\d+|deux|trois) épaisseurs collées\)/i, "").trim() + (b.n > 1 ? " (d'un seul morceau)" : "");
  const PORTE = /levier|manche|pied|assise|siège|bielle|montant|traverse|longeron|marche|barreau|axe|poussoir/i;
  // ---------- analyse d'un objet calculé (r.boxes) ----------
  function analyse(r, opt) {
    const Rg = reglages(opt), g = r && r.g || {}, boxes = (r && r.boxes || []).filter((b) => !b.deco && !b.cache);
    const res = { Rg, propose: false, pieces: [], bois: [], metal: [], plateaux: [], g: 0, raison: "" };
    if (!boxes.length || g.resine) { res.raison = "objet en résine ou sans pièces"; return res; }
    const nomObj = (g.titre || "") + " " + (r.id || ""), ex = EXCLUS.find(([re]) => re.test(nomObj));
    if (ex) { res.raison = ex[1]; res.exclu = true; return res; }
    res.lumiere = LUMIERE.test((g.titre || "") + " " + (g.cat || "")); res.cuisine = CUISINE.test(g.titre || "");
    // encombrement de l'objet (pièces réelles, sans le décor) : au-delà de 65 cm, c'est un meuble
    const ext = (k) => Math.max(...boxes.map((b) => b[k] + b["d" + k])) - Math.min(...boxes.map((b) => b[k]));
    res.taille = Math.round(Math.max(ext("x"), ext("y"), ext("z")));
    if (!(res.taille <= TAILLE_MAX)) { res.raison = "objet trop grand (" + res.taille + " mm)"; return res; }
    const metal = boxes.filter((b) => b.mat === "metal" || b.mat === "resine"), aImprimer = boxes.filter((b) => !metal.includes(b) && Math.min(b.dx, b.dy, b.dz) >= 2);
    res.metal = [...new Set(metal.map((b) => b.nom))];
    const groupes = new Map();
    fusionne(aImprimer, Rg).forEach((b) => {
      const [L, W, T] = [b.dx, b.dy, b.dz].map(R1).sort((u, v) => v - u), nom = nomPiece(b), cle = nom + "|" + [L, W, T].join("x");
      const x = groupes.get(cle); if (x) { x.q++; return; }
      groupes.set(cle, { nom, L, W, T, q: 1, porte: PORTE.test(nom) });
    });
    let nImp = 0, nTot = 0;
    groupes.forEach((p) => {
      nTot += p.q; const c = decoupe(p.L, p.W, p.T, Rg);
      if (!c) { res.bois.push(p); return; }
      nImp += p.q; Object.assign(p, c); p.mx = morceaux(p.L, p.W, p.T, c.n, c.lap);
      p.gr = p.mx.reduce((s, m) => s + grammes(mesure(m.tris), Rg), 0); res.g += p.gr * p.q; res.pieces.push(p);
    });
    // rangement sur les plateaux : rangées de pièces, les pièces en biais seules sur leur plateau
    const items = [];
    res.pieces.forEach((p) => { for (let k = 0; k < p.q; k++) p.mx.forEach((m, i) => {
      let tris = m.tris; if (p.angle) tris = tourne(tris, p.angle);
      const e = etendue(tris); items.push({ nom: p.nom + (p.q > 1 ? " " + (k + 1) : "") + (p.n > 1 ? " — morceau " + (i + 1) + "/" + p.n : ""), tris: tris.map((t) => t.map((q) => [q[0] - e.x0, q[1] - e.y0, q[2]])), w: e.x1 - e.x0, h: e.y1 - e.y0, seul: !!(p.angle % 90) });
    }); });
    res.plateaux = range(items, Rg);
    res.morceaux = items.length; res.nImp = nImp; res.nTot = nTot;
    res.propose = nImp > 0 && nImp >= 0.6 * nTot && res.plateaux.length <= PLATEAUX_MAX && res.g <= GRAMMES_MAX;
    if (!res.propose) res.raison = !nImp || nImp < 0.6 * nTot ? "trop de pièces plus grandes que le plateau" : res.g > GRAMMES_MAX ? "plus de 3 kg de filament" : "trop de plateaux";
    res.prix = res.g / 1000 * MAT[Rg.mat].prix;
    return res;
  }
  function tourne(t, deg) { const a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return t.map((tr) => tr.map((p) => [p[0] * c - p[1] * s, p[0] * s + p[1] * c, p[2]])); }
  function etendue(t) { let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity; t.forEach((tr) => tr.forEach((p) => { x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]); x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]); })); return { x0, y0, x1, y1 }; }
  function range(items, Rg) {
    const X = Rg.bx - 2 * MARGE, Y = Rg.by - 2 * MARGE, P = [];
    items.sort((a, b) => b.seul - a.seul || b.h - a.h || b.w - a.w).forEach((it) => {
      if (!it.seul && it.w > X && it.h <= X && it.w <= Y) { it.tris = tourne(it.tris, 90).map((t) => t.map((q) => [q[0] + it.h, q[1], q[2]])); [it.w, it.h] = [it.h, it.w]; }
      const pose = (pl) => {
        if (it.seul) { if (pl.items.length) return false; pl.items.push(Object.assign(it, { px: 0, py: 0 })); pl.plein = true; return true; }
        if (pl.plein) return false;
        for (const rg of pl.rangs) if (rg.x + it.w <= X && it.h <= rg.h) { pl.items.push(Object.assign(it, { px: rg.x, py: rg.y })); rg.x += it.w + ECART; return true; }
        const y = pl.rangs.length ? pl.rangs[pl.rangs.length - 1].y + pl.rangs[pl.rangs.length - 1].h + ECART : 0;
        if (y + it.h > Y || it.w > X) return false;
        pl.rangs.push({ y, h: it.h, x: it.w + ECART }); pl.items.push(Object.assign(it, { px: 0, py: y })); return true;
      };
      if (!P.some(pose)) { const pl = { rangs: [], items: [] }; P.push(pl); if (!pose(pl)) pl.items.push(Object.assign(it, { px: 0, py: 0 })); }
    });
    return P.map((pl) => ({ items: pl.items, tris: [].concat(...pl.items.map((it) => it.tris.map((t) => t.map((q) => [q[0] + it.px + MARGE, q[1] + it.py + MARGE, q[2]])))) }));
  }
  // ---------- fichiers : 3MF (un objet par pièce, à sa place sur le plateau) et STL ----------
  function m3fPlateau(titre, pl) {
    const P3 = G.PRINT3D, f = (v) => (Math.round(v * 1000) / 1000).toString(), key = (p) => p.map((v) => Math.round(v * 1000)).join(",");
    let obj = "", build = "";
    pl.items.forEach((it, n) => {
      const idx = new Map(), V = [], T = [];
      it.tris.forEach((t) => { const ids = t.map((q0) => { const q = [q0[0] + it.px + MARGE, q0[1] + it.py + MARGE, q0[2]], k = key(q); if (!idx.has(k)) { idx.set(k, V.length); V.push(q); } return idx.get(k); }); if (ids[0] !== ids[1] && ids[1] !== ids[2] && ids[0] !== ids[2]) T.push(ids); });
      obj += `<object id="${n + 1}" type="model" name="${esc(it.nom)}"><mesh><vertices>${V.map((q) => `<vertex x="${f(q[0])}" y="${f(q[1])}" z="${f(q[2])}"/>`).join("")}</vertices><triangles>${T.map((t) => `<triangle v1="${t[0]}" v2="${t[1]}" v3="${t[2]}"/>`).join("")}</triangles></mesh></object>`;
      build += `<item objectid="${n + 1}"/>`;
    });
    const model = `<?xml version="1.0" encoding="UTF-8"?>\n<model unit="millimeter" xml:lang="fr-FR" xmlns="http://schemas.microsoft.com/3dmanufacturing/core/2015/02"><metadata name="Title">${esc(titre)}</metadata><metadata name="Application">Atelier Créateur (Oodadou)</metadata><resources>${obj}</resources><build>${build}</build></model>`;
    return P3.zip([["[Content_Types].xml", `<?xml version="1.0" encoding="UTF-8"?>\n<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="model" ContentType="application/vnd.ms-package.3dmanufacturing-3dmodel+xml"/></Types>`], ["_rels/.rels", `<?xml version="1.0" encoding="UTF-8"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Target="/3D/3dmodel.model" Id="rel0" Type="http://schemas.microsoft.com/3dmanufacturing/2013/01/3dmodel"/></Relationships>`], ["3D/3dmodel.model", model]]);
  }
  const stlPlateau = (nom, pl) => G.PRINT3D.stl(nom, pl.tris);
  const nomFichier = (titre, i) => String(titre).normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^\w]+/g, "_").replace(/^_|_$/g, "").slice(0, 40).toLowerCase() + "_plateau_" + (i + 1);
  function conseils(a) {
    const M = MAT[a.Rg.mat], L = [];
    L.push("Même montage qu'en bois (« Fabrication pas à pas ») : vis à bois Ø 3,5 dans des avant-trous de Ø 2,5 percés après l'impression, ou colle cyanoacrylate en gel / époxy.");
    if (a.pieces.some((p) => p.n > 1)) L.push("Pièces coupées : les morceaux 1 et 3 se posent tels qu'imprimés, les morceaux 2 et 4 retournés, pour que les languettes se recouvrent ; colle sur tout le recouvrement + 2 vis Ø 3,5 × 16, serre-joint 1 h.");
    if (a.pieces.some((p) => p.porte)) L.push("Pièces qui portent l'effort (levier, pied, poussoir…) : 5 parois et 40 % de remplissage, ou en bois.");
    if (a.cuisine) L.push("Cuisine : aliments secs seulement (thé, épices, pain) et avec un filament annoncé « contact alimentaire » ; les stries d'impression gardent l'humidité et les bactéries. Lavage à la main, jamais au lave-vaisselle (le plastique se déforme).");
    if (a.lumiere) L.push("Lampe : ampoule LED seulement (une ampoule à filament ou halogène chauffe trop pour le plastique), à 3 cm au moins de toute pièce imprimée.");
    L.push(a.Rg.mat === "PLA" ? "Le PLA ramollit dès 55 °C (voiture ou fenêtre au soleil) : PETG ou ASA dehors." : a.Rg.mat === "ASA" ? "ASA : tient au soleil et dehors ; imprimante fermée si possible, bordure de 5 mm contre le décollement." : "PETG : solide, tient dehors et au soleil ; pour des pièces vraiment exposées, l'ASA tient encore mieux.");
    return { L, reg: [["Matière", a.Rg.mat + (a.Rg.mat === "PLA" ? " (intérieur)" : "")], ["Buse", "0,4 mm"], ["Couches", "0,2 mm"], ["Parois", "3 (5 pour les pièces qui portent)"], ["Dessus / dessous", "4 couches"], ["Remplissage", a.Rg.inf + " % (gyroïde ou grille)"], ["Supports", "aucun : chaque pièce est posée à plat"], ["Température", "buse " + M.buse + ", plateau " + M.plateau]] };
  }
  // ---------- page de la fiche ----------
  function resume(a) {
    if (!a.propose) return "";
    return `<div class="note noprint" id="imp3dNote">🖨 <b>Petit objet : il se fait aussi en impression 3D</b> (${a.nImp} pièce${a.nImp > 1 ? "s" : ""}${a.morceaux > a.nImp ? ", " + a.morceaux + " morceaux" : ""}, ${a.plateaux.length} plateau${a.plateaux.length > 1 ? "x" : ""} de ${a.Rg.bx} × ${a.Rg.by} mm, ≈ ${fr(a.g)} g de ${a.Rg.mat}). <a href="#imp3d" data-imp3d="1">Voir les pièces à imprimer</a></div>`;
  }
  function section(a) {
    if (!a.propose) return "";
    const C = conseils(a), Rg = a.Rg;
    let h = `<h3 id="imp3d">🖨 Le faire en impression 3D</h3><p>Chaque pièce est imprimée à plat, aux cotes de la fiche. Les pièces de même nom collées côte à côte (lames, épaisseurs contrecollées) deviennent une seule pièce quand elle tient sur le plateau ; une pièce trop longue est coupée en morceaux qui se recouvrent à mi-épaisseur.</p>`;
    h += `<div class="sform noprint" style="display:flex;flex-wrap:wrap;gap:6px 14px;align-items:end"><label style="font-size:13px">Plateau (mm) <input type="number" data-i3="bx" value="${Rg.bx}" min="100" max="600" style="width:70px"> × <input type="number" data-i3="by" value="${Rg.by}" min="100" max="600" style="width:70px" aria-label="Profondeur du plateau (mm)"></label><label style="font-size:13px">Hauteur <input type="number" data-i3="bz" value="${Rg.bz}" min="100" max="600" style="width:70px"></label><label style="font-size:13px">Matière <select data-i3="mat">${Object.keys(MAT).map((m) => `<option ${m === Rg.mat ? "selected" : ""}>${m}</option>`).join("")}</select></label><label style="font-size:13px">Remplissage (%) <input type="number" data-i3="inf" value="${Rg.inf}" min="5" max="100" style="width:60px"></label></div>`;
    h += `<div class="kpi"><div><b>${a.nImp}</b><span>pièce${a.nImp > 1 ? "s" : ""} à imprimer</span></div><div><b>${a.plateaux.length}</b><span>plateau${a.plateaux.length > 1 ? "x" : ""}</span></div><div><b>≈ ${fr(a.g)} g</b><span>de ${Rg.mat} (≈ ${fr(a.prix, 1)} €)</span></div></div>`;
    h += `<div class="tw"><table><tr><th scope="col">Pièce</th><th scope="col">Qté</th><th scope="col">Cotes (mm)</th><th scope="col">Impression</th><th scope="col">≈ g</th></tr>`;
    a.pieces.forEach((p) => { h += `<tr><td>${esc(p.nom)}</td><td>${p.q}</td><td>${p.L} × ${p.W} × ${p.T}</td><td>${p.n > 1 ? p.n + " morceaux (recouvrement " + p.lap + " mm)" : "d'une pièce"}${p.angle % 90 ? ", en biais sur le plateau" : ""}${p.porte ? " · ⚠ porte l'effort" : ""}</td><td>${fr(p.gr * p.q)}</td></tr>`; });
    a.bois.forEach((p) => { h += `<tr><td>${esc(p.nom)}</td><td>${p.q}</td><td>${p.L} × ${p.W} × ${p.T}</td><td>trop grande pour le plateau : en bois</td><td></td></tr>`; });
    h += `</table></div>`;
    if (a.metal.length) h += `<p class="muted">Restent en métal : ${esc(a.metal.join(", "))}.</p>`;
    h += `<h4>Les plateaux</h4><ol>` + a.plateaux.map((pl, i) => `<li>${esc(pl.items.map((it) => it.nom).join(" · "))} <span class="noprint"><button class="btn sec" data-i3dl="${i}" data-i3f="3mf" style="padding:4px 10px">3MF</button> <button class="btn sec" data-i3dl="${i}" data-i3f="stl" style="padding:4px 10px">STL</button></span></li>`).join("") + `</ol>`;
    h += `<div class="btns noprint"><button class="btn" id="i3zip">Tout télécharger (zip : 3MF, STL, notice)</button><button class="btn sec" id="i3v">Voir les pièces en 3D</button></div><p id="i3msg" class="muted"></p>`;
    h += `<h4>Réglages conseillés (dans ton trancheur)</h4><div class="tw"><table>${C.reg.map(([k, v]) => `<tr><th scope="row">${esc(k)}</th><td>${esc(v)}</td></tr>`).join("")}</table></div><p class="muted">Le fichier ne contient que la forme : ces réglages se choisissent dans le trancheur (Bambu Studio, OrcaSlicer, PrusaSlicer, Cura…).</p><ul>${C.L.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>`;
    return h;
  }
  function notice(titre, a) {
    const C = conseils(a);
    return [titre + " — impression 3D (Atelier Créateur)", "", "Plateau : " + a.Rg.bx + " × " + a.Rg.by + " mm · " + a.Rg.mat + " · remplissage " + a.Rg.inf + " % · ≈ " + fr(a.g) + " g", "",
      "Pièces :"].concat(a.pieces.map((p) => "- " + p.nom + " × " + p.q + " : " + p.L + " × " + p.W + " × " + p.T + " mm" + (p.n > 1 ? ", " + p.n + " morceaux (recouvrement " + p.lap + " mm)" : "")),
    a.bois.length ? ["", "En bois (trop grandes pour le plateau) :"].concat(a.bois.map((p) => "- " + p.nom + " × " + p.q + " : " + p.L + " × " + p.W + " × " + p.T + " mm")) : [],
    ["", "Plateaux :"], a.plateaux.map((pl, i) => "- Plateau " + (i + 1) + " : " + pl.items.map((it) => it.nom).join(" · ")),
    ["", "Réglages conseillés :"], C.reg.map(([k, v]) => "- " + k + " : " + v), ["", "Montage :"], C.L.map((x) => "- " + x)).join("\r\n");
  }
  function zipTout(titre, a) {
    const files = [];
    a.plateaux.forEach((pl, i) => { const n = nomFichier(titre, i); files.push([n + ".3mf", m3fPlateau(titre + " — plateau " + (i + 1), pl)], [n + ".stl", stlPlateau(n, pl)]); });
    files.push(["LISEZ-MOI.txt", notice(titre, a)]);
    return G.PRINT3D.zip(files);
  }
  G.OBJ3D = { analyse, resume, section, reglages, m3fPlateau, stlPlateau, nomFichier, zipTout, notice, prim: { placement, decoupe, morceaux, mesure, fusionne, earcut, extrude, range }, DEF, MARGE };
})(window);
