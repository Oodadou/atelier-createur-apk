/* Vague 12 : pergola à lames orientables, bureau d'angle, lit escamotable, cuisine d'angle, terrasse sur plots. */
(function (G) {
  "use strict";
  const C = G.COMMERCE, GEN = C.GEN, box = C.lib.box;
  const { K, pBois, pPan, DIM, NB, BOIS_INT, BOIS_EXT, lattes, R } = C.lib;
  const NEW = [], addN = (id, d) => { if (!GEN[id]) { GEN[id] = Object.assign({ noFix: true }, d); NEW.push(id); } };
  const sel = (id, label, options, def) => ({ id, label, type: "select", options, def });
  const deco = (nom, x, y, z, dx, dy, dz, mat) => Object.assign(box(nom, x, y, z, dx, dy, dz, mat || "metal"), { deco: true });

  addN("pergola_lames", {
    titre: "Pergola à lames orientables (bioclimatique en bois)", cat: "Jardin", ext: true, mots: "pergola bioclimatique lames orientables ombre terrasse persienne brise soleil",
    resume: "4 poteaux, 2 poutres, et des lames pivotantes reliées par une bielle : on règle l'ombre ou on ferme le toit.",
    params: [DIM("L", "Longueur", 2400, 4500, 3500), DIM("P", "Profondeur", 2000, 4000, 3000), DIM("H", "Hauteur sous poutre", 2200, 2600, 2300), sel("ang", "Position des lames (dessin)", [["0", "Ouvertes (verticales)"], ["45", "Mi-ouvertes"], ["85", "Fermées"]], "45"), pBois("douglas", BOIS_EXT)],
    build(p) { const k = K(p), { L, P, H } = p, a = Number(p.ang);
      [[0, 0], [L - 120, 0], [0, P - 120], [L - 120, P - 120]].forEach(([x, y]) => { k.ca("Poteau 120 × 120 (ou 2 carrelets moisés)", x, y, 0, 120, 120, H); });
      [0, P - 70].forEach((y) => k.ca("Poutre de rive (porte-lames)", -100, y + (y ? -10 : 10), H, L + 200, 70, 220));
      [0, L - 70].forEach((x) => k.ca("Traverse d'about", x + (x ? -25 : 25), 80, H, 70, P - 160, 220));
      const n = Math.floor((L - 300) / 160);
      for (let i = 0; i < n; i++) { const x = 150 + i * 160, n0 = k.b.length; k.pl("Lame orientable (pivot sur axe inox)", x, 80, H + 110, 140, P - 160, 27); k.b[n0] = Object.assign(k.b[n0], { dx: 27, dy: P - 160, dz: 140, x: x + 56, z: H + 40 }); k.b[n0].tilt = { a: -a, ax: "y", o: [x + 70, 80, H + 110] }; }
      k.ta("Bielle de manœuvre (relie toutes les lames)", 150, 120, H + 30, n * 160, 45, 27);
      return k.b; },
    montage: () => [["Structure", ["Poteau 120 × 120 (ou 2 carrelets moisés)", "Poutre de rive (porte-lames)", "Traverse d'about"]], ["Lames", ["Lame orientable (pivot sur axe inox)", "Bielle de manœuvre (relie toutes les lames)"]]],
    autresFourn: (p) => [["Axes inox Ø 10 + bagues nylon (2 par lame)", 2 * Math.floor((p.L - 300) / 160)], ["Pieds de poteau à platine + chevilles béton", 4], ["Biellettes inox ou vis à épaulement (liaison lame-bielle)", Math.floor((p.L - 300) / 160)], ["Option : vérin électrique 12 V + commande (domotique)", 1]],
    quinc: () => [["Boulons M12 (poutres sur poteaux)", 16], ["Équerres de contreventement / jambes de force", 8], ["Vis inox 6×80", 60]],
    etapes: () => ["Démarches : pergola > 5 m² souvent soumise à déclaration préalable (selon PLU).", "Poteaux sur platines + plots béton, contreventés par jambes de force à 45°.", "Lames 27 × 140 en bois dur ou douglas sec, percées en bout au centre (gabarit) pour l'axe inox ; bagues nylon dans les poutres.", "Une bielle relie toutes les lames par un point excentré : en la poussant, toutes pivotent ensemble (manivelle, levier ou vérin 12 V).", "Lames fermées : gouttière intégrée dans une poutre (pente 1 %) pour évacuer l'eau."] });

  addN("bureau_angle", {
    titre: "Bureau d'angle (en L)", cat: "Maison", mots: "bureau angle l coin plateau caisson tiroirs ordinateur double ecran",
    resume: "Deux plateaux en L sur pieds et caisson à tiroirs : grande surface pour écrans et travail manuel.",
    params: [DIM("L1", "Longueur côté 1", 1200, 2200, 1600), DIM("L2", "Longueur côté 2", 1000, 2000, 1400), DIM("P", "Profondeur", 600, 800, 700), DIM("H", "Hauteur", 700, 780, 740), pPan("LC18"), pBois("pin", BOIS_INT)],
    build(p) { const k = K(p), { L1, L2, P, H } = p, e = Math.max(k.pe, 18), hp = H - e;
      k.pa("Plateau côté 1", 0, 0, hp, L1, P, e); k.pa("Plateau côté 2", 0, P, hp, P, L2 - P, e);
      [[30, 30], [L1 - 75, 30], [L1 - 75, P - 75], [30, L2 - 75], [P - 75, L2 - 75]].forEach(([x, y]) => k.ta("Pied", x, y, 0, 45, 45, hp));
      k.ta("Ceinture", 30, 30, hp - 70, L1 - 60, 45, 70); k.ta("Ceinture", 30, 75, hp - 70, 45, L2 - 105, 70); k.ta("Ceinture", L1 - 75, 75, hp - 70, 45, P - 150, 70);
      const cx = L1 - 520; k.pa("Caisson : côté", cx, 80, 0, e, P - 120, hp - 80); k.pa("Caisson : côté", cx + 420 - e, 80, 0, e, P - 120, hp - 80); [0, 1, 2].forEach((j) => k.pa("Façade de tiroir", cx, 80 - e, 20 + j * 200, 420, e, 196));
      return k.b; },
    montage: () => [["Piètement", ["Pied", "Ceinture"]], ["Caisson", ["Caisson : côté", "Façade de tiroir"]], ["Plateaux", ["Plateau côté 1", "Plateau côté 2"]]],
    autresFourn: () => [["Passe-câbles Ø 60 (ou à imprimer en 3D)", 2], ["Goulotte sous plateau", 1]],
    quinc: () => [["Coulisses de tiroir 450 mm (paires)", 3], ["Liaison de plateaux (connecteurs à griffe / tourillons + 2 équerres plates)", 1], ["Vis 4×40 + colle", 40]],
    etapes: () => ["Plateaux en lamellé-collé ou CP 22–25 mm ; jonction en L par tourillons collés + connecteurs de plan de travail.", "Hauteur 72–75 cm (coudes à 90°), écrans à hauteur des yeux, prévoir 2 passe-câbles.", "Le pied à la jonction intérieure peut être supprimé si les plateaux sont bien liés (ou garder 5 pieds pour la rigidité)."] });

  addN("lit_escamotable", {
    titre: "Lit escamotable mural (avec mécanisme)", cat: "Maison", mots: "lit escamotable mural armoire lit relevable gain de place studio bureau invite",
    resume: "Caisson-armoire fixé au mur dans lequel le lit se rabat à la verticale grâce à un kit de vérins ou ressorts.",
    params: [sel("mat", "Matelas", [["90", "90 × 190"], ["140", "140 × 190"], ["160", "160 × 200"]], "140"), sel("pos", "Position du lit (dessin)", [["ouvert", "Ouvert (couchage)"], ["ferme", "Fermé (armoire)"]], "ouvert"), pPan("MEL18")],
    build(p) { const k = K(p), e = k.pe, lm = Number(p.mat), Lm = lm === 160 ? 2000 : 1900, W = lm * 10 + 2 * e + 60, Hc = Lm + 200, Pc = 420;
      k.pa("Côté de caisson", 0, 0, 0, e, Pc, Hc); k.pa("Côté de caisson", W - e, 0, 0, e, Pc, Hc); k.pa("Dessus", e, 0, Hc - e, W - 2 * e, Pc, e); k.pa("Socle du caisson", e, 0, 0, W - 2 * e, Pc, 100);
      const lw = W - 2 * e - 20, n0 = k.b.length;
      k.pa("Cadre du lit : longeron", e + 10, Pc - 330, 100, e, 330, Lm + 20); k.pa("Cadre du lit : longeron", W - 2 * e - 10, Pc - 330, 100, e, 330, Lm + 20); k.pa("Fond du lit (façade quand fermé)", e + 10, Pc - e, 100, lw, e, Lm + 20); k.pa("Façade de pied (pied rabattable)", e + 10, Pc - 330, 100 + Lm, lw, 300, e);
      if (p.pos === "ouvert") k.b.slice(n0).forEach((b) => { b.tilt = { a: -90, ax: "x", o: [0, Pc, 100] }; });
      return k.b; },
    montage: () => [["Caisson (fixé au mur)", ["Côté de caisson", "Dessus", "Socle du caisson"]], ["Cadre du lit", ["Cadre du lit : longeron", "Fond du lit (façade quand fermé)", "Façade de pied (pied rabattable)"]]],
    autresFourn: (p) => [["Kit mécanisme de lit escamotable (vérins / ressorts) adapté au poids matelas + cadre", 1], ["Sommier à lattes " + (p.mat === "160" ? "160 × 200" : p.mat + " × 190"), 1], ["Sangles de maintien du matelas", 2]],
    quinc: () => [["Chevilles + tire-fonds pour fixation murale (béton : chevilles métal, cloison : interdit sans renfort)", 8], ["Vis d'assemblage 5×50", 60], ["Poignée de façade", 1]],
    etapes: () => ["Choisir d'abord le kit mécanique : il impose la profondeur du caisson et les cotes de fixation (suivre sa notice au millimètre).", "Fixation au mur porteur ou au sol OBLIGATOIRE : un lit escamotable mal fixé peut basculer.", "Peser cadre + matelas pour régler les vérins / ressorts : le lit doit rester en équilibre à mi-course.", "Panneaux 18–19 mm minimum, assemblages vissés-collés et équerres."] });

  addN("cuisine_angle", {
    titre: "Cuisine d'angle (en L)", cat: "Maison", mots: "cuisine angle l caissons bas plan de travail meuble d angle evier",
    resume: "Deux rangées de caissons bas en L avec caisson d'angle et plan de travail en 2 parties.",
    params: [DIM("L1", "Longueur mur 1", 1800, 4000, 2600), DIM("L2", "Longueur mur 2", 1200, 3600, 1800), pPan("MEL18")],
    build(p) { const k = K(p), e = k.pe, P = 560, Hb = 720, hp = 150;
      const caisson = (x, y, w, rot) => { if (!rot) { k.pa("Côté de caisson bas", x, y, hp, e, P, Hb); k.pa("Côté de caisson bas", x + w - e, y, hp, e, P, Hb); k.pa("Dessous de caisson", x + e, y, hp, w - 2 * e, P, e); k.pa("Porte basse", x + 2, y + P, hp + 4, w - 4, e, Hb - 8); }
        else { k.pa("Côté de caisson bas", x, y, hp, P, e, Hb); k.pa("Côté de caisson bas", x, y + w - e, hp, P, e, Hb); k.pa("Dessous de caisson", x, y + e, hp, P, w - 2 * e, e); k.pa("Porte basse", x + P, y + 2, hp + 4, e, w - 4, Hb - 8); } };
      caisson(0, 0, 900, false); const n1 = Math.max(1, Math.round((p.L1 - 900) / 600)), w1 = (p.L1 - 900) / n1; for (let i = 0; i < n1; i++) caisson(R(900 + i * w1), 0, R(w1), false);
      const n2 = Math.max(1, Math.round((p.L2 - 900) / 600)), w2 = (p.L2 - 900) / n2; for (let i = 0; i < n2; i++) caisson(0, R(900 + i * w2), R(w2), true);
      k.b.push(deco("Plan de travail mur 1 (du commerce)", 0, 0, hp + Hb, p.L1, 650, 38, "planche"), deco("Plan de travail mur 2 (du commerce)", 0, 650, hp + Hb, 650, p.L2 - 650, 38, "planche"));
      return k.b; },
    montage: () => [["Caissons", ["Côté de caisson bas", "Dessous de caisson"]], ["Portes", ["Porte basse"]]],
    autresFourn: (p) => [["Plans de travail 38 mm : " + p.L1 + " + " + (p.L2 - 650) + " mm (joint d'angle : ferrures de liaison)", 2], ["Fonds HDF 3 mm", 2 + Math.round((p.L1 + p.L2) / 600)], ["Plinthes de cuisine", Math.ceil((p.L1 + p.L2) / 1000) + " m"], ["Option : plateau tournant « magic corner » pour le caisson d'angle", 1]],
    quinc: (p) => [["Pieds réglables de cuisine", 4 * (2 + Math.round((p.L1 + p.L2) / 600))], ["Charnières à amortisseur", 2 * (2 + Math.round((p.L1 + p.L2) / 600))], ["Ferrures de liaison de plan de travail", 3]],
    etapes: () => ["Commencer par le caisson d'angle (90 × 90, accès par une porte), de niveau et calé dans l'angle : tout le reste s'aligne dessus.", "Murs rarement d'équerre : vérifier avec le calculateur « Équerrage » et prévoir des fileurs (bandes de compensation).", "Jonction des plans en angle : coupe droite + ferrures de liaison et joint silicone, ou coupe d'onglet par un pro.", "Électricité, gaz, eau : NF C 15-100 / professionnel."] });

  NEW.forEach((id) => { const ps = GEN[id].params, i = ps.findIndex((d) => d.id === "panneau"); if (i >= 0 && !ps.some((d) => d.id === "ep")) ps.splice(i + 1, 0, C.lib.pEp()); const j = ps.findIndex((d) => d.id === "bois"); if (j >= 0 && !ps.some((d) => d.id === "essence")) ps.splice(j + 1, 0, ...C.lib.pLibre()); });
  G.VAGUE12 = { NEW };
})(window);
