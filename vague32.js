/* Vague 32 : autonomie — cuiseur solaire parabolique (support orientable), séchoir solaire à planches (bois d'œuvre). */
(function (G) {
  "use strict";
  const C = G.COMMERCE, GEN = C.GEN, box = C.lib.box;
  const { K, pBois, DIM, NB, BOIS_EXT, lattes, R } = C.lib;
  const NEW = [], addN = (id, d) => { if (!GEN[id]) { GEN[id] = Object.assign({ noFix: true }, d); NEW.push(id); } };
  const deco = (nom, x, y, z, dx, dy, dz, mat) => Object.assign(box(nom, x, y, z, dx, dy, dz, mat || "metal"), { deco: true });

  addN("cuiseur_parabolique", {
    titre: "Cuiseur solaire parabolique (support orientable en bois)", cat: "Autonomie", ext: true, mots: "cuiseur solaire parabolique parabole cuisson soleil four solaire autonomie ete camping reflecteur",
    resume: "Support en bois sur pivot qui porte une parabole réfléchissante (kit ou antenne satellite recouverte d'adhésif miroir) et la casserole au foyer : l'eau bout en 15–25 min par grand soleil, on fait griller, frire, mijoter.",
    params: [DIM("D", "Diamètre de la parabole", 800, 1600, 1200), pBois("douglas", BOIS_EXT)],
    build(p) { const k = K(p), { D } = p, l = D + 200, h = R(D * 0.55);
      k.ta("Pied (croix au sol)", 0, R(l / 2 - 22), 0, l, 45, 45); k.ta("Pied (croix au sol)", R(l / 2 - 22), 0, 45, 45, l, 45);
      [R(l / 2 - 22) - 200, R(l / 2 - 22) + 200].forEach((x) => k.ta("Montant de fourche", x, R(l / 2 - 22), 45, 45, 45, h + 45));
      k.ta("Traverse de fourche", R(l / 2 - 22) - 200, R(l / 2 - 22), 90 + h, 445, 45, 45);
      k.b.push(deco("Parabole réfléchissante (kit inox / alu, ou antenne + adhésif miroir)", R(l / 2 - D / 2), R(l / 2 - D / 2), 135 + h, D, D, 60, "metal"));
      k.ta("Bras du support de casserole", R(l / 2 - 22), R(l / 2 - 22), 135 + h, 45, 45, R(D * 0.5));
      k.b.push(deco("Grille / anneau de casserole au foyer (casserole noire)", R(l / 2 - 120), R(l / 2 - 120), 135 + h + R(D * 0.5), 240, 240, 20, "metal"));
      return k.b; },
    montage: () => [["Support", ["Pied (croix au sol)", "Montant de fourche", "Traverse de fourche", "Bras du support de casserole"]]],
    autresFourn: (p) => [["Parabole de cuisson (kit) ou ancienne parabole satellite Ø " + p.D, 1], ["Adhésif miroir alu / mylar (m²)", Math.ceil(Math.PI * p.D * p.D / 4 / 1e5) / 10], ["Axe fileté M12 + écrous papillon (inclinaison)", 2], ["Casserole ou poêle à fond noir", 1], ["Lunettes de soleil foncées + gants de cuisine", 1]],
    quinc: () => [["Vis inox 6 × 80", 12], ["Rondelles + écrous", 6]],
    etapes: (p) => [`Parabole de ${p.D / 1000} m : ≈ ${Math.round(Math.PI * p.D * p.D / 4 / 1e6 * 700 * 0.6)} W de chaleur utile par grand soleil (comme une petite plaque électrique).`, "Orienter face au soleil : l'ombre de la casserole doit tomber au centre de la parabole ; réorienter toutes les 15–20 min.", "Le foyer brûle : ne jamais y passer la main, ni regarder dans la parabole (lunettes de soleil), couvrir la parabole quand on ne cuisine pas (risque d'incendie, enfants).", "Casserole noire et mate, couvercle ; par vent, lester la croix avec des pierres.", "Plus simple et sans danger pour mijoter : le four solaire en boîte du catalogue."] });

  addN("sechoir_planches", {
    titre: "Séchoir solaire à planches (bois d'œuvre, du sciage au sec en quelques mois)", cat: "Autonomie", ext: true, mots: "sechoir solaire bois oeuvre planches sciage sechage four solaire bois scierie mobile autonomie menuiserie",
    resume: "Caisson isolé à toit vitré incliné, intérieur peint en noir, ventilateurs : les planches fraîchement sciées passent de 40–60 % à 10–15 % d'humidité en 2 à 4 mois d'été, au lieu de 1 an par cm d'épaisseur à l'air libre.",
    params: [DIM("L", "Longueur (planches jusqu'à)", 2500, 4500, 3200), DIM("P", "Largeur", 1200, 2000, 1500), DIM("H", "Hauteur à l'arrière", 1500, 2200, 1900), pBois("douglas", BOIS_EXT)],
    build(p) { const k = K(p), { L, P, H } = p, hf = R(H * 0.55), e = k.e, n = Math.max(2, Math.ceil(L / 900));
      for (let i = 0; i <= n; i++) { const x = R(i * (L - 70) / n); k.ca("Poteau arrière", x, P - 70, 0, 70, 70, H); k.ca("Poteau avant", x, 0, 0, 70, 70, hf); k.ca("Lambourde du plancher", x, 70, 150, 70, P - 140, 70); }
      lattes(L, k.w, 0).forEach((q) => k.pl("Plancher", q.pos, 0, 220, q.w, P, e));
      for (let z = 220 + e; z < H; z += k.w) k.pl("Paroi arrière (planches + isolant)", 0, P, z, L, e, Math.min(k.w, H - z));
      for (let z = 220 + e; z < hf; z += k.w) k.pl("Paroi avant (planches + isolant)", 0, -e, z, L, e, Math.min(k.w, hf - z));
      [0, L].forEach((x) => { for (let z = 220 + e; z < hf; z += k.w) k.pl("Pignon (porte d'un côté)", x === 0 ? -e : L, 0, z, e, P, Math.min(k.w, hf - z)); });
      const a = Math.atan((H - hf) / P) * 180 / Math.PI, n0 = k.b.length; k.b.push(deco("Toit vitré polycarbonate 10–16 mm (incliné vers le sud)", -40, 0, hf, L + 80, R(Math.hypot(P, H - hf)), 16, "resine")); k.b[n0].tilt = { a, ax: "x", o: [0, 0, hf] };
      k.b.push(deco("Absorbeur : tôle peinte noir mat (sous le vitrage, côté nord)", 100, P - 120, 300, L - 200, 20, H - 500, "metal"));
      k.b.push(deco("Pile de planches sur baguettes (lattes 20 × 20 tous les 50 cm)", 150, 200, 220 + e, L - 300, P - 500, Math.min(900, hf - 400), "planche"));
      [R(L / 3), R(2 * L / 3)].forEach((x) => k.b.push(deco("Ventilateur 12 V (panneau solaire 20 W)", x, P - 160, H - 350, 120, 40, 120, "metal")));
      return k.b; },
    montage: () => [["Ossature", ["Poteau arrière", "Poteau avant", "Lambourde du plancher", "Plancher"]], ["Parois", ["Paroi arrière (planches + isolant)", "Paroi avant (planches + isolant)", "Pignon (porte d'un côté)"]]],
    autresFourn: (p) => [["Polycarbonate alvéolaire 10–16 mm (m²)", Math.ceil((p.L + 80) * Math.hypot(p.P, p.H * 0.45) / 1e5) / 10], ["Isolant (laine de bois / XPS 40 mm) pour parois et plancher (m²)", Math.ceil((2 * p.L * p.H + 2 * p.P * p.H + p.L * p.P) / 1e5) / 10], ["Peinture noir mat (intérieur) (L)", 2], ["Ventilateurs 12 V + panneau 20–30 W (sans batterie : ils tournent au soleil)", 1], ["Grilles d'aération réglables (entrée basse, sortie haute)", 4], ["Baguettes de séchage 20 × 20 (m)", Math.ceil(p.L / 500 * 12 * p.P / 1000)], ["Humidimètre à bois (ou montage de l'appli)", 1]],
    quinc: (p) => [["Vis 6 × 100 (ossature)", 6 * (Math.ceil(p.L / 900) + 1) * 2], ["Vis 5 × 60 (bardage, plancher)", 300], ["Vis à rondelle EPDM (vitrage)", 60]],
    etapes: (p) => [`Capacité ≈ ${(((p.L - 300) * (p.P - 500) * Math.min(900, p.H * 0.55 - 400)) / 1e9 * 0.6).toFixed(1).replace(".", ",")} m³ de planches (piles sur baguettes, 60 % de bois dans le volume).`, "Toit vitré face au sud, incliné de la latitude (≈ 45°) ; tout l'intérieur en noir mat ; parois et plancher isolés.", "Les ventilateurs brassent l'air à travers la pile ; grilles d'entrée et de sortie ouvertes au début (le bois vert rejette beaucoup d'eau), presque fermées à la fin.", "Empiler sur baguettes alignées à la verticale tous les 40–50 cm, bouts de planches peints (paraffine, peinture) contre les fentes.", "Suivre l'humidité au cœur d'une planche témoin : 15–18 % pour l'extérieur, 10–12 % pour un meuble d'intérieur ; finir par 1–2 semaines dans l'atelier.", "Chênes et bois durs épais : sécher doucement (ombrer une partie du vitrage au début) sinon ils se fendent."] });

  NEW.forEach((id) => { const ps = GEN[id].params, j = ps.findIndex((d) => d.id === "bois"); if (j >= 0 && !ps.some((d) => d.id === "essence")) ps.splice(j + 1, 0, ...C.lib.pLibre()); });
  G.VAGUE32 = { NEW };
})(window);
