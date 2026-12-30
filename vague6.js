/* Vague 6 : établis et gabarits d'atelier, jardin (boîte à livres, arche, pont, potager keyhole, bac à réserve),
   enfants (arc-en-ciel Waldorf, blocs, tangram, busy board, théâtre), cuisine & salle de bain, bureau. */
(function (G) {
  "use strict";
  const C = G.COMMERCE, GEN = C.GEN, box = C.lib.box;
  const { K, pBois, pPan, DIM, NB, BOIS_INT, BOIS_EXT, BOIS_ALL, lattes, R } = C.lib;
  const NEW = [];
  const addN = (id, d) => { if (!GEN[id]) { GEN[id] = Object.assign({ noFix: true }, d); NEW.push(id); } };
  const sel = (id, label, options, def) => ({ id, label, type: "select", options, def });
  const tab = (k, nom, x, y, z, dx, dy, e) => lattes(dy, k.w, 0).forEach((s) => k.pl(nom, x, y + s.pos, z, dx, s.w, e == null ? k.e : e));
  const f1 = (v) => (Math.round(v * 10) / 10).toString();
  const svgMM = (W, H, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${f1(W)}mm" height="${f1(H)}mm" viewBox="0 0 ${f1(W)} ${f1(H)}" font-family="Helvetica, Arial, sans-serif">${body}</svg>`;
  const TXT = (x, y, t, s, a) => `<text x="${f1(x)}" y="${f1(y)}" font-size="${s || 8}" fill="#333"${a ? ` text-anchor="${a}"` : ""}>${t}</text>`;
  const PIECE = 'fill="#f3e7d3" stroke="#000" stroke-width="0.5"', CUT = 'fill="#fff" stroke="#c0392b" stroke-width="0.4"';
  const deco = (nom, x, y, z, dx, dy, dz, mat) => Object.assign(box(nom, x, y, z, dx, dy, dz, mat || "metal"), { deco: true });

  // =================== ATELIER ===================
  addN("etabli_roubo", {
    titre: "Établi de menuisier massif (type Roubo)", cat: "Atelier", mots: "etabli roubo menuisier massif lourd plateau epais presse valet chiens rabotage traditionnel",
    resume: "L'établi traditionnel : plateau de 70–100 mm en planches collées, piètement en carrelets assemblé à tenons, presse avant, trous de valet et de chiens.",
    params: [DIM("L", "Longueur", 1500, 2400, 1800), DIM("l", "Largeur du plateau", 450, 650, 550), DIM("H", "Hauteur (≈ poignet, bras tendu)", 800, 950, 860), pBois("pin", ["pin", "douglas", "chene", "libre"])],
    build(p) { const k = K(p), { L, l, H } = p, T = 3 * k.e; lattes(l, k.w, 0).forEach((s) => [0, 1, 2].forEach((j) => k.pl("Plateau (3 épaisseurs collées)", 0, s.pos, H - T + j * k.e, L, s.w, k.e)));
      const xs = [150, L - 220]; xs.forEach((x) => [40, l - 110].forEach((y) => { k.ca("Pied (2 carrelets collés)", x, y, 0, 70, 70, H - T); k.ca("Pied (2 carrelets collés)", x, y, 0, 70, 70, H - T); })); xs.forEach((x) => [150, H - T - 140].forEach((z) => k.ca("Traverse de pied (tenon)", x, 110, z, 70, l - 220, 70))); [150].forEach((z) => [40, l - 110].forEach((y) => k.ca("Entretoise longue (démontable)", 220, y, z, L - 440, 70, 70)));
      k.pl("Mâchoire de presse avant", 0, -k.e * 2, H - 250, 500, k.e * 2, 250); return k.b; },
    montage: () => [["Pieds + traverses", ["Pied (2 carrelets collés)", "Traverse de pied (tenon)"]], ["Entretoises", ["Entretoise longue (démontable)"]], ["Plateau", ["Plateau (3 épaisseurs collées)"]], ["Presse", ["Mâchoire de presse avant"]]],
    autresFourn: () => [["Vis de presse (vis d'établi en acier ou en bois, ou kit de presse avant)", 1], ["Valet d'établi Ø 19–20", 2], ["Chiens d'établi (bois ou laiton)", 4], ["Boulons d'établi (« bed bolts ») M12 × 200 pour entretoises démontables", 4]],
    quinc: () => [["Colle vinylique D3 (plateau)", "2 kg"], ["Chevilles bois (tenons tirés à l'aiguille)", 8]],
    etapes: (p) => [`Plateau : planches collées sur chant en 3 épaisseurs (≈ ${3 * 27} mm), joints décalés, dressé au rabot ou à la défonceuse sur traîneau (fiche Défonceuse).`, "Pieds en 2 carrelets collés, traverses à tenons-mortaises chevillés ; entretoises longues boulonnées (démontable pour le déménagement).", "Hauteur : le plat de la main posé sur le plateau, bras tendu (≈ hauteur du poignet).", "Trous Ø 20 pour valet et chiens alignés avec la presse ; affleurer la face avant des pieds avec le plateau (on y bride les longues pièces)."], machines: ["serre_joints"] });
  addN("table_mft", {
    titre: "Table multifonction perforée (MFT, trous Ø 20 tous les 96 mm)", cat: "Atelier", mots: "mft table multifonction perforee trous 20 mm 96 grille serrage atelier festool rail",
    resume: "Plateau MDF/CP perforé d'une grille de trous Ø 20 au pas de 96 mm : butées, serre-joints et rail s'y fixent partout. Gabarit de perçage fourni.",
    params: [DIM("L", "Longueur", 800, 1800, 1200), DIM("l", "Largeur", 600, 1000, 800), DIM("H", "Hauteur", 800, 950, 880), pPan("MDF18")],
    build(p) { const k = K(p), { L, l, H } = p; k.pa("Plateau perforé", 0, 0, H - k.pe, L, l, k.pe); [[60, 60], [L - 105, 60], [60, l - 105], [L - 105, l - 105]].forEach(([x, y]) => k.ta("Pied", x, y, 0, 45, 45, H - k.pe - 100)); [60, l - 105].forEach((y) => k.ta("Ceinture (100 mm sous le plateau : passage des serre-joints)", 60, y, H - k.pe - 145, L - 120, 45, 45)); return k.b; },
    plan2d(p) { let b = `<rect width="${p.L}" height="${p.l}" ${PIECE}/>`, n = 0; for (let x = 48 + ((p.L - 96) % 96) / 2; x < p.L - 40; x += 96) for (let y = 48 + ((p.l - 96) % 96) / 2; y < p.l - 40; y += 96) { b += `<circle cx="${f1(x)}" cy="${f1(y)}" r="10" ${CUT}/>`; n++; } return { svg: svgMM(p.L, p.l, b), n }; },
    montage: () => [["Piètement", ["Pied", "Ceinture (100 mm sous le plateau : passage des serre-joints)"]], ["Plateau", ["Plateau perforé"]]],
    autresFourn: () => [["Gabarit de perçage MFT (planche percée Ø 20 au pas de 96) — ou CNC", 1], ["Mèche Ø 20 à pointe + guide de perçage", 1], ["Butées Ø 20 et serre-joints de table (presses rapides MFT)", 4]],
    quinc: () => [["Vis 5×60 + colle", 30]],
    etapes: () => ["Le pas de 96 mm est un standard : les accessoires du commerce (butées, serre-joints, équerres) s'y adaptent.", "Perçage parfaitement d'équerre : gabarit en CP perforé (2 trous de référence + 1 trou de perçage), décalé de trou en trou ; ou plateau perforé à la CNC (fablab).", "Ceinture à 100 mm sous le plateau : les serre-joints passent dessous.", "Plateau = consommable : se change quand il est usé."] });
  addN("compas_defonceuse", {
    titre: "Compas de défonceuse (cercles et arcs parfaits)", cat: "Outils", mots: "compas defonceuse cercle arc rond plateau rond gabarit pivot trous",
    resume: "Une planchette fixée sous la semelle de la défonceuse, percée d'une série de trous de pivot : cercles parfaits de 100 à 1 500 mm.",
    params: [DIM("Rmax", "Rayon maxi", 300, 800, 600)],
    build(p) { const k = K(Object.assign({}, p, { panneau: "CP18", ep: 9 })); k.pa("Bras de compas (CP 9 / MDF 10)", 0, 0, 0, p.Rmax + 150, 120, 9); return k.b; },
    plan2d(p) { const W = p.Rmax + 150; let b = `<rect width="${W}" height="120" rx="20" ${PIECE}/><circle cx="75" cy="60" r="20" ${CUT}/>`; for (let r = 50; r <= p.Rmax; r += 10) b += `<circle cx="${f1(75 + r + 6)}" cy="60" r="2" ${CUT}/>` + (r % 50 === 0 ? TXT(75 + r + 6, 80, "R" + r, 4, "middle") : ""); b += TXT(10, 112, "trou central : passage de la fraise Ø 6–8 ; pivots à R + Ø fraise / 2 (fraise Ø 12 : +6 mm)", 5); return { svg: svgMM(W, 120, b) }; },
    montage: () => [["Bras", ["Bras de compas (CP 9 / MDF 10)"]]],
    quinc: () => [["Vis de semelle (celles de la semelle d'origine, plus longues)", 3], ["Clou ou tourillon Ø 4 (pivot)", 1]],
    etapes: () => ["Démonter la semelle plastique d'origine, s'en servir de gabarit pour les trous de fixation.", "Trous de pivot tous les 10 mm (rayon mesuré au bord de la fraise côté pièce : intérieur ou extérieur du cercle selon qu'on garde le disque ou le trou).", "Plusieurs passes de 5–6 mm de profondeur ; martyr dessous, la pièce vissée par le centre."] });
  addN("table_poncage", {
    titre: "Table de ponçage aspirante", cat: "Atelier", mots: "table poncage aspirante poussiere aspiration downdraft caisson perfore atelier",
    resume: "Caisson étanche dont le dessus perforé aspire la poussière sous la pièce pendant le ponçage. Se branche sur l'aspirateur d'atelier.",
    params: [DIM("L", "Longueur", 500, 1200, 800), DIM("l", "Largeur", 400, 700, 500), DIM("H", "Hauteur du caisson", 120, 250, 150), pPan("MDF18")],
    build(p) { const k = K(p), e = k.pe, { L, l, H } = p; k.pa("Fond", 0, 0, 0, L, l, e); [0, l - e].forEach((y) => k.pa("Côté long", 0, y, e, L, e, H)); [0, L - e].forEach((x) => k.pa("Côté court (raccord Ø 100)", x, e, e, e, l - 2 * e, H)); k.pa("Dessus perforé", 0, 0, H + e, L, l, e); k.pa("Chicane (répartit l'aspiration)", e, R(l / 2), e, L - 2 * e, e, H - 30); return k.b; },
    plan2d(p) { let b = `<rect width="${p.L}" height="${p.l}" ${PIECE}/>`, n = 0; for (let x = 30; x < p.L - 20; x += 25) for (let y = 30; y < p.l - 20; y += 25) { b += `<circle cx="${x}" cy="${y}" r="4" ${CUT}/>`; n++; } return { svg: svgMM(p.L, p.l, b), n }; },
    montage: () => [["Caisson", ["Fond", "Côté long", "Côté court (raccord Ø 100)", "Chicane (répartit l'aspiration)"]], ["Dessus", ["Dessus perforé"]]],
    autresFourn: () => [["Raccord d'aspiration Ø 100 / 58 (selon aspirateur)", 1], ["Tapis antidérapant perforé (sur le dessus)", 1]],
    quinc: () => [["Vis 4×40 + colle (étanchéité)", 30], ["Joint silicone", 1]],
    etapes: () => ["Trous Ø 8 tous les 25 mm (gabarit), au foret à la colonne ; ou rainures parallèles à la scie sur table.", "Caisson collé étanche, raccord d'aspiration sur un côté ; chicane intérieure pour aspirer sur toute la surface.", "Masque FFP2 quand même : la table capte surtout ce qui tombe."] });
  addN("gabarit_tenons", {
    titre: "Gabarit à tenons et mortaises pour défonceuse", cat: "Outils", mots: "gabarit tenon mortaise defonceuse bague copiage assemblage serie",
    resume: "Deux gabarits en MDF avec fenêtres découpées : la défonceuse avec bague de copiage fait la mortaise ; le gabarit de tenon détoure le tenon assorti.",
    params: [DIM("lt", "Largeur du tenon", 20, 80, 40), DIM("et", "Épaisseur du tenon", 8, 25, 12), NB("bg", "Bague de copiage (Ø ext.)", 10, 30, 17), NB("fr", "Fraise (Ø)", 6, 16, 8)],
    build(p) { const k = K(Object.assign({}, p, { panneau: "MDF18", ep: 12 })); k.pa("Gabarit de mortaise", 0, 0, 0, 200, 150, 12); k.pa("Gabarit de tenon", 220, 0, 0, 200, 150, 12); k.ta("Butée / guide", 0, -45, 0, 200, 45, 45); return k.b; },
    plan2d(p) { const o = (p.bg - p.fr) / 2, wm = p.lt + 2 * o, hm = p.et + 2 * o; return { svg: svgMM(430, 160, `<rect x="5" y="5" width="200" height="150" ${PIECE}/><rect x="${f1(105 - wm / 2)}" y="${f1(80 - hm / 2)}" width="${f1(wm)}" height="${f1(hm)}" rx="${f1(p.bg / 2)}" ${CUT}/>${TXT(105, 150, "mortaise : fenêtre " + f1(wm) + " × " + f1(hm), 6, "middle")}<rect x="225" y="5" width="200" height="150" ${PIECE}/><rect x="${f1(325 - (p.lt + 2 * o + 2 * p.fr) / 2)}" y="${f1(80 - (p.et + 2 * o + 2 * p.fr) / 2)}" width="${f1(p.lt + 2 * o + 2 * p.fr)}" height="${f1(p.et + 2 * o + 2 * p.fr)}" ${CUT}/><rect x="${f1(325 - p.lt / 2 - o)}" y="${f1(80 - p.et / 2 - o)}" width="${f1(p.lt + 2 * o)}" height="${f1(p.et + 2 * o)}" rx="2" ${PIECE}/>${TXT(325, 150, "tenon : îlot " + f1(p.lt + 2 * o) + " × " + f1(p.et + 2 * o), 6, "middle")}`) }; },
    montage: () => [["Gabarits", ["Gabarit de mortaise", "Gabarit de tenon", "Butée / guide"]]],
    quinc: () => [["Vis 4×30", 6]],
    etapes: (p) => [`Décalage de copiage = (bague ${p.bg} − fraise ${p.fr}) / 2 = ${f1((p.bg - p.fr) / 2)} mm : la fenêtre du gabarit est plus grande que la mortaise de 2 × ce décalage.`, "Découper la fenêtre avec précision (scie sur table / défonceuse sur règles) : toute erreur se retrouve sur chaque pièce.", "Mortaise aux coins arrondis : arrondir les angles du tenon à la râpe, ou équarrir la mortaise au ciseau.", "Essai sur chutes jusqu'à un ajustement « à frottement doux »."] });

  // =================== JARDIN ===================
  addN("boite_a_livres", {
    titre: "Boîte à livres (bibliothèque de rue)", cat: "Jardin", ext: true, mots: "boite a livres bibliotheque de rue partage livres echange quartier poteau porte vitree",
    resume: "Petite armoire à toit débordant et porte vitrée (plexi) sur un poteau : on dépose un livre, on en prend un.",
    params: [DIM("L", "Largeur", 400, 900, 600), DIM("H", "Hauteur", 400, 1000, 700), DIM("P", "Profondeur", 250, 400, 300), NB("n", "Tablettes", 1, 3, 2), pBois("douglas", BOIS_EXT)],
    build(p) { const k = K(p), { L, H, P } = p, zp = 1000; k.add("Poteau 90 × 90", "POT90", R(L / 2 - 45), R(P / 2 - 45), 0, 90, 90, zp); [0, L - k.e].forEach((x) => lattes(P, k.w, 0).forEach((s) => k.pl("Côté", x, s.pos, zp, k.e, s.w, H))); lattes(L - 2 * k.e, k.w, 0).forEach((s) => k.pl("Dos", k.e + s.pos, P - k.e, zp, s.w, k.e, H)); tab(k, "Fond", k.e, 0, zp, L - 2 * k.e, P - k.e); for (let i = 1; i <= p.n; i++) tab(k, "Tablette", k.e, 0, zp + R(i * H / (p.n + 1)), L - 2 * k.e, P - k.e - 20);
      tab(k, "Toit (2 pans en vrai)", -50, -60, zp + H, L + 100, P + 120); k.ta("Cadre de porte", 0, -45, zp, 45, 20, H); k.ta("Cadre de porte", L - 45, -45, zp, 45, 20, H); k.ta("Cadre de porte", 45, -45, zp, L - 90, 20, 45); k.ta("Cadre de porte", 45, -45, zp + H - 45, L - 90, 20, 45); return k.b; },
    montage: () => [["Poteau", ["Poteau 90 × 90"]], ["Caisson", ["Côté", "Dos", "Fond", "Tablette"]], ["Toit + porte", ["Toit (2 pans en vrai)", "Cadre de porte"]]],
    autresFourn: (p) => [[`Plexiglas 4 mm (porte), ${p.L - 60} × ${p.H - 60}`, 1], ["Bardeaux / feutre bitumé / zinc (toit)", 1], ["Plot béton ou pied de poteau à enfoncer", 1]],
    quinc: () => [["Charnières inox", 2], ["Loquet aimanté (sans serrure)", 1], ["Vis inox 4×40", 80], ["Joint mousse (porte)", "3 m"]],
    etapes: () => ["Toit débordant et porte avec joint : les livres doivent rester au sec (c'est le point clé).", "Fond percé de 2 trous d'aération (condensation) grillagés.", "Sur le domaine public : demander l'accord de la mairie ; en limite de propriété, sur ton terrain."] });
  addN("boite_colis", {
    titre: "Boîte à colis sécurisée", cat: "Jardin", ext: true, mots: "boite a colis livraison colis securisee coffre portail entree trappe",
    resume: "Coffre en bois à trappe de dépôt basculante (anti-retour) et porte de récupération à cadenas : les livreurs déposent, personne ne reprend.",
    params: [DIM("L", "Largeur", 400, 800, 550), DIM("H", "Hauteur", 500, 1000, 700), DIM("P", "Profondeur", 350, 600, 450), pPan("CP18"), pBois("douglas", BOIS_EXT)],
    build(p) { const k = K(p), e = k.pe, { L, H, P } = p; k.pa("Fond", 0, 0, 0, L, P, e); [0, L - e].forEach((x) => k.pa("Côté", x, 0, e, e, P, H)); k.pa("Dos", e, P - e, e, L - 2 * e, e, H); k.pa("Porte basse (récupération, cadenas)", e, -e, e, L - 2 * e, e, R(H * 0.55)); k.pa("Trappe de dépôt (basculante)", e, -e, R(H * 0.55) + e, L - 2 * e, e, R(H * 0.45) - e); k.pa("Volet anti-retour intérieur", e, e + 40, R(H * 0.55), L - 2 * e, e, R(H * 0.3)); k.pa("Toit", -20, -30, H + e, L + 40, P + 50, e); return k.b; },
    montage: () => [["Caisson", ["Fond", "Côté", "Dos"]], ["Portes", ["Porte basse (récupération, cadenas)", "Trappe de dépôt (basculante)", "Volet anti-retour intérieur"]], ["Toit", ["Toit"]]],
    autresFourn: () => [["Cadenas ou serrure à clé", 1], ["Pieds réglables ou socle + fixation au sol / mur (anti-vol)", 1], ["Étiquette « Dépôt de colis »", 1]],
    quinc: () => [["Charnières inox (dont 1 piano pour la trappe)", 4], ["Butées de trappe", 2], ["Vis inox", 60]],
    etapes: () => ["Trappe haute basculante : le colis glisse dedans, le volet intérieur retombe et empêche d'y passer la main.", "Porte basse à clé pour récupérer ; fixer la boîte au sol ou au mur.", "Contreplaqué extérieur (CTBX) peint ou lames, toit en pente."] });
  addN("arche_jardin", {
    titre: "Arche / tonnelle de jardin (rosiers, glycine)", cat: "Jardinage", ext: true, mots: "arche tonnelle jardin rosier glycine grimpante passage treillis entree allee",
    resume: "Deux échelles en treillis reliées par un toit plat ou cintré : passage fleuri au-dessus d'une allée.",
    params: [DIM("l", "Largeur du passage", 800, 1600, 1100), DIM("P", "Profondeur", 300, 800, 500), DIM("H", "Hauteur", 2000, 2500, 2200), pBois("douglas", BOIS_EXT)],
    build(p) { const k = K(p), { l, P, H } = p, W = l + 140; [[0, 0], [0, P - 70], [W - 70, 0], [W - 70, P - 70]].forEach(([x, y]) => k.ca("Montant", x, y, 0, 70, 70, H)); [0, W - 70].forEach((x) => { for (let z = 300; z < H - 100; z += 300) k.ta("Barreau de treillis", x + 12, 70, z, 45, P - 140, 25); }); [0, P - 45].forEach((y) => k.ta("Sablière (cintrée en vrai, option)", -100, y, H, W + 200, 45, 120)); for (let y = 60; y < P - 60; y += 150) k.ta("Traverse de toit", -50, y, H + 120, W + 100, 45, 45); return k.b; },
    montage: () => [["Échelles latérales", ["Montant", "Barreau de treillis"]], ["Toit", ["Sablière (cintrée en vrai, option)", "Traverse de toit"]]],
    quinc: () => [["Pieds de poteau à enfoncer ou à sceller", 4], ["Vis inox 5×70", 60], ["Fil de tension + œillets (palissage)", 1]],
    etapes: () => ["Sablières découpées en arc (gabarit tracé avec une latte souple) pour une arche cintrée, ou droites.", "Ancrage solide : une glycine adulte pèse lourd et prend le vent.", "Planter les grimpantes au pied, côté intérieur, et les palisser sur les barreaux."] });
  addN("pont_jardin", {
    titre: "Petit pont de jardin (ruisseau, bassin)", cat: "Jardin", ext: true, mots: "pont jardin bassin ruisseau passerelle arche japonais garde corps",
    resume: "Deux limons cintrés (ou droits) et un platelage, garde-corps facultatif : passerelle de 1,5 à 3 m.",
    params: [DIM("L", "Longueur", 1200, 3000, 2000), DIM("l", "Largeur", 600, 1200, 800), DIM("f", "Flèche de l'arc", 0, 400, 200), pBois("douglas", BOIS_EXT)],
    build(p) { const k = K(p), { L, l } = p; [0, l - 63].forEach((y) => k.add("Limon cintré (bastaing découpé)", "BAST", 0, y, 0, L, 63, 175)); for (let x = 0; x < L - 100; x += k.w + 8) k.pl("Lame de platelage", x, -30, 175, k.w, l + 60, k.e); [0, l - 45].forEach((y) => { k.ta("Poteau de garde-corps", 100, y, 175, 45, 45, 800); k.ta("Poteau de garde-corps", L - 145, y, 175, 45, 45, 800); k.ta("Main courante", 100, y, 975, L - 200, 45, 45); }); return k.b; },
    plan2d(p) { const L = p.L, f = p.f, sc = 0.2; let top = [], bot = []; for (let i = 0; i <= 30; i++) { const x = L * i / 30, y = f * Math.sin(Math.PI * i / 30); top.push(f1(x * sc + 5) + "," + f1((f - y) * sc + 5)); bot.push(f1(x * sc + 5) + "," + f1((f - y + 175) * sc + 5)); } return { svg: svgMM(L * sc + 10, (f + 175) * sc + 20, `<polygon points="${top.join(" ")} ${bot.reverse().join(" ")}" ${PIECE}/>${TXT(5, (f + 175) * sc + 15, `limon ${L} mm, flèche ${f} mm (échelle 1/5) — découper dans un bastaing ${f + 175 > 175 ? "large ou 2 bastaings collés" : ""}`, 5)}`) }; },
    montage: () => [["Limons", ["Limon cintré (bastaing découpé)"]], ["Platelage", ["Lame de platelage"]], ["Garde-corps", ["Poteau de garde-corps", "Main courante"]]],
    quinc: () => [["Vis inox 5×60", 120], ["Boulons M10 (poteaux)", 8], ["Plots / pieux d'appui (berges)", 4]],
    etapes: (p) => [p.f > 0 ? `Arc de ${p.f} mm : tracer avec une latte souple ou le gabarit, découper à la scie sauteuse ; au-delà de 100 mm de flèche, coller 2 bastaings pour avoir la hauteur.` : "Limons droits.", "Appuis sur berges stables (plots béton ou pieux), jamais directement sur la terre.", "Lames rainurées antidérapantes, espacées de 8 mm ; garde-corps si la chute dépasse 50 cm ou pour des enfants."] });
  addN("potager_keyhole", {
    titre: "Potager en trou de serrure (keyhole) avec composteur central", cat: "Jardinage", ext: true, mots: "potager keyhole trou de serrure composteur central sureleve rond permaculture",
    resume: "Potager surélevé rond (ou carré) avec une encoche d'accès et un panier à compost au centre qui nourrit et humidifie la terre.",
    params: [DIM("D", "Diamètre / côté", 1500, 2500, 1800), DIM("H", "Hauteur", 400, 800, 600), pBois("douglas", BOIS_EXT)],
    build(p) { const k = K(p), { D, H } = p, n = 12; for (let i = 0; i < n; i++) { if (i === 0) continue; const a = 2 * Math.PI * i / n, x = D / 2 + (D / 2 - 30) * Math.cos(a), y = D / 2 + (D / 2 - 30) * Math.sin(a); for (let z = 0; z < H - 10; z += k.w) k.pl("Paroi (segments de planches, coupe 15°)", R(x - D * Math.PI / n / 2), R(y - k.e / 2), z, R(D * Math.PI / n), k.e, Math.min(k.w, H - z)); }
      k.b.push(deco("Panier à compost central (grillage)", R(D / 2 - 200), R(D / 2 - 200), 0, 400, 400, H + 200)); return k.b; },
    montage: () => [["Paroi", ["Paroi (segments de planches, coupe 15°)"]]],
    autresFourn: (p) => [["Grillage galvanisé (panier central Ø 40, H " + (p.H + 200) + ")", "1,5 m"], ["Carton, branchages, compost, terre (lasagnes)", "≈ " + R(Math.PI * Math.pow(p.D / 2000, 2) * p.H / 1000 * 10) / 10 + " m³"]],
    quinc: () => [["Piquets d'angle + vis inox", 60]],
    etapes: (p) => ["Paroi en segments de planches à 12 côtés (coupes à 15°), l'un remplacé par l'encoche d'accès qui mène au centre.", "Panier central en grillage : on y verse épluchures et eau d'arrosage, les nutriments diffusent dans tout le bac.", "Remplissage en lasagnes : branchages, carton, déchets verts, compost, terre ; la terre descend en pente du centre vers le bord.", "Diamètre ≤ 2 m : on atteint tout depuis l'encoche sans marcher dans le bac."] });
  addN("bac_reserve_eau", {
    titre: "Bac potager à réserve d'eau (auto-arrosant)", cat: "Jardinage", ext: true, mots: "bac auto arrosant reserve eau potager balcon meche tuyau remplissage trop plein wicking bed",
    resume: "Une réserve d'eau au fond (gravier ou caissons), séparée de la terre par un géotextile ; la terre boit par capillarité : arrosage tous les 1–2 semaines.",
    params: [DIM("L", "Longueur", 600, 2000, 1200), DIM("l", "Largeur", 400, 800, 500), DIM("H", "Hauteur", 350, 800, 450), pBois("douglas", BOIS_EXT)],
    build(p) { const k = K(p), { L, l, H } = p; for (let z = 0; z < H - 10; z += k.w) { const h = Math.min(k.w, H - z); k.pl("Paroi longue", 0, 0, z, L, k.e, h); k.pl("Paroi longue", 0, l - k.e, z, L, k.e, h); k.pl("Paroi courte", 0, k.e, z, k.e, l - 2 * k.e, h); k.pl("Paroi courte", L - k.e, k.e, z, k.e, l - 2 * k.e, h); } tab(k, "Fond", k.e, k.e, 0, L - 2 * k.e, l - 2 * k.e); k.b.push(deco("Tube de remplissage Ø 40", 40, 40, 0, 40, 40, H + 80)); k.b.push(deco("Réserve (gravier / caissons)", k.e, k.e, k.e, L - 2 * k.e, l - 2 * k.e, 120, "autre")); return k.b; },
    montage: () => [["Caisse", ["Paroi longue", "Paroi courte", "Fond"]]],
    autresFourn: (p) => [["Bâche EPDM ou film épais (étanchéité intérieure)", `${p.L + 2 * p.H} × ${p.l + 2 * p.H} mm`], ["Gravier / billes d'argile (réserve 10–15 cm) ou caissons alvéolés", "≈ " + R(p.L * p.l * 120 / 1e6) + " L"], ["Géotextile (séparation)", 1], ["Tube PVC Ø 40 (remplissage) + trop-plein Ø 20 à 12 cm du fond", 2]],
    quinc: () => [["Vis inox 4×50", 40], ["Agrafes (bâche)", 50]],
    etapes: () => ["Bâcher l'intérieur, remplir le fond de gravier sur 10–15 cm, tube de remplissage jusqu'au fond, trop-plein juste au-dessus de la réserve.", "Géotextile sur la réserve, quelques « mèches » de terre (pots perforés) qui plongent dans l'eau.", "Remplir de terreau, arroser par le dessus la première fois, ensuite par le tube jusqu'à ce que le trop-plein coule."] });

  // =================== ENFANTS ===================
  addN("arc_en_ciel", {
    titre: "Arc-en-ciel empilable (Waldorf / Montessori)", cat: "Enfants", mots: "arc en ciel empilable waldorf montessori jouet bois arcs couleurs grimms",
    resume: "6 à 12 arcs concentriques découpés dans un panneau épais, peints de couleurs différentes : jeu libre, tunnel, berceau, pont. Gabarit de tous les arcs.",
    params: [NB("n", "Nombre d'arcs", 4, 12, 7), DIM("R", "Rayon extérieur", 100, 400, 200), DIM("e", "Épaisseur (profondeur)", 30, 80, 50)],
    _arcs(p) { const w = (p.R - 20) / p.n; return Array.from({ length: p.n }, (_, i) => ({ ro: R(p.R - i * w), ri: R(p.R - (i + 1) * w + 1) })); },
    build(p) { const k = K(Object.assign({}, p, { bois: "pin" })), as = GEN.arc_en_ciel._arcs(p); as.forEach((a) => k.b.push(Object.assign(box("Arc (gabarit)", R(p.R - a.ro), 0, 0, 2 * a.ro, p.e, a.ro, "bois"), { stock: "LCPIN" }))); return k.b.map((b, i) => i > 0 ? Object.assign(b, { cache: true }) : b); },
    plan2d(p) { const as = GEN.arc_en_ciel._arcs(p), col = ["#e53935", "#fb8c00", "#fdd835", "#43a047", "#1e88e5", "#3949ab", "#8e24aa", "#d81b60", "#00acc1", "#7cb342", "#f4511e", "#6d4c41"]; let b = ""; as.forEach((a, i) => { b += `<path d="M${f1(p.R - a.ro + 5)},${p.R + 5} A${a.ro},${a.ro} 0 0 1 ${f1(p.R + a.ro + 5)},${p.R + 5} L${f1(p.R + a.ri + 5)},${p.R + 5} A${a.ri},${a.ri} 0 0 0 ${f1(p.R - a.ri + 5)},${p.R + 5} Z" fill="${col[i % col.length]}" fill-opacity="0.35" stroke="#000" stroke-width="0.4"/>`; }); return { svg: svgMM(2 * p.R + 10, p.R + 10, b), n: as.length }; },
    montage: () => [["Arcs", ["Arc (gabarit)"]]],
    autresFourn: (p) => [[`Panneau lamellé-collé ou bois massif ${p.e} mm (ou 2 épaisseurs collées)`, `${2 * p.R + 20} × ${p.R + 20} mm`], ["Peintures à l'eau jouet (norme EN 71-3) ou teintures aquarelle", p.n]],
    quinc: () => [],
    etapes: () => ["Découpe à la scie à ruban (lame fine) ou sauteuse en partant de l'arc extérieur ; chaque coupe libère un arc (le trait de scie fait le jeu entre arcs).", "Poncer intérieur et extérieur (tambour), arrondir toutes les arêtes.", "Peinture diluée (on voit le veinage) ou teinture, puis cire ; aucune finition toxique."] });
  addN("blocs_construction", {
    titre: "Jeu de blocs de construction en bois", cat: "Enfants", mots: "blocs construction jeu enfant cubes kapla planchettes briques bois unit blocks",
    resume: "Un set de blocs aux proportions modulaires (1 – 2 – 4) : cubes, briques, planches, colonnes, triangles. Tout le débit dans un seul carrelet et des planchettes.",
    params: [DIM("u", "Module (côté du cube)", 25, 50, 35), NB("q", "Quantité de base", 4, 20, 8), pBois("pin", ["pin", "chene", "libre"])],
    build(p) { const k = K(p), u = p.u, q = p.q; const add = (nom, n, dx, dy, dz) => { for (let i = 0; i < n; i++) k.b.push(Object.assign(box(nom, (i % 6) * (dx + 5), Math.floor(i / 6) * (dy + 5), 0, dx, dy, dz, "bois"), { stock: k.m.CA, cache: i > 2 })); };
      add("Cube " + u, q * 2, u, u, u); add("Brique 2 × 1", q * 2, 2 * u, u, u); add("Brique 4 × 1", q, 4 * u, u, u); add("Colonne 1 × 4", q, u, u, 4 * u); add("Planchette 4 × 1 × ½", q * 2, 4 * u, u, u / 2); add("Triangle (cube coupé en diagonale)", q, u, u, u); return k.b.map((b, i) => Object.assign(b, { x: b.x + (i % 3) * 0, y: b.y })); },
    montage: () => [["Blocs", ["Cube", "Brique 2 × 1", "Brique 4 × 1", "Colonne 1 × 4", "Planchette 4 × 1 × ½", "Triangle (cube coupé en diagonale)"]]],
    quinc: () => [["Sac ou caisse de rangement", 1]],
    etapes: (p) => [`Tout part d'un carrelet raboté à ${p.u} × ${p.u} : butée sur la scie à onglets pour des longueurs parfaitement identiques (u, 2u, 4u).`, "Poncer chaque bloc dans un sac avec de l'abrasif ou à la ponceuse à disque ; arêtes cassées.", "Bois clair sans finition ou cire d'abeille ; quelques blocs teintés pour le jeu."] });
  addN("tangram_puzzles", {
    titre: "Tangram et puzzles en bois", cat: "Jeux", mots: "tangram puzzle bois casse tete jeu enfant formes pieces carre",
    resume: "Le tangram (7 pièces d'un carré) dans un plateau, à découper dans une planchette : gabarit 1:1.",
    params: [DIM("c", "Côté du carré", 80, 300, 150), DIM("e", "Épaisseur", 6, 20, 12)],
    build(p) { const k = K(Object.assign({}, p, { panneau: "CP18", ep: p.e })); k.pa("Carré à découper (7 pièces)", 0, 0, 0, p.c, p.c, p.e); k.pa("Plateau / boîte", -15, -15, -6, p.c + 30, p.c + 30, 6); return k.b; },
    plan2d(p) { const c = p.c, P = (pts, col) => `<polygon points="${pts.map(([x, y]) => f1(5 + x * c) + "," + f1(5 + y * c)).join(" ")}" fill="${col}" fill-opacity="0.35" stroke="#000" stroke-width="0.5"/>`; return { svg: svgMM(c + 10, c + 10, P([[0, 0], [1, 0], [0.5, 0.5]], "#e53935") + P([[0, 0], [0.5, 0.5], [0, 1]], "#1e88e5") + P([[1, 0], [1, 0.5], [0.75, 0.25]], "#fdd835") + P([[0.75, 0.25], [1, 0.5], [0.75, 0.75], [0.5, 0.5]], "#43a047") + P([[0.5, 0.5], [0.75, 0.75], [0.25, 0.75]], "#fb8c00") + P([[0.25, 0.75], [0.75, 0.75], [0.5, 1], [0, 1]], "#8e24aa") + P([[1, 0.5], [1, 1], [0.5, 1]], "#00acc1")) }; },
    montage: () => [["Pièces", ["Carré à découper (7 pièces)", "Plateau / boîte"]]],
    quinc: () => [["Colle (cadre du plateau)", 1]],
    etapes: () => ["Coller le gabarit, découper à la scie à chantourner (lame fine) ou au laser ; les 7 pièces doivent reformer le carré.", "Poncer les chants légèrement, teinter chaque pièce d'une couleur.", "Plateau : cadre de baguettes collé sur une plaque : on range les pièces dedans."] });
  addN("busy_board", {
    titre: "Tableau d'activités (busy board) Montessori", cat: "Enfants", mots: "busy board tableau activites montessori bebe loquets serrure interrupteur roues manipulation",
    resume: "Panneau de contreplaqué où l'on fixe loquets, verrous, interrupteurs, roues, fermetures éclair… pour les petites mains de 1 à 4 ans.",
    params: [DIM("L", "Largeur", 400, 1000, 600), DIM("H", "Hauteur", 300, 800, 450), pPan("CP18")],
    build(p) { const k = K(p); k.pa("Panneau", 0, 0, 0, p.L, k.pe, p.H); [0, p.L - 45].forEach((x) => k.ta("Pied / support incliné", x, -200, 0, 45, 200, 45)); return k.b; },
    montage: () => [["Panneau", ["Panneau", "Pied / support incliné"]]],
    autresFourn: () => [["Loquets, targettes, crochets, chaînette de porte", 5], ["Interrupteur + LED à piles (circuit fermé, sans 230 V)", 1], ["Roues / engrenages / boulier", 3], ["Fermeture éclair, boutons pression, lacets sur tissu", 3], ["Miroir incassable, sonnette de vélo", 2]],
    quinc: () => [["Vis courtes (ne doivent pas traverser)", 50]],
    etapes: () => ["Pièces solides, vissées (pas collées), sans petites pièces détachables (< 3,2 cm = risque d'étouffement).", "Aucun aimant puissant ni pile bouton accessible (compartiment vissé).", "Arêtes arrondies, panneau fixé au mur ou très stable."] });
  addN("theatre_marionnettes", {
    titre: "Théâtre de marionnettes (pliant)", cat: "Enfants", mots: "theatre marionnettes castelet enfant pliant rideau spectacle",
    resume: "Castelet en 3 panneaux articulés avec ouverture de scène, tablette et rideau : se plie contre un mur.",
    params: [DIM("L", "Largeur du panneau central", 500, 900, 700), DIM("H", "Hauteur", 1000, 1500, 1300), pPan("CP18")],
    build(p) { const k = K(Object.assign({}, p, { ep: p.ep || 12 })), { L, H } = p; k.pa("Panneau central (ouverture de scène)", 0, 0, 0, L, k.pe, H); [-R(L / 2), L].forEach((x) => k.pa("Volet latéral", x, 0, 0, R(L / 2), k.pe, H)); k.pa("Tablette de scène", 0, -150, R(H * 0.55), L, 150, k.pe); return k.b; },
    plan2d(p) { const { L, H } = p, sc = 0.25; return { svg: svgMM(L * sc + 10, H * sc + 10, `<rect x="5" y="5" width="${L * sc}" height="${H * sc}" ${PIECE}/><rect x="${5 + L * 0.15 * sc}" y="${5 + H * 0.12 * sc}" width="${L * 0.7 * sc}" height="${H * 0.33 * sc}" rx="8" ${CUT}/>${TXT(8, H * sc, "échelle 1/4", 5)}`) }; },
    montage: () => [["Panneaux", ["Panneau central (ouverture de scène)", "Volet latéral"]], ["Tablette", ["Tablette de scène"]]],
    autresFourn: () => [["Tissu (rideau) + tringle tourillon Ø 12", 1], ["Peinture tableau noir (dos : décors à la craie)", 1]],
    quinc: () => [["Charnières", 4], ["Crochets / équerres de tablette", 2]],
    etapes: () => ["Ouverture de scène à hauteur des bras levés de l'enfant à genoux derrière.", "Volets à charnières : il tient debout ouvert en Z, se plie à plat.", "Peinture extérieure, peinture ardoise au dos pour dessiner les décors."] });

  // =================== CUISINE, SALLE DE BAIN, BUREAU ===================
  addN("egouttoir", {
    titre: "Égouttoir à vaisselle en bois", cat: "Maison", mots: "egouttoir vaisselle bois assiettes verres cuisine evier",
    resume: "Rangée de tourillons sur 2 longerons pour les assiettes, grille à lattes pour les verres, plateau d'égouttage.",
    params: [DIM("L", "Longueur", 300, 600, 450), NB("n", "Assiettes", 6, 16, 10), pBois("chene", ["chene", "libre"])],
    build(p) { const k = K(p), L = p.L; [0, 200].forEach((y) => k.ta("Longeron", 0, y, 0, L, 30, 30)); for (let i = 0; i < p.n; i++) [0, 200].forEach((y) => k.b.push(Object.assign(box("Tourillon Ø 10 (séparateur)", R(20 + i * (L - 40) / (p.n - 1)), y + 10, 30, 10, 10, 120, "bois"), { stock: k.m.TA }))); for (let x = 0; x < L; x += 40) k.pl("Latte (grille à verres)", x, 250, 0, 25, 150, 10); return k.b; },
    montage: () => [["Longerons + tourillons", ["Longeron", "Tourillon Ø 10 (séparateur)"]], ["Grille", ["Latte (grille à verres)"]]],
    quinc: () => [["Colle D3 / époxy", 1], ["Plateau d'égouttage inox ou plastique", 1]],
    etapes: () => ["Bois dur imputrescible (chêne, robinier, teck de récup), huile alimentaire renouvelée.", "Tourillons collés à l'époxy dans des trous inclinés de 10° (les assiettes penchent).", "Surélever (patins) pour que l'eau s'écoule."] });
  addN("tabouret_douche", {
    titre: "Tabouret / banc de douche", cat: "Maison", mots: "tabouret douche banc salle de bain lattes teck bois humide",
    resume: "Petit banc à lattes espacées en bois dur imputrescible, assemblé sans métal apparent.",
    params: [DIM("L", "Longueur", 350, 900, 450), DIM("H", "Hauteur", 350, 480, 450), pBois("chene", ["chene", "douglas", "libre"])],
    build(p) { const k = K(p), l = 300; for (let y = 0; y < l - 20; y += 50) k.pl("Latte d'assise", 0, y, p.H - 22, p.L, 40, 22); [40, p.L - 85].forEach((x) => { k.ta("Pied", x, 20, 0, 45, 45, p.H - 22); k.ta("Pied", x, l - 65, 0, 45, 45, p.H - 22); k.ta("Traverse", x, 20, p.H - 67, 45, l - 40, 45); }); return k.b; },
    montage: () => [["Pieds + traverses", ["Pied", "Traverse"]], ["Assise", ["Latte d'assise"]]],
    quinc: () => [["Tourillons Ø 10 + colle PU / époxy (pas de vis : rouille)", 16], ["Patins antidérapants", 4]],
    etapes: () => ["Teck, robinier, chêne, red cedar ou thermo-frêne ; huile de teck.", "Lattes espacées de 10 mm (l'eau s'écoule, le bois sèche).", "Assemblage tourillonné collé ; si vis, uniquement inox A4."] });
  addN("bureau_mural", {
    titre: "Bureau mural rabattable (secrétaire)", cat: "Maison", mots: "bureau mural rabattable secretaire petit espace pliant abattant casiers",
    resume: "Caisson mural peu profond dont l'abattant devient plan de travail ; casiers et étagère à l'intérieur.",
    params: [DIM("L", "Largeur", 600, 1200, 800), DIM("H", "Hauteur", 500, 900, 650), DIM("P", "Profondeur", 150, 300, 220), pPan("CP18")],
    build(p) { const k = K(p), e = k.pe, { L, H, P } = p, z0 = 750; [0, L - e].forEach((x) => k.pa("Côté", x, 0, z0, e, P, H)); [z0, z0 + H - e].forEach((z) => k.pa("Dessus / dessous", e, 0, z, L - 2 * e, P, e)); k.pa("Dos", e, P - e, z0 + e, L - 2 * e, e, H - 2 * e); k.pa("Tablette / casiers", e, 0, z0 + R(H * 0.55), L - 2 * e, P - e, e); k.pa("Abattant (plan de travail ouvert)", 0, -H + 40, z0, L, H - 40, e); [e, L - e - 45].forEach((x) => k.ta("Bras d'appui escamotable (sous l'abattant)", x, -H + 60, z0 - 45, 45, H - 60, 45)); return k.b; },
    montage: () => [["Caisson mural", ["Côté", "Dessus / dessous", "Dos", "Tablette / casiers"]], ["Abattant", ["Abattant (plan de travail ouvert)", "Bras d'appui escamotable (sous l'abattant)"]]],
    quinc: () => [["Charnières piano ou charnières d'abattant", 1], ["Compas d'abattant / chaînettes (2)", 2], ["Fixation murale (rail ou tasseau biseauté)", 1], ["Aimant / loquet de fermeture", 1]],
    etapes: () => ["Abattant à 75 cm du sol une fois ouvert (hauteur de bureau) ; compas ou chaînes pour supporter l'appui des coudes.", "Fixer au mur sur un tasseau biseauté (le caisson s'y accroche) et vis dans le bas.", "Passe-câbles au fond pour la lampe et le chargeur."] });
  addN("bibliotheque_echelle", {
    titre: "Bibliothèque échelle (adossée)", cat: "Rangement", mots: "bibliotheque echelle adossee etagere inclinee mur tablettes decroissantes",
    resume: "Deux montants inclinés contre le mur, tablettes de profondeur décroissante : étagère légère et graphique.",
    params: [DIM("L", "Largeur", 500, 1200, 700), DIM("H", "Hauteur", 1200, 2200, 1800), NB("n", "Tablettes", 3, 6, 5), pBois("pin", BOIS_ALL)],
    build(p) { const k = K(p), { L, H, n } = p, D = R(H * 0.2); [0, L - k.e].forEach((x) => k.pl("Montant (incliné en vrai)", x, 0, 0, k.e, 70, H)); for (let i = 0; i < n; i++) { const z = R(200 + i * (H - 350) / (n - 1)), d = R(D * (1 - z / H)) + 120; tab(k, "Tablette (profondeur décroissante)", k.e, -d + 70, z, L - 2 * k.e, d); } return k.b; },
    montage: () => [["Montants", ["Montant (incliné en vrai)"]], ["Tablettes", ["Tablette (profondeur décroissante)"]]],
    quinc: (p) => [["Vis 5×60 + colle (ou tasseaux d'appui)", p.n * 4], ["Fixation murale anti-basculement", 2]],
    etapes: (p) => [`Montants inclinés d'environ 10° (pied à ${R(p.H * 0.18)} mm du mur) : couper le haut et le bas en biais.`, "Tablettes horizontales (vérifier au niveau avec les montants inclinés), vissées-collées par l'extérieur.", "Toujours fixer en haut au mur : une étagère inclinée chargée peut glisser."] });

  NEW.forEach((id) => { const ps = GEN[id].params, i = ps.findIndex((d) => d.id === "panneau"); if (i >= 0 && !ps.some((d) => d.id === "ep")) ps.splice(i + 1, 0, C.lib.pEp()); const j = ps.findIndex((d) => d.id === "bois"); if (j >= 0 && !ps.some((d) => d.id === "essence")) ps.splice(j + 1, 0, ...C.lib.pLibre()); });
  G.VAGUE6 = { NEW };
})(window);
