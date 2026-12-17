/* Vague 19 : épicier mural en échelle, établi d'enfant, jardinière suspendue, porte-bouteilles mural. */
(function (G) {
  "use strict";
  const C = G.COMMERCE, GEN = C.GEN, box = C.lib.box;
  const { K, pBois, DIM, NB, BOIS_INT, BOIS_EXT, lattes, R } = C.lib;
  const NEW = [], addN = (id, d) => { if (!GEN[id]) { GEN[id] = Object.assign({ noFix: true }, d); NEW.push(id); } };
  const deco = (nom, x, y, z, dx, dy, dz, mat) => Object.assign(box(nom, x, y, z, dx, dy, dz, mat || "metal"), { deco: true });

  addN("epices_echelle", {
    titre: "Épicier mural en échelle", cat: "Maison", mots: "epices epicier mural echelle pots bocaux cuisine tringle",
    resume: "Deux montants et des petites tablettes à rebord (barre de retenue) : pots d'épices visibles d'un coup d'œil.",
    params: [DIM("L", "Largeur", 250, 700, 400), DIM("H", "Hauteur", 400, 1000, 600), NB("n", "Tablettes", 2, 6, 4), pBois("pin", BOIS_INT)],
    build(p) { const k = K(p), { L, H, n } = p, P = 70;
      [0, L - 22].forEach((x) => k.pl("Montant", x, 0, 0, 22, P, H));
      for (let i = 0; i < n; i++) { const z = R(30 + i * (H - 60) / Math.max(1, n - 1 || 1)); k.pl("Tablette", 22, 0, Math.min(z, H - 40), L - 44, P, 12); k.ta("Barre de retenue (tourillon Ø 10)", 22, P - 12, Math.min(z, H - 40) + 40, L - 44, 10, 10); }
      return k.b; },
    montage: () => [["Échelle", ["Montant", "Tablette", "Barre de retenue (tourillon Ø 10)"]]],
    quinc: (p) => [["Vis 3,5×30 + colle", p.n * 4], ["Tourillons Ø 10 (barres)", p.n], ["Pattes de fixation murale", 2]],
    etapes: () => ["Profondeur 70 mm : 1 rang de pots ; tablettes de 12 mm (planches rabotées ou refendues).", "Barres de retenue : trous Ø 10 dans les montants, tourillon collé à 40 mm au-dessus de chaque tablette.", "Loin de la plaque de cuisson (chaleur et vapeur abîment les épices)."] });

  addN("etabli_enfant", {
    titre: "Établi d'enfant (avec étau et rangement)", cat: "Enfants", mots: "etabli enfant atelier bricolage jouet outils montessori bois",
    resume: "Petit établi solide à hauteur d'enfant, avec un étau en bois à vis, un panneau à outils et une étagère.",
    params: [DIM("L", "Longueur", 600, 1000, 800), DIM("H", "Hauteur du plan", 500, 700, 580), pBois("pin", BOIS_INT)],
    build(p) { const k = K(p), { L, H } = p, P = 400;
      [[0, 0], [L - 45, 0], [0, P - 45], [L - 45, P - 45]].forEach(([x, y]) => k.ta("Pied", x, y, 0, 45, 45, H - k.e)); [0, L - 45].forEach((x) => { k.ta("Traverse de côté", x, 45, H - k.e - 70, 45, P - 90, 70); k.ta("Traverse basse", x, 45, 120, 45, P - 90, 45); });
      lattes(P, k.w, 0).forEach((s) => { k.pl("Plateau (planches collées)", 0, s.pos, H - k.e, L, s.w, k.e); k.pl("Étagère basse", 45, s.pos, 165, L - 90, s.w, k.e); });
      lattes(400, k.w, 0).forEach((s) => k.pl("Panneau à outils", 0, P - k.e, H + s.pos, L, k.e, Math.min(s.w, 400 - s.pos)));
      k.pl("Mâchoire d'étau (bois dur)", -40, 0, H - 120, 40, 200, 120);
      return k.b; },
    montage: () => [["Piètement", ["Pied", "Traverse de côté", "Traverse basse", "Étagère basse"]], ["Plateau + étau", ["Plateau (planches collées)", "Mâchoire d'étau (bois dur)"]], ["Panneau", ["Panneau à outils"]]],
    autresFourn: () => [["Vis d'étau bois (ou tige filetée M16 + écrou + manivelle)", 1], ["Crochets / chevilles pour le panneau à outils", 10]],
    quinc: () => [["Vis 5×60 + colle", 40], ["Équerres", 4]],
    etapes: () => ["Hauteur du plan au niveau de la taille de l'enfant (≈ 55–60 cm pour 4–6 ans) ; pieds rallongeables plus tard.", "Étau : mâchoire en bois dur serrée par une vis de presse ; arêtes arrondies partout.", "Vrais outils adaptés (petit marteau, scie japonaise enfant) avec un adulte : c'est un établi, pas un jouet."] });

  addN("jardiniere_suspendue", {
    titre: "Jardinière suspendue / porte-plantes à cordes", cat: "Jardinage", ext: true, mots: "jardiniere suspendue cordes plantes balcon aromatiques suspension plateau",
    resume: "Plateaux en bois suspendus par 4 cordes à nœuds : plantes, aromatiques, fraisiers en hauteur.",
    params: [DIM("c", "Côté des plateaux", 200, 400, 280), NB("n", "Plateaux", 1, 4, 3), DIM("ec", "Écart entre plateaux", 200, 400, 280), pBois("douglas", BOIS_EXT)],
    build(p) { const k = K(p), { c, n, ec } = p, H = n * ec + 300;
      for (let i = 0; i < n; i++) { const z = 300 + i * ec - 300; lattes(c, k.w, 5).forEach((s) => k.pl("Plateau (lattes)", 0, s.pos, z + 300, c, s.w, k.e)); [0, c - 22].forEach((y) => k.ta("Tasseau sous plateau", 0, y, z + 300 - 22, c, 22, 22)); }
      [[10, 10], [c - 20, 10], [10, c - 20], [c - 20, c - 20]].forEach(([x, y]) => k.b.push(deco("Corde (non fabriquée)", x, y, 278, 10, 10, H - 278, "autre")));
      return k.b; },
    montage: () => [["Plateaux", ["Plateau (lattes)", "Tasseau sous plateau"]]],
    autresFourn: (p) => [["Corde de jute / chanvre Ø 8 (4 brins)", `${Math.round(4 * (p.n * p.ec + 800) / 100) / 10} m`], ["Anneau ou crochet de plafond (charge 30 kg)", 1]],
    quinc: (p) => [["Vis inox 4×30", p.n * 8]],
    etapes: () => ["Percer Ø 10 aux 4 coins de chaque plateau ; la corde passe et un nœud simple dessous tient le plateau (régler le niveau).", "Plateaux à lattes ajourées : l'eau d'arrosage s'écoule.", "Crochet de plafond vissé dans une solive ou une cheville adaptée (charge mouillée : 2 × plus lourde)."] });

  addN("porte_bouteilles_mural", {
    titre: "Porte-bouteilles mural (bouteilles couchées)", cat: "Rangement", mots: "porte bouteilles mural vin couchees cave cuisine planche trous",
    resume: "Planches percées de trous Ø 30 en quinconce, fixées au mur : les bouteilles se rangent couchées, col dans le trou.",
    params: [NB("n", "Bouteilles", 3, 20, 8), DIM("L", "Largeur", 300, 900, 450), pBois("chene", BOIS_INT)],
    build(p) { const k = K(p), rows = Math.ceil(p.n / Math.max(1, Math.floor(p.L / 110))), H = rows * 110 + 60;
      lattes(H, k.w, 0).forEach((s) => k.pl("Planche arrière (percée Ø 30)", 0, 0, s.pos, p.L, k.e, s.w)); [60, R(p.L - 90)].forEach((x) => k.ta("Tasseau d'écartement (mur)", x, -30, 0, 30, 30, H));
      return k.b; },
    montage: () => [["Panneau", ["Tasseau d'écartement (mur)", "Planche arrière (percée Ø 30)"]]],
    quinc: () => [["Vis 5×70 + chevilles", 4], ["Colle à bois", 1]],
    etapes: (p) => [`${p.n} trous Ø 30 mm (scie cloche ou Forstner) en quinconce, entraxe 110 mm, percés vers le haut à 15° : la bouteille ne glisse pas.`, "Panneau écarté du mur par 2 tasseaux (place pour le fond des bouteilles).", "Fixation solide : 8 bouteilles pleines ≈ 12 kg en porte-à-faux."] });

  NEW.forEach((id) => { const ps = GEN[id].params, i = ps.findIndex((d) => d.id === "panneau"); if (i >= 0 && !ps.some((d) => d.id === "ep")) ps.splice(i + 1, 0, C.lib.pEp()); const j = ps.findIndex((d) => d.id === "bois"); if (j >= 0 && !ps.some((d) => d.id === "essence")) ps.splice(j + 1, 0, ...C.lib.pLibre()); });
  G.VAGUE19 = { NEW };
})(window);
