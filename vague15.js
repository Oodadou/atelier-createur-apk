/* Vague 15 : niche de douche (panneaux), claustra à lames orientables, jardinière d'angle, ruche horizontale, bibliothèque escalier. */
(function (G) {
  "use strict";
  const C = G.COMMERCE, GEN = C.GEN, box = C.lib.box, F = C.FAM;
  const { K, pBois, pPan, DIM, NB, BOIS_INT, BOIS_EXT, lattes, R } = C.lib;
  const NEW = [], addN = (id, d) => { if (!GEN[id]) { GEN[id] = Object.assign({ noFix: true }, d); NEW.push(id); } };
  const sel = (id, label, options, def) => ({ id, label, type: "select", options, def });
  const deco = (nom, x, y, z, dx, dy, dz, mat) => Object.assign(box(nom, x, y, z, dx, dy, dz, mat || "metal"), { deco: true });

  addN("niche_douche", {
    titre: "Niche de douche encastrée (panneaux hydrofuges)", cat: "Maison", mots: "niche douche encastree salle de bain rangement shampoing panneau hydrofuge carrelage",
    resume: "Caisson étanche à encastrer dans une cloison (ou un coffrage) avec 1 à 3 tablettes, à carreler ou à habiller.",
    params: [DIM("L", "Largeur intérieure", 250, 900, 400), DIM("H", "Hauteur intérieure", 300, 1200, 600), DIM("P", "Profondeur", 70, 150, 90), NB("n", "Tablettes", 0, 3, 1), sel("pan", "Panneau", [["xps", "Panneau isolant XPS à carreler (type Wedi / Lux)"], ["ctbx", "CTBX 12 mm + système d'étanchéité"]], "xps")],
    build(p) { const k = K(Object.assign({}, p, { panneau: "CP18", ep: "12" })), e = 12, { L, H, P } = p;
      k.pa("Fond", 0, -e, 0, L + 2 * e, e, H + 2 * e); [0, L + e].forEach((x) => k.pa("Côté", x, 0, e, e, P, H)); [0, H + e].forEach((z) => k.pa("Dessus / dessous (pente 2 % vers l'avant)", 0, 0, z, L + 2 * e, P, e));
      for (let i = 1; i <= p.n; i++) k.pa("Tablette", e, 0, R(e + i * H / (p.n + 1)), L, P - 10, e);
      return k.b; },
    montage: () => [["Caisson", ["Fond", "Côté", "Dessus / dessous (pente 2 % vers l'avant)", "Tablette"]]],
    autresFourn: (p) => [[p.pan === "xps" ? "Panneau XPS à carreler 12 mm (ou niche toute faite à recouper)" : "CTBX 12 mm", "1/4 de panneau"], ["Système d'étanchéité sous carrelage (SPEC / SEL) + bandes d'angle", 1], ["Colle à carrelage C2 + joints époxy (zone de douche)", 1], ["Carreaux, faïence ou baguette d'angle inox", 1]],
    quinc: () => [["Mastic-colle hybride (assemblage des panneaux)", 1], ["Rondelles de fixation pour panneau XPS", 8]],
    etapes: () => ["Choisir l'emplacement entre deux montants (ou dans un coffrage), hors de l'arrivée d'eau, à 1,0–1,3 m du sol.", "Assembler les panneaux au mastic-colle ; fond et dessous légèrement inclinés vers l'avant (l'eau ne stagne pas).", "Étanchéité continue (bande d'angle + SPEC) raccordée à celle de la douche AVANT carrelage.", "Carreler avec colle C2 et joints époxy ; baguettes d'angle pour les arêtes."] });

  addN("claustra_lames", {
    titre: "Claustra à lames orientables", cat: "Jardin", ext: true, mots: "claustra brise vue lames orientables persienne terrasse intimite pivot",
    resume: "Cadre entre deux poteaux avec des lames verticales qui pivotent ensemble : brise-vue ouvert ou fermé à volonté.",
    params: [DIM("L", "Largeur", 800, 2400, 1800), DIM("H", "Hauteur", 1200, 2000, 1800), sel("ang", "Lames (dessin)", [["0", "Fermées"], ["45", "Mi-ouvertes"], ["80", "Ouvertes"]], "45"), pBois("douglas", BOIS_EXT)],
    build(p) { const k = K(p), { L, H } = p, a = Number(p.ang);
      [0, L - 90].forEach((x) => k.ca("Poteau 90 × 90", x, 0, 0, 90, 90, H + 100)); [100, H].forEach((z) => k.ca("Traverse (porte-pivots)", 90, 10, z, L - 180, 70, 70));
      const n = Math.floor((L - 180) / 110); for (let i = 0; i < n; i++) { const x = 90 + 20 + i * 110, n0 = k.b.length; k.pl("Lame orientable (pivot haut et bas)", x, 25, 170, 120, k.e, H - 170); k.b[n0].tilt = { a, ax: "z", o: [x + 60, 25 + k.e / 2, 170] }; }
      k.ta("Tringle de liaison des lames", 110, 80, H - 40, n * 110, 27, 27);
      return k.b; },
    montage: () => [["Cadre", ["Poteau 90 × 90", "Traverse (porte-pivots)"]], ["Lames", ["Lame orientable (pivot haut et bas)", "Tringle de liaison des lames"]]],
    autresFourn: (p) => [["Pivots : tiges inox Ø 8 + bagues nylon (2 par lame)", 2 * Math.floor((p.L - 180) / 110)], ["Pieds de poteau à platine / à enfoncer", 2]],
    quinc: () => [["Vis inox 6×80 (traverses)", 8], ["Vis à épaulement inox (liaison lame-tringle)", 16]],
    etapes: () => ["Percer les traverses au même entraxe (gabarit) pour les pivots ; bagues nylon pour qu'elles tournent sans grincer.", "Chaque lame reçoit une tige inox en haut et en bas, dans l'axe (percer au centre du chant avec un guide).", "Une tringle relie un point excentré de chaque lame : en la poussant, toutes tournent ensemble.", "Poteaux scellés ou sur platines, bien d'aplomb (vent)."] });

  addN("jardiniere_angle", {
    titre: "Jardinière d'angle (en L)", cat: "Jardinage", ext: true, mots: "jardiniere angle l terrasse balcon coin bac plantes potager",
    resume: "Bac en L pour habiller un angle de terrasse ou de balcon, avec fond ajouré et feutre.",
    params: [DIM("L1", "Longueur côté 1", 600, 2000, 1200), DIM("L2", "Longueur côté 2", 600, 2000, 1000), DIM("P", "Profondeur", 300, 500, 400), DIM("H", "Hauteur", 300, 800, 450), pBois("douglas", BOIS_EXT)],
    build(p) { const k = K(p), { L1, L2, P, H } = p, e = k.e, w = k.w, nz = Math.ceil((H - 60) / w);
      for (let i = 0; i < nz; i++) { const z = 60 + i * w, h = Math.min(w, H - z); k.pl("Bardage extérieur", 0, -e, z, L1, e, h); k.pl("Bardage extérieur", -e, -e, z, e, L2 + e, h); k.pl("Bardage intérieur", P, P - e + e, z, L1 - P, e, h); k.pl("Bardage intérieur", P - e, P, z, e, L2 - P, h); k.pl("Bout", L1 - e, 0, z, e, P, h); k.pl("Bout", 0, L2 - e, z, P, e, h); }
      [[0, 0], [L1 - 45, 0], [L1 - 45, P - 45], [0, L2 - 45], [P - 45, L2 - 45], [P - 45, P - 45]].forEach(([x, y]) => k.ta("Pied / montant d'angle", x, y, 0, 45, 45, H));
      lattes(L1, w, 10).forEach((s) => k.pl("Fond (lattes ajourées)", s.pos, 0, 60, Math.min(s.w, L1 - s.pos), P, e)); lattes(L2 - P, w, 10).forEach((s) => k.pl("Fond (lattes ajourées)", 0, P + s.pos, 60, P, Math.min(s.w, L2 - P - s.pos), e));
      return k.b; },
    montage: () => [["Montants", ["Pied / montant d'angle"]], ["Bardage", ["Bardage extérieur", "Bardage intérieur", "Bout"]], ["Fond", ["Fond (lattes ajourées)"]]],
    autresFourn: (p) => [["Feutre géotextile (sans film plastique : le bois doit respirer)", `${Math.round(((p.L1 + p.L2) * (p.H + p.P)) / 1e5) / 10} m²`], ["Billes d'argile (drainage)", "1 sac"]],
    quinc: () => [["Vis inox 5×50", 120]],
    etapes: () => ["Montants aux 6 angles, bardage vissé de l'intérieur ; fond ajouré à 60 mm du sol.", "Géotextile agrafé (pas de bâche plastique : elle fait pourrir le bois).", "Coins à 45° possibles pour une finition plus fine (scie à onglets)."] });

  addN("ruche_horizontale", {
    titre: "Ruche horizontale (kenyane / Layens)", cat: "Animaux", ext: true, mots: "ruche horizontale kenyane top bar layens apiculture naturelle abeilles",
    resume: "Longue caisse sur pieds à hauteur de travail : barrettes (Top Bar) ou cadres Layens, sans hausses à soulever.",
    params: [DIM("L", "Longueur", 900, 1300, 1100), sel("type", "Type", [["kenyane", "Kenyane (top-bar, parois inclinées)"], ["layens", "Layens (cadres, parois droites)"]], "kenyane"), pBois("douglas", ["douglas", "pin", "libre"])],
    build(p) { const k = K(p), { L } = p, e = 27, H = p.type === "layens" ? 400 : 270, l = p.type === "layens" ? 400 : 480, lb = p.type === "layens" ? 400 : 250;
      [0, L - e].forEach((x) => k.pl("Pignon (planches assemblées)", x, 0, 600, e, l, H));
      [0, 1].forEach((j) => { const y = j ? l - e : 0, n0 = k.b.length; lattes(H, k.w, 0).forEach((s) => k.pl("Paroi longue", e, y, 600 + s.pos, L - 2 * e, e, s.w)); if (p.type === "kenyane") k.b.slice(n0).forEach((b) => { b.tilt = { a: j ? -20 : 20, ax: "x", o: [0, y + (j ? e : 0), 600 + H] }; }); });
      k.pl("Fond", e, (l - lb) / 2, 600, L - 2 * e, lb, e);
      for (let x = e; x + 35 <= L - e; x += 35) k.pl("Barrette / porte-cadre (35 mm)", x, -10, 600 + H, 32, l + 20, 22);
      [[60, 40], [L - 105, 40], [60, l - 85], [L - 105, l - 85]].forEach(([x, y]) => k.ca("Pied", x, y, 0, 45, 45, 555)); [60, L - 105].forEach((x) => k.ta("Traverse sous le corps", x, 40, 555, 45, l - 80, 45));
      const n0 = k.b.length; lattes(l + 100, k.w, 0).forEach((s) => k.pl("Toit (lames)", -50, -50 + s.pos, 600 + H + 22, L + 100, s.w, 22));
      return k.b; },
    montage: () => [["Corps", ["Pied", "Traverse sous le corps", "Pignon (planches assemblées)", "Paroi longue", "Fond"]], ["Dessus", ["Barrette / porte-cadre (35 mm)", "Toit (lames)"]]],
    autresFourn: (p) => [["Partition (planche de séparation mobile)", 1], ["Grille à reine / entrée réglable", 1], ["Tôle ou EPDM sur le toit", "1 m²"], ...(p.type === "layens" ? [["Cadres Layens (37 × 31 cm)", Math.floor((p.L - 54) / 35)]] : [])],
    quinc: () => [["Vis inox 5×60", 60], ["Charnières du toit", 2]],
    etapes: (p) => [`${p.type === "kenyane" ? "Kenyane : parois inclinées à ~20° (les abeilles n'attachent pas les rayons aux parois)." : "Layens : cadres de 37 × 31 cm, corps profond, parois droites."}`, "Barrettes / porte-cadres exactement à 35 mm d'entraxe (espace d'abeille : 8–9 mm entre rayons).", "Bois brut non traité à l'intérieur ; extérieur à l'huile de lin ; trou d'envol sur une grande face, petit en hiver.", "Déclarer ses ruches chaque année (déclaration de ruchers, en ligne)."] });

  addN("bibliotheque_escalier", {
    titre: "Bibliothèque escalier (étagères en gradins)", cat: "Rangement", mots: "bibliotheque escalier gradins etageres marches decorative escalier rangement enfant",
    resume: "Cases en escalier : chaque colonne a une case de plus que la précédente. Décorative, ou le long d'un escalier.",
    params: [NB("n", "Nombre de marches", 2, 6, 4), DIM("c", "Côté d'une case", 250, 400, 330), DIM("P", "Profondeur", 250, 400, 300), pPan("CP18")],
    build(p) { const k = K(p), e = k.pe, { n, c, P } = p;
      for (let i = 0; i < n; i++) { const x = i * c, h = (i + 1) * c; k.pa("Montant", x, 0, 0, e, P, h + e); for (let j = 0; j <= i + 1; j++) k.pa(j === 0 ? "Fond de colonne (dessous)" : "Tablette", x + e, 0, j * c, c - e, P, e); }
      k.pa("Montant", n * c, 0, 0, e, P, n * c + e); return k.b; },
    montage: () => [["Colonnes", ["Montant", "Fond de colonne (dessous)", "Tablette"]]],
    quinc: (p) => [["Tourillons 8 mm + colle (ou vis d'assemblage)", p.n * (p.n + 3) * 2], ["Fixation murale anti-basculement", 2]],
    etapes: () => ["Montants de hauteurs croissantes, tablettes toutes identiques : un seul réglage de scie pour les tablettes.", "Tourillonner (gabarit) ou rainurer les montants à la défonceuse pour les tablettes.", "Fixer au mur : le côté haut fait basculer le meuble vers l'avant."] });

  NEW.forEach((id) => { const ps = GEN[id].params, i = ps.findIndex((d) => d.id === "panneau"); if (i >= 0 && !ps.some((d) => d.id === "ep")) ps.splice(i + 1, 0, C.lib.pEp()); const j = ps.findIndex((d) => d.id === "bois"); if (j >= 0 && !ps.some((d) => d.id === "essence")) ps.splice(j + 1, 0, ...C.lib.pLibre()); });
  G.VAGUE15 = { NEW };
})(window);
