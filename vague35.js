/* Vague 35 : idées les plus demandées sur les forums (r/woodworking, Bricozone, forum-bricolage, MakerWorld…) :
   station de charge des batteries d'outils, étendoir à linge mural rabattable, établi caisson perforé portable (type Paulk),
   table d'appoint pour perceuse à colonne. */
(function (G) {
  "use strict";
  const C = G.COMMERCE, GEN = C.GEN, box = C.lib.box;
  const { K, pPan, pBois, DIM, NB, BOIS_INT, BOIS_ALL, R } = C.lib;
  const NEW = [], addN = (id, d) => { if (!GEN[id]) { GEN[id] = Object.assign({ noFix: true }, d); NEW.push(id); } };
  const deco = (nom, x, y, z, dx, dy, dz, mat) => Object.assign(box(nom, R(x), R(y), R(z), R(dx), R(dy), R(dz), mat || "metal"), { deco: true });

  // ---------------------------------------------------------------------------------------------
  addN("station_batteries", {
    titre: "Station de charge des batteries d'outils (murale)", cat: "Atelier", mots: "station charge batteries outils sans fil chargeur visseuse rangement mural atelier multiprise makita dewalt ryobi bosch milwaukee",
    resume: "Panneau mural avec une tablette pour les chargeurs (câbles cachés dessous, multiprise à interrupteur) et des rangées de supports pour les batteries et les outils sans fil. Une des réalisations les plus partagées sur les forums d'atelier.",
    params: [DIM("L", "Largeur", 600, 1600, 1000), DIM("H", "Hauteur", 500, 1200, 750), DIM("P", "Profondeur de la tablette des chargeurs", 180, 320, 230), NB("n", "Rangées de batteries / outils", 1, 3, 2), pPan("CP18"), pBois("pin", BOIS_INT)],
    build(p) {
      const k = K(p), e = k.pe, { L, H, P, n } = p, zT = 160;
      k.pa("Panneau mural", 0, 0, 0, L, e, H);
      k.pa("Tablette des chargeurs (trous Ø 35 pour les câbles)", 0, e, zT, L, P, e);
      const nc = L > 1100 ? 3 : 2; for (let i = 0; i < nc; i++) { const x = i === 0 ? 0 : i === nc - 1 ? L - e : R(L / 2 - e / 2); k.pa("Console sous la tablette", x, e, zT - 140, e, P - 30, 140); }
      k.pl("Rebord avant de la tablette", 0, e + P - k.e, zT + e, L, k.e, 40);
      const z0 = zT + e + 200, dz = n > 1 ? Math.max(150, R((H - z0 - 60) / (n - 1))) : 0;
      for (let i = 0; i < n; i++) { const z = Math.min(H - 40, z0 + i * dz); k.pl("Planche support (une glissière ou un crochet par batterie / outil)", 0, e, z, L, 90, k.e);
        const nb = Math.max(2, Math.floor((L - 60) / 110)); for (let j = 0; j < nb; j++) k.b.push(deco("Batterie / outil accroché", 40 + j * ((L - 80) / nb), e + 10, z - 90, 75, 110, 90, "autre")); }
      const nch = Math.max(1, Math.min(4, Math.floor(L / 260))); for (let j = 0; j < nch; j++) k.b.push(deco("Chargeur", 30 + j * ((L - 60) / nch), e + 30, zT + e, 150, 150, 70, "autre"));
      k.b.push(deco("Multiprise parafoudre à interrupteur (sous la tablette)", 40, e, zT - 70, Math.min(500, L - 80), 50, 40, "autre"));
      return k.b; },
    montage: () => [["Panneau au mur", ["Panneau mural"]], ["Tablette", ["Console sous la tablette", "Tablette des chargeurs (trous Ø 35 pour les câbles)", "Rebord avant de la tablette"]], ["Supports", ["Planche support (une glissière ou un crochet par batterie / outil)"]]],
    autresFourn: (p) => [["Multiprise parafoudre à interrupteur (6 prises) — branchée sur un programmateur ou une prise à minuterie", 1], ["Détecteur de fumée (DAAF) au plafond au-dessus de la station", 1], ["Supports de batteries : glissières imprimées en 3D à la marque de tes batteries (fichiers libres sur Printables / MakerWorld) ou crochets d'outils", Math.max(2, Math.floor((p.L - 60) / 110)) * p.n], ["Passe-câbles Ø 35 (bureau) pour les trous de la tablette", Math.max(1, Math.min(4, Math.floor(p.L / 260)))]],
    quinc: (p) => [["Vis 6 × 80 + chevilles adaptées au mur", 8], ["Vis 4 × 40 (tablette, consoles, planches)", 24 + p.n * 6], ["Colle à bois", 1]],
    etapes: (p) => ["Recenser ses chargeurs et batteries : un chargeur fait 12 à 18 cm de large ; prévoir 2 cm d'air autour (ils chauffent en charge).", "Percer les trous Ø 35 de la tablette à l'aplomb de chaque chargeur (scie cloche) : le câble passe dessous, vers la multiprise fixée sous la tablette.", "Visser le panneau au mur (de niveau), puis les consoles et la tablette, puis les planches supports.", "Glissières de batteries : les modèles imprimés en 3D « battery mount » existent pour chaque marque (Makita, DeWalt, Bosch, Ryobi, Milwaukee…) ; une vis par glissière sur la planche.", "Sécurité : ne pas charger la nuit ou en ton absence ; multiprise coupée par un interrupteur ou une minuterie ; détecteur de fumée au-dessus ; une batterie gonflée, chaude ou tombée lourdement ne se recharge plus (déchetterie, bac piles).", "Option recommandée : une plaque de plâtre ou de Fermacell derrière les chargeurs, et la station loin des chiffons huilés et des solvants."],
  });

  // ---------------------------------------------------------------------------------------------
  addN("etendoir_mural", {
    titre: "Étendoir à linge mural rabattable", cat: "Maison", mots: "etendoir linge mural rabattable sechoir pliant buanderie salle de bain balcon tourillons gain de place",
    resume: "Cadre vissé au mur et cadre mobile à barreaux (tourillons) qui se rabat à plat contre le mur quand il ne sert pas ; ouvert, il tient à l'horizontale avec deux chaînettes. Pour buanderie, salle de bain ou balcon couvert.",
    params: [DIM("L", "Largeur", 500, 1200, 800), DIM("H", "Longueur des barreaux (hauteur du cadre fermé)", 500, 1100, 800), NB("n", "Nombre de barreaux", 4, 10, 7), pBois("pin", BOIS_ALL)],
    build(p) {
      const k = K(p), e = k.e, { L, H } = p, n = p.n, w = 70, zH = 1650;
      // cadre fixe (au mur)
      [0, L - w].forEach((x) => k.pl("Montant du cadre mural", x, 0, zH - H, w, e, H));
      [zH - H, zH - w].forEach((z) => k.pl("Traverse du cadre mural", w, 0, z, L - 2 * w, e, w));
      // cadre mobile ouvert à l'horizontale (articulé en bas du cadre fixe)
      const z0 = zH - H, xa = w + 5, xb = L - w - 5 - e;
      [xa, xb].forEach((x) => k.pl("Bras du cadre mobile", x, e, z0, e, H - 40, 60));
      k.pl("Traverse avant du cadre mobile", xa, e + H - 40 - e, z0, xb - xa + e, e, 60);
      const pas = (H - 120) / Math.max(1, n - 1);
      for (let i = 0; i < n; i++) k.b.push(deco("Barreau (tourillon hêtre Ø 16)", xa + e, R(e + 50 + i * pas), z0 + 30, xb - xa - e, 16, 16, "autre"));
      k.b.push(deco("Chaînette de maintien", xa - 2, e + R(H * 0.6), z0 + 60, 3, 3, H * 0.6 * 0.75), deco("Chaînette de maintien", xb + e, e + R(H * 0.6), z0 + 60, 3, 3, H * 0.6 * 0.75));
      return k.b; },
    montage: () => [["Cadre mural", ["Montant du cadre mural", "Traverse du cadre mural"]], ["Cadre mobile", ["Bras du cadre mobile", "Traverse avant du cadre mobile"]]],
    autresFourn: (p) => [[`Tourillons hêtre Ø 16 mm (barreaux), longueur = écart intérieur des bras + 24 mm (≈ ${p.L - 170} mm)`, p.n], ["Charnières 40 mm (articulation du cadre mobile en bas)", 2], ["Chaînette ou cordelette 2 × " + Math.round(p.H * 0.75 / 10) + " cm + 4 pitons", 1], ["Loquet aimanté (maintien fermé)", 1]],
    quinc: () => [["Vis 6 × 60 + chevilles (fixation au mur)", 6], ["Vis 4 × 40 (cadres)", 16], ["Colle à bois D3 (barreaux dans les bras)", 1]],
    etapes: (p) => [`Bras du cadre mobile : percer ${p.n} trous Ø 16 à 12 mm de profondeur, tous les ${Math.round((p.H - 120) / Math.max(1, p.n - 1))} mm, bien alignés (perçage des deux bras serrés ensemble, ou gabarit de perçage).`, `Barreaux espacés de ${Math.round((p.H - 120) / Math.max(1, p.n - 1))} mm : 70 à 100 mm laissent sécher sans que le linge se touche.` + ((p.H - 120) / Math.max(1, p.n - 1) < 70 ? " Ici c'est serré : enlève un barreau." : ""), "Coller les barreaux dans les bras, fermer avec la traverse avant, vérifier l'équerrage (diagonales égales).", "Cadre fixe vissé au mur (2 vis par montant dans des chevilles adaptées), charnières en bas entre cadre fixe et bras, chaînettes du haut du cadre fixe au milieu des bras.", "Bois en pièce humide : huile dure ou vernis spécial salle de bain, 2 couches, chants compris ; douglas ou chêne si l'étendoir est dehors (balcon couvert)."],
  });

  // ---------------------------------------------------------------------------------------------
  addN("etabli_caisson_perfore", {
    titre: "Établi caisson perforé portable (type « Paulk »)", cat: "Atelier", mots: "etabli paulk caisson torsion box perfore mft trous 20 mm portable leger plateau plat chantier serrage festool",
    resume: "Plateau caisson en contreplaqué (deux peaux et des âmes, comme une poutre) : très plat, rigide et léger, percé de trous Ø 20 en grille de 96 mm pour les serre-joints et butées. Se pose sur deux tréteaux pliants : on l'emporte sur un chantier. Le modèle d'établi le plus copié des forums.",
    params: [DIM("L", "Longueur", 1200, 2400, 1800), DIM("P", "Largeur", 500, 900, 700), DIM("h", "Hauteur des âmes", 70, 150, 100), pPan("CP18")],
    build(p) {
      const k = K(p), e = k.pe, { L, P, h } = p;
      k.pa("Peau inférieure", 0, 0, 0, L, P, e);
      [0, R(P / 2 - e / 2), P - e].forEach((y) => k.pa("Âme longitudinale", 0, y, e, L, e, h));
      const nx = Math.max(3, Math.ceil(L / 320) + 1), yMid = R(P / 2 - e / 2);
      for (let i = 0; i < nx; i++) { const x = i === 0 ? 0 : i === nx - 1 ? L - e : R(i * (L - e) / (nx - 1));
        k.pa("Entretoise (trou Ø 50 d'allègement)", x, e, e, e, yMid - e, h); k.pa("Entretoise (trou Ø 50 d'allègement)", x, yMid + e, e, e, P - e - yMid - e, h); }
      k.pa("Plateau perforé (trous Ø 20, grille de 96 mm)", 0, 0, e + h, L, P, e);
      return k.b; },
    montage: () => [["Peau inférieure + âmes", ["Peau inférieure", "Âme longitudinale"]], ["Entretoises", ["Entretoise (trou Ø 50 d'allègement)"]], ["Plateau perforé", ["Plateau perforé (trous Ø 20, grille de 96 mm)"]]],
    autresFourn: (p) => [["Mèche Ø 20 mm à centreur (type Forstner ou mèche à façonner) + gabarit de perçage (chute de contreplaqué percée tous les 96 mm, ou gabarit du commerce)", 1], ["Paire de tréteaux pliants solides (ou ceux de la fiche « Paire de tréteaux »)", 1], ["Option : serre-joints spéciaux pour trous de 20 mm + butées / chiens d'établi Ø 20", 1]],
    quinc: (p) => [["Vis 4 × 40 (assemblage du caisson)", Math.round(p.L / 50) * 4], ["Colle à bois (âmes et entretoises collées-vissées)", 1], ["Pointes 1,6 × 30 ou agrafes (maintien pendant le collage)", 50]],
    etapes: (p) => [`Tout se joue sur la planéité : monter le caisson SUR UNE SURFACE PLANE (sol béton contrôlé à la règle, ou deux tréteaux réglés au niveau). Le caisson garde la forme sur laquelle il a été collé.`, `Âmes et entretoises refendues à ${p.h} mm, très exactement (même réglage de scie pour toutes).`, "Coller-visser âmes et entretoises sur la peau inférieure (équerre à chaque croisement), puis le plateau par-dessus avec colle sur tous les chants et vis tous les 15 cm (trait au crayon pour viser les âmes).", `Grille de trous Ø 20 tous les 96 mm sur le plateau (≈ ${Math.floor(p.L / 96) * Math.floor(p.P / 96)} trous) : AVANT le montage avec un gabarit, en évitant les âmes ; perçage bien vertical, martyr dessous.`, `Poids indicatif : ≈ ${Math.round((p.L * p.P * 2 + (p.L * 3 + (Math.ceil(p.L / 320) + 1) * p.P) * p.h) * 18 / 1e9 * 550)} kg en contreplaqué de 18 mm : se porte à deux.`, "Finition : 2 couches de vernis ou d'huile dure sur le plateau (la colle n'y accroche plus) ; chants arrondis à la défonceuse ou au papier."],
  });

  // ---------------------------------------------------------------------------------------------
  addN("table_perceuse_colonne", {
    titre: "Table d'appoint pour perceuse à colonne (guide + butée)", cat: "Outils", mots: "table perceuse colonne guide butee rail en t insert sacrificiel gabarit percage atelier",
    resume: "Grande table en contreplaqué vissée sur la petite table en fonte de la perceuse : insert sacrificiel au centre (on perce dedans sans abîmer), guide réglable bloqué par des boutons sur rails en T, butée coulissante pour percer en série au même endroit.",
    params: [DIM("L", "Largeur", 400, 900, 600), DIM("P", "Profondeur", 250, 450, 320), pPan("CP18")],
    build(p) {
      const k = K(p), e = k.pe, { L, P } = p;
      k.pa("Base (vissée sous le plateau, bridée sur la table de la perceuse)", 0, 0, 0, L, P, e);
      k.pa("Plateau (lumière de 110 × 110 pour l'insert, 2 rainures pour rails en T)", 0, 0, e, L, P, e);
      k.pa("Insert sacrificiel 120 × 120 (à changer quand il est criblé)", R(L / 2 - 60), R(P / 2 - 60), e, 120, 120, e);
      const yG = P - 110;
      k.pa("Semelle du guide", 0, yG, 2 * e, L, 80, e);
      k.pa("Face du guide (trou Ø 35 pour l'aspiration au centre)", 0, yG - e, 2 * e, L, e, 80);
      [30, R(L / 2 - e / 2), L - 30 - e].forEach((x) => k.pa("Équerre de renfort du guide", x, yG, 3 * e, e, 60, 60));
      k.b.push(deco("Rail en T aluminium (dans la rainure)", 60, 0, 2 * e - 10, 20, P, 10), deco("Rail en T aluminium (dans la rainure)", L - 80, 0, 2 * e - 10, 20, P, 10), deco("Butée coulissante", R(L * 0.7), yG - e - 40, 2 * e, 40, 40, 60, "autre"));
      return k.b; },
    montage: () => [["Base + plateau", ["Base (vissée sous le plateau, bridée sur la table de la perceuse)", "Plateau (lumière de 110 × 110 pour l'insert, 2 rainures pour rails en T)", "Insert sacrificiel 120 × 120 (à changer quand il est criblé)"]], ["Guide", ["Semelle du guide", "Face du guide (trou Ø 35 pour l'aspiration au centre)", "Équerre de renfort du guide"]]],
    autresFourn: (p) => [["Rails en T aluminium à encastrer (19 × 9,5 mm), coupés à " + p.P + " mm", 2], ["Boulons en T M6 ou M8 + boutons de serrage (guide)", 2], ["Rail en T court sur le guide + butée coulissante (ou butée en chute de bois)", 1], ["Brides / boulons de fixation sur la table de la perceuse (par ses rainures)", 2]],
    quinc: () => [["Vis 4 × 30 (base + plateau, guide)", 24], ["Colle à bois", 1]],
    etapes: (p) => ["Coller-visser base et plateau (vis par-dessous, en dehors de la zone de perçage et des rainures).", `Rainures des rails en T au défonceuse (fraise de 19 mm, profondeur 9,5 mm), parallèles, à 60 mm des bords, sur toute la profondeur (${p.P} mm).`, "Lumière centrale 110 × 110 à la scie sauteuse ; inserts 120 × 120 dans une chute du même contreplaqué, posés dans une feuillure de 5 mm (ou simplement vissés par-dessous) pour affleurer.", "Guide : semelle et face collées-vissées d'équerre, renforcées par les 3 équerres ; trou Ø 35 au centre de la face pour l'aspirateur.", "Fixer la table sous la perceuse avec 2 brides passant par les rainures de la table en fonte ; vérifier que la mèche tombe au centre de l'insert.", "Finition : cire ou vernis sur le plateau pour que les pièces glissent."],
  });

  G.VAGUE35 = { NEW };
})(window);
