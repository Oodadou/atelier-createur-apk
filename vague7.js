/* Vague 7 : garage, sport, mobilier extérieur métal + bois, maquettes. */
(function (G) {
  "use strict";
  const C = G.COMMERCE, GEN = C.GEN, F = C.FAM, box = C.lib.box;
  const { K, pBois, DIM, NB, BOIS_EXT, BOIS_ALL, lattes, R } = C.lib;
  const NEW = [], addN = (id, d) => { if (!GEN[id]) { GEN[id] = Object.assign({ noFix: true }, d); NEW.push(id); } };
  const M = (k, nom, st, x, y, z, dx, dy, dz) => k.add(nom, st, x, y, z, dx, dy, dz);
  const tab = (k, nom, x, y, z, dx, dy, e) => lattes(dy, k.w, 0).forEach((s) => k.pl(nom, x, y + s.pos, z, dx, s.w, e == null ? k.e : e));
  [["support_pneus", { titre: "Support mural pour pneus / roues", cat: "Atelier", mots: "pneus roues support mural garage rangement ete hiver", resume: "Deux bras porteurs longs sur une planche murale : 4 roues rangées au-dessus du sol.", p: { L: [600, 1400, 900], nb: [2, 3, 2] }, fix: { bras: 550, brasNom: "Bras porteur (carrelet, incliné de 5° vers le haut)" }, bois: "pin", etapes: ["Fixer dans un mur porteur (chevilles 8 mm) : 4 roues = 40 à 100 kg.", "Bras encastrés à mi-bois dans la planche, légèrement relevés."] }],
    ["support_paddle", { titre: "Support mural kayak / paddle / planches", cat: "Rangement", mots: "kayak paddle surf planche support mural garage sangle", resume: "Deux consoles à berceau garni de mousse, sangle de maintien.", p: { L: [300, 600, 400], nb: [2, 2, 2] }, fix: { bras: 450, brasNom: "Berceau (garni de mousse)" }, bois: "pin", quinc: () => [["Mousse / tube isolant (garniture)", "1 m"], ["Sangle à boucle", 2]] }],
  ].forEach(([id, cfg]) => { if (!GEN[id]) { GEN[id] = Object.assign(F.murale(cfg), { noFix: true }); NEW.push(id); } });
  [["etagere_peintures", { titre: "Étagère à pots de peinture et produits", cat: "Atelier", mots: "etagere pots peinture produits chimiques bombes garage atelier", resume: "Étagère peu profonde avec rebords : tous les pots visibles, étiquette devant.", p: { L: [600, 1500, 1000], H: [800, 2000, 1500], P: [150, 300, 220], n: [3, 7, 5] }, charge: "lourde", etapes: ["Rebord de 30 mm à l'avant de chaque tablette (les pots ne tombent pas).", "Produits inflammables : à l'écart des sources de chaleur ; produits dangereux hors de portée des enfants (étagère haute ou armoire fermée)."] }]]
    .forEach(([id, cfg]) => { if (!GEN[id]) { GEN[id] = F.etagere(cfg); NEW.push(id); } });
  addN("plateforme_garage", {
    titre: "Plateforme de rangement suspendue (au-dessus de la porte de garage)", cat: "Atelier", mots: "plateforme suspendue plafond garage rangement hauteur caisses porte de garage",
    resume: "Cadre en tasseaux suspendu au plafond (ou sur consoles murales) avec plancher : on y range les caisses saisonnières hors de portée.",
    params: [DIM("L", "Longueur", 1000, 2500, 1800), DIM("l", "Profondeur", 500, 1200, 800), DIM("h", "Hauteur des suspentes", 300, 800, 500), pBois("pin", BOIS_ALL)],
    build(p) { const k = K(p), { L, l, h } = p; [0, l - 45].forEach((y) => k.ca("Longeron", 0, y, 0, L, 45, 70)); for (let x = 0; x < L; x += 600) k.ta("Traverse", Math.min(x, L - 45), 45, 25, 45, l - 90, 45); tab(k, "Plancher (lames)", 0, 0, 70, L, l); [[0, 0], [L - 45, 0], [0, l - 45], [L - 45, l - 45]].forEach(([x, y]) => k.ta("Suspente (tige filetée ou tasseau vissé au plafond)", x, y, 70 + k.e, 45, 45, h)); return k.b; },
    montage: () => [["Cadre", ["Longeron", "Traverse"]], ["Plancher", ["Plancher (lames)"]], ["Suspentes", ["Suspente (tige filetée ou tasseau vissé au plafond)"]]],
    quinc: () => [["Tiges filetées M10 + ancrages plafond (ou équerres renforcées)", 4], ["Vis 5×60", 60]],
    etapes: (p) => ["Ancrer dans la charpente / la dalle (chevilles chimiques ou tiges dans les solives), jamais dans le placo seul.", "Garder le passage de la porte de garage et de son moteur.", "Charge limitée (≈ 100 kg) : objets légers et volumineux."] });
  addN("banc_metal_bois", {
    titre: "Banc à piètement acier et assise bois", cat: "Métal", ext: true, mots: "banc metal bois tube acier industriel jardin terrasse entree assise lames",
    resume: "Deux cadres en tube 40 × 40 soudés et une assise en lames ou en planche épaisse : banc d'entrée, de terrasse ou de table.",
    params: [DIM("L", "Longueur", 800, 2200, 1400), DIM("P", "Profondeur", 300, 450, 350), DIM("H", "Hauteur", 400, 480, 450), pBois("douglas", BOIS_EXT.concat(["chene"]))],
    build(p) { const k = K(p), { L, P, H } = p, z = H - k.e; const nb = Math.max(2, Math.ceil((L - 200) / 900) + 1); Array.from({ length: nb }, (_, i) => R(80 + i * (L - 200) / (nb - 1))).forEach((x) => { M(k, "Montant (tube 40)", "TU40", x, 0, 0, 40, 40, z - 40); M(k, "Montant (tube 40)", "TU40", x, P - 40, 0, 40, 40, z - 40); M(k, "Traverse haute (tube 40)", "TU40", x, 0, z - 40, 40, P, 40); M(k, "Traverse au sol (tube 40)", "TU40", x, 40, 0, 40, P - 80, 40); }); if (L > 1600) M(k, "Longeron (tube 40)", "TU40", 120, R(P / 2 - 20), z - 40, L - 240, 40, 40); lattes(P, k.w, 6).forEach((s) => k.pl("Lame d'assise", 0, s.pos, z, L, s.w, k.e)); return k.b; },
    montage: () => [["Piètement soudé", ["Montant (tube 40)", "Traverse haute (tube 40)", "Traverse au sol (tube 40)", "Longeron (tube 40)"]], ["Assise", ["Lame d'assise"]]],
    quinc: () => [["Vis inox 5×40 par l'intérieur du tube (trous oblongs)", 12], ["Embouts / patins", 4]],
    etapes: () => ["Cadres soudés à plat (diagonales), meulés, peinture antirouille + laque (ou thermolaquage).", "Assise vissée par-dessous à travers des trous oblongs (le bois travaille).", "Sans soudure : piètement du commerce (pieds de banc en acier) et même assise."], machines: ["disqueuse", "poste_souder"] });
  addN("table_jardin_metal", {
    titre: "Table de jardin piètement acier, plateau à lames", cat: "Métal", ext: true, mots: "table jardin metal acier lames terrasse exterieur industrielle tube",
    resume: "Cadres en tube 40 × 40 (2 ou 3) et longerons, plateau en lames de douglas ou de chêne espacées.",
    params: [DIM("L", "Longueur", 1200, 2600, 1800), DIM("l", "Largeur", 700, 1000, 850), DIM("H", "Hauteur", 720, 760, 740), pBois("douglas", BOIS_EXT.concat(["chene"]))],
    build(p) { const k = K(p), { L, l, H } = p, z = H - k.e, nc = Math.max(2, Math.ceil((L - 240) / 900) + 1); for (let i = 0; i < nc; i++) { const x = R(100 + i * (L - 240) / (nc - 1)); M(k, "Montant (tube 40)", "TU40", x, 60, 0, 40, 40, z - 40); M(k, "Montant (tube 40)", "TU40", x, l - 100, 0, 40, 40, z - 40); M(k, "Traverse haute (tube 40)", "TU40", x, 60, z - 40, 40, l - 120, 40); M(k, "Traverse basse (tube 40)", "TU40", x, 100, 150, 40, l - 200, 40); } [60, l - 100].forEach((y) => M(k, "Longeron (tube 40)", "TU40", 100, y, z - 80, L - 200, 40, 40)); lattes(l, k.w, 6).forEach((s) => k.pl("Lame de plateau", 0, s.pos, z, L, s.w, k.e)); return k.b; },
    montage: () => [["Piètement", ["Montant (tube 40)", "Traverse haute (tube 40)", "Traverse basse (tube 40)", "Longeron (tube 40)"]], ["Plateau", ["Lame de plateau"]]],
    quinc: () => [["Vis inox 5×40 (trous oblongs)", 30], ["Patins réglables", 4]],
    etapes: () => ["Cadres soudés, longerons boulonnés ou soudés ; galvanisation à chaud ou thermolaquage pour l'extérieur (le plus durable).", "Lames de 27 mm espacées de 6 mm, chants arrondis ; saturateur.", "Débord du plateau de 100 mm aux bouts."], machines: ["disqueuse", "poste_souder"] });
  const FI = G.FICHES || [], add = (o) => FI.push(Object.assign({ niveau: "", temps: "", cout: "", materiel: [], outils: [], securite: [], astuce: "", liens: [] }, o));
  add({ cat: "Atelier", id: "t_garage", titre: "Organiser un garage", mots: "organiser garage rangement mural plafond velos pneus etageres zones", niveau: "Débutant",
    resume: "Murs, plafond et sol : tout ranger tout en gardant la voiture (ou l'atelier) au centre.",
    etapes: ["Zones : voiture / atelier / jardin / sport / stock saisonnier.", "Murs : rayonnages profonds au fond, panneau à tasseaux pour les outils, supports pour vélos, pneus, kayak, échelles.", "Plafond : plateforme suspendue pour le saisonnier, palan pour vélos ou coffre de toit.", "Sol libre : tout sur roulettes ou au mur ; marquer au sol la place de la voiture."],
    liens: ["etagere_garage", "panneau_outils", "plateforme_garage", "support_pneus", "support_velo", "support_paddle", "etagere_peintures", "range_outils_jardin"] });
  add({ cat: "Techniques", id: "t_maquettes", titre: "Maquettes et modélisme en bois", mots: "maquette modelisme balsa bateau avion maison miniature decoupe laser contreplaque 3 mm", niveau: "Débutant",
    resume: "Maquettes de bateaux, d'avions, de maisons ou de meubles en miniature : balsa, contreplaqué 3 mm, découpe laser.",
    etapes: ["Matériaux : balsa (léger, se coupe au cutter), tilleul, contreplaqué aviation 1–3 mm.", "Outils : cutter de précision, mini-scie, limes aiguilles, pinces, colle vinylique rapide et cyano.", "Kits en contreplaqué découpé au laser (assemblage sans colle) : un bon début ; ou dessiner ses pièces (SVG) et les faire découper au fablab.", "Maquette d'un projet du catalogue : diviser toutes les cotes par 10 (échelle 1/10) pour vérifier les proportions avant de fabriquer."] });
  NEW.forEach((id) => { const ps = GEN[id].params, j = ps.findIndex((d) => d.id === "bois"); if (j >= 0 && !ps.some((d) => d.id === "essence")) ps.splice(j + 1, 0, ...C.lib.pLibre()); });
  G.VAGUE7 = { NEW };
})(window);
