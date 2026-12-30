/* Vague 29 : autonomie — cave à légumes enterrée, silo à grains anti-rongeurs, serre bioclimatique adossée. */
(function (G) {
  "use strict";
  const C = G.COMMERCE, GEN = C.GEN, box = C.lib.box;
  const { K, pBois, DIM, NB, BOIS_EXT, lattes, R } = C.lib;
  const NEW = [], addN = (id, d) => { if (!GEN[id]) { GEN[id] = Object.assign({ noFix: true }, d); NEW.push(id); } };
  const deco = (nom, x, y, z, dx, dy, dz, mat) => Object.assign(box(nom, x, y, z, dx, dy, dz, mat || "metal"), { deco: true });
  const D = 180 / Math.PI;

  // ---------- cave à légumes enterrée ----------
  addN("cave_legumes_enterree", {
    titre: "Cave à légumes enterrée (silo en bois dans le sol)", cat: "Autonomie", ext: true, mots: "cave legumes enterree silo pommes de terre carottes betteraves conservation hiver sol bac enterre autonomie",
    resume: "Grande caisse en bois classe 4 enfoncée dans la terre, fond grillagé contre les rongeurs, couvercle isolé et cheminée d'aération : la terre garde 4 à 8 °C tout l'hiver, sans électricité.",
    params: [DIM("L", "Longueur", 800, 2000, 1200), DIM("P", "Largeur", 600, 1200, 800), DIM("H", "Profondeur", 600, 1200, 900), pBois("autoclave", BOIS_EXT)],
    build(p) { const k = K(p), { L, P, H } = p, e = k.e;
      [[0, 0], [L - 70, 0], [0, P - 70], [L - 70, P - 70]].forEach(([x, y]) => k.ca("Poteau d'angle 70 × 70", x, y, 0, 70, 70, H));
      for (let z = 0; z < H; z += k.w) { const h = Math.min(k.w, H - z); k.pl("Paroi (planche classe 4)", 0, -e, z, L, e, h); k.pl("Paroi (planche classe 4)", 0, P, z, L, e, h); k.pl("Paroi (planche classe 4)", -e, 0, z, e, P, h); k.pl("Paroi (planche classe 4)", L, 0, z, e, P, h); }
      k.b.push(deco("Grillage galvanisé maille 6 mm (fond et sous le gravier)", 0, 0, -2, L, P, 2, "metal"));
      k.ta("Cadre du couvercle", -e, -e, H, L + 2 * e, 45, 45); k.ta("Cadre du couvercle", -e, P + e - 45, H, L + 2 * e, 45, 45);
      lattes(L + 2 * e, k.w, 0).forEach((s) => k.pl("Couvercle (planches)", -e + s.pos, -e, H + 45, s.w, P + 2 * e, e));
      k.b.push(deco("Isolant (paille en sacs ou XPS 50 mm) sous le couvercle", 0, 0, H - 80, L, P, 80, "autre"));
      k.b.push(deco("Cheminée d'aération PVC Ø 100 + grille", R(L / 2 - 50), R(P / 2 - 50), H + 45 + e, 100, 100, 300, "metal"));
      return k.b; },
    montage: () => [["Caisse", ["Poteau d'angle 70 × 70", "Paroi (planche classe 4)"]], ["Couvercle", ["Cadre du couvercle", "Couvercle (planches)"]]],
    autresFourn: (p) => [["Grillage galvanisé maille 6 mm (m²)", Math.ceil((p.L + 400) * (p.P + 400) / 1e5) / 10], ["Gravier pour le fond (sacs de 35 kg)", Math.ceil(p.L * p.P * 100 / 1e9 * 1600 / 35)], ["Tube PVC Ø 100 (1 m) + chapeau + grille inox", 1], ["Sable légèrement humide pour les racines (sacs)", Math.ceil(p.L * p.P * p.H / 1e9 * 0.3 * 1600 / 25)], ["Paille (bottes) pour isoler le couvercle", 2]],
    quinc: (p) => [["Vis inox 5 × 60", Math.ceil(p.H / 145) * 16 + 20], ["Charnières inox (couvercle)", 2], ["Poignée", 1]],
    etapes: (p) => [`Volume utile ≈ ${Math.round(p.L * p.P * p.H / 1e6)} L : de quoi garder ${Math.round(p.L * p.P * p.H / 1e9 * 650 * 0.6)} kg de pommes de terre environ (en caisses ou en couches de sable).`, "Creuser un trou de 20 cm plus grand de chaque côté, à l'abri des eaux de ruissellement (point haut du terrain, jamais en bas de pente), fond de gravier sur le grillage.", "La caisse dépasse de 10 cm du sol ; reboucher autour avec la terre tassée ; couvercle isolé (paille en sacs ou XPS), recouvert d'une bâche l'hiver.", "Légumes sains, non lavés, ressuyés : carottes, betteraves, céleris, navets dans du sable humide ; pommes de terre en caisses à part (dans le noir) ; jamais de pommes avec les légumes.", "Cheminée ouverte par temps doux, bouchée par grand froid ; contrôle et tri toutes les 2 semaines. Ventilation automatique possible : montage « Ventilation intelligente de cave »."] });

  // ---------- silo à grains anti-rongeurs ----------
  addN("silo_grains", {
    titre: "Silo à grains anti-rongeurs (coffre doublé de tôle sur pieds)", cat: "Autonomie", ext: false, mots: "silo grains coffre ble mais orge graines poules souris rats rongeurs tole stockage nourriture animaux",
    resume: "Coffre sur pieds doublé de tôle galvanisée, couvercle à bords tombants et trappe de vidange en bas : le grain des poules ou les céréales restent au sec, à l'abri des souris, des rats et des charançons.",
    params: [DIM("L", "Longueur", 500, 1200, 800), DIM("P", "Profondeur", 400, 800, 500), DIM("H", "Hauteur du coffre", 500, 1000, 700), DIM("hp", "Hauteur des pieds", 200, 400, 300), pBois("pin")],
    build(p) { const k = K(p), { L, P, H, hp } = p, e = k.e;
      [[0, 0], [L - 70, 0], [0, P - 70], [L - 70, P - 70]].forEach(([x, y]) => { k.ca("Pied 70 × 70", x, y, 0, 70, 70, hp + H); k.b.push(deco("Garde-rat (cône en tôle)", x - 65, y - 65, R(hp * 0.6), 200, 200, 15, "metal")); });
      lattes(P, k.w, 0).forEach((s) => k.pl("Fond (planches)", 70, s.pos, hp, L - 140, s.w, e));
      for (let z = hp; z < hp + H; z += k.w) { const h = Math.min(k.w, hp + H - z); k.pl("Paroi", 70, 0, z, L - 140, e, h); k.pl("Paroi", 70, P - e, z, L - 140, e, h); k.pl("Paroi", 0, 70, z, e, P - 140, h); k.pl("Paroi", L - e, 70, z, e, P - 140, h); }
      k.b.push(deco("Doublage tôle galvanisée 0,5 mm (intérieur, joints rivetés)", e, e, hp + e, L - 2 * e, P - 2 * e, H - e - 20, "metal"));
      lattes(P + 60, k.w, 0).forEach((s) => k.pl("Couvercle (planches + tôle dessous)", -30, -30 + s.pos, hp + H, L + 60, s.w, e));
      k.pl("Bord tombant du couvercle", -30, -30 - e, hp + H - 60, L + 60, e, 60 + e); k.pl("Bord tombant du couvercle", -30, P + 30, hp + H - 60, L + 60, e, 60 + e);
      k.b.push(deco("Trappe de vidange à glissière (tôle)", R(L / 2 - 75), P, hp + 20, 150, 4, 120, "metal"));
      return k.b; },
    montage: () => [["Coffre", ["Pied 70 × 70", "Fond (planches)", "Paroi"]], ["Couvercle", ["Couvercle (planches + tôle dessous)", "Bord tombant du couvercle"]]],
    autresFourn: (p) => [["Tôle galvanisée 0,5 mm (m²)", Math.ceil((2 * (p.L + p.P) * p.H + 2 * p.L * p.P) / 1e5) / 10], ["Rivets pop + mastic alimentaire", 1], ["Garde-rats : 4 cônes en tôle (ou cercles Ø 20 cm)", 4]],
    quinc: () => [["Vis 4 × 50", 60], ["Charnières", 2], ["Moraillon + crochet (fermeture)", 1]],
    etapes: (p) => [`Capacité ≈ ${Math.round((p.L - 54) * (p.P - 54) * (p.H - 47) / 1e6)} L, soit ${Math.round((p.L - 54) * (p.P - 54) * (p.H - 47) / 1e9 * 750)} kg de blé ou de mélange pour poules.`, "Doubler tout l'intérieur de tôle (fond, parois, dessous du couvercle) : un rat ronge le bois en une nuit, pas la tôle.", "Pieds de 30 cm avec cônes ou disques de tôle à mi-hauteur : rien ne grimpe ; rien ne doit toucher le coffre (mur, étagère).", "Grain bien sec (moins de 14 % d'humidité) ; contre les charançons, 2 jours au congélateur avant de stocker, ou une poignée de feuilles de laurier.", "Couvercle à bords tombants : la pluie et les souris n'entrent pas par le haut ; trappe en bas pour vider le grain le plus ancien en premier."] });

  // ---------- serre bioclimatique adossée ----------
  addN("serre_bioclimatique", {
    titre: "Serre bioclimatique adossée (mur de bidons pour garder la chaleur la nuit)", cat: "Autonomie", ext: true, mots: "serre bioclimatique adossee mur maison bidons eau stockage chaleur inertie hiver hors gel solaire passive autonomie",
    resume: "Serre appentis contre un mur sud : vitrage incliné pour le soleil bas d'hiver, muret avant, étagère de bidons d'eau noirs qui stockent la chaleur du jour et la rendent la nuit. Hors gel la plupart des nuits sans chauffage.",
    params: [DIM("L", "Longueur", 2000, 5000, 3000), DIM("P", "Profondeur", 1500, 3000, 2000), DIM("hb", "Hauteur contre le mur", 2200, 3000, 2600), DIM("hf", "Hauteur à l'avant", 1200, 1800, 1500), pBois("douglas", BOIS_EXT)],
    build(p) { const k = K(p), { L, P, hb, hf } = p, a = Math.atan((hb - hf) / P) * D, n = Math.max(2, Math.ceil(L / 1000)), xs = Array.from({ length: n + 1 }, (_, i) => R(i * (L - 70) / n));
      const Lc = R(Math.hypot(P, hb - hf));
      k.b.push(deco("Mur de la maison (exposé sud)", -200, -250, 0, L + 400, 250, hb + 300, "planche"));
      k.ca("Lambourde fixée au mur (chevillée)", 0, 0, hb - 70, L, 70, 70);
      xs.forEach((x) => k.ca("Poteau avant", x, P - 70, 0, 70, 70, hf - 70));
      k.ca("Sablière avant", 0, P - 70, hf - 70, L, 70, 70);
      for (let z = 0; z < 500; z += k.w) k.pl("Muret avant / soubassement (planches doublées)", 0, P, z, L, k.e, Math.min(k.w, 500 - z));
      xs.forEach((x) => { const n0 = k.b.length; k.ta("Chevron", x, 0, hb, 45, Lc, 70); k.b[n0].tilt = { a: -a, ax: "x", o: [x, 0, hb] }; });
      const n0 = k.b.length; k.b.push(deco("Toit polycarbonate alvéolaire 16 mm", -50, 0, hb + 70, L + 100, Lc + 50, 16, "resine")); k.b[n0].tilt = { a: -a, ax: "x", o: [0, 0, hb] };
      k.b.push(deco("Façade vitrée (polycarbonate)", 0, P + k.e, 500, L, 10, hf - 570, "resine"));
      [0, L].forEach((x) => k.b.push(deco("Pignon vitré (polycarbonate, avec porte)", x === 0 ? -10 : L, 0, 0, 10, P, hf, "resine")));
      const yb = 60;
      [200, 650, 1100].forEach((z) => lattes(400, k.w, 10).forEach((s) => k.pl("Étagère à bidons (planches)", 0, yb + s.pos, z - k.e, L, s.w, k.e)));
      for (let x = 0; x <= L - 45; x += R((L - 45) / Math.max(2, Math.ceil(L / 800)))) { k.ta("Montant d'étagère à bidons", x, yb, 0, 45, 45, 1100); k.ta("Montant d'étagère à bidons", x, yb + 355, 0, 45, 45, 1100); }
      for (let x = 100; x < L - 300; x += 330) [200, 650].forEach((z) => k.b.push(deco("Bidon d'eau 25 L peint en noir", x, yb + 60, z, 290, 280, 400, "metal")));
      return k.b; },
    montage: () => [["Ossature", ["Lambourde fixée au mur (chevillée)", "Poteau avant", "Sablière avant", "Muret avant / soubassement (planches doublées)", "Chevron"]], ["Stockage de chaleur", ["Montant d'étagère à bidons", "Étagère à bidons (planches)"]]],
    autresFourn: (p) => [["Polycarbonate alvéolaire 16 mm (m², toit + façade + pignons)", Math.ceil((p.L * Math.hypot(p.P, p.hb - p.hf) + p.L * p.hf + p.P * (p.hb + p.hf)) / 1e5) / 10], ["Bidons 25 L (eau + peinture noire mate)", 2 * Math.floor((p.L - 300) / 330)], ["Profils alu de jonction et de rive", 1], ["Porte (kit) + ouvrants de toit à vérin thermique", 1], ["Plots béton ou longrine au sol", Math.ceil(p.L / 1000) + 1]],
    quinc: (p) => [["Chevilles + tire-fonds 10 × 140 (lambourde au mur)", Math.ceil(p.L / 500) + 1], ["Étriers à solive / équerres", 2 * (Math.ceil(p.L / 1000) + 1)], ["Vis inox 6 × 100", 40], ["Vis à rondelle EPDM (polycarbonate)", Math.ceil(p.L / 300) * 4]],
    etapes: (p) => [`Toit incliné à ${Math.round(Math.atan((p.hb - p.hf) / p.P) * D)}° ; stockage : ${2 * Math.floor((p.L - 300) / 330)} bidons ≈ ${2 * Math.floor((p.L - 300) / 330) * 25} L d'eau, ≈ ${Math.round(2 * Math.floor((p.L - 300) / 330) * 25 * 4.186 * 10 / 3600 * 10) / 10} kWh rendus la nuit pour 10 °C de refroidissement.`, "Mur exposé plein sud (± 30°) ; lambourde chevillée dans la maçonnerie, solin ou bande d'étanchéité entre le toit et le mur.", "Bidons noirs au fond, au pied du mur, en plein soleil d'hiver ; le mur de la maison stocke aussi : le peindre en couleur sombre côté serre.", "Ventilation indispensable dès le printemps (ouvrants de toit à vérin thermique ou montage « Serre / châssis autonome ») : une serre fermée dépasse 45 °C au soleil.", "Contre la maison : surveiller l'humidité (aération), ne pas boucher les ventilations de la maison. Urbanisme : de 5 à 20 m², déclaration préalable en mairie ; au-delà, permis de construire (jusqu'à 40 m² en déclaration pour une extension en zone urbaine avec PLU)."] });

  NEW.forEach((id) => { const ps = GEN[id].params, j = ps.findIndex((d) => d.id === "bois"); if (j >= 0 && !ps.some((d) => d.id === "essence")) ps.splice(j + 1, 0, ...C.lib.pLibre()); });
  G.VAGUE29 = { NEW };
})(window);
