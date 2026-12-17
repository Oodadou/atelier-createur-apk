/* Vague 24 : plateau de lit, bureau enfant évolutif, panneau perforé d'atelier. */
(function (G) {
  "use strict";
  const C = G.COMMERCE, GEN = C.GEN;
  const { K, pBois, pPan, DIM, NB, BOIS_INT, lattes, R } = C.lib;
  const NEW = [], addN = (id, d) => { if (!GEN[id]) { GEN[id] = Object.assign({ noFix: true }, d); NEW.push(id); } };
  const sel = (id, label, options, def) => ({ id, label, type: "select", options, def });

  addN("plateau_lit", {
    titre: "Plateau de lit / table de lit pliante", cat: "Maison", mots: "plateau lit petit dejeuner table de lit pliante ordinateur portable canape",
    resume: "Plateau à rebords sur pieds repliables : petit-déjeuner au lit, ordinateur sur le canapé.",
    params: [DIM("L", "Longueur", 450, 700, 550), DIM("P", "Profondeur", 300, 400, 350), DIM("H", "Hauteur", 200, 300, 250), pBois("pin", ["pin", "chene", "libre"])],
    build(p) { const k = K(p), { L, P, H } = p;
      lattes(P, k.w, 0).forEach((s) => k.pl("Plateau (planches collées)", 0, s.pos, H - 15, L, s.w, 15)); [0, P - 12].forEach((y) => k.pl("Rebord long", 0, y, H, L, 12, 30)); [0, L - 12].forEach((x) => k.pl("Rebord court (poignée découpée)", x, 12, H, 12, P - 24, 30));
      [30, L - 54].forEach((x) => { k.pl("Pied rabattable", x, 30, 0, 24, 24, H - 15); k.pl("Pied rabattable", x, P - 54, 0, 24, 24, H - 15); k.pl("Entretoise de pieds", x, 54, 30, 24, P - 108, 24); });
      return k.b; },
    montage: () => [["Plateau", ["Plateau (planches collées)", "Rebord long", "Rebord court (poignée découpée)"]], ["Pieds", ["Pied rabattable", "Entretoise de pieds"]]],
    quinc: () => [["Charnières à butée 90° (pieds rabattables)", 4], ["Colle + pointes", 1]],
    etapes: () => ["Plateau de 15 mm (planches rabotées ou CP 15 plaqué), rebords de 30 mm sur 4 côtés.", "Poignées : un trou oblong de 25 × 100 mm dans chaque rebord court (2 trous Ø 25 + scie sauteuse).", "Pieds en U sur charnières à butée : ils se replient à plat sous le plateau.", "Finition huile alimentaire ou vernis (tasses chaudes)."] });

  addN("bureau_enfant_evolutif", {
    titre: "Bureau enfant évolutif (hauteur réglable)", cat: "Enfants", mots: "bureau enfant evolutif reglable hauteur grandit ecolier plateau inclinable",
    resume: "Plateau posé sur deux montants percés : on remonte le bureau de 4 cm à chaque rentrée (de 52 à 76 cm).",
    params: [DIM("L", "Largeur", 700, 1200, 900), DIM("P", "Profondeur", 450, 650, 550), sel("taille", "Âge actuel", [["4", "4–6 ans (52 cm)"], ["7", "7–9 ans (60 cm)"], ["10", "10–12 ans (68 cm)"], ["13", "13 ans et + (76 cm)"]], "7"), pPan("CP18"), pBois("pin", BOIS_INT)],
    build(p) { const k = K(p), e = k.pe, { L, P } = p, h = { 4: 520, 7: 600, 10: 680, 13: 760 }[p.taille], Hm = 780;
      [0, L - 45].forEach((x) => { k.ca("Montant percé (trous tous les 40 mm)", x, R(P / 2) - 35, 0, 45, 70, Hm); k.ta("Patin (pied)", x - (x ? 0 : 0), 0, 0, 45, P, 45); });
      [45, L - 90].forEach((x) => k.ta("Support de plateau (coulisse sur le montant)", x, R(P / 2) - 150, h - e - 70, 45, 300, 70));
      k.pa("Plateau", 0, 0, h - e, L, P, e); k.ta("Entretoise", 45, R(P / 2) - 22, 150, L - 90, 45, 45);
      return k.b; },
    montage: () => [["Piètement", ["Patin (pied)", "Montant percé (trous tous les 40 mm)", "Entretoise"]], ["Plateau", ["Support de plateau (coulisse sur le montant)", "Plateau"]]],
    quinc: () => [["Boulons M8 × 90 + écrous papillon (réglage)", 4], ["Vis 5×60 + colle", 20]],
    etapes: (p) => ["Montants percés Ø 9 tous les 40 mm (gabarit de perçage) ; les supports du plateau sont boulonnés à la bonne hauteur.", "Hauteur : coudes à 90° sur le plateau, pieds à plat au sol (repose-pieds si besoin).", "Plateau aux angles arrondis (R 30), chants poncés ; prévoir un trou passe-câbles."] });

  addN("panneau_perfore", {
    titre: "Panneau perforé d'atelier (pegboard) sur tasseaux", cat: "Atelier", mots: "panneau perfore pegboard atelier outils crochets mural rangement garage",
    resume: "Panneau de HDF / CP percé tous les 25 mm, écarté du mur par des tasseaux : crochets à imprimer en 3D ou du commerce.",
    params: [DIM("L", "Largeur", 600, 2400, 1200), DIM("H", "Hauteur", 400, 1200, 800)],
    build(p) { const k = K(Object.assign({ bois: "pin" }, p)), { L, H } = p;
      [0, R(H / 2) - 22, H - 45].forEach((z) => k.ta("Tasseau d'écartement (mur)", 0, 0, z, L, 30, 45)); k.b.push(Object.assign(C.lib.box("Panneau perforé (trous Ø 6, pas 25 mm)", 0, 30, 0, L, 6, H, "panneau"), { deco: true }));
      return k.b; },
    montage: () => [["Montage", ["Tasseau d'écartement (mur)"]]],
    autresFourn: (p) => [["Panneau perforé HDF 6 mm (ou CP 6 à percer au gabarit)", `${p.L} × ${p.H} mm`], ["Crochets pour panneau perforé (ou crochets imprimés en 3D)", 20]],
    quinc: () => [["Chevilles + vis 6×60", 6], ["Vis 4×30 (panneau sur tasseaux)", 16]],
    etapes: () => ["Tasseaux de 30 mm : l'espace derrière permet d'enfoncer les crochets.", "Panneau à percer soi-même : gabarit de perçage (impression 3D) et mèche Ø 6 avec butée, pas de 25 mm.", "Dessiner la silhouette des outils au feutre : on voit tout de suite ce qui manque."] });

  NEW.forEach((id) => { const ps = GEN[id].params, i = ps.findIndex((d) => d.id === "panneau"); if (i >= 0 && !ps.some((d) => d.id === "ep")) ps.splice(i + 1, 0, C.lib.pEp()); const j = ps.findIndex((d) => d.id === "bois"); if (j >= 0 && !ps.some((d) => d.id === "essence")) ps.splice(j + 1, 0, ...C.lib.pLibre()); });
  G.VAGUE24 = { NEW };
})(window);
