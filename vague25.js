/* Vague 25 : échelle de bibliothèque à crochets, armoire à outils de balcon, porte-parapluies. */
(function (G) {
  "use strict";
  const C = G.COMMERCE, GEN = C.GEN, box = C.lib.box, F = C.FAM;
  const { K, pBois, pPan, DIM, NB, BOIS_INT, BOIS_EXT, lattes, R } = C.lib;
  const NEW = [], addN = (id, d) => { if (!GEN[id]) { GEN[id] = Object.assign({ noFix: true }, d); NEW.push(id); } };
  const addF = (id, cfg, fam) => { if (!GEN[id]) { GEN[id] = Object.assign(fam(cfg), { noFix: true }); NEW.push(id); } };
  const deco = (nom, x, y, z, dx, dy, dz, mat) => Object.assign(box(nom, x, y, z, dx, dy, dz, mat || "metal"), { deco: true });
  const D = 180 / Math.PI;

  addN("echelle_bibliotheque", {
    titre: "Échelle de bibliothèque à crochets (sur tringle)", cat: "Maison", mots: "echelle bibliotheque crochets tringle librairie haute marches mezzanine",
    resume: "Échelle à marches plates qui s'accroche sur une tringle fixée en haut de la bibliothèque et se décale latéralement.",
    params: [DIM("H", "Hauteur de la tringle", 1800, 3000, 2300), DIM("l", "Largeur", 350, 500, 420), pBois("chene", ["chene", "pin", "libre"])],
    build(p) { const k = K(p), { H, l } = p, a = 15 / D, L = R(H / Math.cos(a)), dy = R(H * Math.tan(a)), n = Math.round(H / 260);
      [0, l - 27].forEach((x) => { const n0 = k.b.length; k.pl("Montant (planche 27 × 90)", x, 0, 0, 27, 90, L); k.b[n0].tilt = { a: -15, ax: "x", o: [x, 0, 0] }; });
      for (let i = 1; i < n; i++) { const z = i * H / n; k.pl("Marche plate (avec rainure dans les montants)", 27, R(z * Math.tan(a)) - 20, R(z), l - 54, 120, k.e); }
      [0, l - 27].forEach((x) => k.b.push(deco("Crochet métallique (kit)", x, dy - 20, H - 40, 27, 60, 60, "metal"))); k.b.push(deco("Tringle Ø 25 (kit, fixée à la bibliothèque)", -300, dy + 20, H, l + 600, 25, 25, "metal"));
      return k.b; },
    montage: () => [["Échelle", ["Montant (planche 27 × 90)", "Marche plate (avec rainure dans les montants)"]]],
    autresFourn: (p) => [["Kit d'échelle de bibliothèque (tringle + supports + 2 crochets à galets)", 1], ["Patins antidérapants (bas des montants)", 2]],
    quinc: (p) => [["Vis 5×60 + colle (marches)", 4 * Math.round(p.H / 260)], ["Tourillons Ø 10", 2 * Math.round(p.H / 260)]],
    etapes: (p) => [`Inclinaison 15° : la base est à ${Math.round(p.H * Math.tan(15 / D))} mm de la bibliothèque ; marches horizontales tous les ${Math.round(p.H / Math.round(p.H / 260))} mm.`, "Marches encastrées de 10 mm dans des rainures des montants (défonceuse) + vis et colle : jamais seulement vissées.", "Tringle fixée dans les montants de la bibliothèque, elle-même fixée au mur ; crochets à galets pour faire glisser l'échelle."] });

  addF("armoire_balcon", { titre: "Armoire à outils de balcon / terrasse", cat: "Jardin", mots: "armoire balcon terrasse outils exterieur rangement etroite toit pente", resume: "Armoire étroite et étanche pour le balcon : outils de jardin, terreau, coussins ; toit en pente, portes à lames.", p: { L: [600, 1200, 800], H: [1200, 1900, 1600], P: [350, 600, 450], por: [1, 2, 2], n: [1, 4, 2] }, fix: { socle: "pieds", hs: 80 }, ext: true, pan: "lames", quinc: [["Charnières inox", 4], ["Loquet / serrure à cadenas", 1], ["Toit : bande EPDM ou bardeau bitumé", 1]], etapes: ["Toit débordant de 5 cm en pente vers l'avant (EPDM collé ou bardeau) ; pieds de 8 cm : rien ne trempe.", "Fentes d'aération en haut et en bas (sinon tout moisit).", "Fixer au mur par 2 équerres : le vent fait basculer une armoire haute et étroite."] }, F.caisson);

  addN("porte_parapluies", {
    titre: "Porte-parapluies", cat: "Rangement", mots: "porte parapluies entree range parapluie cannes bac egouttoir",
    resume: "Colonne à lattes ajourées avec plateau percé et bac d'égouttage amovible : parapluies et cannes à l'entrée.",
    params: [DIM("c", "Côté", 220, 350, 260), DIM("H", "Hauteur", 500, 700, 600), pBois("pin", ["pin", "chene", "douglas", "libre"])],
    build(p) { const k = K(p), { c, H } = p;
      [[0, 0], [c - 27, 0], [0, c - 27], [c - 27, c - 27]].forEach(([x, y]) => k.ta("Montant d'angle", x, y, 0, 27, 27, H));
      [60, H - 60].forEach((z) => { k.pl("Ceinture", 27, 0, z, c - 54, 12, 45); k.pl("Ceinture", 27, c - 12, z, c - 54, 12, 45); k.pl("Ceinture", 0, 27, z, 12, c - 54, 45); k.pl("Ceinture", c - 12, 27, z, 12, c - 54, 45); });
      k.pl("Plateau percé (trous Ø 60 pour les pointes)", 27, 27, H - 80, c - 54, c - 54, 12); k.b.push(deco("Bac d'égouttage (inox / plastique)", 30, 30, 30, c - 60, c - 60, 40, "metal")); k.pl("Fond (support du bac)", 27, 27, 20, c - 54, c - 54, 10);
      return k.b; },
    montage: () => [["Colonne", ["Montant d'angle", "Ceinture", "Fond (support du bac)", "Plateau percé (trous Ø 60 pour les pointes)"]]],
    autresFourn: () => [["Bac d'égouttage inox ou plastique (≈ 20 × 20 × 4 cm)", 1]],
    quinc: () => [["Vis 3,5×30 + colle", 32], ["Patins", 4]],
    etapes: () => ["Plateau haut percé de 4 à 6 trous Ø 60 (scie cloche) : chaque parapluie tient debout.", "Bac d'égouttage amovible au fond : on le vide ; huile ou vernis (bois mouillé).", "Lester le fond (galets dans le bac) si les parapluies sont longs."] });

  NEW.forEach((id) => { const ps = GEN[id].params, i = ps.findIndex((d) => d.id === "panneau"); if (i >= 0 && !ps.some((d) => d.id === "ep")) ps.splice(i + 1, 0, C.lib.pEp()); const j = ps.findIndex((d) => d.id === "bois"); if (j >= 0 && !ps.some((d) => d.id === "essence")) ps.splice(j + 1, 0, ...C.lib.pLibre()); });
  G.VAGUE25 = { NEW };
})(window);
