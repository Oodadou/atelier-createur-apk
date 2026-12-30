/* Vague 4 : métal (nouveaux profilés + modèles + savoir-faire), bureau, jeux, jardin, et savoir-faire généraux. */
(function (G) {
  "use strict";
  const C = G.COMMERCE, GEN = C.GEN, ST = C.ST, box = C.lib.box;
  const { K, pBois, pPan, DIM, NB, BOIS_INT, BOIS_EXT, BOIS_ALL, lattes, R } = C.lib;
  // ---------- nouveaux profilés métal ----------
  Object.assign(ST, {
    RD12: { label: "Rond acier plein Ø12", L: 2000, sec: [12, 12], mat: "metal", rayon: "Rayon métal – ronds, fers plats", prix: 7 },
    PLAT30: { label: "Fer plat acier 30×5", L: 2000, sec: [30, 5], mat: "metal", rayon: "Rayon métal – ronds, fers plats", prix: 9 },
    CORN40: { label: "Cornière acier 40×40×4", L: 2000, sec: [40, 40], mat: "metal", rayon: "Rayon métal – profilés acier", prix: 16 },
    TOLE5: { label: "Tôle acier 5 mm 1000×2000 (négoce / métallier)", panneau: true, L: 2000, W: 1000, ep: 5, mat: "metal", rayon: "Négoce métaux / métallier", prix: 190 },
  });
  const NEW = [];
  const addN = (id, d) => { if (!GEN[id]) { GEN[id] = Object.assign({ noFix: true }, d); NEW.push(id); } };
  const sel = (id, label, options, def) => ({ id, label, type: "select", options, def });
  const tab = (k, nom, x, y, z, dx, dy, e) => lattes(dy, k.w, 0).forEach((s) => k.pl(nom, x, y + s.pos, z, dx, s.w, e == null ? k.e : e));
  const f1 = (v) => (Math.round(v * 10) / 10).toString();
  const svgMM = (W, H, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${f1(W)}mm" height="${f1(H)}mm" viewBox="0 0 ${f1(W)} ${f1(H)}" font-family="Helvetica, Arial, sans-serif">${body}</svg>`;
  const TXT = (x, y, t, s) => `<text x="${f1(x)}" y="${f1(y)}" font-size="${s || 8}" fill="#333">${t}</text>`;
  const PIECE = 'fill="#f3e7d3" stroke="#000" stroke-width="0.5"';
  const M = (k, nom, st, x, y, z, dx, dy, dz) => k.add(nom, st, x, y, z, dx, dy, dz);

  // =================== MÉTAL ===================
  addN("pieds_epingle", {
    titre: "Pieds épingle (hairpin) en rond acier", cat: "Métal", mots: "pieds epingle hairpin legs rond acier table basse bureau vintage industriel",
    resume: "Lot de 4 pieds en rond Ø 12 cintré en épingle (2 ou 3 branches), soudés sur une platine : le pied « vintage » des tables basses et bureaux.",
    params: [DIM("H", "Hauteur des pieds", 200, 720, 400), sel("br", "Branches", [["2", "2 branches (table basse, banc)"], ["3", "3 branches (bureau, table haute)"]], "2"), DIM("ec", "Écart en haut (platine)", 100, 250, 150)],
    build(p) { const k = K(p), n = Number(p.br), dev = R(2 * p.H + p.ec * 0.6); for (let i = 0; i < 4; i++) { const x = (i % 2) * (p.ec + 300), y = Math.floor(i / 2) * 300; for (let j = 0; j < n - 1; j++) { const x0 = x + j * R(p.ec / (n - 1)), x1 = x + (j + 1) * R(p.ec / (n - 1)); [x0, x1 - 12].forEach((xx) => k.b.push(Object.assign(box("Branche (vue)", xx, y, 12, 12, 12, p.H - 12, "metal"), { deco: true }))); k.b.push(Object.assign(box("Branche (vue)", x0, y, 0, x1 - x0, 12, 12, "metal"), { deco: true })); M(k, "Branche (rond Ø 12, développé, cintrée en épingle)", "RD12", x0, y, 0, dev, 12, 12); k.b[k.b.length - 1].cache = true; } M(k, "Platine (fer plat 30 × 5)", "PLAT30", x - 10, y - 10, p.H, p.ec + 30, 30, 5); } return k.b; },
    plan2d(p) { const n = Number(p.br), W = p.ec + 40, H = p.H + 20; let d = `M20,10 L20,${H - 30} Q20,${H - 5} ${20 + p.ec / 2},${H - 5} Q${20 + p.ec},${H - 5} ${20 + p.ec},${H - 30} L${20 + p.ec},10`; return { svg: svgMM(W, H + 10, `<path d="${d}" fill="none" stroke="#000" stroke-width="12" stroke-linecap="round" opacity="0.25"/><path d="${d}" fill="none" stroke="#c0392b" stroke-width="0.5"/>${TXT(25, 25, `gabarit de cintrage — ${n} branche(s), rond Ø 12, développé ≈ ${R(2 * p.H + p.ec * 0.6)} mm`, 7)}`) }; },
    montage: () => [["Branches cintrées", ["Branche (rond Ø 12, développé, cintrée en épingle)"]], ["Platines", ["Platine (fer plat 30 × 5)"]]],
    quinc: () => [["Vis à bois 5×30 (4 par platine)", 16], ["Embouts / patins de protection Ø 12", 8]],
    etapes: (p) => [`Couper chaque branche à ≈ ${R(2 * p.H + p.ec * 0.6)} mm (développé), la cintrer en U serré autour d'un tube Ø 60–80 bridé dans l'étau (gabarit 1:1 ci-dessus).`, "Écarter les 2 jambes du U en V (≈ 10° vers l'extérieur) : le pied est plus stable.", "Souder les extrémités sur la platine percée de 4 trous Ø 6 ; meuler, peindre (noir mat, laiton, cuivre) ou vernir brut.", "Le dessin montre les branches droites ; la liste de débit donne la longueur développée.", "Sans poste à souder : pieds épingle du commerce, même fixation."],
    machines: ["disqueuse", "poste_souder"],
  });
  addN("pieds_tube", {
    titre: "Piètement de table en tube acier (U, cadre, trapèze)", cat: "Métal", mots: "pieds table metal tube acier u cadre trapeze industriel bureau plateau bois",
    resume: "Deux cadres en tube carré soudés (forme U, cadre fermé ou trapèze), reliés ou non par une traverse : pour poser un plateau en bois.",
    params: [DIM("l", "Profondeur (largeur du cadre)", 400, 1000, 700), DIM("H", "Hauteur (sous plateau)", 380, 1050, 720), DIM("L", "Écart entre les cadres (0 = libres)", 0, 2200, 1200), sel("forme", "Forme", [["U", "U inversé"], ["cadre", "Cadre fermé"], ["trap", "Trapèze (base plus large)"]], "cadre"), sel("t", "Tube", [["TU40", "40 × 40"], ["TU30", "30 × 30"]], "TU40")],
    build(p) { const k = K(p), s = p.t === "TU40" ? 40 : 30, xs = p.L > 0 ? [0, p.L] : [0, 300]; xs.forEach((x) => { M(k, "Montant", p.t, x, 0, 0, s, s, p.H - s); M(k, "Montant", p.t, x, p.l - s, 0, s, s, p.H - s); M(k, "Traverse haute", p.t, x, 0, p.H - s, s, p.l, s); if (p.forme !== "U") M(k, "Traverse basse (au sol)", p.t, x, p.forme === "trap" ? -60 : 0, 0, s, p.forme === "trap" ? p.l + 120 : p.l, s); }); if (p.L > 0) M(k, "Entretoise (longeron)", p.t, s, R(p.l / 2 - s / 2), p.H - 2 * s, p.L - s, s, s); return k.b; },
    montage: () => [["Cadres soudés", ["Montant", "Traverse haute", "Traverse basse (au sol)"]], ["Longeron", ["Entretoise (longeron)"]]],
    quinc: () => [["Platines de fixation ou trous oblongs + vis 5×40", 8], ["Patins / vérins réglables", 4], ["Embouts plastiques pour tube", 4]],
    etapes: (p) => ["Couper à 45° ou à 90° (scie à ruban métal, disqueuse + équerre de guidage), ébavurer.", "Pointer chaque cadre à plat sur une table (aimants d'angle), contrôler les diagonales, puis souder complètement en alternant les côtés (sinon ça vrille).", p.forme === "trap" ? "Trapèze : les montants sont inclinés (base 120 mm plus large) ; le dessin les montre droits." : "Meuler les soudures visibles au disque à lamelles.", "Percer des trous oblongs dans les traverses hautes pour visser le plateau (le bois travaille).", "Peinture époxy, vernis sur métal brut (aspect industriel) ou thermolaquage."],
    machines: ["disqueuse", "poste_souder"],
  });
  addN("table_soudure", {
    titre: "Table / établi de soudure", cat: "Métal", mots: "table soudure etabli soudeur acier plateau tole epaisse roulettes masse atelier metal",
    resume: "Châssis en tube 40 × 40, plateau en tôle de 5 mm (prise de masse partout), étagère basse et roulettes.",
    params: [DIM("L", "Longueur", 800, 1600, 1200), DIM("l", "Largeur", 500, 900, 700), DIM("H", "Hauteur de travail", 800, 950, 880)],
    build(p) { const { L, l, H } = p, k = K(p), z = H - 5; [[0, 0], [L - 40, 0], [0, l - 40], [L - 40, l - 40]].forEach(([x, y]) => M(k, "Pied", "TU40", x, y, 80, 40, 40, z - 80)); [[0, 0, L, 40], [0, l - 40, L, 40]].forEach(([x, y, dx, dy]) => { M(k, "Ceinture longue", "TU40", x, y, z - 40, dx, dy, 40); M(k, "Cadre bas long", "TU40", x, y, 250, dx, dy, 40); }); [0, L - 40].forEach((x) => { M(k, "Ceinture courte", "TU40", x, 40, z - 40, 40, l - 80, 40); M(k, "Cadre bas court", "TU40", x, 40, 250, 40, l - 80, 40); });
      M(k, "Plateau (tôle 5 mm)", "TOLE5", 0, 0, z, L, l, 5); const nt = Math.ceil((L - 80) / 450) - 1; for (let i = 1; i <= nt; i++) M(k, "Traverse d'étagère", "TU40", R(i * L / (nt + 1)) - 20, 40, 250, 40, l - 80, 40); M(k, "Étagère basse (tôle 1,5)", "TOLE", 40, 40, 290, L - 80, l - 80, 2); return k.b; },
    montage: () => [["Châssis", ["Pied", "Ceinture longue", "Ceinture courte", "Cadre bas long", "Cadre bas court", "Traverse d'étagère"]], ["Plateau + étagère", ["Plateau (tôle 5 mm)", "Étagère basse (tôle 1,5)"]]],
    quinc: () => [["Roulettes à frein charge lourde Ø 100", 4], ["Prise de masse fixe (borne)", 1], ["Crochets (câbles, masque)", 3]],
    etapes: () => ["Souder le châssis sur un sol plan, plateau posé à l'envers comme référence.", "Plateau en tôle de 5 mm minimum (une tôle fine se déforme à la chaleur) ; souder par points espacés, pas de cordon continu.", "Percer quelques trous Ø 16 dans le plateau : butées et serre-joints de soudeur s'y fixent.", "Ne jamais souder près du bois ni de sciure ; extincteur à portée."],
    machines: ["disqueuse", "poste_souder"],
  });
  addN("chariot_soudure", {
    titre: "Chariot de poste à souder", cat: "Métal", mots: "chariot poste a souder bouteille gaz mig roulettes rangement",
    resume: "Chariot en tube 30 × 30 : plateau pour le poste, support de bouteille de gaz avec chaîne, étagère pour fil et accessoires.",
    params: [DIM("L", "Longueur", 500, 900, 700), DIM("l", "Largeur", 350, 600, 450), DIM("H", "Hauteur", 700, 1000, 850)],
    build(p) { const { L, l, H } = p, k = K(p); [[0, 0], [L - 30, 0], [0, l - 30], [L - 30, l - 30]].forEach(([x, y]) => M(k, "Montant", "TU30", x, y, 80, 30, 30, H - 80)); [H - 30, 250].forEach((z) => { M(k, "Cadre long", "TU30", 0, 0, z, L, 30, 30); M(k, "Cadre long", "TU30", 0, l - 30, z, L, 30, 30); M(k, "Cadre court", "TU30", 0, 30, z, 30, l - 60, 30); M(k, "Cadre court", "TU30", L - 30, 30, z, 30, l - 60, 30); });
      M(k, "Plateau (tôle)", "TOLE", 0, 0, H, L, l, 2); M(k, "Étagère (tôle)", "TOLE", 0, 0, 280, L, l, 2); M(k, "Berceau de bouteille", "TU30", L, 0, 80, 250, 30, 30); M(k, "Berceau de bouteille", "TU30", L, l - 30, 80, 250, 30, 30); M(k, "Arceau de chaîne", "TU20", L + 220, 0, 80, 20, l, 20); return k.b; },
    montage: () => [["Châssis", ["Montant", "Cadre long", "Cadre court"]], ["Plateaux", ["Plateau (tôle)", "Étagère (tôle)"]], ["Support bouteille", ["Berceau de bouteille", "Arceau de chaîne"]]],
    quinc: () => [["Roulettes Ø 100 (2 fixes à l'arrière, 2 pivotantes à frein)", 4], ["Chaîne + crochet (bouteille)", 1], ["Poignée (tube Ø 25)", 1], ["Crochets (torche, câble de masse)", 3]],
    etapes: () => ["Grandes roues fixes sous la bouteille (lourde) : le chariot se tire comme un diable.", "Bouteille toujours attachée par une chaîne haute ET basse.", "Plateau à rebord de 20 mm (pliage de la tôle) : rien ne glisse."],
    machines: ["disqueuse", "poste_souder"],
  });
  addN("porte_buches_metal", {
    titre: "Porte-bûches en fer plat (intérieur)", cat: "Métal", mots: "porte buches range buches fer plat metal cheminee poele interieur",
    resume: "Berceau en fer plat cintré ou à angles droits, avec 2 traverses : rangement décoratif à côté du poêle.",
    params: [DIM("L", "Longueur", 300, 1000, 500), DIM("l", "Largeur", 250, 450, 330), DIM("H", "Hauteur", 300, 900, 600)],
    build(p) { const { L, l, H } = p, k = K(p); [0, L - 5].forEach((x) => { M(k, "Cadre de côté (fer plat, plié en U)", "PLAT30", x, 0, 0, 5, 30, H); M(k, "Cadre de côté (fer plat, plié en U)", "PLAT30", x, l - 30, 0, 5, 30, H); M(k, "Cadre de côté (fer plat, plié en U)", "PLAT30", x, 0, 0, 5, l, 30); }); [0, l - 30].forEach((y) => M(k, "Traverse (fer plat)", "PLAT30", 0, y, 60, L, 30, 5)); return k.b; },
    montage: () => [["Côtés", ["Cadre de côté (fer plat, plié en U)"]], ["Traverses", ["Traverse (fer plat)"]]],
    quinc: () => [["Patins feutre", 4], ["Peinture haute température ou vernis métal", 1]],
    etapes: () => ["Plier le fer plat à l'étau (repères de pliage, chauffer au chalumeau pour les angles nets).", "Souder ou riveter les traverses.", "Patine : brosse métallique, vernis mat (aspect brut) ou peinture noire."],
    machines: ["disqueuse"],
  });
  addN("consoles_metal", {
    titre: "Étagère murale : consoles en fer plat + planche", cat: "Métal", mots: "console equerre fer plat etagere murale industrielle metal bois",
    resume: "Équerres en fer plat 30 × 5 pliées (ou soudées) et planche en bois massif : l'étagère industrielle la plus simple.",
    params: [DIM("L", "Longueur de la planche", 400, 2000, 900), DIM("P", "Profondeur", 150, 300, 220), pBois("chene", BOIS_ALL)],
    build(p) { const k = K(p), n = Math.max(2, Math.ceil(p.L / 800) + 1); for (let i = 0; i < n; i++) { const x = R(80 + i * (p.L - 190) / (n - 1)); M(k, "Console : branche murale (fer plat)", "PLAT30", x, 0, -200, 30, 5, 200); M(k, "Console : branche porteuse (fer plat)", "PLAT30", x, 0, -5, 30, p.P - 20, 5); } tab(k, "Planche", 0, 0, 0, p.L, p.P); return k.b; },
    montage: () => [["Consoles", ["Console : branche murale (fer plat)", "Console : branche porteuse (fer plat)"]], ["Planche", ["Planche"]]],
    quinc: (p) => [["Vis 6×60 + chevilles (2 par console)", 2 * Math.max(2, Math.ceil(p.L / 800) + 1)], ["Vis 4×20 (planche)", 2 * Math.max(2, Math.ceil(p.L / 800) + 1)]],
    etapes: () => ["Plier chaque fer plat à 90° à l'étau (chauffer pour un angle vif) ou souder 2 morceaux + un petit gousset en triangle.", "Percer 2 trous fraisés dans la branche murale, 2 dans la branche porteuse.", "Fixer les consoles de niveau (une console tous les 80 cm maxi), visser la planche par-dessous."],
  });
  addN("grille_barbecue", {
    titre: "Grille de barbecue / brasero en rond acier", cat: "Métal", mots: "grille barbecue brasero rond acier plancha cuisson exterieur briques",
    resume: "Grille en rond Ø 8–12 soudé sur un cadre en fer plat, à poser sur un barbecue en briques ou un brasero.",
    params: [DIM("L", "Longueur", 300, 900, 600), DIM("l", "Largeur", 250, 600, 400), DIM("pas", "Écart des barreaux", 15, 30, 20)],
    build(p) { const { L, l } = p, k = K(p); [[0, 0, L, 30], [0, l - 30, L, 30]].forEach(([x, y, dx, dy]) => M(k, "Cadre (fer plat)", "PLAT30", x, y, 0, dx, dy, 5)); [0, L - 30].forEach((x) => M(k, "Cadre (fer plat)", "PLAT30", x, 30, 0, 30, l - 60, 5)); const n = Math.floor((L - 60) / p.pas); for (let i = 1; i < n; i++) M(k, "Barreau (rond Ø 12)", "RD12", 30 + i * p.pas - 6, 0, 5, 12, l, 12); [0, L - 30].forEach((x) => M(k, "Poignée (rond, cintrée)", "RD12", x === 0 ? -120 : L, R(l / 2 - 60), 5, 120, 12, 12)); return k.b; },
    montage: () => [["Cadre", ["Cadre (fer plat)"]], ["Barreaux + poignées", ["Barreau (rond Ø 12)", "Poignée (rond, cintrée)"]]],
    quinc: () => [],
    etapes: () => ["Acier noir brut ou inox alimentaire uniquement : JAMAIS de galvanisé (fumées toxiques en chauffant).", "Souder les barreaux sur le cadre, meuler.", "Culotter : huiler et chauffer à vide 30 min (protège de la rouille, comme une poêle en fer)."],
    machines: ["disqueuse", "poste_souder"],
  });
  addN("jardiniere_corniere", {
    titre: "Jardinière en cornière acier et lames de bois", cat: "Métal", ext: true, mots: "jardiniere corniere acier bois bardage bac plantes terrasse moderne",
    resume: "Cadre en cornière 40 × 40 soudé ou boulonné, habillé de lames de bois : bac contemporain pour terrasse.",
    params: [DIM("L", "Longueur", 500, 2000, 1000), DIM("l", "Largeur", 300, 600, 400), DIM("H", "Hauteur", 300, 900, 500), pBois("douglas", BOIS_EXT)],
    build(p) { const { L, l, H } = p, k = K(p); [[0, 0], [L - 40, 0], [0, l - 40], [L - 40, l - 40]].forEach(([x, y]) => M(k, "Montant (cornière)", "CORN40", x, y, 0, 40, 40, H)); [0, H - 40].forEach((z) => { M(k, "Cadre (cornière)", "CORN40", 40, 0, z, L - 80, 40, 40); M(k, "Cadre (cornière)", "CORN40", 40, l - 40, z, L - 80, 40, 40); M(k, "Cadre (cornière)", "CORN40", 0, 40, z, 40, l - 80, 40); M(k, "Cadre (cornière)", "CORN40", L - 40, 40, z, 40, l - 80, 40); });
      for (let z = 40; z < H - 40; z += k.w + 5) { const h = Math.min(k.w, H - 40 - z); k.pl("Lame de bardage", 40, -k.e, z, L - 80, k.e, h); k.pl("Lame de bardage", 40, l, z, L - 80, k.e, h); } return k.b; },
    montage: () => [["Cadre acier", ["Montant (cornière)", "Cadre (cornière)"]], ["Bardage bois", ["Lame de bardage"]]],
    autresFourn: (p) => [["Bac intérieur : géotextile + film à excroissances (ou bac plastique)", `${p.L} × ${p.l} mm`]],
    quinc: () => [["Boulons inox M6 (fixation des lames)", 40], ["Patins", 4]],
    etapes: () => ["Cadre soudé (ou boulonné avec des goussets), peinture antirouille + finition.", "Lames vissées depuis l'intérieur dans des trous percés dans les cornières.", "Doubler l'intérieur (film à excroissances) : la terre ne touche ni le bois ni le métal ; trous de drainage au fond."],
  });

  // =================== BUREAU, JEUX, JARDIN, MAISON ===================
  addN("support_ecran", {
    titre: "Réhausseur d'écran / support de bureau", cat: "Maison", mots: "support ecran rehausseur moniteur bureau ordinateur clavier rangement",
    resume: "Planche sur 2 pieds pleins : l'écran à hauteur des yeux, le clavier glisse dessous. Option tiroir.",
    params: [DIM("L", "Longueur", 400, 1400, 600), DIM("P", "Profondeur", 180, 300, 240), DIM("H", "Hauteur", 80, 180, 110), pBois("chene", BOIS_ALL)],
    build(p) { const k = K(p); tab(k, "Dessus", 0, 0, p.H - k.e, p.L, p.P); [0, p.L - k.e].forEach((x) => lattes(p.P, k.w, 0).forEach((s) => k.pl("Pied plein", x, s.pos, 0, k.e, s.w, p.H - k.e))); return k.b; },
    montage: () => [["Pieds + dessus", ["Pied plein", "Dessus"]]],
    quinc: () => [["Tourillons Ø 8 + colle (ou vis cachées)", 8], ["Patins antidérapants", 4]],
    etapes: () => ["Assemblage à tourillons ou en queues droites pour un bel objet ; passe-câbles au fond (encoche 40 × 20).", "Écran : le haut de l'écran au niveau des yeux, à un bras de distance."],
  });
  addN("station_charge", {
    titre: "Station de charge (téléphones, tablettes)", cat: "Petits objets", mots: "station charge telephone tablette chargeur multiprise cables bureau entree",
    resume: "Boîte qui cache la multiprise USB, fentes pour 3–5 appareils debout et passe-câbles.",
    params: [DIM("L", "Longueur", 200, 450, 300), NB("n", "Appareils", 2, 6, 4), pBois("chene", BOIS_ALL)],
    build(p) { const k = K(p), e = 12, P = 160, H = 90; tab(k, "Fond", 0, 0, 0, p.L, P, e); [0, P - e].forEach((y) => k.pl("Face / dos", 0, y, e, p.L, e, H)); [0, p.L - e].forEach((x) => k.pl("Côté", x, e, e, e, P - 2 * e, H)); tab(k, "Couvercle à fentes", 0, 0, H + e, p.L, P, e); for (let i = 1; i <= p.n; i++) k.pl("Séparateur (au-dessus)", R(i * p.L / (p.n + 1)) - 4, 20, H + 2 * e, 8, 120, 60); return k.b; },
    montage: () => [["Boîte", ["Fond", "Face / dos", "Côté"]], ["Couvercle + séparateurs", ["Couvercle à fentes", "Séparateur (au-dessus)"]]],
    quinc: (p) => [["Chargeur USB multiport (ou multiprise USB)", 1], ["Câbles courts", p.n], ["Passe-câble Ø 60", 1]],
    etapes: () => ["Fentes de 12 mm dans le couvercle à côté de chaque séparateur (passage des câbles).", "Trou Ø 30 au dos pour le cordon secteur ; aérer (quelques trous Ø 8) : un chargeur chauffe."],
  });
  addN("organiseur_bureau", {
    titre: "Organiseur de bureau", cat: "Petits objets", mots: "organiseur bureau rangement stylos courrier telephone vide poche",
    resume: "Bloc à cases de hauteurs différentes : stylos, courrier, téléphone, petits objets.",
    params: [DIM("L", "Longueur", 200, 450, 300), DIM("P", "Profondeur", 80, 200, 120), pBois("chene", BOIS_ALL)],
    build(p) { const k = K(p), e = 10, H = [100, 60, 140, 40]; tab(k, "Socle", 0, 0, 0, p.L, p.P, e); const w = R(p.L / 4); H.forEach((h, i) => { k.pl("Cloison", i * w, 0, e, e, p.P, h); k.pl("Face de case", i * w, 0, e, w, e, h * 0.6); }); k.pl("Cloison", p.L - e, 0, e, e, p.P, 100); k.pl("Dos", 0, p.P - e, e, p.L, e, 140); return k.b; },
    montage: () => [["Socle + cloisons", ["Socle", "Cloison", "Dos", "Face de case"]]],
    quinc: () => [["Colle + pointes 20 mm", 30], ["Feutrine (dessous)", 1]],
    etapes: () => ["Cases à hauteurs variées (stylos 100, téléphone 60, courrier 140, vide-poche 40) ; fente de câble pour le téléphone.", "Assemblage collé, chants arrondis, huile."],
  });
  addN("support_portable", {
    titre: "Support d'ordinateur portable incliné", cat: "Maison", mots: "support ordinateur portable laptop incline ergonomie bureau",
    resume: "Deux joues découpées en biais et une traverse : le portable à 15–20°, ventilé dessous.",
    params: [DIM("l", "Largeur du portable", 250, 400, 320), DIM("a", "Inclinaison (°)", 8, 25, 15), pBois("chene", BOIS_ALL)],
    build(p) { const k = K(p), h = R(260 * Math.sin(p.a * Math.PI / 180)) + 30; [0, p.l - k.e].forEach((x) => k.pl("Joue (découpée en biais)", x, 0, 0, k.e, 260, h)); k.ta("Traverse avant (butée)", 0, 0, 0, p.l, 30, 30); k.ta("Traverse arrière", 0, 230, h - 30, p.l, 30, 30); return k.b; },
    plan2d(p) { const h = R(260 * Math.sin(p.a * Math.PI / 180)) + 30; return { svg: svgMM(270, h + 10, `<polygon points="5,${h + 5} 265,${h + 5} 265,5 230,5 5,${h - 15}" ${PIECE}/>${TXT(40, h - 5, `joue × 2 — ${p.a}°`, 8)}`) }; },
    montage: () => [["Joues + traverses", ["Joue (découpée en biais)", "Traverse avant (butée)", "Traverse arrière"]]],
    quinc: () => [["Tourillons Ø 8 + colle", 8], ["Patins liège", 4]],
    etapes: () => ["Découper les 2 joues ensemble (gabarit) pour qu'elles soient identiques.", "Butée avant de 15 mm de haut : le portable ne glisse pas, l'air passe dessous."],
  });
  addN("mur_escalade", {
    titre: "Mur d'escalade / pan pour enfants", cat: "Enfants", mots: "mur escalade pan prises enfant grimpe interieur exterieur inserts",
    resume: "Panneaux de contreplaqué 18 mm sur une ossature de tasseaux fixée au mur, inserts M10 tous les 20 cm pour déplacer les prises.",
    params: [DIM("L", "Largeur", 1000, 3000, 1220), DIM("H", "Hauteur", 1500, 3000, 2440), pPan("CP18"), pBois("pin", BOIS_INT)],
    build(p) { const k = K(p), { L, H } = p, nx = Math.max(2, Math.ceil(L / 400) + 1); for (let i = 0; i < nx; i++) k.ta("Montant d'ossature (fixé au mur)", R(i * (L - 45) / (nx - 1)), 0, 0, 45, 45, H); k.pa("Panneau de grimpe (inserts)", 0, -k.pe, 0, L, k.pe, H); return k.b; },
    plan2d(p) { const { L, H } = p; let b = `<rect width="${L}" height="${H}" ${PIECE}/>`, n = 0; for (let x = 100; x < L - 50; x += 200) for (let y = 100; y < H - 50; y += 200) { b += `<circle cx="${x + ((y / 200) % 2 ? 100 : 0) % 200}" cy="${y}" r="6" fill="#fff" stroke="#c0392b" stroke-width="2"/>`; n++; } return { svg: svgMM(L, H, b), n }; },
    montage: () => [["Ossature", ["Montant d'ossature (fixé au mur)"]], ["Panneaux", ["Panneau de grimpe (inserts)"]]],
    autresFourn: (p) => [["Prises d'escalade (kit) + vis M10", Math.ceil(p.L * p.H / 1e6 * 8)], ["Tapis de réception épais (20–30 cm)", "toute la largeur, 1,5 m de profondeur"]],
    quinc: (p) => [["Écrous à griffes / à frapper M10 (inserts)", Math.ceil(p.L / 200) * Math.ceil(p.H / 200)], ["Vis 6×60 (panneaux sur ossature)", 40], ["Chevilles adaptées (montants, mur porteur)", Math.max(2, Math.ceil(p.L / 400) + 1) * 4]],
    etapes: () => ["Percer le panneau en grille (Ø 12, tous les 20 cm, en quinconce) AVANT la pose, frapper les écrous à griffes au dos et les coller (époxy).", "Ossature fixée dans un mur porteur, tasseaux tous les 40 cm ; panneau vissé dessus (l'écrou à griffe se loge entre deux tasseaux).", "Hauteur de chute limitée (≤ 2,5 m pour des enfants) et tapis de réception obligatoire.", "Varier les prises et les déplacer souvent : nouveaux « problèmes » à chaque fois."],
  });
  addN("cabinet_flechettes", {
    titre: "Cabinet de fléchettes", cat: "Jeux", mots: "flechettes cible cabinet armoire darts tableau score jeu bar",
    resume: "Armoire murale à 2 portes qui protège le mur et range la cible, les fléchettes et un tableau de score (ardoise) dans les portes.",
    params: [DIM("L", "Largeur (cible Ø 450)", 500, 700, 560), DIM("H", "Hauteur", 550, 800, 620), pPan("CP18")],
    build(p) { const k = K(p), e = k.pe, { L, H } = p, P = 110; k.pa("Fond (liège dessus)", 0, P - e, 0, L, e, H); [0, L - e].forEach((x) => k.pa("Côté", x, 0, 0, e, P - e, H)); [0, H - e].forEach((z) => k.pa("Dessus / dessous", e, 0, z, L - 2 * e, P - e, e)); [0, R(L / 2)].forEach((x) => k.pa("Porte (ardoise intérieure)", x, -e, 0, R(L / 2), e, H)); return k.b; },
    montage: () => [["Caisson", ["Fond (liège dessus)", "Côté", "Dessus / dessous"]], ["Portes", ["Porte (ardoise intérieure)"]]],
    autresFourn: () => [["Cible sisal Ø 450 + support", 1], ["Plaque de liège 10 mm (fond, autour de la cible)", 1], ["Peinture ardoise (intérieur des portes)", 1]],
    quinc: () => [["Charnières", 4], ["Aimants de fermeture", 2], ["Vis + chevilles (fixation murale)", 4], ["Crochets à fléchettes", 6]],
    etapes: () => ["Centre de la cible à 1,73 m du sol (règle officielle), ligne de tir à 2,37 m.", "Liège sur le fond autour de la cible : les fléchettes perdues ne s'abîment pas.", "Intérieur des portes : peinture ardoise pour les scores, crochets pour les fléchettes."],
  });
  addN("sjoelbak", {
    titre: "Billard hollandais (sjoelbak)", cat: "Jeux", mots: "billard hollandais sjoelbak palets glisse jeu famille planche portes",
    resume: "Longue planche lisse à rebords, 4 portes numérotées au bout : on fait glisser 30 palets. Le grand classique des fêtes de famille.",
    params: [DIM("L", "Longueur", 1500, 2000, 2000), pPan("CP18"), pBois("pin", BOIS_INT)],
    build(p) { const k = K(p), L = p.L, l = 400; k.pa("Piste (très lisse)", 0, 0, 0, L, l, k.pe); [0, l - k.e].forEach((y) => k.pl("Rebord long", 0, y, k.pe, L, k.e, 50)); k.pl("Rebord de bout", L - k.e, 0, k.pe, k.e, l, 50); k.pl("Barre des 4 portes (encoches)", L - 380, k.e, k.pe, 25, l - 2 * k.e, 40); for (let i = 1; i < 4; i++) k.pl("Séparation de case", L - 355, R(i * (l - 2 * k.e) / 4), k.pe, 340, 8, 30); return k.b; },
    montage: () => [["Piste + rebords", ["Piste (très lisse)", "Rebord long", "Rebord de bout"]], ["Portes et cases", ["Barre des 4 portes (encoches)", "Séparation de case"]]],
    autresFourn: () => [["30 palets Ø 50 × 9 (hêtre) — tournés ou du commerce", 30], ["Talc / poudre de glisse", 1]],
    quinc: () => [["Vis 4×30 + colle", 30], ["Vernis dur (piste)", 1]],
    etapes: () => ["Piste parfaitement plane et vernie (3 couches, poncée au 400) : c'est tout le jeu.", "4 portes de 55 mm (palets Ø 50) à 380 mm du bout, numérotées 2-3-4-1 de gauche à droite.", "Palets : tranchés dans un tourillon Ø 50 (fiche « Pions / palets » en tournage)."],
  });
  addN("distributeur_grain", {
    titre: "Distributeur de grain pour poules", cat: "Animaux", ext: true, mots: "distributeur grain poules mangeoire tremie anti gaspillage poulailler",
    resume: "Trémie à couvercle qui descend par gravité dans une auge : 5 à 10 jours de grain, moins de gaspillage.",
    params: [DIM("L", "Largeur", 250, 600, 350), DIM("H", "Hauteur", 400, 900, 600), pBois("douglas", BOIS_EXT)],
    build(p) { const k = K(p), { L, H } = p, P = 250; [0, L - k.e].forEach((x) => lattes(P, k.w, 0).forEach((s) => k.pl("Côté", x, s.pos, 0, k.e, s.w, H))); k.pl("Face avant (s'arrête à 40 mm du fond)", k.e, 0, 120, L - 2 * k.e, k.e, H - 120); k.pl("Dos", k.e, P - k.e, 0, L - 2 * k.e, k.e, H); tab(k, "Fond incliné vers l'auge", k.e, k.e, 40, L - 2 * k.e, P - 2 * k.e); k.pl("Rebord d'auge", 0, -100, 0, L, k.e, 70); tab(k, "Couvercle", -10, -10, H, L + 20, P + 20); return k.b; },
    montage: () => [["Caisse", ["Côté", "Dos", "Face avant (s'arrête à 40 mm du fond)"]], ["Fond + auge", ["Fond incliné vers l'auge", "Rebord d'auge"]], ["Couvercle", ["Couvercle"]]],
    quinc: () => [["Charnières inox", 2], ["Vis inox 4×40", 40]],
    etapes: () => ["Fond incliné vers l'avant, face avant arrêtée à 40 mm au-dessus : le grain s'écoule dans l'auge au fur et à mesure.", "Rebord d'auge de 60–70 mm et barreaux anti-grattage (tourillons) : elles ne jettent plus le grain.", "Surélever sur 2 parpaings (rongeurs), couvercle étanche."],
  });
  addN("etagere_nuage", {
    titre: "Étagère nuage (chambre d'enfant)", cat: "Enfants", mots: "etagere nuage chambre enfant deco murale livres gabarit",
    resume: "Silhouette de nuage découpée en contreplaqué avec 1 ou 2 tablettes : livres, veilleuse, doudous.",
    params: [DIM("L", "Largeur", 400, 1000, 600), DIM("H", "Hauteur", 250, 600, 350), DIM("P", "Profondeur des tablettes", 80, 200, 120), pPan("CP18")],
    build(p) { const k = K(p); k.pa("Nuage (gabarit)", 0, 0, 0, p.L, k.pe, p.H); k.pa("Tablette", R(p.L * 0.1), -p.P, R(p.H * 0.15), R(p.L * 0.8), p.P, k.pe); return k.b; },
    plan2d(p) { const { L, H } = p, r = H / 3; const d = `M${r},${H} A${r},${r} 0 0 1 ${r * 0.9},${H - 1.6 * r} A${r * 1.1},${r * 1.1} 0 0 1 ${L * 0.45},${H - 2.4 * r} A${r * 1.2},${r * 1.2} 0 0 1 ${L - r * 1.2},${H - 1.7 * r} A${r},${r} 0 0 1 ${L - r * 0.6},${H} Z`; return { svg: svgMM(L, H, `<path d="${d}" ${PIECE}/>`) }; },
    montage: () => [["Nuage + tablette", ["Nuage (gabarit)", "Tablette"]]],
    quinc: () => [["Vis 4×40 + colle (tablette)", 4], ["Fixations murales invisibles", 2], ["Ruban LED à piles (option, derrière)", 1]],
    etapes: () => ["Gabarit imprimé, découpe scie sauteuse, chants poncés et arrondis (quart-de-rond R6).", "Tablette vissée-collée par l'arrière ; fixation murale solide (un enfant tire dessus)."],
  });
  addN("porte_plantes_suspendu", {
    titre: "Porte-plantes suspendu (plateaux et cordes)", cat: "Déco", mots: "suspension plantes porte plantes corde plateau rond macrame jardin interieur",
    resume: "1 à 3 plateaux ronds percés de 4 trous, suspendus par des cordes nouées : jardin suspendu.",
    params: [DIM("D", "Diamètre des plateaux", 150, 400, 250), NB("n", "Plateaux", 1, 3, 2), pBois("pin", BOIS_ALL)],
    build(p) { const k = K(p); for (let i = 0; i < p.n; i++) tab(k, "Plateau rond (gabarit)", 0, 0, i * 300, p.D, p.D); return k.b; },
    plan2d(p) { const D = p.D; let b = `<circle cx="${D / 2}" cy="${D / 2}" r="${D / 2 - 1}" ${PIECE}/>`; [0, 1, 2, 3].forEach((i) => { const a = i * Math.PI / 2 + Math.PI / 4; b += `<circle cx="${f1(D / 2 + (D / 2 - 20) * Math.cos(a))}" cy="${f1(D / 2 + (D / 2 - 20) * Math.sin(a))}" r="5" fill="#fff" stroke="#c0392b" stroke-width="0.4"/>`; }); return { svg: svgMM(D, D, b) }; },
    montage: () => [["Plateaux", ["Plateau rond (gabarit)"]]],
    quinc: (p) => [["Corde coton / jute Ø 6", `${4 * (p.n * 0.4 + 1)} m`], ["Anneau de suspension", 1], ["Crochet de plafond (cheville adaptée)", 1]],
    etapes: () => ["Plateaux ronds (défonceuse au compas ou scie sauteuse), 4 trous Ø 10 à 20 mm du bord.", "Passer 4 cordes, nœud sous chaque plateau à la même hauteur (régler au niveau), nouer en haut sur un anneau.", "Crochet de plafond dans une solive : une plante arrosée est lourde."],
  });
  addN("portemanteau_pied", {
    titre: "Porte-manteau sur pied (perroquet)", cat: "Maison", mots: "porte manteau pied perroquet entree vestiaire chevilles",
    resume: "Mât sur pieds en croix, chevilles inclinées à 2 hauteurs (manteaux, sacs, chapeaux).",
    params: [DIM("H", "Hauteur", 1500, 1900, 1750), pBois("chene", ["chene", "pin", "libre"])],
    build(p) { const k = K(p), H = p.H; k.ca("Mât", 215, 215, 0, 70, 70, H); k.ca("Pied en croix", 0, 215, 0, 500, 70, 70); k.ca("Pied en croix", 215, 0, 70, 70, 500, 70); [H - 120, H - 450].forEach((z) => [[285, 238, 140, 25], [75, 238, 140, 25], [238, 285, 25, 140], [238, 75, 25, 140]].forEach(([x, y, dx, dy]) => k.ta("Cheville (tourillon Ø 25, inclinée)", x, y, z, dx, dy, 25))); return k.b; },
    montage: () => [["Pieds en croix", ["Pied en croix"]], ["Mât + chevilles", ["Mât", "Cheville (tourillon Ø 25, inclinée)"]]],
    quinc: () => [["Tige filetée M10 + écrou noyé (mât / croix)", 1], ["Colle", 1], ["Patins", 4]],
    etapes: () => ["Croix à mi-bois, mât fixé par une tige filetée traversante (démontable) ou un tenon collé.", "Chevilles percées à 15° vers le haut (gabarit d'angle), en quinconce sur 2 niveaux.", "Mât tourné au tour si tu en as un (voir « Pied de table / de meuble tourné », version longue en 2 parties)."],
  });
  addN("mur_vegetal", {
    titre: "Mur végétal / jardin vertical en bois", cat: "Jardinage", ext: true, mots: "mur vegetal jardin vertical aromatiques balcon bacs inclines fraisiers",
    resume: "Cadre à suspendre ou à poser, avec des bacs inclinés en lames : aromatiques, fraisiers, salades sur un balcon.",
    params: [DIM("L", "Largeur", 500, 1500, 800), DIM("H", "Hauteur", 800, 1800, 1200), NB("n", "Bacs", 2, 6, 4), pBois("douglas", BOIS_EXT)],
    build(p) { const k = K(p), { L, H, n } = p; [0, L - 45].forEach((x) => k.ta("Montant", x, 0, 0, 45, 45, H)); for (let i = 0; i < n; i++) { const z = R(100 + i * (H - 250) / Math.max(1, n - 1)); k.pl("Bac : face (inclinée en vrai)", 45, -150, z, L - 90, k.e, 120); tab(k, "Bac : fond", 45, -150, z, L - 90, 150); [45, L - 45 - k.e].forEach((x) => k.pl("Bac : joue", x, -150, z, k.e, 150, 120)); } return k.b; },
    montage: () => [["Montants", ["Montant"]], ["Bacs", ["Bac : fond", "Bac : face (inclinée en vrai)", "Bac : joue"]]],
    autresFourn: (p) => [["Feutre géotextile ou film (intérieur des bacs)", `${p.n} × ${p.L} mm`], ["Terreau léger + billes d'argile", "selon bacs"]],
    quinc: () => [["Vis inox 4×40", 60], ["Pattes de fixation murale", 4]],
    etapes: () => ["Bacs inclinés de 20–30° vers l'avant (cale triangulaire sur les montants) : on voit et on arrose mieux.", "Drainage : trous au fond, géotextile ; les bacs du bas reçoivent l'eau de ceux du haut (plantes plus gourmandes en bas).", "Fixer dans un mur ou lester : chargé de terre mouillée, c'est lourd."],
  });
  addN("tabouret_traite", {
    titre: "Tabouret tripode (tabouret à traire)", cat: "Maison", mots: "tabouret tripode trois pieds traire rustique bois vert assise ronde",
    resume: "Assise épaisse et 3 pieds emmanchés en biais, coincés par des coins : le tabouret qui ne boite jamais, même sur un sol inégal.",
    params: [DIM("D", "Côté / diamètre de l'assise", 250, 380, 300), DIM("H", "Hauteur", 250, 500, 350), pBois("chene", ["chene", "pin", "douglas", "libre"])],
    build(p) { const k = K(p), { D, H } = p; tab(k, "Assise (arrondie au gabarit)", 0, 0, H - k.e * 2, D, D, k.e * 2); [[R(D / 2 - 17), 20], [20, D - 55], [D - 55, D - 55]].forEach(([x, y]) => k.ta("Pied (incliné à 12° en vrai, ou tourné)", x, y, 0, 35, 35, H - k.e * 2)); return k.b; },
    montage: () => [["Pieds", ["Pied (incliné à 12° en vrai, ou tourné)"]], ["Assise", ["Assise (arrondie au gabarit)"]]],
    quinc: () => [["Coins en bois dur", 3], ["Colle", 1]],
    etapes: () => ["Assise épaisse (2 épaisseurs collées ou planche de 50), découpée ronde.", "Percer 3 trous Ø 25 traversants à 12° vers l'extérieur (fausse équerre posée contre la mèche).", "Pieds tenonnés (tour ou râpe), fente au bout, enfoncés et serrés par un coin perpendiculaire au fil de l'assise.", "Araser au ras, mettre de niveau en recoupant les pieds sur une surface plane."],
  });

  // paramètres communs
  NEW.forEach((id) => { const ps = GEN[id].params, i = ps.findIndex((d) => d.id === "panneau"); if (i >= 0 && !ps.some((d) => d.id === "ep")) ps.splice(i + 1, 0, C.lib.pEp()); const j = ps.findIndex((d) => d.id === "bois"); if (j >= 0 && !ps.some((d) => d.id === "essence")) ps.splice(j + 1, 0, ...C.lib.pLibre()); });

  // =================== FICHES SAVOIR-FAIRE ===================
  const F = G.FICHES || [], b = (nom, x, y, z, dx, dy, dz, mat) => box(nom, x, y, z, dx, dy, dz, mat || "bois");
  const add = (o) => F.push(Object.assign({ niveau: "", temps: "", cout: "", materiel: [], outils: [], securite: [], astuce: "", liens: [] }, o));
  // métal
  add({ cat: "Métal", id: "m_souder", titre: "Débuter en soudure (MIG sans gaz, arc, MIG gaz)", mots: "souder soudure mig fil fourre arc electrode baguette debutant reglage cordon", niveau: "Débutant", temps: "1 week-end d'entraînement", cout: "200–500 € de matériel",
    resume: "Le poste MIG au fil fourré (sans gaz) est le plus simple pour débuter sur l'acier de 1,5 à 5 mm. Réglages, gestes et défauts à éviter.",
    materiel: ["Poste MIG/MAG 140–200 A (fil fourré 0,8 sans gaz pour débuter)", "Masque automatique (teinte 9–13), gants cuir, veste coton ou cuir", "Brosse métallique, disqueuse (disque à ébarber), aimants d'angle, pince-étau"],
    etapes: ["Préparer : métal propre et brillant (meuler peinture et rouille), chanfreiner au-delà de 4 mm, prise de masse sur métal nu, près de la soudure.", "Régler : tension et vitesse de fil selon l'épaisseur (tableau dans la porte du poste) ; essai sur des chutes de même épaisseur.", "Geste : torche inclinée de 10–15°, 10 mm de fil sorti, avancer régulièrement en « poussant » (MIG gaz) ou en « tirant » (fil fourré) ; écouter un grésillement régulier.", "Pointer d'abord (points aux 4 coins), contrôler l'équerre, puis souder par petits cordons alternés pour limiter les déformations.", "Défauts : cordon bombé et collé = trop froid / trop vite ; trous = trop chaud ; porosités = métal sale ou courant d'air (MIG gaz).", "Arc (électrode enrobée) : moins cher, marche dehors, plus difficile ; enlever le laitier au marteau à piquer."],
    securite: ["Masque obligatoire, peau couverte (les UV brûlent comme un coup de soleil).", "Rien d'inflammable à 5 m, extincteur à portée, surveiller 30 min après (braises).", "Jamais d'acier galvanisé sans aspiration (fièvre des fondeurs)."], liens: ["table_soudure", "chariot_soudure", "pieds_tube"] });
  add({ cat: "Métal", id: "m_percer_tarauder", titre: "Percer, tarauder, fileter le métal", mots: "percer metal taraud filiere taraudage foret hss lubrifiant vitesse", niveau: "Débutant",
    resume: "Percer propre dans l'acier et faire un pas de vis (taraudage) ou un filetage (filière) pour assembler sans souder.",
    etapes: ["Pointer au pointeau, avant-trou Ø 3–4 puis diamètre final ; foret HSS (cobalt pour l'inox), lubrifiant (huile de coupe).", "Vitesse lente pour les gros diamètres (Ø 10 : ≈ 600 tr/min) ; un copeau qui bleuit = trop vite.", "Taraudage : percer au diamètre du tableau (M6 → Ø 5 ; M8 → 6,8 ; M10 → 8,5 ; M12 → 10,2), taraud bien d'équerre, 1/2 tour avant, 1/4 de tour arrière, huile.", "Filetage d'une tige : chanfrein au bout, filière bien d'équerre, même mouvement."], liens: ["presse_moxon"] });
  add({ cat: "Métal", id: "m_cintrer", titre: "Plier et cintrer le métal (fer plat, rond, tube) — volutes", mots: "cintrer plier fer plat rond tube volute fer forge cintreuse gabarit chaud", niveau: "Intermédiaire",
    resume: "Plier à l'étau, cintrer autour d'un gabarit, faire des volutes de fer forgé, à froid ou à chaud.",
    etapes: ["Fer plat : plier à l'étau, au marteau, au ras des mors ; repère au feutre ; chauffer au chalumeau pour un angle vif.", "Rond Ø 8–12 : cintrer autour d'un tube ou d'un disque bridé dans l'étau (gabarit) ; un tube de rallonge sert de levier.", "Volutes : gabarit en spirale (fer plat soudé en escargot sur une plaque), on enroule la barre chauffée au rouge.", "Tube : remplir de sable sec bien tassé (évite l'écrasement) ou cintreuse à galets ; rayon mini ≈ 3 fois le diamètre.", "Longueur développée : mesurer sur la fibre neutre (milieu de l'épaisseur) — une ficelle posée sur le gabarit donne la longueur à couper."], liens: ["pieds_epingle", "porte_buches_metal"] });
  add({ cat: "Métal", id: "m_finitions", titre: "Finitions du métal : antirouille, peinture, patine, vernis", mots: "finition metal antirouille peinture patine vernis brut thermolaquage bleuissage cire rouille", niveau: "Débutant",
    resume: "Protéger l'acier : du « brut verni » industriel au thermolaquage, en passant par les patines.",
    etapes: ["Dégraisser (acétone), dérouiller (brosse, disque à lamelles), meuler les soudures.", "Brut verni : vernis incolore mat pour métal en bombe ou cire microcristalline (intérieur uniquement).", "Peinture : primaire antirouille + 2 couches de laque ; extérieur : peinture « direct sur rouille » ou galvanisation à froid.", "Patines : noir (bleuissage à froid), rouille contrôlée (vinaigre + sel puis vernis), cuivre/laiton (peintures métallisées).", "Thermolaquage : pièces envoyées chez un applicateur, la finition la plus durable (meubles, extérieur)."] });
  add({ cat: "Métal", id: "m_brasero", titre: "Brasero en jante, en fût ou en tôle", mots: "brasero jante fut tole feu jardin foyer exterieur recup", niveau: "Intermédiaire",
    resume: "Un foyer de jardin en récupération : jante de camion, demi-fût ou anneau de tôle, sur pieds.",
    materiel: ["Jante acier de camion/tracteur, fût de 200 L propre (jamais ayant contenu de l'inflammable non dégazé) ou tôle de 3 mm roulée", "Rond Ø 12 (grille) et fer plat (pieds, poignées)"],
    etapes: ["Jante : souder une plaque au fond (ou une grille) et 3 pieds en fer plat.", "Demi-fût : découper à la disqueuse (après dégazage : rempli d'eau puis rincé), percer des trous d'aération en bas, ajouter des poignées.", "Grille de cuisson amovible (modèle « Grille de barbecue »).", "Décor : découpes à la disqueuse ou au plasma (motifs, silhouettes : utiliser un gabarit de la section Déco)."],
    securite: ["Fût : vérifier ce qu'il contenait ; un fût d'hydrocarbure non dégazé peut exploser à la disqueuse.", "Pas de galvanisé, distance des haies et des bâtiments, seau d'eau à côté."], liens: ["grille_barbecue"] });
  add({ cat: "Métal", id: "m_sans_soudure", titre: "Assembler le métal sans souder", mots: "assembler metal sans soudure boulons rivets equerres goussets colle structurale", niveau: "Débutant",
    resume: "Boulons, rivets, équerres et goussets : on peut faire des structures métal solides sans poste à souder.",
    etapes: ["Boulonnage : percer les 2 pièces ensemble, boulons classe 8.8 + écrous frein ; goussets (plaques triangulaires) aux angles pour la rigidité.", "Rivets aveugles (pince à riveter) pour la tôle et les profilés fins ; rivets pleins à chaud pour l'aspect « fer forgé ».", "Raccords de tubes du commerce (type Kee Klamp) : étagères, garde-corps, pieds de table démontables.", "Colle structurale époxy / méthacrylate pour des pièces peu chargées (déco)."], liens: ["pieds_tube", "consoles_metal"] });
  add({ cat: "Métal", id: "m_decoupe", titre: "Découper le métal : disqueuse, scie, plasma", mots: "decouper metal disqueuse scie a ruban plasma decoupe motif tole", niveau: "Débutant",
    resume: "Couper droit, découper des formes dans la tôle, ajourer des motifs.",
    etapes: ["Droit : scie à ruban métal (propre, sans étincelles) ou disqueuse disque 1 mm guidée par une cornière bridée.", "Formes dans la tôle fine : grignoteuse, cisaille, scie sauteuse lame métal.", "Plasma : découpe rapide de tôle jusqu'à 10–15 mm, formes libres avec un gabarit en contreplaqué ; motifs ajourés (gabarits de la section Déco en SVG).", "Ébavurer chaque coupe (lime, disque à lamelles)."], securite: ["Lunettes + visière, gants, protection auditive ; étincelles loin de tout inflammable."] });
  // savoir-faire généraux
  add({ cat: "Techniques", id: "t_mesurer", titre: "Mesurer, tracer, mettre d'équerre", mots: "mesurer tracer equerre 3 4 5 diagonales niveau fil a plomb trusquin report cotes", niveau: "Débutant",
    resume: "Les gestes de base qui font la différence entre un meuble qui boite et un meuble juste.",
    etapes: ["Mesurer une fois, reporter avec un trusquin ou une butée plutôt que de remesurer à chaque pièce.", "Tracer au cutter ou au crayon fin, toujours du même côté du mètre ; scier dans la chute, le trait reste sur la pièce.", "Équerre d'un grand cadre : diagonales égales ; règle du 3-4-5 (3 m / 4 m / 5 m, ou 30/40/50 cm) pour une terrasse ou une pergola.", "Pièces identiques : les couper ensemble ou avec une butée ; marquer chaque pièce (triangle de menuisier sur l'assemblage).", "Niveau et aplomb : niveau à bulle long, fil à plomb, laser pour les grandes longueurs."], liens: ["equerres_serrage"] });
  add({ cat: "Techniques", id: "t_acheter_bois", titre: "Acheter son bois : sections, cubage, scierie, prix", mots: "acheter bois scierie cubage m3 prix sections planches avive brut negoce", niveau: "Débutant",
    resume: "Comprendre les sections vendues, calculer un volume, acheter en scierie (moins cher, plus beau).",
    etapes: ["Cubage : longueur × largeur × épaisseur en mètres (une planche 2,5 m × 0,15 × 0,027 = 0,01 m³). Le bois brut se vend au m³ (chêne 1 200–2 500 €/m³, douglas 500–800 €/m³).", "Raboté (GSB, négoce) : prêt à l'emploi, plus cher ; brut de scierie : à corroyer (dégauchisseuse) mais 2 à 3 fois moins cher.", "Prévoir 15–20 % de perte (défauts, coupes) et commander quelques pièces en plus.", "Bois de scierie : demander sec à l'air (et depuis combien de temps) ou séché séchoir ; vérifier l'humidité.", "L'appli calcule la liste de courses ; dans « Stock », ajoute ton propre bois pour que les plans s'y adaptent."], liens: [] });
  add({ cat: "Techniques", id: "t_collage", titre: "Colles et collage : quelle colle, comment serrer", mots: "colle collage vinylique d3 d4 polyurethane epoxy cyanoacrylate colle chaude serrage temps", niveau: "Débutant",
    resume: "Choisir la bonne colle et réussir un collage plus solide que le bois.", html: "COLLES",
    etapes: ["Surfaces fraîchement usinées, ajustées sans jour : la colle ne comble pas les vides (sauf époxy).", "Encoller les deux faces en couche fine, serrer juste assez pour qu'un fin cordon perle ; trop serrer assèche le joint.", "Serre-joints alternés dessus/dessous (plateaux), cales pour protéger le bois ; essuyer le surplus à l'éponge humide ou le gratter à demi-sec.", "Temps : 30–60 min de serrage, 24 h avant usinage ou charge."] });
  add({ cat: "Techniques", id: "t_reparer", titre: "Réparer un meuble : chaise branlante, tiroir, trous, fissures", mots: "reparer meuble chaise branlante tiroir coince trou fissure pied casse recoller vermoulu", niveau: "Débutant",
    resume: "Les réparations les plus courantes, avant de jeter ou de racheter.",
    etapes: ["Chaise branlante : démonter l'assemblage, gratter la vieille colle, recoller à la colle vinylique (ou colle d'os pour un meuble ancien), serrer à la sangle 24 h.", "Tenon trop lâche : coller un placage ou une fine lamelle sur le tenon, ou injecter de l'époxy.", "Tiroir qui frotte : poncer / cirer les coulisses (paraffine) ; coulisse usée : coller une baguette neuve.", "Trou de vis arraché : tourillon collé puis repercer, ou allumettes + colle.", "Fissure : époxy teintée ou papillon (clé en queue d'aronde) incrusté en travers.", "Bois vermoulu : traitement insecticide en injection, puis durcisseur ; pièce fragilisée : la remplacer."] });
  add({ cat: "Techniques", id: "t_renover", titre: "Rénover / décaper un meuble ancien", mots: "renover decaper meuble ancien vernis peinture cire restaurer relooker", niveau: "Débutant",
    resume: "Décaper, reprendre et finir un meuble ancien ou de brocante, ou le relooker.",
    etapes: ["Identifier la finition : cire (part à l'alcool), vernis (décapant), peinture (décapant ou décapeur thermique).", "Décapant gel au pinceau, laine d'acier dans le sens du fil, rincer comme indiqué ; décaper dehors.", "Réparer (fiche « Réparer un meuble »), poncer léger (on garde la patine).", "Finition : cire teintée, huile, ou peinture (sous-couche d'accroche, peinture à la craie, vernis de protection)."],
    securite: ["Ancienne peinture au plomb possible (avant 1949) : pas de ponçage à sec, décapant chimique, masque FFP3."] });
  add({ cat: "Techniques", id: "t_affutage", titre: "Affûter ciseaux, fers de rabot, couteaux", mots: "affutage affuter ciseau rabot fer pierre a eau diamant guide angle morfil cuir", niveau: "Intermédiaire",
    resume: "Un outil qui coupe vraiment : pierres, angles, guide d'affûtage et démorfilage.",
    etapes: ["Dresser le dos du ciseau / du fer sur une pierre plane (seulement les 2 premiers cm) : c'est la moitié de l'affûtage.", "Biseau à 25°, micro-biseau à 30° ; guide d'affûtage pour garder l'angle.", "Progression : pierre 1 000 → 4 000 → 8 000 (ou diamant), jusqu'à sentir un morfil régulier ; l'enlever sur le dos.", "Finir au cuir chargé de pâte à polir ; test : le tranchant coupe une feuille de papier proprement.", "Gouges de tour : voir la fiche « Gouges et outils de tournage » (meule + support)."] });
  add({ cat: "Techniques", id: "t_securite", titre: "Sécurité à l'atelier", mots: "securite atelier epi lunettes poussiere masque bruit machine premiers secours incendie", niveau: "Débutant",
    resume: "Les règles qui évitent 95 % des accidents d'atelier.",
    etapes: ["EPI : lunettes à chaque coupe, protection auditive (> 85 dB : scies, défonceuse, raboteuse), masque FFP2/FFP3 au ponçage (poussières fines cancérogènes, chêne et hêtre en particulier).", "Machines : protections en place, poussoirs, jamais de gants près d'une lame qui tourne, pas de manches flottantes ni de cheveux libres.", "Débrancher pour changer une lame ou une fraise ; laisser la machine s'arrêter.", "Aspiration à la source + aération ; ranger et balayer : on trébuche sur les chutes.", "Extincteur (poudre ABC) près de la porte, trousse de secours, téléphone à portée ; ne pas travailler fatigué ni pressé."] });
  add({ cat: "Techniques", id: "t_organiser", titre: "Organiser un petit atelier", mots: "organiser atelier garage petit espace rangement etabli eclairage electricite mobile", niveau: "Débutant",
    resume: "Faire tenir un atelier efficace dans un garage ou une cave : flux, rangements muraux, machines mobiles.",
    etapes: ["Flux : stockage du bois → débit → établi → assemblage → finition (zone propre, loin de la poussière).", "Murs : panneau à tasseaux biseautés pour les outils, râtelier à planches, armoire murale ; le sol reste libre.", "Machines sur roulettes (desserte de scie à onglets, chariot à panneaux) : on les sort quand on s'en sert.", "Éclairage puissant et sans ombre (réglettes LED 4 000–5 000 K), prises en hauteur sur plusieurs circuits.", "Établi solide au centre, accessible des 4 côtés si possible."], liens: ["panneau_outils", "ratelier_planches", "chariot_panneaux", "armoire_atelier_murale", "table_atelier_scie", "etabli_commerce"] });
  add({ cat: "Techniques", id: "t_vieillir", titre: "Vieillir, patiner, teinter le bois", mots: "vieillir patiner teinter bois brosse metallique vinaigre ferreux brou de noix chaulage brule effet ancien", niveau: "Débutant",
    resume: "Donner un aspect ancien, flotté ou grisé à du bois neuf, avec des produits simples.",
    etapes: ["Bois flotté / brossé : brosse métallique (ou brosse nylon sur perceuse) dans le sens du fil : le bois tendre part, les veines ressortent.", "Gris vieilli : vinaigre + laine d'acier (macérée 48 h) : réagit avec les tanins (très fort sur le chêne ; sur le pin, passer d'abord un thé noir).", "Brou de noix, café, thé : teintes chaudes naturelles.", "Chaulage : pâte blanche dans les pores brossés, essuyer, cire.", "Bois brûlé (shou sugi ban) : chalumeau, brosser, huiler.", "Toujours essayer sur une chute du même bois."] });
  add({ cat: "Techniques", id: "t_electricite", titre: "Électrifier un objet : lampe, LED, prise", mots: "electricite lampe cabler douille interrupteur led ruban transformateur securite", niveau: "Débutant",
    resume: "Câbler une lampe ou intégrer un ruban LED dans un meuble, en sécurité.",
    etapes: ["Lampe : kit luminaire complet (câble, interrupteur, fiche, douille) ; passe-câble et arrêt de traction (nœud ou serre-câble) obligatoire.", "Phase et neutre selon la notice de la douille, terre si l'objet a des pièces métalliques.", "LED basse tension (12/24 V) : ruban + profilé alu (dissipe la chaleur et diffuse), alimentation hors du bois et ventilée.", "Toujours des ampoules LED dans les luminaires en bois (peu de chaleur).", "Tout ce qui se raccorde au réseau de la maison : par un électricien (NF C 15-100)."] , liens: ["lampe_lattes", "station_charge"] });
  add({ cat: "Tournage", id: "t_bol_naturel", titre: "Bol à bord naturel (écorce conservée)", mots: "bol bord naturel ecorce natural edge tournage bois vert branche", niveau: "Avancé",
    resume: "Le bord du bol suit la forme de l'écorce : spectaculaire, à tourner de préférence en bois vert.",
    etapes: ["Demi-bûche de bois vert, écorce vers la contre-pointe ; fixer entre un entraîneur et la contre-pointe, les 2 « oreilles » de niveau.", "Tourner l'extérieur et un tenon, à vitesse basse (la pièce est déséquilibrée).", "Creuser à la gouge à bol, épaisseur régulière de 5–8 mm jusqu'en bas ; les pointes du bord passent dans le vide : coupes légères, outil appuyé.", "Coller l'écorce à la cyano si elle se décolle ; séchage lent (déformation voulue)."], securite: ["Ne jamais se mettre dans l'axe : un bout d'écorce peut partir."] });
  add({ cat: "Tournage", id: "t_segmente", titre: "Tournage segmenté (bols en anneaux collés)", mots: "tournage segmente anneaux segments colles bol motif couleurs bois", niveau: "Avancé",
    resume: "Des anneaux de segments collés et empilés, de plusieurs essences : motifs géométriques impossibles en bois massif.",
    etapes: ["Calcul : 12 segments par anneau = angle de coupe 15° ; longueur du segment = 2 × rayon extérieur × tan(15°).", "Couper les segments au traîneau à onglets avec une butée (précision au 1/10 de degré), poncer sur un disque si besoin.", "Coller chaque anneau à plat (sangle), dresser les faces au tour ou au disque.", "Empiler les anneaux décalés d'un demi-segment, colle et serrage, puis tourner comme un bol."], liens: ["traineau_scie"] });
  // tableau des colles
  if (G.MACHINES) G.MACHINES.HTML.COLLES = () => `<h3>Quelle colle ?</h3><div class="tw"><table><tr><th>Colle</th><th>Pour</th><th>À savoir</th></tr>${[["Vinylique D2", "Meubles d'intérieur", "La plus courante, 20–30 min de serrage."], ["Vinylique D3", "Pièces humides (cuisine, salle de bain, abri)", "Résiste aux projections d'eau."], ["Vinylique D4 / polyuréthane (PU)", "Extérieur", "La PU mousse et comble un peu ; gants."], ["Époxy", "Bois gras, métal + bois, jeux à combler, incrustations", "Résistante à tout, se teinte, temps de prise variable."], ["Cyanoacrylate", "Petites réparations, tournage (fissures, écorce)", "Prise en secondes, cassante."], ["Colle d'os / de peau (à chaud)", "Restauration de meubles anciens", "Réversible à la chaleur et à l'eau."], ["Colle chaude (pistolet)", "Gabarits, maquettes, fixations provisoires", "Pas structurelle."], ["Colle néoprène (contact)", "Stratifié, placage, cuir", "Encoller les 2 faces, attendre, presser."]].map((r) => `<tr><td><b>${r[0]}</b></td><td>${r[1]}</td><td>${r[2]}</td></tr>`).join("")}</table></div>`;

  // nouvelles machines
  if (G.MACHINES) { const L = G.MACHINES.LIST, Mm = G.MACHINES.M; [["touret", "Touret à meuler / affûteuse", "Affûtage & métal", "Affûter gouges et ciseaux, ébavurer."], ["pierres", "Pierres à affûter + guide", "Affûtage & métal", "Tranchant de rasoir sur ciseaux et fers."], ["scie_metal", "Scie à ruban métal / tronçonneuse métal", "Métal", "Coupes droites propres du métal."], ["plasma", "Découpeur plasma", "Métal", "Découper la tôle selon un gabarit."], ["tarauds", "Tarauds et filières", "Métal", "Filetages et pas de vis."], ["cintreuse", "Cintreuse / gabarits de cintrage", "Métal", "Cintrer rond, fer plat et tube."], ["chalumeau", "Chalumeau (MAPP / oxy)", "Métal", "Chauffer pour plier, braser, bois brûlé."]].forEach((m) => { if (!Mm[m[0]]) { L.push(m); Mm[m[0]] = { id: m[0], nom: m[1], groupe: m[2], desc: m[3] }; } }); G.MACHINES.GROUPES.splice(0, G.MACHINES.GROUPES.length, ...new Set(L.map((m) => m[2]))); }
  G.VAGUE4 = { NEW };
})(window);
