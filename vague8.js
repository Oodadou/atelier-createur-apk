/* Vague 8 : vélo, cuisine d'extérieur en métal, petits chariots. */
(function (G) {
  "use strict";
  const C = G.COMMERCE, GEN = C.GEN, box = C.lib.box;
  const { K, pBois, pPan, DIM, NB, BOIS_EXT, BOIS_ALL, lattes, R } = C.lib;
  C.ST.TOLE3 = C.ST.TOLE3 || { label: "Tôle acier 3 mm 1000×2000", panneau: true, L: 2000, W: 1000, ep: 3, mat: "metal", rayon: "Négoce métaux / métallier", prix: 95 };
  const NEW = [], addN = (id, d) => { if (!GEN[id]) { GEN[id] = Object.assign({ noFix: true }, d); NEW.push(id); } };
  const M = (k, nom, st, x, y, z, dx, dy, dz) => k.add(nom, st, x, y, z, dx, dy, dz);
  const deco = (nom, x, y, z, dx, dy, dz, mat) => Object.assign(box(nom, x, y, z, dx, dy, dz, mat || "metal"), { deco: true });
  addN("pied_reparation_velo", {
    titre: "Pied d'atelier pour réparer son vélo", cat: "Métal", mots: "pied atelier velo reparation support pince mecanique entretien",
    resume: "Base en croix, mât en tube 40 et bras avec pince garnie : le vélo à hauteur de travail, roues libres.",
    params: [DIM("H", "Hauteur de la pince", 1000, 1500, 1250)],
    build(p) { const k = K(p); M(k, "Pied en croix (tube 40)", "TU40", 0, 330, 0, 700, 40, 40); M(k, "Pied en croix (tube 40)", "TU40", 330, 0, 40, 40, 700, 40); M(k, "Mât (tube 40)", "TU40", 330, 330, 80, 40, 40, p.H - 80); M(k, "Bras (tube 30)", "TU30", 330, 330, p.H, 350, 30, 30); k.b.push(deco("Pince (mâchoires garnies de caoutchouc)", 650, 310, p.H - 40, 80, 70, 100)); return k.b; },
    montage: () => [["Base + mât", ["Pied en croix (tube 40)", "Mât (tube 40)"]], ["Bras", ["Bras (tube 30)"]]],
    autresFourn: () => [["Pince : serre-joint rapide ou étau de tige de selle (garni de caoutchouc)", 1], ["Plateau porte-outils (option)", 1]],
    quinc: () => [["Embouts / patins", 4], ["Boulon M10 + manette de serrage (rotation du bras)", 1]],
    etapes: () => ["Base en croix soudée (ou boulonnée par une platine), mât soudé d'équerre, gousset à la base.", "Bras pivotant sur le mât (manchon + manette) : on tourne le vélo pour travailler des deux côtés.", "Serrer le vélo par la tige de selle, jamais par le tube du cadre (surtout en carbone ou alu fin)."], machines: ["disqueuse", "poste_souder"] });
  addN("caisse_cargo", {
    titre: "Caisse de vélo cargo / de triporteur (enfants, courses)", cat: "Van & tiny house", mots: "velo cargo caisse triporteur biporteur enfants banc courses bois",
    resume: "Caisse en contreplaqué avec banc et dossier rembourrés pour 2 enfants, ou caisse de courses simple ; fixée sur le plateau du vélo.",
    params: [DIM("L", "Longueur", 500, 900, 700), DIM("l", "Largeur", 400, 700, 550), DIM("H", "Hauteur", 300, 550, 450), sel2("banc", "Banc enfants", [["oui", "Oui (2 enfants, ceintures)"], ["non", "Non (courses)"]], "oui"), pPan("CP18")],
    build(p) { const k = K(Object.assign({}, p, { ep: 12 })), e = k.pe, { L, l, H } = p; k.pa("Fond (percé de trous d'évacuation)", 0, 0, 0, L, l, e); [0, l - e].forEach((y) => k.pa("Côté", 0, y, e, L, e, H)); [0, L - e].forEach((x) => k.pa("Face avant / arrière", x, e, e, e, l - 2 * e, H)); if (p.banc === "oui") { k.pa("Banc", L - 250, e, R(H * 0.55), 250 - e, l - 2 * e, e); k.pa("Coffre sous le banc (devant)", L - 250, e, e, e, l - 2 * e, R(H * 0.55) - e); } return k.b; },
    montage: () => [["Caisse", ["Fond (percé de trous d'évacuation)", "Côté", "Face avant / arrière"]], ["Banc", ["Banc", "Coffre sous le banc (devant)"]]],
    autresFourn: (p) => [["Contreplaqué marine / CTBX 12 mm (léger et résistant à l'eau)", "voir plan de découpe"], ...(p.banc === "oui" ? [["Ceintures harnais (2) fixées dans la structure", 2], ["Coussins mousse + housse imperméable", 2]] : []), ["Bâche / capote de pluie (option)", 1]],
    quinc: () => [["Vis inox 4×30 + colle PU", 60], ["Boulons M6 inox (fixation sur le plateau du vélo)", 6], ["Protections d'angles alu", 4]],
    etapes: () => ["Mesurer le plateau du vélo et ses points de fixation ; poids total en charge à respecter (voir le fabricant).", "Angles collés-vissés, chants arrondis ; trous d'évacuation au fond ; vernis marin ou peinture.", "Transport d'enfants : ceintures fixées dans la structure (pas seulement dans le contreplaqué), casque, respect des règles du constructeur du vélo."] });
  function sel2(id, label, options, def) { return { id, label, type: "select", options, def }; }
  addN("plancha_metal", {
    titre: "Plancha / barbecue en tôle épaisse sur chariot", cat: "Métal", ext: true, mots: "plancha barbecue tole epaisse chariot gaz bruleur cuisine exterieure metal",
    resume: "Plaque de cuisson en tôle d'acier de 6–8 mm sur un chariot en tube, brûleurs gaz du commerce dessous, tablettes latérales.",
    params: [DIM("L", "Longueur de plaque", 400, 900, 600), DIM("l", "Largeur de plaque", 300, 500, 400), DIM("H", "Hauteur de travail", 850, 950, 900)],
    build(p) { const k = K(p), { L, l, H } = p, W = L + 600; [[0, 0], [W - 40, 0], [0, l - 40], [W - 40, l - 40]].forEach(([x, y]) => M(k, "Pied (tube 40)", "TU40", x, y, 0, 40, 40, H - 40)); [0, l - 40].forEach((y) => { M(k, "Ceinture (tube 40)", "TU40", 0, y, H - 80, W, 40, 40); M(k, "Cadre bas (tube 40)", "TU40", 0, y, 200, W, 40, 40); }); [0, W - 40].forEach((x) => M(k, "Ceinture (tube 40)", "TU40", x, 40, H - 80, 40, l - 80, 40));
      M(k, "Plaque de cuisson (tôle 5–8 mm)", "TOLE5", 300, 0, H - 40, L, l, 6); M(k, "Caisson foyer (tôle 1,5)", "TOLE", 300, 0, H - 260, L, l, 2); M(k, "Tablette latérale (tôle)", "TOLE", 0, 0, H - 40, 300, l, 2); M(k, "Tablette latérale (tôle)", "TOLE", 300 + L, 0, H - 40, 300, l, 2); M(k, "Étagère basse (tôle)", "TOLE", 0, 0, 240, W, l, 2); return k.b; },
    montage: () => [["Chariot", ["Pied (tube 40)", "Ceinture (tube 40)", "Cadre bas (tube 40)"]], ["Foyer + plaque", ["Caisson foyer (tôle 1,5)", "Plaque de cuisson (tôle 5–8 mm)"]], ["Tablettes", ["Tablette latérale (tôle)", "Étagère basse (tôle)"]]],
    autresFourn: () => [["Brûleurs gaz pour plancha (kit avec rampe, robinets, allumage piezo, thermocouples)", "2–3"], ["Détendeur + flexible gaz homologués", 1], ["Rebord / goulotte de récupération des graisses + bac", 1], ["Roues (2) + poignée", 1]],
    quinc: () => [["Vis inox / boulons M6", 20]],
    etapes: () => ["Plaque en acier noir épais (6–8 mm) : chauffe uniformément et ne se déforme pas ; JAMAIS d'acier galvanisé.", "Brûleurs, robinets, sécurité thermocouple : kit du commerce homologué, raccordement gaz vérifié à l'eau savonneuse.", "Culotter la plaque comme une poêle (huile + chauffe à vide).", "Caisson foyer ventilé (trous en bas et en haut) : un brûleur a besoin d'air."], machines: ["disqueuse", "poste_souder"] });
  addN("brasero_cube", {
    titre: "Brasero cube en tôle (foyer de jardin)", cat: "Métal", ext: true, mots: "brasero cube tole acier corten foyer feu jardin decoupe motif",
    resume: "Cube de tôle d'acier 3 mm soudé, faces ajourées d'un motif (gabarits Déco) ; grille au fond pour l'air.",
    params: [DIM("c", "Côté", 400, 800, 600), DIM("H", "Hauteur", 300, 600, 400)],
    build(p) { const k = K(p), { c, H } = p; [[0, 0, c, 3], [0, c - 3, c, 3]].forEach(([x, y, dx, dy]) => M(k, "Face (tôle 3 mm, motif découpé)", "TOLE3", x, y, 60, dx, dy, H)); [0, c - 3].forEach((x) => M(k, "Face (tôle 3 mm, motif découpé)", "TOLE3", x, 3, 60, 3, c - 6, H)); M(k, "Fond (tôle 3 mm)", "TOLE3", 0, 0, 60, c, c, 3); M(k, "Grille de fond (rond Ø 12)", "RD12", 20, 20, 140, c - 40, 12, 12); [[0, 0], [c - 40, 0], [0, c - 40], [c - 40, c - 40]].forEach(([x, y]) => M(k, "Pied (cornière)", "CORN40", x, y, 0, 40, 40, 60)); return k.b; },
    montage: () => [["Faces + fond", ["Face (tôle 3 mm, motif découpé)", "Fond (tôle 3 mm)"]], ["Grille + pieds", ["Grille de fond (rond Ø 12)", "Pied (cornière)"]]],
    autresFourn: () => [["Tôle acier 3 mm (ou acier Corten pour la patine rouille stable) — découpe laser/plasma chez un métallier conseillée", 1], ["Peinture haute température (option)", 1]],
    quinc: () => [],
    etapes: () => ["Motif : gabarit SVG de la section Déco (panneau ajouré, silhouette) découpé au plasma, au laser chez un métallier, ou à la disqueuse pour des formes simples.", "Souder les 4 faces et le fond, trous d'aération en bas.", "Tôle 3 mm minimum (une tôle fine se déforme et perce au feu) ; posé sur un sol minéral, loin des haies."], machines: ["disqueuse", "poste_souder"] });
  addN("chariot_plateau", {
    titre: "Plateau à roulettes (chariot de déménagement / de plantes)", cat: "Atelier", mots: "plateau roulettes chariot demenagement plantes pots lourds deplacer diable",
    resume: "Cadre en tasseaux et plateau, 4 roulettes pivotantes : déplacer pots, meubles, machines.",
    params: [DIM("L", "Longueur", 300, 1000, 600), DIM("l", "Largeur", 300, 700, 400), NB("ch", "Charge par roulette (kg)", 25, 150, 50), pBois("pin", BOIS_ALL)],
    build(p) { const k = K(p), { L, l } = p; [0, l - 45].forEach((y) => k.ta("Cadre long", 0, y, 0, L, 45, 45)); [0, L - 45].forEach((x) => k.ta("Cadre court", x, 45, 0, 45, l - 90, 45)); lattes(l, k.w, 0).forEach((s) => k.pl("Plateau", 0, s.pos, 45, L, s.w, k.e)); return k.b; },
    montage: () => [["Cadre", ["Cadre long", "Cadre court"]], ["Plateau", ["Plateau"]]],
    quinc: (p) => [[`Roulettes pivotantes ${p.ch} kg chacune (2 à frein)`, 4], ["Vis 5×40 (roulettes)", 16], ["Vis 4×40 + colle", 20]],
    etapes: (p) => [`Charge totale ≈ ${3 * p.ch} kg (on compte 3 roulettes porteuses sur 4 en cas de sol irrégulier).`, "Roulettes vissées sous les angles du cadre ; rebord (tasseau) si on y pose des pots."] });
  const FI = G.FICHES || [], add = (o) => FI.push(Object.assign({ niveau: "", temps: "", cout: "", materiel: [], outils: [], securite: [], astuce: "", liens: [] }, o));
  add({ cat: "Jardin", id: "x_barbecue_briques", titre: "Barbecue / cuisine d'extérieur en briques", mots: "barbecue briques maconne cuisine exterieure plan de travail foyer grille", niveau: "Intermédiaire",
    resume: "Un barbecue maçonné avec foyer, grille réglable en hauteur et plan de travail, sur une dalle béton.",
    etapes: ["Dalle béton armée de 10–12 cm sur hérisson, de niveau.", "Briques pleines ou parpaings habillés ; briques réfractaires pour le foyer (contact direct du feu).", "Réserver des appuis (briques en saillie ou cornières scellées) à 2–3 hauteurs pour la grille et le bac à braise.", "Plan de travail : dalle béton coulée (fiche Béton) ou pierre ; tablettes en bois loin du foyer.", "Grille et bac en acier noir ou inox (modèle « Grille de barbecue »)."], liens: ["grille_barbecue", "plancha_metal", "meuble_cuisine_ext"] });
  NEW.forEach((id) => { const ps = GEN[id].params, i = ps.findIndex((d) => d.id === "panneau"); if (i >= 0 && !ps.some((d) => d.id === "ep")) ps.splice(i + 1, 0, C.lib.pEp()); const j = ps.findIndex((d) => d.id === "bois"); if (j >= 0 && !ps.some((d) => d.id === "essence")) ps.splice(j + 1, 0, ...C.lib.pLibre()); });
  G.VAGUE8 = { NEW };
})(window);
