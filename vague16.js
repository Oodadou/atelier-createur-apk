/* Vague 16 : lit à tiroirs, vestiaire d'entrée, table à dessin inclinable, meuble TV suspendu, établi de jardinage pliant. */
(function (G) {
  "use strict";
  const C = G.COMMERCE, GEN = C.GEN, box = C.lib.box, F = C.FAM;
  const { K, pBois, pPan, DIM, NB, BOIS_INT, BOIS_EXT, lattes, R } = C.lib;
  const NEW = [], addN = (id, d) => { if (!GEN[id]) { GEN[id] = Object.assign({ noFix: true }, d); NEW.push(id); } };
  const addF = (id, cfg, fam) => { if (!GEN[id]) { GEN[id] = Object.assign(fam(cfg), { noFix: true }); NEW.push(id); } };
  const sel = (id, label, options, def) => ({ id, label, type: "select", options, def });
  const deco = (nom, x, y, z, dx, dy, dz, mat) => Object.assign(box(nom, x, y, z, dx, dy, dz, mat || "metal"), { deco: true });

  addN("lit_tiroirs", {
    titre: "Lit avec tiroirs de rangement (sommier sur caissons)", cat: "Maison", mots: "lit tiroirs rangement coffre caissons sous lit chambre petite gain de place",
    resume: "Le sommier repose sur une rangée de caissons à tiroirs de chaque côté : tout le dessous du lit devient rangement.",
    params: [sel("mat", "Matelas", [["90", "90 × 190"], ["140", "140 × 190"], ["160", "160 × 200"]], "140"), NB("n", "Tiroirs par côté", 2, 4, 3), DIM("H", "Hauteur des caissons", 250, 450, 350), pPan("CP18")],
    build(p) { const k = K(p), e = k.pe, lm = Number(p.mat) * 10, Lm = p.mat === "160" ? 2000 : 1900, P = Math.min(550, R(lm / 2) - 40), H = p.H, n = p.n, w = Lm / n;
      [[0, 0], [0, lm - P]].forEach(([x, y], s) => { k.pa("Côté de caisson", x, y, 0, Lm, e, H); k.pa("Côté de caisson", x, y + P - e, 0, Lm, e, H); for (let i = 0; i <= n; i++) k.pa("Séparation", R(Math.min(i * w, Lm - e)), y + e, 0, e, P - 2 * e, H); k.pa("Dessous", x, y + e, 0, Lm, P - 2 * e, e);
        for (let i = 0; i < n; i++) k.pa("Façade de tiroir", R(i * w + e + 2), s ? lm : -e, 20, R(w - e - 4), e, H - 40); });
      if (lm - 2 * P > 60) k.pa("Longeron central", 0, P, 0, Lm, lm - 2 * P, e * 0 + 18);
      k.pa("Plateau de sommier (ou lattes)", 0, 0, H, Lm, lm, e);
      return k.b; },
    montage: () => [["Caissons", ["Côté de caisson", "Séparation", "Dessous", "Longeron central"]], ["Tiroirs", ["Façade de tiroir"]], ["Sommier", ["Plateau de sommier (ou lattes)"]]],
    autresFourn: (p) => [["Caissons de tiroirs (CP 12 : côtés, fonds) ou bacs tout faits", 2 * p.n], ["Roulettes de tiroir (ou coulisses 500 mm)", 2 * p.n * 2]],
    quinc: () => [["Vis d'assemblage 4×40 + tourillons", 80], ["Poignées ou découpes en demi-lune", 6]],
    etapes: () => ["Plateau de sommier percé de trous Ø 30 tous les 15 cm (aération du matelas) ou remplacé par des lattes.", "Tiroirs sur roulettes : plus simple que des coulisses et ils roulent même chargés.", "Une tête de lit (modèle « Tête de lit ») se visse à l'arrière des caissons."] });

  addN("vestiaire_entree", {
    titre: "Vestiaire d'entrée (banc + patères + tablette)", cat: "Rangement", mots: "vestiaire entree banc chaussures pateres porte manteau hall tablette chapeau",
    resume: "Banc à chaussures, panneau à patères et tablette à chapeaux réunis en un seul meuble d'entrée.",
    params: [DIM("L", "Largeur", 700, 1600, 1000), DIM("H", "Hauteur totale", 1700, 2000, 1850), DIM("P", "Profondeur du banc", 300, 450, 380), pBois("pin", BOIS_INT)],
    build(p) { const k = K(p), { L, H, P } = p, hb = 450;
      [0, L - 45].forEach((x) => { k.ca("Montant arrière", x, 0, 0, 45, 45, H); k.ca("Pied avant", x, P - 45, 0, 45, 45, hb); k.ta("Traverse de côté (banc)", x, 45, hb - 70, 45, P - 90, 70); k.ta("Traverse de côté (bas)", x, 45, 100, 45, P - 90, 45); k.ta("Console de tablette", x, 45, H - 145, 45, 250, 45); });
      lattes(P, k.w, 5).forEach((s) => { k.pl("Assise (lames)", 0, s.pos, hb, L, s.w, k.e); k.pl("Étagère à chaussures (lames)", 45, s.pos, 145, L - 90, s.w, k.e); });
      lattes(H - hb - 300, k.w, 0).forEach((s) => k.pl("Panneau de fond (lames)", 45, 0, hb + 150 + s.pos, L - 90, k.e, s.w));
      lattes(300, k.w, 5).forEach((s) => k.pl("Tablette haute", 0, s.pos, H - 100, L, s.w, k.e));
      return k.b; },
    montage: () => [["Structure", ["Montant arrière", "Pied avant", "Traverse de côté (banc)", "Traverse de côté (bas)", "Console de tablette"]], ["Banc", ["Assise (lames)", "Étagère à chaussures (lames)"]], ["Haut", ["Panneau de fond (lames)", "Tablette haute"]]],
    quinc: (p) => [["Patères (ou à imprimer en 3D)", Math.max(3, Math.round(p.L / 220))], ["Fixation murale anti-basculement", 2], ["Vis 4×40 + colle", 80]],
    etapes: () => ["Assise à 45 cm ; étagère à chaussures à 15 cm du sol (lames ajourées : ça sèche).", "Patères à 1,60–1,70 m (adultes) et 1,10 m (enfants), une rangée sur le panneau de fond.", "Fixer au mur en haut : un vestiaire chargé de manteaux bascule facilement."] });

  addN("table_dessin", {
    titre: "Table à dessin / pupitre inclinable", cat: "Maison", mots: "table dessin pupitre inclinable architecte plan peinture bureau enfant creatif",
    resume: "Plateau inclinable de 0 à 60° sur crémaillère, avec rebord porte-crayon : dessin, peinture, maquettes, lecture.",
    params: [DIM("L", "Largeur du plateau", 600, 1200, 900), DIM("P", "Profondeur du plateau", 450, 800, 600), DIM("H", "Hauteur", 700, 950, 750), sel("a", "Inclinaison (dessin)", [["0", "À plat"], ["20", "20°"], ["45", "45°"]], "20"), pPan("CP18"), pBois("pin", BOIS_INT)],
    build(p) { const k = K(p), { L, P, H } = p, e = k.pe, a = Number(p.a);
      [[0, 0], [L - 45, 0], [0, P - 45], [L - 45, P - 45]].forEach(([x, y]) => k.ca("Pied", x, y, 0, 45, 45, H - 70)); [0, L - 45].forEach((x) => k.ta("Ceinture de côté", x, 45, H - 140, 45, P - 90, 70)); k.ta("Ceinture avant", 45, 0, H - 140, L - 90, 45, 70); k.ta("Traverse basse (repose-pieds)", 45, 0, 150, L - 90, 45, 45);
      const n0 = k.b.length; k.pa("Plateau inclinable", 0, 0, H - 70, L, P, e); k.ta("Rebord porte-crayons", 0, P, H - 70 + e, L, 20, 25); k.b.slice(n0).forEach((b) => { b.tilt = { a: -a, ax: "x", o: [0, P, H - 70] }; });
      [60, L - 90].forEach((x) => k.ta("Crémaillère (béquille)", x, 0, H - 90, 30, 200, 20));
      return k.b; },
    montage: () => [["Piètement", ["Pied", "Ceinture de côté", "Ceinture avant", "Traverse basse (repose-pieds)"]], ["Plateau", ["Plateau inclinable", "Rebord porte-crayons", "Crémaillère (béquille)"]]],
    quinc: () => [["Charnière piano (avant du plateau)", 1], ["Compas de réglage ou béquilles crantées", 2], ["Vis 4×30 + colle", 40]],
    etapes: () => ["Plateau articulé à l'avant par une charnière piano ; à l'arrière, deux béquilles qui se calent dans des crans (5 positions).", "Rebord de 25 mm à l'avant (les crayons ne roulent pas), plateau poncé très fin + vernis mat.", "Hauteur 75 cm assis, 90 cm debout."] });

  addF("meuble_tv_suspendu", { titre: "Meuble TV suspendu (mural)", cat: "Maison", mots: "meuble tv suspendu mural flottant television salon box console", resume: "Caisson long fixé au mur, sans pieds : passage de câbles intégré, abattants ou niches pour la box et la console.", p: { L: [1200, 2400, 1600], H: [250, 450, 350], P: [300, 450, 380], sep: [1, 4, 2], por: [0, 2, 1] }, fix: { mural: true, socle: "aucun" }, pan: "MEL18", quinc: [["Rail de suspension + équerres cachées (charge 50 kg mini)", 2], ["Passe-câbles Ø 60 (ou imprimés en 3D)", 2], ["Abattants : charnières + compas à frein", 2]], etapes: ["Fixation sur mur porteur ou cloison renforcée (dans les montants) : prévoir le poids de la TV posée dessus.", "Trous d'aération à l'arrière pour la box (elle chauffe) et passe-câbles dans le dessus.", "Hauteur : écran centré à hauteur des yeux assis (≈ 1 m), meuble à 30–40 cm du sol."] }, F.caisson);

  addN("etabli_jardinage_pliant", {
    titre: "Établi de jardinage pliant (rempotage)", cat: "Jardinage", ext: true, mots: "etabli jardinage pliant rempotage table semis repliable terrasse",
    resume: "Plan de rempotage à rebords sur pieds en X pliants : se range à plat contre un mur.",
    params: [DIM("L", "Longueur", 700, 1400, 1000), DIM("P", "Profondeur", 400, 650, 550), DIM("H", "Hauteur", 800, 950, 900), pBois("douglas", BOIS_EXT)],
    build(p) { const k = K(p), { L, P, H } = p, D = 180 / Math.PI, lx = R(Math.hypot(P - 135, H - 90));
      lattes(P, k.w, 5).forEach((s) => k.pl("Plateau (lames)", 0, s.pos, H - k.e, L, s.w, k.e)); [0, P - k.e].forEach((y) => k.pl("Rebord", 0, y, H, L, k.e, 100)); k.pl("Rebord", 0, k.e, H, k.e, P - 2 * k.e, 100); k.pl("Rebord", L - k.e, k.e, H, k.e, P - 2 * k.e, 100);
      [60, L - 105].forEach((x) => { k.ta("Traverse sous plateau", x, 0, H - k.e - 45, 45, P, 45); const n0 = k.b.length; k.ta("Pied en X", x, 45, 0, 45, 45, lx); k.ta("Pied en X", x + 45, P - 90, 0, 45, 45, lx); const a = Math.atan2(P - 135, H - 90) * D; k.b[n0].tilt = { a: -a, ax: "x", o: [x, 45, 0] }; k.b[n0 + 1].tilt = { a, ax: "x", o: [x + 45, P - 45, 0] }; });
      k.ta("Entretoise basse", 105, R(P / 2) - 22, R(H / 2) - 22, L - 210, 45, 45);
      return k.b; },
    montage: () => [["Pieds en X", ["Pied en X", "Entretoise basse"]], ["Plateau", ["Traverse sous plateau", "Plateau (lames)", "Rebord"]]],
    quinc: () => [["Boulons M8 + écrous papillon (axes des X)", 2], ["Charnières (pieds sous plateau)", 4], ["Vis inox 5×50", 60]],
    etapes: () => ["Pieds en X boulonnés au croisement : un des pieds de chaque X est articulé sous le plateau, l'autre se verrouille dans une encoche.", "Rebord sur 3 côtés (le 4e ouvert pour faire tomber le terreau dans une brouette).", "Plié, l'établi fait ≈ 15 cm d'épaisseur : se suspend à 2 crochets."] });

  NEW.forEach((id) => { const ps = GEN[id].params, i = ps.findIndex((d) => d.id === "panneau"); if (i >= 0 && !ps.some((d) => d.id === "ep")) ps.splice(i + 1, 0, C.lib.pEp()); const j = ps.findIndex((d) => d.id === "bois"); if (j >= 0 && !ps.some((d) => d.id === "essence")) ps.splice(j + 1, 0, ...C.lib.pLibre()); });
  G.VAGUE16 = { NEW };
})(window);
