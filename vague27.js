/* Vague 27 : autonomie — capteur de chauffe-eau solaire en bois, bûcher séchoir à toit clair,
   armoire à conserves, table de semis chauffée. */
(function (G) {
  "use strict";
  const C = G.COMMERCE, GEN = C.GEN, box = C.lib.box, F = C.FAM;
  const { K, pBois, pPan, DIM, NB, BOIS_EXT, lattes, R } = C.lib;
  const NEW = [], addN = (id, d) => { if (!GEN[id]) { GEN[id] = Object.assign({ noFix: true }, d); NEW.push(id); } };
  const addF = (id, cfg, fam) => { if (!GEN[id]) { GEN[id] = Object.assign(fam(cfg), { noFix: true }); NEW.push(id); } };
  const deco = (nom, x, y, z, dx, dy, dz, mat) => Object.assign(box(nom, x, y, z, dx, dy, dz, mat || "metal"), { deco: true });
  const D = 180 / Math.PI;

  // ---------- capteur solaire thermique (caisson bois) ----------
  addN("chauffe_eau_solaire_bois", {
    titre: "Capteur de chauffe-eau solaire en bois (caisson vitré)", cat: "Autonomie", ext: true, mots: "chauffe eau solaire capteur thermique caisson serpentin cuivre per polycarbonate douche autonomie eau chaude",
    resume: "Caisson isolé en bois, absorbeur noir avec serpentin cuivre ou PER, vitrage polycarbonate : 40 à 60 L d'eau à 45–55 °C par m² et par beau jour d'été. Pour une douche solaire, préchauffer le ballon ou chauffer une piscine.",
    params: [DIM("L", "Longueur", 1200, 2400, 2000), DIM("l", "Largeur", 800, 1250, 1000), { id: "circuit", label: "Circuit", type: "select", options: [["thermo", "Thermosiphon (ballon au-dessus, sans pompe)"], ["pompe", "Avec pompe et régulation"]], def: "pompe" }, pPan("CP18"), pBois("douglas", BOIS_EXT)],
    build(p) { const k = K(p), { L, l } = p, e = k.e, h = 145, ep = k.pe;
      k.pl("Cadre (planche sur chant)", 0, 0, 0, L, e, h); k.pl("Cadre (planche sur chant)", 0, l - e, 0, L, e, h);
      k.pl("Cadre (planche sur chant)", 0, e, 0, e, l - 2 * e, h); k.pl("Cadre (planche sur chant)", L - e, e, 0, e, l - 2 * e, h);
      k.pa("Fond (sous le cadre)", 0, 0, -ep, L, l, ep);
      k.b.push(deco("Isolant laine de roche 50 mm (pas de polystyrène : il fond)", e, e, 0, L - 2 * e, l - 2 * e, 50, "autre"));
      k.b.push(deco("Absorbeur : tôle alu / acier peinte noir mat", e, e, 50, L - 2 * e, l - 2 * e, 2, "metal"));
      const n = Math.max(4, Math.floor((l - 2 * e) / 100));
      for (let i = 0; i < n; i++) k.b.push(deco("Serpentin cuivre Ø 12 / PER Ø 16 (aller-retour)", e + 30, R(e + 50 + i * (l - 2 * e - 100) / (n - 1)) - 6, 52, L - 2 * e - 60, 12, 12, "metal"));
      k.ta("Tasseau d'appui du vitrage", e, e, h - 25, L - 2 * e, 20, 20); k.ta("Tasseau d'appui du vitrage", e, l - e - 20, h - 25, L - 2 * e, 20, 20);
      k.b.push(deco("Polycarbonate alvéolaire 10 mm (ou verre trempé)", 0, 0, h, L, l, 10, "resine"));
      [[0, 0], [L - 45, 0], [0, l - 45], [L - 45, l - 45]].forEach(([x, y]) => k.ta("Cale de fixation (sur support ou toit)", x, y, -ep - 45, 45, 45, 45));
      return k.b; },
    montage: () => [["Caisson", ["Cadre (planche sur chant)", "Fond (sous le cadre)", "Tasseau d'appui du vitrage", "Cale de fixation (sur support ou toit)"]]],
    autresFourn: (p) => [["Tube cuivre Ø 12 recuit (m) ou PER Ø 16 noir", Math.ceil((p.L / 1000) * Math.max(4, Math.floor((p.l - 54) / 100)) + 3)], ["Tôle alu 0,5–1 mm (m²)", Math.ceil(p.L * p.l / 1e5) / 10], ["Peinture noir mat haute température (bombe)", 2], ["Laine de roche 50 mm (m²)", Math.ceil(p.L * p.l / 1e5) / 10], ["Polycarbonate alvéolaire 10 mm (m²)", Math.ceil(p.L * p.l / 1e5) / 10], ["Joint EPDM + profil de finition alu", 1], p.circuit === "pompe" ? ["Pompe 12 V eau chaude + régulation (montage de l'appli)", 1] : ["Ballon isolé placé au moins 30 cm plus haut que le haut du capteur", 1], ["Soupape 3 bars, vase d'expansion, purgeur", 1]],
    quinc: () => [["Vis inox 5 × 70 (cadre)", 16], ["Vis 4 × 30 (fond)", 30], ["Vis à rondelle EPDM (vitrage)", 20], ["Colliers / attaches de serpentin", 30]],
    etapes: (p) => [`Surface ${(p.L * p.l / 1e6).toFixed(1).replace(".", ",")} m² : ≈ ${Math.round(p.L * p.l / 1e6 * 50)} L d'eau chaude par beau jour d'été ; orientation plein sud, inclinaison 45° (plus haut pour l'hiver, plus plat pour l'été seulement).`, "Fond vissé sous le cadre, laine de roche, tôle peinte noir mat, serpentin collé ou serré contre la tôle (pâte thermique ou colliers) : c'est le contact tube ↔ tôle qui fait le rendement.", "Percer 2 trous de 6 mm en bas du cadre (évacuation de la condensation), joint EPDM sous le vitrage, polycarbonate vissé avec rondelles (il se dilate : trous agrandis).", p.circuit === "thermo" ? "Thermosiphon : le bas du ballon au moins 30 cm au-dessus du haut du capteur, tuyaux courts, montants, isolés ; l'eau chaude monte seule, aucune électricité." : "Avec pompe : régulation différentielle (montage « Régulation de chauffe-eau solaire » de l'appli), la pompe ne tourne que quand le capteur est plus chaud que le ballon.", "Gel : circuit rempli d'antigel alimentaire (propylène glycol) avec échangeur dans le ballon, ou capteur vidangé l'hiver. Surchauffe d'été (plus de 100 °C à vide) : soupape, vase d'expansion, ne jamais laisser le capteur vide au soleil avec du PER.", "Eau sanitaire : préchauffage avant le chauffe-eau normal ; pour la douche de jardin directe, mitigeur thermostatique obligatoire (risque de brûlure)."] });

  // ---------- bûcher séchoir à toit clair ----------
  addN("bucher_sechoir", {
    titre: "Bûcher séchoir à toit clair (séchage rapide du bois de chauffage)", cat: "Autonomie", ext: true, mots: "bucher sechoir bois de chauffage abri buches toit polycarbonate sechage rapide stere solaire",
    resume: "Abri à bûches monopente au toit translucide, plancher surélevé et bardage à claire-voie : le soleil chauffe, le vent traverse, le bois sèche en un été au lieu de deux.",
    params: [DIM("L", "Longueur", 1500, 4000, 2400), DIM("P", "Profondeur (longueur des bûches + jeu)", 400, 1200, 700), DIM("H", "Hauteur à l'avant", 1500, 2200, 1800), pBois("autoclave", BOIS_EXT)],
    build(p) { const k = K(p), { L, P, H } = p, a = 12, d = R(P * Math.tan(a / D)), hb = H - d, zp = 150;
      const xs = L > 2600 ? [0, R(L / 2 - 35), L - 70] : [0, L - 70];
      xs.forEach((x) => { k.ca("Poteau avant", x, 0, 0, 70, 70, H - 70); k.ca("Poteau arrière", x, P - 70, 0, 70, 70, hb - 70); });
      k.ca("Sablière avant", 0, 0, H - 70, L, 70, 70); k.ca("Sablière arrière", 0, P - 70, hb - 70, L, 70, 70);
      [0, P - 70].forEach((y) => k.ca("Longrine du plancher", 70, y, zp - 70, L - 140, 70, 70));
      lattes(L - 140, k.w, 20).forEach((s) => k.pl("Plancher ajouré (planches espacées de 2 cm)", 70 + s.pos, 0, zp, s.w, P, k.e));
      const Lc = R(Math.hypot(P, d)) + 150, nc = Math.max(2, Math.ceil(L / 600) + 1);
      for (let i = 0; i < nc; i++) { const x = R(i * (L - 45) / (nc - 1)), n0 = k.b.length; k.ta("Chevron (45 × 45)", x, -75, H, 45, Lc, 45); k.b[n0].tilt = { a: -a, ax: "x", o: [x, 0, H] }; }
      const n0 = k.b.length; k.b.push(deco("Toit polycarbonate alvéolaire 16 mm (translucide)", -50, -75, H + 45, L + 100, Lc, 16, "resine")); k.b[n0].tilt = { a: -a, ax: "x", o: [0, 0, H] };
      for (let z = zp + 200; z < hb - 120; z += 300) k.pl("Bardage à claire-voie (arrière)", 0, P, z, L, k.e, Math.min(k.w, 120));
      [0, L].forEach((x) => { for (let z = zp + 200; z < hb - 120; z += 300) k.pl("Bardage à claire-voie (côté)", x === 0 ? -k.e : L, 0, z, k.e, P, Math.min(k.w, 120)); });
      xs.forEach((x) => k.b.push(deco("Plot béton", x - 15, -15, -100, 100, 100, 100, "metal"), deco("Plot béton", x - 15, P - 85, -100, 100, 100, 100, "metal")));
      return k.b; },
    montage: () => [["Ossature", ["Poteau avant", "Poteau arrière", "Sablière avant", "Sablière arrière", "Longrine du plancher"]], ["Plancher et bardage", ["Plancher ajouré (planches espacées de 2 cm)", "Bardage à claire-voie (arrière)", "Bardage à claire-voie (côté)"]], ["Toit", ["Chevron (45 × 45)"]]],
    autresFourn: (p) => [["Polycarbonate alvéolaire 16 mm (m², avec profils de rive et bandes de fermeture)", Math.ceil((p.L + 100) * (p.P + 150) / 1e5) / 10], ["Plots béton / pieds de poteau réglables", p.L > 2600 ? 6 : 4]],
    quinc: (p) => [["Équerres renforcées (poteaux ↔ sablières)", p.L > 2600 ? 12 : 8], ["Vis 6 × 100 (chevrons sur sablières)", 2 * (Math.ceil(p.L / 600) + 1) * 2], ["Vis à rondelle EPDM pour polycarbonate", Math.ceil(p.L / 300) * 3], ["Vis 5 × 60 (plancher, bardage)", 120]],
    etapes: (p) => [`Volume rangé ≈ ${((p.L - 140) * p.P * (p.H - Math.round(p.P * Math.tan(12 / D)) - 250) / 1e9).toFixed(1).replace(".", ",")} m³ (≈ ${Math.round((p.L - 140) * p.P * (p.H - Math.round(p.P * Math.tan(12 / D)) - 250) / 1e9 / 0.7)} stères de bûches courtes).`, "Toit monopente vers l'arrière, en polycarbonate translucide : l'air sous le toit monte à 40–50 °C l'été, le bois perd son eau bien plus vite (mesurer avec l'humidimètre de l'appli).", "Face ouverte au sud ou au vent dominant ; bardage arrière et côtés à claire-voie (2 à 3 cm entre les planches) : le vent doit traverser.", "Plancher à 15 cm du sol, planches espacées : jamais de bois posé sur la terre.", "Bûches fendues, rangées écorce vers le haut, une rangée de jeu contre le bardage ; remplir en fin d'hiver, brûler l'hiver suivant."] });

  // ---------- armoire à conserves ----------
  addF("armoire_conserves", { titre: "Armoire à conserves et bocaux (étagères peu profondes, à l'abri de la lumière)", cat: "Autonomie", mots: "armoire conserves bocaux confitures cellier garde manger etageres peu profondes rangement provisions",
    resume: "Armoire peu profonde (un ou deux bocaux) à portes pleines : tout se voit d'un coup d'œil, rien ne se cache derrière, et les conserves restent dans le noir.",
    p: { L: [600, 1200, 800], H: [1200, 2100, 1800], P: [200, 350, 250], por: [1, 2, 2], n: [4, 9, 6] }, fix: { socle: "plinthe", hs: 80 }, pan: "CP18", charge: "lourde",
    quinc: [["Charnières invisibles", 6], ["Baguettes garde-bocaux 10 × 30 (à l'avant de chaque étagère)", 1], ["Équerres de fixation murale", 2]],
    etapes: ["Profondeur 25 cm = un bocal de 1 L (Ø 10 cm) devant un autre, ou un seul gros bocal : on voit tout.", "Une baguette de 3 cm vissée au bord avant de chaque étagère : un bocal ne tombe pas à l'ouverture.", "Étagères tous les 20–25 cm (bocaux de 0,5 à 1 L) ; une ou deux plus hautes en bas pour les bocaux de 1,5–2 L et les bouteilles.", "Charge : une étagère de 80 cm pleine de bocaux pèse 25–30 kg : étagères de 18 mm minimum sur taquets solides, armoire fixée au mur.", "Dans un endroit frais (cellier, cave, garage tempéré) ; noter la date sur chaque couvercle et consommer les plus anciens d'abord."] }, F.caisson);

  // ---------- table de semis chauffée ----------
  addN("table_semis_chauffee", {
    titre: "Table de semis chauffée (bac à sable chauffant + couvercle)", cat: "Autonomie", ext: false, mots: "table semis chauffee bac chauffant cable chauffant sable couvercle plants tomates germination fevrier mini serre",
    resume: "Table à hauteur de travail avec bac isolé, lit de sable chauffé par un câble thermostaté et couvercle transparent : les semis de tomates, poivrons, aubergines lèvent en février à la maison ou au garage.",
    params: [DIM("L", "Longueur", 800, 1600, 1200), DIM("P", "Profondeur", 500, 800, 600), DIM("H", "Hauteur du plan", 750, 950, 850), pPan("CP18"), pBois("pin")],
    build(p) { const k = K(p), { L, P, H } = p, ep = k.pe, hb = 150, zf = H - hb;
      [[0, 0], [L - 45, 0], [0, P - 45], [L - 45, P - 45]].forEach(([x, y]) => k.ta("Pied (45 × 45)", x, y, 0, 45, 45, zf));
      [0, P - 45].forEach((y) => k.ta("Traverse sous le bac", 45, y, zf - 45, L - 90, 45, 45)); [0, L - 45].forEach((x) => k.ta("Traverse sous le bac", x, 45, zf - 45, 45, P - 90, 45));
      [0, L - 45].forEach((x) => k.ta("Traverse basse (tablette)", x, 45, 200, 45, P - 90, 45));
      lattes(P - 90, k.w, 10).forEach((s) => k.pl("Tablette basse (planches)", 0, 45 + s.pos, 245, L, s.w, k.e));
      k.pa("Fond du bac", 0, 0, zf, L, P, ep);
      k.pa("Bord du bac", 0, 0, zf + ep, L, ep, hb - ep); k.pa("Bord du bac", 0, P - ep, zf + ep, L, ep, hb - ep);
      k.pa("Bord du bac", 0, ep, zf + ep, ep, P - 2 * ep, hb - ep); k.pa("Bord du bac", L - ep, ep, zf + ep, ep, P - 2 * ep, hb - ep);
      k.b.push(deco("Isolant XPS 30 mm + bâche étanche", ep, ep, zf + ep, L - 2 * ep, P - 2 * ep, 30, "autre"));
      k.b.push(deco("Sable humide 6 cm + câble chauffant 75–150 W en serpentin", ep, ep, zf + ep + 30, L - 2 * ep, P - 2 * ep, 60, "planche"));
      const n0 = k.b.length; k.b.push(deco("Couvercle polycarbonate (sur cadre tasseaux, charnières à l'arrière)", 0, 0, H, L, P, 250, "resine"));
      k.b.push(deco("Rampe LED horticole (option)", R(L / 2 - 300), R(P / 2 - 20), H + 200, 600, 40, 20, "metal"));
      return k.b; },
    montage: () => [["Piètement", ["Pied (45 × 45)", "Traverse sous le bac", "Traverse basse (tablette)", "Tablette basse (planches)"]], ["Bac", ["Fond du bac", "Bord du bac"]]],
    autresFourn: (p) => [["Câble chauffant pour semis avec thermostat (75 W ≈ 0,5 m², 150 W ≈ 1 m²)", 1], ["Isolant XPS 30 mm (m²)", Math.ceil(p.L * p.P / 1e5) / 10], ["Bâche EPDM ou polyane épais", 1], ["Sable (sacs de 25 kg)", Math.ceil(p.L * p.P * 60 / 1e9 * 1600 / 25)], ["Polycarbonate 4–6 mm ou couvercle de récup (vitre de douche, fenêtre)", 1]],
    quinc: () => [["Vis 4 × 50", 40], ["Équerres", 8], ["Charnières (couvercle)", 2]],
    etapes: (p) => [`Bac de ${(p.L * p.P / 1e6).toFixed(2).replace(".", ",")} m² : câble de ${p.L * p.P > 600000 ? "150" : "75"} W environ.`, "Fond isolé (XPS) puis bâche remontant sur les bords, 2 cm de sable, câble en serpentin (sans croisement, boucles à 8–10 cm), 4 cm de sable par-dessus, sonde du thermostat au milieu.", "Thermostat réglé à 20–24 °C (tomates, poivrons, aubergines : 22–25 °C pour germer, 18–20 °C ensuite) ; le sable humide répartit la chaleur.", "Couvercle relevé dès la levée (sinon fonte des semis) ; lumière : fenêtre plein sud ou rampe LED 14 h par jour, sinon les plants filent.", "Électricité : câble et thermostat du commerce, prise avec terre et différentiel 30 mA ; régulation électronique possible avec le montage « Serre / châssis autonome »."] });

  NEW.forEach((id) => { const ps = GEN[id].params, i = ps.findIndex((d) => d.id === "panneau"); if (i >= 0 && !ps.some((d) => d.id === "ep")) ps.splice(i + 1, 0, C.lib.pEp()); const j = ps.findIndex((d) => d.id === "bois"); if (j >= 0 && !ps.some((d) => d.id === "essence")) ps.splice(j + 1, 0, ...C.lib.pLibre()); });
  G.VAGUE27 = { NEW };
})(window);
