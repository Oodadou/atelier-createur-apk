/* Outils et accessoires à fabriquer pour une action précise (écraser, tamiser, couper, presser, percer…),
   + index « quel outil pour quelle action » et liens automatiques depuis les fiches. */
(function (G) {
  "use strict";
  const C = G.COMMERCE, GEN = C.GEN, box = C.lib.box, { K, pBois, pPan, DIM, NB, BOIS_INT, BOIS_EXT, BOIS_ALL, lattes, R, note } = C.lib;
  const NEW = [];
  const add = (id, d) => { if (!GEN[id]) { GEN[id] = Object.assign({ noFix: true }, d); NEW.push(id); } };
  const sel = (id, label, options, def) => ({ id, label, type: "select", options, def });
  const f1 = (v) => (Math.round(v * 10) / 10).toString();
  const svgMM = (W, H, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${f1(W)}mm" height="${f1(H)}mm" viewBox="0 0 ${f1(W)} ${f1(H)}" font-family="Helvetica, Arial, sans-serif">${body}</svg>`;
  const TXT = (x, y, t, s) => `<text x="${f1(x)}" y="${f1(y)}" font-size="${s || 6}" fill="#333">${t}</text>`;
  // planches empilées sur la hauteur (paroi plus haute qu'une planche)
  const paroi = (k, nom, x, y, z, dx, dy, h) => { for (let zz = 0; zz < h - 1; zz += k.w) { const hh = Math.min(k.w, h - zz); dx < dy ? k.pl(nom, x, y, z + zz, dx, dy, hh) : k.pl(nom, x, y, z + zz, dx, dy, hh); } };
  // plateau en planches jointives (largeur > 1 planche)
  const tab = (k, nom, x, y, z, dx, dy, e) => lattes(dy, k.w, 0).forEach((s) => k.pl(nom, x, y + s.pos, z, dx, s.w, e == null ? k.e : e));

  // ---------- 1. écrase-canettes mural ----------
  add("ecrase_canettes", {
    titre: "Écrase-canettes mural à levier", cat: "Recyclage", mots: "ecraser canettes ecrase canette compacteur aluminium recyclage levier fonte alu galette",
    resume: "Un levier, un poussoir et deux joues : la canette est aplatie en galette de 1 cm d'un seul geste. Indispensable avant la fonte de l'alu ou le tri.",
    params: [sel("can", "Format de canette", [["33", "33 cl (Ø 66 × 115 mm)"], ["50", "50 cl (Ø 66 × 168 mm)"]], "33"), DIM("Ll", "Longueur du levier", 400, 900, 600), pBois("pin", BOIS_ALL)],
    build(p) { const k = K(p), e = k.e, W = Math.max(k.w, 90), hc = p.can === "50" ? 168 : 115, zb = 2 * e, Hd = zb + hc + 60 + 90;
      k.pl("Dosseret (fixé au mur)", 0, 0, 0, W, e, Hd);
      k.pl("Socle (2 épaisseurs collées)", 0, e, 0, W, 130, e); k.pl("Socle (2 épaisseurs collées)", 0, e, e, W, 130, e);
      k.pl("Joue de guidage", -e, 0, 0, e, 140, zb + hc + 60); k.pl("Joue de guidage", W, 0, 0, e, 140, zb + hc + 60);
      k.pl("Poussoir (2 épaisseurs collées)", 3, e + 5, zb + hc + 15, W - 6, 115, e); k.pl("Poussoir (2 épaisseurs collées)", 3, e + 5, zb + hc + 15 + e, W - 6, 115, e);
      k.pl("Bielle", 5, e + 40, zb + hc + 15 + 2 * e, e, 45, 90 - 2 * e); k.pl("Bielle", W - 5 - e, e + 40, zb + hc + 15 + 2 * e, e, 45, 90 - 2 * e);
      k.ta("Chape du pivot", R(W / 2 - 22), e, Hd - 45, 45, 45, 45);
      k.ta("Levier", R(W / 2 - 22), 0, Hd, 45, p.Ll, 45);
      return k.b; },
    montage: () => [["Dosseret + socle + joues", ["Dosseret (fixé au mur)", "Socle (2 épaisseurs collées)", "Joue de guidage"]], ["Poussoir + bielles", ["Poussoir (2 épaisseurs collées)", "Bielle"]], ["Pivot + levier", ["Chape du pivot", "Levier"]]],
    quinc: () => [["Boulon M8 × 80 + écrou frein (pivot du levier)", 1], ["Boulon M8 × 60 + écrou frein (bielles / levier)", 1], ["Tige filetée M8 + 2 écrous frein (bielles / poussoir)", 1], ["Rondelles M8", 8], ["Vis 5×50 + colle", 16], ["Vis + chevilles (fixation murale, à hauteur de taille)", 4]],
    etapes: (p) => ["Coller-visser le socle (2 épaisseurs) en bas du dosseret, puis les 2 joues de chaque côté : la canette doit glisser entre elles avec 5 mm de jeu.", `Le poussoir (2 épaisseurs collées) monte et descend entre les joues ; dessous, à ${p.can === "50" ? 168 : 115} + 15 mm du socle en position haute : la canette entre debout.`, "Les 2 bielles relient le poussoir au levier (boulons, écrous frein) ; le levier pivote sur la chape en haut du dosseret.", "Fixer au mur avec 4 vis + chevilles, levier à hauteur de poitrine. Un coup de levier = une galette de ≈ 10 mm.", "Variante au sol : même principe en couché, on appuie avec le pied sur une pédale (levier plus court)."],
    liens: ["f_canettes"],
  });

  // ---------- 2. tamis / cadre ----------
  add("tamis_cadre", {
    titre: "Tamis à cadre (compost, sable de moulage, papier recyclé)", cat: "Outils", mots: "tamis tamiser cribler compost terreau sable moulage fonderie papier recycle cadre couverte grillage brouette",
    resume: "Cadre en bois + grillage dont la maille dépend de l'usage : tamis à compost à poignées, tamis fin pour sable de fonderie, cadre à papier avec sa couverte, ou tamis posé sur la brouette.",
    params: [sel("type", "Usage", [["compost", "Compost / terre (maille 10–15 mm, poignées)"], ["brouette", "Compost posé sur la brouette (traverses)"], ["sable", "Sable de moulage / terreau fin (maille 2–3 mm)"], ["papier", "Cadre à papier + couverte (papier recyclé)"]], "compost"),
      DIM("L", "Longueur", 250, 1000, 600), DIM("l", "Largeur", 200, 800, 450), DIM("h", "Hauteur du cadre", 30, 150, 90), pBois("pin", BOIS_ALL)],
    build(p) { const k = K(p), e = k.e, { L, l } = p, h = p.type === "papier" ? Math.min(p.h, 40) : p.h;
      const fr = (nom, z, hh) => { k.pl(nom, 0, 0, z, L, e, hh); k.pl(nom, 0, l - e, z, L, e, hh); k.pl(nom, 0, e, z, e, l - 2 * e, hh); k.pl(nom, L - e, e, z, e, l - 2 * e, hh); };
      fr("Cadre", 0, h);
      if (p.type === "papier") fr("Couverte (cadre sans toile, posé dessus)", h + 5, h);
      if (p.type === "compost") { k.ta("Poignée", -200, R(l / 2 - 22), h - 45, 200, 45, 45); k.ta("Poignée", L, R(l / 2 - 22), h - 45, 200, 45, 45); }
      if (p.type === "brouette") { k.ta("Traverse d'appui sur la brouette", 60, -200, h, 45, l + 400, 45); k.ta("Traverse d'appui sur la brouette", L - 105, -200, h, 45, l + 400, 45); }
      if (L > 600 && p.type !== "papier") k.pl("Raidisseur sous le grillage", R(L / 2 - e / 2), e, 0, e, l - 2 * e, Math.min(40, h));
      return k.b; },
    montage: (p) => [["Cadre", ["Cadre"]], ["Grillage + finitions", ["Raidisseur sous le grillage", "Poignée", "Traverse d'appui sur la brouette", "Couverte (cadre sans toile, posé dessus)"]]],
    autresFourn: (p) => [[{ compost: "Grillage galvanisé maille 13 mm (fil 1 mm)", brouette: "Grillage galvanisé maille 13 mm (fil 1 mm)", sable: "Toile inox ou grillage maille 2–3 mm", papier: "Moustiquaire fibre de verre ou toile inox fine" }[p.type], `${p.L + 40} × ${p.l + 40} mm`]],
    quinc: (p) => [["Agrafes inox 10 mm (grillage)", 60], ["Lattes couvre-joint 20 × 10 (pincent le grillage)", `${R(2 * (p.L + p.l) / 1000 * 10) / 10} m`], ["Vis 4×40 + colle", 16]],
    etapes: (p) => ["Assembler le cadre à plat (coller-visser les angles, vérifier les diagonales).", `Tendre le grillage côté dessous : agrafer un côté, tirer fort sur le côté opposé, puis les deux autres ; recouvrir les bords de lattes couvre-joint vissées.`,
      { compost: "Poignées aux deux bouts : on secoue le tamis au-dessus d'une brouette ou d'un tas.", brouette: "Les traverses dépassent pour reposer sur les bords de la brouette : on frotte le compost à la main ou avec une planchette.", sable: "Pour le moulage : tamiser seulement la première couche (2 cm) sur le modèle ; garder le tamis au sec, ne pas l'utiliser pour autre chose.", papier: "Papier : plonger cadre + couverte posée dessus dans le bac de pâte, relever à plat, égoutter, retirer la couverte, retourner la feuille sur un tissu (« couchage »)." }[p.type], "Huile de lin ou rien (le bois du tamis vit dans l'humidité)."],
    liens: ["f_sable", "r_carton_moule", "a_toilettes"],
  });

  // ---------- 3. gabarit coupe-bouteille ----------
  add("gabarit_coupe_bouteille", {
    titre: "Gabarit coupe-bouteille (verres, vases, photophores)", cat: "Recyclage", mots: "couper bouteille verre coupe bouteille gabarit molette coupe-verre photophore vase recyclage",
    resume: "La bouteille tourne dans un V en bois contre une butée réglable ; la molette, fixe, trace un trait parfaitement circulaire.",
    params: [DIM("D", "Diamètre maxi des bouteilles", 60, 130, 95), DIM("Lb", "Longueur utile (hauteur de coupe maxi)", 150, 350, 250), pBois("pin", BOIS_ALL)],
    build(p) { const k = K(p), e = k.e, W = Math.max(k.w, R(p.D * 1.3)), g = R(p.D * 0.45), L = p.Lb + 120;
      tab(k, "Planche de base", 0, 0, 0, L, W);
      k.ta("Rail en V (chanfrein 45°)", 60, R(W / 2 - g / 2 - 45), e, L - 60, 45, 45); k.ta("Rail en V (chanfrein 45°)", 60, R(W / 2 + g / 2), e, L - 60, 45, 45);
      k.pl("Butée de fond (coulissante)", L - 60, 0, e, e, W, 110);
      k.ta("Porte-molette (bloc)", 0, R(W / 2 - 22), e, 45, 45, R(p.D * 0.75) + 45);
      return k.b; },
    montage: () => [["Base + rails en V", ["Planche de base", "Rail en V (chanfrein 45°)"]], ["Butée + porte-molette", ["Butée de fond (coulissante)", "Porte-molette (bloc)"]]],
    autresFourn: () => [["Tête de coupe-verre à molette (huile) — ou molette de kit coupe-bouteille", 1]],
    quinc: () => [["Boulon M6 + écrou papillon + rondelle (blocage de la butée dans une fente)", 1], ["Vis 4×40 + colle", 10]],
    etapes: (p) => ["Chanfreiner à 45° l'arête intérieure des deux rails : ensemble, ils forment le V où roule la bouteille.", "Visser les rails parallèles sur la base ; scier une fente au milieu de la base (côté butée) pour faire coulisser la butée, bloquée par un boulon papillon.", `Fixer la molette dans une encoche du bloc porte-molette, à la hauteur de l'axe d'une bouteille de Ø ${p.D} (réglable avec des cales).`, "Bouteille contre la butée et la molette : faire UN seul tour régulier en appuyant (pas deux).", "Choc thermique : eau bouillante / eau glacée en alternance sur le trait jusqu'à ce que ça se sépare ; poncer à l'eau sur une vitre (80 → 400)."],
    liens: ["r_bouteille_coupe", "r_lampe_bouteille"],
  });

  // ---------- 4. arrache-palette ----------
  add("arrache_palette", {
    titre: "Arrache-palette (démonteur de palettes à levier)", cat: "Outils", mots: "demonter palette arrache palette pied de biche levier recup planche clous demontage",
    resume: "Deux crochets qui passent sous la planche de chaque côté du dé et un long manche : la planche sort entière, sans fendre. Tête en tube acier soudé, manche en bois dur.",
    params: [DIM("Lm", "Longueur du manche", 900, 1500, 1100), DIM("ec", "Écartement des crochets (largeur du dé + 20)", 120, 220, 165), pBois("chene", ["chene", "pin", "douglas"])],
    build(p) { const k = K(p), { Lm, ec } = p, W = ec + 60;
      k.ca("Manche (bois dur)", 0, R(W / 2 - 35), 60, Lm, 70, 70);
      k.tu(30, "Fourreau du manche (tube 30, emboîté)", Lm - 150, R(W / 2 - 15), 80, 250, 30, 30);
      k.tu(30, "Traverse de tête", Lm + 100, 0, 80, 30, W, 30);
      k.tu(20, "Crochet (pointe aplatie)", Lm + 100, 0, 0, 220, 20, 20); k.tu(20, "Crochet (pointe aplatie)", Lm + 100, W - 20, 0, 220, 20, 20);
      k.tu(20, "Jambe de crochet", Lm + 100, 0, 20, 20, 20, 60); k.tu(20, "Jambe de crochet", Lm + 100, W - 20, 20, 20, 20, 60);
      k.tu(30, "Pivot d'appui (patin)", Lm - 30, R(W / 2 - 15), 0, 30, 30, 80);
      return k.b; },
    montage: () => [["Tête soudée", ["Traverse de tête", "Crochet (pointe aplatie)", "Jambe de crochet", "Pivot d'appui (patin)", "Fourreau du manche (tube 30, emboîté)"]], ["Manche", ["Manche (bois dur)"]]],
    quinc: () => [["Boulon M10 × 100 traversant (manche dans le fourreau)", 2], ["Fil de soudure / électrodes", 1]],
    etapes: (p) => ["Les 2 crochets en tube 20 : aplatir et chanfreiner le bout à la masse ou à la disqueuse (ils doivent glisser sous la planche).", `Souder les crochets sur la traverse de tête, écartés de ${p.ec} mm à l'intérieur (largeur du dé + 20 mm), puis le patin d'appui dessous, juste derrière : c'est le point de bascule.`, "Le fourreau (tube 30) prolonge la tête ; le manche en bois dur y entre sur 150 mm, tenu par 2 boulons traversants.", "Usage : crochets sous la planche de part et d'autre du dé, appuyer sur le manche : la planche monte avec ses clous. Couper ensuite les clous à la scie sabre.", "Sans poste à souder : faire souder la tête par un serrurier / un fablab, ou utiliser 2 grands pieds-de-biche et une cale."],
    liens: ["r_palettes"],
  });

  // ---------- 5. lombricomposteur ----------
  add("lombricomposteur", {
    titre: "Lombricomposteur à plateaux empilés", cat: "Jardinage", ext: true, mots: "lombric lombricompost vers compost cuisine dechets the de vers engrais balcon appartement",
    resume: "Bacs empilés à fond percé : les vers montent vers la nourriture fraîche, le bac du bas récupère le « thé de vers » (engrais liquide). Pour balcon, garage ou cuisine.",
    params: [DIM("L", "Longueur", 350, 700, 500), DIM("l", "Largeur", 300, 500, 400), DIM("h", "Hauteur d'un plateau", 120, 300, 200), NB("nb", "Plateaux (sans le bac à jus)", 2, 5, 3), pBois("douglas", BOIS_EXT)],
    build(p) { const k = K(p), e = k.e, { L, l, h, nb } = p, hp = 150;
      [[0, 0], [L - 45, 0], [0, l - 45], [L - 45, l - 45]].forEach(([x, y]) => k.ta("Pied", x, y, 0, 45, 45, hp));
      for (let i = 0; i <= nb; i++) { const z = hp + i * (h + 5), hh = i === 0 ? Math.min(h, 120) : h, nm = i === 0 ? "Bac à jus" : "Plateau " + i, zz = i === 0 ? z : hp + 125 + (i - 1) * (h + 5);
        paroi(k, nm + " — paroi", 0, 0, zz, L, e, hh); paroi(k, nm + " — paroi", 0, l - e, zz, L, e, hh); paroi(k, nm + " — paroi", 0, e, zz, e, l - 2 * e, hh); paroi(k, nm + " — paroi", L - e, e, zz, e, l - 2 * e, hh);
        tab(k, i === 0 ? "Fond plein (bac à jus)" : "Fond percé Ø8 tous les 3 cm", e, e, zz, L - 2 * e, l - 2 * e); }
      tab(k, "Couvercle", -10, -10, hp + 125 + nb * (h + 5), L + 20, l + 20);
      return k.b; },
    montage: (p) => [["Pieds + bac à jus", ["Pied", "Bac à jus — paroi", "Fond plein (bac à jus)"]], ["Plateaux", Array.from({ length: p.nb }, (_, i) => "Plateau " + (i + 1) + " — paroi").concat(["Fond percé Ø8 tous les 3 cm"])], ["Couvercle", ["Couvercle"]]],
    autresFourn: (p) => [["Robinet de cuve (bac à jus)", 1], ["Bâche EPDM ou film alimentaire épais (étanchéité du bac à jus)", `${p.L + 300} × ${p.l + 300} mm`], ["Vers de compost (Eisenia) — 500 g pour démarrer", 1], ["Carton brun, feuilles mortes (litière)", "—"]],
    quinc: (p) => [["Vis inox 4×40", 16 * (p.nb + 1) + 12], ["Tasseaux 20 × 20 (taquets sous chaque plateau)", `${R((p.nb) * 2 * p.l / 1000 * 10) / 10} m`], ["Grillage fin / moustiquaire (aérations)", 1]],
    etapes: (p) => ["Chaque plateau = 4 parois + un fond en planches percé de trous Ø 8 tous les 3 cm (les vers passent) ; le bac du bas a un fond plein étanché par une bâche et un robinet.", "Visser 2 taquets à l'intérieur de chaque plateau, sous le niveau du fond du suivant : les plateaux s'emboîtent sans s'écraser.", "Percer quelques aérations Ø 10 en haut des parois, couvertes de moustiquaire.", "Démarrer dans le plateau 1 : litière de carton humide + vers + un peu de déchets. Quand il est plein, poser le plateau 2 et nourrir dedans : les vers montent.", "Récolter le plateau du bas (lombricompost) tous les 2–3 mois ; « thé de vers » au robinet, à diluer au 1/10 pour arroser.", "À l'abri du soleil et du gel (15–25 °C idéal) ; pas d'agrumes, ail, oignon, viande, produits laitiers."],
    liens: ["a_poulailler"],
  });

  // ---------- 6. séchoir solaire ----------
  add("sechoir_solaire", {
    titre: "Séchoir solaire à fruits, légumes et herbes", cat: "Autonomie", ext: true, mots: "sechoir solaire deshydrateur secher fruits legumes herbes tomates sechees conservation autonomie claies",
    resume: "Un capteur vitré à fond noir chauffe l'air, qui monte à travers une armoire à claies grillagées. Sans électricité : tomates, pommes, champignons, plantes aromatiques.",
    params: [NB("nc", "Nombre de claies", 3, 8, 5), DIM("La", "Largeur de l'armoire", 400, 800, 500), DIM("Pa", "Profondeur de l'armoire", 400, 700, 500), DIM("Ha", "Hauteur de l'armoire", 600, 1300, 900), DIM("Lc", "Longueur du capteur", 700, 1500, 1000), pPan("CP18"), pBois("douglas", BOIS_EXT)],
    build(p) { const k = K(p), e = k.pe, { nc, La, Pa, Ha, Lc } = p, hp = 350;
      [[0, 0], [La - 45, 0], [0, Pa - 45], [La - 45, Pa - 45]].forEach(([x, y]) => k.ta("Pied de l'armoire", x, y, 0, 45, 45, hp));
      k.pa("Côté de l'armoire", 0, 0, hp, e, Pa, Ha); k.pa("Côté de l'armoire", La - e, 0, hp, e, Pa, Ha); k.pa("Dos de l'armoire", e, Pa - e, hp, La - 2 * e, e, Ha);
      k.pa("Toit (débord, pente vers l'arrière)", -30, -30, hp + Ha, La + 60, Pa + 60, e); k.pa("Porte (avant)", e, -e, hp + 150, La - 2 * e, e, Ha - 150);
      k.pa("Plancher (entrée d'air chaud à l'avant)", e, 150, hp, La - 2 * e, Pa - 150 - e, e);
      const pas = R((Ha - 250) / nc);
      for (let i = 0; i < nc; i++) { const z = hp + 200 + i * pas, wi = La - 2 * e - 10;
        k.ta("Tasseau support de claie", e, 30, z - 45, 20, Pa - 60, 45); k.ta("Tasseau support de claie", La - e - 20, 30, z - 45, 20, Pa - 60, 45);
        k.pl("Cadre de claie", e + 5, 20, z, wi, 40, 20); k.pl("Cadre de claie", e + 5, Pa - e - 60, z, wi, 40, 20);
        k.pl("Cadre de claie", e + 5, 60, z, 40, Pa - e - 120, 20); k.pl("Cadre de claie", e + 5 + wi - 40, 60, z, 40, Pa - e - 120, 20); }
      k.pa("Fond du capteur (peint noir)", 0, -Lc, hp - 150, La, Lc, e); k.pl("Côté du capteur (incliné en vrai)", 0, -Lc, hp - 150 + e, e, Lc, 100); k.pl("Côté du capteur (incliné en vrai)", La - e, -Lc, hp - 150 + e, e, Lc, 100);
      k.ta("Pied avant du capteur (calé à 30–45°)", R(La / 2 - 22), -Lc, 0, 45, 45, hp - 150);
      return k.b; },
    montage: () => [["Armoire", ["Pied de l'armoire", "Côté de l'armoire", "Dos de l'armoire", "Plancher (entrée d'air chaud à l'avant)", "Toit (débord, pente vers l'arrière)"]], ["Claies + supports", ["Tasseau support de claie", "Cadre de claie"]], ["Porte", ["Porte (avant)"]], ["Capteur solaire", ["Fond du capteur (peint noir)", "Côté du capteur (incliné en vrai)", "Pied avant du capteur (calé à 30–45°)"]]],
    autresFourn: (p) => [["Polycarbonate alvéolaire 4–6 mm ou vitre (couvercle du capteur)", `${p.Lc} × ${p.La} mm`], ["Tôle fine ou panneau peint noir mat (absorbeur)", `${p.Lc} × ${p.La} mm`], ["Moustiquaire inox alimentaire (une par claie)", `${p.nc} × ${p.La} × ${p.Pa} mm`], ["Grille d'aération avec moustiquaire (entrée d'air + sortie haute)", 2], ["Peinture noire mate haute température / extérieure", "0,5 L"]],
    quinc: () => [["Charnières inox (porte)", 2], ["Loquet", 1], ["Agrafes inox (moustiquaire)", 200], ["Vis inox 4×40", 80], ["Joint mousse (porte + vitre)", "5 m"]],
    etapes: (p) => ["Capteur incliné de 20 à 45° vers le soleil de midi ; il débouche en bas de l'armoire, sous le plancher ouvert à l'avant.", "Capteur : fond peint noir mat (ou tôle noire), côtés, entrée d'air basse grillagée, polycarbonate sur joint mousse.", `Armoire : ${p.nc} claies (cadre + moustiquaire inox agrafée) qui glissent sur des tasseaux ; sortie d'air en haut, sous le toit, avec moustiquaire.`, "Joints de porte : l'air doit passer par le capteur, pas par les fentes.", "Tranches de 5 mm, une seule couche ; 1 à 3 jours selon le soleil. Rentrer ou fermer la nuit (humidité).", "Viser 45–60 °C dans l'armoire (thermomètre) ; ouvrir la sortie d'air s'il fait plus chaud."],
    liens: ["a_sechoir"],
  });

  // ---------- 7. boîte à onglets ----------
  add("boite_onglets", {
    titre: "Boîte à onglets (coupes à 90° et 45° à la scie à main)", cat: "Outils", mots: "boite a onglets coupe 45 90 scie a dos guide coupe moulure cadre baguette",
    resume: "Une gouttière en bois dur avec des traits de scie à 90° et 45° : coupes justes de baguettes, tasseaux et cadres sans machine.",
    params: [DIM("L", "Longueur", 300, 600, 400), DIM("li", "Largeur intérieure (pièce la plus large)", 40, 140, 90), DIM("hj", "Hauteur des joues", 50, 120, 80), pBois("chene", ["chene", "pin"])],
    build(p) { const k = K(p), e = k.e, { L, li, hj } = p; k.pl("Fond", 0, e, 0, L, li, e); k.pl("Joue", 0, 0, 0, L, e, e + hj); k.pl("Joue", 0, e + li, 0, L, e, e + hj); return k.b; },
    plan2d(p) { const e = 27, W = p.li + 2 * e, L = p.L, cx = L / 2, d = W; let b = `<rect width="${f1(L)}" height="${f1(W)}" fill="#f3e7d3" stroke="#000" stroke-width="0.5"/><rect x="0" y="${e}" width="${f1(L)}" height="${f1(p.li)}" fill="#e4d2b4" stroke="#999" stroke-width="0.3"/>`;
      [[cx, 0, cx, W, "90°"], [cx - 0.3 * L - d / 2, 0, cx - 0.3 * L + d / 2, W, "45°"], [cx + 0.3 * L + d / 2, 0, cx + 0.3 * L - d / 2, W, "45°"]].forEach(([x1, y1, x2, y2, t]) => { b += `<line x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(x2)}" y2="${f1(y2)}" stroke="#c0392b" stroke-width="0.5"/>` + TXT(x2 + 3, W - 3, t, 6); });
      return { svg: svgMM(L, W, b) }; },
    montage: () => [["Fond + joues", ["Fond", "Joue"]]],
    quinc: () => [["Vis 4×50 + colle", 10]],
    etapes: (p) => ["Coller-visser les 2 joues sur les chants du fond, parfaitement parallèles et d'équerre (vis placées loin des traits de scie).", "Tracer le dessus des joues avec le gabarit (vue de dessus) : un trait à 90° au milieu, deux traits à 45° en sens opposés ; reporter d'équerre sur les faces intérieures.", "Scier les traits avec la scie à dos qui servira ensuite, jusqu'au fond : la lame est ainsi guidée sans jeu.", "Visser un tasseau sous le fond pour la tenir dans l'étau ou contre l'établi."],
    liens: ["o_onglets"],
  });

  // ---------- 8. rail de guidage ----------
  add("rail_guidage", {
    titre: "Rail de guidage pour scie circulaire", cat: "Outils", mots: "rail guide scie circulaire coupe droite panneau decoupe contreplaque regle",
    resume: "Une base en contreplaqué fin + une règle bien droite : la scie recoupe la base, dont le bord devient exactement le trait de coupe.",
    params: [DIM("L", "Longueur", 800, 2500, 2500), DIM("ds", "Distance bord de semelle → lame (ta scie)", 80, 200, 130), pPan("CP18")],
    build(p) { const k = K(p), W = p.ds + 80 + 60; k.pa("Base (sera recoupée par la scie)", 0, 0, 0, p.L, W, k.pe); k.add("Règle (bande droite, bord d'usine)", "CP18", 0, 60, k.pe, p.L, 80, 18); return k.b; },
    montage: () => [["Base + règle", ["Base (sera recoupée par la scie)", "Règle (bande droite, bord d'usine)"]]],
    quinc: () => [["Colle à bois + vis 3,5×25 (tous les 20 cm)", 14], ["Bande antidérapante (dessous)", "1 m"], ["Serre-joints (fixation sur le panneau)", 2]],
    etapes: (p) => ["Base en contreplaqué fin (6–10 mm : choisir « Épaisseur des panneaux »), règle de 80 mm prise sur le bord d'usine d'un panneau 18 mm (le plus droit).", "Coller-visser la règle à 60 mm du bord arrière, vis fraisées sous la surface.", `Première coupe : semelle contre la règle, la lame recoupe la base à ≈ ${p.ds} mm de la règle : ce bord est maintenant le trait de coupe exact.`, "Usage : poser ce bord sur le trait, 2 serre-joints, couper. Bandes antidérapantes dessous."],
    liens: ["o_rail"],
  });

  // ---------- 9. gabarit de perçage ----------
  add("gabarit_percage", {
    titre: "Gabarit de perçage (taquets 32 mm / tourillons)", cat: "Outils", mots: "gabarit percage taquets cremaillere 32 mm tourillons etagere reglable trous alignes",
    resume: "Règle percée au pas de 32 mm pour les taquets d'étagère réglable, ou bloc à talon pour les tourillons. Gabarit à l'échelle 1 et SVG.",
    params: [sel("type", "Type", [["taquets", "Taquets d'étagère (pas 32 mm)"], ["tourillons", "Tourillons (bloc à talon)"]], "taquets"), DIM("Lg", "Longueur (taquets)", 300, 1200, 640), NB("d", "Ø des trous (mm)", 5, 10, 5), DIM("rec", "Distance du bord (taquets : 37 standard)", 20, 80, 37), pBois("chene", ["chene", "pin"])],
    build(p) { const k = K(p), e = k.e;
      if (p.type === "taquets") { k.pl("Règle percée", 0, 0, 0, p.Lg, 80, e); k.ta("Butée (talon, contre le bord du panneau)", 0, -20, -25, p.Lg, 20, 45); k.ta("Butée (talon, contre le bord du panneau)", -20, 0, -25, 20, 80, 45); }
      else { k.ta("Bloc percé", 0, 0, 0, 100, 45, 45); k.pl("Talon (contre la face)", 0, -e, -20, 100, e, 65); }
      return k.b; },
    plan2d(p) { if (p.type === "taquets") { const n = Math.floor((p.Lg - 30) / 32) + 1; let b = `<rect width="${f1(p.Lg)}" height="80" fill="#f3e7d3" stroke="#000" stroke-width="0.5"/>`; for (let i = 0; i < n; i++) b += `<circle cx="${f1(15 + i * 32)}" cy="${f1(p.rec > 70 ? 40 : p.rec)}" r="${f1(p.d / 2)}" fill="#fff" stroke="#c0392b" stroke-width="0.4"/>`; b += TXT(4, 76, `pas 32 mm · Ø ${p.d} · ${p.rec} mm du bord (côté talon)`, 5); return { svg: svgMM(p.Lg, 80, b), n }; }
      let b = `<rect width="100" height="45" fill="#f3e7d3" stroke="#000" stroke-width="0.5"/>`; [18, 50, 82].forEach((x) => { b += `<circle cx="${x}" cy="9" r="${f1(p.d / 2)}" fill="#fff" stroke="#c0392b" stroke-width="0.4"/>`; }); b += TXT(3, 40, `trous à 9 mm du talon (milieu d'un panneau 18) · Ø ${p.d}`, 4); return { svg: svgMM(100, 45, b), n: 3 }; },
    montage: (p) => [["Gabarit", ["Règle percée", "Bloc percé", "Butée (talon, contre le bord du panneau)", "Talon (contre la face)"]]],
    autresFourn: (p) => [[`Insert / bague en tube laiton Ø int. ${p.d} (contre l'usure)`, p.type === "taquets" ? Math.floor((p.Lg - 30) / 32) + 1 : 3], [`Foret à bois Ø ${p.d} à pointe + bague de butée de profondeur`, 1]],
    quinc: () => [["Vis 4×30 + colle", 6]],
    etapes: (p) => p.type === "taquets" ? ["Imprimer le gabarit à l'échelle 1 (PDF) et le coller sur la règle, ou tracer : premier trou à 15 mm du bout, puis tous les 32 mm.", "Percer à la perceuse à colonne, bien d'équerre ; coller les inserts laiton si on en met.", "Coller-visser le talon : il se plaque contre le chant avant (ou arrière) du côté du meuble.", `Usage : talon contre le chant, bas de la règle contre le dessous du meuble, butée de profondeur réglée à 12 mm ; percer avant d'assembler. Même gabarit pour les 4 rangées : les étagères sont de niveau.`]
      : ["Percer le bloc à la perceuse à colonne : 3 trous à 9 mm du talon (milieu d'un panneau de 18), espacés de 32 mm.", "Coller-visser le talon d'équerre.", "Usage : talon contre la face, bloc sur le chant, serre-joint, percer à la profondeur de la demi-longueur du tourillon + 2 mm. Même gabarit sur les deux pièces : trous alignés."],
    liens: ["o_gabarit_tourillon"],
  });

  // ---------- 10. poussoirs ----------
  add("poussoirs", {
    titre: "Poussoirs et peigne presseur (scie sur table, défonceuse)", cat: "Outils", mots: "poussoir securite scie sur table defonceuse peigne presseur gabarit doigts",
    resume: "Poussoir en forme de chaussure (le talon accroche l'arrière de la pièce) et peigne presseur à lamelles : les mains restent loin de la lame. Gabarits à l'échelle 1.",
    params: [NB("nb", "Nombre de poussoirs", 1, 4, 2), sel("peigne", "Peigne presseur", [["oui", "Oui"], ["non", "Non"]], "oui"), pPan("CP18")],
    build(p) { const k = K(p); for (let i = 0; i < p.nb; i++) k.pa("Poussoir (chaussure)", 0, i * 40, 0, 300, k.pe, 110); if (p.peigne === "oui") k.pa("Peigne presseur", 0, p.nb * 40 + 20, 0, 300, k.pe, 100); return k.b; },
    plan2d(p) { const sh = `<path d="M0,95 L0,75 L70,70 L110,15 L190,15 L215,70 L300,70 L300,110 L288,110 L288,100 Z" fill="#f3e7d3" stroke="#000" stroke-width="0.5"/><rect x="125" y="30" width="55" height="22" rx="11" fill="#fff" stroke="#c0392b" stroke-width="0.4"/>${TXT(10, 90, "semelle", 6)}${TXT(262, 108, "talon 10", 5)}`;
      let b = sh, H = 115; if (p.peigne === "oui") { const y0 = 125, t = Math.tan(Math.PI / 6) * 100; b += `<polygon points="0,${y0} 300,${y0} ${f1(300 - t)},${y0 + 100} 0,${y0 + 100}" fill="#f3e7d3" stroke="#000" stroke-width="0.5"/>`; for (let y = y0 + 5; y < y0 + 100; y += 5) { const xe = 300 - t * (y - y0) / 100; b += `<line x1="${f1(xe - 80)}" y1="${y}" x2="${f1(xe)}" y2="${y}" stroke="#c0392b" stroke-width="0.4"/>`; } b += TXT(10, y0 + 55, "peigne : traits de scie tous les 5 mm sur 80 mm, bout à 30°", 6); H = y0 + 105; }
      return { svg: svgMM(305, H, b) }; },
    montage: () => [["Découpe", ["Poussoir (chaussure)", "Peigne presseur"]]],
    quinc: () => [],
    etapes: () => ["Imprimer le gabarit à l'échelle 1 (PDF), le coller sur une chute de contreplaqué 12–18 mm, découper à la scie sauteuse ; percer puis découper la poignée.", "Le talon (10 mm) dépasse sous la semelle : il accroche l'arrière de la pièce et la pousse ; la semelle la plaque sur la table.", "Peigne : couper le bout à 30°, puis faire des traits de scie parallèles tous les 5 mm sur 80 mm. Serré contre le guide ou la table, il plaque la pièce sans la laisser reculer.", "Remplacer un poussoir dès qu'il est entamé ; c'est une pièce d'usure, pas un outil précieux."],
    liens: ["o_poussoir"],
  });

  // ---------- 11. billot d'enclume ----------
  add("billot_enclume", {
    titre: "Billot / support d'enclume", cat: "Forge & fonte", mots: "enclume billot support souche forge forgeron rail hauteur",
    resume: "Bloc lamellé-collé en carrelets (ou souche) qui porte l'enclume à la bonne hauteur et amortit les coups, avec ceinture anti-glissement.",
    params: [DIM("H", "Hauteur du billot (dessus de l'enclume ≈ poing fermé, bras tendu)", 450, 900, 650), DIM("S", "Section", 210, 450, 280), pBois("douglas", ["douglas", "chene", "pin", "autoclave"])],
    build(p) { const k = K(p), n = Math.max(3, Math.round(p.S / 70)), S = n * 70;
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) k.ca("Carrelet collé (bois debout)", i * 70, j * 70, 0, 70, 70, p.H);
      k.pl("Ceinture (anti-glissement)", -k.e, -k.e, p.H, S + 2 * k.e, k.e, 40); k.pl("Ceinture (anti-glissement)", -k.e, S, p.H, S + 2 * k.e, k.e, 40);
      k.pl("Ceinture (anti-glissement)", -k.e, 0, p.H, k.e, S, 40); k.pl("Ceinture (anti-glissement)", S, 0, p.H, k.e, S, 40);
      return k.b; },
    montage: () => [["Bloc lamellé-collé", ["Carrelet collé (bois debout)"]], ["Ceinture", ["Ceinture (anti-glissement)"]]],
    quinc: (p) => [["Colle polyuréthane D4", "1 flacon 750 g"], ["Tiges filetées M12 traversantes + écrous (serrage du bloc)", 2], ["Crampillons / chaîne + tendeur (fixer l'enclume)", 1], ["Vis 6×80 (ceinture)", 12]],
    etapes: (p) => ["Coller les carrelets en bloc (colle PU), serrés à la presse ou par 2 tiges filetées traversantes en bas et en haut ; le bois travaille debout (fil vertical) : c'est ce qui amortit.", "Dresser le dessus parfaitement plan (rabot, ponceuse) : l'enclume doit porter partout, sinon elle sonne et saute.", "Visser la ceinture qui dépasse de 40 mm : l'enclume ne peut plus glisser ; la brider par une chaîne et un tendeur.", "Hauteur : debout, poing fermé, bras tendu le long du corps : le dessus de l'enclume arrive aux articulations des doigts. Soustraire la hauteur de l'enclume pour avoir celle du billot.", "Une souche de chêne ou de hêtre bien sèche, coupée d'équerre, fait aussi un excellent billot."],
    liens: ["f_forge", "f_couteau_lime"],
  });

  // ---------- 12. chevalet à bûches ----------
  add("chevalet_buches", {
    titre: "Chevalet à bûches (sciage du bois de chauffage)", cat: "Jardin", ext: true, mots: "chevalet buches bois de chauffage scier tronconneuse branches chevre x saw horse sciage",
    resume: "Pieds en X où l'on couche les branches : on coupe à la scie ou à la tronçonneuse à hauteur confortable, en longueurs régulières.",
    params: [DIM("L", "Longueur", 600, 1400, 900), DIM("H", "Hauteur du croisement", 600, 950, 800), NB("nx", "Nombre de X", 2, 4, 3), pBois("douglas", BOIS_EXT)],
    build(p) { const k = K(p), { L, H, nx } = p, Lj = R(H * 1.45), ec = R(H * 0.55);
      for (let i = 0; i < nx; i++) { const x = nx > 1 ? R(i * (L - 70) / (nx - 1)) : 0; k.ca("Jambe du X (inclinée à 60° en vrai)", x, 0, 0, 70, 70, Lj); k.ca("Jambe du X (inclinée à 60° en vrai)", x, ec, 0, 70, 70, Lj); }
      k.ta("Lisse basse (entretoise)", 0, R(ec / 2), 250, L, 45, 45); k.ta("Lisse haute (contreventement)", 0, -45, H - 250, L, 45, 45); k.ta("Lisse haute (contreventement)", 0, ec + 70, H - 250, L, 45, 45);
      return k.b; },
    montage: () => [["Les X", ["Jambe du X (inclinée à 60° en vrai)"]], ["Lisses", ["Lisse basse (entretoise)", "Lisse haute (contreventement)"]]],
    quinc: (p) => [["Boulon M10 × 160 + écrou + rondelles (croisement de chaque X)", p.nx], ["Vis 6×100", 4 * p.nx + 8]],
    etapes: (p) => ["Chaque X : 2 jambes croisées à mi-bois à 60–65 % de leur longueur (encoche de 35 mm dans chacune), boulon M10 au croisement. Le dessin montre les jambes droites : en vrai elles sont inclinées.", `Espacer les X de ${R((p.L - 70) / Math.max(1, p.nx - 1))} mm ; relier par une lisse basse et deux lisses hautes ; les bûches se couchent dans les V formés par le haut des X.`, "Marquer à la peinture les longueurs de coupe (33 / 50 cm) sur les lisses hautes.", "Tronçonneuse : ne jamais couper entre deux X trop rapprochés (la lame se pince) : couper en porte-à-faux, à l'extérieur du dernier X. Chaussures, gants, pantalon de protection."],
    liens: [],
  });

  // ---------- 13. pressoir à fruits ----------
  add("pressoir_fruits", {
    titre: "Pressoir à fruits (pommes, poires, raisin) à cric", cat: "Jardinage", mots: "pressoir presser fruits pommes jus cidre raisin poire cric verin presse fruit liqueur",
    resume: "Cadre en H très costaud, cage en lattes et plateau à rigole : un cric bouteille de 4 à 6 t fait le travail. Fruits broyés avant, dans un sac à pressoir.",
    params: [DIM("C", "Côté intérieur de la cage", 200, 400, 300), DIM("Hc", "Hauteur de la cage", 200, 450, 320), sel("verin", "Serrage", [["cric", "Cric bouteille 4–6 t"], ["vis", "Vis de pressoir (tige filetée M24)"]], "cric"), pBois("chene", ["chene", "douglas", "pin"])],
    build(p) { const k = K(p), e = k.e, { C, Hc } = p, Wb = C + 200, Hcadre = 150 + 2 * e + Hc + 250 + 140;
      k.ca("Montant du cadre", 0, R(Wb / 2 - 35), 0, 70, 70, Hcadre); k.ca("Montant du cadre", Wb + 70, R(Wb / 2 - 35), 0, 70, 70, Hcadre);
      k.ca("Patin au sol", -150, R(Wb / 2 - 35), 0, Wb + 370, 70, 70);
      k.ca("Traverse basse (doublée)", 0, R(Wb / 2 - 70), 70, Wb + 140, 70, 70); k.ca("Traverse basse (doublée)", 0, R(Wb / 2), 70, Wb + 140, 70, 70);
      tab(k, "Plateau de pressée (rigole + bec)", 70, 0, 140, Wb, Wb, e); tab(k, "Plateau de pressée (rigole + bec)", 70, 0, 140 + e, Wb, Wb, e);
      const x0 = 70 + 100, y0 = 100, z0 = 140 + 2 * e, nl = Math.max(3, Math.floor((C + 6) / 46));
      for (let i = 0; i < nl; i++) { const o = R(i * C / nl); k.pl("Latte de cage (jour 6 mm)", x0 + o, y0 - e, z0, 40, e, Hc); k.pl("Latte de cage (jour 6 mm)", x0 + o, y0 + C, z0, 40, e, Hc); k.pl("Latte de cage (jour 6 mm)", x0 - e, y0 + o, z0, e, 40, Hc); k.pl("Latte de cage (jour 6 mm)", x0 + C, y0 + o, z0, e, 40, Hc); }
      k.ta("Cerclage de cage", x0 - 2 * e, y0 - 2 * e, z0 + 30, C + 4 * e, 20, 45); k.ta("Cerclage de cage", x0 - 2 * e, y0 + C + e, z0 + 30, C + 4 * e, 20, 45); k.ta("Cerclage de cage", x0 - 2 * e, y0 - 2 * e, z0 + Hc - 75, C + 4 * e, 20, 45); k.ta("Cerclage de cage", x0 - 2 * e, y0 + C + e, z0 + Hc - 75, C + 4 * e, 20, 45);
      tab(k, "Plateau presseur (2 épaisseurs croisées)", x0 + 5, y0 + 5, z0 + Hc - 2 * e, C - 10, C - 10, e);
      k.ca("Cale de pression (empilable)", x0 + R(C / 2) - 35, y0 + 10, z0 + Hc, 70, C - 20, 70);
      k.ca("Traverse haute (doublée)", 0, R(Wb / 2 - 70), Hcadre - 140, Wb + 140, 70, 70); k.ca("Traverse haute (doublée)", 0, R(Wb / 2), Hcadre - 140, Wb + 140, 70, 70);
      return k.b; },
    montage: () => [["Cadre en H", ["Patin au sol", "Montant du cadre", "Traverse basse (doublée)", "Traverse haute (doublée)"]], ["Plateau de pressée", ["Plateau de pressée (rigole + bec)"]], ["Cage + presseur", ["Latte de cage (jour 6 mm)", "Cerclage de cage", "Plateau presseur (2 épaisseurs croisées)", "Cale de pression (empilable)"]]],
    autresFourn: (p) => [[p.verin === "cric" ? "Cric bouteille hydraulique 4 à 6 t" : "Vis de pressoir : tige filetée M24 + écrou à frapper + manivelle", 1], ["Sac / toile à pressoir (nylon alimentaire)", 1], ["Bac ou seau alimentaire (récupération du jus)", 1], ["Broyeur à fruits (ou seau + pilon en bois)", 1]],
    quinc: () => [["Boulons M12 × 180 + écrous + rondelles (cadre en H, traversants)", 8], ["Vis inox 5×50 (cage, plateau)", 60], ["Colle alimentaire / sans colle (contact jus)", "—"]],
    etapes: (p) => ["Cadre en H : montants et traverses doublées assemblés par boulons M12 traversants (la poussée peut dépasser 4 t : pas de vis seules).", "Plateau de pressée en 2 épaisseurs croisées, rigole de 10 mm creusée à la défonceuse sur le pourtour et un bec d'écoulement.", "Cage : lattes de 40 mm vissées en inox sur 2 cerclages, jour de 6 mm ; elle se soulève pour vider le marc.", `Remplir le sac de fruits broyés dans la cage, plateau presseur + cales dessus, puis ${p.verin === "cric" ? "le cric entre les cales et la traverse haute ; pomper doucement, attendre que le jus coule, recommencer" : "serrer la vis par petits coups, attendre que le jus coule, resserrer"}.`, "Bois en contact avec le jus : chêne ou hêtre brut, jamais de bois traité (autoclave) ni de vernis ; laver à l'eau chaude, sécher à l'air. Compter ≈ 60 % de jus avec des pommes bien broyées."],
    liens: [],
  });

  // ---------- paramètres communs (épaisseur panneaux, bois libre) ----------
  NEW.forEach((id) => { const ps = GEN[id].params, i = ps.findIndex((d) => d.id === "panneau"); if (i >= 0 && !ps.some((d) => d.id === "ep")) ps.splice(i + 1, 0, Object.assign(C.lib.pEp(), id === "rail_guidage" ? { def: "10" } : {})); const j = ps.findIndex((d) => d.id === "bois"); if (j >= 0 && !ps.some((d) => d.id === "essence")) ps.splice(j + 1, 0, ...C.lib.pLibre()); });

  // ---------- index « quel outil pour quelle action » + liens automatiques ----------
  const ACTIONS = [
    [/canettes?/i, "ecrase_canettes", "Écraser des canettes"],
    [/tamis|tamiser|cribler|cadre à papier/i, "tamis_cadre", "Tamiser (compost, sable, terreau) / faire du papier"],
    [/coupe-bouteille|couper (une|des|la|les) bouteilles?|coupe-verre/i, "gabarit_coupe_bouteille", "Couper une bouteille droit"],
    [/arrache-palette|pied-de-biche|démonter (les |des )?palettes?|bois de palette/i, "arrache_palette", "Démonter des palettes sans casser les planches"],
    [/lombric/i, "lombricomposteur", "Composter en appartement (vers)"],
    [/séchoir solaire|sécher (des |les )?(fruits|légumes|herbes|tomates)|déshydrat/i, "sechoir_solaire", "Sécher fruits, légumes, herbes"],
    [/boîte à onglets/i, "boite_onglets", "Couper à 45° / 90° à la scie à main"],
    [/rail de guidage|rail\)|scie circulaire \+ (guide|rail)/i, "rail_guidage", "Couper droit un panneau à la scie circulaire"],
    [/trous de taquets|taquets d'étagère|tourillonn|(vis|colle)[^.]{0,40}ou tourillons|assemblages? (par |aux )?tourillons|perçage[^.]{0,20}tourillons/i, "gabarit_percage", "Percer des trous alignés (taquets, tourillons)"],
    [/scie sur table|scie à table|défonceuse sur table|poussoirs? de sécurité/i, "poussoirs", "Pousser une pièce sur la scie sans risque"],
    [/enclume/i, "billot_enclume", "Forger : poser l'enclume à bonne hauteur"],
    [/bois de chauffage|tronçonneuse|bûches à (scier|couper)/i, "chevalet_buches", "Scier du bois de chauffage"],
    [/pressoir|jus de (pomme|fruit|raisin)|cidre/i, "pressoir_fruits", "Presser des fruits (jus, cidre)"],
    [/serre-joints?/i, "serre_joint_bois", "Serrer un collage"],
    [/briquettes? (de chauffage|papier)|presse à briquettes/i, "presse_briquettes", "Faire des briquettes de chauffage"],
    [/moulage|châssis de moulage|couler (l'|de l')alu/i, "chassis_fonderie", "Mouler une pièce en aluminium"],
  ];
  function outilsPour(txt, self) { const out = []; ACTIONS.forEach(([re, id]) => { if (id !== self && GEN[id] && re.test(txt) && !out.includes(id)) out.push(id); }); return out; }

  // liens explicites ajoutés aux fiches savoir-faire (en plus des liens automatiques)
  const FICHE_LIENS = { f_fondoir: ["ecrase_canettes", "tamis_cadre"], f_canettes: ["ecrase_canettes"], f_sable: ["tamis_cadre"], f_forge: ["billot_enclume"], f_couteau_lime: ["billot_enclume"], r_bouteille_coupe: ["gabarit_coupe_bouteille"], r_lampe_bouteille: ["gabarit_coupe_bouteille"], r_carton_moule: ["tamis_cadre"], r_palettes: ["arrache_palette"], o_onglets: ["boite_onglets"], o_rail: ["rail_guidage"], o_poussoir: ["poussoirs"], o_gabarit_tourillon: ["gabarit_percage"], a_sechoir: ["sechoir_solaire"], a_poulailler: ["lombricomposteur"], a_toilettes: ["tamis_cadre"] };
  const VOIR = { f_fondoir: ["f_outillage_fonderie"], f_canettes: ["f_outillage_fonderie"], f_sable: ["f_outillage_fonderie"], f_forge: ["f_outillage_fonderie"], o_rangement_outils: ["o_actions"], o_valet: ["o_actions"] };
  if (G.FICHES) G.FICHES.forEach((f) => { if (VOIR[f.id]) f.voir = VOIR[f.id]; f.liens = [...new Set((f.liens || []).concat(FICHE_LIENS[f.id] || []))]; });


  // ---------- fiches : outillage de fonderie + index par action ----------
  if (G.FICHES) {
    const b = (nom, x, y, z, dx, dy, dz, mat) => box(nom, x, y, z, dx, dy, dz, mat || "bois");
    G.FICHES.push({ cat: "Forge & fonte", id: "f_outillage_fonderie", titre: "Outillage de fonderie à fabriquer (pinces, lingotière, écumoire, porte-creuset)", mots: "pinces de creuset lingotiere ecumoire porte creuset pilon regle arasage outils fonderie fabriquer fer plat",
      resume: "Les petits outils qui manquent toujours au moment de couler : tout se fait en fer plat, cornière et rond à béton, avec une disqueuse et un poste à souder (ou des rivets).",
      niveau: "Intermédiaire", temps: "1/2 journée", cout: "15–30 € d'acier",
      materiel: ["Fer plat 30 × 5 (≈ 3 m)", "Cornière acier 40 × 40 × 4 (lingotière)", "Rond à béton Ø10–12 (tiges, poignées)", "Rivets acier Ø6 ou boulon M8 + écrou frein (axe des pinces)", "Tôle 2 mm (écumoire)", "Tasseau 45 × 45 et planche droite (pilon, règle)"],
      outils: ["Disqueuse (disques à tronçonner et à ébarber)", "Poste à souder à l'arc ou MIG", "Étau, marteau, chalumeau ou forge pour cintrer", "Perceuse + forets HSS"],
      etapes: ["Pinces de creuset : 2 branches de fer plat de 600 mm croisées sur un axe (rivet ou boulon frein) à 150 mm du bout ; cintrer les mâchoires à chaud au diamètre extérieur du creuset ; elles doivent le serrer sous la lèvre, en 2 points opposés.",
        "Porte-creuset de coulée : anneau en fer plat cintré au diamètre du creuset (+ 3 mm), soudé sur une tige de 800 mm à poignée en T, ou 2 tiges (coulée à 2) ; le creuset est posé dedans pour verser sans le lâcher.",
        "Lingotière : tronçons de cornière 40 × 40 de 200 mm posés en V, bouts fermés par des plaques soudées, soudés côte à côte sur un plat ; bords légèrement évasés (dépouille) pour démouler.",
        "Écumoire : disque de tôle Ø 80 percé de trous Ø 5, légèrement creusé au marteau, soudé sur un rond de 600 mm.",
        "Pilon de moulage : tasseau 45 × 45 de 350 mm, un bout taillé en coin (bords du châssis), l'autre plat ; règle d'arasage : planche bien droite de 400 mm.",
        "Tout l'outillage qui touche le métal : préchauffé au bord du fondoir avant usage (humidité) et passé au noir de fumée ou au talc."],
      securite: ["Essayer les pinces et le porte-creuset à froid, creuset plein de sable : il ne doit jamais glisser ni basculer.", "Jamais d'acier galvanisé (fumées de zinc) ni d'outil humide au contact du métal fondu."],
      astuce: "Une poêle à muffins en acier (non revêtue) fait une excellente lingotière de petits lingots réguliers.",
      liens: ["chassis_fonderie", "tamis_cadre", "ecrase_canettes", "billot_enclume"],
      ill: [b("Branche de pince", 0, 0, 20, 600, 30, 5, "metal"), b("Branche de pince", 0, 40, 20, 600, 30, 5, "metal"), b("Mâchoire", 560, -20, 0, 60, 110, 40, "metal"), b("Lingotière (cornières)", 0, 160, 0, 300, 160, 40, "metal"), b("Écumoire", 360, 180, 0, 80, 80, 10, "metal"), b("Manche d'écumoire", 440, 215, 5, 300, 10, 10, "metal"), b("Pilon", 0, 380, 0, 350, 45, 45)] });
    G.FICHES.push({ cat: "Outils", id: "o_actions", titre: "Quel outil fabriquer pour… (index par action)", mots: "index action outil fabriquer ecraser tamiser couper presser percer secher scier demonter",
      resume: "Tu veux faire quelque chose de précis ? Voici l'outil ou l'accessoire à construire, avec ses plans calculés.", niveau: "", temps: "", cout: "",
      materiel: [], outils: [], etapes: ACTIONS.filter((a) => GEN[a[1]]).map((a) => `${a[2]} → ${GEN[a[1]].titre}`), securite: [], astuce: "Chaque fiche du catalogue affiche aussi, en bas, les outils que tu peux fabriquer pour la réaliser.",
      liens: [...new Set(ACTIONS.map((a) => a[1]).filter((id) => GEN[id]))] });
  }

  G.OUTILS_FAB = { ACTIONS, outilsPour, NEW };
})(window);
