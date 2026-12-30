/* Vague 34 : distributeur de croquettes automatique (meuble en contreplaqué, vis sans fin, balance sous la gamelle). */
(function (G) {
  "use strict";
  const C = G.COMMERCE, GEN = C.GEN, box = C.lib.box;
  const { K, pPan, R } = C.lib;
  const NEW = [], addN = (id, d) => { if (!GEN[id]) { GEN[id] = Object.assign({ noFix: true }, d); NEW.push(id); } };
  const deco = (nom, x, y, z, dx, dy, dz, mat) => Object.assign(box(nom, x, y, z, dx, dy, dz, mat || "metal"), { deco: true });
  const sel = (id, label, options, def) => ({ id, label, type: "select", options, def });
  const DENS = 0.45; // kg de croquettes par litre (0,40–0,50 selon la forme)

  addN("distributeur_croquettes", {
    titre: "Distributeur de croquettes automatique (chat, chien)", cat: "Animaux", mots: "distributeur croquettes automatique chat chien gamelle animaux vis sans fin balance programmable electronique arduino esp32",
    resume: "Meuble en contreplaqué : réservoir à couvercle et fenêtre de niveau, vis sans fin motorisée dans le socle, gamelle posée sur une balance (la portion est pesée). L'électronique est décrite pas à pas dans le montage associé.",
    params: [sel("animal", "Animal", [["chat", "Chat"], ["chien", "Chien (petit à moyen)"]], "chat"), { id: "kg", label: "Capacité du réservoir", min: 2, max: 10, def: 3, step: 0.5, unit: "kg" }, { id: "gam", label: "Diamètre de la gamelle", min: 120, max: 240, def: 150 }, pPan("CP18")],
    build(p) {
      const k = K(p), e = k.pe, chien = p.animal === "chien";
      const a = chien ? 240 : 190;                                   // section intérieure du réservoir
      const V = p.kg / DENS * 1.15 * 1e6;                            // mm³ (15 % de marge)
      const hr = Math.max(220, R(V / (a * a)) + 90);                 // hauteur du réservoir (+ trémie)
      const hb = chien ? 170 : 140;                                  // hauteur du socle (vis, moteur, électronique)
      const W = Math.max(a + 2 * e, p.gam + 80), Pb = a + 2 * e, Pg = p.gam + 70, P = Pb + Pg;
      const x0 = R((W - (a + 2 * e)) / 2);
      // socle
      k.pa("Plancher du socle", 0, 0, 0, W, P, e);
      [0, W - e].forEach((x) => k.pa("Côté du socle", x, 0, e, e, Pb, hb - e));
      k.pa("Dos du socle (jack, interrupteur, aération)", e, 0, e, W - 2 * e, e, hb - e);
      k.pa("Façade du socle (sortie de la vis, écran, bouton)", e, Pb - e, e, W - 2 * e, e, hb - e);
      k.pa("Dessus du socle (fond du réservoir, trou de la vis)", 0, 0, hb, W, Pb, e);
      // réservoir
      const z1 = hb + e;
      [x0, x0 + a + e].forEach((x) => k.pa("Côté du réservoir", x, 0, z1, e, Pb, hr));
      k.pa("Dos du réservoir", x0 + e, 0, z1, a, e, hr);
      k.pa("Façade du réservoir (fenêtre de niveau)", x0 + e, Pb - e, z1, a, e, hr);
      k.pa("Couvercle (charnière + joint mousse)", x0, 0, z1 + hr, a + 2 * e, Pb, e);
      // trémie : deux plans inclinés qui amènent les croquettes au-dessus de la vis
      const lt = R((a / 2 - 30) / Math.cos(40 * Math.PI / 180));
      [[x0 + e, 40], [x0 + e + a, -40]].forEach(([x, ang], i) => { const n0 = k.b.length; k.pa("Trémie (plan incliné 40°)", i ? x - lt : x, e, z1, lt, a - 2 * e, e); k.b[n0].tilt = { a: ang, ax: "y", o: [x, e, z1] }; });
      // garde-gamelle et patins
      k.pa("Rebord avant (retient la gamelle)", 0, P - e, e, W, e, 40);
      [[10, 10], [W - 50, 10], [10, P - 50], [W - 50, P - 50]].forEach(([x, y]) => k.b.push(deco("Patin anti-dérapant", x, y, -6, 40, 40, 6, "autre")));
      // pièces techniques (visuel)
      const xm = R(W / 2);
      k.b.push(deco("Tube de vis Ø 50 (PVC) + vis sans fin imprimée", xm - 25, e + 20, hb - 70, 50, Pb - e - 20, 50));
      k.b.push(deco("Moteur pas à pas NEMA 17", xm - 21, e + 2, hb - 87, 42, 40, 42));
      k.b.push(deco("Goulotte de sortie vers la gamelle", xm - 25, Pb, hb - 80, 50, 40, 40));
      k.b.push(deco("Plateau de balance (cellule de charge dessous)", R(W / 2 - p.gam / 2 - 10), Pb + 10, e + 15, p.gam + 20, Pg - 20, 6));
      k.b.push(deco("Gamelle inox Ø " + p.gam, R(W / 2 - p.gam / 2), Pb + R((Pg - p.gam) / 2), e + 21, p.gam, p.gam, chien ? 70 : 50, "metal"));
      k.b.push(deco("Électronique (plaque, voir le montage)", e + 10, e + 10, e + 5, Math.min(180, W - 2 * e - 20), Math.min(120, Pb - 60), 25, "autre"));
      if (chien || p.kg > 5) k.b.push(deco("Lest (2 kg) contre le basculement", e + 10, Pb - 80, e, W - 2 * e - 20, 50, 25));
      return k.b; },
    montage: () => [["Socle", ["Plancher du socle", "Côté du socle", "Dos du socle (jack, interrupteur, aération)", "Façade du socle (sortie de la vis, écran, bouton)", "Dessus du socle (fond du réservoir, trou de la vis)"]], ["Réservoir", ["Côté du réservoir", "Dos du réservoir", "Trémie (plan incliné 40°)", "Façade du réservoir (fenêtre de niveau)"]], ["Finitions", ["Couvercle (charnière + joint mousse)", "Rebord avant (retient la gamelle)"]]],
    autresFourn: (p) => [["Gamelle inox Ø " + p.gam + " (fond plat)", 1], ["Tube PVC Ø 50 (20 cm) + coude ou té à 45°", 1], ["Vis sans fin : impression 3D (PETG) ou spirale inox Ø 40", 1], ["Plexiglas 3 mm pour la fenêtre de niveau (10 × " + Math.round(p.kg / DENS * 1.15 * 1e6 / ((p.animal === "chien" ? 240 : 190) ** 2) / 10) + " cm)", 1], ["Charnière piano + joint mousse adhésif (couvercle étanche aux odeurs)", 1], ["Vernis ou huile alimentaire (intérieur du réservoir)", 1], ["Électronique : voir le montage « Distributeur de croquettes »", 1]],
    quinc: (p) => [["Vis 4 × 35 (assemblage)", 40], ["Vis 3 × 16 (charnière, rebord)", 12], ["Colle à bois D3", 1]],
    etapes: (p) => [`Réservoir de ${p.kg} kg de croquettes (≈ ${Math.round(p.kg / DENS)} L) : de quoi tenir ${Math.round(p.kg * 1000 / (p.animal === "chien" ? 250 : 55))} jours environ pour un ${p.animal === "chien" ? "chien de 15 kg" : "chat de 4 kg"}.`, "Intérieur du réservoir verni ou huilé (huile alimentaire) : le bois brut prend le gras et l'odeur des croquettes.", "Trémie à 40° minimum : en dessous, les croquettes font une voûte et ne descendent plus vers la vis.", "Trou du dessus du socle à l'aplomb du tube de vis ; tube fendu sur le dessus (ouverture 40 × 80 mm) pour que les croquettes tombent dans la vis.", "Gamelle posée sur le plateau de la balance, sans toucher le meuble : sinon la pesée est fausse.", "Fenêtre en plexiglas sur la façade du réservoir : on voit le niveau d'un coup d'œil.", "Électronique, programme et réglages : voir le montage « Distributeur de croquettes automatique » (lien en bas de la fiche)."] });

  G.VAGUE34 = { NEW };
})(window);
