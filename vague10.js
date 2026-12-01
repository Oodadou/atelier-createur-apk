/* Vague 10 : transat, abri de jardin, ping-pong, palets, grenouille, cible, lit au sol, table basse relevable,
   tête de lit à rangements, planche en bois de bout, bloc à couteaux, serre-livres. */
(function (G) {
  "use strict";
  const C = G.COMMERCE, GEN = C.GEN, box = C.lib.box, F = C.FAM;
  const { K, pBois, pPan, DIM, NB, BOIS_INT, BOIS_EXT, BOIS_ALL, lattes, R } = C.lib;
  const NEW = [], addN = (id, d) => { if (!GEN[id]) { GEN[id] = Object.assign({ noFix: true }, d); NEW.push(id); } };
  const sel = (id, label, options, def) => ({ id, label, type: "select", options, def });
  const tab = (k, nom, x, y, z, dx, dy, e) => lattes(dy, k.w, 0).forEach((s) => k.pl(nom, x, y + s.pos, z, dx, s.w, e == null ? k.e : e));
  const f1 = (v) => (Math.round(v * 10) / 10).toString();
  const svgMM = (W, H, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${f1(W)}mm" height="${f1(H)}mm" viewBox="0 0 ${f1(W)} ${f1(H)}" font-family="Helvetica, Arial, sans-serif">${body}</svg>`;
  const deco = (nom, x, y, z, dx, dy, dz, mat) => Object.assign(box(nom, x, y, z, dx, dy, dz, mat || "metal"), { deco: true });
  const D = 180 / Math.PI;
  // barre de section (ex × ey) allant de (y1,z1) à (y2,z2) dans le plan de profil, à l'abscisse x
  const bar = (k, f, nom, x, y1, z1, y2, z2, ex, ey) => { const len = R(Math.hypot(y2 - y1, z2 - z1)), n0 = k.b.length; k[f](nom, x, y1, z1, ex, ey, len); k.b.slice(n0).forEach((b) => { b.tilt = { a: -Math.atan2(y2 - y1, z2 - z1) * D, ax: "x", o: [x, y1, z1] }; }); return len; };

  addN("transat", {
    titre: "Transat pliant en toile (chilienne)", cat: "Jardin", ext: true, mots: "transat chilienne chaise longue pliante toile plage jardin relax",
    resume: "Trois cadres en bois dur articulés et une toile : le transat de plage classique, réglable sur 3 crans.",
    params: [DIM("l", "Largeur", 500, 650, 560), DIM("L", "Longueur du grand cadre", 1100, 1300, 1200), pBois("chene", ["chene", "douglas", "pin", "libre"])],
    build(p) { const k = K(p), { l, L } = p, e = 45, ang = 40 / D;
      const By = R(L * Math.cos(ang)), Bz = R(L * Math.sin(ang)), Py = R(0.42 * By), Pz = R(0.42 * Bz), Qy = By + 150, Ny = R(Py + 0.75 * (Qy - Py)), Nz = R(Pz * 0.25), My = R(0.8 * By), Mz = R(0.8 * Bz);
      [0, l - e].forEach((x) => bar(k, "ta", "Grand cadre : montant", x, 0, 0, By, Bz, e, e));
      [e, l - 2 * e].forEach((x) => bar(k, "ta", "Cadre arrière (pieds) : montant", x, Py, Pz, Qy, 0, e, e));
      [2 * e, l - 3 * e].forEach((x) => bar(k, "ta", "Béquille (crans de réglage) : montant", x, Ny, Nz, My, Mz, e, e));
      k.ta("Traverse (tourillon Ø 25 ou tasseau)", 0, 0, 0, l, 30, 30); k.ta("Traverse (tourillon Ø 25 ou tasseau)", 0, By - 15, Bz - 15, l, 30, 30); k.ta("Traverse (tourillon Ø 25 ou tasseau)", e, Qy - 15, 0, l - 2 * e, 30, 30); k.ta("Traverse (tourillon Ø 25 ou tasseau)", 2 * e, My - 15, Mz - 15, l - 4 * e, 30, 30);
      const n0 = k.b.length; k.b.push(deco("Toile (non fabriquée)", e, By, Bz, l - 2 * e, 3, R(Math.hypot(By - 150, Bz - 330)), "autre")); k.b[n0].tilt = { a: -Math.atan2(150 - By, 330 - Bz) * D, ax: "x", o: [e, By, Bz] };
      return k.b; },
    montage: () => [["Cadres", ["Grand cadre : montant", "Cadre arrière (pieds) : montant", "Béquille (crans de réglage) : montant", "Traverse (tourillon Ø 25 ou tasseau)"]]],
    autresFourn: (p) => [["Toile de transat (coton épais / toile acrylique) largeur " + (p.l - 60) + " mm", "1,5 m"], ["Boulons M8 + écrous borgnes + rondelles (articulations)", 4]],
    quinc: () => [["Colle PU + tourillons", 6]],
    etapes: () => ["Grand cadre (dossier + assise) ; cadre de pieds articulé au tiers ; petite béquille qui se cale dans 3 encoches à l'arrière du grand cadre (3 inclinaisons).", "Encoches de réglage : 3 crans de 40 mm, en arrondi (la béquille ne doit pas sauter).", "Toile clouée ou enroulée sur les traverses haute et basse, ourlets cousus (fourreaux).", "Bois dur (hêtre, chêne, frêne), arêtes arrondies, huile."] });

  addN("abri_jardin", {
    titre: "Abri de jardin / remise à outils (ossature bois)", cat: "Jardin", ext: true, mots: "abri de jardin remise cabane outils ossature bardage toit monopente porte",
    resume: "Ossature en tasseaux 45 × 70, plancher sur lambourdes, bardage en lames, toit monopente, porte et petite fenêtre.",
    params: [DIM("L", "Longueur", 1500, 3000, 2200), DIM("P", "Profondeur", 1000, 2500, 1600), DIM("H", "Hauteur avant", 1900, 2400, 2200), pBois("douglas", BOIS_EXT)],
    build(p) { const k = K(p), { L, P, H } = p, Hb = H - 300; [0, P - 70].forEach((y) => k.ca("Lambourde de plancher", 0, y, 0, L, 70, 70)); for (let x = 0; x < L; x += 600) k.ca("Lambourde de plancher", Math.min(x, L - 70), 70, 0, 70, P - 140, 70); tab(k, "Plancher (lames)", 0, 0, 70, L, P);
      const z0 = 70 + k.e; for (let x = 0; x < L; x += 600) { const xx = Math.min(x, L - 45); k.ta("Montant d'ossature", xx, 0, z0, 45, 70, H - z0); k.ta("Montant d'ossature", xx, P - 70, z0, 45, 70, Hb - z0); } [0, L - 45].forEach((x) => k.ta("Montant d'ossature", x, R(P / 2), z0, 45, 70, R((H + Hb) / 2) - z0));
      k.ta("Sablière", 0, 0, H, L, 70, 45); k.ta("Sablière", 0, P - 70, Hb, L, 70, 45); for (let x = 0; x < L; x += 600) { const n0 = k.b.length; k.ta("Chevron (pente)", Math.min(x, L - 45), -200, H + 45, 45, P + 400, 70); k.b[n0].tilt = { a: -Math.atan(300 / P) * D, ax: "x", o: [0, 0, H + 45] }; }
      for (let z = z0; z < Hb - 20; z += k.w + 5) { k.pl("Lame de bardage", 0, P, z, L, k.e, Math.min(k.w, Hb - z)); [-k.e, L].forEach((x) => k.pl("Lame de bardage", x, 0, z, k.e, P, Math.min(k.w, Hb - z))); }
      for (let z = z0; z < H - 20; z += k.w + 5) { k.pl("Lame de bardage (façade)", 0, -k.e, z, R(L * 0.3), k.e, Math.min(k.w, H - z)); k.pl("Lame de bardage (façade)", R(L * 0.3) + 800, -k.e, z, L - R(L * 0.3) - 800, k.e, Math.min(k.w, H - z)); }
      lattes(800, k.w, 0).forEach((s) => k.pl("Porte (lames + Z)", R(L * 0.3) + s.pos, -2 * k.e, z0, s.w, k.e, 1900)); return k.b; },
    montage: () => [["Plancher", ["Lambourde de plancher", "Plancher (lames)"]], ["Ossature", ["Montant d'ossature", "Sablière"]], ["Toit", ["Chevron (pente)"]], ["Bardage + porte", ["Lame de bardage", "Lame de bardage (façade)", "Porte (lames + Z)"]]],
    autresFourn: (p) => [["Couverture : bac acier, onduline ou bardeaux bitumés + volige OSB", `${R((p.L + 400) * (p.P + 400) / 1e5) / 10} m²`], ["Plots béton / pieds réglables (plancher)", Math.ceil(p.L / 600 + 1) * 2], ["Fenêtre (plexi / polycarbonate dans un cadre) 500 × 400", 1], ["Pare-pluie (derrière le bardage)", `${R(2 * (p.L + p.P) * p.H / 1e6 * 10) / 10} m²`]],
    quinc: () => [["Vis inox 5×70 (ossature)", 200], ["Vis inox 4×40 (bardage)", 400], ["Pentures + gonds + serrure", 1], ["Équerres / sabots", 30]],
    etapes: () => ["Démarches : jusqu'à 5 m² souvent sans formalité, de 5 à 20 m² déclaration préalable, au-delà permis (selon PLU) : vérifier avant.", "Plancher sur lambourdes posées sur plots, de niveau, à 10 cm du sol (ventilation).", "Murs à plat sur le plancher (montants tous les 60 cm), redressés, contreventés (écharpes ou OSB) ; pare-pluie puis bardage.", "Toit monopente (≥ 15 %), débords de 20 cm, gouttière vers un récupérateur."] });

  addN("table_ping_pong", {
    titre: "Table de ping-pong (dimensions officielles)", cat: "Jeux", mots: "table ping pong tennis de table officielle 2740 1525 contreplaque filet",
    resume: "Deux demi-plateaux en contreplaqué 18–22 mm sur piètements séparés : 2 740 × 1 525 × 760, ligne blanche, filet du commerce.",
    params: [sel("usage", "Usage", [["int", "Intérieur (MDF / CP)"], ["ext", "Extérieur (CP marine / CTBX)"]], "int"), pPan("CP18")],
    build(p) { const k = K(p), L = 2740, l = 1525, H = 760, e = k.pe; [0, L / 2].forEach((x0) => { k.pa("Demi-plateau", x0, 0, H - e, L / 2, l, e); [[x0 + 100, 100], [x0 + L / 2 - 170, 100], [x0 + 100, l - 170], [x0 + L / 2 - 170, l - 170]].forEach(([x, y]) => k.ca("Pied", x, y, 0, 70, 70, H - e - 70)); [100, l - 170].forEach((y) => k.ca("Ceinture", x0 + 60, y, H - e - 70, L / 2 - 120, 70, 70)); k.ca("Traverse sous plateau", x0 + R(L / 4) - 35, 100, H - e - 70, 70, l - 200, 70); }); k.b.push(deco("Filet (du commerce)", R(L / 2) - 2, -150, H, 4, l + 300, 152)); return k.b; },
    montage: () => [["Piètements", ["Pied", "Ceinture", "Traverse sous plateau"]], ["Plateaux", ["Demi-plateau"]]],
    autresFourn: (p) => [["Filet + poteaux de ping-pong (pince)", 1], ["Peinture bleu foncé ou vert mat + ruban/peinture blanche 20 mm (lignes)", 1], ...(p.usage === "ext" ? [["Peinture extérieure / vernis bateau", 1]] : [])],
    quinc: () => [["Vis 5×60 + colle", 60], ["Patins / vérins réglables", 8], ["Charnières de liaison (pliage) ou boulons d'assemblage", 4]],
    etapes: () => ["Plateau parfaitement plan : CP 18–22 mm (ou MDF 19–25 mm en intérieur), traverses tous les 70 cm dessous ; vérins réglables aux pieds.", "Lignes : bord blanc 20 mm tout autour, ligne centrale 3 mm (double), au ruban de masquage + peinture.", "Rebond réglementaire : une balle lâchée de 30 cm doit rebondir à ≈ 23 cm (contreplaqué épais et bien appuyé).", "Deux moitiés séparées : se rangent debout contre un mur."] });

  addN("planche_palets", {
    titre: "Planche de palets (jeu de palet breton / vendéen)", cat: "Jeux", mots: "palet breton vendeen planche plomb maitre jeu lancer bar",
    resume: "Planche carrée en peuplier ou hêtre sur laquelle on lance des palets de fonte vers le « maître ».",
    params: [sel("type", "Règle", [["breton", "Palet breton (planche 70 × 70)"], ["vendeen", "Palet vendéen (planche 60 × 60)"]], "breton"), pBois("pin", ["pin", "chene", "libre"])],
    build(p) { const k = K(p), c = p.type === "breton" ? 700 : 600; tab(k, "Planche (planches collées, 30–40 mm)", 0, 0, 0, c, c); [100, c - 145].forEach((y) => k.ta("Tasseau dessous (traverse)", 0, y, -45, c, 45, 45)); return k.b; },
    montage: () => [["Planche", ["Planche (planches collées, 30–40 mm)", "Tasseau dessous (traverse)"]]],
    autresFourn: () => [["Palets en fonte + maître (kit du commerce)", 1]],
    quinc: () => [["Vis 5×60 + colle", 12], ["Poignées (transport)", 2]],
    etapes: (p) => [`Planche ${p.type === "breton" ? "70 × 70 cm" : "60 × 60 cm"} en peuplier (le bois tendre amortit et retient les palets), épaisseur 30 à 40 mm.`, "Planches collées sur chant, traverses dessous (aucune vis sur le dessus).", "Distance de lancer : environ 5 m (breton)."] });

  addN("jeu_grenouille", {
    titre: "Jeu de la grenouille (tonneau)", cat: "Jeux", mots: "jeu de la grenouille tonneau palets trous fete guinguette",
    resume: "Caisse inclinée percée de trous, petits obstacles (moulin, pont) et grenouille en métal : on y lance des palets.",
    params: [DIM("L", "Largeur", 450, 700, 550), DIM("H", "Hauteur", 600, 900, 750), pPan("CP18")],
    build(p) { const k = K(p), e = k.pe, { L, H } = p, P = 550; [0, L - e].forEach((x) => k.pa("Côté", x, 0, 0, e, P, H)); k.pa("Façade", e, 0, 0, L - 2 * e, e, H - 100); k.pa("Plateau de jeu (percé)", e, 0, H - 100, L - 2 * e, P, e); k.pa("Fond / tiroirs", e, e, 0, L - 2 * e, P - e, e); for (let i = 1; i < 4; i++) k.pa("Cloison de cases", e + R(i * (L - 2 * e) / 4), e, e, e, P - 2 * e, H - 150); k.b.push(deco("Grenouille (fonte / laiton, du commerce)", R(L / 2 - 40), R(P / 2 - 40), H - 100 + e, 80, 80, 60, "metal")); return k.b; },
    montage: () => [["Caisse", ["Côté", "Façade", "Fond / tiroirs", "Cloison de cases"]], ["Plateau", ["Plateau de jeu (percé)"]]],
    autresFourn: () => [["Grenouille en fonte/laiton (bouche ouverte) + palets laiton", 1], ["Petits obstacles : moulin, pont (chutes)", 2]],
    quinc: () => [["Vis 4×40 + colle", 40], ["Pieds", 4]],
    etapes: () => ["Plateau percé de 8–10 trous Ø 60 (scie cloche) ; chaque trou tombe dans une case numérotée.", "Grenouille au centre (trou derrière sa bouche : meilleur score), moulin et pont devant certains trous.", "Points peints sur la façade de chaque case."] });

  addN("chevalet_cible", {
    titre: "Chevalet de cible (tir à l'arc, sarbacane)", cat: "Jeux", ext: true, mots: "cible tir a l arc chevalet support paille mousse sarbacane jardin",
    resume: "Chevalet en A incliné qui porte une cible en mousse ou une botte de paille.",
    params: [DIM("c", "Côté de la cible", 500, 1200, 800), pBois("douglas", BOIS_EXT)],
    build(p) { const k = K(p), c = p.c, H = c + 500, t = 15 / D, Ty = R(H * Math.sin(t)), Tz = R(H * Math.cos(t)), zt = 250, yt = R(zt * Math.tan(t));
      [0, c + 45].forEach((x) => { bar(k, "ta", "Montant avant (incliné)", x, 0, 0, Ty, Tz, 45, 70); bar(k, "ta", "Jambe arrière", x, Ty + 70, Tz - 40, Ty + R(0.45 * H) + 70, 0, 45, 45); });
      k.ta("Tablette d'appui de la cible", 0, yt - 130, zt, c + 90, 130, 45);
      const n0 = k.b.length; k.b.push(deco("Cible (mousse / paille)", 45, yt - 150, zt + 45, c, 150, c, "autre")); k.b[n0].tilt = { a: -15, ax: "x", o: [45, yt, zt + 45] }; return k.b; },
    montage: () => [["Chevalet", ["Montant avant (incliné)", "Jambe arrière", "Tablette d'appui de la cible"]]],
    autresFourn: (p) => [[`Cible en mousse ${p.c} × ${p.c} (ou botte de paille compressée)`, 1], ["Chaîne de limitation d'ouverture", 1]],
    quinc: () => [["Boulons M8 (charnière haute)", 2], ["Vis inox 5×60", 16]],
    etapes: () => ["Articulation en haut (boulons) et chaîne entre montants et jambes : il se replie.", "Prévoir un filet ou une zone dégagée derrière la cible ; jamais de tir vers une zone de passage."] });

  addN("lit_sol", {
    titre: "Lit au sol Montessori / cadre de lit bas", cat: "Enfants", mots: "lit au sol montessori cadre bas enfant bebe matelas lattes",
    resume: "Cadre bas sur lattes surélevées de 5 cm (aération), bords arrondis : l'enfant entre et sort seul.",
    params: [DIM("Lm", "Longueur du matelas", 1200, 2000, 1400), DIM("lm", "Largeur du matelas", 600, 1400, 700), DIM("hb", "Hauteur des bords", 100, 300, 150), pBois("pin", ["pin", "chene", "libre"])],
    build(p) { const k = K(p), { Lm, lm, hb } = p, e = k.e, L = Lm + 2 * e + 10, l = lm + 2 * e + 10; [0, l - e].forEach((y) => k.pl("Bord long", 0, y, 0, L, e, hb)); [0, L - e].forEach((x) => k.pl("Bord court", x, e, 0, e, l - 2 * e, hb)); [e, l - e - 45].forEach((y) => k.ta("Tasseau support de lattes (vissé au bord)", e, y, 5, L - 2 * e, 30, 45)); k.ta("Lambourde centrale (posée au sol)", e, R(l / 2 - 22), 0, L - 2 * e, 45, 50); for (let y = 0; y < Lm; y += 140) k.pl("Latte", e + 5 + Math.min(y, Lm - 70), e, 50, 70, l - 2 * e, 18); return k.b; },
    montage: () => [["Cadre", ["Bord long", "Bord court"]], ["Supports + lattes", ["Tasseau support de lattes (vissé au bord)", "Lambourde centrale (posée au sol)", "Latte"]]],
    quinc: () => [["Vis 5×60 + colle (ou tourillons)", 24], ["Vis 4×30 (lattes)", 40]],
    etapes: () => ["Lattes surélevées de 5 cm : le matelas respire (jamais posé directement au sol).", "Bords arrondis et poncés finement (quart-de-rond R10), finition huile alimentaire ou cire.", "Pièce sécurisée autour (prises, meubles fixés), le lit sert de point de repère."] });

  addF("table_basse_relevable", { titre: "Table basse à plateau relevable", cat: "Maison", mots: "table basse relevable plateau releve mecanisme bureau canape rangement", resume: "Caisson bas avec rangement ; le plateau se relève à hauteur de bureau grâce à un mécanisme du commerce.", p: { L: [800, 1200, 1000], H: [400, 480, 450], P: [500, 700, 550] }, fix: { socle: "plinthe", hs: 40, ouvert: true }, pan: "CP18", quinc: [["Mécanisme de table basse relevable (paire, à ressort)", 1], ["Vis du mécanisme", 16]], etapes: ["Le plateau est en 2 parties : la partie fixe et la partie relevable vissée sur le mécanisme ; respecter la notice (cotes de fixation).", "Rangement accessible sous la partie relevable."] }, F.caisson);
  function addF(id, cfg, fam) { if (!GEN[id]) { GEN[id] = Object.assign(fam(cfg), { noFix: true }); NEW.push(id); } }
  addF("tete_lit_rangement", { titre: "Tête de lit avec niches et tablettes", cat: "Maison", mots: "tete de lit rangement niches tablettes chevet integre chambre", resume: "Meuble peu profond posé derrière le lit : niches de chevet aux deux bouts, tablette au-dessus, liseuses intégrables.", p: { L: [1400, 2200, 1800], H: [800, 1200, 1000], P: [150, 300, 220], sep: [2, 4, 2], n: [1, 2, 1] }, fix: { socle: "plinthe", hs: 40, ouvert: true }, pan: "CP18", quinc: [["Liseuses LED orientables (option)", 2], ["Fixation murale anti-basculement", 2]] }, F.caisson);

  addN("planche_bois_de_bout", {
    titre: "Planche à découper en bois de bout (damier)", cat: "Petits objets", mots: "planche decouper bois de bout end grain damier boucher billot",
    resume: "Les fibres verticales ménagent les couteaux et la planche se referme : planche de boucher en damier de 2 essences.",
    params: [DIM("L", "Longueur", 250, 600, 400), DIM("l", "Largeur", 200, 450, 300), DIM("e", "Épaisseur", 30, 60, 40), DIM("b", "Largeur des bandes", 25, 60, 40), pBois("chene", ["chene", "libre"])],
    build(p) { const k = K(p), n = Math.ceil(p.l / p.b); for (let i = 0; i < n; i++) k.ca("Bande de carrelet (2 essences alternées)", 0, i * p.b, 0, p.L + 100, p.b, p.b); return k.b; },
    plan2d(p) { let b = ""; for (let i = 0; i * p.b < p.L; i++) for (let j = 0; j * p.b < p.l; j++) b += `<rect x="${i * p.b}" y="${j * p.b}" width="${p.b}" height="${p.b}" fill="${(i + j) % 2 ? "#e9d3a9" : "#8a5a33"}" stroke="#000" stroke-width="0.2"/>`; return { svg: svgMM(p.L, p.l, b) }; },
    montage: () => [["Collages successifs", ["Bande de carrelet (2 essences alternées)"]]],
    quinc: () => [["Colle D3 alimentaire (contact alimentaire)", 1], ["Pieds caoutchouc", 4], ["Huile minérale / cire de planche", 1]],
    etapes: (p) => [`1er collage : bandes de ${p.b} mm alternées (érable / noyer, ou chêne / hêtre), en long.`, `Recouper ce panneau en travers en tranches de ${p.e} mm (scie sur table + traîneau, butée) : on obtient des « bandes de bout ».`, "Retourner une tranche sur deux (décalage d'un carré) et coller toutes les tranches : le damier apparaît, fibres verticales.", "Aplanir : ponceuse à bande ou défonceuse sur traîneau (PAS la raboteuse : le bois de bout éclate et est projeté).", "Huile minérale alimentaire, plusieurs couches, puis cire ; rigole à jus à la défonceuse (option)."] });

  addN("bloc_couteaux", {
    titre: "Bloc à couteaux (fentes ou tiges)", cat: "Petits objets", mots: "bloc couteaux range couteaux cuisine fentes incline bois",
    resume: "Bloc incliné en planches collées avec fentes calibrées pour 5 à 8 couteaux.",
    params: [NB("n", "Nombre de couteaux", 4, 10, 6), DIM("H", "Hauteur", 180, 300, 230), pBois("chene", ["chene", "libre"])],
    build(p) { const k = K(p), l = 120, P = 140; tab(k, "Socle", -20, -40, 0, l + 40, P + 60, 20); for (let i = 0; i < 4; i++) k.pl("Lame du bloc (collées, fentes sciées avant collage)", 0, i * 30, 20, l, 30, p.H); return k.b; },
    montage: () => [["Bloc", ["Lame du bloc (collées, fentes sciées avant collage)"]], ["Socle", ["Socle"]]],
    quinc: () => [["Colle D3", 1], ["Patins", 4]],
    etapes: (p) => [`Scier les fentes (largeur 3 mm, profondeur selon les lames) sur la face de 3 des 4 planches AVANT de les coller : ${p.n} fentes au total.`, "Coller les 4 planches en bloc, couper le pied à 20° pour l'incliner, coller sur le socle (ou garder le bloc droit et couper le dessus en biais à 20°).", "Huile alimentaire ; fentes nettoyées à l'air comprimé."] });

  addN("serre_livres", {
    titre: "Serre-livres (paire)", cat: "Petits objets", mots: "serre livres bibliotheque equerre bois deco cadeau",
    resume: "Deux équerres lestées en bois massif, forme droite, arrondie ou silhouette.",
    params: [DIM("H", "Hauteur", 120, 250, 180), DIM("l", "Largeur", 80, 200, 120), pBois("chene", BOIS_ALL)],
    build(p) { const k = K(p); [0, p.l + 80].forEach((x) => { k.pl("Montant", x, 0, k.e, p.l, k.e, p.H); k.pl("Semelle (glissée sous les livres)", x, 0, 0, p.l, 150, k.e); }); return k.b; },
    montage: () => [["Équerres", ["Montant", "Semelle (glissée sous les livres)"]]],
    quinc: () => [["Feutrine antidérapante", 1], ["Lest (plomb, acier) collé sous la semelle", 2]],
    etapes: () => ["Assemblage à mi-bois ou tourillons ; montant découpé en silhouette avec les gabarits Déco (option).", "Lester la semelle si les livres sont lourds."] });

  NEW.forEach((id) => { const ps = GEN[id].params, i = ps.findIndex((d) => d.id === "panneau"); if (i >= 0 && !ps.some((d) => d.id === "ep")) ps.splice(i + 1, 0, C.lib.pEp()); const j = ps.findIndex((d) => d.id === "bois"); if (j >= 0 && !ps.some((d) => d.id === "essence")) ps.splice(j + 1, 0, ...C.lib.pLibre()); });
  G.VAGUE10 = { NEW };
})(window);
