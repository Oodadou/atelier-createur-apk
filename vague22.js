/* Vague 22 : niche isolée pour grand chien, chariot à bûches sur roulettes, banc de jardin en arc. */
(function (G) {
  "use strict";
  const C = G.COMMERCE, GEN = C.GEN, box = C.lib.box;
  const { K, pBois, pPan, DIM, NB, BOIS_EXT, BOIS_INT, lattes, R } = C.lib;
  const NEW = [], addN = (id, d) => { if (!GEN[id]) { GEN[id] = Object.assign({ noFix: true }, d); NEW.push(id); } };
  const sel = (id, label, options, def) => ({ id, label, type: "select", options, def });
  const deco = (nom, x, y, z, dx, dy, dz, mat) => Object.assign(box(nom, x, y, z, dx, dy, dz, mat || "metal"), { deco: true });
  const D = 180 / Math.PI;

  addN("niche_isolee", {
    titre: "Niche isolée pour grand chien (double paroi)", cat: "Animaux", ext: true, mots: "niche isolee grand chien hiver double paroi isolation plancher sureleve",
    resume: "Ossature en tasseaux, double paroi avec isolant, plancher surélevé, entrée décalée avec sas : chaude l'hiver, fraîche l'été.",
    params: [sel("taille", "Chien", [["moyen", "Moyen (20–30 kg)"], ["grand", "Grand (30–45 kg)"], ["geant", "Géant (45 kg et +)"]], "grand"), pBois("douglas", BOIS_EXT)],
    build(p) { const k = K(p), [L, P, H] = { moyen: [1000, 800, 800], grand: [1300, 950, 950], geant: [1500, 1100, 1100] }[p.taille], e = k.e;
      [0, R(P / 2) - 22, P - 45].forEach((y) => k.ta("Lambourde (surélève de 10 cm)", 0, y, 0, L, 45, 100)); k.pa("Plancher (CP 18 + isolant dessous)", 0, 0, 100, L, P, 18);
      [[0, 0], [L - 45, 0], [0, P - 45], [L - 45, P - 45]].forEach(([x, y]) => k.ta("Montant d'ossature", x, y, 118, 45, 45, H - 118));
      const nz = Math.ceil((H - 118) / k.w); for (let i = 0; i < nz; i++) { const z = 118 + i * k.w, h = Math.min(k.w, H - z); k.pl("Bardage extérieur", 0, -e, z, L, e, h); k.pl("Bardage extérieur", -e, -e, z, e, P + 2 * e, h); k.pl("Bardage extérieur", L, -e, z, e, P + 2 * e, h); if (z > 118 + 650 * H / 1100 || true) { k.pl("Bardage extérieur (façade)", 0, P, z, R(L * 0.25), e, h); k.pl("Bardage extérieur (façade)", R(L * 0.25) + 380, P, z, L - R(L * 0.25) - 380, e, h); } }
      [0, 1].forEach((j) => { const n0 = k.b.length; lattes(P + 200, k.w, 0).forEach((s) => k.pl("Toit (lames) + couverture", -80, -100 + s.pos, H, R(L / 2) + 80, s.w, e)); k.b.slice(n0).forEach((b) => { if (j) b.x = R(L / 2); b.tilt = { a: j ? 20 : -20, ax: "y", o: [R(L / 2), 0, H] }; }); });
      k.pa("Cloison de sas (coupe-vent)", R(L * 0.25) + 380 + 20, R(P * 0.45), 118, 18, R(P * 0.55) - 20, R(H * 0.7));
      return k.b; },
    montage: () => [["Plancher", ["Lambourde (surélève de 10 cm)", "Plancher (CP 18 + isolant dessous)"]], ["Ossature + parois", ["Montant d'ossature", "Bardage extérieur", "Bardage extérieur (façade)", "Cloison de sas (coupe-vent)"]], ["Toit", ["Toit (lames) + couverture"]]],
    autresFourn: (p) => [["Isolant (polystyrène extrudé 30 mm ou laine de mouton) entre les montants", "≈ 3 m²"], ["Doublage intérieur CP 9 (protège l'isolant des dents)", "1 panneau"], ["Bardeaux bitumés ou bac acier (toit)", "≈ 2 m²"], ["Rideau de lanières (entrée, option)", 1]],
    quinc: () => [["Vis inox 5×50", 200], ["Charnières (toit relevable pour le nettoyage)", 2]],
    etapes: (p) => ["Taille : le chien doit pouvoir se tourner et se coucher en rond ; hauteur intérieure ≈ chien assis + 10 cm (trop grande, elle ne chauffe pas).", "Isolant entre les montants, doublage intérieur en CP 9 : le chien ne peut pas mâcher l'isolant.", "Entrée décalée sur la façade avec petite cloison coupe-vent (sas) ; plancher surélevé de 10 cm (humidité).", "Toit relevable pour nettoyer ; orienter l'entrée dos aux vents dominants."] });

  addN("chariot_buches", {
    titre: "Chariot à bûches sur roulettes (coin cheminée)", cat: "Maison", mots: "chariot buches bois cheminee poele roulettes rangement panier coffre",
    resume: "Caisse à claire-voie sur roulettes avec poignée : on va chercher le bois dehors et on le roule jusqu'au poêle.",
    params: [DIM("L", "Longueur", 450, 800, 600), DIM("P", "Profondeur", 300, 450, 380), DIM("H", "Hauteur", 350, 600, 450), pBois("chene", ["chene", "pin", "douglas", "libre"])],
    build(p) { const k = K(p), { L, P, H } = p, e = k.e;
      [[0, 0], [L - 45, 0], [0, P - 45], [L - 45, P - 45]].forEach(([x, y]) => k.ta("Montant d'angle", x, y, 60, 45, 45, H));
      [0, P - 45].forEach((y) => k.ta("Cadre de fond (porte les roulettes)", 0, y, 15, L, 45, 45));
      lattes(L - 90, k.w, 15).forEach((s) => k.pl("Fond (lattes ajourées)", 45 + s.pos, 0, 60, s.w, P, e));
      [0, 1, 2].forEach((i) => { const z = 60 + 60 + i * (H - 120) / 2; [[45, -e, L - 90, e], [45, P, L - 90, e]].forEach(([x, y, dx, dy]) => k.pl("Lisse de côté", x, y, R(z), dx, dy, 70)); [[-e, 0], [L, 0]].forEach(([x]) => k.pl("Lisse de bout", x, 0, R(z), e, P, 70)); });
      [-e - 30, L + e].forEach((x) => k.ta("Poignée (tourillon Ø 30 entre 2 joues)", x, R(P / 2) - 60, H + 20, 30, 120, 30));
      [[30, 30], [L - 80, 30], [30, P - 80], [L - 80, P - 80]].forEach(([x, y]) => k.b.push(deco("Roulette pivotante Ø 50", x, y, -45, 50, 50, 60, "metal")));
      return k.b; },
    montage: () => [["Caisse", ["Cadre de fond (porte les roulettes)", "Montant d'angle", "Fond (lattes ajourées)", "Lisse de côté", "Lisse de bout"]], ["Poignées", ["Poignée (tourillon Ø 30 entre 2 joues)"]]],
    autresFourn: () => [["Roulettes pivotantes Ø 50 caoutchouc (2 à frein)", 4]],
    quinc: () => [["Vis 4×40 + colle", 60], ["Vis 4×20 (roulettes)", 16]],
    etapes: () => ["Côtés à claire-voie : les bûches restent visibles et sèchent ; fond ajouré (écorces et poussières tombent… prévoir un tapis).", "Roulettes caoutchouc (ne marquent pas le parquet), 2 avec frein.", "Ne pas le garer à moins de 1 m du poêle (chaleur)."] });

  addN("banc_arc", {
    titre: "Banc de jardin en arc de cercle", cat: "Jardin", ext: true, mots: "banc arc cercle courbe jardin rond massif conversation",
    resume: "Banc courbe en segments (lattes coupées en trapèze) sur pieds : idéal autour d'un brasero ou d'un massif.",
    params: [DIM("Rr", "Rayon intérieur", 800, 2500, 1500), NB("n", "Segments", 3, 8, 5), DIM("pr", "Profondeur d'assise", 350, 450, 400), pBois("douglas", BOIS_EXT)],
    build(p) { const k = K(p), { Rr, n, pr } = p, a = 15, hs = 450;
      for (let i = 0; i < n; i++) { const th = (i - (n - 1) / 2) * a, ids = [];
        lattes(pr, k.w, 8).forEach((q) => { const r1 = Rr + q.pos, w = R(2 * (r1 + q.w / 2) * Math.tan(a / 2 / D)); ids.push(k.b.length); k.pl("Latte d'assise (coupes à 7,5°)", R(-w / 2), R(r1), hs - k.e, w, q.w, k.e); });
        ids.push(k.b.length); k.ta("Traverse sous assise", -22, R(Rr), hs - k.e - 70, 45, pr, 70); ids.push(k.b.length); k.ca("Pied", -35, R(Rr + 20), 0, 70, 70, hs - k.e - 70); ids.push(k.b.length); k.ca("Pied", -35, R(Rr + pr - 90), 0, 70, 70, hs - k.e - 70);
        ids.forEach((j) => { k.b[j].tilt = { a: th, ax: "z", o: [0, 0, 0] }; }); }
      return k.b; },
    montage: () => [["Modules", ["Pied", "Traverse sous assise"]], ["Assise", ["Latte d'assise (coupes à 7,5°)"]]],
    quinc: (p) => [["Vis inox 5×60", p.n * 20], ["Boulons M8 (traverses sur pieds)", p.n * 2]],
    etapes: (p) => [`Arc de ${p.n * 15}° : ${p.n} modules de 15°, lattes coupées à 7,5° à chaque bout (scie à onglets), longueurs croissantes vers l'extérieur.`, "Tracer l'arc au sol avec une ficelle au centre (rayon intérieur) pour placer les pieds.", "Pieds sur dalles ou plots ; un dossier peut se visser à l'arrière des traverses."] });

  NEW.forEach((id) => { const ps = GEN[id].params, i = ps.findIndex((d) => d.id === "panneau"); if (i >= 0 && !ps.some((d) => d.id === "ep")) ps.splice(i + 1, 0, C.lib.pEp()); const j = ps.findIndex((d) => d.id === "bois"); if (j >= 0 && !ps.some((d) => d.id === "essence")) ps.splice(j + 1, 0, ...C.lib.pLibre()); });
  G.VAGUE22 = { NEW };
})(window);
