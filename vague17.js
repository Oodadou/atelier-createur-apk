/* Vague 17 : banc de piano à coffre, épicier coulissant, chevalet de peintre, métier à tisser. */
(function (G) {
  "use strict";
  const C = G.COMMERCE, GEN = C.GEN, box = C.lib.box;
  const { K, pBois, pPan, DIM, NB, BOIS_INT, lattes, R } = C.lib;
  const NEW = [], addN = (id, d) => { if (!GEN[id]) { GEN[id] = Object.assign({ noFix: true }, d); NEW.push(id); } };
  const sel = (id, label, options, def) => ({ id, label, type: "select", options, def });
  const D = 180 / Math.PI;

  addN("banc_piano", {
    titre: "Banc de piano à coffre (partitions)", cat: "Maison", mots: "banc piano coffre partitions tabouret clavier musique assise rangement",
    resume: "Banquette à assise rembourrée qui s'ouvre sur un coffre à partitions ; hauteur adaptée au clavier.",
    params: [DIM("L", "Longueur", 550, 900, 750), DIM("P", "Profondeur", 300, 400, 350), DIM("H", "Hauteur d'assise", 450, 520, 480), pBois("chene", BOIS_INT)],
    build(p) { const k = K(p), { L, P, H } = p, hc = 120;
      [[0, 0], [L - 45, 0], [0, P - 45], [L - 45, P - 45]].forEach(([x, y]) => k.ca("Pied", x, y, 0, 45, 45, H - k.e - 30));
      [[45, 0, L - 90, k.e], [45, P - k.e, L - 90, k.e]].forEach(([x, y, dx, dy]) => k.pl("Ceinture du coffre (façade / dos)", x, y, H - k.e - 30 - hc, dx, dy, hc)); [0, L - k.e].forEach((x) => k.pl("Ceinture du coffre (côté)", x + (x ? 0 : 0), 45, H - k.e - 30 - hc, k.e, P - 90, hc));
      k.pl("Fond du coffre (CP 6 sur tasseaux)", 45, 45, H - k.e - 30 - hc, L - 90, P - 90, 6);
      lattes(P, k.w, 0).forEach((s) => k.pl("Abattant d'assise", 0, s.pos, H - k.e - 30, L, s.w, k.e));
      [0, P - 45].forEach((y) => k.ta("Traverse basse (repose-pieds)", 45, y, 120, L - 90, 45, 45));
      return k.b; },
    montage: () => [["Piètement + coffre", ["Pied", "Ceinture du coffre (façade / dos)", "Ceinture du coffre (côté)", "Fond du coffre (CP 6 sur tasseaux)", "Traverse basse (repose-pieds)"]], ["Assise", ["Abattant d'assise"]]],
    autresFourn: (p) => [["Mousse 30 mm + tissu ou simili (assise)", `${p.L + 100} × ${p.P + 100} mm`], ["Charnière piano + compas à frein", 1]],
    quinc: () => [["Agrafes de tapissier", 100], ["Vis 4×40 + colle / tourillons", 40]],
    etapes: () => ["Hauteur d'assise : avant-bras à l'horizontale au niveau du clavier (souvent 48–50 cm).", "Coffre de 12 cm sous l'abattant, fond en CP 6 sur tasseaux.", "Assise : mousse 30 mm + tissu agrafé sous l'abattant ; frein de chute sur la charnière."] });

  addN("epicier_coulissant", {
    titre: "Épicier coulissant (entre deux meubles)", cat: "Maison", mots: "epices epicier coulissant colonne etroite cuisine bouteilles tiroir range",
    resume: "Colonne étroite sur coulisse à sortie totale qui se glisse dans l'espace perdu entre frigo et meuble : épices, bouteilles, conserves.",
    params: [DIM("l", "Largeur de l'espace", 120, 300, 180), DIM("H", "Hauteur", 600, 2000, 850), DIM("P", "Profondeur", 450, 600, 550), NB("n", "Tablettes", 2, 8, 4), pPan("CP18")],
    build(p) { const k = K(p), e = k.pe, { l, H, P } = p, w = l - 30;
      k.pa("Façade (poignée)", 0, P - e, 30, w, e, H - 40); k.pa("Dos", 0, 0, 30, w, e, H - 40); k.pa("Fond", 0, e, 30, w, P - 2 * e, e);
      for (let i = 1; i <= p.n; i++) k.pa("Tablette", 0, e, R(30 + i * (H - 60) / (p.n + 1)), w, P - 2 * e, e);
      for (let i = 0; i <= p.n; i++) [0, w - 6].forEach((x) => k.ta("Barre de retenue (tourillon / alu)", x, e, R(30 + i * (H - 60) / (p.n + 1)) + 50, 6, P - 2 * e, 6));
      return k.b; },
    montage: () => [["Colonne", ["Fond", "Dos", "Façade (poignée)", "Tablette", "Barre de retenue (tourillon / alu)"]]],
    autresFourn: (p) => [[`Coulisse à sortie totale ${p.P - 50} mm, charge 40 kg (montage au sol) ou kit « épicier coulissant »`, 1], ["Tourillons Ø 8 ou tubes alu (barres de retenue)", 2 * (p.n + 1)]],
    quinc: () => [["Vis 3,5×30 + colle", 40], ["Bouton ou poignée", 1]],
    etapes: (p) => [`Espace mesuré : ${p.l} mm → colonne de ${p.l - 30} mm (15 mm de jeu de chaque côté).`, "Coulisse montée au sol (ou sous le dessus) pour supporter le poids des bouteilles.", "Barres de retenue sur les deux côtés de chaque tablette : rien ne tombe à l'ouverture."] });

  addN("chevalet_peintre", {
    titre: "Chevalet de peintre (trépied réglable)", cat: "Déco", mots: "chevalet peintre peinture toile tableau trepied atelier artiste exposition",
    resume: "Chevalet en A à 3 pieds avec support de toile réglable en hauteur et tablette pour la palette.",
    params: [DIM("H", "Hauteur", 1500, 2000, 1750), DIM("T", "Hauteur de toile maxi", 500, 1200, 900), pBois("pin", ["pin", "chene", "libre"])],
    build(p) { const k = K(p), { H } = p, ec = 600, t = 8 / D;
      [-1, 1].forEach((sgn) => { const n0 = k.b.length; k.ta("Montant avant", R(ec / 2 + sgn * ec / 2) - 22, 0, 0, 45, 30, H); k.b[n0].tilt = { a: -sgn * 8, ax: "y", o: [R(ec / 2 + sgn * ec / 2), 0, 0] }; });
      const n1 = k.b.length; k.ta("Pied arrière (articulé)", R(ec / 2) - 22, 30, 0, 45, 30, H - 120); k.b[n1].tilt = { a: 22, ax: "x", o: [R(ec / 2), 30, H - 120] };
      k.ta("Mât central (crémaillère)", R(ec / 2) - 22, 30, 300, 45, 20, H - 200);
      k.ta("Support de toile (porte-tableau)", 60, -60, 650, ec - 120, 90, 27); k.ta("Pince haute de toile", R(ec / 2) - 60, -30, Math.min(650 + p.T, H - 260), 120, 60, 45);
      k.ta("Traverse haute", 60, 0, H - 200, ec - 120, 30, 45);
      return k.b; },
    montage: () => [["Montants", ["Montant avant", "Traverse haute", "Mât central (crémaillère)", "Pied arrière (articulé)"]], ["Supports", ["Support de toile (porte-tableau)", "Pince haute de toile"]]],
    quinc: () => [["Charnière (pied arrière) + chaînette de limitation", 1], ["Boulons + écrous papillon (réglage du support)", 2], ["Vis 4×40 + colle", 20]],
    etapes: () => ["Montants avant écartés en A, réunis en haut par une traverse ; mât central percé tous les 5 cm pour régler le porte-tableau (cheville ou boulon papillon).", "Pied arrière articulé par une charnière, retenu par une chaînette : le chevalet se replie à plat.", "Porte-tableau avec rebord (la toile ne glisse pas) qui sert aussi de tablette pour les pinceaux."] });

  addN("metier_tisser", {
    titre: "Métier à tisser (cadre ou à peigne envergeur)", cat: "Déco", mots: "metier tisser tissage cadre peigne envergeur laine tapisserie loisir creatif",
    resume: "Cadre de tissage à clous ou peigne envergeur : tentures murales, écharpes, sets de table.",
    params: [DIM("L", "Largeur de tissage", 300, 800, 500), DIM("H", "Longueur du cadre", 400, 1000, 600), sel("type", "Type", [["cadre", "Cadre à clous (tapisserie)"], ["peigne", "Peigne envergeur (écharpes)"]], "cadre"), pBois("pin", ["pin", "chene", "libre"])],
    build(p) { const k = K(p), { L, H } = p;
      [0, L + 45].forEach((x) => k.ta("Montant du cadre", x, 0, 0, 45, 27, H)); [0, H - 45].forEach((z) => k.ta("Traverse (ensouple)", 45, 0, z, L, 27, 45));
      if (p.type === "peigne") { k.pl("Peigne envergeur (lisses + œillets)", 45, -27, R(H / 2), L, 12, 80); k.ta("Ensouple arrière (rouleau)", 45, 30, 60, L, 30, 30); }
      return k.b; },
    montage: () => [["Cadre", ["Montant du cadre", "Traverse (ensouple)", "Peigne envergeur (lisses + œillets)", "Ensouple arrière (rouleau)"]]],
    autresFourn: (p) => [p.type === "cadre" ? ["Clous sans tête 25 mm (tous les 5 mm sur les traverses)", Math.round(p.L / 5) * 2] : ["Peigne envergeur : lamelles 3 mm percées (ou peigne du commerce 7,5 dents / 10 cm)", 1], ["Laine / coton de chaîne + navette plate (à découper)", 1]],
    quinc: () => [["Vis 4×50 + colle (angles du cadre)", 8]],
    etapes: (p) => [p.type === "cadre" ? "Clous plantés en quinconce tous les 5 mm sur les traverses haut et bas : la chaîne s'enroule autour." : "Peigne envergeur : lamelles alternées fente / trou ; en levant ou baissant le peigne, on ouvre le pas (le passage de la navette).", "Navette plate et peigne à tasser découpés dans du CP 4 (gabarit 1:1 imprimable).", "Poncer finement tout ce qui touche le fil (ça accroche sinon)."] });

  NEW.forEach((id) => { const ps = GEN[id].params, i = ps.findIndex((d) => d.id === "panneau"); if (i >= 0 && !ps.some((d) => d.id === "ep")) ps.splice(i + 1, 0, C.lib.pEp()); const j = ps.findIndex((d) => d.id === "bois"); if (j >= 0 && !ps.some((d) => d.id === "essence")) ps.splice(j + 1, 0, ...C.lib.pLibre()); });
  G.VAGUE17 = { NEW };
})(window);
