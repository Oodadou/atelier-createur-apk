/* Vague 28 : autonomie — support de panneaux sur toit d'abri, réserve d'eau de pluie pour poulailler, cuisine d'été. */
(function (G) {
  "use strict";
  const C = G.COMMERCE, GEN = C.GEN, box = C.lib.box;
  const { K, pBois, DIM, NB, BOIS_EXT, lattes, R } = C.lib;
  const NEW = [], addN = (id, d) => { if (!GEN[id]) { GEN[id] = Object.assign({ noFix: true }, d); NEW.push(id); } };
  const deco = (nom, x, y, z, dx, dy, dz, mat) => Object.assign(box(nom, x, y, z, dx, dy, dz, mat || "metal"), { deco: true });
  const D = 180 / Math.PI;

  // ---------- support de panneaux sur toit plat / faible pente ----------
  addN("support_panneaux_abri", {
    titre: "Support de panneaux solaires sur toit d'abri (toit plat ou faible pente)", cat: "Autonomie", ext: true, mots: "support panneaux solaires toit abri jardin cabanon garage plat inclinaison lest triangle autonomie",
    resume: "Triangles en bois traité qui inclinent 1 à 4 panneaux plein sud sur un toit plat ou peu pentu (abri, garage, carport), fixés à la charpente ou lestés.",
    params: [NB("nb", "Nombre de panneaux (côte à côte)", 1, 4, 2), DIM("Lp", "Largeur d'un panneau", 1000, 1300, 1135), DIM("Hp", "Hauteur d'un panneau", 1600, 2300, 1720), NB("inc", "Inclinaison (°)", 10, 35, 20), pBois("autoclave", BOIS_EXT)],
    build(p) { const k = K(p), { nb, Lp, Hp, inc } = p, a = inc / D, L = nb * Lp + (nb - 1) * 20, Lc = Hp + 60, dd = R(Lc * Math.cos(a)), hh = R(Lc * Math.sin(a)), z0 = 145;
      [0, dd - 45].forEach((y) => k.ta("Lambourde (posée sur la toiture, sur cales)", 0, y, 0, L, 45, 45));
      const xs = Array.from({ length: nb + 1 }, (_, i) => R(i * (L - 45) / nb));
      xs.forEach((x) => { k.ta("Pied avant", x, 0, 45, 45, 45, z0 - 45); k.ta("Pied arrière", x, dd - 45, 45, 45, 45, z0 + hh - 90);
        const n0 = k.b.length; k.ta("Chevron incliné", x, 0, z0, 45, Lc, 45); k.b[n0].tilt = { a: inc, ax: "x", o: [x, 0, z0] }; });
      [R(Lc * 0.2), R(Lc * 0.75)].forEach((y) => { const n0 = k.b.length; k.ta("Rail de fixation des panneaux", -30, y, z0 + 45, L + 60, 45, 45); k.b[n0].tilt = { a: inc, ax: "x", o: [0, 0, z0] }; });
      for (let i = 0; i < nb; i++) { const n0 = k.b.length; k.b.push(deco("Panneau solaire (non fourni)", i * (Lp + 20), 30, z0 + 90, Lp, Hp, 35, "resine")); k.b[n0].tilt = { a: inc, ax: "x", o: [0, 0, z0] }; }
      return k.b; },
    montage: () => [["Triangles", ["Lambourde (posée sur la toiture, sur cales)", "Pied avant", "Pied arrière", "Chevron incliné"]], ["Rails", ["Rail de fixation des panneaux"]]],
    autresFourn: (p) => [["Brides de fixation panneaux (intermédiaires + d'extrémité)", 2 * (p.nb + 1)], ["Cales caoutchouc EPDM sous les lambourdes", 2 * (p.nb + 2)], ["Lest : dalles béton 40 × 40 × 5 (si non fixé à la charpente)", 4 * p.nb]],
    quinc: (p) => [["Vis inox 6 × 100 (chevrons, pieds)", 8 * (p.nb + 1)], ["Équerres renforcées", 4 * (p.nb + 1)], ["Tire-fonds 8 × 120 dans les chevrons de la toiture (si fixation)", 4 * (p.nb + 1)]],
    etapes: (p) => [`Encombrement : ${p.nb * p.Lp + (p.nb - 1) * 20} × ${Math.round((p.Hp + 60) * Math.cos(p.inc / D))} mm au sol ; ${Math.round(23 * p.nb)} kg de panneaux environ.`, "Faible inclinaison (10–20°) sur un toit d'abri : moins de prise au vent, production d'été quasi maximale ; 30–35° pour l'année entière.", "Vérifier que l'abri porte : panneaux + support + lest ≈ 40 à 60 kg par panneau, plus la neige. Charpente légère : renforcer ou poser le support au sol.", "Fixation : tire-fonds dans les chevrons de la toiture avec mastic sous chaque vis (sinon fuites), ou lest seul sur toit plat (pas en zone ventée).", "Rangée de panneaux face au sud, aucune ombre de 10 h à 16 h (une ombre sur une cellule fait chuter tout le panneau)."] });

  // ---------- réserve d'eau de pluie pour poulailler ----------
  addN("reserve_eau_poulailler", {
    titre: "Réserve d'eau de pluie pour poulailler (abreuvoir à pipettes automatique)", cat: "Autonomie", ext: true, mots: "poulailler eau pluie abreuvoir pipettes automatique fut tonneau gouttiere autonomie poules",
    resume: "Support surélevé pour un fût de 60 à 220 L rempli par la gouttière du poulailler : l'eau descend seule dans un abreuvoir à pipettes, toujours propre, plusieurs semaines d'autonomie.",
    params: [DIM("D", "Diamètre du fût", 350, 650, 580), DIM("H", "Hauteur du support", 300, 900, 500), NB("poules", "Nombre de poules", 2, 30, 6), pBois("autoclave", BOIS_EXT)],
    build(p) { const k = K(p), { D, H } = p, c = D + 40, zc = H - k.e - 95;
      [[0, 0], [c - 70, 0], [0, c - 70], [c - 70, c - 70]].forEach(([x, y]) => k.ca("Pied 70 × 70", x, y, 0, 70, 70, H - k.e));
      [zc, 60].forEach((z) => { const nm = z === zc ? "Ceinture (planche)" : "Entretoise basse (planche)";
        k.pl(nm, 70, 0, z, c - 140, k.e, 95); k.pl(nm, 70, c - k.e, z, c - 140, k.e, 95); k.pl(nm, 0, 70, z, k.e, c - 140, 95); k.pl(nm, c - k.e, 70, z, k.e, c - 140, 95); });
      lattes(c, k.w, 4).forEach((s) => k.pl("Plateau (planches)", 0, s.pos, H - k.e, c, s.w, k.e));
      const hf = R(D * 1.45);
      k.b.push(deco("Fût alimentaire 60–220 L (non fourni)", 20, 20, H, D, D, hf, "autre"));
      k.b.push(deco("Descente de gouttière + filtre feuilles", R(c / 2 - 40), R(c / 2 - 40), H + hf, 80, 80, 300, "metal"));
      k.b.push(deco("Tuyau 16 mm vers l'abreuvoir", R(c / 2 - 8), c, 120, 16, 600, 16, "metal"));
      const la = Math.max(500, Math.min(2000, p.poules * 100));
      k.b.push(deco("Abreuvoir : tube PVC Ø 40 + pipettes (1 pour 3 poules)", R(c / 2 - la / 2), c + 600, 250, la, 40, 40, "autre"));
      [R(c / 2 - la / 2), R(c / 2 + la / 2 - 45)].forEach((x) => k.ta("Piquet de l'abreuvoir", x, c + 640, 0, 45, 45, 290));
      return k.b; },
    montage: () => [["Support", ["Pied 70 × 70", "Ceinture (planche)", "Entretoise basse (planche)", "Plateau (planches)"]], ["Abreuvoir", ["Piquet de l'abreuvoir"]]],
    autresFourn: (p) => [["Pipettes (« nipples ») vissées 3/8\"", Math.ceil(p.poules / 3) + 1], ["Tube PVC Ø 40 + 2 bouchons + colle", 1], ["Vanne d'arrêt + filtre à tamis + raccord fût", 1], ["Collecteur de gouttière filtrant (avec trop-plein)", 1]],
    quinc: () => [["Vis 6 × 80 inox (ceintures)", 32], ["Vis 5 × 50 (plateau)", 20], ["Colliers de fixation du tube", 3]],
    etapes: (p) => [`${p.poules} poules boivent environ ${Math.round(p.poules * 0.3 * 10) / 10} L par jour (jusqu'au double en été) : un fût de 120 L tient ${Math.round(120 / (p.poules * 0.3))} jours sans pluie.`, "Le fût est rempli par la gouttière du poulailler (collecteur filtrant avec trop-plein) : 1 m² de toit donne 0,7 L par millimètre de pluie.", "Pipettes à hauteur du dos des poules (≈ 25–35 cm), une pour 3 poules ; elles apprennent en une journée (montrer en tapotant).", "Fût opaque (pas de lumière = pas d'algues), couvercle fermé (moustiques) ; vider et rincer au printemps.", "Gel : pipettes et tube gèlent sous −2 °C ; abreuvoir chauffant l'hiver (montage « Poulailler : éclairage d'hiver progressif, alarme anti-prédateurs, abreuvoir hors-gel »)."] });

  // ---------- cuisine d'été ----------
  addN("cuisine_ete", {
    titre: "Cuisine d'été extérieure (plan de travail, évier, plancha)", cat: "Autonomie", ext: true, mots: "cuisine ete exterieure terrasse plancha barbecue evier plan de travail jardin bois douglas",
    resume: "Meuble extérieur en bois avec plan de travail, emplacement d'évier (alimenté par la récupération d'eau ou un tuyau), zone plancha ou réchaud sur plaque ininflammable, étagères basses à claire-voie.",
    params: [DIM("L", "Longueur", 1400, 3000, 2000), DIM("P", "Profondeur", 550, 750, 650), DIM("H", "Hauteur du plan", 850, 950, 900), pBois("douglas", BOIS_EXT)],
    build(p) { const k = K(p), { L, P, H } = p, e = k.e, zt = H - e, n = Math.max(2, Math.ceil(L / 700)), xs = Array.from({ length: n + 1 }, (_, i) => R(i * (L - 45) / n));
      xs.forEach((x) => { k.ta("Montant", x, 0, 0, 45, 45, zt); k.ta("Montant", x, P - 45, 0, 45, 45, zt); });
      xs.forEach((x) => { k.ta("Traverse de côté", x, 45, zt - 45, 45, P - 90, 45); k.ta("Traverse de côté", x, 45, 120, 45, P - 90, 45); });
      [0, P - 45].forEach((y) => k.ta("Lisse longitudinale", 45, y, 75, L - 90, 45, 45));
      lattes(P, k.w, 6).forEach((s) => k.pl("Plan de travail (planches serrées)", 0, s.pos, zt, L, s.w, e));
      lattes(P - 90, k.w, 15).forEach((s) => k.pl("Étagère basse à claire-voie", 0, 45 + s.pos, 165, L, s.w, e));
      for (let z = 200; z < zt - 60; z += k.w + 8) k.pl("Bardage du dos (lames)", 0, -e, z, L, e, Math.min(k.w, zt - 60 - z));
      const xe = R(L * 0.15), xp = R(L - 700);
      k.b.push(deco("Évier inox 50 × 40 (encastré)", xe, R(P / 2 - 200), zt - 150, 500, 400, 150 + e, "metal"));
      k.b.push(deco("Plaque fibres-ciment (sous la plancha)", xp, 50, H, 600, P - 100, 12, "metal"), deco("Plancha / réchaud (non fourni)", xp + 50, 100, H + 12, 500, P - 200, 120, "metal"));
      return k.b; },
    montage: () => [["Ossature", ["Montant", "Traverse de côté", "Lisse longitudinale"]], ["Plans", ["Plan de travail (planches serrées)", "Étagère basse à claire-voie", "Bardage du dos (lames)"]]],
    autresFourn: () => [["Évier inox à encastrer + bonde + siphon", 1], ["Robinet de jardin ou mitigeur extérieur + flexible", 1], ["Plaque fibres-ciment 12 mm (60 × 60)", 1], ["Saturateur / huile pour bois extérieur (L)", 2]],
    quinc: (p) => [["Vis inox 5 × 70 (ossature)", 12 * (Math.ceil(p.L / 700) + 1)], ["Vis inox 4,5 × 50 (planches)", Math.ceil(p.L / 145) * 6 + 60], ["Équerres", 4 * (Math.ceil(p.L / 700) + 1)]],
    etapes: () => ["Plan de travail en planches serrées (jeu de 5 mm pour l'eau), huilé ; ou carrelage / pierre sur un panneau ciment si on veut un plan sans entretien.", "Évier : découpe à la scie sauteuse au gabarit fourni ; alimentation par la cuve de récupération (pompe ou gravité) ou par un tuyau d'arrosage ; écoulement vers un bac à graisse puis le potager (eaux grises sans produit, ou savon noir) ou le réseau.", "Plancha, réchaud ou barbecue : toujours sur une plaque ininflammable, 20 cm d'air minimum avec le bois, jamais sous un toit bas.", "Dos bardé côté vent dominant, pieds sur plots ou cales (pas dans la terre), sous une pergola ou un voile d'ombrage pour l'été."] });

  NEW.forEach((id) => { const ps = GEN[id].params, j = ps.findIndex((d) => d.id === "bois"); if (j >= 0 && !ps.some((d) => d.id === "essence")) ps.splice(j + 1, 0, ...C.lib.pLibre()); });
  G.VAGUE28 = { NEW };
})(window);
