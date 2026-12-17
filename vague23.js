/* Vague 23 : table à langer murale rabattable, bac à sable couvert à bancs. */
(function (G) {
  "use strict";
  const C = G.COMMERCE, GEN = C.GEN;
  const { K, pBois, pPan, DIM, BOIS_EXT, lattes, R } = C.lib;
  const NEW = [], addN = (id, d) => { if (!GEN[id]) { GEN[id] = Object.assign({ noFix: true }, d); NEW.push(id); } };
  const sel = (id, label, options, def) => ({ id, label, type: "select", options, def });

  addN("table_langer_murale", {
    titre: "Table à langer murale rabattable", cat: "Enfants", mots: "table a langer murale rabattable bebe salle de bain gain de place pliante",
    resume: "Caisson plat fixé au mur dont la façade se rabat en plan à langer (avec rebords) : 15 cm d'épaisseur une fois fermé.",
    params: [DIM("L", "Largeur", 700, 900, 800), DIM("P", "Profondeur du plan ouvert", 600, 800, 700), sel("pos", "Position (dessin)", [["ouvert", "Ouvert"], ["ferme", "Fermé"]], "ouvert"), pPan("CP18")],
    build(p) { const k = K(p), e = k.pe, { L, P } = p, H = P + 100, z0 = 800;
      k.pa("Dos (fixé au mur)", 0, 0, z0, L, e, H); [0, L - e].forEach((x) => k.pa("Côté de caisson", x, e, z0, e, 130, H)); k.pa("Dessus / tablette", e, e, z0 + H - e, L - 2 * e, 130, e); k.pa("Dessous", e, e, z0, L - 2 * e, 130, e);
      const n0 = k.b.length; k.pa("Plan à langer (abattant)", e, 130 + e, z0 + 50, L - 2 * e, e, P); [e, L - 2 * e].forEach((x) => k.pa("Rebord latéral (100 mm)", x, 130, z0 + 50, e, 100, P)); k.pa("Rebord arrière (100 mm)", e, 130, z0 + 50 + P - e, L - 2 * e, 100, e);
      if (p.pos === "ouvert") k.b.slice(n0).forEach((b) => { b.tilt = { a: -90, ax: "x", o: [0, 130 + e, z0 + 50] }; });
      return k.b; },
    montage: () => [["Caisson mural", ["Dos (fixé au mur)", "Côté de caisson", "Dessus / tablette", "Dessous"]], ["Abattant", ["Plan à langer (abattant)", "Rebord latéral (100 mm)", "Rebord arrière (100 mm)"]]],
    autresFourn: (p) => [["Matelas à langer " + (p.L - 50) + " × " + (p.P - 50), 1], ["Compas / bras de maintien à blocage (2, charge 30 kg)", 2]],
    quinc: () => [["Charnière piano (abattant)", 1], ["Chevilles + vis 6×60 (mur porteur)", 6], ["Loquet de fermeture hors de portée", 1]],
    etapes: () => ["Plan à 85–90 cm du sol (confort du dos) ; fixation dans un mur plein, jamais en placo seul.", "Rebords de 100 mm minimum sur 3 côtés ; compas à blocage des deux côtés (charge 30 kg).", "Ne jamais laisser l'enfant seul sur le plan, même avec des rebords.", "Panneaux arrondis aux angles, peinture norme jouet (EN 71-3)."] });

  addN("bac_sable_couvert", {
    titre: "Bac à sable couvert (couvercle qui devient bancs)", cat: "Enfants", ext: true, mots: "bac a sable couvert banc couvercle transformable enfant jardin chat",
    resume: "Le couvercle en deux parties se déplie en deux bancs à dossier : le sable reste propre (chats, feuilles) quand on ne joue pas.",
    params: [DIM("c", "Côté", 1000, 1800, 1200), sel("pos", "Position (dessin)", [["bancs", "Ouvert (bancs)"], ["ferme", "Fermé"]], "bancs"), pBois("douglas", BOIS_EXT)],
    build(p) { const k = K(p), c = p.c, H = 3 * k.w, e = k.e;
      for (let i = 0; i < 3; i++) { const z = i * k.w; k.pl("Côté du bac", 0, 0, z, c, e, k.w); k.pl("Côté du bac", 0, c - e, z, c, e, k.w); k.pl("Côté du bac", 0, e, z, e, c - 2 * e, k.w); k.pl("Côté du bac", c - e, e, z, e, c - 2 * e, k.w); }
      [[0, 0], [c - 45, 0], [0, c - 45], [c - 45, c - 45]].forEach(([x, y]) => k.ta("Montant d'angle", x + (x ? -e : e), y + (y ? -e : e), 0, 45, 45, H));
      [0, 1].forEach((j) => { const y0 = j ? R(c / 2) : 0, n0 = k.b.length; lattes(R(c / 2), k.w, 5).forEach((s) => k.pl("Lame de couvercle / banc", 0, y0 + s.pos, H, c, s.w, e)); [60, c - 105].forEach((x) => k.ta("Traverse de couvercle", x, y0, H - 0, 45, R(c / 2), 22));
        if (p.pos === "bancs") { const half = k.b.slice(n0), mid = (b) => b.y + b.dy / 2 - y0 < c / 4; half.forEach((b) => { const dossier = j ? mid(b) : !mid(b); if (dossier) b.tilt = { a: j ? -80 : 80, ax: "x", o: [0, j ? y0 + R(c / 4) : R(c / 4), H + e] }; }); } });
      return k.b; },
    montage: () => [["Bac", ["Montant d'angle", "Côté du bac"]], ["Couvercle-bancs", ["Traverse de couvercle", "Lame de couvercle / banc"]]],
    autresFourn: (p) => [["Géotextile au fond (laisse passer l'eau, pas les racines)", `${Math.round(p.c * p.c / 1e5) / 10} m²`], ["Sable de jeu lavé (≈ 15 cm)", `${Math.round(p.c * p.c * 0.15 / 1e6 * 1.6 * 10) / 10} t`]],
    quinc: () => [["Charnières inox (pliure des bancs)", 8], ["Butées de dossier (tasseaux)", 4], ["Vis inox 5×50", 150]],
    etapes: () => ["Chaque moitié de couvercle est faite de 2 panneaux reliés par des charnières : à plat = couvercle, plié = assise + dossier qui s'appuie sur une butée.", "Bois non traité ou douglas, aucune vis qui dépasse ; arêtes arrondies.", "Fond en géotextile (l'eau s'écoule) ; refermer le soir (chats)."] });

  NEW.forEach((id) => { const ps = GEN[id].params, i = ps.findIndex((d) => d.id === "panneau"); if (i >= 0 && !ps.some((d) => d.id === "ep")) ps.splice(i + 1, 0, C.lib.pEp()); const j = ps.findIndex((d) => d.id === "bois"); if (j >= 0 && !ps.some((d) => d.id === "essence")) ps.splice(j + 1, 0, ...C.lib.pLibre()); });
  G.VAGUE23 = { NEW };
})(window);
