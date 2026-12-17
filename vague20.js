/* Vague 20 : fauteuil Adirondack enfant, banc octogonal (tour d'arbre), porte-revues mural. */
(function (G) {
  "use strict";
  const C = G.COMMERCE, GEN = C.GEN, box = C.lib.box;
  const { K, pBois, DIM, NB, BOIS_INT, BOIS_EXT, lattes, R } = C.lib;
  const NEW = [], addN = (id, d) => { if (!GEN[id]) { GEN[id] = Object.assign({ noFix: true }, d); NEW.push(id); } };
  const D = 180 / Math.PI;

  addN("adirondack_enfant", {
    titre: "Fauteuil Adirondack enfant", cat: "Enfants", ext: true, mots: "adirondack enfant fauteuil jardin chaise basse petit lattes",
    resume: "Version enfant (3–8 ans) du fauteuil de jardin à dossier incliné et larges accoudoirs, en lattes.",
    params: [sel("age", "Âge", [["3", "3–5 ans"], ["6", "6–8 ans"]], "6"), pBois("douglas", BOIS_EXT)],
    build(p) { const k = K(p), s = p.age === "3" ? 0.55 : 0.68, L = R(560 * s / 0.68), P = R(700 * s), hs = R(330 * s / 0.68 * 0.68), ha = R(520 * s / 0.68 * 0.68);
      [0, L - 27].forEach((x) => { const n0 = k.b.length; k.pl("Longeron d'assise (incliné)", x, 0, R(hs * 0.6), 27, P, 90); k.b[n0].tilt = { a: -8, ax: "x", o: [x, 0, R(hs * 0.6)] }; k.ta("Pied avant", x + (x ? -45 : 27), 60, 0, 45, 70, ha); k.ta("Pied arrière", x + (x ? -45 : 27), P - 160, 0, 45, 45, R(hs * 0.6)); });
      lattes(R(P * 0.65), k.w * 0.6, 8).forEach((q) => { const n0 = k.b.length; k.pl("Latte d'assise", 0, q.pos + 20, R(hs * 0.6) + 90, L, R(k.w * 0.6), k.e); k.b[n0].tilt = { a: -8, ax: "x", o: [0, 0, R(hs * 0.6)] }; });
      const hd = R(700 * s), yd = R(P * 0.62); lattes(L - 40, R(k.w * 0.55), 6).forEach((q) => { const n0 = k.b.length; k.pl("Latte de dossier", 20 + q.pos, yd, R(hs * 0.6) + 60, q.w, k.e, hd); k.b[n0].tilt = { a: -22, ax: "x", o: [0, yd, R(hs * 0.6) + 60] }; });
      [-10, L - 90].forEach((x) => k.pl("Accoudoir large", x, 20, ha, 100, R(P * 0.7), k.e));
      return k.b; },
    montage: () => [["Cadre", ["Longeron d'assise (incliné)", "Pied avant", "Pied arrière"]], ["Assise + dossier", ["Latte d'assise", "Latte de dossier"]], ["Accoudoirs", ["Accoudoir large"]]],
    quinc: () => [["Vis inox 4×40 (têtes noyées, bouchées)", 80], ["Boulons TRCC M8 (pieds avant)", 4]],
    etapes: () => ["Toutes les arêtes arrondies (fraise quart-de-rond R6 ou papier de verre), vis noyées et bouchées : aucun point accrochant pour les doigts.", "Assise inclinée vers l'arrière (≈ 8°), dossier à ≈ 20° : stable, l'enfant ne bascule pas vers l'avant.", "Huile ou peinture « jouet » (norme EN 71-3)."] });
  function sel(id, label, options, def) { return { id, label, type: "select", options, def }; }

  addN("banc_octogonal", {
    titre: "Banc octogonal autour d'un arbre", cat: "Jardin", ext: true, mots: "banc octogonal arbre tour circulaire jardin rond hexagonal",
    resume: "Huit modules d'assise en trapèze autour d'un tronc, sur pieds : le banc rond classique des jardins.",
    params: [DIM("d", "Diamètre intérieur (tronc + 15 cm de jeu de chaque côté)", 500, 1500, 800), DIM("pr", "Profondeur d'assise", 350, 500, 420), pBois("douglas", BOIS_EXT)],
    build(p) { const k = K(p), ri = p.d / 2, ro = ri + p.pr, hs = 450, n = 8, a = 360 / n;
      for (let i = 0; i < n; i++) { const th = i * a; const ci = ri * Math.cos(a / 2 / D), wi = 2 * ri * Math.tan(a / 2 / D), wo = 2 * ro * Math.tan(a / 2 / D);
        const mods = []; lattes(p.pr, k.w, 8).forEach((q) => { const r1 = ri + q.pos, w = R(2 * (r1 + q.w / 2) * Math.tan(a / 2 / D)); mods.push(k.b.length); k.pl("Latte d'assise (coupes à 22,5°)", R(-w / 2), R(r1), hs - k.e, w, q.w, k.e); });
        mods.push(k.b.length); k.ta("Traverse sous assise", -22, R(ri), hs - k.e - 70, 45, p.pr, 70); mods.push(k.b.length); k.ca("Pied", -35, R(ro - 90), 0, 70, 70, hs - k.e - 70); mods.push(k.b.length); k.ca("Pied", -35, R(ri), 0, 70, 70, hs - k.e - 70);
        mods.forEach((j) => { k.b[j].tilt = { a: th, ax: "z", o: [0, 0, 0] }; }); }
      return k.b; },
    montage: () => [["Modules", ["Pied", "Traverse sous assise"]], ["Assise", ["Latte d'assise (coupes à 22,5°)"]]],
    quinc: () => [["Vis inox 5×60", 160], ["Boulons M8 (traverses sur pieds)", 16]],
    etapes: (p) => [`Lattes coupées en trapèze : angle de 22,5° à chaque bout (scie à onglets), longueurs croissantes de l'intérieur vers l'extérieur.`, `Assembler 2 demi-bancs de 4 modules à l'atelier, puis les réunir autour du tronc (diamètre intérieur ${p.d} mm : laisser ≥ 15 cm de jeu, l'arbre grossit).`, "Pieds sur dalles ou plots, jamais enterrés au pied de l'arbre (racines)."] });

  addN("porte_revues_mural", {
    titre: "Porte-revues mural (lattes)", cat: "Rangement", mots: "porte revues mural magazines journaux lattes rangement salon",
    resume: "Lattes horizontales espacées sur deux montants : revues et journaux glissés à plat, couverture visible.",
    params: [DIM("L", "Largeur", 300, 700, 400), DIM("H", "Hauteur", 400, 1000, 650), NB("n", "Niveaux", 2, 6, 4), pBois("pin", BOIS_INT)],
    build(p) { const k = K(p), { L, H, n } = p;
      [0, L - 27].forEach((x) => k.pl("Montant", x, 0, 0, 27, 70, H));
      for (let i = 0; i < n; i++) { const z = R(40 + i * (H - 80) / Math.max(1, n - 1)); k.pl("Latte avant (retient les revues)", 27, 50, Math.min(z, H - 60), L - 54, 12, 40); k.ta("Barre de fond", 27, 0, Math.min(z, H - 60), L - 54, 20, 20); }
      return k.b; },
    montage: () => [["Échelle", ["Montant", "Barre de fond", "Latte avant (retient les revues)"]]],
    quinc: (p) => [["Vis 3,5×35 + colle", p.n * 4], ["Pattes de fixation murale", 2]],
    etapes: () => ["Montants légèrement inclinés vers le mur (cale de 1 cm en bas) : les revues restent en place.", "Lattes avant de 40 mm de haut : la couverture reste visible."] });

  NEW.forEach((id) => { const ps = GEN[id].params, j = ps.findIndex((d) => d.id === "bois"); if (j >= 0 && !ps.some((d) => d.id === "essence")) ps.splice(j + 1, 0, ...C.lib.pLibre()); });
  G.VAGUE20 = { NEW };
})(window);
