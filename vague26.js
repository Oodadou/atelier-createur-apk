/* Vague 26 : autonomie — socle de cuve IBC, rehausse de récupérateur, coffre à batteries, abri de pompe,
   toilettes sèches, clayettes de conservation, garde-manger. */
(function (G) {
  "use strict";
  const C = G.COMMERCE, GEN = C.GEN, box = C.lib.box, F = C.FAM;
  const { K, pBois, pPan, DIM, NB, BOIS_EXT, lattes, R } = C.lib;
  const NEW = [], addN = (id, d) => { if (!GEN[id]) { GEN[id] = Object.assign({ noFix: true }, d); NEW.push(id); } };
  const addF = (id, cfg, fam) => { if (!GEN[id]) { GEN[id] = Object.assign(fam(cfg), { noFix: true }); NEW.push(id); } };
  const deco = (nom, x, y, z, dx, dy, dz, mat) => Object.assign(box(nom, x, y, z, dx, dy, dz, mat || "metal"), { deco: true });

  // ---------- socle surélevé pour cuve IBC 1000 L ----------
  addN("support_cuve_ibc", {
    titre: "Socle surélevé pour cuve IBC 1000 L (arrosage par gravité)", cat: "Autonomie", ext: true, mots: "cuve ibc 1000 litres socle support rehausse recuperateur eau pluie gravite arrosage palette autonomie",
    resume: "Plateforme en poteaux 70 × 70 sur dalles : la cuve pleine (1 tonne) en hauteur donne de la pression pour arroser sans pompe et remplir un arrosoir sous le robinet.",
    params: [DIM("H", "Hauteur du plateau", 300, 900, 500), DIM("L", "Longueur (côté robinet)", 1250, 1400, 1300), DIM("P", "Profondeur", 1050, 1250, 1100), pBois("autoclave", BOIS_EXT)],
    build(p) { const k = K(p), { H, L, P } = p, zt = H - k.e - 70, hp = zt - 50;
      const xs = [0, R(L / 2 - 35), L - 70], ys = [0, R(P / 2 - 35), P - 70];
      xs.forEach((x) => ys.forEach((y) => { k.b.push(deco("Dalle béton 30 × 30 (sur sol compacté, de niveau)", x - 115, y - 115, 0, 300, 300, 50, "metal")); k.ca("Poteau 70 × 70", x, y, 50, 70, 70, hp); }));
      ys.forEach((y) => k.ca("Longrine 70 × 70 (sur les poteaux)", 0, y, zt, L, 70, 70));
      lattes(L, k.w, 8).forEach((s) => k.pl("Plancher (planche)", s.pos, 0, zt + 70, s.w, P, k.e));
      const zc = 50 + Math.max(40, R(hp / 2 - 72));
      [-k.e, P].forEach((y) => k.pl("Contreventement (planche vissée sur les poteaux)", 0, y, zc, L, k.e, 145));
      [-k.e, L].forEach((x) => k.pl("Contreventement (planche vissée sur les poteaux)", x, 0, zc, k.e, P, 145));
      k.b.push(deco("Cuve IBC 1000 L (non fournie)", R((L - 1200) / 2), R((P - 1000) / 2), H, 1200, 1000, 1150, "autre"));
      return k.b; },
    montage: () => [["Plateforme", ["Poteau 70 × 70", "Longrine 70 × 70 (sur les poteaux)", "Contreventement (planche vissée sur les poteaux)", "Plancher (planche)"]]],
    autresFourn: () => [["Dalles béton 30 × 30 (ou plots / parpaings pleins)", 9], ["Gravier 0/20 pour le lit de pose (sacs)", 4], ["Cache opaque ou bâche noire pour la cuve (évite les algues)", 1]],
    quinc: (p) => [["Équerres renforcées 90 × 90 (poteaux ↔ longrines)", 18], ["Vis inox / traitées 6 × 80 (équerres et longrines)", 72], ["Vis 5 × 60 (plancher, contreventements)", 4 * Math.ceil(p.L / (145 + 8)) + 48]],
    etapes: (p) => [`Une cuve pleine pèse plus d'une tonne : sol décapé, compacté, lit de gravier, dalles parfaitement de niveau. Jamais sur de la terre meuble.`, `Hauteur ${p.H} mm = ${(p.H / 10000).toFixed(2).replace(".", ",")} bar de pression en plus au robinet (0,1 bar par mètre) : assez pour un tuyau poreux ou des goutteurs basse pression, pas pour un asperseur.`, "Poteaux d'aplomb, longrines vissées par équerres ; les planches de contreventement tout autour empêchent la plateforme de se déformer en losange.", "Robinet de la cuve en débord du plancher (côté longueur) pour glisser un arrosoir dessous.", p.H > 600 ? "Au-dessus de 60 cm : ajouter des écharpes (planches en diagonale) sur les 4 faces et caler la plateforme contre un mur. Ne jamais monter plus haut sans avis d'un pro : une tonne qui bascule, c'est dangereux." : "Hauteur raisonnable : la plateforme reste stable sans écharpes si les dalles sont bien posées.", "Cuve opaque ou habillée (bardage, bâche noire) : l'eau à la lumière verdit en quelques semaines. Grille / filtre à l'arrivée de la gouttière, trop-plein dirigé loin des fondations."] });

  // ---------- rehausse de récupérateur rond ----------
  addN("socle_recuperateur", {
    titre: "Rehausse pour récupérateur d'eau (200 à 500 L)", cat: "Autonomie", ext: true, mots: "rehausse socle recuperateur eau pluie tonneau fut cuve ronde arrosoir robinet tabouret",
    resume: "Tabouret très solide qui surélève le récupérateur pour glisser un arrosoir sous le robinet et gagner un peu de pression.",
    params: [DIM("D", "Diamètre du récupérateur", 450, 900, 650), DIM("H", "Hauteur", 300, 700, 450), pBois("autoclave", BOIS_EXT)],
    build(p) { const k = K(p), { D, H } = p, c = D + 40, zc = H - k.e - 145;
      [[0, 0], [c - 70, 0], [0, c - 70], [c - 70, c - 70]].forEach(([x, y]) => k.ca("Pied 70 × 70", x, y, 0, 70, 70, H - k.e));
      [zc, 80].forEach((z) => { const nm = z === zc ? "Ceinture haute (planche)" : "Entretoise basse (planche)";
        k.pl(nm, 70, 0, z, c - 140, k.e, 145); k.pl(nm, 70, c - k.e, z, c - 140, k.e, 145); k.pl(nm, 0, 70, z, k.e, c - 140, 145); k.pl(nm, c - k.e, 70, z, k.e, c - 140, 145); });
      k.ta("Traverse centrale (sous le plateau)", R(c / 2 - 22), k.e, H - k.e - 45, 45, c - 2 * k.e, 45);
      lattes(c, k.w, 4).forEach((s) => k.pl("Plateau (planches)", 0, s.pos, H - k.e, c, s.w, k.e));
      k.b.push(deco("Récupérateur (non fourni)", 20, 20, H, D, D, R(D * 1.3), "autre"));
      return k.b; },
    montage: () => [["Rehausse", ["Pied 70 × 70", "Ceinture haute (planche)", "Entretoise basse (planche)", "Traverse centrale (sous le plateau)", "Plateau (planches)"]]],
    autresFourn: () => [["Dalle ou pavés de niveau sous les pieds", 4]],
    quinc: () => [["Vis 6 × 80 inox / traitées (ceintures sur pieds)", 32], ["Vis 5 × 50 (plateau)", 24]],
    etapes: (p) => [`Un récupérateur de ${Math.round(Math.PI * (p.D / 2000) ** 2 * p.D * 1.3 / 1000 * 1000)} L environ pèse autant de kilos : pieds en 70 × 70, ceinture vissée sur 2 faces de chaque pied, posé sur des dalles de niveau.`, "Traverse centrale sous le plateau : les planches ne fléchissent pas au milieu.", "Robinet du récupérateur tourné vers l'extérieur, dépassant du plateau.", "Plus haut que 50 cm : visser la rehausse au mur (équerre) — un fût plein qui penche finit par tomber."] });

  // ---------- coffre technique ventilé pour batteries ----------
  addF("coffre_batteries", { titre: "Coffre technique ventilé pour batteries, régulateur et onduleur", cat: "Autonomie", mots: "coffre batteries solaire regulateur onduleur armoire technique ventile autonomie site isole cabane van energie",
    resume: "Meuble bas sur pieds : batteries au fond sur une tablette renforcée, régulateur et onduleur au-dessus, aération haute et basse, porte qui ferme (enfants, poussière).",
    p: { L: [600, 1200, 800], H: [600, 1200, 900], P: [350, 600, 450], por: [1, 2, 2], n: [1, 2, 1] }, fix: { socle: "pieds", hs: 100 }, pan: "CP18",
    quinc: [["Grilles d'aération 150 × 150 (2 en bas, 2 en haut)", 4], ["Charnières", 4], ["Loquet / serrure", 1], ["Plaque fibre-ciment ou tôle derrière l'onduleur (option)", 1]],
    etapes: ["Batteries en bas (les plus lourdes : 30 kg pour 100 Ah en plomb, 12 kg en LiFePO4) sur le fond renforcé ; tablette au-dessus pour le régulateur, l'onduleur, les fusibles et le sectionneur.", "Aération : grilles basses à l'avant, hautes à l'arrière. Batteries plomb ouvertes : elles dégagent de l'hydrogène en charge — aération haute obligatoire et aucun appareil qui fait des étincelles dans le même compartiment.", "Onduleur et régulateur chauffent : 10 cm d'air autour, jamais dans un caisson fermé sans grilles.", "Fusible ou disjoncteur DC au plus près de la borne + de chaque batterie, sectionneur accessible sans ouvrir le coffre (sur le côté).", "Pas en plein soleil, pas sous 0 °C pour le lithium : un garage ou un cellier tempéré est idéal."] }, F.caisson);

  // ---------- abri / coffre de pompe ----------
  addF("abri_pompe", { titre: "Coffre de pompe / surpresseur (isolé, hors gel)", cat: "Autonomie", ext: true, mots: "abri pompe coffre surpresseur pompe jardin hors gel isolation bruit cuve recuperateur eau puits",
    resume: "Petit coffre extérieur pour la pompe de surface ou le surpresseur près de la cuve : à l'abri de la pluie et du soleil, isolé contre le gel et le bruit, porte en façade pour l'entretien.",
    p: { L: [450, 900, 600], H: [400, 800, 550], P: [350, 700, 450], por: [1, 2, 1], n: [0, 1, 0] }, fix: { socle: "pieds", hs: 60 }, ext: true, pan: "lames",
    quinc: [["Polystyrène extrudé 30 mm (isolation intérieure)", 2], ["Charnières inox", 2], ["Crochet / loquet", 1], ["Grille d'aération (moteur)", 2], ["Passe-tuyaux (trous Ø 40 + mousse)", 2]],
    etapes: ["Pompe posée sur un tapis caoutchouc (anti-vibration), à moins de 1 m au-dessus du niveau bas de l'eau si c'est une pompe de surface.", "Isolant collé à l'intérieur (sauf autour du moteur) + câble chauffant thermostaté ou petite lampe hors-gel : une pompe qui gèle éclate.", "Deux grilles d'aération : le moteur doit refroidir. Trous de passage pour les tuyaux et le câble, colmatés à la mousse.", "Purge en point bas pour vidanger l'hiver si on ne met pas de hors-gel.", "Prise et câble 230 V : boîte étanche IP55, ligne protégée par un différentiel 30 mA."] }, F.caisson);

  // ---------- toilettes sèches ----------
  addN("toilettes_seches", {
    titre: "Toilettes sèches à sciure (avec bac à sciure)", cat: "Autonomie", mots: "toilettes seches sciure seau compost lunette wc ecologique eau autonomie cabane jardin",
    resume: "Caisson avec plateau relevable, seau inox de 20 L sous une lunette du commerce, et compartiment à sciure avec couvercle : 0 L d'eau par passage.",
    params: [DIM("L", "Largeur de la partie toilettes", 420, 600, 460), DIM("P", "Profondeur", 520, 650, 560), DIM("H", "Hauteur d'assise", 400, 480, 440), { id: "sci", label: "Bac à sciure intégré", type: "select", options: [["oui", "Oui, sur le côté"], ["non", "Non"]], def: "oui" }, pPan("CP18"), pBois("pin")],
    build(p) { const k = K(p), e = k.pe, { L, P, H } = p, sci = p.sci === "oui", Lt = sci ? L + e + 250 : L, pf = 120;
      k.pa("Côté", 0, 0, 0, e, P, H - e); k.pa("Côté", Lt - e, 0, 0, e, P, H - e);
      k.pa("Façade avant (amovible pour sortir le seau)", e, 0, 0, Lt - 2 * e, e, H - e); k.pa("Dos", e, P - e, 0, Lt - 2 * e, e, H - e);
      k.pa("Fond", e, e, 0, Lt - 2 * e, P - 2 * e, e);
      if (sci) k.pa("Séparation (bac à sciure)", L, e, e, e, P - 2 * e, H - 2 * e);
      k.pa("Dessus fixe (charnières)", 0, P - pf, H - e, Lt, pf, e);
      k.pa("Plateau d'assise relevable (trou Ø 320 au-dessus du seau)", 0, 0, H - e, sci ? L + e : Lt, P - pf, e);
      if (sci) k.pa("Couvercle du bac à sciure", L + e, 0, H - e, Lt - L - e, P - pf, e);
      const xc = sci ? R((e + L) / 2) : R(Lt / 2), yc = R((P - pf) / 2) + 20;
      k.b.push(deco("Seau inox 20 L sur cale (bord à 1 cm sous le plateau)", xc - 150, yc - 150, e, 300, 300, H - 2 * e - 10, "metal"));
      k.b.push(deco("Lunette + abattant du commerce", xc - 185, 15, H, 370, 440, 40, "autre"));
      return k.b; },
    montage: () => [["Caisson", ["Côté", "Fond", "Dos", "Séparation (bac à sciure)", "Façade avant (amovible pour sortir le seau)"]], ["Dessus", ["Dessus fixe (charnières)", "Plateau d'assise relevable (trou Ø 320 au-dessus du seau)", "Couvercle du bac à sciure"]]],
    autresFourn: () => [["Seaux inox 20 L (un en service, un de rechange)", 2], ["Lunette + abattant standard", 1], ["Sciure / copeaux de bois non traité (sac de 20 kg)", 1], ["Petite pelle ou gobelet pour la sciure", 1]],
    quinc: () => [["Charnière piano (plateau) + 2 charnières (couvercle)", 1], ["Taquets / tourniquets (façade amovible)", 2], ["Vis 4 × 40", 40], ["Patins", 4]],
    etapes: (p) => ["Poser le seau, mesurer : le bord doit arriver à 1 cm sous le plateau (cale en bois sous le seau) ; tracer le trou Ø 320 juste au-dessus, découper à la scie sauteuse.", "Plateau relevable sur charnière piano côté mur : on le soulève pour sortir le seau ; façade avant amovible en option pour le sortir par devant.", "Huile dure ou vernis sur tout l'intérieur (humidité, nettoyage facile).", "Usage : une poignée de sciure au fond du seau vide, un gobelet après chaque passage ; pas d'odeur si la sciure couvre bien.", "Vidage tous les 3 à 5 jours (2 personnes) dans un composteur dédié, avec paille ou feuilles ; compost mûr après 18 à 24 mois, pour les arbres et les fleurs plutôt que les légumes racines.", "Autorisées en France (arrêté du 7 septembre 2009) : compostage sur sa propre parcelle, sans nuisance ni écoulement."] });

  // ---------- clayettes de conservation empilables ----------
  addN("clayette_fruits", {
    titre: "Clayettes de conservation empilables (pommes, poires, pommes de terre)", cat: "Autonomie", mots: "clayette cagette conservation pommes poires pommes de terre courges fruitier cave cellier empilable stockage recolte",
    resume: "Cagettes à fond ajouré et coins surélevés : elles s'empilent en laissant passer l'air, pour garder la récolte tout l'hiver à la cave ou au cellier.",
    params: [DIM("L", "Longueur", 400, 800, 600), DIM("P", "Largeur", 300, 500, 400), DIM("H", "Hauteur des bords", 60, 145, 100), NB("n", "Nombre (empilées)", 1, 8, 4), pBois("pin", ["pin", "douglas", "palette", "libre"])],
    build(p) { const k = K(p), { L, P, H, n } = p, e = k.e, et = 12 + H + 30;
      for (let i = 0; i < n; i++) { const z = i * et;
        lattes(P, 70, 20).forEach((s) => k.pl("Latte de fond (refendue 12 mm)", 0, s.pos, z, L, s.w, 12));
        k.pl("Tête (planche de bout)", 0, 0, z + 12, e, P, H); k.pl("Tête (planche de bout)", L - e, 0, z + 12, e, P, H);
        k.pl("Latte de côté (refendue 12 mm)", e, 0, z + 12 + H - 45, L - 2 * e, 12, 45); k.pl("Latte de côté (refendue 12 mm)", e, P - 12, z + 12 + H - 45, L - 2 * e, 12, 45);
        [[e, 12], [L - e - 45, 12], [e, P - 57], [L - e - 45, P - 57]].forEach(([x, y]) => k.ta("Coin d'empilage (dépasse de 30 mm)", x, y, z + 12, 45, 45, H + 30)); }
      return k.b; },
    montage: () => [["Clayette", ["Tête (planche de bout)", "Latte de fond (refendue 12 mm)", "Latte de côté (refendue 12 mm)", "Coin d'empilage (dépasse de 30 mm)"]]],
    quinc: (p) => [["Pointes annelées / vis 3 × 30", p.n * 40], ["Colle extérieure", 1]],
    etapes: () => ["Refendre des planches à 12 mm (scie sur table) pour les lattes : légères et solides.", "Lattes de fond espacées de 2 cm : l'air passe sous chaque fruit.", "Les coins dépassent de 30 mm : la clayette du dessus repose sur eux et laisse un vide d'aération entre les niveaux.", "Bois brut, sans vernis ni traitement (contact alimentaire, odeur).", "Conservation : fruits sains seulement, sans se toucher, à 4–8 °C dans le noir et l'humidité (cave) ; trier chaque semaine. Pommes et poires loin des légumes (l'éthylène les fait germer)."] });

  // ---------- garde-manger grillagé ----------
  addN("garde_manger", {
    titre: "Garde-manger grillagé (cellier, mur nord, cave)", cat: "Autonomie", mots: "garde manger moustiquaire grillage cellier conservation fromage legumes frais sans frigo ventile autonomie cave",
    resume: "Armoire ventilée sur pieds, côtés et porte en moustiquaire inox, étagères à claire-voie : conserver au frais sans électricité, à l'abri des mouches et des souris.",
    params: [DIM("L", "Largeur", 500, 1000, 700), DIM("H", "Hauteur", 800, 1800, 1300), DIM("P", "Profondeur", 300, 500, 400), NB("n", "Étagères (en plus du fond)", 1, 6, 3), pBois("pin", ["pin", "douglas", "chene", "libre"])],
    build(p) { const k = K(p), { L, H, P, n } = p, e = k.e, z0 = 150, hu = H - z0 - e;
      [[0, 0], [L - 45, 0], [0, P - 45], [L - 45, P - 45]].forEach(([x, y]) => k.ta("Montant (tasseau 45 × 45)", x, y, 0, 45, 45, H - e));
      lattes(P, k.w, 0).forEach((s) => k.pl("Dessus (planches)", 0, s.pos, H - e, L, s.w, e));
      for (let i = 0; i <= n; i++) { const z = R(z0 + i * hu / (n + 1)), nm = i === 0 ? "Fond" : "Étagère";
        const tn = i === 0 ? "Traverse de fond" : "Traverse d'étagère";
        k.ta(tn, 45, 0, z - 45, L - 90, 45, 45); k.ta(tn, 45, P - 45, z - 45, L - 90, 45, 45);
        lattes(L - 90, 70, 15).forEach((s) => k.pl(nm + " (lattes à claire-voie)", 45 + s.pos, 0, z, s.w, P, 15)); }
      k.ta("Montant de porte", 0, -27, z0, 45, 27, H - e - z0); k.ta("Montant de porte", L - 45, -27, z0, 45, 27, H - e - z0);
      k.ta("Traverse de porte", 45, -27, z0, L - 90, 27, 45); k.ta("Traverse de porte", 45, -27, H - e - 45, L - 90, 27, 45);
      k.b.push(deco("Moustiquaire inox (côté)", -2, 45, z0, 2, P - 90, hu, "metal"), deco("Moustiquaire inox (côté)", L, 45, z0, 2, P - 90, hu, "metal"), deco("Moustiquaire inox (dos)", 45, P, z0, L - 90, 2, hu, "metal"), deco("Moustiquaire inox (porte)", 45, -14, z0 + 45, L - 90, 2, hu - 90, "metal"));
      return k.b; },
    montage: () => [["Bâti", ["Montant (tasseau 45 × 45)", "Traverse de fond", "Traverse d'étagère", "Fond (lattes à claire-voie)", "Étagère (lattes à claire-voie)", "Dessus (planches)"]], ["Porte", ["Montant de porte", "Traverse de porte"]]],
    autresFourn: (p) => [["Toile moustiquaire inox maille 1 mm (m²)", Math.ceil((2 * p.P + 2 * p.L) * (p.H - 150) / 1e6 * 10) / 10], ["Baguettes de finition 6 × 20 (pour plaquer la toile)", Math.ceil((p.H * 6 + p.L * 4 + p.P * 4) / 2400)]],
    quinc: (p) => [["Charnières", p.H > 1200 ? 3 : 2], ["Loquet / aimant de porte", 1], ["Agrafes inox 10 mm", 1], ["Vis 4 × 60 (traverses)", 8 * (p.n + 1) + 8], ["Vis 3,5 × 30 (lattes)", 12 * (p.n + 1)]],
    etapes: () => ["Placer contre un mur nord, dans un cellier, une cave ou un appentis : le garde-manger garde frais par l'air qui circule, pas par le froid.", "Toile inox (les souris rongent le plastique et l'alu fin), tendue et agrafée puis plaquée par des baguettes vissées.", "Étagères à claire-voie (15 mm entre les lattes) : l'air passe partout ; pieds de 15 cm pour nettoyer dessous.", "Bois brut ou huile alimentaire, jamais de lasure à l'intérieur.", "Fromages, œufs, beurre, légumes frais, conserves entamées : 8–12 °C dans un cellier bien ventilé."] });

  // fiches existantes : liens vers les nouveaux modèles
  const lier = (fid, ids) => { const f = (G.FICHES || []).find((x) => x.id === fid); if (f) f.liens = [...new Set((f.liens || []).concat(ids))]; };
  lier("a_eau_pluie", ["support_cuve_ibc", "socle_recuperateur", "abri_pompe"]); lier("a_toilettes", ["toilettes_seches"]); lier("a_solaire", ["coffre_batteries"]);

  NEW.forEach((id) => { const ps = GEN[id].params, i = ps.findIndex((d) => d.id === "panneau"); if (i >= 0 && !ps.some((d) => d.id === "ep")) ps.splice(i + 1, 0, C.lib.pEp()); const j = ps.findIndex((d) => d.id === "bois"); if (j >= 0 && !ps.some((d) => d.id === "essence")) ps.splice(j + 1, 0, ...C.lib.pLibre()); });
  G.VAGUE26 = { NEW };
})(window);
