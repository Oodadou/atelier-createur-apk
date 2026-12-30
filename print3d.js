/* Impression 3D : pièces paramétriques générées dans l'appli et exportées en STL (hors ligne).
   Primitives : pavé, solide de révolution (profil fermé), prisme (polygone convexe), cellule percée. */
(function (G) {
  "use strict";
  const PI2 = Math.PI * 2;
  // ---------- primitives (listes de triangles [[x,y,z]x3], orientées vers l'extérieur) ----------
  function box(x, y, z, dx, dy, dz) {
    const P = [[x, y, z], [x + dx, y, z], [x + dx, y + dy, z], [x, y + dy, z], [x, y, z + dz], [x + dx, y, z + dz], [x + dx, y + dy, z + dz], [x, y + dy, z + dz]];
    const F = [[0, 3, 2, 1], [4, 5, 6, 7], [0, 1, 5, 4], [2, 3, 7, 6], [1, 2, 6, 5], [3, 0, 4, 7]], t = [];
    F.forEach((f) => { t.push([P[f[0]], P[f[1]], P[f[2]]]); t.push([P[f[0]], P[f[2]], P[f[3]]]); }); return t;
  }
  // révolution d'un profil fermé [[r,z],...] (sens anti-horaire dans le plan r-z) autour de l'axe z passant par (cx,cy)
  function revolve(prof, cx, cy, seg) {
    seg = seg || 64; const t = [], ring = (r, z, i) => [cx + r * Math.cos(PI2 * i / seg), cy + r * Math.sin(PI2 * i / seg), z];
    for (let j = 0; j < prof.length; j++) { const [r1, z1] = prof[j], [r2, z2] = prof[(j + 1) % prof.length]; if (r1 === r2 && z1 === z2) continue;
      for (let i = 0; i < seg; i++) { const a = ring(r1, z1, i), b = ring(r1, z1, i + 1), c = ring(r2, z2, i + 1), d = ring(r2, z2, i);
        if (r1 > 0) t.push([a, b, d]); if (r2 > 0) t.push([b, c, d]); } }
    return t;
  }
  const cyl = (cx, cy, z, r, h, seg) => revolve([[0, z], [r, z], [r, z + h], [0, z + h]], cx, cy, seg);
  const tube = (cx, cy, z, ri, re, h, seg) => revolve([[ri, z], [re, z], [re, z + h], [ri, z + h]], cx, cy, seg);
  // prisme droit d'un polygone convexe [[x,y],...] (anti-horaire) de z à z+h
  function prism(poly, z, h) {
    const t = [], n = poly.length, B = poly.map((p) => [p[0], p[1], z]), T = poly.map((p) => [p[0], p[1], z + h]);
    for (let i = 1; i < n - 1; i++) { t.push([B[0], B[i + 1], B[i]]); t.push([T[0], T[i], T[i + 1]]); }
    for (let i = 0; i < n; i++) { const j = (i + 1) % n; t.push([B[i], B[j], T[j]]); t.push([B[i], T[j], T[i]]); }
    return t;
  }
  // pavé carré c × c percé d'un trou rond de rayon r (axe z) : pour plaques, équerres, gabarits
  function holeCell(x, y, z, c, h, r, seg) {
    seg = seg || 32; const t = [], cx = x + c / 2, cy = y + c / 2, sq = (a) => { const u = Math.cos(a), v = Math.sin(a), m = Math.max(Math.abs(u), Math.abs(v)); return [cx + u / m * c / 2, cy + v / m * c / 2]; };
    seg = Math.max(8, Math.round(seg / 4) * 4);
    for (let i = 0; i < seg; i++) { const a0 = PI2 * i / seg + Math.PI / 4, a1 = PI2 * (i + 1) / seg + Math.PI / 4;
      const h0 = [cx + r * Math.cos(a0), cy + r * Math.sin(a0)], h1 = [cx + r * Math.cos(a1), cy + r * Math.sin(a1)], s0 = sq(a0), s1 = sq(a1);
      const P = (p, zz) => [p[0], p[1], zz];
      t.push([P(h0, z), P(h1, z), P(s1, z)], [P(h0, z), P(s1, z), P(s0, z)]); // dessous
      t.push([P(h0, z + h), P(s1, z + h), P(h1, z + h)], [P(h0, z + h), P(s0, z + h), P(s1, z + h)]); // dessus
      t.push([P(h0, z), P(h0, z + h), P(h1, z + h)], [P(h0, z), P(h1, z + h), P(h1, z)]); // paroi du trou
      t.push([P(s0, z), P(s1, z), P(s1, z + h)], [P(s0, z), P(s1, z + h), P(s0, z + h)]); // bord extérieur
    }
    return t;
  }
  const mv = (t, dx, dy, dz) => t.map((tr) => tr.map((p) => [p[0] + dx, p[1] + dy, p[2] + dz]));
  const rotZ = (t, deg) => { const a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return t.map((tr) => tr.map((p) => [p[0] * c - p[1] * s, p[0] * s + p[1] * c, p[2]])); };
  const rotX = (t, deg) => { const a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return t.map((tr) => tr.map((p) => [p[0], p[1] * c - p[2] * s, p[1] * s + p[2] * c])); };

  function stl(nom, tris) {
    const f = (v) => (Math.round(v * 1000) / 1000).toString();
    let o = `solid ${nom}\n`;
    tris.forEach(([a, b, c]) => { const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]]; let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const l = Math.hypot(...n) || 1; n = n.map((q) => q / l);
      o += ` facet normal ${n.map(f).join(" ")}\n  outer loop\n   vertex ${a.map(f).join(" ")}\n   vertex ${b.map(f).join(" ")}\n   vertex ${c.map(f).join(" ")}\n  endloop\n endfacet\n`; });
    return o + `endsolid ${nom}\n`;
  }

  const num = (id, label, min, max, def, step) => ({ id, label, min, max, def, step: step || 1 });
  const sel = (id, label, options, def) => ({ id, label, type: "select", options, def });
  // ---------- catalogue d'objets à imprimer ----------
  const IT = [
    { id: "embout_carre", titre: "Embout de tube carré (bouchon)", cat: "Métal", mots: "embout bouchon tube carre acier pied table protection sol",
      resume: "Bouchon à enfoncer au bout des tubes carrés : protège le sol et finit proprement les pieds métal.",
      params: [sel("s", "Tube (côté extérieur)", [["20", "20 mm"], ["25", "25 mm"], ["30", "30 mm"], ["35", "35 mm"], ["40", "40 mm"], ["50", "50 mm"], ["60", "60 mm"]], "40"), num("e", "Épaisseur de paroi du tube", 1, 4, 1.5, 0.1), num("ht", "Hauteur de la tête", 2, 10, 4), num("hp", "Longueur à enfoncer", 8, 30, 15)],
      mesh(p) { const s = Number(p.s), w = s - 2 * p.e - 0.3, a = 2, t = box(0, 0, 0, s, s, p.ht), o = (s - w) / 2;
        t.push(...box(o, o, p.ht, w, a, p.hp), ...box(o, o + w - a, p.ht, w, a, p.hp), ...box(o, o + a, p.ht, a, w - 2 * a, p.hp), ...box(o + w - a, o + a, p.ht, a, w - 2 * a, p.hp));
        t.push(...box(o + w / 2 - 0.8, o + a, p.ht, 1.6, w - 2 * a, p.hp * 0.8)); return t; },
      conseils: ["PETG ou TPU (plus souple, ne raye pas le sol) ; 3 périmètres, remplissage 30 %.", "Imprimer tête en bas (comme exporté), sans support.", "Si trop serré : diminuer l'épaisseur de paroi de 0,2 mm ; trop lâche : l'augmenter."] },
    { id: "embout_rond", titre: "Embout de tube rond / patin de pied", cat: "Métal", mots: "embout bouchon tube rond pied chaise patin protection",
      resume: "Bouchon ou capuchon pour tube rond (acier, alu, PVC) ou pied de chaise.",
      params: [num("D", "Diamètre extérieur du tube", 10, 60, 25), num("e", "Épaisseur de paroi", 1, 4, 1.5, 0.1), sel("type", "Type", [["int", "À enfoncer dans le tube"], ["ext", "Capuchon par-dessus"]], "int"), num("ht", "Épaisseur du fond", 2, 10, 4)],
      mesh(p) { const R = p.D / 2; if (p.type === "int") return revolve([[0, 0], [R, 0], [R, p.ht], [R - p.e - 0.15, p.ht], [R - p.e - 0.15, p.ht + 14], [R - p.e - 2.2, p.ht + 14], [R - p.e - 2.2, p.ht], [0, p.ht]], 0, 0, 96);
        return revolve([[0, 0], [R + 2.4, 0], [R + 2.4, p.ht + 12], [R + 0.2, p.ht + 12], [R + 0.2, p.ht], [0, p.ht]], 0, 0, 96); },
      conseils: ["TPU pour un patin silencieux ; PETG pour un bouchon rigide.", "Imprimer le fond à plat sur le plateau, sans support."] },
    { id: "bouton_meuble", titre: "Bouton de meuble / de tiroir", cat: "Maison", mots: "bouton tiroir meuble poignee champignon commode porte",
      resume: "Bouton champignon à visser (vis M4 par l'arrière), diamètre et hauteur réglables.",
      params: [num("D", "Diamètre", 15, 60, 32), num("H", "Hauteur", 15, 45, 25), num("pied", "Diamètre du pied", 8, 30, 14)],
      mesh(p) { const R = p.D / 2, r = p.pied / 2, H = p.H; return revolve([[1.7, 0], [r, 0], [r * 0.85, H * 0.45], [R * 0.95, H * 0.7], [R, H * 0.85], [R * 0.8, H], [0, H], [0, H * 0.7], [1.7, H * 0.7]], 0, 0, 96); },
      conseils: ["Imprimer pied en bas, sans support. Trou de Ø 3,4 pour vis M4 (taraudée directement) ; insert laiton M4 possible.", "PLA ou PETG ; peindre ou poncer + vernir."] },
    { id: "poignee_barre", titre: "Poignée barre (entraxe réglable)", cat: "Maison", mots: "poignee barre tiroir porte entraxe cuisine meuble",
      resume: "Poignée de tiroir ou de porte, entraxe 64 à 256 mm, fixation par 2 vis M4 par l'arrière.",
      params: [sel("ent", "Entraxe", [["64", "64 mm"], ["96", "96 mm"], ["128", "128 mm"], ["160", "160 mm"], ["192", "192 mm"], ["256", "256 mm"]], "128"), num("w", "Largeur de la barre", 8, 20, 12), num("h", "Dégagement pour les doigts", 18, 40, 25)],
      mesh(p) { const E = Number(p.ent), L = E + 2 * p.w, t = box(0, 0, p.h, L, p.w, 6); [p.w / 2, p.w / 2 + E].forEach((x) => t.push(...tube(x, p.w / 2, 0, 1.7, p.w / 2, p.h, 48))); return t; },
      conseils: ["Imprimer sur le côté (barre à plat) pour la solidité : tourner de 90° dans le trancheur, ou à plat avec supports sous la barre.", "PETG ou PLA+, 4 périmètres, remplissage 40 %. Vis M4 directement dans les pieds (Ø 3,4)."] },
    { id: "taquet_etagere", titre: "Taquets d'étagère (Ø 5 ou 6)", cat: "Rangement", mots: "taquet etagere tablette support pin cremaillere bibliotheque",
      resume: "Taquet à enfoncer dans un trou de Ø 5 ou 6 mm, avec talon d'appui de la tablette.",
      params: [sel("d", "Diamètre du trou", [["5", "5 mm"], ["6", "6 mm"], ["8", "8 mm"]], "5"), num("n", "Nombre (sur le plateau)", 1, 16, 8)],
      mesh(p) { const d = Number(p.d) - 0.15, t = []; for (let i = 0; i < p.n; i++) { const x = (i % 4) * 22, y = Math.floor(i / 4) * 22; t.push(...box(x, y, 0, 16, 10, 3), ...mv(rotX(cyl(0, 0, 0, d / 2, 9, 24), -90), x + 5, y + 10, d / 2 + 0.01)); } return t; },
      conseils: ["PETG ou PLA, 100 % de remplissage (pièce porteuse) ; 4 taquets par tablette.", "Le téton est imprimé couché : aucun support."] },
    { id: "passe_cable", titre: "Passe-câble de bureau (avec couvercle)", cat: "Maison", mots: "passe cable bureau trou fil organisateur oeillet",
      resume: "Œillet pour trou de bureau (scie cloche Ø 35 à 80) avec couvercle à encoche.",
      params: [num("D", "Diamètre du trou percé", 30, 80, 60), num("ep", "Épaisseur du plateau", 15, 40, 25)],
      mesh(p) { const R = p.D / 2; const corps = revolve([[R - 0.3 - 2, 0], [R + 6, 0], [R + 6, 2], [R - 0.3, 2], [R - 0.3, p.ep], [R - 2.3, p.ep]], 0, 0, 96);
        const couv = mv(revolve([[0, 0], [R + 5, 0], [R + 5, 2], [R - 2.6, 2], [R - 2.6, 6], [R - 4.2, 6], [R - 4.2, 2], [0, 2]], 0, 0, 96), p.D + 20, 0, 0); return corps.concat(couv); },
      conseils: ["Deux pièces côte à côte sur le plateau ; collerette en bas, sans support.", "Pour l'encoche des câbles : découper un U de 12 mm dans le couvercle à la pince coupante, ou entailler à la lime."] },
    { id: "clip_led", titre: "Clips de fixation (ruban LED, câble, profilé)", cat: "Électronique", mots: "clip fixation ruban led cable profile alu attache",
      resume: "Petits clips à visser pour ruban LED, profilé alu ou câble, largeur réglable.",
      params: [num("w", "Largeur à tenir", 4, 30, 10), num("h", "Épaisseur à tenir", 1, 15, 3, 0.5), num("n", "Nombre", 1, 20, 10)],
      mesh(p) { const t = [], e = 1.6, L = 8, W = p.w + 2 * e; for (let i = 0; i < p.n; i++) { const x = (i % 5) * (W + 14 + 4), y = Math.floor(i / 5) * (L + 4);
        t.push(...box(x, y, 0, W, L, e), ...box(x, y, e, e, L, p.h), ...box(x + W - e, y, e, e, L, p.h), ...box(x - 1, y, p.h + e, e + 1.5, L, 1), ...box(x + W - e - 0.5, y, p.h + e, e + 1.5, L, 1), ...holeCell(x + W, y, 0, Math.min(L, 8), e, 1.6, 24), ...box(x + W + 8, y, 0, 6, L, e)); } return t; },
      conseils: ["PETG (garde son élasticité) ; imprimer à plat comme exporté.", "Vis Ø 3 tête ronde dans la languette."] },
    { id: "porte_forets", titre: "Porte-forets / porte-embouts gradué", cat: "Atelier", mots: "porte forets meche rangement embouts atelier support gradue",
      resume: "Bloc de rangement à trous calibrés (forets 1 à 13 mm, embouts 1/4\").",
      params: [sel("type", "Contenu", [["forets", "Forets Ø 1 à 10 (par 1 mm)"], ["forets13", "Forets Ø 1 à 13 (par 1 mm)"], ["embouts", "Embouts de vissage 1/4\" (x10)"]], "forets"), num("h", "Hauteur du bloc", 10, 40, 20)],
      mesh(p) { const ds = p.type === "embouts" ? Array(10).fill(7.6) : Array.from({ length: p.type === "forets13" ? 13 : 10 }, (_, i) => i + 1.4);
        const t = []; let x = 0; ds.forEach((d) => { const c = Math.max(8, d + 5); t.push(...holeCell(x, 0, 2, c, p.h - 2, d / 2, 36), ...box(x, 0, 0, c, c, 2)); x += c; }); t.push(...box(0, -6, 0, x, 6, 4)); return t; },
      conseils: ["PLA ; trous de Ø + 0,4 mm (déjà compté) : le foret entre sans jeu excessif.", "Trous hexagonaux d'embouts approchés en rond Ø 7,6 : l'embout tient par friction."] },
    { id: "gabarit_tourillons", titre: "Gabarit de perçage pour tourillons", cat: "Atelier", mots: "gabarit percage tourillons dowel jig chant centrage meche",
      resume: "Gabarit à poser à cheval sur le chant : les 2 joues enserrent le panneau, trous centrés sur son épaisseur, entraxe 32 mm.",
      params: [sel("d", "Tourillons", [["6", "Ø 6"], ["8", "Ø 8"], ["10", "Ø 10"]], "8"), num("ep", "Épaisseur du panneau", 12, 30, 18), num("n", "Nombre de trous", 2, 5, 3)],
      mesh(p) { const d = Number(p.d) + 0.3, c = 32, e = Math.max(p.ep, d + 4), t = []; for (let i = 0; i < p.n; i++) { t.push(...holeCell(i * c, 0, 0, e, 25, d / 2, 40)); if (e < c && i < p.n - 1) t.push(...box(i * c + e, 0, 0, c - e, e, 25)); }
        const L = (p.n - 1) * c + e; t.push(...box(0, -6, 0, L, 6, 45), ...box(0, e, 0, L, 6, 45)); return t; },
      conseils: ["Imprimé à l'envers : les joues (côté haut sur le plateau d'impression) viennent de chaque côté du panneau.", "Pour un usage intensif : PETG 100 % ou insérer des bagues de perçage métalliques (Ø ext + 0,2).", "Imprimé debout comme exporté, sans support."] },
    { id: "equerre_angle", titre: "Équerre de serrage 90° (collage de caissons)", cat: "Atelier", mots: "equerre serrage angle 90 collage caisson serre joint angle droit",
      resume: "Équerre en L avec fenêtres pour serre-joints : maintient deux panneaux à 90° pendant le collage.",
      params: [num("L", "Longueur des branches", 60, 150, 100), num("e", "Épaisseur", 8, 20, 12)],
      mesh(p) { const L = p.L, e = p.e, w = 20; return prism([[0, 0], [L, 0], [L, w], [w, w], [w, L], [0, L]].slice(0, 4), 0, e).concat(prism([[0, 0], [w, 0], [w, L], [0, L]], 0, e), prism([[w, w], [w + L * 0.35, w], [w, w + L * 0.35]], 0, e)); },
      conseils: ["Imprimée à plat, PLA ou PETG, 5 périmètres : rigidité. Vérifier l'équerrage avant usage (retrait du plastique).", "En faire 2 ou 4 pour un caisson."] },
    { id: "cale_angle", titre: "Cales d'angle (gabarit 15° à 60°)", cat: "Atelier", mots: "cale angle biais coupe gabarit scie 45 30 22.5 onglet",
      resume: "Triangle-gabarit à l'angle voulu pour régler une lame, tracer ou caler une coupe en biais.",
      params: [num("a", "Angle", 5, 60, 45, 0.5), num("L", "Longueur", 40, 150, 80), num("e", "Épaisseur", 3, 15, 6)],
      mesh(p) { const a = p.a * Math.PI / 180; return prism([[0, 0], [p.L, 0], [0, p.L * Math.tan(a)]].map(([x, y]) => [x, Math.min(y, 200)]), 0, p.e); },
      conseils: ["PLA, à plat. Graver l'angle au feutre."] },
    { id: "pions_jeu", titre: "Pions de jeu (dames, petits chevaux, échecs simplifiés)", cat: "Jeux", mots: "pion jeu dames echecs plateau pieces jeton",
      resume: "Lot de pions tournés (forme de pion d'échecs ou jeton de dames) pour les plateaux de jeu en bois.",
      params: [sel("f", "Forme", [["pion", "Pion (échecs / petits chevaux)"], ["dame", "Jeton de dames"]], "pion"), num("D", "Diamètre", 15, 40, 25), num("n", "Nombre", 1, 32, 12)],
      mesh(p) { const R = p.D / 2, t = []; for (let i = 0; i < p.n; i++) { const x = (i % 6) * (p.D + 4), y = Math.floor(i / 6) * (p.D + 4);
        t.push(...(p.f === "dame" ? revolve([[0, 0], [R, 0], [R, R * 0.6], [R * 0.85, R * 0.6], [R * 0.85, R * 0.4], [0, R * 0.4]], x, y, 40) : revolve([[0, 0], [R, 0], [R, R * 0.25], [R * 0.55, R * 0.45], [R * 0.4, R * 1.4], [R * 0.6, R * 1.5], [R * 0.6, R * 1.6], [R * 0.3, R * 1.7], [R * 0.55, R * 2.05], [R * 0.3, R * 2.4], [0, R * 2.45]], x, y, 40))); } return t; },
      conseils: ["Deux couleurs de filament (ou peindre) ; base à plat, sans support.", "Lester avec une rondelle collée dessous (évider à la mèche plate)."] },
    { id: "bac_vis", titre: "Bac de rangement à compartiments (vis, perles…)", cat: "Atelier", mots: "bac boite rangement compartiments vis visserie perles organisateur tiroir",
      resume: "Bac ouvert à cases, dimensions réglables pour tiroir ou étagère (compatible bacs empilables).",
      params: [num("L", "Longueur", 40, 250, 120), num("l", "Largeur", 40, 200, 80), num("H", "Hauteur", 15, 80, 35), num("nx", "Cases en longueur", 1, 6, 3), num("ny", "Cases en largeur", 1, 4, 2)],
      mesh(p) { const e = 1.6, t = box(0, 0, 0, p.L, p.l, 1.2); t.push(...box(0, 0, 0, p.L, e, p.H), ...box(0, p.l - e, 0, p.L, e, p.H), ...box(0, e, 0, e, p.l - 2 * e, p.H), ...box(p.L - e, e, 0, e, p.l - 2 * e, p.H));
        for (let i = 1; i < p.nx; i++) t.push(...box(i * p.L / p.nx - 0.6, e, 0, 1.2, p.l - 2 * e, p.H - 3)); for (let j = 1; j < p.ny; j++) t.push(...box(e, j * p.l / p.ny - 0.6, 0, p.L - 2 * e, 1.2, p.H - 3)); return t; },
      conseils: ["PLA, 2 périmètres suffisent ; ou « mode vase » impossible avec cloisons.", "Taille maxi = plateau de l'imprimante (souvent 220 × 220)."] },
    { id: "pied_reglable", titre: "Pied / patin conique (meuble, caisson)", cat: "Maison", mots: "pied meuble patin conique rehausse caisson vis",
      resume: "Petit pied conique à visser sous un meuble ou un caisson (vis par le centre).",
      params: [num("H", "Hauteur", 10, 120, 40), num("D", "Diamètre en haut", 20, 80, 40), num("d", "Diamètre en bas", 15, 80, 28), num("n", "Nombre", 1, 8, 4)],
      mesh(p) { const t = []; for (let i = 0; i < p.n; i++) t.push(...revolve([[2.2, 0], [p.d / 2, 0], [p.D / 2, p.H], [4.5, p.H], [4.5, p.H - 4], [2.2, p.H - 4]], (i % 4) * (p.D + 5), Math.floor(i / 4) * (p.D + 5), 72)); return t; },
      conseils: ["Vis à bois Ø 4 par le centre (lamage pour la tête côté sol : retourner la pièce si besoin).", "PETG, remplissage 40 % ; coller un feutre dessous."] },
    { id: "crochet_mural", titre: "Crochets / patères à visser", cat: "Maison", mots: "crochet patere mural vis porte manteau atelier outil suspendre",
      resume: "Crochet en J à visser au mur ou sur un tasseau (vêtements, outils, câbles).",
      params: [num("P", "Profondeur du crochet", 20, 80, 40), num("H", "Hauteur", 40, 120, 70), num("w", "Largeur", 12, 40, 20), num("n", "Nombre", 1, 6, 2)],
      mesh(p) { const t = [], e = 6; for (let i = 0; i < p.n; i++) { const x = i * (p.w + 6);
        t.push(...box(x, 0, 0, p.w, p.H - p.w, e), ...holeCell(x, p.H - p.w, 0, p.w, e, 2.2, 32), ...box(x, 0, e, p.w, e, p.P), ...box(x, e, p.P, p.w, 12, e)); } return t; },
      conseils: ["Imprimer à plat (dos sur le plateau) : le bras se construit vers le haut sans support.", "Vis Ø 4 dans le trou de la patte ; PETG pour les charges lourdes."] },
  ];
  // nettoyage : l'équerre et les crochets ont des sous-pièces superposées, acceptées par les trancheurs (union)
  function calc(id, params) { const it = IT.find((x) => x.id === id); const p = {}; it.params.forEach((d) => { let v = params && params[d.id] != null ? params[d.id] : d.def; if (d.type === "select") v = String(v); else if (d.type === "text") v = String(v).slice(0, 24) || d.def; else { v = Number(v); if (!(v >= d.min)) v = d.min; if (v > d.max) v = d.max; } p[d.id] = v; }); const tris = it.mesh(p); let mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9]; tris.forEach((t) => t.forEach((q) => { for (let i = 0; i < 3; i++) { mn[i] = Math.min(mn[i], q[i]); mx[i] = Math.max(mx[i], q[i]); } })); return { it, p, tris, bb: mx.map((v, i) => v - mn[i]), mn }; }
  // aperçu SVG statique (vignette)
  function apercu(r, W, H) {
    const c = Math.cos(Math.PI / 6), s = Math.sin(Math.PI / 6), pr = (q) => [(q[0] - q[1]) * c, (q[0] + q[1]) * s - q[2]];
    const P = r.tris.map((t) => ({ q: t.map(pr), d: t.reduce((a, q) => a + q[0] + q[1] + q[2], 0), t }));
    let xs = [], ys = []; P.forEach((p) => p.q.forEach((q) => { xs.push(q[0]); ys.push(q[1]); })); const mx = Math.min(...xs), Mx = Math.max(...xs), my = Math.min(...ys), My = Math.max(...ys), k = Math.min((W - 10) / (Mx - mx || 1), (H - 10) / (My - my || 1));
    P.sort((a, b) => a.d - b.d); let o = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" class="iso">`;
    P.forEach((p) => { const [a, b, cc] = p.t, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [cc[0] - a[0], cc[1] - a[1], cc[2] - a[2]], n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; if (n[0] + n[1] + n[2] <= 0) return; const l = Math.hypot(...n) || 1, lum = 0.6 + 0.4 * (n[2] / l * 0.8 + n[0] / l * 0.2);
      o += `<polygon points="${p.q.map((q) => ((q[0] - mx) * k + 5).toFixed(1) + "," + ((q[1] - my) * k + 5).toFixed(1)).join(" ")}" fill="rgb(${240 * lum | 0},${162 * lum | 0},${74 * lum | 0})" stroke="rgb(${240 * lum | 0},${162 * lum | 0},${74 * lum | 0})" stroke-width="0.4"/>`; });
    return o + "</svg>";
  }

  // ---------- police 5 × 7 (texte en relief) ----------
    const GL = {
    A: [14, 17, 17, 31, 17, 17, 17], B: [30, 17, 17, 30, 17, 17, 30], C: [14, 17, 16, 16, 16, 17, 14], D: [30, 17, 17, 17, 17, 17, 30], E: [31, 16, 16, 30, 16, 16, 31], F: [31, 16, 16, 30, 16, 16, 16],
    G: [14, 17, 16, 23, 17, 17, 15], H: [17, 17, 17, 31, 17, 17, 17], I: [14, 4, 4, 4, 4, 4, 14], J: [7, 2, 2, 2, 2, 18, 12], K: [17, 18, 20, 24, 20, 18, 17], L: [16, 16, 16, 16, 16, 16, 31],
    M: [17, 27, 21, 21, 17, 17, 17], N: [17, 17, 25, 21, 19, 17, 17], O: [14, 17, 17, 17, 17, 17, 14], P: [30, 17, 17, 30, 16, 16, 16], Q: [14, 17, 17, 17, 21, 18, 13], R: [30, 17, 17, 30, 20, 18, 17],
    S: [15, 16, 16, 14, 1, 1, 30], T: [31, 4, 4, 4, 4, 4, 4], U: [17, 17, 17, 17, 17, 17, 14], V: [17, 17, 17, 17, 17, 10, 4], W: [17, 17, 17, 21, 21, 21, 10], X: [17, 17, 10, 4, 10, 17, 17],
    Y: [17, 17, 10, 4, 4, 4, 4], Z: [31, 1, 2, 4, 8, 16, 31], 0: [14, 17, 19, 21, 25, 17, 14], 1: [4, 12, 4, 4, 4, 4, 14], 2: [14, 17, 1, 2, 4, 8, 31], 3: [31, 2, 4, 2, 1, 17, 14],
    4: [2, 6, 10, 18, 31, 2, 2], 5: [31, 16, 30, 1, 1, 17, 14], 6: [6, 8, 16, 30, 17, 17, 14], 7: [31, 1, 2, 4, 8, 8, 8], 8: [14, 17, 17, 14, 17, 17, 14], 9: [14, 17, 17, 15, 1, 2, 12],
    "-": [0, 0, 0, 31, 0, 0, 0], ".": [0, 0, 0, 0, 0, 12, 12], "'": [4, 4, 8, 0, 0, 0, 0], "&": [12, 18, 20, 8, 21, 18, 13], " ": [0, 0, 0, 0, 0, 0, 0] };
  const norm = (t) => String(t || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toUpperCase();
  // texte en relief : pixels fusionnés par lignes (moins de triangles)
  function texte(t, x0, y0, z, px, h) { const tr = []; norm(t).split("").forEach((ch, i) => { const g = GL[ch] || GL[" "]; g.forEach((row, r) => { let c = 0; while (c < 5) { if (row & (16 >> c)) { let c2 = c; while (c2 + 1 < 5 && row & (16 >> (c2 + 1))) c2++; tr.push(...box(x0 + (i * 6 + c) * px, y0 + (6 - r) * px, z, (c2 - c + 1) * px, px, h)); c = c2 + 1; } else c++; } }); }); return tr; }
  const largeurTexte = (t, px) => Math.max(1, norm(t).length * 6 - 1) * px;
  // tube cylindrique entre deux points (axe quelconque dans le plan, ici axes principaux)
  const tubeAxe = (ax, ri, re, L, seg) => { const t = tube(0, 0, 0, ri, re, L, seg); return ax === "x" ? t.map((tr) => tr.map((p) => [p[2], p[1], p[0]])).map((tr) => [tr[0], tr[2], tr[1]]) : ax === "y" ? t.map((tr) => tr.map((p) => [p[0], p[2], p[1]])).map((tr) => [tr[0], tr[2], tr[1]]) : t; };
  const cylAxe = (ax, r, L, seg) => { const t = cyl(0, 0, 0, r, L, seg); return ax === "x" ? t.map((tr) => tr.map((p) => [p[2], p[1], p[0]])).map((tr) => [tr[0], tr[2], tr[1]]) : ax === "y" ? t.map((tr) => tr.map((p) => [p[0], p[2], p[1]])).map((tr) => [tr[0], tr[2], tr[1]]) : t; };

  IT.push(
    { id: "raccord_tube", titre: "Raccords pour tubes ronds (coude, T, croix, 3 voies d'angle)", cat: "Métal", mots: "raccord tube rond jonction coude te croix angle meuble tube pvc alu tourillon structure",
      resume: "Nœuds d'assemblage pour monter étagères, cadres et serres en tube rond (PVC, alu, acier, tourillon bois).",
      params: [num("D", "Diamètre extérieur du tube", 10, 40, 20), sel("type", "Type", [["coude", "Coude 90° (2 voies)"], ["te", "T (3 voies)"], ["angle3", "Angle de cube (3 voies)"], ["croix", "Croix (4 voies)"], ["croix3d", "5 voies (croix + haut)"]], "angle3"), num("prof", "Profondeur d'emboîtement", 15, 40, 25)],
      mesh(p) { const ri = p.D / 2 + 0.2, re = ri + 2.6, Lc = p.prof, c = re + 0.01, t = box(-c, -c, -c, 2 * c, 2 * c, 2 * c);
        const bras = { "+x": () => mv(tubeAxe("x", ri, re, Lc, 48), c - 0.5, 0, 0), "-x": () => mv(tubeAxe("x", ri, re, Lc, 48), -c - Lc + 0.5, 0, 0), "+y": () => mv(tubeAxe("y", ri, re, Lc, 48), 0, c - 0.5, 0), "-y": () => mv(tubeAxe("y", ri, re, Lc, 48), 0, -c - Lc + 0.5, 0), "+z": () => mv(tubeAxe("z", ri, re, Lc, 48), 0, 0, c - 0.5), "-z": () => mv(tubeAxe("z", ri, re, Lc, 48), 0, 0, -c - Lc + 0.5) };
        const L = { coude: ["+x", "+y"], te: ["+x", "-x", "+y"], angle3: ["+x", "+y", "+z"], croix: ["+x", "-x", "+y", "-y"], croix3d: ["+x", "-x", "+y", "-y", "+z"] }[p.type];
        L.forEach((k) => t.push(...bras[k]())); const zmin = p.type === "angle3" || p.type === "croix3d" ? -c : -c; return mv(t, 0, 0, -zmin); },
      conseils: ["PETG ou PLA+, 4 périmètres, remplissage 40 % ; imprimer avec supports « sur le plateau uniquement » pour les bras horizontaux.", "Jeu de 0,2 mm prévu : le tube entre serré. Coller (colle PU / époxy) ou vis Ø 3 traversante pour un montage définitif.", "Un tourillon de bois de même diamètre fonctionne aussi."] },
    { id: "charniere", titre: "Charnière à goupille (2 parties)", cat: "Maison", mots: "charniere gond porte boite couvercle pivot goupille clou",
      resume: "Charnière plate à visser, en 2 pièces assemblées par une goupille (clou, tige filetée ou fil d'acier Ø 3).",
      params: [num("L", "Longueur", 30, 120, 60), num("w", "Largeur d'une aile", 12, 40, 20), num("e", "Épaisseur", 2.5, 6, 3, 0.5), num("n", "Nombre de nœuds", 3, 7, 5)],
      mesh(p) { const t = [], r = Math.max(p.e, 4), seg = p.L / p.n, w = Math.min(p.w, p.L / 3.5), a = (p.L - 2 * w) / 3;
        const part = (dy, side) => { t.push(...box(0, dy, 0, a, w, p.e), ...holeCell(a, dy, 0, w, p.e, 1.8, 32), ...box(a + w, dy, 0, a, w, p.e), ...holeCell(2 * a + w, dy, 0, w, p.e, 1.8, 32), ...box(2 * a + 2 * w, dy, 0, a, w, p.e));
          for (let i = 0; i < p.n; i++) if ((i % 2 === 0) === side) t.push(...mv(tubeAxe("x", 1.7, r, seg - 0.4, 40), i * seg + 0.2, dy + (side ? w + r - 0.5 : -r + 0.5), r)); };
        part(0, true); part(w + 2 * r + 12, false); return t; },
      conseils: ["Les deux ailes s'impriment à plat ; percer les trous de vis Ø 3,5 au foret (ou les ajouter dans le trancheur).", "Goupille : clou de 3 mm coupé, tige filetée M3 ou fil d'acier ; PETG pour la durée."] },
    { id: "boitier_esp", titre: "Boîtier pour carte électronique (ESP32, Arduino, WLED)", cat: "Électronique", mots: "boitier boite electronique esp32 esp8266 arduino wled carte controleur led domotique",
      resume: "Boîte à couvercle emboîtant pour carte de commande, avec passage de câble USB.",
      params: [num("L", "Longueur intérieure", 30, 150, 60), num("l", "Largeur intérieure", 20, 100, 35), num("H", "Hauteur intérieure", 10, 50, 20)],
      mesh(p) { const e = 2, Lx = p.L + 2 * e, Ly = p.l + 2 * e, Hz = p.H + e, t = box(0, 0, 0, Lx, Ly, e), us = Math.min(12, p.l - 4), uh = Math.min(7, p.H - 2);
        t.push(...box(0, 0, e, Lx, e, p.H), ...box(0, Ly - e, e, Lx, e, p.H), ...box(Lx - e, e, e, e, Ly - 2 * e, p.H));
        const y1 = e + (p.l - us) / 2; t.push(...box(0, e, e, e, y1 - e, p.H), ...box(0, y1 + us, e, e, Ly - e - y1 - us, p.H), ...box(0, y1, e + uh + 2, e, us, p.H - uh - 2));
        const ox = Lx + 6; t.push(...box(ox, 0, 0, Lx, Ly, e)); t.push(...box(ox + e + 0.25, e + 0.25, e, Lx - 2 * e - 0.5, 1.2, 4), ...box(ox + e + 0.25, Ly - e - 1.45, e, Lx - 2 * e - 0.5, 1.2, 4), ...box(ox + e + 0.25, e + 1.45, e, 1.2, Ly - 2 * e - 2.9, 4), ...box(ox + Lx - e - 1.45, e + 1.45, e, 1.2, Ly - 2 * e - 2.9, 4));
        return t; },
      conseils: ["Boîte et couvercle côte à côte, à plat, sans support (le pont au-dessus de la sortie USB est court).", "Mesurer la carte : ESP32 DevKit ≈ 52 × 28 mm, Wemos D1 mini ≈ 35 × 26, Arduino Nano ≈ 45 × 18 ; ajouter 2 mm de jeu.", "Fixer la carte avec de l'adhésif double face mousse ou de la colle chaude."] },
    { id: "diffuseur_led", titre: "Profilé / diffuseur pour ruban LED", cat: "Électronique", mots: "profile diffuseur ruban led canal goulotte eclairage",
      resume: "Canal en U pour ruban LED, à imprimer en filament translucide (diffuseur) ou opaque (support), par tronçons.",
      params: [num("w", "Largeur du ruban", 5, 20, 10), num("L", "Longueur du tronçon", 50, 250, 200), sel("forme", "Forme", [["u", "U ouvert (support)"], ["ferme", "Fermé (diffuseur translucide)"]], "ferme")],
      mesh(p) { const e = 1.2, W = p.w + 1 + 2 * e, H = 8, t = box(0, 0, 0, p.L, W, e); t.push(...box(0, 0, e, p.L, e, H), ...box(0, W - e, e, p.L, e, H)); if (p.forme === "ferme") t.push(...box(0, 0, H + e, p.L, W, 0.8)); return t; },
      conseils: ["PETG « natural » ou PLA blanc translucide, 1 seul périmètre pour un éclairage diffus et homogène.", "Imprimé couché sur le côté ouvert : le dessus fermé fait 0,8 mm (2 couches)."] },
    { id: "etiquette_texte", titre: "Étiquettes / plaques avec texte en relief", cat: "Petits objets", mots: "etiquette plaque texte relief nom potager numero maison porte prenom marquage",
      resume: "Plaque à texte en relief (prénom, numéro, légumes du potager), avec piquet ou trous de fixation.",
      params: [{ id: "txt", label: "Texte (lettres, chiffres)", type: "text", def: "TOMATES" }, num("hl", "Hauteur des lettres", 5, 60, 10), sel("type", "Type", [["piquet", "Étiquette à piquer (potager)"], ["plaque", "Plaque (2 trous)"], ["seul", "Lettres seules sur fine base"]], "piquet")],
      mesh(p) { const px = p.hl / 7, lt = largeurTexte(p.txt, px), m = px * 2, W = lt + 2 * m, H = p.hl + 2 * m, t = [];
        if (p.type === "piquet") t.push(...box(0, 0, 0, W, H, 2), ...prism([[W / 2 - 5, 0], [W / 2 + 5, 0], [W / 2 + 5, -110], [W / 2, -125], [W / 2 - 5, -110]].reverse(), 0, 2));
        else if (p.type === "plaque") { t.push(...box(H, 0, 0, W, H, 3), ...holeCell(0, 0, 0, H, 3, Math.min(2.2, H / 4), 32), ...holeCell(W + H, 0, 0, H, 3, Math.min(2.2, H / 4), 32), ...texte(p.txt, H + m, m, 3, px, 1.6)); return t; }
        else t.push(...box(0, 0, 0, W, H, 1));
        t.push(...texte(p.txt, m, m, p.type === "seul" ? 1 : 2, px, 1.6)); return t; },
      conseils: ["Changer de filament à la couche du texte (pause à la hauteur de la base) pour un texte en couleur.", "Potager : PETG ou ASA (UV, humidité)."] }
  );

  IT.push(
    { id: "guide_percage", titre: "Guide de perçage droit (Ø 3 à 10)", cat: "Atelier", mots: "guide percage droit equerre perceuse meche 90 vertical",
      resume: "Bloc à trous calibrés à tenir sur la pièce : la mèche descend bien à 90° sans perceuse à colonne.",
      params: [num("h", "Hauteur de guidage", 15, 50, 30), sel("jeu", "Diamètres", [["fins", "3 · 4 · 5 · 6 · 8 · 10"], ["tourillons", "6 · 8 · 10 (tourillons)"], ["vis", "3 · 3,5 · 4 · 4,5 · 5 (avant-trous)"]], "fins")],
      mesh(p) { const ds = { fins: [3, 4, 5, 6, 8, 10], tourillons: [6, 8, 10], vis: [3, 3.5, 4, 4.5, 5] }[p.jeu], t = []; let x = 0; ds.forEach((d) => { const c = Math.max(16, d + 10); t.push(...holeCell(x, 0, 0, c, p.h, (d + 0.25) / 2, 40)); x += c; }); t.push(...box(0, -8, 0, x, 8, Math.min(p.h, 15))); return t; },
      conseils: ["PETG ou PLA, 100 % de remplissage autour des trous (6 périmètres) : la mèche use vite un plastique creux.", "Pour un usage intensif : insérer un tube laiton ou une bague de perçage métallique.", "Imprimé debout, trous verticaux : diamètres justes."] },
    { id: "mors_doux", titre: "Mors doux pour étau", cat: "Atelier", mots: "mors doux etau protection machoires serrage bois metal",
      resume: "Paire de mors en plastique qui se clipsent sur les mâchoires de l'étau : on serre sans marquer la pièce.",
      params: [num("L", "Largeur des mâchoires", 60, 200, 100), num("P", "Hauteur des mâchoires", 15, 40, 25), num("ep", "Épaisseur de la mâchoire (pour la lèvre)", 8, 30, 15)],
      mesh(p) { const e = 4, t = []; [0, p.P + p.ep + 20].forEach((y) => { t.push(...box(0, y, 0, p.L, p.P + e, e), ...box(0, y + p.P, e, p.L, e, p.ep + e), ...box(0, y + p.P - 3, e + p.ep, p.L, e + 3, e)); for (let x = 6; x < p.L - 6; x += 12) t.push(...box(x, y, e, 2, p.P - 2, 1.2)); }); return t; },
      conseils: ["TPU (souple) pour le bois fragile, PETG pour l'usage courant ; à plat, sans support.", "Ajuster l'épaisseur de mâchoire pour que la lèvre clipse sans jeu."] },
    { id: "butee_reglable", titre: "Butée réglable (scie, perceuse, défonceuse)", cat: "Atelier", mots: "butee reglable stop block guide scie onglet repetition coupe longueur",
      resume: "Butée en L à lumière (fente) : se fixe par un boulon sur un guide ou un rail pour couper ou percer en série à la même cote.",
      params: [num("L", "Longueur", 40, 150, 80), num("H", "Hauteur de la butée", 20, 80, 40), num("b", "Boulon", 5, 8, 6)],
      mesh(p) { const w = 40, e = 6, f = p.b + 0.6, t = []; t.push(...box(0, 0, 0, 10, w, e), ...box(p.L - 10, 0, 0, 10, w, e), ...box(10, 0, 0, p.L - 20, (w - f) / 2, e), ...box(10, (w + f) / 2, 0, p.L - 20, (w - f) / 2, e), ...box(0, 0, e, 8, w, p.H - e)); return t; },
      conseils: ["PETG ou PLA+, 5 périmètres. Couper le chanfrein de la face d'appui à 0,5 mm (la sciure ne fausse pas la cote).", "Boulon tête marteau dans un rail T, ou boulon + écrou papillon."] },
    { id: "palets", titre: "Palets / jetons (jeux, comptage)", cat: "Jeux", mots: "palet jeton disque jeu comptage pion rond",
      resume: "Disques à bord arrondi pour jeux de société, palets d'intérieur ou jetons de comptage.",
      params: [num("D", "Diamètre", 15, 80, 30), num("e", "Épaisseur", 2, 15, 4, 0.5), num("n", "Nombre", 1, 40, 12)],
      mesh(p) { const R = p.D / 2, c = Math.min(1, p.e / 4), t = []; for (let i = 0; i < p.n; i++) t.push(...revolve([[0, 0], [R - c, 0], [R, c], [R, p.e - c], [R - c, p.e], [0, p.e]], (i % 6) * (p.D + 3), Math.floor(i / 6) * (p.D + 3), 48)); return t; },
      conseils: ["PLA de deux couleurs ; lester (rondelle collée) pour des palets d'intérieur."] }
  );

  IT.push(
    { id: "embout_verin", titre: "Embout de tube carré avec pied réglable (écrou M8 / M10)", cat: "Métal", mots: "embout tube carre pied reglable verin ecrou m8 m10 niveau table etabli",
      resume: "Bouchon à enfoncer qui loge un écrou : on y visse un vérin / patin réglable pour mettre la table ou l'établi de niveau.",
      params: [sel("s", "Tube (côté extérieur)", [["25", "25 mm"], ["30", "30 mm"], ["35", "35 mm"], ["40", "40 mm"], ["50", "50 mm"], ["60", "60 mm"]], "40"), num("e", "Épaisseur de paroi du tube", 1, 4, 1.5, 0.1), sel("m", "Filetage", [["8", "M8 (écrou 13 sur plats)"], ["10", "M10 (écrou 17 sur plats)"]], "8")],
      mesh(p) { const s = Number(p.s), w = s - 2 * p.e - 0.3, o = (s - w) / 2, M = Number(p.m), sp = M === 8 ? 13.3 : 17.3, rc = sp / Math.sqrt(3) + 0.15, hp = 20, t = [];
        t.push(...holeCell(0, 0, 0, s, 3, M / 2 + 0.4, 48)); // tête percée
        t.push(...box(o, o, 3, w, 2, hp), ...box(o, o + w - 2, 3, w, 2, hp), ...box(o, o + 2, 3, 2, w - 4, hp), ...box(o + w - 2, o + 2, 3, 2, w - 4, hp));
        t.push(...rotZ(revolve([[rc, 3], [Math.max(rc + 1.2, Math.min(w / 2 - 0.5, rc + 3)), 3], [Math.max(rc + 1.2, Math.min(w / 2 - 0.5, rc + 3)), 3 + M * 0.9], [rc, 3 + M * 0.9]], 0, 0, 6), 30).map((tr) => tr.map((q) => [q[0] + s / 2, q[1] + s / 2, q[2]])));
        return t; },
      warn(p) { const s = Number(p.s), w = s - 2 * p.e - 0.3, rc = (Number(p.m) === 8 ? 13.3 : 17.3) / Math.sqrt(3) + 0.15; return rc + 1.2 > w / 2 - 0.5 ? `Tube trop petit pour un écrou M${p.m} : choisis M8 ou un tube plus grand.` : ""; },
      conseils: ["Glisser l'écrou dans la cage hexagonale (il ne tourne pas), enfoncer l'embout, visser le vérin par-dessous.", "PETG 100 % (la charge passe par l'écrou) ; tête en bas, sans support."] },
    { id: "support_serre_joints", titre: "Râtelier mural à serre-joints / outils", cat: "Atelier", mots: "support serre joints ratelier mural rangement outils atelier crochets",
      resume: "Barre murale à doigts : serre-joints, pinces ou ciseaux à bois se suspendent par la tête.",
      params: [num("n", "Nombre de places", 2, 10, 6), num("g", "Largeur d'une fente", 8, 30, 16), num("P", "Profondeur des doigts", 30, 90, 60)],
      mesh(p) { const f = 10, L = p.n * (p.g + f) + f, t = []; t.push(...box(0, 0, 0, L, 40, 6)); for (let i = 0; i <= p.n; i++) t.push(...box(i * (p.g + f), 0, 6, f, 12, p.P), ...box(i * (p.g + f), 0, 6 + p.P - 4, f, 18, 4)); [L * 0.2, L * 0.8].forEach((x) => t.push(...holeCell(x - 6, 22, 0, 12, 6, 2.2, 32))); return t; },
      conseils: ["Imprimé dos à plat, doigts vers le haut, sans support. Si plus long que le plateau : imprimer 2 morceaux.", "PETG, 4 périmètres ; vis Ø 4 dans un tasseau ou cheville."] },
    { id: "mors_mandrin", titre: "Mors doux pour mandrin de tour (garnitures)", cat: "Tournage", mots: "mors doux mandrin tour garnitures machoires serrage piece finie tournage",
      resume: "Garnitures à glisser sur les mors du mandrin pour reprendre une pièce finie sans la marquer.",
      params: [num("w", "Largeur d'un mors", 15, 40, 25), num("h", "Hauteur d'un mors", 15, 50, 30), num("R", "Rayon de la pièce à serrer", 15, 120, 40)],
      mesh(p) { const t = [], e = 3; for (let i = 0; i < 4; i++) { const x = i * (p.w + 10); t.push(...box(x, 0, 0, p.w + 2 * e, p.h, e), ...box(x, 0, e, e, p.h, 8), ...box(x + p.w + e, 0, e, e, p.h, 8)); } return t; },
      conseils: ["TPU de préférence (accroche sans marquer) ; à plat.", "Tenir à vitesse réduite : une pièce en mors doux tient moins qu'en mors métal."] }
  );

  // pochoir : plaque dont les pixels des lettres sont vides ; ponts automatiques pour que les îlots (O, A, B…) tiennent
  function pochoir(t, px, e, m) { const L = norm(t).split(""), cols = Math.max(1, L.length * 6 - 1), rows = 7, tr = [], W = cols * px + 2 * m, H = rows * px + 2 * m;
    const plein = (c, r) => { const i = Math.floor(c / 6), cc = c % 6; if (cc === 5 || i >= L.length) return true; const g = GL[L[i]] || GL[" "], row = g[r]; if (!(row & (16 >> cc))) return true;
      const n = [0, 1, 2, 3, 4].filter((q) => row & (16 >> q)).length; return cc === 2 && (r === 0 || r === 3 || r === 6) && n >= 3; };
    tr.push(...box(0, 0, 0, W, m, e), ...box(0, H - m, 0, W, m, e), ...box(0, m, 0, m, H - 2 * m, e), ...box(W - m, m, 0, m, H - 2 * m, e));
    for (let r = 0; r < rows; r++) { let c = 0; while (c < cols) { if (plein(c, r)) { let c2 = c; while (c2 + 1 < cols && plein(c2 + 1, r)) c2++; tr.push(...box(m + c * px, m + (6 - r) * px, 0, (c2 - c + 1) * px, px, e)); c = c2 + 1; } else c++; } }
    return tr; }
  IT.push(
    { id: "pochoir", titre: "Pochoir de lettres / chiffres (à peindre)", cat: "Petits objets", mots: "pochoir lettres chiffres peinture marquage caisse panneau bombe stencil",
      resume: "Plaque fine découpée de ton texte, avec ponts automatiques : pour peindre un nom, un numéro, une inscription sur caisses, panneaux, sacs.",
      params: [{ id: "txt", label: "Texte", type: "text", def: "ATELIER" }, num("hl", "Hauteur des lettres", 15, 120, 25), num("e", "Épaisseur", 0.6, 2, 0.8, 0.2)],
      mesh(p) { return pochoir(p.txt, p.hl / 7, p.e, Math.max(8, p.hl / 3)); },
      conseils: ["PETG ou PLA, 2 à 4 couches seulement (fin = bords nets).", "Lettres « pixel » : idéal pour un style industriel ; maintenir avec de l'adhésif repositionnable et peindre en tamponnant (bombe à 20 cm).", "Texte long : imprimer en plusieurs pochoirs (plateau de 220 mm)."] },
    { id: "boite_coulissante", titre: "Boîte à couvercle coulissant", cat: "Petits objets", mots: "boite couvercle coulissant rangement plumier petites pieces cadeau",
      resume: "Boîte dont le couvercle glisse dans deux rainures : forets, crayons, petites pièces, cadeau.",
      params: [num("L", "Longueur intérieure", 40, 200, 120), num("l", "Largeur intérieure", 20, 120, 60), num("H", "Hauteur intérieure", 10, 80, 30)],
      mesh(p) { const e = 2, g = 1.6, Lx = p.L + 2 * e, Ly = p.l + 2 * e + 2, Hz = p.H + e + g + 1.2, t = box(0, 0, 0, Lx, Ly, e);
        t.push(...box(0, 0, e, Lx - e, e + 1, Hz - e), ...box(0, Ly - e - 1, e, Lx - e, e + 1, Hz - e), ...box(Lx - e, 0, e, e, Ly, Hz - e), ...box(0, e + 1, e, e, Ly - 2 * e - 2, p.H));
        t.push(...box(0, e + 1, e + p.H - 1.2, Lx - e, 1, 1.2), ...box(0, Ly - e - 2, e + p.H - 1.2, Lx - e, 1, 1.2)); // appuis du couvercle
        t.push(...box(0, e + 1, e + p.H + g + 0.0, Lx - e, 1, Hz - e - p.H - g), ...box(0, Ly - e - 2, e + p.H + g, Lx - e, 1, Hz - e - p.H - g)); // lèvres hautes
        const cw = Ly - 2 * e - 2 - 0.4; t.push(...box(0, Ly + 6, 0, Lx - e - 0.3, cw, g - 0.3), ...box(4, Ly + 6 + cw / 2 - 1, g - 0.3, 6, 2, 1.2)); return t; },
      conseils: ["Boîte et couvercle côte à côte, à plat, sans support.", "Si le couvercle force : poncer ses chants ou le réimprimer à 99 % en largeur dans le trancheur."] }
  );

  IT.push(
    { id: "equerre_tracage", titre: "Équerre de traçage à talon (menuisier)", cat: "Atelier", mots: "equerre tracage menuisier talon 90 45 trace crayon chant",
      resume: "Équerre à talon épais qui s'appuie sur le chant de la planche : tracer à 90° (et à 45° avec le second côté).",
      params: [num("L", "Longueur de la lame", 80, 200, 150), num("T", "Longueur du talon", 60, 150, 90)],
      mesh(p) { const t = box(0, 0, 0, p.T, 14, 14); t.push(...box(0, 14, 0, 6, p.L, 3), ...prism([[6, 14], [6 + p.T * 0.55, 14], [6, 14 + p.T * 0.55]], 0, 3)); return t; },
      conseils: ["PLA, 100 % de remplissage, à plat. VÉRIFIER l'équerrage (retourner l'équerre sur une ligne tracée) : retouche au papier de verre si besoin.", "Le côté biais du renfort donne un 45° de traçage."] },
    { id: "gabarit_aronde", titre: "Gabarit de traçage de queues d'aronde (1:6 / 1:8)", cat: "Atelier", mots: "queue aronde gabarit tracage pente 1:6 1:8 assemblage main dovetail",
      resume: "Plaque à bords inclinés (1:6 bois tendre, 1:8 bois dur) avec talon qui s'accroche au bout de la planche : on trace les queues d'aronde des deux côtés.",
      params: [sel("pente", "Pente", [["6", "1:6 (bois tendre)"], ["8", "1:8 (bois dur)"]], "8"), num("ep", "Épaisseur de planche maxi", 15, 40, 25)],
      mesh(p) { const k = Number(p.pente), h = 50, d = h / k, t = prism([[d, 0], [40 + d, 0], [40 + 2 * d, h], [0, h]], 0, 3); t.push(...box(0, -6, 0, 40 + 2 * d, 6, 3 + p.ep / 2)); return t; },
      conseils: ["Imprimé à plat ; le talon s'accroche au bout de la planche, les deux bords obliques donnent la pente.", "1:6 ≈ 9,5°, 1:8 ≈ 7° : tracer au cutter ou au crayon dur."] },
    { id: "trusquin_crayon", titre: "Trusquin à crayon / marqueur de ligne parallèle", cat: "Atelier", mots: "trusquin tracage parallele ligne crayon chant marquage",
      resume: "Bloc qui glisse le long du chant et guide un crayon à distance réglable : tracer une ligne parallèle au bord.",
      params: [num("d", "Distance maxi du trait", 20, 120, 60), num("c", "Diamètre du crayon", 6, 10, 7.5, 0.5)],
      mesh(p) { const t = box(0, 0, 0, 40, 25, 20); t.push(...box(40, 0, 0, p.d, 25, 6)); for (let x = 50; x < 40 + p.d - 10; x += 10) t.push(...box(x, 0, 6, 1, 25, 0.8)); t.push(...holeCell(40 + p.d - 12, 6, 6, 14, 14, p.c / 2 + 0.2, 32).map((tr) => tr)); return t; },
      conseils: ["PLA ; graduations tous les 10 mm. Le crayon se glisse dans le trou au bout : coller un petit morceau de mousse pour le serrer.", "Pour un trait plus fin : un clou meulé en pointe à la place du crayon."] }
  );

  IT.push(
    { id: "gabarit_charniere", titre: "Gabarit de perçage pour charnières invisibles (Ø 35)", cat: "Atelier", mots: "gabarit charniere invisible cuvette 35 forstner porte meuble percage blum",
      resume: "Gabarit à appuyer sur le chant de la porte : centre la mèche Forstner Ø 35 à la bonne distance du bord (réglable), plus les 2 avant-trous de fixation.",
      params: [num("dist", "Distance bord → bord du trou (garde)", 3, 7, 4, 0.5), num("ep", "Épaisseur de la porte", 16, 22, 18)],
      mesh(p) { const R35 = 35.4 / 2, c = 50, cy = p.dist + R35; const t = holeCell(0, cy - c / 2, 0, c, 12, R35, 72); t.push(...box(0, -6, 0, c, 6 + (cy - c / 2), 12), ...box(0, -6, -p.ep * 0 + 12, c, 6, p.ep * 0 + 10));
        t.push(...holeCell(c, cy - 3 - 10, 0, 20, 12, 1.25, 24), ...box(c, -6, 0, 20, 6 + cy - 13, 12), ...box(c, cy + 7, 0, 20, Math.max(1, c / 2 + cy - (cy + 7)), 12)); return t; },
      conseils: ["PETG 100 % ; la mèche Forstner frotte le plastique : plonger doucement, ou insérer une bague métallique Ø 35/40.", "Talon contre le chant de la porte ; cuvette à 3–5 mm du bord (voir notice de la charnière), profondeur 12–13 mm (butée de profondeur sur la mèche).", "Entraxe vertical : à 100 mm du haut et du bas de la porte."] },
    { id: "gabarit_poignees", titre: "Gabarit de perçage pour poignées (entraxe 96 / 128 / 160…)", cat: "Atelier", mots: "gabarit percage poignee entraxe tiroir porte 96 128 160 centrage",
      resume: "Gabarit à talon qui place les 2 trous de poignée à l'entraxe voulu, centrés sur la façade ou à distance fixe du bord.",
      params: [sel("ent", "Entraxe", [["64", "64"], ["96", "96"], ["128", "128"], ["160", "160"], ["192", "192"], ["256", "256"]], "128"), num("bord", "Distance au bord (talon)", 20, 80, 35)],
      mesh(p) { const E = Number(p.ent), c = 16, t = []; t.push(...holeCell(0, p.bord - c / 2, 0, c, 8, 2.1, 24), ...holeCell(E, p.bord - c / 2, 0, c, 8, 2.1, 24), ...box(c, p.bord - c / 2, 0, E - c, c, 8)); t.push(...box(0, -6, 0, E + c, 6 + p.bord - c / 2, 8), ...box(0, -6, 8, E + c, 6, 10)); t.push(...box(E / 2 + c / 2 - 0.5, p.bord + c / 2, 0, 1, 6, 8)); return t; },
      conseils: ["Trous Ø 4,2 : mèche Ø 4 pour vis M4 de poignée ; repère du milieu pour centrer sur la façade.", "Talon contre le bord haut du tiroir ; percer du côté façade, une chute en dessous (pas d'éclat)."] }
  );

  IT.push(
    { id: "coin_protection", titre: "Coins de protection de meubles (enfants)", cat: "Maison", mots: "coin protection meuble enfant bebe angle table securite choc",
      resume: "Capuchons d'angle arrondis à coller sur les coins de table ou de meuble.",
      params: [num("e", "Épaisseur du plateau", 15, 45, 25), num("n", "Nombre", 1, 8, 4)],
      mesh(p) { const t = [], a = 30, w = 3; for (let i = 0; i < p.n; i++) { const x = i * (a + 10); t.push(...box(x, 0, 0, a, a, w), ...box(x, 0, w, a, w, p.e), ...box(x, w, w, w, a - w, p.e), ...box(x, 0, p.e + w, a, a, w), ...revolve([[0, 0], [6, 0], [6, p.e + 2 * w], [0, p.e + 2 * w]], x + 4, 4, 32)); } return t; },
      conseils: ["TPU (souple, amortit) ou PETG ; collage à l'adhésif double face transparent.", "Imprimer côté ouvert vers le haut, sans support."] },
    { id: "cales_niveau", titre: "Cales de niveau / de calage (lot)", cat: "Atelier", mots: "cale niveau calage biseau meuble bancal empilable plinthe",
      resume: "Cales biseautées et cales plates de 1, 2, 3 et 5 mm, empilables par tenons : pour caler un meuble, une porte ou un plan.",
      params: [num("l", "Largeur", 15, 40, 25), num("L", "Longueur", 40, 120, 70), num("n", "Lots", 1, 4, 1)],
      mesh(p) { const t = []; for (let j = 0; j < p.n; j++) { const y0 = j * (p.l * 5 + 30); [1, 2, 3, 5].forEach((h, i) => t.push(...box(0, y0 + i * (p.l + 5), 0, p.L, p.l, h))); const yb = y0 + 4 * (p.l + 5);
        t.push(...prism([[0, 0], [p.L, 0], [p.L, 8], [0, 1]].map(([x, z]) => [x, z]), 0, p.l).map((tr) => tr.map((q) => [q[0], yb + q[2], q[1]])).map((tr) => [tr[0], tr[2], tr[1]])); } return t; },
      conseils: ["PETG ou PLA 100 % (elles supportent du poids). Biseau : glisser jusqu'au calage puis couper l'excédent au cutter."] },
    { id: "passe_fils", titre: "Passe-fils / guides de câbles à coller", cat: "Électronique", mots: "passe fil cable guide clip adhesif bureau rangement cable management",
      resume: "Petits guides en U à coller sous un bureau ou le long d'un meuble pour faire courir les câbles.",
      params: [num("d", "Diamètre de câble (ou faisceau)", 3, 20, 6), num("n", "Nombre", 1, 20, 8)],
      mesh(p) { const t = [], w = p.d + 4, h = p.d + 2, e = 1.6; for (let i = 0; i < p.n; i++) { const x = (i % 5) * (w + 14), y = Math.floor(i / 5) * 18; t.push(...box(x, y, 0, w + 10, 12, e), ...box(x + 5, y, e, e, 12, h), ...box(x + 5 + w - e, y, e, e, 12, h * 0.8), ...box(x + 5, y, e + h, w * 0.65, 12, e)); } return t; },
      conseils: ["PETG ; base collée avec de l'adhésif double face mousse (3M VHB).", "L'ouverture latérale permet de clipser le câble sans le débrancher."] }
  );

  IT.push(
    { id: "support_guitare_mural", titre: "Support mural de guitare (fourche)", cat: "Maison", mots: "support guitare mural fourche crochet instrument ukulele basse",
      resume: "Fourche à visser au mur qui tient la guitare par la tête ; écartement réglable (guitare, basse, ukulélé).",
      params: [num("ec", "Écartement de la fourche (manche)", 30, 60, 42), num("P", "Avancée", 50, 110, 80)],
      mesh(p) { const t = [], w = 50, H = 90, e = 6, b = 12; t.push(...box(0, 0, 0, w, H - 30, e), ...holeCell(w / 2 - 10, H - 30, 0, 20, e, 2.2, 32), ...box(0, H - 30, 0, w / 2 - 10, 20, e), ...box(w / 2 + 10, H - 30, 0, w / 2 - 10, 20, e), ...box(0, H - 10, 0, w, 10, e)); const x1 = w / 2 - p.ec / 2 - b, x2 = w / 2 + p.ec / 2; [x1, x2].forEach((x) => t.push(...box(x, 10, e, b, 14, p.P), ...box(x, 10, e + p.P - 4, b, 22, 6))); return t; },
      conseils: ["PETG, 5 périmètres, 40 % : il porte tout le poids de l'instrument. Coller de la mousse ou du feutre sur les doigts (vernis nitro fragile).", "Vis Ø 4,5 dans une cheville adaptée ou un tasseau."] },
    { id: "accroche_casque", titre: "Accroche-casque sous bureau", cat: "Électronique", mots: "accroche casque support sous bureau crochet audio gaming",
      resume: "Crochet à visser ou coller sous le plateau du bureau pour suspendre un casque audio.",
      params: [num("l", "Largeur de l'arceau", 25, 60, 40), num("P", "Profondeur sous le plateau", 40, 90, 60)],
      mesh(p) { const e = 5, t = box(0, 0, 0, p.l + 20, 18, e); t.push(...box(0, 28, 0, p.l + 20, 22, e), ...box(10, 18, 0, p.l, 10, e), ...holeCell(0, 18, 0, 10, e, 1.8, 16), ...holeCell(p.l + 10, 18, 0, 10, e, 1.8, 16)); t.push(...box(10, 18, e, p.l, 14, p.P), ...box(10, 18, e + p.P - 4, p.l, 30, 8), ...box(10, 44, e + p.P - 4, p.l, 6, 14)); return t; },
      conseils: ["PETG ; à plat (platine sur le plateau d'impression). 2 vis 3,5 × 16 ou adhésif VHB.", "Courbe intérieure à garnir de feutre pour ne pas marquer l'arceau."] },
    { id: "organiseur_tiroir", titre: "Organiseur de tiroir modulable (bacs emboîtables)", cat: "Maison", mots: "organiseur tiroir bac modulable rangement couverts bureau gridfinity",
      resume: "Petits bacs aux dimensions multiples de 42 mm qui se juxtaposent pour remplir n'importe quel tiroir.",
      params: [num("nx", "Largeur (× 42 mm)", 1, 5, 2), num("ny", "Profondeur (× 42 mm)", 1, 5, 1), num("H", "Hauteur", 20, 80, 42)],
      mesh(p) { const L = p.nx * 42 - 0.5, l = p.ny * 42 - 0.5, e = 1.6, r = 3, t = box(0, 0, 0, L, l, 1.2); t.push(...box(0, 0, 0, L, e, p.H), ...box(0, l - e, 0, L, e, p.H), ...box(0, e, 0, e, l - 2 * e, p.H), ...box(L - e, e, 0, e, l - 2 * e, p.H)); return t; },
      conseils: ["PLA, 2 périmètres, fond 3 couches. Les bacs se juxtaposent au pas de 42 mm : mesurer le tiroir et combiner.", "Imprimer plusieurs tailles d'un coup (1×1, 1×2, 2×2) pour remplir les vides."] }
  );

  // vis sans fin (hélice à section rectangulaire balayée autour d'un moyeu) pour distributeur de croquettes
  function helice(rIn, R, pas, z0, z1, th, seg) {
    const tours = (z1 - z0 - th) / pas, n = Math.max(8, Math.ceil(tours * seg)), t = [], P = (r, i, dz) => { const a = PI2 * tours * i / n; return [r * Math.cos(a), r * Math.sin(a), z0 + (z1 - z0 - th) * i / n + dz]; };
    const C = [[rIn, 0], [R, 0], [R, th], [rIn, th]];
    for (let i = 0; i < n; i++) for (let j = 0; j < 4; j++) { const c1 = C[j], c2 = C[(j + 1) % 4], a = P(c1[0], i, c1[1]), b = P(c1[0], i + 1, c1[1]), c = P(c2[0], i + 1, c2[1]), d = P(c2[0], i, c2[1]); t.push([a, b, d], [b, c, d]); }
    const q0 = C.map((c) => P(c[0], 0, c[1])), q1 = C.map((c) => P(c[0], n, c[1]));
    t.push([q0[0], q0[2], q0[1]], [q0[0], q0[3], q0[2]], [q1[0], q1[1], q1[2]], [q1[0], q1[2], q1[3]]); return t;
  }
  IT.push(
    { id: "vis_croquettes", titre: "Vis sans fin pour distributeur de croquettes", cat: "Électronique", mots: "vis sans fin helice distributeur croquettes chat chien nourrisseur doseur moteur pas a pas nema17 tube pvc",
      resume: "Vis doseuse à moyeu percé pour l'axe Ø 5 à méplat d'un moteur NEMA 17, avec pion de palier : tourne dans un tube PVC (Ø 40 → vis Ø 34, Ø 50 → vis Ø 44). ≈ 5 g de croquettes par tour pour Ø 34 au pas de 24.",
      params: [sel("tube", "Tube PVC (Ø extérieur)", [["32", "Ø 32 (int. 28) → vis Ø 26"], ["40", "Ø 40 (int. 36) → vis Ø 34"], ["50", "Ø 50 (int. 46) → vis Ø 44"]], "40"), num("pas", "Pas (avance par tour)", 15, 40, 24), num("L", "Longueur de la vis", 60, 220, 150, 5), num("ep", "Épaisseur des spires", 1.6, 4, 2.4, 0.1)],
      mesh(p) { const D = Number(p.tube) - 6, R = D / 2, rh = 6, t = tube(0, 0, 0, 2.6, rh, 25, 48);
        t.push(...box(2.05, -2.2, 0, 0.75, 4.4, 25)); // méplat de l'axe moteur (Ø 5, plat à 4,5)
        t.push(...cyl(0, 0, 25, rh, p.L - 25, 48), ...cyl(0, 0, p.L, 3, 10, 32), ...helice(rh - 0.6, R, p.pas, 4, p.L - 2, p.ep, 72)); return t; },
      conseils: ["PETG (moins cassant que le PLA, supporte mieux le frottement) ; 4 périmètres, remplissage 30 %, couche 0,2 mm.", "Imprimer debout, côté moteur en bas ; supports arborescents (« tree ») sous les spires, ou un angle de pas plus raide (pas ≥ 30) pour s'en passer.", "Ébarber les spires au cutter et au papier de verre : la vis doit tourner librement dans le tube (jeu ≈ 1 mm au rayon).", "Le pion Ø 6 tourne dans le bouchon du tube percé Ø 6,5 ; si l'axe du moteur flotte dans le moyeu, une goutte de colle cyanoacrylate.", "Plastique d'impression non certifié alimentaire : croquettes sèches seulement, lavage à l'eau tiède (pas de lave-vaisselle)."] });
  IT.push(
    { id: "nid_abeille", titre: "Panneau mural nid d'abeille (rangement modulaire)", cat: "Atelier", mots: "nid abeille honeycomb hexagone mural rangement modulaire panneau atelier outils organisateur multiboard",
      resume: "Grille d'alvéoles hexagonales à visser au mur : on y glisse outils, bombes, tournevis, bobines de fil, ou des supports imprimés. Les panneaux se mettent bout à bout (idée très populaire sur Printables et MakerWorld).",
      params: [num("F", "Alvéole (entre plats)", 20, 70, 40), num("ep", "Paroi", 1.2, 3, 1.8, 0.1), num("prof", "Profondeur", 8, 60, 20), num("nx", "Colonnes", 2, 8, 5), num("ny", "Rangées", 2, 8, 4)],
      mesh(p) { const Fo = p.F + 2 * p.ep, Ro = Fo / Math.sqrt(3), Ri = p.F / Math.sqrt(3), t = [];
        for (let i = 0; i < p.nx; i++) for (let j = 0; j < p.ny; j++) { const cx = Ro + i * 1.5 * Ro, cy = Fo / 2 + j * Fo + (i % 2 ? Fo / 2 : 0); t.push(...tube(cx, cy, 0, Ri, Ro, p.prof, 6)); }
        return t; },
      conseils: ["PETG (ou PLA à l'intérieur), 3 périmètres, remplissage 15 % ; à plat, sans support.", "Fixation : une vis à tête large + rondelle au fond de quelques alvéoles (une sur quatre), chevilles adaptées au mur.", "Alvéole 40 mm : bombes, tournevis, limes ; 60 mm : bouteilles, pots de colle. Plusieurs panneaux côte à côte en décalant d'une demi-alvéole."] },
    { id: "guide_verrou_chatiere", titre: "Guide de verrou pour chatière (pion Ø 3 mm)", cat: "Électronique", mots: "chatiere verrou guide pion servo chat porte animal",
      resume: "Petit bloc percé qui guide le pion inox du verrou motorisé de la chatière programmable (montage électronique « Chatière programmable »), avec une semelle à coller sur le cadre.",
      params: [num("d", "Ø du pion", 2, 5, 3, 0.5), num("L", "Longueur du guide", 10, 30, 16), num("sem", "Largeur de la semelle", 14, 30, 20)],
      mesh(p) { const c = 9, r = p.d / 2 + 0.2, t = mv(rotX(holeCell(0, 0, 0, c, p.L, r, 32), -90), 0, 0, c + 2); t.push(...box(-(p.sem - c) / 2, 0, 0, p.sem, p.L, 2)); return t; },
      conseils: ["PETG ; imprimer semelle en bas (comme exporté), sans support.", "Le pion doit glisser librement : sinon agrandir le Ø de 0,2 mm.", "Coller la semelle à l'époxy sur le cadre de la chatière, sous le battant, côté intérieur (verrou d'entrée) et côté extérieur (verrou de sortie)."] });
  IT.push(
    { id: "poignee_arc", titre: "Poignée de tiroir en arc (design)", cat: "Maison", mots: "poignee arc courbe design tiroir porte meuble entraxe",
      resume: "Poignée courbe à 2 pieds, entraxe 64 à 160 mm, section ronde : plus douce à la main qu'une barre.",
      params: [sel("ent", "Entraxe", [["64", "64"], ["96", "96"], ["128", "128"], ["160", "160"]], "96"), num("h", "Hauteur de l'arc", 15, 40, 25), num("d", "Épaisseur", 6, 14, 9)],
      mesh(p) { const E = Number(p.ent), n = 16, t = []; const Rr = (E * E / 4 + p.h * p.h) / (2 * p.h), a0 = Math.asin(E / 2 / Rr);
        for (let i = 0; i < n; i++) { const a1 = -a0 + 2 * a0 * i / n, a2 = -a0 + 2 * a0 * (i + 1) / n, x1 = E / 2 + Rr * Math.sin(a1), z1 = Rr * Math.cos(a1) - (Rr - p.h), x2 = E / 2 + Rr * Math.sin(a2), z2 = Rr * Math.cos(a2) - (Rr - p.h), len = Math.hypot(x2 - x1, z2 - z1) + 0.6, ang = Math.atan2(z2 - z1, x2 - x1);
          const seg = box(-0.3, -p.d / 2, -p.d / 2, len, p.d, p.d).map((tr) => tr.map(([x, y, z]) => [x1 + x * Math.cos(ang) - z * Math.sin(ang), y, z1 + x * Math.sin(ang) + z * Math.cos(ang) + p.d / 2])); t.push(...seg); }
        [0, E].forEach((x) => t.push(...tube(x, 0, 0, 1.7, p.d / 2 + 1, p.d / 2 + 2, 32))); return t; },
      conseils: ["Imprimer couchée sur le côté (dans le trancheur : rotation 90°) pour que les couches suivent l'arc : beaucoup plus solide.", "PETG ou PLA+ ; vis M4 dans les pieds (Ø 3,4)."] },
    { id: "bouchon_tasseau", titre: "Bouchons / embouts de tasseaux et de planches", cat: "Maison", mots: "bouchon embout tasseau planche bout protection pied finition",
      resume: "Embout qui coiffe le bout d'un tasseau ou d'une planche (pied d'étagère, bout de lame, protection du sol).",
      params: [num("a", "Largeur du bois", 20, 145, 45), num("b", "Épaisseur du bois", 10, 70, 45), num("h", "Profondeur d'emboîtement", 8, 30, 15)],
      mesh(p) { const e = 2, A = p.a + 0.4 + 2 * e, B = p.b + 0.4 + 2 * e, t = box(0, 0, 0, A, B, 3); t.push(...box(0, 0, 3, A, e, p.h), ...box(0, B - e, 3, A, e, p.h), ...box(0, e, 3, e, B - 2 * e, p.h), ...box(A - e, e, 3, e, B - 2 * e, p.h)); return t; },
      conseils: ["TPU pour des patins silencieux sous des pieds ; PETG pour un embout de finition. Coller au mastic-colle si besoin."] }
  );

  IT.push(
    { id: "support_fraises", titre: "Support de fraises de défonceuse", cat: "Atelier", mots: "support fraises defonceuse rangement queue 6 8 12 6.35 rack",
      resume: "Bloc de rangement pour fraises de défonceuse, trous calibrés pour queues de 6, 6,35 (1/4\"), 8 ou 12 mm.",
      params: [sel("q", "Queue des fraises", [["6", "6 mm"], ["6.35", "6,35 mm (1/4\")"], ["8", "8 mm"], ["12", "12 mm"]], "8"), num("n", "Nombre de fraises", 3, 24, 12), num("col", "Colonnes", 2, 6, 4)],
      mesh(p) { const d = Number(p.q) + 0.4, c = Math.max(28, d + 20), t = []; for (let i = 0; i < p.n; i++) { const x = (i % p.col) * c, y = Math.floor(i / p.col) * c; t.push(...holeCell(x, y, 3, c, 22, d / 2, 40), ...box(x, y, 0, c, c, 3)); } return t; },
      conseils: ["PLA ; espacement de 28 mm mini pour que les fraises ne se touchent pas.", "Étiqueter chaque trou (profil de la fraise) au marqueur."] },
    { id: "reducteur_aspiration", titre: "Réducteur / raccord d'aspiration (aspirateur ↔ machine)", cat: "Atelier", mots: "raccord aspiration reducteur aspirateur tuyau sortie copeaux scie ponceuse adaptateur",
      resume: "Raccord conique entre le tuyau de l'aspirateur et la buse d'une machine (scie, ponceuse, défonceuse) : diamètres au choix.",
      params: [num("d1", "Diamètre côté aspirateur (intérieur ou extérieur, au réglet)", 25, 100, 35), num("d2", "Diamètre côté machine", 20, 100, 58), sel("sens", "Emboîtement côté machine", [["ext", "Le raccord entre DANS la buse"], ["int", "Le raccord passe SUR la buse"]], "int")],
      mesh(p) { const e = 2.4, L = 30, cone = 25, r1 = p.d1 / 2, r2 = p.d2 / 2 + (p.sens === "int" ? 0.3 : -0.3);
        const ri2 = p.sens === "int" ? r2 : r2 - e, re2 = ri2 + e;
        return revolve([[r1 - e, 0], [r1 + 0.01, 0], [r1 + 0.01, L], [re2, L + cone], [re2, 2 * L + cone], [ri2, 2 * L + cone], [ri2, L + cone], [r1 - e, L]], 0, 0, 96); },
      conseils: ["PETG (souple et solide) ; imprimer debout, côté le plus large en bas si possible.", "Mesurer le diamètre au pied à coulisse : intérieur de la buse si le raccord entre dedans, extérieur s'il passe dessus. Un tour de ruban adhésif pour ajuster."] },
    { id: "butee_profondeur", titre: "Butée de profondeur de perçage (bague)", cat: "Atelier", mots: "butee profondeur percage bague meche stop tourillon cheville",
      resume: "Bague à glisser sur la mèche : elle s'arrête sur la pièce à la profondeur voulue (tourillons, chevilles, avant-trous).",
      params: [num("d", "Diamètre de la mèche", 3, 12, 8, 0.5), num("h", "Hauteur de la bague", 8, 30, 15), num("n", "Nombre", 1, 6, 2)],
      mesh(p) { const t = []; for (let i = 0; i < p.n; i++) t.push(...tube(i * (p.d + 14), 0, 0, p.d / 2 - 0.05, p.d / 2 + 5, p.h, 48)); return t; },
      conseils: ["TPU (serre la mèche par friction, ne glisse pas) ; régler en poussant la bague à la profondeur voulue + épaisseur de la bague.", "Le trou est volontairement 0,1 mm plus petit que la mèche."] }
  );

  IT.push(
    { id: "roue_tiroir", titre: "Roulette / galet de tiroir (réparation)", cat: "Maison", mots: "roulette galet tiroir coulisse reparation roue axe meuble",
      resume: "Galet de remplacement pour coulisse ou tiroir à roulettes : diamètres et axe à la cote de l'ancien.",
      params: [num("D", "Diamètre de la roue", 10, 50, 22), num("l", "Largeur de la roue", 4, 20, 8), num("a", "Diamètre de l'axe", 2, 10, 4, 0.5), sel("bord", "Profil", [["plat", "Plat"], ["gorge", "À gorge (rail rond)"], ["epaule", "Avec épaulement (guidage)"]], "plat")],
      mesh(p) { const R = p.D / 2, ri = p.a / 2 + 0.15, l = p.l; let prof;
        if (p.bord === "gorge") prof = [[ri, 0], [R, 0], [R, l * 0.3], [R - Math.min(2, R * 0.15), l / 2], [R, l * 0.7], [R, l], [ri, l]];
        else if (p.bord === "epaule") prof = [[ri, 0], [R + 2, 0], [R + 2, 1.2], [R, 1.2], [R, l], [ri, l]];
        else prof = [[ri, 0], [R, 0], [R, l], [ri, l]];
        return revolve(prof, 0, 0, 72); },
      conseils: ["PETG ou nylon pour l'usure ; POM (Delrin) si tu as accès à l'usinage, sinon TPU pour un galet silencieux.", "Mesurer l'ancien galet au pied à coulisse ; jeu de 0,3 mm prévu sur l'axe (il tourne librement)."] },
    { id: "patin_glisseur", titre: "Patins glisseurs à visser (pieds de meuble)", cat: "Maison", mots: "patin glisseur pied meuble chaise glisse parquet visser feutre",
      resume: "Patins ronds bombés à visser sous les pieds : le meuble glisse sans rayer le sol (coller un feutre dessous pour le parquet).",
      params: [num("D", "Diamètre", 15, 50, 25), num("n", "Nombre", 1, 12, 4)],
      mesh(p) { const R = p.D / 2, t = []; for (let i = 0; i < p.n; i++) t.push(...revolve([[1.8, 0], [R * 0.7, 0], [R, 1.5], [R, 4], [3.5, 4], [3.5, 2.5], [1.8, 2.5]], (i % 4) * (p.D + 4), Math.floor(i / 4) * (p.D + 4), 64)); return t; },
      conseils: ["PETG ou TPU ; vis à tête fraisée Ø 3,5 (le lamage est prévu).", "Sur parquet : coller une pastille de feutre sous le patin."] },
    { id: "cache_vis", titre: "Cache-vis / bouchons de trous (lot)", cat: "Maison", mots: "cache vis bouchon trou cache tete vis meuble finition kreg",
      resume: "Petits bouchons à enfoncer dans les avant-trous ou sur les têtes de vis : finition propre, couleur au choix du filament.",
      params: [sel("type", "Type", [["trou", "Bouchon de trou (à enfoncer)"], ["tete", "Cache-tête de vis (à clipser)"]], "trou"), num("d", "Diamètre du trou / de la tête", 5, 15, 10, 0.5), num("n", "Nombre", 1, 40, 20)],
      mesh(p) { const r = p.d / 2, t = []; for (let i = 0; i < p.n; i++) { const x = (i % 8) * (p.d + 6), y = Math.floor(i / 8) * (p.d + 6); t.push(...(p.type === "trou" ? revolve([[0, 0], [r + 1.5, 0], [r + 1.5, 1.2], [r - 0.1, 1.2], [r - 0.1, 7], [r - 0.6, 7.5], [0, 7.5]], x, y, 40) : revolve([[0, 0], [r + 1.5, 0], [r + 1.5, 1.5], [r + 0.1, 1.5], [r + 0.1, 3.5], [r - 0.8, 3.5], [r - 0.8, 1.5], [0, 1.5]], x, y, 40))); } return t; },
      conseils: ["PLA de la couleur du meuble (ou bois-filament) ; à plat, tête en bas.", "Trou de Kreg (Ø 9,5) : choisir 9,5 mm en bouchon de trou."] }
  );


  // ---------- abri de sonde à assiettes inclinées : pièces et montage ----------
  // Imprimé tel quel (dessous plat sur le plateau, pente vers le haut) : le dessus de chaque assiette descend vers le bord
  // pour que l'eau s'écoule dehors ; 3 colonnes percées au bord portent l'étage du dessus et guident les tiges filetées.
  function abriGeo(p) {
    // pente ramenée si l'assiette toucherait l'étage du dessus près du centre (4 mm d'air au minimum)
    const R = p.d / 2, ri = Math.max(18, R - 30), tE = 2, pas = tE + p.h, ta = Math.min(Math.tan(p.a * Math.PI / 180), (pas - 4 - tE) / (R - ri)), rv = p.v / 2 + 0.2;
    return { R, ri, tE, ta, rv, re: rv + 3.3, rc: R + rv + 0.6, pas, tI: tE + (R - ri) * ta, aReel: Math.atan(ta) * 180 / Math.PI, angs: [0, 1, 2].map((i) => Math.PI / 2 + i * PI2 / 3) };
  }
  function abriPiece(p, type, z0) {
    const g = abriGeo(p), z = z0 || 0, t = [], col = (hh) => g.angs.forEach((an) => t.push(...tube(g.rc * Math.cos(an), g.rc * Math.sin(an), z, g.rv, g.re, hh, 36)));
    if (type === "entretoise") { if (z0 == null) { for (let i = 0; i < 3; i++) t.push(...tube((i - 1) * (2 * g.re + 4), 0, 0, g.rv, g.re, g.pas, 36)); } else col(g.pas); return t; }
    if (type === "chapeau") { t.push(...revolve([[0, z], [g.R, z], [g.R, z + g.tE], [0, z + g.tE + g.R * g.ta]], 0, 0, 96)); col(g.tE + 2); return t; }
    t.push(...revolve([[g.ri, z], [g.R, z], [g.R, z + g.tE], [g.ri, z + g.tI]], 0, 0, 96)); col(g.pas); return t;
  }
  function abriMontage(p) {
    const g = abriGeo(p), N = 6, B = 22, haut = g.pas * (N + 1) + g.tE + 2, parts = [], pt = (nom, c, tris) => parts.push({ nom, c, tris });
    const L = g.rc + g.re + 22, hexa = (x, y, z) => prism([0, 1, 2, 3, 4, 5].map((i) => [x + (p.v * 0.9 + 0.4) * Math.cos(Math.PI / 3 * i + Math.PI / 6), y + (p.v * 0.9 + 0.4) * Math.sin(Math.PI / 3 * i + Math.PI / 6)]), z, p.v * 0.8);
    pt("Planchette (support en bois)", "#dcc195", box(-L, -L, -B, 2 * L, 2 * L, B));
    pt("Entretoises", "#f4f3ef", abriPiece(p, "entretoise", 0));
    for (let k = 1; k <= N; k++) pt("Étage " + k, "#f4f3ef", abriPiece(p, "anneau", g.pas * k));
    pt("Chapeau", "#f4f3ef", abriPiece(p, "chapeau", g.pas * (N + 1)));
    const tg = [], ec = [];
    g.angs.forEach((an) => { const x = g.rc * Math.cos(an), y = g.rc * Math.sin(an); tg.push(...cyl(x, y, -B - p.v * 1.4, p.v / 2, haut + B + p.v * 3, 20));
      ec.push(...tube(x, y, haut, g.rv, g.rv + 2.6, 0.8, 32), ...hexa(x, y, haut + 0.8), ...tube(x, y, -B - 0.8, g.rv, g.rv + 2.6, 0.8, 32), ...hexa(x, y, -B - 0.8 - p.v * 0.8)); });
    pt("Tiges filetées", "#9aa4ad", tg); pt("Écrous et rondelles", "#7d8791", ec);
    const m = g.pas * (N + 2) / 2, prof = [[0, m - 25], [3, m - 25], [3, m + 22]];
    for (let i = 1; i < 8; i++) { const th = i / 8 * Math.PI / 2; prof.push([3 * Math.cos(th), m + 22 + 3 * Math.sin(th)]); }
    prof.push([0, m + 25]);
    pt("Sonde (tube inox au centre)", "#cfd6dc", revolve(prof, 0, 0, 32));
    pt("Câble de la sonde (entre par-dessous)", "#2f353a", cyl(0, 0, m - 39, 3.4, 14, 24).concat(cyl(0, 0, -B - 45, 2, m - 39 + B + 45, 16)));
    const steps = [["La planchette, percée au milieu pour le câble", ["Planchette (support en bois)"]], ["Les 3 entretoises sur la planchette", ["Entretoises"]], ["L'étage du bas sur les entretoises, pente vers le haut", ["Étage 1"]],
      ["Les autres étages, sans les retourner : les colonnes portent l'étage du dessus", ["Étage 2", "Étage 3", "Étage 4", "Étage 5", "Étage 6"]], ["Le chapeau tout en haut", ["Chapeau"]],
      ["Les 3 tiges filetées dans les colonnes, écrou et rondelle aux deux bouts", ["Tiges filetées", "Écrous et rondelles"]], ["La sonde au centre : son câble passe par le trou de la planchette", ["Sonde (tube inox au centre)", "Câble de la sonde (entre par-dessous)"]]];
    return { parts, steps, haut: haut + B };
  }

  // ---------- autonomie : eau, météo, arrosage ----------
  IT.push(
    { id: "abri_sonde", titre: "Abri de sonde météo à assiettes (anti-rayonnement)", cat: "Jardin", mots: "abri sonde capteur meteo dht22 bme280 ds18b20 temperature stevenson anti rayonnement coupelles assiettes serre ventile soleil",
      resume: "Assiettes blanches empilées avec un espace entre chacune : elles font de l'ombre à la sonde, la pluie s'écoule sur leur pente et l'air passe. Mesures justes au jardin ou dans la serre.",
      params: [sel("type", "Pièce", [["anneau", "Étage (à imprimer 4 à 8 fois)"], ["chapeau", "Chapeau plein (le dessus, 1 fois)"], ["entretoise", "3 entretoises (sous l'étage du bas)"]], "anneau"), num("d", "Diamètre", 80, 140, 110), num("h", "Écart entre étages (au bord)", 10, 25, 15), num("a", "Pente du dessus (écoulement de l'eau)", 5, 20, 10), num("v", "Diamètre des tiges filetées", 3, 6, 4)],
      mesh: (p) => abriPiece(p, p.type),
      montage: (p) => abriMontage(p),
      warn: (p) => { const g = abriGeo(p), f = (x) => x.toFixed(1).replace(".", ",").replace(",0", "");
        return [2 * g.ri < 40 ? `Passage central étroit (Ø ${Math.round(2 * g.ri)} mm) : vérifier que la sonde passe (DS18B20 Ø 6 mm, DHT22 ≈ 25 × 15 mm).` : "",
          g.aReel < p.a - 0.05 ? `Pente ramenée à ${f(g.aReel)}° : avec cet écart, l'assiette toucherait l'étage du dessus près du centre. Pour garder ${p.a}°, augmenter l'écart.` : g.pas - g.tI < 6 ? `Près du centre, il ne reste que ${f(g.pas - g.tI)} mm entre deux étages : l'air passe mal. Augmenter l'écart ou réduire la pente.` : ""].filter(Boolean).join(" "); },
      reg: [["Matière", "PETG ou ASA, blanc (le PLA ramollit au soleil)"], ["À imprimer", "6 étages (4 à 8), 1 chapeau, 1 jeu de 3 entretoises"], ["Buse", "0,4 mm"], ["Hauteur de couche", "0,2 mm"], ["Parois", "3 périmètres, 4 couches dessus et dessous"], ["Remplissage", "20 % (gyroïde ou grille)"], ["Supports", "aucun : chaque pièce s'imprime à plat, telle quelle"], ["Températures", "PETG : buse 230 à 245 °C, plateau 70 à 85 °C, ventilation 30 à 50 %. ASA : buse 240 à 260 °C, plateau 90 à 110 °C, peu de ventilation, imprimante fermée si possible, bordure de 5 mm"]],
      conseils: ["Imprimer à plat, tel quel : pente et colonnes vers le haut, sans support. Rien à retourner.", "Montage : planchette, 3 entretoises, puis les étages empilés (les colonnes de chaque étage portent l'étage du dessus), puis le chapeau. 3 tiges filetées traversent les colonnes ; écrou et rondelle sous la planchette et sur le chapeau. Bouton « Voir le montage » pour le pas à pas.", "Sonde au centre, entrée par-dessous (trou de 5 mm au milieu de la planchette). Abri à 1,5 m du sol, au-dessus de l'herbe, loin des murs."] },
    { id: "support_ultrason", titre: "Support de capteur à ultrasons pour cuve (JSN-SR04T)", cat: "Jardin", mots: "support capteur ultrason jsn-sr04t cuve niveau eau recuperateur couvercle ibc",
      resume: "Platine à visser sous le couvercle ou sur le dessus de la cuve : tient la sonde étanche bien verticale, avec un collier de maintien.",
      params: [num("d", "Diamètre de la sonde", 18, 30, 22.5, 0.5), num("e", "Épaisseur de la platine", 3, 8, 4), num("v", "Diamètre des vis", 3, 6, 4, 0.5)],
      mesh(p) { const c = 30, t = [], rs = p.v / 2 + 0.2, rd = p.d / 2 + 0.2;
        for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { const x = i * c, y = j * c;
          if (i === 1 && j === 1) t.push(...holeCell(x, y, 0, c, p.e, rd, 64));
          else if (i !== 1 && j !== 1) t.push(...holeCell(x, y, 0, c, p.e, rs, 24));
          else t.push(...box(x, y, 0, c, c, p.e)); }
        t.push(...tube(45, 45, p.e, rd, rd + 2.5, 12, 64));
        return t; },
      warn: (p) => p.d > 26 ? "Sonde de plus de 26 mm : le collier touche presque le bord de la case centrale ; vérifier l'aperçu." : "",
      conseils: ["PETG ou ASA (humidité, soleil) ; à plat, collier vers le haut.", "Percer le couvercle au diamètre de la sonde, visser la platine dessus, sonde à 25 cm minimum au-dessus du niveau maxi de l'eau (zone aveugle).", "Joint silicone autour de la sonde si la cuve est dehors."] },
    { id: "piquet_goutte", titre: "Piquets / cavaliers pour tuyau goutte-à-goutte (lot)", cat: "Jardin", mots: "piquet cavalier tuyau goutte a goutte arrosage 16 mm micro irrigation crochet sol",
      resume: "Piquets à crochet qui plaquent le tuyau de goutte-à-goutte au sol (16 ou 20 mm) : il ne bouge plus et les goutteurs restent au pied des plantes.",
      params: [num("t", "Diamètre du tuyau", 8, 25, 16), num("L", "Longueur du piquet", 80, 200, 120), num("n", "Nombre", 1, 20, 10)],
      mesh(p) { const t = [], w = p.t + 12;
        for (let i = 0; i < p.n; i++) { const ox = (i % 5) * (w + 6), oy = Math.floor(i / 5) * (p.L + 12);
          t.push(...prism([[ox, oy + 10], [ox + 2.5, oy], [ox + 5, oy + 10]], 0, 4));
          t.push(...box(ox, oy + 10, 0, 5, p.L - 10, 4), ...box(ox, oy + p.L, 0, w, 5, 4), ...box(ox + w - 5, oy + p.L - p.t * 0.7, 0, 5, p.t * 0.7, 4)); }
        return t; },
      conseils: ["PETG ou ASA (dehors toute l'année) ; à plat, sans support.", "Un piquet tous les 1 à 1,5 m, et à chaque changement de direction.", "Crochet ouvert : le tuyau se clipse par dessous, on peut le déplacer sans arracher le piquet."] }
  );

  // douille carrée creuse (pour emboîter un tasseau) le long d'un axe
  function douille(ax, a, b, L, e) { const A = a + 0.4, B = b + 0.4, t = []; const w = (x, y, z, dx, dy, dz) => t.push(...box(x, y, z, dx, dy, dz));
    // repère local : axe z, section A × B centrée
    w(-A / 2 - e, -B / 2 - e, 0, A + 2 * e, e, L); w(-A / 2 - e, B / 2, 0, A + 2 * e, e, L); w(-A / 2 - e, -B / 2, 0, e, B, L); w(A / 2, -B / 2, 0, e, B, L);
    return t.map((tr) => { const m = tr.map(([x, y, z]) => ax === "x" ? [z, y, x] : ax === "y" ? [x, z, y] : [x, y, z]); return ax === "z" ? m : [m[0], m[2], m[1]]; }); }
  IT.push(
    { id: "connecteur_tasseau", titre: "Connecteurs d'angle pour tasseaux (étagère sans vis)", cat: "Rangement", mots: "connecteur tasseau angle etagere sans vis emboiter 27x45 45x45 structure cube",
      resume: "Nœuds à emboîter au bout des tasseaux : on monte une étagère, un cube ou un cadre sans vis ni outils.",
      params: [sel("sec", "Section du tasseau", [["27x45", "27 × 45"], ["45x45", "45 × 45"], ["34x34", "34 × 34"], ["21x21", "21 × 21"]], "45x45"), sel("type", "Type", [["coude", "Coude (2 voies)"], ["te", "T (3 voies)"], ["angle3", "Angle de cube (3 voies)"], ["croix", "Croix (4 voies)"]], "angle3"), num("prof", "Profondeur d'emboîtement", 20, 50, 30)],
      mesh(p) { const [a, b] = p.sec.split("x").map(Number), e = 3, c = Math.max(a, b) / 2 + 0.2 + e, L = p.prof, t = box(-c, -c, -c, 2 * c, 2 * c, 2 * c);
        const arm = { "+x": () => mv(douille("x", b, a, L, e), c - 0.5, 0, 0), "-x": () => mv(douille("x", b, a, L, e), -c - L + 0.5, 0, 0), "+y": () => mv(douille("y", a, b, L, e), 0, c - 0.5, 0), "-y": () => mv(douille("y", a, b, L, e), 0, -c - L + 0.5, 0), "+z": () => mv(douille("z", a, b, L, e), 0, 0, c - 0.5) };
        ({ coude: ["+x", "+y"], te: ["+x", "-x", "+y"], angle3: ["+x", "+y", "+z"], croix: ["+x", "-x", "+y", "-y"] })[p.type].forEach((k) => t.push(...arm[k]())); return mv(t, 0, 0, c); },
      conseils: ["PETG ou PLA+, 4 périmètres, 30 % ; supports « sur le plateau uniquement » pour les douilles horizontales.", "Jeu de 0,2 mm par côté : le tasseau rentre serré. Vérifier la section réelle du tasseau (souvent 44 × 44 au lieu de 45).", "Pour une étagère chargée : une vis à travers la douille dans le tasseau."] }
  );

  IT.push(
    { id: "crochet_pegboard", titre: "Crochets pour panneau perforé (pegboard)", cat: "Atelier", mots: "crochet pegboard panneau perfore outils atelier support",
      resume: "Crochets à 2 ergots pour panneau percé de trous Ø 6 au pas de 25 mm : simple, double ou support de tournevis.",
      params: [sel("type", "Type", [["simple", "Crochet simple"], ["double", "Crochet double (U)"], ["tournevis", "Barre à tournevis (6 trous)"]], "simple"), num("P", "Avancée", 20, 120, 50), num("n", "Nombre", 1, 10, 4)],
      mesh(p) { const t = [], w = 12, e = 5; for (let i = 0; i < p.n; i++) { const x0 = i * (p.type === "tournevis" ? 120 : 40);
        t.push(...box(x0, 0, 0, w, 50, e)); [12, 37].forEach((y) => t.push(...cyl(x0 + w / 2, y, -9, 2.7, 9.01, 24)));
        if (p.type === "tournevis") { t.push(...box(x0, 0, e, 110, 14, e)); for (let j = 0; j < 6; j++) t.push(...holeCell(x0 + 12 + j * 16, 14, e, 16, e, 3.5, 24)); }
        else { t.push(...box(x0, 0, e, w, 8, p.P), ...box(x0, 0, e + p.P - 4, w, 20, 6)); if (p.type === "double") t.push(...box(x0 + 26, 0, 0, w, 50, e), ...box(x0 + 26, 0, e, w, 8, p.P), ...box(x0 + 26, 0, e + p.P - 4, w, 20, 6), ...box(x0, 40, 0, 38, 10, e)); } } return t; },
      conseils: ["PETG ; imprimé dos à plat, ergots vers le bas (petits supports).", "Ergots Ø 5,4 pour trous Ø 6 ; si trop serré, poncer légèrement."] }
  );

  IT.push(
    { id: "gabarit_rayons", titre: "Gabarits de rayon d'angle (R5 à R50)", cat: "Atelier", mots: "gabarit rayon angle arrondi coin tracage plateau r10 r20 r30",
      resume: "Plaquettes à coin arrondi pour tracer un angle de plateau ou de façade (R5, R10, R15, R20, R30, R40, R50).",
      params: [sel("jeu", "Jeu", [["petit", "R5 · R10 · R15 · R20"], ["grand", "R20 · R30 · R40 · R50"], ["tout", "Les 7 rayons"]], "tout"), num("e", "Épaisseur", 2, 6, 3, 0.5)],
      mesh(p) { const RR = { petit: [5, 10, 15, 20], grand: [20, 30, 40, 50], tout: [5, 10, 15, 20, 30, 40, 50] }[p.jeu], t = []; let x0 = 0;
        let y0 = 0, hmax = 0; RR.forEach((r) => { const c = r + 25; if (x0 + c > 200) { x0 = 0; y0 += hmax + 4; hmax = 0; } hmax = Math.max(hmax, c); const pts = [[0, 0], [c, 0], [c, c - r]]; for (let i = 1; i < 12; i++) { const a = Math.PI / 2 * i / 12; pts.push([c - r + r * Math.cos(a), c - r + r * Math.sin(a)]); } pts.push([c - r, c], [0, c]);
          t.push(...mv(prism(pts, 0, p.e), x0, y0, 0)); for (let k = 0; k < Math.min(5, Math.round(r / 10) + 1); k++) t.push(...box(x0 + 3 + k * 4, y0 + 3, p.e, 2, 6, 0.8)); x0 += c + 4; }); return t; },
      conseils: ["PLA à plat. Les petits traits en relief indiquent la taille (1 trait = R5/R10, 2 = R15/R20…). On peut aussi les numéroter au feutre.", "Poser dans l'angle du plateau, tracer, scier à la scie sauteuse, finir à la ponceuse."] },
    { id: "cales_45", titre: "Cales de serrage pour coupes d'onglet à 45°", cat: "Atelier", mots: "cale serrage onglet 45 cadre collage serre joint angle triangle",
      resume: "Petites cales triangulaires à coller provisoirement : les serre-joints serrent bien perpendiculairement à un assemblage d'onglet.",
      params: [num("L", "Côté", 20, 60, 35), num("e", "Épaisseur (= épaisseur du cadre)", 10, 40, 20), num("n", "Nombre", 2, 16, 8)],
      mesh(p) { const t = []; for (let i = 0; i < p.n; i++) t.push(...mv(prism([[0, 0], [p.L, 0], [0, p.L]], 0, p.e), (i % 4) * (p.L + 6), Math.floor(i / 4) * (p.L + 6), 0)); return t; },
      conseils: ["PLA ; coller avec de la colle chaude ou de l'adhésif double face sur chaque pièce près de l'onglet, serrer, puis décoller à la spatule."] }
  );
  // vague 35 : idées des forums (MakerWorld, Printables, r/functionalprint)
  const extrX = (poly, x0, w) => prism(poly, x0, w).map((t) => t.map((q) => [q[2], q[0], q[1]]));   // profil (y, z) extrudé le long de x
  IT.push(
    { id: "support_tuyau", titre: "Support mural pour tuyau d'arrosage (ou rallonge, câble)", cat: "Jardin", mots: "support tuyau arrosage mural enrouleur rallonge cable crochet garage jardin",
      resume: "Crochet mural à bras renforcé et bec relevé : le tuyau enroulé (ou une rallonge électrique) y pend sans glisser. Deux vis.",
      params: [num("P", "Longueur du bras (épaisseur du rouleau)", 60, 200, 120, 5), num("H", "Hauteur de la platine", 100, 220, 150, 5), num("W", "Largeur", 40, 100, 60, 5), num("e", "Épaisseur de la platine", 5, 10, 6)],
      mesh(p) { const { W, H, e, P } = p, c = 12, xc = W / 2 - c / 2, t = [];
        const rang = (y) => { t.push(...box(0, y, 0, xc, c, e), ...holeCell(xc, y, 0, c, e, 2.3, 32), ...box(xc + c, y, 0, W - xc - c, c, e)); };
        t.push(...box(0, 0, 0, W, 8, e)); rang(8); t.push(...box(0, 8 + c, 0, W, H - 2 * (8 + c), e)); rang(H - 8 - c); t.push(...box(0, H - 8, 0, W, 8, e));
        const ym = H / 2, x0 = 5, wb = W - 10, g = Math.min(0.5 * P, ym - 6 - 22);
        t.push(...extrX([[ym - 6, e], [ym + 6, e], [ym + 6, e + P], [ym - 6, e + P]], x0, wb));
        t.push(...extrX([[ym + 6, e + P - 10], [ym + 36, e + P - 10], [ym + 36, e + P], [ym + 6, e + P]], x0, wb));
        t.push(...extrX([[ym - 6 - g, e], [ym - 6, e], [ym - 6, e + Math.min(0.75 * P, 1.4 * g)]], x0, wb));
        return t; },
      conseils: ["Imprimer platine à plat sur le plateau : le bras, le renfort et le bec montent à la verticale, sans support.", "PETG ou ASA (soleil, gel), 4 périmètres, remplissage 40 % : un tuyau de 25 m plein d'eau pèse 8 à 10 kg.", "Vis Ø 4 × 40 + chevilles ; bec vers le haut une fois fixé."] },
    { id: "cale_porte", titre: "Cale de porte (butée en coin)", cat: "Maison", mots: "cale porte butee coin bloque porte courant d air",
      resume: "Coin à glisser sous une porte pour la bloquer ouverte (courant d'air, déménagement, atelier).",
      params: [num("L", "Longueur", 80, 180, 120, 5), num("h", "Hauteur", 12, 40, 22), num("w", "Largeur", 25, 70, 40, 5)],
      mesh(p) { return extrX([[0, 0], [p.L, 0], [0, p.h]], 0, p.w); },
      conseils: ["Imprimer couché sur un flanc (le triangle à plat) pour la solidité, ou debout sans support.", "TPU (souple, ne glisse pas) idéalement ; en PLA/PETG, coller un patin caoutchouc dessous."] }
  );
  // ---------- fileuse à bouteilles (9.55) : pièces à imprimer et montage de la machine ----------
  // cellule rectangulaire w × d percée d'un trou rond (centre cx, cy, rayon r) ; se raccorde aux pavés voisins
  function rectHole(x, y, z, w, d, h, cx, cy, r, seg) {
    seg = seg || 32; const t = [], P = (q, zz) => [q[0], q[1], zz];
    let A = []; for (let i = 0; i < seg; i++) A.push(-Math.PI + PI2 * i / seg);
    [[x + w, y + d], [x, y + d], [x, y], [x + w, y]].forEach(([a, b]) => A.push(Math.atan2(b - cy, a - cx)));   // les 4 coins
    A.sort((a, b) => a - b); A = A.filter((a, i) => i === 0 || a - A[i - 1] > 1e-9);
    const bord = (a) => { const u = Math.cos(a), v = Math.sin(a); let k = Infinity;
      if (u > 1e-12) k = Math.min(k, (x + w - cx) / u); if (u < -1e-12) k = Math.min(k, (x - cx) / u); if (v > 1e-12) k = Math.min(k, (y + d - cy) / v); if (v < -1e-12) k = Math.min(k, (y - cy) / v);
      return [cx + k * u, cy + k * v]; };
    for (let i = 0; i < A.length; i++) { const a0 = A[i], a1 = i + 1 < A.length ? A[i + 1] : A[0] + PI2;
      const h0 = [cx + r * Math.cos(a0), cy + r * Math.sin(a0)], h1 = [cx + r * Math.cos(a1), cy + r * Math.sin(a1)], s0 = bord(a0), s1 = bord(a1);
      t.push([P(h0, z), P(h1, z), P(s1, z)], [P(h0, z), P(s1, z), P(s0, z)]);                   // dessous
      t.push([P(h0, z + h), P(s1, z + h), P(h1, z + h)], [P(h0, z + h), P(s0, z + h), P(s1, z + h)]);   // dessus
      t.push([P(h0, z), P(h0, z + h), P(h1, z + h)], [P(h0, z), P(h1, z + h), P(h1, z)]);       // paroi du trou
      t.push([P(s0, z), P(s1, z), P(s1, z + h)], [P(s0, z), P(s1, z + h), P(s0, z + h)]);       // bord extérieur
    }
    return t;
  }
  // plaque découpée en cases (abscisses xs, ordonnées ys) : case pleine, case percée d'un trou [cx, cy, r], ou vide (fente, fenêtre)
  function grille(xs, ys, z, h, trous, vides) {
    const t = [];
    for (let i = 0; i + 1 < xs.length; i++) for (let j = 0; j + 1 < ys.length; j++) {
      const x0 = xs[i], x1 = xs[i + 1], y0 = ys[j], y1 = ys[j + 1], mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
      if (x1 - x0 < 1e-6 || y1 - y0 < 1e-6) continue;
      if ((vides || []).some(([a, b, c, d]) => mx > a && mx < c && my > b && my < d)) continue;
      const tr = (trous || []).find(([cx, cy]) => cx > x0 && cx < x1 && cy > y0 && cy < y1);
      t.push(...(tr ? rectHole(x0, y0, z, x1 - x0, y1 - y0, h, tr[0], tr[1], tr[2], 32) : box(x0, y0, z, x1 - x0, y1 - y0, h)));
    }
    return t;
  }
  const rotY = (t, deg) => { const a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return t.map((tr) => tr.map((q) => [q[0] * c + q[2] * s, q[1], -q[0] * s + q[2] * c])); };
  const versX = (t) => rotZ(rotX(t, 90), 90);     // axe z → axe +x
  const versMoinsX = (t) => rotZ(rotX(t, 90), -90);   // axe z → axe −x
  const versMoinsY = (t) => rotX(t, 90);          // axe z → axe −y
  const hexa = (r, h) => prism([0, 1, 2, 3, 4, 5].map((i) => [r * Math.cos(Math.PI / 3 * i + Math.PI / 6), r * Math.sin(Math.PI / 3 * i + Math.PI / 6)]), 0, h);
  // cotes : bande de même section que le filament (2,4 mm²) ; coupe-bouteille à la taille de la bouteille ; ligne du ruban
  function fileuseGeo(p) {
    const w = Math.min(12, Math.max(6, Math.round(2.4 / p.ep * 2) / 2)), R = p.D / 2, c = R + 8, e = 6, cale = 27;
    return { w, R, cx: c, cy: c, e, L: 2 * R + 60, W: 2 * R + 16, cale, zL: cale + e + w / 2, axe: cale + 18 + 21.15, ent: p.ent / 2, noyau: 70, larg: 24, flasque: 120 };
  }
  // socle du coupe-bouteille : plaque de 6 mm, douille de la tige au centre de la bouteille, 2 fentes radiales pour régler la
  // cale de lame à ± 10 mm (vis à bois 3 × 40 qui traversent presse-lame, cale et socle jusque dans la cale en bois), 4 trous de fixation
  function filSocle(p) {
    const g = fileuseGeo(p), x1 = g.cx + g.R + 12, x2 = x1 + 20, f = 1.7, ya = g.cy - 12, yb = g.cy + 12;
    const t = grille([0, 3, 13, x1, x2, g.L - 13, g.L - 3, g.L], [0, 3, 13, ya - f, ya + f, yb - f, yb + f, g.W - 13, g.W - 3, g.W], 0, g.e,
      [[8, 8, 2.25], [g.L - 8, 8, 2.25], [8, g.W - 8, 2.25], [g.L - 8, g.W - 8, 2.25]], [[x1, ya - f, x2, ya + f], [x1, yb - f, x2, yb + f]]);
    t.push(...tube(g.cx, g.cy, g.e, 8.2, 14, 24, 48));   // douille : tourillon Ø 16 (0,2 mm de jeu)
    return t;
  }
  // cale de lame (hauteur = largeur de la bande) et presse-lame : 30 × 40 mm, 2 trous de 3,4 mm à 24 mm d'entraxe (fentes du socle)
  const filCale = (h) => grille([0, 15, 25, 30], [0, 3, 13, 27, 37, 40], 0, h, [[20, 8, 1.7], [20, 32, 1.7]]);
  // guide-ruban : entonnoir qui enroule la bande, enfilé sur le bout de la gorge (Ø 6,3 sur 5 mm) ; sortie Ø 4,6 face à l'alésage de la gorge
  const filGuide = () => revolve([[3.15, 0], [13, 0], [13, 20], [8.5, 20], [2.3, 6], [2.3, 5], [3.15, 5]], 0, 0, 64);
  // berceau du moteur : semelle de 18 mm (axe à 66 mm de la planche avec la cale de 27), 2 joues percées pour les vis de la bride
  function filBerceau() {
    const F = 18, t = grille([0, 12, 70.8, 82.8], [0, 4, 16, 24, 36, 40], 0, F, [[6, 10, 2.25], [6, 30, 2.25], [76.8, 10, 2.25], [76.8, 30, 2.25]]);
    [[12, 16], [62.8, 66.8]].forEach(([x0, xc]) => t.push(...grille([x0, x0 + 8], [0, 16, 24, 40], F, 42, [[xc, 20, 1.65]])));   // joues 0,3 mm sous le dessus du moteur : la bride le serre
    return t;
  }
  const filBride = () => grille([12, 20, 62.8, 70.8], [12, 28], 0, 6, [[16, 20, 2.25], [66.8, 20, 2.25]]);
  // bobine : flasque Ø 120, noyau Ø 70 (24 mm entre flasques), moyeu vissé sur la bride de l'accouplement (4 trous M3)
  function filBobine(p) {
    const g = fileuseGeo(p), e = g.ent, c = e - 2.4, o = e + 2.4, rc = Math.max(1.5, Math.min(4.4, c - 0.8));
    const t = grille([-15, -o, -c, c, o, 15], [-15, -o, -c, c, o, 15], 0, 3, [[0, 0, rc], [e, 0, 1.7], [-e, 0, 1.7], [0, e, 1.7], [0, -e, 1.7]]);
    t.push(...revolve([[o + 0.6, 0], [32, 0], [32, 3], [o + 0.6, 3]], 0, 0, 96));          // disque du moyeu
    t.push(...tube(0, 0, 0, 32, 35, 3 + g.larg, 96), ...tube(0, 0, 3 + g.larg, 32, 34.6, 3, 96));   // noyau + collerette de la flasque
    t.push(...revolve([[35, 0], [g.flasque / 2, 0], [g.flasque / 2, 3], [35, 3]], 0, 0, 128));   // flasque côté moteur
    return t;
  }
  const filFlasque = (p) => revolve([[34.8, 0], [fileuseGeo(p).flasque / 2, 0], [fileuseGeo(p).flasque / 2, 3], [34.8, 3]], 0, 0, 128);
  // support du ventilateur 40 mm : semelle vissée sur la planche, joue verticale (4 trous à 32 mm, fenêtre de 24 mm), 2 renforts
  function filVentilo() {
    const t = grille([0, 5, 15, 35, 45, 50], [0, 15, 25, 30], 0, 5, [[10, 20, 2.25], [40, 20, 2.25]]);
    t.push(...mv(rotX(grille([0, 5, 13, 37, 45, 50], [0, 12, 20, 44, 52, 55], 0, 5, [[9, 16, 1.7], [41, 16, 1.7], [9, 48, 1.7], [41, 48, 1.7]], [[13, 20, 37, 44]]), 90), 0, 5, 5));
    [0, 45].forEach((x0) => t.push(...extrX([[5, 5], [25, 5], [5, 25]], x0, 5)));
    return t;
  }
  function filPiece(p, type) {
    const g = fileuseGeo(p);
    switch (type) {
      case "cale": return filCale(g.w); case "presse": return filCale(6); case "guide": return filGuide();
      case "berceau": return filBerceau(); case "bride": return filBride(); case "bobine": return filBobine(p); case "flasque": return filFlasque(p);
      case "ventilo": return filVentilo(); default: return filSocle(p);
    }
  }
  // montage complet sur la planche (x : sens du ruban, y : profondeur, z : hauteur ; ligne du ruban en y = 75)
  // grand pavé découpé en dalles : l'aperçu 3D trie les faces par distance, de petites faces se trient bien
  const dalles = (x, y, z, dx, dy, dz, nx, ny) => { const t = []; for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) t.push(...box(x + dx * i / nx, y + dy * j / ny, z, dx / nx, dy / ny, dz)); return t; };
  function fileuseMontage(p) {
    const g = fileuseGeo(p), yL = 75, zL = g.zL, parts = [], pt = (nom, c, tris) => parts.push({ nom, c, tris });
    const T = [90 - g.cy, yL + g.R + g.cx], coupe = (t) => mv(rotZ(t, -90), T[0], T[1], g.cale);   // coupe-bouteille tourné : la lame côté ruban
    const xC = 518.6, yC = 148, xA = 290;   // berceau du moteur, cornière
    pt("Planche", "#dcc195", dalles(0, 0, -18, 700, 220, 18, 14, 5));
    pt("Cales en bois", "#c9a36b", dalles(T[0], T[1] - g.L, 0, g.W, g.L, g.cale, 3, 4).concat(box(xA, 55, 0, 40, 40, g.cale), dalles(xC, yC, 0, 82.8, 40, g.cale, 2, 1)));
    pt("Socle du coupe-bouteille", "#f08c00", coupe(filSocle(p)));
    pt("Cale de lame", "#f59f00", coupe(mv(filCale(g.w), g.cx + g.R + 2, g.cy - 20, g.e)));
    pt("Lame de cutter", "#adb5bd", coupe(box(g.cx + g.R - 4, g.cy - 9, g.e + g.w, 38, 18, 0.5)));
    pt("Presse-lame", "#f59f00", coupe(mv(filCale(6), g.cx + g.R + 2, g.cy - 20, g.e + g.w + 0.5)));
    pt("Tige (tourillon Ø 16)", "#b08850", coupe(cyl(g.cx, g.cy, g.e, 8, 250, 32)));
    pt("Bouteille", "#cfe8f5", coupe(revolve([[g.R - 0.4, 0], [g.R, 0], [g.R, 190], [13.5, 230], [13.5, 250], [12.5, 250], [12.5, 231], [g.R - 0.4, 190.3]], g.cx, g.cy, 64).map((tr) => tr.map((q) => [q[0], q[1], q[2] + g.e]))));
    pt("Ruban", "#74c0fc", box(90, yL - 0.15, zL - g.w / 2, xA + 13 - 90, 0.3, g.w));
    pt("Cornière aluminium", "#ced4da", box(xA, 55, g.cale, 40, 40, 2).concat(box(xA + 38, 55, g.cale, 2, 40, 40)));
    pt("Gorge et écrous", "#868e96", mv(versX(cyl(0, 0, 0, 3, 30, 24)), xA + 28, yL, zL).concat(mv(versX(hexa(5.8, 5)), xA + 33, yL, zL), mv(versX(hexa(5.8, 5)), xA + 40, yL, zL)));
    pt("Guide-ruban", "#ffd43b", mv(versMoinsX(filGuide()), xA + 33, yL, zL));
    pt("Bloc de chauffe", "#e03131", box(xA + 52, yL - 8, zL - 6, 11.5, 16, 20));
    pt("Buse", "#c9a227", mv(versX(hexa(3.6, 4)), xA + 63.5, yL, zL).concat(mv(versX(revolve([[0, 0], [3, 0], [0.9, 3], [0, 3]], 0, 0, 24)), xA + 67.5, yL, zL)));
    pt("Support du ventilateur", "#ffd43b", mv(filVentilo(), 345, 95, 0));
    pt("Ventilateur 40 mm", "#343a40", box(350, 85, zL - 20, 40, 10, 40));
    pt("Berceau du moteur", "#ffd43b", mv(filBerceau(), xC, yC, g.cale));
    pt("Moteur et réducteur", "#495057", box(xC + 20.25, yC - 3, g.cale + 18, 42.3, 48, 42.3).concat(mv(versMoinsY(cyl(0, 0, 0, 18, 35, 48)), 560, yC - 3, g.axe), mv(versMoinsY(cyl(0, 0, 0, 4, 20, 24)), 560, yC - 38, g.axe)));
    pt("Bride du moteur", "#ffd43b", mv(filBride(), xC, yC, g.cale + 18 + 42.3));
    pt("Accouplement", "#adb5bd", mv(versMoinsY(cyl(0, 0, 0, 7, 10, 32)), 560, 104, g.axe).concat(mv(versMoinsY(cyl(0, 0, 0, 11, 4, 32)), 560, 94, g.axe)));
    pt("Bobine", "#69db7c", mv(versMoinsY(filBobine(p)), 560, 90, g.axe));
    pt("Flasque", "#69db7c", mv(versMoinsY(filFlasque(p)), 560, 63, g.axe));
    // filament : de la buse au dessous du noyau de la bobine
    const x0 = xA + 70.5, x1 = 560 - 6, z1 = g.axe - 35.9, Lf = Math.hypot(x1 - x0, z1 - zL), ang = Math.atan2(z1 - zL, x1 - x0) * 180 / Math.PI;
    pt("Filament", "#1c7ed6", mv(rotY(versX(cyl(0, 0, 0, 0.9, Lf, 12)), -ang), x0, yL, zL));
    const steps = [["La planche et les cales en bois (27 mm d'épaisseur)", ["Planche", "Cales en bois"]], ["Le socle du coupe-bouteille vissé sur sa cale", ["Socle du coupe-bouteille"]],
      ["La cale de lame, la lame (sa pointe traverse le passage de la paroi), le presse-lame : 2 vis à bois 3 × 40 dans les fentes", ["Cale de lame", "Lame de cutter", "Presse-lame"]],
      ["La tige Ø 16 dans la douille, la bouteille (fond coupé) enfilée tête en haut", ["Tige (tourillon Ø 16)", "Bouteille"]],
      ["La cornière sur sa cale, la gorge serrée entre deux écrous M6, le guide-ruban enfilé côté bouteille", ["Cornière aluminium", "Gorge et écrous", "Guide-ruban"]],
      ["Le bloc de chauffe et sa buse percée à 1,7 mm (carreau de carrelage dessous)", ["Bloc de chauffe", "Buse"]],
      ["Le support du ventilateur et le ventilateur, face à la sortie de la buse", ["Support du ventilateur", "Ventilateur 40 mm"]],
      ["Le berceau sur sa cale, le moteur dedans, la bride par-dessus (2 vis M4)", ["Berceau du moteur", "Moteur et réducteur", "Bride du moteur"]],
      ["L'accouplement sur l'axe, la bobine vissée dessus (4 vis M3), la flasque collée", ["Accouplement", "Bobine", "Flasque"]],
      ["Le ruban, tiré jusqu'à la buse chaude, ressort en filament qui s'enroule sur la bobine", ["Ruban", "Filament"]]];
    return { parts, steps, g };
  }
  IT.push(
    { id: "fileuse_pet", titre: "Fileuse à bouteilles : pièces à imprimer (coupe-bouteille, guide, berceau du moteur, bobine)", cat: "Atelier", mots: "fileuse filament bouteille pet recyclage pultrusion coupe bouteille ruban bobine berceau moteur nema 17 guide ventilateur pullstruder polyformer",
      resume: "Les pièces de la machine qui fait du filament avec des bouteilles, dessinées à tes cotes : la cale de lame a la hauteur de ta bande (d'après l'épaisseur de tes bouteilles), le coupe-bouteille la taille de tes bouteilles. Montage complet en 3D, pas à pas.",
      params: [sel("type", "Pièce", [["socle", "Socle du coupe-bouteille"], ["cale", "Cale de lame (hauteur = largeur de la bande)"], ["presse", "Presse-lame"], ["guide", "Guide-ruban (entonnoir sur la gorge)"], ["berceau", "Berceau du moteur"], ["bride", "Bride du moteur"], ["bobine", "Bobine (noyau Ø 70, flasque côté moteur)"], ["flasque", "Flasque de la bobine (côté libre)"], ["ventilo", "Support du ventilateur 40 mm"]], "socle"),
        num("ep", "Épaisseur de la paroi des bouteilles", 0.18, 0.4, 0.28, 0.01), num("D", "Diamètre des bouteilles", 60, 110, 88), num("ent", "Entraxe des trous de la bride d'accouplement (diamètre du cercle)", 12, 20, 16, 0.5)],
      mesh: (p) => filPiece(p, p.type),
      montage: (p) => fileuseMontage(p),
      warn: (p) => { const g = fileuseGeo(p), f = (x) => String(x).replace(".", ",");
        return p.ep < 0.22 ? `Paroi très fine : bande de ${f(g.w)} mm, le filament risque d'être creux. Commencer plutôt avec des bouteilles plus épaisses (eau gazeuse, soda).`
          : p.ep > 0.35 ? `Paroi épaisse : bande étroite de ${f(g.w)} mm ; la coupe demande une lame neuve et le tirage plus de force (ralentir).` : ""; },
      reg: [["Matière", "PETG (le PLA ramollit près de la buse chaude)"], ["À imprimer", "1 socle, 1 cale de lame, 1 presse-lame, 1 guide-ruban, 1 berceau + 1 bride, 1 bobine + 1 flasque, 1 support du ventilateur"], ["Buse", "0,4 mm"], ["Hauteur de couche", "0,2 mm"], ["Parois", "4 périmètres, 5 couches dessus et dessous"], ["Remplissage", "30 % (socle et berceau : 40 %)"], ["Supports", "aucun : chaque pièce s'imprime à plat, telle quelle"], ["Températures", "PETG : buse 230 à 245 °C, plateau 70 à 85 °C"]],
      conseils: ["Chaque pièce s'imprime à plat telle qu'exportée, sans support (la fenêtre du support de ventilateur fait un pont de 24 mm, facile en PETG).", "La cale de lame a la hauteur de ta bande : la réimprimer si tes bouteilles changent d'épaisseur (quelques grammes).", "Bouton « Voir le montage » : la machine entière, pas à pas. Électronique, câblage et programme : montage « Fileuse à bouteilles » (rubrique Électronique)."] }
  );
  if (G.MACHINES && !G.MACHINES.M.imprimante3d) { const m = ["imprimante3d", "Imprimante 3D (ou fablab)", "Numérique", "Embouts, boutons, gabarits, clips, petites pièces sur mesure (fichiers STL générés par l'appli)."]; G.MACHINES.LIST.push(m); G.MACHINES.M[m[0]] = { id: m[0], nom: m[1], groupe: m[2], desc: m[3] }; }
  // pièces imprimables utiles pour un modèle du catalogue (d'après ses fournitures et son titre)
  function pour(txt) { const t = String(txt || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase(), o = [];
    if (/tube (carre|acier|30|40|20)|tubes? carres?|pieds? (en )?tube/.test(t)) o.push("embout_carre");
    if (/tube rond|tube alu|tube d.?acier rond|tourillon.*pied/.test(t)) o.push("embout_rond");
    if (/taquet|tablettes? reglables?|cremaillere/.test(t)) o.push("taquet_etagere");
    if (/tiroir|porte|commode|buffet|meuble tv|bahut|chevet/.test(t)) o.push("bouton_meuble", "poignee_barre");
    if (/\bled\b|ruban/.test(t)) o.push("clip_led");
    if (/bureau/.test(t)) o.push("passe_cable");
    if (/echiquier|dames|jeu de plateau|petits chevaux/.test(t)) o.push("pions_jeu");
    if (/caisson|tourillon/.test(t)) o.push("equerre_angle", "gabarit_tourillons");
    if (/patere|porte.?manteau|crochet/.test(t)) o.push("crochet_mural");
    if (/servante|etabli|atelier|rangement outils/.test(t)) o.push("bac_vis", "porte_forets");
    if (/cuve|recuperateur|ibc|niveau d.?eau/.test(t)) o.push("support_ultrason");
    if (/goutte|arrosage/.test(t)) o.push("piquet_goutte");
    if (/meteo|serre|dht22|bme280/.test(t)) o.push("abri_sonde");
    if (/fileuse|filament.{0,40}bouteille|bouteilles?.{0,40}filament|pultrusion/.test(t)) o.push("fileuse_pet");
    return [...new Set(o)].slice(0, 4); }
  // ---------- 3MF (zip non compressé : unités en mm, sommets partagés) ----------
  const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  const crc32 = (b) => { let c = 0xffffffff; for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  function zipStore(files) { const enc = new TextEncoder(), parts = [], cen = []; let off = 0;
    files.forEach(([name, txt]) => { const nb = enc.encode(name), data = typeof txt === "string" ? enc.encode(txt) : txt, crc = crc32(data), h = new DataView(new ArrayBuffer(30));
      h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(8, 0, true); h.setUint32(14, crc, true); h.setUint32(18, data.length, true); h.setUint32(22, data.length, true); h.setUint16(26, nb.length, true);
      parts.push(new Uint8Array(h.buffer), nb, data); const c = new DataView(new ArrayBuffer(46)); c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint32(16, crc, true); c.setUint32(20, data.length, true); c.setUint32(24, data.length, true); c.setUint16(28, nb.length, true); c.setUint32(42, off, true); cen.push(new Uint8Array(c.buffer), nb); off += 30 + nb.length + data.length; });
    const cl = cen.reduce((a, x) => a + x.length, 0), e = new DataView(new ArrayBuffer(22)); e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, cl, true); e.setUint32(16, off, true);
    const all = parts.concat(cen, [new Uint8Array(e.buffer)]), out = new Uint8Array(all.reduce((a, x) => a + x.length, 0)); let o = 0; all.forEach((x) => { out.set(x, o); o += x.length; }); return out; }
  function m3f(nom, tris) { const idx = new Map(), V = [], T = [], key = (p) => p.map((v) => Math.round(v * 1000)).join(",");
    let mz = Infinity; tris.forEach((t) => t.forEach((q) => { mz = Math.min(mz, q[2]); }));
    tris.forEach((t) => { const ids = t.map((q) => { const k = key(q); if (!idx.has(k)) { idx.set(k, V.length); V.push(q); } return idx.get(k); }); if (ids[0] !== ids[1] && ids[1] !== ids[2] && ids[0] !== ids[2]) T.push(ids); });
    const f = (v) => (Math.round(v * 1000) / 1000).toString();
    const model = `<?xml version="1.0" encoding="UTF-8"?>\n<model unit="millimeter" xml:lang="fr-FR" xmlns="http://schemas.microsoft.com/3dmanufacturing/core/2015/02"><metadata name="Title">${String(nom).replace(/[<&"]/g, "")}</metadata><metadata name="Application">Atelier Créateur (Oodadou)</metadata><resources><object id="1" type="model"><mesh><vertices>${V.map((q) => `<vertex x="${f(q[0])}" y="${f(q[1])}" z="${f(q[2] - mz)}"/>`).join("")}</vertices><triangles>${T.map((t) => `<triangle v1="${t[0]}" v2="${t[1]}" v3="${t[2]}"/>`).join("")}</triangles></mesh></object></resources><build><item objectid="1"/></build></model>`;
    return zipStore([["[Content_Types].xml", `<?xml version="1.0" encoding="UTF-8"?>\n<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="model" ContentType="application/vnd.ms-package.3dmanufacturing-3dmodel+xml"/></Types>`], ["_rels/.rels", `<?xml version="1.0" encoding="UTF-8"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Target="/3D/3dmodel.model" Id="rel0" Type="http://schemas.microsoft.com/3dmanufacturing/2013/01/3dmodel"/></Relationships>`], ["3D/3dmodel.model", model]]); }
  // ---------- lecture de fichiers (STL ascii/binaire, 3MF) ----------
  function lireSTL(buf) { const dv = new DataView(buf), n = buf.byteLength >= 84 ? dv.getUint32(80, true) : 0, tris = [];
    if (n && 84 + n * 50 === buf.byteLength) { for (let i = 0; i < n; i++) { const o = 84 + i * 50 + 12, t = []; for (let v = 0; v < 3; v++) t.push([dv.getFloat32(o + v * 12, true), dv.getFloat32(o + v * 12 + 4, true), dv.getFloat32(o + v * 12 + 8, true)]); tris.push(t); } return tris; }
    const txt = new TextDecoder().decode(buf), re = /vertex\s+([-+\d.eE]+)\s+([-+\d.eE]+)\s+([-+\d.eE]+)/g; let m, cur = []; while ((m = re.exec(txt))) { cur.push([+m[1], +m[2], +m[3]]); if (cur.length === 3) { tris.push(cur); cur = []; } } return tris; }
  async function lire3MF(buf) { const u = new Uint8Array(buf), dv = new DataView(buf); let o = 0, xml = null;
    while (o + 30 < u.length && dv.getUint32(o, true) === 0x04034b50) { const meth = dv.getUint16(o + 8, true), cs = dv.getUint32(o + 18, true), nl = dv.getUint16(o + 26, true), xl = dv.getUint16(o + 28, true), name = new TextDecoder().decode(u.subarray(o + 30, o + 30 + nl)), d0 = o + 30 + nl + xl, data = u.subarray(d0, d0 + cs);
      if (/\.model$/i.test(name)) { if (meth === 0) xml = new TextDecoder().decode(data); else if (meth === 8 && G.DecompressionStream) { const st = new Blob([data]).stream().pipeThrough(new DecompressionStream("deflate-raw")); xml = await new Response(st).text(); } else throw new Error("3MF compressé non lisible sur cet appareil"); break; } o = d0 + cs; }
    if (!xml) throw new Error("modèle 3MF introuvable"); const V = [], tris = []; const rv = /<vertex\s+x="([^"]+)"\s+y="([^"]+)"\s+z="([^"]+)"/g, rt = /<triangle\s+v1="(\d+)"\s+v2="(\d+)"\s+v3="(\d+)"/g; let m;
    // objets successifs : les indices de triangles sont relatifs à chaque maillage
    xml.split(/<mesh>/).slice(1).forEach((blk) => { const base = V.length; rv.lastIndex = 0; rt.lastIndex = 0; while ((m = rv.exec(blk))) V.push([+m[1], +m[2], +m[3]]); while ((m = rt.exec(blk))) tris.push([V[base + +m[1]], V[base + +m[2]], V[base + +m[3]]]); });
    return tris.filter((t) => t.every(Boolean)); }
  G.PRINT3D = { lireSTL, lire3MF, m3f, zip: zipStore, pour, IT, calc, stl, apercu, abriGeo, fileuseGeo, prim: { box, revolve, cyl, tube, prism, holeCell, mv, rotX, rotZ } };
})(window);
