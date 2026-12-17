/* Catalogue 3 : grande extension (maison, cuisine, bureau, enfants, jeux, jardin, animaux, atelier, musique…). */
(function (G) {
  "use strict";
  const C = G.COMMERCE, GEN = C.GEN, box = C.lib.box, F = C.FAM;
  const { K, pBois, pPan, DIM, NB, BOIS_INT, BOIS_EXT, BOIS_ALL, lattes, R, note, pCharge, portee, appuis, legs4 } = C.lib;
  const NEW = [];
  const add = (id, d) => { if (!GEN[id]) { GEN[id] = d; NEW.push(id); } };
  const addN = (id, d) => add(id, Object.assign({ noFix: true }, d));
  const sel = (id, label, options, def) => ({ id, label, type: "select", options, def });
  const qe = (a) => () => a;
  const tab = (k, nom, x, y, z, dx, dy, e) => lattes(dy, k.w, 0).forEach((s) => k.pl(nom, x, y + s.pos, z, dx, s.w, e == null ? k.e : e));
  const tabX = (k, nom, x, y, z, dx, dy, e) => lattes(dx, k.w, 0).forEach((s) => k.pl(nom, x + s.pos, y, z, s.w, dy, e == null ? k.e : e));
  const f1 = (v) => (Math.round(v * 10) / 10).toString();
  const svgMM = (W, H, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${f1(W)}mm" height="${f1(H)}mm" viewBox="0 0 ${f1(W)} ${f1(H)}" font-family="Helvetica, Arial, sans-serif">${body}</svg>`;
  const TXT = (x, y, t, s) => `<text x="${f1(x)}" y="${f1(y)}" font-size="${s || 8}" fill="#333">${t}</text>`;
  const PIECE = 'fill="#f3e7d3" stroke="#000" stroke-width="0.5"';

  // =================== FAMILLES (configurations) ===================
  [
    ["meuble_double_vasque", { titre: "Meuble double vasque (salle de bain)", cat: "Maison", mots: "salle de bain vasque lavabo double meuble sous vasque", resume: "Grand meuble sous plan de toilette, 2 portes et tiroirs, sans dos (tuyaux).", p: { L: [1000, 1800, 1400], H: [500, 900, 800], P: [400, 600, 480], por: [2, 4, 2], tir: [0, 2, 2], sep: [0, 2, 1] }, fix: { socle: "pieds", hs: 150, ouvert: true, plateau: true }, pan: "MEL18", quinc: [["Plan vasque / vasques à poser + bondes", 2]], etapes: ["Percer les passages de siphons dans les tablettes avant montage (scie cloche Ø 50–70).", "Plan en bois massif : 3 couches de vernis marin ou huile spéciale salle de bain, joints silicone autour des vasques."] }],
    ["placard_balais", { titre: "Placard à balais / colonne de buanderie", cat: "Rangement", mots: "buanderie balai aspirateur colonne placard menage", resume: "Colonne haute à porte : penderie à balais et aspirateur en bas, tablettes en haut.", p: { L: [400, 800, 600], H: [1600, 2200, 1900], P: [300, 600, 400], n: [1, 3, 2], por: [1, 2, 1] }, fix: { socle: "plinthe", hs: 60 }, pan: "MEL18", quinc: [["Crochets / pinces à balais", 4]] }],
    ["ludotheque", { titre: "Meuble à jeux de société (ludothèque)", cat: "Rangement", mots: "jeux de societe boites ludotheque salon etagere cases", resume: "Meuble ouvert à cases d'au moins 330 × 330 (la taille des grosses boîtes de jeux) ; ≈ 340 × 335 avec les réglages par défaut.", p: { L: [700, 2000, 1100], H: [700, 2000, 1100], P: [330, 450, 350], sep: [1, 5, 2], n: [1, 5, 2] }, fix: { socle: "plinthe", hs: 40, ouvert: true }, pan: "CP18" }],
    ["coiffeuse", { titre: "Coiffeuse / console à tiroir", cat: "Maison", mots: "coiffeuse maquillage console chambre tiroir", resume: "Plateau sur hauts pieds avec un ou deux tiroirs ; miroir mural au-dessus.", p: { L: [700, 1300, 1000], H: [720, 800, 760], P: [350, 500, 420], tir: [1, 2, 1] }, fix: { socle: "pieds", hs: 560, tirPlein: true, plateau: true }, pan: "CP18" }],
    ["meuble_dessus_wc", { titre: "Meuble au-dessus des WC", cat: "Maison", mots: "toilettes wc rangement mural dessus", resume: "Meuble mural à portes au-dessus du réservoir.", p: { L: [500, 900, 700], H: [400, 800, 600], P: [150, 300, 220], por: [1, 2, 2], n: [1, 2, 1] }, fix: { mural: true, socle: "aucun" }, pan: "MEL18" }],
    ["meuble_micro_ondes", { titre: "Colonne micro-ondes / petit électroménager", cat: "Maison", mots: "cuisine micro ondes four colonne niche electromenager", resume: "Colonne avec niche ventilée pour micro-ondes, tiroir et placard.", p: { L: [500, 700, 600], H: [1200, 2000, 1500], P: [400, 600, 500], tir: [1, 2, 1], por: [1, 2, 1], n: [1, 2, 1] }, fix: { socle: "plinthe", hs: 80 }, pan: "MEL18", charge: "lourde", etapes: ["Laisser 50 mm d'air autour du micro-ondes et percer des trous d'aération Ø 30 au fond de la niche."] }],
    ["armoire_atelier_murale", { titre: "Armoire murale d'atelier", cat: "Atelier", mots: "atelier garage armoire murale outils portes", resume: "Armoire suspendue à portes ; l'intérieur des portes reçoit des tasseaux biseautés pour les outils.", p: { L: [600, 1400, 1000], H: [500, 1000, 700], P: [200, 400, 300], por: [1, 2, 2], n: [1, 3, 2] }, fix: { mural: true, socle: "aucun" }, pan: "OSB18", charge: "lourde" }],
    ["etagere_montessori", { titre: "Étagère Montessori basse", cat: "Enfants", mots: "montessori enfant jouets etagere basse ouverte bebe", resume: "Meuble bas ouvert à hauteur d'enfant : les jouets sont visibles et accessibles seul.", p: { L: [600, 1400, 1000], H: [350, 700, 500], P: [250, 400, 300], sep: [0, 3, 1], n: [1, 2, 1] }, fix: { socle: "plinthe", hs: 40, ouvert: true }, pan: "CP18", etapes: ["Arêtes bien arrondies (défonceuse, fraise quart-de-rond R6) et finition non toxique (huile alimentaire, cire d'abeille).", "Fixer au mur même s'il est bas : un enfant grimpe."] }],
    ["meuble_aquarium", { titre: "Meuble d'aquarium / terrarium", cat: "Animaux", mots: "aquarium terrarium poisson meuble support lourd", resume: "Caisson très rigide pour 100 à 300 L, technique (filtre) derrière les portes.", p: { L: [600, 1500, 1000], H: [600, 900, 750], P: [300, 600, 400], por: [2, 3, 2] }, fix: { socle: "plinthe", hs: 60, ouvert: true }, pan: "CP18", charge: "lourde", etapes: ["Un aquarium de 200 L pèse ≈ 250 kg : cloison centrale verticale, dessus en double épaisseur collée-vissée, meuble parfaitement de niveau.", "Passages de câbles et tuyaux Ø 60 dans le dessus, à l'arrière.", "Contreplaqué ou mélaminé hydrofuge, chants bien protégés (eau)."] }],
    ["desserte_tour", { titre: "Desserte / servante de tour à bois", cat: "Atelier", mots: "tour a bois tournage gouges rangement desserte servante", resume: "Caisson à tiroirs peu profonds pour gouges, mandrins et abrasifs, à placer derrière le tour.", p: { L: [500, 1000, 700], H: [700, 1000, 850], P: [350, 550, 450], tir: [3, 6, 4] }, fix: { socle: "roulettes", hs: 80 }, pan: "CP18", quinc: [["Mousse ou tasseaux à encoches (calage des gouges)", 1]] }],
  ].forEach(([id, cfg]) => add(id, F.caisson(cfg)));

  [
    ["console_entree", { titre: "Console d'entrée", cat: "Maison", mots: "console entree couloir etroite meuble cles", resume: "Table étroite avec tablette basse pour paniers ou chaussures.", p: { L: [700, 1500, 1000], l: [250, 400, 300], H: [750, 900, 800] }, fix: { tablette: true, fin: true } }],
    ["table_lego", { titre: "Table de jeu / table Lego", cat: "Enfants", mots: "lego jeu enfant table activites playmobil train", resume: "Table basse d'activités avec grande tablette de rangement dessous.", p: { L: [800, 1500, 1000], l: [500, 900, 700], H: [400, 600, 500] }, fix: { tablette: true, fin: true } }],
    ["table_couture", { titre: "Table de couture / loisirs créatifs", cat: "Maison", mots: "couture machine a coudre loisirs creatifs scrapbooking table", resume: "Table de travail stable avec tablette basse pour tissus et matériel.", p: { L: [1000, 1800, 1400], l: [500, 800, 650], H: [720, 900, 750] }, fix: { tablette: true, voile: true } }],
    ["etabli_enfant", { titre: "Établi d'enfant", cat: "Enfants", mots: "etabli enfant bricolage outils jouet atelier", resume: "Petit établi robuste à hauteur d'enfant, tablette à outils.", p: { L: [600, 1000, 800], l: [350, 500, 400], H: [500, 700, 600] }, fix: { tablette: true, fin: true } }],
  ].forEach(([id, cfg]) => add(id, F.table(cfg)));

  [
    ["etagere_semis", { titre: "Étagère de semis (avec éclairage)", cat: "Jardinage", mots: "semis plants etagere lampe led germination interieur horticole", resume: "Étagère à 3–5 niveaux ; une réglette LED horticole sous chaque tablette, 10–15 cm au-dessus des plants.", p: { L: [600, 1500, 1200], H: [1000, 1900, 1600], P: [300, 600, 450], n: [3, 5, 4] }, quinc: [["Réglettes LED horticoles (une par niveau)", 4], ["Minuteur (16 h/jour)", 1]], etapes: ["Fixer les réglettes LED sous chaque tablette par des chaînettes réglables (on les remonte quand les plants grandissent).", "Minuteur 14–16 h par jour ; un petit ventilateur renforce les tiges."] }],
    ["etagere_bacs_atelier", { titre: "Étagère à bacs de rangement (atelier)", cat: "Atelier", mots: "bacs a bec visserie rangement atelier garage etagere", resume: "Étagère peu haute entre les tablettes, pour bacs à bec ou boîtes à chaussures.", p: { L: [600, 1800, 1000], H: [800, 2000, 1500], P: [200, 450, 300], n: [4, 8, 6] }, charge: "lourde" }],
  ].forEach(([id, cfg]) => add(id, F.etagere(cfg)));

  [
    ["abri_herisson", { titre: "Abri à hérisson", cat: "Animaux", ext: true, mots: "herisson abri jardin faune hibernation refuge", resume: "Boîte sans fond à entrée en chicane (anti-chat), toit en pente, remplie de foin et feuilles.", p: { L: [350, 500, 400], P: [300, 450, 350], H: [200, 300, 250] }, fix: { fond: "aucun", toit: true }, quinc: [["Foin / feuilles sèches", 1]], etapes: ["Entrée 13 × 13 cm sur une face, cloison intérieure en chicane à 15 cm de l'entrée.", "Pas de traitement, pas de peinture ; poser au calme, au pied d'une haie, couvrir de branchages."] }],
    ["cagette", { titre: "Cagette / caisse à pommes", cat: "Rangement", mots: "cagette caisse pommes fruits legumes rangement deco", resume: "Caisse à claire-voie à poignées : stockage de fruits, rangement, étagère empilable.", p: { L: [400, 600, 500], P: [250, 400, 350], H: [200, 350, 280] }, fix: { fond: "lattes", poignee: "cotes" } }],
    ["plumier", { titre: "Plumier / boîte à crayons", cat: "Petits objets", mots: "plumier crayons stylos boite ecole couvercle", resume: "Petite boîte à couvercle posé et compartiments.", p: { L: [180, 300, 220], P: [50, 120, 70], H: [30, 80, 45], nc: [0, 2, 1] }, fix: { couvercle: "pose", e: 8 }, bois: "chene" }],
    ["boite_mouchoirs", { titre: "Boîte à mouchoirs", cat: "Petits objets", mots: "mouchoirs boite cache salle de bain", resume: "Cache-boîte de mouchoirs à fente, couvercle amovible.", p: { L: [230, 280, 250], P: [110, 140, 125], H: [80, 140, 100] }, fix: { couvercle: "pose", e: 10 }, bois: "chene", etapes: ["Fente de 25 × 140 mm dans le couvercle : 2 trous Ø 25 aux bouts + scie sauteuse, chants poncés."] }],
    ["boite_graines", { titre: "Boîte à graines (grainothèque)", cat: "Jardinage", mots: "graines semences sachets boite classement grainotheque", resume: "Boîte à couvercle avec intercalaires pour classer les sachets par mois de semis.", p: { L: [200, 450, 300], P: [120, 200, 150], H: [100, 160, 130], nc: [2, 12, 5] }, fix: { couvercle: "charniere", e: 10 }, bois: "pin" }],
    ["urne_bouchons", { titre: "Cadre-urne à bouchons / capsules", cat: "Déco", mots: "bouchons liege capsules biere collection cadre urne deco", resume: "Caisson plat vitré avec fente en haut : on y glisse bouchons de liège ou capsules.", p: { L: [250, 600, 350], P: [80, 150, 90], H: [300, 800, 450] }, fix: { couvercle: "pose" }, quinc: [["Plexiglas 3 mm (face avant)", 1]] }],
    ["pouf_coffre", { titre: "Pouf-coffre", cat: "Maison", mots: "pouf coffre assise rangement coussin ottoman", resume: "Cube de rangement à couvercle rembourré qui sert d'assise.", p: { L: [350, 600, 420], P: [350, 600, 420], H: [350, 450, 400] }, fix: { couvercle: "pose", pieds: 0 }, pan: "CP18", quinc: [["Mousse 50 mm + tissu d'ameublement (couvercle)", 1], ["Agrafes", 100], ["Patins feutre", 4]] }],
    ["lit_chien", { titre: "Lit / panier pour chien", cat: "Animaux", mots: "chien panier lit couchage animal", resume: "Bac bas en bois à entrée surbaissée, pour un coussin du commerce.", p: { L: [500, 1200, 800], P: [400, 900, 600], H: [150, 300, 200] }, fix: { pieds: 0 }, quinc: [["Coussin / matelas pour chien", 1], ["Patins", 4]], etapes: ["Découper un creux d'entrée de 100 mm sur la face avant (scie sauteuse), arrondir les angles."] }],
    ["boite_jeu_cartes", { titre: "Boîte à jeux de cartes", cat: "Jeux", mots: "cartes jeu boite rangement tarot belote", resume: "Boîte à couvercle coulissant pour 2 à 4 jeux de cartes.", p: { L: [100, 250, 160], P: [70, 110, 100], H: [30, 80, 50], nc: [1, 3, 1] }, fix: { couvercle: "pose", e: 8 }, bois: "chene" }],
  ].forEach(([id, cfg]) => add(id, Object.assign(F.boite(cfg), { noFix: true })));

  [
    ["chassis_toile", { titre: "Châssis pour toile de peinture", cat: "Déco", mots: "chassis toile peinture artiste tableau tendre", resume: "Cadre de tasseaux (avec traverse au-delà de 80 cm) sur lequel on tend une toile de lin ou coton.", p: { l: [200, 1500, 600], H: [200, 1500, 800], b: [35, 70, 45] }, fix: { fond: "aucun" }, bois: "pin", quinc: () => [["Toile de lin / coton brut", 1], ["Agrafes inox 8 mm", 80], ["Clés de tension (option)", 8]] }],
    ["cadre_vitrine", { titre: "Cadre vitrine (cadre profond)", cat: "Déco", mots: "cadre vitrine profond objets souvenir papillon maillot shadow box", resume: "Cadre profond vitré pour objets, souvenirs, maillot, collection.", p: { l: [150, 900, 300], H: [150, 900, 400], b: [30, 60, 40] }, fix: { fond: "panneau" }, quinc: () => [["Verre ou plexiglas 2–3 mm", 1], ["Épingles / colle pour fixer les objets", 1]] }],
    ["volet_battant", { titre: "Volet battant en lames", cat: "Maison", mots: "volet battant fenetre lames exterieur bois", resume: "Volet extérieur : cadre et lames verticales, ferrures du commerce.", p: { l: [300, 800, 500], H: [600, 2200, 1200], b: [70, 120, 90] }, fix: { fond: "lames" }, bois: "douglas", quinc: () => [["Pentures + gonds", 2], ["Arrêts de volet / espagnolette", 1]] }],
  ].forEach(([id, cfg]) => add(id, Object.assign(F.cadreM(cfg), { noFix: true })));

  [
    ["porte_casseroles", { titre: "Barre à casseroles / à ustensiles", cat: "Maison", mots: "cuisine casseroles ustensiles barre crochets suspendre", resume: "Planche murale + tringle à crochets pour casseroles et ustensiles.", p: { L: [400, 1500, 800], nb: [1, 2, 1] }, fix: { barres: true, bp: 60, bh: 30, barreNom: "Tringle (tube Ø 20 ou tasseau)" }, quinc: (p) => [["Crochets en S", Math.ceil(p.L / 80)]] }],
    ["porte_tasses", { titre: "Porte-tasses / porte-mugs mural", cat: "Maison", mots: "tasses mugs cafe cuisine crochets mural", resume: "Planche avec chevilles inclinées pour suspendre les tasses, tablette au-dessus.", p: { L: [300, 900, 500], nb: [3, 10, 6] }, fix: { tablette: 120, consoles: true, bras: 80, brasNom: "Cheville (tourillon Ø 15 incliné)" } }],
    ["porte_verres_pied", { titre: "Porte-verres à pied (sous meuble)", cat: "Maison", mots: "verres a pied vin bar rail suspendre", resume: "Rails en T vissés sous une tablette : les verres glissent par le pied.", p: { L: [250, 600, 400], nb: [2, 6, 4] }, fix: { barres: true, bp: 45, bh: 20, barreNom: "Rail en T (2 tasseaux collés)" }, etapes: ["Chaque rail = tasseau 20 × 45 + latte 10 × 70 collée dessous (forme de T) ; écart entre rails : diamètre du pied + 5 mm."] }],
    ["porte_skate", { titre: "Support mural skate / surf / snowboard", cat: "Rangement", mots: "skate skateboard surf snowboard planche mural support", resume: "Deux bras en bois dur où la planche repose à plat.", p: { L: [250, 500, 350], nb: [2, 2, 2] }, fix: { bras: 160, brasNom: "Bras porteur" } }],
    ["porte_ski", { titre: "Râtelier à skis / bâtons", cat: "Rangement", mots: "ski skis batons rangement garage mural", resume: "Planche murale à bras doubles : une paire de skis par encoche.", p: { L: [400, 1500, 800], nb: [2, 8, 4] }, fix: { bras: 150, brasNom: "Bras à encoche" } }],
    ["porte_rouleau_wc", { titre: "Porte-rouleau WC + tablette", cat: "Maison", mots: "papier toilette wc rouleau porte tablette", resume: "Planche murale, broche en tourillon et petite tablette pour le téléphone.", p: { L: [150, 300, 200], nb: [1, 2, 1] }, fix: { tablette: 100, bras: 130, brasNom: "Broche (tourillon Ø 25)" } }],
    ["porte_essuie_tout", { titre: "Porte-essuie-tout mural", cat: "Maison", mots: "essuie tout papier cuisine rouleau", resume: "Deux joues et une broche, à visser sous un meuble ou au mur.", p: { L: [280, 320, 300], nb: [1, 1, 1] }, fix: { bras: 120, brasNom: "Joue / broche" } }],
    ["porte_papier_cadeau", { titre: "Dérouleur à papier cadeau / kraft", cat: "Rangement", mots: "papier cadeau kraft rouleaux derouleur atelier emballage", resume: "Planche murale à 2–4 tringles pour rouleaux, avec barre de coupe.", p: { L: [600, 1200, 800], nb: [2, 4, 3] }, fix: { barres: true, bp: 100, bh: 30, barreNom: "Tringle à rouleau" } }],
    ["porte_casque", { titre: "Porte-casque / porte-manteau d'atelier", cat: "Rangement", mots: "casque moto velo ecouteurs support mural", resume: "Bras arrondi en bois dur qui garde la forme du casque.", p: { L: [150, 600, 200], nb: [1, 3, 1] }, fix: { bras: 140, brasNom: "Bras arrondi" } }],
    ["porte_torchons", { titre: "Porte-torchons / barre à serviettes", cat: "Maison", mots: "torchons serviettes cuisine barre", resume: "Planche murale à 1–3 barres de tourillon.", p: { L: [300, 800, 500], nb: [1, 3, 2] }, fix: { barres: true, bp: 50, bh: 25, barreNom: "Barre (tourillon Ø 20)" } }],
    ["rack_gouges", { titre: "Râtelier à gouges et ciseaux", cat: "Atelier", mots: "gouges ciseaux a bois tournage ratelier rangement mural outils", resume: "Planche murale avec barre percée : gouges de tournage et ciseaux rangés pointe en bas, visibles d'un coup d'œil.", p: { L: [300, 1000, 600], nb: [1, 2, 2] }, fix: { barres: true, bp: 60, bh: 45, barreNom: "Barre percée (trous Ø 20–30)" }, etapes: ["Percer la barre de trous Ø 20 à 30 tous les 50 mm (Forstner), puis scier une fente vers l'avant pour passer la tige des outils.", "Placer près du tour, hors des projections de copeaux."] }],
  ].forEach(([id, cfg]) => add(id, Object.assign(F.murale(cfg), { noFix: true })));

  // =================== MODÈLES SPÉCIFIQUES ===================
  addN("table_murale_rabattable", {
    titre: "Table murale rabattable", cat: "Maison", mots: "table rabattable murale pliante petit espace studio balcon gain de place",
    resume: "Plateau à charnières sur un tasseau mural, soutenu par une jambe repliable : une table qui disparaît contre le mur.",
    params: [DIM("L", "Largeur", 600, 1400, 900), DIM("l", "Profondeur du plateau", 400, 800, 600), DIM("H", "Hauteur", 700, 1050, 750), pBois("pin", BOIS_ALL), C.lib.pPlat("jointif")],
    build(p) { const k = K(p), { L, l, H } = p; k.ca("Tasseau mural", 0, 0, H - k.e - 70, L, 45, 70); k.plateau("Plateau", 0, 45, H - k.e, L, l, 0); k.ta("Jambe repliable", R(L / 2 - 22), l - 60, 0, 45, 45, H - k.e - 45); k.ta("Traverse de jambe (sous plateau)", R(L / 2 - 150), l - 60, H - k.e - 45, 300, 45, 45); return k.b; },
    montage: () => [["Tasseau mural", ["Tasseau mural"]], ["Plateau", ["Plateau"]], ["Jambe", ["Jambe repliable", "Traverse de jambe (sous plateau)"]]],
    quinc: (p) => [["Charnières piano ou 3 charnières fortes", 1], ["Charnière de jambe", 1], ["Vis 6×100 + chevilles (tasseau, mur porteur)", Math.ceil(p.L / 300) + 1], ["Loquet / tourniquet (plateau replié)", 1]],
    etapes: () => ["Fixer le tasseau dans un mur porteur (chevilles adaptées), à hauteur = hauteur de table − épaisseur du plateau.", "Assembler le plateau (planches collées ou panneau), le relier au tasseau par la charnière piano.", "Jambe articulée sous le plateau par une charnière ; elle se replie à plat contre le plateau.", "Variante sans jambe : 2 consoles rabattables métalliques du commerce (jusqu'à 80 kg)."],
  });

  addN("etagere_angle", {
    titre: "Étagère d'angle", cat: "Rangement", mots: "angle coin etagere triangle murale quart de rond",
    resume: "Tablettes triangulaires (ou en quart de rond) fixées entre deux montants dans un angle de mur.",
    params: [DIM("C", "Côté le long du mur", 200, 500, 300), DIM("H", "Hauteur", 400, 2000, 1200), NB("n", "Tablettes", 2, 8, 4), sel("forme", "Forme des tablettes", [["tri", "Triangle"], ["rond", "Quart de rond"]], "rond"), pBois("pin", BOIS_ALL)],
    build(p) { const k = K(p), { C: c, H, n } = p; k.pl("Montant mural (gauche)", 0, 0, 0, k.e, c, H); k.pl("Montant mural (droit)", k.e, 0, 0, c - k.e, k.e, H);
      for (let i = 0; i < n; i++) { const z = R(100 + i * (H - 200) / Math.max(1, n - 1)); tab(k, "Tablette (" + (p.forme === "rond" ? "quart de rond" : "triangle") + ")", k.e, k.e, z, c - k.e, c - k.e); } return k.b; },
    plan2d(p) { const c = p.C; const d = p.forme === "rond" ? `M0,0 L${c},0 A${c},${c} 0 0 1 0,${c} Z` : `M0,0 L${c},0 L0,${c} Z`; return { svg: svgMM(c + 10, c + 10, `<path d="${d}" transform="translate(5 5)" ${PIECE}/>${TXT(15, 20, "angle du mur", 8)}`) }; },
    montage: () => [["Montants", ["Montant mural (gauche)", "Montant mural (droit)"]], ["Tablettes", ["Tablette (quart de rond)", "Tablette (triangle)"]]],
    quinc: (p) => [["Vis 4×50 + colle", p.n * 4 + 6], ["Vis + chevilles murales", 6]],
    etapes: () => ["Coller les planches de chaque tablette, puis découper la forme avec le gabarit (scie sauteuse, ou défonceuse au compas pour un arrondi parfait).", "Visser les deux montants en L, puis les tablettes en vissant à travers les montants.", "Fixer dans l'angle ; vérifier que l'angle du mur fait bien 90° (sinon reprendre le gabarit)."],
  });

  addN("etagere_flottante", {
    titre: "Étagère flottante (fixation invisible)", cat: "Rangement", mots: "etagere flottante invisible cachee murale planche epaisse",
    resume: "Tablette épaisse creusée à l'arrière, enfilée sur un tasseau ou des tiges fixés au mur : aucune fixation visible.",
    params: [DIM("L", "Longueur", 300, 1600, 800), DIM("P", "Profondeur", 120, 300, 200), sel("sys", "Fixation", [["tiges", "Tiges acier Ø 12 (perçage profond)"], ["tasseau", "Tasseau mural caché (tablette en caisson)"]], "tasseau"), pBois("chene", BOIS_ALL)],
    build(p) { const k = K(p), { L, P } = p; if (p.sys === "tasseau") { k.ta("Tasseau mural (caché)", 0, 0, 0, L - 20, 45, 45); tab(k, "Dessus", 0, 0, 45, L, P); tab(k, "Dessous", 0, 0, -k.e, L, P); k.pl("Face avant", 0, P - k.e, 0, L, k.e, 45); [0, L - k.e].forEach((x) => k.pl("Joue", x, 45, 0, k.e, P - 45 - k.e, 45)); }
      else { tab(k, "Tablette (2 épaisseurs collées)", 0, 0, 0, L, P); tab(k, "Tablette (2 épaisseurs collées)", 0, 0, k.e, L, P); } return k.b; },
    montage: () => [["Fixation murale", ["Tasseau mural (caché)"]], ["Tablette", ["Dessus", "Dessous", "Face avant", "Joue", "Tablette (2 épaisseurs collées)"]]],
    quinc: (p) => p.sys === "tiges" ? [["Tiges acier Ø 12 × 200 (ou supports d'étagère invisibles)", Math.max(2, Math.ceil(p.L / 300))], ["Chevilles chimiques / à expansion", Math.max(2, Math.ceil(p.L / 300))]] : [["Vis 6×100 + chevilles (tasseau)", Math.max(3, Math.ceil(p.L / 250))], ["Vis 4×40 + colle", 20]],
    etapes: (p) => p.sys === "tiges" ? ["Coller 2 épaisseurs pour une tablette d'au moins 45 mm.", "Percer dans le chant arrière des trous Ø 12,5 de 150 mm de profondeur, parfaitement parallèles (gabarit + perceuse à colonne ou guide).", "Sceller les tiges au mur de niveau, enfiler la tablette (un léger biais vers le haut compense la flèche)."]
      : ["Fixer le tasseau au mur de niveau, dans des chevilles adaptées.", "Assembler dessus, dessous, face et joues en caisson : il s'emboîte sur le tasseau et se visse par-dessous.", "Charge raisonnable : livres légers, déco ; pas de charge lourde en porte-à-faux sur plaque de plâtre."],
  });

  addN("lit_plateforme", {
    titre: "Lit plateforme à tiroirs", cat: "Maison", mots: "lit plateforme tiroirs rangement sommier coffre chambre adulte",
    resume: "Lit bas sur caissons : le matelas repose sur des lattes, des tiroirs de rangement coulissent dessous.",
    params: [DIM("L", "Largeur du matelas", 900, 1800, 1400), DIM("Lm", "Longueur du matelas", 1900, 2000, 1900), DIM("H", "Hauteur du sommier", 300, 500, 400), NB("tir", "Tiroirs par côté", 0, 3, 2), pPan("CP18"), pBois("pin", BOIS_INT)],
    build(p) { const k = K(p), e = k.pe, { L, Lm, H } = p, W = L + 2 * e, Lg = Lm + 2 * e;
      [0, W - e].forEach((x) => k.pa("Côté", x, 0, 0, e, Lg, H)); [0, Lg - e].forEach((y) => k.pa("Tête / pied", e, y, 0, L, e, H)); k.pa("Cloison centrale", R(W / 2 - e / 2), e, 0, e, Lm, H - k.e);
      for (let y = e + 40; y < Lg - e - 60; y += 140) k.pl("Latte de sommier", e, y, H - k.e, L, 70, k.e);
      for (let i = 0; i < p.tir; i++) { const tl = R((Lm - 20) / Math.max(1, p.tir)); [-e, W].forEach((x) => { const n0 = k.b.length; k.pa("Façade de tiroir", x, R(e + 10 + i * tl), 30, e, tl - 10, H - 80); k.b.slice(n0).forEach((bx) => { bx.cache = true; }); }); }
      return k.b; },
    montage: () => [["Caisson", ["Côté", "Tête / pied", "Cloison centrale"]], ["Lattes", ["Latte de sommier"]], ["Tiroirs", ["Façade de tiroir"]]],
    quinc: (p) => [["Vis 4×50 + colle", 60], ["Roulettes de tiroir sous-lit (ou coulisses)", p.tir * 2 * 4], ["Poignées", p.tir * 2]],
    etapes: (p) => ["Assembler le cadre (côtés, tête, pied) et la cloison centrale : elle porte les lattes au milieu.", "Lattes tous les 7 cm d'écart maxi (aération du matelas), vissées.", p.tir ? `Tiroirs : caissons simples sur roulettes, ${p.tir} par côté, ouverture dans les côtés (découper les côtés à la scie plongeante).` : "Sans tiroirs : le caisson peut aussi s'ouvrir par le dessus (panneau relevable sur vérins).", "Contreplaqué ou lattes en pin ; finition huile ou peinture."],
  });

  addN("tabouret_pliant", {
    titre: "Tabouret pliant en X", cat: "Maison", mots: "tabouret pliant x camping peche pliable leger",
    resume: "Deux cadres en X articulés par une tige ; l'assise est une toile ou des lattes.",
    params: [DIM("H", "Hauteur d'assise", 350, 650, 450), DIM("l", "Largeur", 300, 450, 350), sel("assise", "Assise", [["toile", "Toile / sangle"], ["lattes", "Lattes"]], "toile"), pBois("chene", ["chene", "pin", "douglas"])],
    build(p) { const k = K(p), { H, l } = p, Lj = R(H * 1.2); [0, l + 45].forEach((y) => { k.ta("Pied (cadre extérieur)", 0, y, 0, 45, 30, Lj); k.ta("Pied (cadre intérieur)", 120, y + (y ? -30 : 30), 0, 45, 30, Lj); });
      k.ta("Traverse haute", 0, 0, Lj - 45, 45, l + 75, 45); k.ta("Traverse haute", 120, 30, Lj - 45, 45, l + 15, 45); k.ta("Barreau bas", 0, 0, 80, 30, l + 75, 30);
      if (p.assise === "lattes") for (let i = 0; i < 3; i++) k.pl("Latte d'assise", -20 + i * 60, 0, Lj, 55, l + 75, 15); return k.b; },
    montage: () => [["Cadres", ["Pied (cadre extérieur)", "Pied (cadre intérieur)", "Barreau bas"]], ["Traverses + assise", ["Traverse haute", "Latte d'assise"]]],
    quinc: (p) => [["Tige filetée M8 + écrous borgnes + rondelles (axe)", 1], p.assise === "toile" ? ["Toile épaisse / sangle 50 mm + clous tapissier", 1] : ["Vis 4×30", 12]],
    etapes: () => ["Cadre intérieur assez étroit pour passer dans l'extérieur ; percer l'axe à mi-longueur des pieds (les deux cadres ensemble, serrés).", "Traverses hautes en tenon-mortaise ou tourillons collés (pas de vis seules sur un siège pliant).", "Toile tendue entre les 2 traverses hautes : elle limite l'ouverture."],
  });

  addN("adirondack", {
    titre: "Fauteuil Adirondack", cat: "Jardin", ext: true, mots: "fauteuil adirondack jardin terrasse chaise longue lattes accoudoirs larges",
    resume: "Le fauteuil de jardin à grands accoudoirs : assise basse inclinée, dossier en éventail. Gabarits des pièces courbes fournis.",
    params: [DIM("l", "Largeur d'assise", 500, 650, 550), pBois("douglas", BOIS_EXT)],
    build(p) { const k = K(p), l = p.l, e = k.e, W = l + 2 * e;
      [0, W - e].forEach((x) => k.pl("Longeron d'assise (gabarit)", x, 0, 150, e, 850, k.w)); k.pl("Pied avant", -e, 30, 0, e, 90, 560); k.pl("Pied avant", W, 30, 0, e, 90, 560);
      for (let i = 0; i < 6; i++) k.pl("Latte d'assise", 0, 40 + i * 75, 250 - i * 10, W, 65, e);
      for (let i = 0; i < 6; i++) k.pl("Latte de dossier (gabarit)", R(i * W / 6), 520, 280, R(W / 6 - 6), e, 860);
      k.pl("Traverse de dossier", -40, 500, 560, W + 80, e, 70); k.pl("Accoudoir (gabarit)", -e - 80, -20, 560, 140, 720, e); k.pl("Accoudoir (gabarit)", W - 60, -20, 560, 140, 720, e); return k.b; },
    plan2d() { const s = (pts) => pts.map((q) => q.join(",")).join(" ");
      const lg = `<polygon points="${s([[0, 90], [850, 0], [850, 145], [120, 145], [0, 140]])}" ${PIECE}/>${TXT(300, 120, "Longeron × 2 (850)", 12)}`;
      const ac = `<path d="M0,0 L640,0 Q720,0 720,70 Q720,140 640,140 L0,140 Z" transform="translate(0 180)" ${PIECE}/>${TXT(200, 260, "Accoudoir × 2 (720 × 140)", 12)}`;
      const ds = `<path d="M0,860 L0,120 Q45,0 90,120 L90,860 Z" transform="translate(760 0)" ${PIECE}/>${TXT(770, 900, "Latte de dossier (haut arrondi)", 11)}`;
      return { svg: svgMM(880, 920, lg + ac + ds) }; },
    montage: () => [["Longerons + pieds avant", ["Longeron d'assise (gabarit)", "Pied avant"]], ["Assise", ["Latte d'assise"]], ["Dossier", ["Traverse de dossier", "Latte de dossier (gabarit)"]], ["Accoudoirs", ["Accoudoir (gabarit)"]]],
    quinc: () => [["Vis inox 5×50", 80], ["Boulons inox M8 × 80 (pieds / longerons)", 4]],
    etapes: () => ["Imprimer les gabarits (longeron, accoudoir, latte de dossier), les reporter sur les planches, découper à la scie sauteuse, poncer les courbes.", "Longerons inclinés : avant à 360 mm du sol, arrière posé au sol ; boulonner les pieds avant.", "Lattes d'assise vissées inox (écart 10 mm), puis traverse basse du dossier.", "Lattes de dossier en éventail, accoudoirs posés sur les pieds avant et la traverse haute du dossier.", "Le dessin simplifie les inclinaisons : assise à ≈ 15°, dossier à ≈ 110° de l'assise."],
  });

  addN("banc_arbre", {
    titre: "Banc tour d'arbre (carré)", cat: "Jardin", ext: true, mots: "banc arbre tour carre jardin autour du tronc hexagonal",
    resume: "Quatre bancs assemblés en carré autour d'un tronc, lattes coupées à 45° aux angles.",
    params: [DIM("D", "Côté intérieur (tronc + 15 cm de jeu)", 400, 1200, 600), DIM("pr", "Profondeur d'assise", 300, 500, 400), DIM("H", "Hauteur d'assise", 400, 480, 450), pBois("douglas", BOIS_EXT)],
    build(p) { const k = K(p), { D, pr, H } = p, O = D + 2 * pr, nl = Math.max(2, Math.floor((pr + 8) / (k.w + 8))), z = H - k.e;
      for (let i = 0; i < nl; i++) { const o = R(i * (k.w + 8)), Li = O - 2 * o; k.pl("Latte d'assise (bouts à 45°)", o, o, z, Li, k.w, k.e); k.pl("Latte d'assise (bouts à 45°)", o, O - o - k.w, z, Li, k.w, k.e); k.pl("Latte d'assise (bouts à 45°)", o, o + k.w, z, k.w, Li - 2 * k.w, k.e); k.pl("Latte d'assise (bouts à 45°)", O - o - k.w, o + k.w, z, k.w, Li - 2 * k.w, k.e); }
      [[0, 0], [O - 70, 0], [0, O - 70], [O - 70, O - 70], [pr - 70, pr - 70], [O - pr, pr - 70], [pr - 70, O - pr], [O - pr, O - pr]].forEach(([x, y]) => k.ca("Pied", x, y, 0, 70, 70, z));
      [[0, 0, O, 45], [0, O - 45, O, 45]].forEach(([x, y, dx, dy]) => k.ta("Traverse sous assise", x, y, z - 45, dx, dy, 45)); [[0, 45, 45, O - 90], [O - 45, 45, 45, O - 90]].forEach(([x, y, dx, dy]) => k.ta("Traverse sous assise", x, y, z - 45, dx, dy, 45)); return k.b; },
    montage: () => [["Pieds + traverses", ["Pied", "Traverse sous assise"]], ["Assise", ["Latte d'assise (bouts à 45°)"]]],
    quinc: () => [["Vis inox 5×60", 120], ["Boulons M8 (liaison des 4 bancs)", 8]],
    etapes: (p) => [`Quatre bancs identiques en trapèze ; chaque rangée de lattes est coupée à 45° aux deux bouts (scie à onglets), la plus longue fait ${p.D + 2 * p.pr} mm.`, "Monter chaque banc sur ses pieds intérieurs et extérieurs, puis les relier autour du tronc par boulons.", "Laisser 7–8 cm de jeu au tronc (croissance) ; poser les pieds sur des dalles, sans couper les racines.", "Variante hexagonale : 6 bancs, coupes à 30°."],
  });

  addN("balancelle", {
    titre: "Balancelle de jardin", cat: "Jardin", ext: true, mots: "balancelle jardin balancoire banc suspendu portique",
    resume: "Portique en A et banc suspendu par chaînes. Structure en poteaux 70 × 70 (ou plus fort).",
    params: [DIM("L", "Largeur du banc", 1000, 1800, 1300), DIM("H", "Hauteur du portique", 1800, 2300, 2000), pBois("douglas", BOIS_EXT)],
    build(p) { const k = K(p), { L, H } = p, W = L + 600, D = R(H * 0.7);
      [0, W - 70].forEach((x) => { k.ca("Jambe du A (inclinée en vrai)", x, 0, 0, 70, 70, H); k.ca("Jambe du A (inclinée en vrai)", x, D - 70, 0, 70, 70, H); k.ca("Pied / patin", x, 0, 0, 70, D, 70); k.ca("Entretoise du A", x, 70, 700, 70, D - 140, 70); });
      k.ca("Poutre haute (doublée)", 0, R(D / 2 - 70), H, W, 70, 70); k.ca("Poutre haute (doublée)", 0, R(D / 2), H, W, 70, 70);
      const x0 = 300, y0 = R(D / 2 - 250); for (let i = 0; i < 4; i++) k.pl("Latte d'assise", x0, y0 + i * (k.w + 8), 450, L, k.w, k.e);
      k.ta("Cadre d'assise", R(x0 + L / 2 - 22), y0, 410, 45, 500, 45); [x0, x0 + L - 45].forEach((x) => { k.ta("Cadre d'assise", x, y0, 410, 45, 500, 45); k.ta("Montant de dossier", x, y0 + 480, 450, 45, 45, 500); });
      for (let i = 0; i < 3; i++) k.pl("Latte de dossier", x0, y0 + 525, 550 + i * (k.w + 10), L, k.e, k.w); return k.b; },
    montage: () => [["Portique", ["Jambe du A (inclinée en vrai)", "Pied / patin", "Entretoise du A", "Poutre haute (doublée)"]], ["Banc", ["Cadre d'assise", "Montant de dossier", "Latte d'assise", "Latte de dossier"]]],
    quinc: () => [["Crochets de balançoire à roulement (charge ≥ 200 kg)", 2], ["Chaînes galvanisées + mousquetons", 4], ["Boulons M12 traversants", 12], ["Vis inox 5×60", 60], ["Pieux / ancrages de sol", 4]],
    etapes: () => ["Jambes en A inclinées (≈ 15° de chaque côté), boulonnées en haut sur la poutre doublée et reliées par une entretoise.", "Ancrer les pieds au sol (pieux) : une balancelle oscille et peut faire basculer un portique libre.", "Banc : cadre, lattes d'assise et de dossier, suspendu par 4 chaînes à 2 crochets à roulement (pas de simple piton).", "Vérifier chaque printemps les crochets et l'état du bois."],
  });

  addN("support_hamac", {
    titre: "Support de hamac autoportant", cat: "Jardin", ext: true, mots: "hamac support pied autoportant jardin sans arbre",
    resume: "Longrine au sol et deux mâts inclinés avec jambes de force : un hamac sans arbres.",
    params: [DIM("L", "Longueur du hamac (tendu)", 2800, 4000, 3300), pBois("douglas", BOIS_EXT)],
    build(p) { const k = K(p), L = p.L; k.ca("Longrine au sol (2 poteaux aboutés)", 0, 0, 0, L, 70, 70); k.ca("Patin transversal", 0, -400, 0, 70, 870, 70); k.ca("Patin transversal", L - 70, -400, 0, 70, 870, 70);
      k.ca("Mât (incliné à 30° en vrai)", 0, 0, 70, 70, 70, 1500); k.ca("Mât (incliné à 30° en vrai)", L - 70, 0, 70, 70, 70, 1500); k.ca("Jambe de force", 400, 0, 70, 70, 70, 700); k.ca("Jambe de force", L - 470, 0, 70, 70, 70, 700); return k.b; },
    montage: () => [["Base", ["Longrine au sol (2 poteaux aboutés)", "Patin transversal"]], ["Mâts", ["Mât (incliné à 30° en vrai)", "Jambe de force"]]],
    quinc: () => [["Boulons M12 traversants + rondelles", 10], ["Pitons à œil M12 (accroche du hamac)", 2], ["Éclisses métal (jonction de la longrine)", 2]],
    etapes: () => ["Les mâts sont inclinés vers l'extérieur (≈ 30° de la verticale) ; les jambes de force les tiennent à la longrine.", "Longrine en 2 poteaux aboutés par éclisses boulonnées (un seul poteau de 4 m est rarement disponible en 70 × 70).", "Bois de 70 × 70 : charge 1 adulte ; pour 2 personnes, passer en 90 × 90 ou doubler les mâts."],
  });

  addN("obelisque", {
    titre: "Obélisque / tuteur pyramidal", cat: "Jardinage", ext: true, mots: "obelisque tuteur pyramide plantes grimpantes pois haricots clematite rosier",
    resume: "Quatre montants en pyramide reliés par des traverses : support de grimpantes, haricots, pois, clématites.",
    params: [DIM("B", "Côté à la base", 300, 800, 500), DIM("H", "Hauteur", 1000, 2200, 1600), NB("n", "Niveaux de traverses", 2, 8, 4), pBois("douglas", BOIS_EXT)],
    build(p) { const k = K(p), { B, H, n } = p; legs4(B, B, 0, 45).forEach(([x, y]) => k.ta("Montant (incliné en vrai)", x, y, 0, 45, 45, H));
      for (let i = 0; i < n; i++) { const z = R(200 + i * (H - 400) / Math.max(1, n - 1)), b = R(B * (1 - 0.6 * z / H)), o = R((B - b) / 2); k.pl("Traverse", o, o - 20, z, b, 20, 40); k.pl("Traverse", o, B - o, z, b, 20, 40); } k.ta("Chapeau", R(B / 2 - 45), R(B / 2 - 45), H, 90, 90, 90); return k.b; },
    montage: () => [["Montants", ["Montant (incliné en vrai)"]], ["Traverses + chapeau", ["Traverse", "Chapeau"]]],
    quinc: (p) => [["Vis inox 4×40", p.n * 8 + 4], ["Boule / chapeau décoratif (option)", 1]],
    etapes: () => ["Couper les montants avec un biseau en haut et en bas (la pyramide se resserre vers le haut).", "Assembler 2 faces à plat, les relier par les traverses des 2 autres faces.", "Ficher les pieds de 20 cm en terre ou sur des piquets métalliques."],
  });

  addN("serre_bois", {
    titre: "Serre de jardin en bois et polycarbonate", cat: "Jardinage", ext: true, mots: "serre jardin polycarbonate bois potager tomates semis abri",
    resume: "Ossature en tasseaux et chevrons, toit à 2 pans, polycarbonate alvéolaire, porte et lucarne d'aération.",
    params: [DIM("L", "Longueur", 1500, 4000, 2500), DIM("P", "Largeur", 1200, 2500, 1800), DIM("H", "Hauteur des côtés", 1500, 2000, 1700), pBois("douglas", BOIS_EXT)],
    build(p) { const k = K(p), { L, P, H } = p, nx = Math.ceil(L / 800);
      k.ca("Lisse basse", 0, 0, 0, L, 70, 70); k.ca("Lisse basse", 0, P - 70, 0, L, 70, 70); k.ca("Lisse basse", 0, 70, 0, 70, P - 140, 70); k.ca("Lisse basse", L - 70, 70, 0, 70, P - 140, 70);
      for (let i = 0; i <= nx; i++) { const x = Math.min(L - 45, R(i * L / nx)); k.ta("Montant", x, 0, 70, 45, 45, H); k.ta("Montant", x, P - 45, 70, 45, 45, H); k.ta("Arbalétrier (2 pans, en biais en vrai)", x, 0, H + 70, 45, P, 45); }
      k.ta("Sablière", 0, 0, H + 70, L, 45, 45); k.ta("Sablière", 0, P - 45, H + 70, L, 45, 45); k.ta("Faîtage", 0, R(P / 2 - 22), H + 70 + R(P * 0.35), L, 45, 45);
      k.ta("Montant de porte", 0, R(P / 2 - 400), 70, 45, 45, H); k.ta("Montant de porte", 0, R(P / 2 + 355), 70, 45, 45, H); return k.b; },
    montage: () => [["Lisses basses", ["Lisse basse"]], ["Parois", ["Montant", "Sablière", "Montant de porte"]], ["Toiture", ["Arbalétrier (2 pans, en biais en vrai)", "Faîtage"]]],
    autresFourn: (p) => [["Polycarbonate alvéolaire 6 ou 10 mm", `≈ ${Math.ceil((2 * (p.L + p.P) * p.H + 2 * p.L * p.P * 0.6) / 1e6 * 1.15)} m²`], ["Profilés de jonction + bande d'obturation (alvéoles)", "selon plaques"], ["Lucarne d'aération (ou ouvre-fenêtre automatique à cire)", 1]],
    quinc: () => [["Vis inox à rondelle EPDM (polycarbonate)", 200], ["Vis inox 5×80 / équerres", 100], ["Charnières + loquet (porte)", 3], ["Ancrages (plots béton ou pieux)", 6]],
    etapes: () => ["Sol : lisses basses sur plots béton ou bordure, parfaitement d'équerre (diagonales) et de niveau.", "Montants tous les 80 cm maxi (largeur des plaques), sablières, arbalétriers et faîtage ; contreventer par des écharpes.", "Polycarbonate : alvéoles verticales, bandes d'obturation en haut (pleine) et en bas (respirante), pré-percer plus large (dilatation).", "Prévoir au moins 1/6 de la surface au sol en ouvrants (porte + lucarne) : une serre surchauffe vite.", "Une serre de plus de 5 m² demande une déclaration préalable en mairie."],
  });

  addN("abri_velos", {
    titre: "Abri à vélos / à poubelles ouvert", cat: "Jardin", ext: true, mots: "abri velos poubelles appentis toit garage velo exterieur",
    resume: "Appentis à toit monopente sur 4 poteaux, côtés en lames, ouvert devant.",
    params: [DIM("L", "Longueur", 1200, 3000, 2000), DIM("P", "Profondeur", 800, 1500, 1000), DIM("H", "Hauteur avant", 1300, 2000, 1600), pBois("douglas", BOIS_EXT)],
    build(p) { const k = K(p), { L, P, H } = p, Hb = H - 250;
      [[0, 0, H], [L - 70, 0, H], [0, P - 70, Hb], [L - 70, P - 70, Hb]].forEach(([x, y, h]) => k.ca("Poteau", x, y, 0, 70, 70, h));
      k.ca("Panne avant", 0, 0, H, L, 70, 70); k.ca("Panne arrière", 0, P - 70, Hb, L, 70, 70);
      for (let x = 0; x < L; x += 600) k.ta("Chevron (en pente en vrai)", Math.min(x, L - 45), -100, H + 70, 45, P + 200, 45);
      for (let z = 100; z < Hb - 50; z += k.w + 15) { k.pl("Lame de bardage (côtés, fond)", 0, P, z, L, k.e, k.w); k.pl("Lame de bardage (côtés, fond)", -k.e, 70, z, k.e, P - 70, k.w); k.pl("Lame de bardage (côtés, fond)", L, 70, z, k.e, P - 70, k.w); } return k.b; },
    montage: () => [["Poteaux + pannes", ["Poteau", "Panne avant", "Panne arrière"]], ["Toit", ["Chevron (en pente en vrai)"]], ["Bardage", ["Lame de bardage (côtés, fond)"]]],
    autresFourn: (p) => [["Couverture : bac acier, onduline ou polycarbonate", `${R((p.L + 200) * (p.P + 200) / 1e5) / 10} m²`]],
    quinc: () => [["Platines / pieds de poteau à visser ou sceller", 4], ["Vis inox 5×60", 150], ["Vis de couverture à rondelle", 40], ["Arceaux / râtelier vélos (option)", 1]],
    etapes: () => ["Poteaux sur platines dans des plots béton (40 × 40 × 50).", "Pannes avant et arrière (pente ≥ 10 % vers l'arrière), chevrons tous les 60 cm.", "Couverture vissée en sommet d'onde ; gouttière à l'arrière vers un récupérateur.", "Bardage à claire-voie (15 mm) : il ventile et laisse passer l'air."],
  });

  addN("douche_exterieure", {
    titre: "Douche extérieure (solaire)", cat: "Autonomie", ext: true, mots: "douche exterieure solaire jardin piscine camping sac solaire caillebotis",
    resume: "Paroi en lames sur deux poteaux, caillebotis au sol, pomme de douche alimentée par le tuyau ou un réservoir solaire.",
    params: [DIM("L", "Largeur de la paroi", 800, 1500, 1000), DIM("H", "Hauteur", 1900, 2400, 2200), pBois("douglas", BOIS_EXT)],
    build(p) { const k = K(p), { L, H } = p; k.ca("Poteau", 0, 0, 0, 70, 70, H); k.ca("Poteau", L - 70, 0, 0, 70, 70, H);
      for (let z = 300; z < H - 150; z += k.w + 15) k.pl("Lame de paroi", 0, 70, z, L, k.e, k.w);
      k.ta("Lambourde de caillebotis", 0, -900, 0, 45, 900, 45); k.ta("Lambourde de caillebotis", L - 45, -900, 0, 45, 900, 45); for (let y = -900; y < -50; y += 100) k.pl("Latte de caillebotis", 0, y, 45, L, 80, k.e);
      k.ta("Bras de pomme", R(L / 2 - 22), -400, H - 100, 45, 470, 45); return k.b; },
    montage: () => [["Poteaux + paroi", ["Poteau", "Lame de paroi"]], ["Caillebotis", ["Lambourde de caillebotis", "Latte de caillebotis"]], ["Bras de douche", ["Bras de pomme"]]],
    autresFourn: () => [["Kit douche de jardin (pomme, mitigeur ou robinet, flexible)", 1], ["Option solaire : 20–30 m de tuyau noir enroulé au soleil, ou réservoir noir 20–35 L", 1], ["Gravier drainant 20/40 sous le caillebotis", "0,2 m³"]],
    quinc: () => [["Platines de poteau / plots béton", 2], ["Vis inox 5×50", 80], ["Colliers de fixation du tuyau", 6]],
    etapes: () => ["Poteaux scellés (60 cm) ou sur platines, paroi en lames horizontales espacées de 15 mm (intimité + séchage).", "Caillebotis amovible sur un lit de gravier ou un puisard ; eaux grises vers le jardin seulement avec des savons biodégradables.", "Eau chaude gratuite : 25 m de tuyau noir au soleil = ≈ 12 L à 40–50 °C en 1 h d'été (tester avant : risque de brûlure)."],
  });

  addN("caillebotis", {
    titre: "Caillebotis / dalles de bois", cat: "Jardin", ext: true, mots: "caillebotis dalle bois terrasse douche salle de bain sol lattes",
    resume: "Lattes vissées sur des lambourdes : dalles pour douche, balcon, allée ou bord de piscine.",
    params: [DIM("L", "Longueur", 300, 1500, 500), DIM("l", "Largeur", 300, 1000, 500), NB("nb", "Nombre de dalles", 1, 30, 4), DIM("ecart", "Écart entre lattes", 3, 15, 6), pBois("douglas", BOIS_EXT)],
    build(p) { const k = K(p), { L, l, ecart } = p, lw = Math.min(k.w, 70), nl = Math.floor((L + ecart) / (lw + ecart));
      for (let d = 0; d < Math.min(p.nb, 4); d++) { const ox = d * (L + 30); [20, l - 65].forEach((y) => k.ta("Lambourde", ox + 20, y, 0, L - 40, 45, 30)); for (let i = 0; i < nl; i++) k.pl("Latte", ox + i * (lw + ecart), 0, 30, lw, l, k.e); }
      if (p.nb > 4) for (let d = 4; d < p.nb; d++) { [20, l - 65].forEach((y) => k.b.push(Object.assign(box("Lambourde", 0, y, 0, L - 40, 45, 30, "bois"), { stock: k.m.TA, cache: true }))); for (let i = 0; i < nl; i++) k.b.push(Object.assign(box("Latte", 0, 0, 30, lw, l, k.e, "bois"), { stock: k.m.PL, cache: true })); }
      return k.b; },
    montage: () => [["Lambourdes", ["Lambourde"]], ["Lattes", ["Latte"]]],
    quinc: (p) => [["Vis inox 4×40", p.nb * Math.floor((p.L + p.ecart) / (70 + p.ecart)) * 2]],
    etapes: (p) => [`Lattes refendues à 70 mm, chants arrondis (défonceuse quart-de-rond R3) ; cale d'écartement de ${p.ecart} mm.`, "Visser chaque latte sur les 2 lambourdes (pré-perçage, vis inox), en partant d'un bout avec une équerre de référence.", "Le dessin montre au plus 4 dalles ; la liste de débit les compte toutes."],
  });

  addN("ruche_warre", {
    titre: "Ruche Warré", cat: "Animaux", ext: true, mots: "ruche warre abeilles apiculture miel hausse toit coussin",
    resume: "Ruche « populaire » à hausses carrées identiques empilées, barrettes, coussin isolant et toit. Cotes intérieures de l'abbé Warré (300 × 300 × 210).",
    params: [NB("nh", "Nombre de hausses", 2, 6, 3), pBois("douglas", ["douglas", "pin", "libre"])],
    build(p) { const k = K(p), e = Math.max(k.e, 20), I = 300, W = I + 2 * e, Hh = 210;
      k.pl("Plateau / plancher (planches collées)", -40, -60, 0, W + 80, W + 100, k.e); k.ta("Pied", -40, -60, -150, 45, 45, 150); k.ta("Pied", W - 5, -60, -150, 45, 45, 150); k.ta("Pied", -40, W - 5, -150, 45, 45, 150); k.ta("Pied", W - 5, W - 5, -150, 45, 45, 150);
      for (let i = 0; i < p.nh; i++) { const z = k.e + i * Hh; k.pl("Hausse — paroi", 0, 0, z, W, e, Hh); k.pl("Hausse — paroi", 0, W - e, z, W, e, Hh); k.pl("Hausse — paroi", 0, e, z, e, I, Hh); k.pl("Hausse — paroi", W - e, e, z, e, I, Hh);
        for (let j = 0; j < 8; j++) k.pl("Barrette 24 × 9 (cire guide)", e, R(e + 12 + j * 36), z + Hh - 9, I, 24, 9); }
      const zt = k.e + p.nh * Hh; k.pl("Coussin (cadre + toile, rempli de paille)", 0, 0, zt, W, W, 100); k.pl("Toit (2 pans)", -40, -40, zt + 100, W + 80, W + 80, k.e); return k.b; },
    montage: () => [["Plancher + pieds", ["Plateau / plancher (planches collées)", "Pied"]], ["Hausses", ["Hausse — paroi", "Barrette 24 × 9 (cire guide)"]], ["Coussin + toit", ["Coussin (cadre + toile, rempli de paille)", "Toit (2 pans)"]]],
    autresFourn: () => [["Toile de jute (dessous du coussin)", 1], ["Paille / copeaux (isolant du coussin)", 1], ["Cire gaufrée (amorces de barrettes)", 1], ["Grille d'entrée / réducteur", 1]],
    quinc: (p) => [["Vis inox 5×60", p.nh * 12 + 30], ["Poignées de hausse (tasseaux)", p.nh * 2]],
    etapes: () => ["Bois non traité, sans odeur (douglas, pin, mélèze) ; aucune finition à l'intérieur ; extérieur à l'huile de lin.", "Hausses identiques et interchangeables : cotes intérieures exactes 300 × 300 × 210, assemblage à mi-bois ou rainures.", "Feuillure de 10 mm en haut des parois avant et arrière pour poser les 8 barrettes (écart 12 mm).", "Entrée de vol en bas, 120 × 15 mm. On ajoute les hausses PAR DESSOUS (nadiring).", "Déclarer ses ruches chaque année (déclaration obligatoire, même pour une seule)."],
  });

  addN("clapier", {
    titre: "Clapier (lapins, cochons d'Inde)", cat: "Animaux", ext: true, mots: "clapier lapin cochon d inde lapins cage bois grillage rongeur",
    resume: "Caisson surélevé à 2 compartiments (nid fermé + séjour grillagé), toit débordant, plancher amovible.",
    params: [DIM("L", "Longueur", 1000, 2000, 1400), DIM("P", "Profondeur", 500, 800, 650), DIM("H", "Hauteur", 500, 800, 600), pPan("CP18"), pBois("douglas", BOIS_EXT)],
    build(p) { const k = K(p), e = k.pe, { L, P, H } = p, hp = 500; legs4(L, P, 0, 45).forEach(([x, y]) => k.ta("Pied", x, y, 0, 45, 45, hp + H));
      k.pa("Plancher (amovible)", 45, 45, hp, L - 90, P - 90, e); k.pa("Dos", 45, P - 45 - e, hp + e, L - 90, e, H - e); k.pa("Côté", 45, 45, hp + e, e, P - 90 - e, H - e); k.pa("Côté", L - 45 - e, 45, hp + e, e, P - 90 - e, H - e);
      k.pa("Cloison du nid (trou Ø 200)", R(L * 0.35), 45, hp + e, e, P - 90 - e, H - e); k.pa("Porte du nid (pleine)", 45 + e, 45 - e, hp + e, R(L * 0.35) - 45 - e, e, H - e);
      k.ta("Cadre de porte grillagée", R(L * 0.35) + e, 45 - 45, hp + e, R(L * 0.65) - 90 - e, 45, 45); k.ta("Cadre de porte grillagée", R(L * 0.35) + e, 0, hp + H - 45, R(L * 0.65) - 90 - e, 45, 45);
      k.pa("Toit (débord, pente arrière)", -30, -60, hp + H, L + 60, P + 90, e); return k.b; },
    montage: () => [["Pieds + plancher", ["Pied", "Plancher (amovible)"]], ["Parois + cloison", ["Dos", "Côté", "Cloison du nid (trou Ø 200)"]], ["Portes", ["Porte du nid (pleine)", "Cadre de porte grillagée"]], ["Toit", ["Toit (débord, pente arrière)"]]],
    autresFourn: (p) => [["Grillage soudé galvanisé maille 13 × 13 (anti-nuisibles)", `${R(p.L * 0.7 + 200)} × ${p.H} mm`], ["Bac / plaque de fond lavable (option)", 1], ["Feutre bitumé ou bac acier (toit)", 1]],
    quinc: () => [["Charnières", 4], ["Loquets (2 par porte, anti-renard)", 4], ["Agrafes inox", 100], ["Vis inox 4×40", 80]],
    etapes: () => ["Plancher plein et amovible (nettoyage), jamais de grillage au sol (pattes blessées).", "Nid fermé et sombre, séjour grillagé ; toit débordant et isolé contre la chaleur.", "Taille minimale : un lapin a besoin de pouvoir faire 3 bonds et se tenir debout ; prévoir un enclos ou une sortie quotidienne.", "Peinture / lasure seulement à l'extérieur, aucune à l'intérieur (ils rongent)."],
  });

  addN("abri_chauve_souris", {
    titre: "Gîte à chauves-souris", cat: "Animaux", ext: true, mots: "chauve souris gite abri nichoir moustiques faune",
    resume: "Boîte plate ouverte en bas, intérieur rainuré pour qu'elles s'accrochent. Elles mangent des milliers de moustiques par nuit.",
    params: [DIM("L", "Largeur", 250, 450, 300), DIM("H", "Hauteur", 300, 600, 450), pBois("douglas", ["douglas", "pin", "libre"])],
    build(p) { const k = K(p), { L, H } = p; tabX(k, "Dos (rainuré, dépasse en bas)", 0, 0, -100, L, k.e, H + 100); k.pl("Côté", 0, k.e, 0, k.e, 25, H); k.pl("Côté", L - k.e, k.e, 0, k.e, 25, H - 30); tabX(k, "Façade", 0, k.e + 25, 0, L, k.e, H - 30); k.pl("Toit", -20, -10, H, L + 40, k.e + 25 + k.e + 30, k.e); return k.b; },
    montage: () => [["Dos", ["Dos (rainuré, dépasse en bas)"]], ["Côtés, façade, toit", ["Côté", "Façade", "Toit"]]],
    quinc: () => [["Vis inox 4×30", 16], ["Feutre bitumé (toit)", 1]],
    etapes: () => ["Bois brut, non raboté côté intérieur : rainurer le dos tous les 15 mm (scie, 2 mm de profondeur) jusqu'en bas de la piste d'envol.", "Fente d'entrée de 20–25 mm en bas, aucune finition intérieure.", "Poser à 3–5 m de haut, au sud-est, dégagé, loin des lampadaires."],
  });

  addN("escalier_chien", {
    titre: "Escalier / rampe pour chien", cat: "Animaux", mots: "chien escalier rampe canape lit voiture chat age marches",
    resume: "Marches larges et peu hautes pour monter sur le lit ou le canapé (chien âgé, petit chien).",
    params: [DIM("H", "Hauteur à atteindre", 300, 700, 500), NB("n", "Nombre de marches", 2, 6, 3), DIM("l", "Largeur", 300, 600, 400), pPan("CP18"), pBois("pin", BOIS_INT)],
    build(p) { const k = K(p), e = k.pe, { H, n, l } = p, hm = R(H / n), gm = 250; for (let i = 0; i < n; i++) { const z = (i + 1) * hm; k.pa("Marche", i * gm, 0, z - e, gm + (i === n - 1 ? 0 : 0), l, e); k.pa("Contremarche", i * gm, 0, i * hm, e, l, hm - e); }
      [0, l - e].forEach((y) => { for (let i = 0; i < n; i++) k.pa("Joue (découpée en escalier)", i * gm, y, 0, gm, e, (i + 1) * hm - e); }); return k.b; },
    montage: () => [["Joues", ["Joue (découpée en escalier)"]], ["Marches", ["Contremarche", "Marche"]]],
    quinc: () => [["Vis 4×40 + colle", 30], ["Tapis / moquette antidérapante", 1]],
    etapes: (p) => [`Marches de ${R(p.H / p.n)} mm de haut et 250 mm de profondeur : confortables pour un chien.`, "Joues découpées d'une pièce en escalier (le dessin les montre en morceaux).", "Coller une moquette sur les marches (griffes, glissade)."],
  });

  addN("perchoir_oiseau", {
    titre: "Perchoir / arbre à perroquet", cat: "Animaux", mots: "perroquet perruche oiseau perchoir arbre jeu cage",
    resume: "Pied lesté et mât, barreaux à plusieurs hauteurs, plateau à fientes et coupelles.",
    params: [DIM("H", "Hauteur", 600, 1600, 1100), DIM("B", "Base", 350, 700, 500), pBois("chene", ["chene", "pin", "libre"])],
    build(p) { const k = K(p), { H, B } = p; tab(k, "Plateau de base (à fientes)", 0, 0, 0, B, B); k.ca("Mât", R(B / 2 - 35), R(B / 2 - 35), k.e, 70, 70, H);
      [0.45, 0.7, 0.95].forEach((f, i) => k.ta("Barreau (tourillon Ø 20–25)", R(B / 2 - 200 + i * 30), R(B / 2 - 12), R(H * f), 400 - i * 60, 25, 25)); return k.b; },
    montage: () => [["Base + mât", ["Plateau de base (à fientes)", "Mât"]], ["Barreaux", ["Barreau (tourillon Ø 20–25)"]]],
    quinc: () => [["Coupelles inox + supports", 2], ["Vis 6×80 + colle", 4], ["Patins", 4]],
    etapes: () => ["Bois non traité, finition aucune ou huile alimentaire : l'oiseau ronge.", "Barreaux de diamètres variés (exerce les pattes), passés à travers le mât et collés.", "Rebord de 20 mm autour du plateau de base pour retenir les fientes."],
  });

  addN("pikler", {
    titre: "Triangle de Pikler + planche", cat: "Enfants", mots: "pikler triangle escalade motricite bebe enfant montessori grimper",
    resume: "Deux échelles en A articulées, barreaux ronds, planche-toboggan accrochable : la motricité libre de 1 à 5 ans.",
    params: [DIM("H", "Hauteur", 600, 1000, 800), DIM("l", "Largeur", 500, 800, 650), pBois("pin", ["pin", "chene", "libre"])],
    build(p) { const k = K(p), { H, l } = p, D = R(H * 0.95); [0, l - k.e].forEach((x) => { k.pl("Montant (incliné en vrai)", x, 0, 0, k.e, 70, R(H * 1.1)); k.pl("Montant (incliné en vrai)", x, D - 70, 0, k.e, 70, R(H * 1.1)); });
      for (let z = 150; z < H; z += 200) { k.ta("Barreau (tourillon Ø 30)", 0, 20, z, l, 30, 30); k.ta("Barreau (tourillon Ø 30)", 0, D - 50, z, l, 30, 30); } tab(k, "Planche toboggan / grimpe", 0, D + 50, 0, l - 100, 1200, k.e); return k.b; },
    montage: () => [["Échelles", ["Montant (incliné en vrai)", "Barreau (tourillon Ø 30)"]], ["Planche", ["Planche toboggan / grimpe"]]],
    quinc: () => [["Charnières fortes (articulation)", 2], ["Sangles de limitation d'ouverture", 2], ["Tasseaux crochets (planche)", 2], ["Colle + vis 5×60", 20]],
    etapes: () => ["Percer les montants Ø 30 (Forstner) à 20 mm de profondeur, coller les barreaux : écart 200 mm.", "Articuler les deux échelles en haut par charnières, limiter l'ouverture par 2 sangles (jamais plus large que la base).", "Planche : lattes collées d'un côté (grimpe), lisse de l'autre (toboggan), 2 crochets qui se posent sur un barreau.", "Tout arrondir et poncer finement ; huile alimentaire ou cire."],
  });

  addN("planche_equilibre", {
    titre: "Planche d'équilibre (balance board)", cat: "Enfants", mots: "planche equilibre balance board courbe montessori waldorf bascule enfant",
    resume: "Planche cintrée en contreplaqué lamellé-collé : bascule, pont, toboggan de poupée… Gabarit de courbe fourni.",
    params: [DIM("L", "Longueur", 600, 1000, 800), DIM("l", "Largeur", 250, 400, 300), DIM("f", "Flèche (hauteur de l'arc)", 80, 200, 150), pPan("CP18")],
    build(p) { const k = K(p), { L, l, f } = p, n = 4; for (let i = 0; i < n; i++) { const x = R(i * L / n), z = R(f * Math.sin(Math.PI * (i + 0.5) / n)); k.pa("Lamelle cintrée (3 × CP 5 collés)", x, 0, z, R(L / n), l, 15); } return k.b; },
    plan2d(p) { const { L, f } = p; let d = `M0,${f + 20}`; for (let i = 0; i <= 40; i++) { const x = i * L / 40; d += ` L${f1(x)},${f1(f + 20 - f * Math.sin(Math.PI * i / 40))}`; } return { svg: svgMM(L, f + 40, `<path d="${d}" fill="none" stroke="#c0392b" stroke-width="0.6"/>${TXT(10, f + 35, "gabarit du moule (courbe intérieure)", 8)}`) }; },
    montage: () => [["Collage sur moule", ["Lamelle cintrée (3 × CP 5 collés)"]]],
    autresFourn: (p) => [["Contreplaqué souple 3–5 mm (3 à 5 couches)", `${p.L + 50} × ${p.l + 50} mm`], ["Moule : 3 planches 22 mm découpées au gabarit + lattes", 1], ["Feutre (patins des bouts)", 1]],
    quinc: () => [["Colle vinylique D3 ou époxy", "500 g"], ["Serre-joints (ou sangles)", 8]],
    etapes: () => ["Découper le moule au gabarit (courbe intérieure) dans 3 planches entretoisées : moule mâle + contre-moule.", "Encoller 3 à 5 feuilles de contreplaqué souple, serrer entre les 2 moules 24 h : la planche garde la courbe (lamellé-collé cintré).", "Détourer, arrondir tous les chants, poncer fin, huile ou vernis jouet (EN 71-3).", "Patins en feutre aux 2 bouts ; charge maxi ≈ 80–100 kg selon l'épaisseur."],
  });

  addN("cheval_bascule", {
    titre: "Cheval à bascule", cat: "Enfants", mots: "cheval a bascule jouet enfant patins courbes",
    resume: "Corps en planches collées, tête découpée au gabarit, patins cintrés, poignée en tourillon.",
    params: [DIM("L", "Longueur des patins", 700, 1100, 900), pBois("pin", ["pin", "chene", "libre"])],
    build(p) { const k = K(p), L = p.L; [0, 300].forEach((y) => k.pl("Patin courbe (gabarit)", 0, y, 0, L, k.e, 120)); k.ta("Entretoise de patins", 100, 0, 30, 45, 327, 45); k.ta("Entretoise de patins", L - 145, 0, 30, 45, 327, 45);
      k.pl("Pied (en V en vrai)", 200, 30, 120, k.w, k.e, 250); k.pl("Pied (en V en vrai)", 200, 270, 120, k.w, k.e, 250); k.pl("Pied (en V en vrai)", L - 345, 30, 120, k.w, k.e, 250); k.pl("Pied (en V en vrai)", L - 345, 270, 120, k.w, k.e, 250);
      tab(k, "Corps / assise (planches collées)", 150, 30, 370, L - 300, 270); k.pl("Tête (gabarit)", L - 250, 150, 370 + k.e, 300, k.e * 2, 350); k.ta("Poignée (tourillon Ø 25)", L - 160, 50, 620, 25, 230, 25); return k.b; },
    plan2d(p) { const L = p.L, f = 60; let d = "M0,20"; for (let i = 0; i <= 30; i++) d += ` L${f1(i * L / 30)},${f1(20 + f - f * Math.sin(Math.PI * i / 30) + 0)}`; d += ` L${L},${20 + f + 60} `; for (let i = 30; i >= 0; i--) d += ` L${f1(i * L / 30)},${f1(20 + f + 120 - f * Math.sin(Math.PI * i / 30))}`; d += " Z";
      const head = `<path d="M0,350 L0,120 Q20,20 120,0 L200,10 L300,90 L280,130 L190,110 L170,350 Z" transform="translate(${L + 30} 0)" ${PIECE}/>${TXT(L + 60, 380, "tête (planches collées)", 10)}`;
      return { svg: svgMM(L + 360, 400, `<path d="${d}" ${PIECE}/>${TXT(20, 230, "patin × 2", 10)}` + head) }; },
    montage: () => [["Patins + entretoises", ["Patin courbe (gabarit)", "Entretoise de patins"]], ["Pieds", ["Pied (en V en vrai)"]], ["Corps, tête, poignée", ["Corps / assise (planches collées)", "Tête (gabarit)", "Poignée (tourillon Ø 25)"]]],
    quinc: () => [["Vis 5×60 + colle", 30], ["Crin / corde (crinière, queue)", 1], ["Butées anti-bascule (fin de patins)", 2]],
    etapes: () => ["Imprimer les gabarits (patin, tête), reporter, découper à la scie sauteuse ou à ruban ; poncer les courbes (ponceuse à tambour).", "Pieds écartés en V vers les patins : stabilité latérale.", "Corps en planches collées, tête collée-vissée par-dessous, poignée traversante.", "Ajouter une butée au bout des patins (bascule limitée) ; peinture jouet EN 71-3."],
  });

  addN("maison_poupee", {
    titre: "Maison de poupée", cat: "Enfants", mots: "maison poupee jouet playmobil etages toit enfant",
    resume: "Caisson ouvert à 2–3 étages, toit à 2 pans, fenêtres découpées.",
    params: [DIM("L", "Largeur", 400, 1000, 600), DIM("P", "Profondeur", 200, 400, 300), NB("n", "Étages", 1, 3, 2), DIM("he", "Hauteur d'étage", 200, 350, 280), pPan("CP18")],
    build(p) { const k = K(p), e = k.pe, { L, P, n, he } = p, H = n * he; k.pa("Plancher", 0, 0, 0, L, P, e); for (let i = 1; i <= n; i++) k.pa("Plancher", e, 0, i * he, L - 2 * e, P, e);
      [0, L - e].forEach((x) => k.pa("Mur latéral", x, 0, e, e, P, H)); k.pa("Mur du fond", e, P - e, e, L - 2 * e, e, H); k.pa("Cloison", R(L / 2 - e / 2), 0, e, e, P - e, he - e);
      k.pa("Pan de toit (incliné en vrai)", -20, -20, H + e, R(L / 2 + 20), P + 40, e); k.pa("Pan de toit (incliné en vrai)", R(L / 2), -20, H + e + 40, R(L / 2 + 20), P + 40, e); return k.b; },
    montage: () => [["Planchers + murs", ["Plancher", "Mur latéral", "Mur du fond", "Cloison"]], ["Toit", ["Pan de toit (incliné en vrai)"]]],
    quinc: () => [["Colle + pointes 25 mm", 60], ["Charnières (façade ouvrante, option)", 2]],
    etapes: () => ["Fenêtres découpées dans les murs (trou de départ + scie sauteuse), chants poncés.", "Escalier : petit triangle de tasseau collé dans un coin.", "Peinture à l'eau jouet, papiers peints imprimés collés à la colle vinylique."],
  });

  addN("garage_voitures", {
    titre: "Garage à petites voitures", cat: "Enfants", mots: "garage voitures jouet parking rampe petites voitures hot wheels",
    resume: "Étages de parking reliés par une rampe et un ascenseur à manivelle.",
    params: [DIM("L", "Largeur", 400, 800, 550), DIM("P", "Profondeur", 200, 400, 300), NB("n", "Niveaux", 2, 4, 3), pPan("CP18")],
    build(p) { const k = K(p), e = k.pe, { L, P, n } = p, he = 120; k.pa("Socle", 0, 0, 0, L, P, e); for (let i = 1; i <= n; i++) k.pa("Niveau de parking", 0, 0, i * he, L - 120, P, e); k.ta("Pilier", 0, 0, e, 45, 45, n * he); k.ta("Pilier", L - 165, P - 45, e, 45, 45, n * he);
      k.pa("Rampe (inclinée en vrai)", L - 120, 0, e, 110, P, e); k.ta("Mât d'ascenseur", R(L / 2), P - 45, e, 45, 45, n * he + 100); return k.b; },
    montage: () => [["Socle + piliers", ["Socle", "Pilier"]], ["Niveaux", ["Niveau de parking"]], ["Rampe + ascenseur", ["Rampe (inclinée en vrai)", "Mât d'ascenseur"]]],
    quinc: () => [["Ficelle + petite poulie + tourillon (manivelle)", 1], ["Colle + vis 4×30", 30]],
    etapes: () => ["Rampe en zigzag entre les niveaux (contreplaqué 10 mm cintré ou planchettes), bordures de 15 mm.", "Ascenseur : plateau qui coulisse sur le mât, ficelle enroulée sur un tourillon à manivelle.", "Marquages de places à la peinture, panneaux en chutes."],
  });

  addN("camion_bois", {
    titre: "Jouet roulant : camion / train en bois", cat: "Enfants", mots: "jouet bois camion train voiture roues tourillons enfant cadeau",
    resume: "Blocs de bois massif, roues découpées à la scie cloche, essieux en tourillons. Gabarit fourni.",
    params: [sel("type", "Modèle", [["camion", "Camion benne"], ["train", "Locomotive + 2 wagons"]], "camion"), DIM("L", "Longueur", 150, 400, 250), pBois("pin", ["pin", "chene", "libre"])],
    build(p) { const k = K(p), L = p.L; if (p.type === "camion") { k.ca("Châssis", 0, 0, 30, L, 70, 30); k.ca("Cabine", L - 80, 0, 60, 80, 70, 70); k.pl("Benne", 0, 0, 60, L - 90, 70, 50); }
      else for (let i = 0; i < 3; i++) { const l = R(L / 3) - 10; k.ca(i ? "Wagon" : "Locomotive", i * (l + 10), 0, 30, l, 70, i ? 40 : 70); }
      const xs = p.type === "camion" ? [30, L - 60] : [0, 1, 2].flatMap((i) => [i * R(L / 3) + 10, i * R(L / 3) + R(L / 3) - 50]);
      xs.forEach((x) => { k.b.push(Object.assign(box("Roue Ø 40 (scie cloche)", x, -12, 0, 40, 12, 40, "bois"), { stock: k.m.PL })); k.b.push(Object.assign(box("Roue Ø 40 (scie cloche)", x, 70, 0, 40, 12, 40, "bois"), { stock: k.m.PL })); }); return k.b; },
    plan2d(p) { const L = p.L; let b = ""; if (p.type === "camion") b = `<rect x="0" y="40" width="${L}" height="30" ${PIECE}/><rect x="${L - 80}" y="0" width="80" height="70" rx="8" ${PIECE}/><rect x="0" y="10" width="${L - 90}" height="50" ${PIECE}/>`; else for (let i = 0; i < 3; i++) { const l = L / 3 - 10; b += `<rect x="${f1(i * (l + 10))}" y="${i ? 30 : 0}" width="${f1(l)}" height="${i ? 40 : 70}" rx="6" ${PIECE}/>`; }
      [20, L - 70].forEach((x) => { b += `<circle cx="${x + 20}" cy="80" r="20" ${PIECE}/><circle cx="${x + 20}" cy="80" r="4" fill="#fff" stroke="#c0392b" stroke-width="0.4"/>`; }); return { svg: svgMM(L + 10, 105, b) }; },
    montage: () => [["Corps", ["Châssis", "Cabine", "Benne", "Locomotive", "Wagon"]], ["Roues", ["Roue Ø 40 (scie cloche)"]]],
    quinc: (p) => [["Tourillons Ø 8 (essieux) — ou axes de roues du commerce", p.type === "camion" ? 2 : 6], ["Colle à bois", 1], ].concat(p.type === "train" ? [["Crochets / aimants (attelage des wagons)", 4]] : []),
    etapes: () => ["Roues : scie cloche Ø 40 à la perceuse à colonne (le foret central fait le trou d'axe) ; poncer sur un boulon serré dans la perceuse.", "Percer les trous d'essieux à Ø 9 dans le châssis (les roues tournent sur un tourillon de 8 collé dans la roue).", "Arrondir toutes les arêtes, huile alimentaire ou cire ; aucune petite pièce démontable pour les moins de 3 ans."],
  });

  addN("table_sable_eau", {
    titre: "Table sable et eau (2 bacs)", cat: "Enfants", ext: true, mots: "table sable eau enfant jeu exterieur bacs bassine sensorielle",
    resume: "Table d'extérieur à hauteur d'enfant percée pour 2 bacs plastiques (sable, eau), couvercle.",
    params: [DIM("L", "Longueur", 800, 1300, 1000), DIM("l", "Largeur", 450, 700, 550), DIM("H", "Hauteur", 450, 650, 550), pBois("douglas", BOIS_EXT)],
    build(p) { const k = K(p), { L, l, H } = p; legs4(L, l, 0, 45).forEach(([x, y]) => k.ta("Pied", x, y, 0, 45, 45, H)); C.lib.cadre(k, "Ceinture", L, l, 0, 45, H - 100, 100, false);
      tab(k, "Plateau (2 découpes de bacs)", 0, 0, H, L, l); tab(k, "Couvercle", 0, 0, H + k.e + 5, L, l); k.ta("Tablette basse (traverse)", 45, 45, 150, L - 90, 45, 45); return k.b; },
    montage: () => [["Pieds + ceinture", ["Pied", "Ceinture", "Tablette basse (traverse)"]], ["Plateau", ["Plateau (2 découpes de bacs)"]], ["Couvercle", ["Couvercle"]]],
    autresFourn: () => [["Bacs plastique à rebord (type boîte de rangement 20–30 L)", 2], ["Sable de jeu lavé", "25 kg"]],
    quinc: () => [["Vis inox 5×60", 40], ["Poignées de couvercle", 2]],
    etapes: () => ["Retourner les bacs sur le plateau, tracer leur contour sous le rebord, découper à la scie sauteuse : ils se posent et se retirent pour vider.", "Percer un trou d'écoulement dans le bac à eau (bouchon).", "Couvercle en 2 parties : protège le sable des chats et de la pluie."],
  });

  // ---------- jeux ----------
  addN("kubb", {
    titre: "Jeu de Kubb (échecs vikings)", cat: "Jeux", ext: true, mots: "kubb jeu exterieur viking quilles batons roi jardin",
    resume: "1 roi, 10 kubbs, 6 bâtons de lancer et 4 piquets de terrain, aux cotes de compétition.",
    params: [pBois("pin", ["pin", "chene", "douglas", "libre"])],
    build(p) { const k = K(p); k.ca("Roi (90 × 90 × 300, couronne)", 0, 0, 0, 70, 70, 300); for (let i = 0; i < 10; i++) k.ca("Kubb (70 × 70 × 150)", 150 + i * 90, 0, 0, 70, 70, 150); for (let i = 0; i < 6; i++) k.ta("Bâton (tourillon Ø 44 × 300)", 150 + i * 100, 200, 0, 45, 45, 300); for (let i = 0; i < 4; i++) k.ta("Piquet de terrain", 150 + i * 100, 350, 0, 25, 25, 300); return k.b; },
    montage: () => [["Pièces de jeu", ["Roi (90 × 90 × 300, couronne)", "Kubb (70 × 70 × 150)", "Bâton (tourillon Ø 44 × 300)", "Piquet de terrain"]]],
    quinc: () => [["Sac de rangement", 1], ["Peinture (couronne du roi)", 1]],
    etapes: () => ["Kubbs : carrelet 70 × 70 coupé à 150 mm (cotes officielles 7 × 7 × 15 cm).", "Roi : 9 × 9 × 30 cm (2 carrelets collés si besoin), couronne découpée en créneaux au sommet.", "Bâtons : tourillons Ø 44 de 30 cm (ou tournés), arêtes adoucies.", "Terrain : 5 × 8 m, kubbs sur les lignes de fond, roi au centre."],
  });

  addN("echiquier", {
    titre: "Échiquier / plateau de dames en bois", cat: "Jeux", mots: "echiquier echecs dames damier plateau jeu bois marqueterie",
    resume: "Damier de 64 cases en 2 essences (bandes collées, recoupées, décalées) dans un cadre.",
    params: [DIM("c", "Côté d'une case", 30, 60, 45), NB("n", "Cases par côté (8 échecs, 10 dames)", 8, 10, 8), pBois("chene", ["chene", "pin", "libre"])],
    build(p) { const k = K(p), { c, n } = p, S = c * n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) k.b.push(Object.assign(box((i + j) % 2 ? "Case claire" : "Case foncée", i * c, j * c, 0, c, c, 12, (i + j) % 2 ? "bois" : "autre"), { stock: k.m.PL }));
      k.pl("Cadre", -40, -40, 0, S + 80, 40, 20); k.pl("Cadre", -40, S, 0, S + 80, 40, 20); k.pl("Cadre", -40, 0, 0, 40, S, 20); k.pl("Cadre", S, 0, 0, 40, S, 20); return k.b; },
    plan2d(p) { const { c, n } = p; let b = ""; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) b += `<rect x="${i * c}" y="${j * c}" width="${c}" height="${c}" fill="${(i + j) % 2 ? "#f3e7d3" : "#7a5230"}" stroke="#000" stroke-width="0.2"/>`; return { svg: svgMM(c * n, c * n, b) }; },
    montage: () => [["Damier (bandes collées)", ["Case claire", "Case foncée"]], ["Cadre", ["Cadre"]]],
    quinc: () => [["Colle à bois", 1], ["Fond contreplaqué 5 mm (option)", 1]],
    etapes: (p) => [`Débiter ${p.n / 2 + 1} bandes claires et ${p.n / 2 + 1} foncées de ${p.c} mm de large (même épaisseur), les coller en alternance.`, `Recouper ce panneau en travers en bandes de ${p.c} mm (scie sur table + butée : précision capitale).`, "Retourner une bande sur deux (décalage d'une case) et recoller : le damier apparaît. Serrer sur un support plan.", "Poncer à plat, encadrer (coupes d'onglet), vernir. Essences : érable / noyer, frêne / chêne fumé, ou teinter la moitié des bandes."],
  });

  addN("puissance4_geant", {
    titre: "Puissance 4 géant", cat: "Jeux", ext: true, mots: "puissance 4 geant jeu exterieur jetons grille fete",
    resume: "Grille de 7 × 6 en contreplaqué, jetons Ø 100 découpés à la scie cloche, trappe de vidage.",
    params: [DIM("d", "Diamètre des jetons", 60, 120, 100), pPan("CP18"), pBois("pin", BOIS_EXT)],
    build(p) { const k = K(p), d = p.d, W = 7 * (d + 15) + 15, H = 6 * (d + 15) + 15; k.pa("Façade avant (42 trous)", 0, 0, 200, W, k.pe, H); k.pa("Façade arrière (42 trous)", 0, k.pe + 25, 200, W, k.pe, H);
      for (let i = 0; i <= 7; i++) k.pl("Séparateur de colonne", R(i * (d + 15)), k.pe, 200, 15, 25, H); k.ta("Pied", -45, -200, 0, 45, 470, 45); k.ta("Pied", W, -200, 0, 45, 470, 45); k.ta("Montant", -45, k.pe, 45, 45, 25, H + 155); k.ta("Montant", W, k.pe, 45, 45, 25, H + 155); k.ta("Trappe (glissière basse)", 0, k.pe, 175, W, 25, 25); return k.b; },
    plan2d(p) { const d = p.d, W = 7 * (d + 15) + 15, H = 6 * (d + 15) + 15; let b = `<rect width="${W}" height="${H}" ${PIECE}/>`; for (let i = 0; i < 7; i++) for (let j = 0; j < 6; j++) b += `<circle cx="${f1(15 + i * (d + 15) + d / 2)}" cy="${f1(15 + j * (d + 15) + d / 2)}" r="${f1(d / 2 - 5)}" fill="#fff" stroke="#c0392b" stroke-width="0.4"/>`; return { svg: svgMM(W, H, b), n: 42 }; },
    montage: () => [["Façades + séparateurs", ["Façade avant (42 trous)", "Façade arrière (42 trous)", "Séparateur de colonne"]], ["Pieds + trappe", ["Pied", "Montant", "Trappe (glissière basse)"]]],
    autresFourn: (p) => [[`Jetons : 42 disques Ø ${p.d} en CP 18 (scie cloche ou CNC), 21 rouges + 21 jaunes`, 42]],
    quinc: () => [["Vis 4×40 + colle", 40], ["Peinture extérieure 2 couleurs (jetons)", 2]],
    etapes: (p) => [`Superposer les 2 façades et percer ensemble les 42 trous (Ø ${p.d - 10}, scie cloche) : ils tombent en face.`, `Séparateurs de 25 mm d'épaisseur : les jetons (18 mm) glissent librement.`, "Trappe basse : une latte qui coulisse sous la grille et libère tous les jetons d'un coup.", "Jetons : scie cloche Ø 100 à la perceuse à colonne, ou découpe CNC ; poncer les chants, peindre."],
  });

  addN("labyrinthe_billes", {
    titre: "Labyrinthe à bille (à incliner)", cat: "Jeux", mots: "labyrinthe bille jeu adresse enfant plateau inclinable trous",
    resume: "Plateau à cloisons en baguettes et trous-pièges ; un cadre à 2 axes et 2 boutons pour l'incliner (ou version à main).",
    params: [DIM("L", "Côté du plateau", 200, 500, 300), sel("v", "Version", [["main", "Simple, tenu à la main"], ["axes", "Sur cadre à 2 axes (boutons)"]], "main"), NB("seed", "Variante du parcours", 1, 50, 3), pBois("pin", ["pin", "chene", "libre"])],
    build(p) { const k = K(p), L = p.L; k.add("Plateau (CP 5)", "CP5", 0, 0, 0, L, L, 5); [[0, 0, L, 12], [0, L - 12, L, 12], [0, 12, 12, L - 24], [L - 12, 12, 12, L - 24]].forEach(([x, y, dx, dy]) => k.pl("Bordure", x, y, 5, dx, dy, 20));
      for (let i = 1; i < 5; i++) k.pl("Cloison (baguette 10 × 15)", i % 2 ? 12 : 60, R(i * L / 5), 5, L - 72, 10, 15);
      if (p.v === "axes") { k.pl("Cadre intermédiaire", -40, -40, -30, L + 80, 20, 30); k.pl("Cadre intermédiaire", -40, L + 20, -30, L + 80, 20, 30); k.pl("Caisse extérieure", -80, -80, -100, L + 160, k.e, 140); k.pl("Caisse extérieure", -80, L + 80 - k.e, -100, L + 160, k.e, 140); } return k.b; },
    plan2d(p) { const L = p.L; let b = `<rect width="${L}" height="${L}" ${PIECE}/>`; for (let i = 1; i < 5; i++) b += `<rect x="${i % 2 ? 12 : 60}" y="${f1(i * L / 5)}" width="${L - 72}" height="10" fill="#c9a66b" stroke="#000" stroke-width="0.3"/>`; let a = p.seed; const r = () => { a = (a * 9301 + 49297) % 233280; return a / 233280; };
      for (let i = 0; i < 8; i++) b += `<circle cx="${f1(30 + r() * (L - 60))}" cy="${f1(30 + r() * (L - 60))}" r="8" fill="#fff" stroke="#c0392b" stroke-width="0.4"/>`; b += `<circle cx="${L - 25}" cy="${L - 25}" r="9" fill="#2e7d32"/>${TXT(20, 25, "départ", 8)}`; return { svg: svgMM(L, L, b) }; },
    montage: () => [["Plateau + bordures", ["Plateau (CP 5)", "Bordure"]], ["Cloisons", ["Cloison (baguette 10 × 15)"]], ["Cadres (version à axes)", ["Cadre intermédiaire", "Caisse extérieure"]]],
    quinc: (p) => [["Bille acier Ø 12–16", 2], ["Colle", 1], ...(p.v === "axes" ? [["Tourillons Ø 8 (axes) + boutons", 4]] : [])],
    etapes: (p) => ["Coller le gabarit sur le plateau, percer les trous-pièges Ø 16 (un peu plus que la bille), coller les cloisons en suivant le tracé.", "Tester avec la bille avant le collage définitif.", p.v === "axes" ? "Plateau pivotant sur 2 tourillons dans un cadre, lui-même pivotant à 90° dans la caisse ; un bouton sur chaque axe (ficelle ou tige)." : "Poignées latérales : on incline à deux mains.", "Vernir le plateau : la bille roule mieux."],
  });

  addN("passe_trappe", {
    titre: "Passe-trappe (billard à élastique)", cat: "Jeux", mots: "passe trappe billard elastique jeu societe palets table",
    resume: "Plateau rectangulaire à cloison centrale percée d'une fente : chaque joueur propulse ses palets chez l'adversaire avec un élastique.",
    params: [DIM("L", "Longueur", 600, 1200, 800), DIM("l", "Largeur", 300, 600, 400), pPan("CP18"), pBois("pin", BOIS_INT)],
    build(p) { const k = K(p), { L, l } = p; k.pa("Fond", 0, 0, 0, L, l, k.pe); [[0, -k.e, L, k.e], [0, l, L, k.e]].forEach(([x, y, dx, dy]) => k.pl("Bande longue", x, y, 0, dx, dy, 60)); [[-k.e, -k.e], [L, -k.e]].forEach(([x, y]) => k.pl("Bande de bout (élastique)", x, y, 0, k.e, l + 2 * k.e, 60)); k.pl("Cloison centrale (fente)", R(L / 2 - k.e / 2), 0, k.pe, k.e, l, 40); return k.b; },
    montage: () => [["Fond + bandes", ["Fond", "Bande longue", "Bande de bout (élastique)"]], ["Cloison", ["Cloison centrale (fente)"]]],
    autresFourn: () => [["Palets : 10 disques Ø 40 × 10 (tourillon Ø 40 tranché ou CP découpé)", 10], ["Élastique (sandow fin 5 mm)", "2 m"]],
    quinc: () => [["Pitons ou vis de tension (élastiques)", 4], ["Colle + vis", 20]],
    etapes: (p) => ["Fente centrale de 50 × 40 mm dans la cloison (un peu plus large qu'un palet).", `Élastique tendu entre 2 pitons à 60 mm de chaque bout, à 15 mm du fond.`, "Fond très lisse (vernis, cire) ; 5 palets par joueur, le premier qui n'en a plus gagne."],
  });

  addN("shut_the_box", {
    titre: "Shut the box (fermer la boîte)", cat: "Jeux", mots: "shut the box jeu des chiffres des boite plateau tuiles pub",
    resume: "Boîte à feutrine avec 9 volets numérotés qui basculent ; 2 dés.",
    params: [DIM("L", "Longueur", 250, 450, 350), pBois("chene", ["chene", "pin", "libre"])],
    build(p) { const k = K(p), L = p.L, l = R(L * 0.7); tab(k, "Fond", 0, 0, 0, L, l, 10); [[0, 0, L, 12], [0, l - 12, L, 12], [0, 12, 12, l - 24], [L - 12, 12, 12, l - 24]].forEach(([x, y, dx, dy]) => k.pl("Bord", x, y, 10, dx, dy, 50)); k.ta("Axe des volets (tourillon Ø 6)", 12, R(l * 0.7), 45, L - 24, 6, 6); for (let i = 0; i < 9; i++) k.pl("Volet numéroté", R(12 + i * (L - 24) / 9), R(l * 0.7) - 10, 30, R((L - 24) / 9) - 2, 10, 40); return k.b; },
    montage: () => [["Boîte", ["Fond", "Bord"]], ["Volets", ["Axe des volets (tourillon Ø 6)", "Volet numéroté"]]],
    quinc: () => [["Feutrine (fond)", 1], ["Dés", 2], ["Colle", 1]],
    etapes: () => ["Volets percés Ø 6,5 et enfilés sur un tourillon qui traverse les bords : ils basculent à l'avant.", "Numéros 1 à 9 à la pyrogravure ou au pochoir.", "Feutrine collée au fond (les dés font moins de bruit)."],
  });

  // ---------- atelier ----------
  addN("table_defonceuse", {
    titre: "Table de défonceuse", cat: "Atelier", mots: "defonceuse table toupie atelier guide plaque insert profilage",
    resume: "Caisson avec plateau épais, plaque d'insertion pour la défonceuse retournée, guide réglable et aspiration : la défonceuse devient une petite toupie.",
    params: [DIM("L", "Largeur du plateau", 600, 1000, 800), DIM("P", "Profondeur", 450, 700, 550), DIM("H", "Hauteur de travail", 800, 950, 880), pPan("CP18")],
    build(p) { const k = K(p), e = k.pe, { L, P, H } = p; [0, L - e].forEach((x) => k.pa("Côté du caisson", x + 50, 50, 0, e, P - 100, H - 2 * e)); k.pa("Fond du caisson", 50 + e, 50, 0, L - 100 - 2 * e, P - 100, e); k.pa("Dos", 50 + e, P - 50 - e, e, L - 100 - 2 * e, e, H - 3 * e);
      k.pa("Plateau (2 épaisseurs collées)", 0, 0, H - 2 * e, L, P, e); k.pa("Plateau (2 épaisseurs collées)", 0, 0, H - e, L, P, e); k.pa("Guide (joue + semelle)", 0, R(P / 2) + 60, H, L, e, 100); k.pa("Guide (joue + semelle)", 0, R(P / 2) + 60, H, L, 100, e); k.b.push(Object.assign(box("Plaque d'insertion (alu/phénolique)", R(L / 2 - 115), R(P / 2 - 150), H - 9, 230, 300, 9, "metal"), { deco: true })); return k.b; },
    montage: () => [["Caisson", ["Côté du caisson", "Fond du caisson", "Dos"]], ["Plateau", ["Plateau (2 épaisseurs collées)"]], ["Guide", ["Guide (joue + semelle)"]]],
    autresFourn: () => [["Plaque d'insertion de défonceuse + bagues (alu ou phénolique)", 1], ["Rail en T alu (guide d'onglet / fixations)", "2 × 800 mm"], ["Interrupteur de sécurité à manque de tension", 1], ["Raccord d'aspiration Ø 100 (guide)", 1]],
    quinc: () => [["Boulons à tête en T + boutons de serrage (guide)", 2], ["Vis 4×40 + colle", 40], ["Roulettes à frein (option)", 4]],
    etapes: () => ["Plateau de 36 mm (2 × 18 collés), mélaminé ou stratifié dessus : il doit rester parfaitement plan.", "Défoncer l'ouverture de la plaque d'insertion en 2 paliers (gabarit + bague de copiage) : la plaque doit affleurer exactement.", "Guide en 2 parties réglables, fente centrale pour la fraise et boîtier d'aspiration derrière.", "Interrupteur à manque de tension à l'avant (arrêt d'urgence) ; peigne presseur et poussoirs (catalogue).", "Ne jamais défoncer en avalant (sens du passage : contre la rotation de la fraise)."],
    machines: ["defonceuse"],
  });

  addN("separateur_cyclone", {
    titre: "Séparateur cyclone pour aspirateur", cat: "Atelier", mots: "cyclone aspiration copeaux poussiere seau separateur aspirateur atelier dust deputy",
    resume: "Un cyclone (du commerce ou maison) sur un fût ou un seau, dans un chariot à roulettes avec l'aspirateur : 95 % des copeaux restent dans le fût, le filtre ne se bouche plus.",
    params: [DIM("D", "Diamètre du fût / seau", 300, 600, 400), pPan("CP18")],
    build(p) { const k = K(p), e = k.pe, D = p.D, W = D + 80; k.pa("Socle à roulettes", 0, 0, 0, W * 2, W, e); k.pa("Montant", 0, 0, e, e, W, 900); k.pa("Montant", W * 2 - e, 0, e, e, W, 900); k.pa("Étagère haute (aspirateur)", W, 0, 600, W - e, W, e); k.pa("Montant central", W, 0, e, e, W, 600 - e); k.pa("Couvercle étanche du fût", 40, 40, 650, D, D, e);
      k.b.push(Object.assign(box("Fût / seau (non fabriqué)", 40, 40, e, D, D, 620, "metal"), { deco: true })); k.b.push(Object.assign(box("Cyclone (du commerce ou imprimé)", 40 + D / 2 - 90, 40 + D / 2 - 90, 650 + e, 180, 180, 300, "metal"), { deco: true })); return k.b; },
    montage: () => [["Chariot", ["Socle à roulettes", "Montant", "Montant central", "Étagère haute (aspirateur)"]], ["Couvercle du fût", ["Couvercle étanche du fût"]]],
    autresFourn: () => [["Cyclone séparateur (type Dust Deputy ou imprimé 3D)", 1], ["Fût métallique ou seau 30–60 L à couvercle rigide", 1], ["Tuyaux Ø 50/40 + manchons", 2], ["Joint mousse (couvercle)", "2 m"]],
    quinc: () => [["Roulettes Ø 50 (2 à frein)", 4], ["Vis 4×40", 30], ["Serre-câble / sangle (aspirateur)", 1]],
    etapes: () => ["Couvercle en contreplaqué avec joint mousse : le cyclone s'y visse, l'entrée tangentielle reçoit le tuyau de la machine, la sortie haute va à l'aspirateur.", "Seau : un seau plastique fin s'écrase sous la dépression ; utiliser un fût rigide ou un double seau.", "Le chariot garde le tout groupé ; une prise commandée (démarrage avec la machine) est un vrai confort."],
  });

  addN("ratelier_planches", {
    titre: "Râtelier à planches et chutes (mural)", cat: "Atelier", mots: "ratelier planches stockage bois chutes mural bras porte a faux garage",
    resume: "Montants verticaux au mur avec bras en porte-à-faux : planches, tasseaux et barres rangés à plat sans encombrer le sol.",
    params: [DIM("L", "Longueur occupée au mur", 1000, 4000, 2400), DIM("H", "Hauteur", 1200, 2400, 2000), NB("n", "Niveaux de bras", 3, 8, 5), DIM("pr", "Profondeur des bras", 250, 500, 350), pBois("pin", BOIS_ALL)],
    build(p) { const k = K(p), { L, H, n, pr } = p, nm = Math.max(2, Math.ceil(L / 800) + 1); for (let i = 0; i < nm; i++) { const x = R(i * (L - 70) / (nm - 1)); k.ca("Montant mural", x, 0, 0, 70, 70, H); for (let j = 0; j < n; j++) { const z = R(250 + j * (H - 400) / Math.max(1, n - 1)); k.ta("Bras (incliné de 5° vers le haut)", x + 12, -pr, z, 45, pr, 70); } } return k.b; },
    montage: () => [["Montants", ["Montant mural"]], ["Bras", ["Bras (incliné de 5° vers le haut)"]]],
    quinc: (p) => [["Vis 8×120 + chevilles (montants, mur porteur)", Math.max(2, Math.ceil(p.L / 800) + 1) * 4], ["Tiges filetées M10 + colle chimique (option bras très chargés)", "option"], ["Vis 6×100 + colle (bras)", Math.max(2, Math.ceil(p.L / 800) + 1) * p.n * 2]],
    etapes: () => ["Montants fixés dans un mur porteur, tous les 80 cm maxi (une planche longue doit reposer sur 3 bras).", "Bras encastrés dans une entaille du montant (mi-bois) + colle + 2 vis : jamais simplement vissés en bout.", "Incliner les bras de 5° vers le haut : rien ne glisse vers l'avant.", "Les planches lourdes en bas, les chutes courtes dans un bac à roulettes dessous."],
  });

  addN("chariot_panneaux", {
    titre: "Chariot à panneaux et chutes", cat: "Atelier", mots: "chariot panneaux contreplaque chutes rangement vertical roulettes atelier",
    resume: "Chariot à roulettes où les panneaux se rangent debout, inclinés contre une cloison centrale ; casiers à chutes sur les côtés.",
    params: [DIM("L", "Longueur", 800, 1600, 1200), DIM("H", "Hauteur", 800, 1400, 1100), pPan("OSB18")],
    build(p) { const k = K(p), e = k.pe, { L, H } = p, P = 600; k.pa("Fond", 0, 0, 80, L, P, e); k.pa("Cloison centrale (inclinée de 10° en vrai)", 0, R(P / 2 - e / 2), 80 + e, L, e, H); [0, L - e].forEach((x) => k.pa("Joue", x, 0, 80 + e, e, P, 300)); k.pa("Rebord avant", 0, 0, 80 + e, L, e, 120); k.pa("Rebord arrière", 0, P - e, 80 + e, L, e, 120); for (let i = 1; i < 3; i++) k.pa("Séparation de casier", R(i * L / 3), 0, 80 + e, e, R(P / 2 - e / 2), 300); return k.b; },
    montage: () => [["Fond + cloison", ["Fond", "Cloison centrale (inclinée de 10° en vrai)"]], ["Joues, rebords, casiers", ["Joue", "Rebord avant", "Rebord arrière", "Séparation de casier"]]],
    quinc: () => [["Roulettes pivotantes Ø 75 (2 à frein), charge ≥ 100 kg chacune", 4], ["Vis 4×50 + colle", 60]],
    etapes: () => ["Cloison centrale légèrement inclinée (10°) de chaque côté par des cales : les panneaux restent appuyés.", "Rebords de 120 mm : le pied des panneaux ne glisse pas.", "Grosses roulettes : un chariot chargé dépasse vite 200 kg."],
  });

  addN("presse_moxon", {
    titre: "Presse Moxon / vis d'établi double", cat: "Atelier", mots: "moxon presse etau etabli queue d aronde vis double serrage tiges filetees",
    resume: "Deux mâchoires en bois dur serrées par 2 tiges filetées et des volants : se bride sur l'établi et tient une planche à hauteur de scie (queues d'aronde, tenons).",
    params: [DIM("L", "Longueur des mâchoires", 450, 900, 600), DIM("ou", "Ouverture entre les vis", 300, 700, 450), pBois("chene", ["chene", "pin", "libre"])],
    build(p) { const k = K(p), L = p.L; k.ca("Mâchoire arrière (bridée)", 0, 0, 0, L, 70, 140); k.ca("Mâchoire avant (mobile)", 0, 90, 0, L, 45, 140); k.pl("Semelle de bridage", 0, -150, 0, L, 150, k.e); [R((L - p.ou) / 2), R((L + p.ou) / 2)].forEach((x) => k.b.push(Object.assign(box("Tige filetée M16 (non fabriquée)", x - 8, -20, 60, 16, 200, 16, "metal"), { deco: true }))); return k.b; },
    montage: () => [["Mâchoires", ["Mâchoire arrière (bridée)", "Mâchoire avant (mobile)", "Semelle de bridage"]]],
    quinc: () => [["Tiges filetées M16 (ou M20) × 250", 2], ["Écrous à frapper / à griffes M16", 2], ["Volants / manivelles en bois (tournés) ou écrous papillon", 2], ["Cuir ou liège (garniture des mâchoires)", 1]],
    etapes: (p) => [`Percer les 2 mâchoires ensemble (Ø 18) à ${p.ou} mm d'écart : la planche à tenir passe entre les tiges.`, "Écrous à frapper dans la mâchoire arrière, mâchoire avant percée lisse ; volants tournés au tour (projet idéal).", "Garnir les mâchoires de cuir ou liège : serrage ferme sans marquer.", "Brider sur l'établi par 2 serre-joints ou valets ; la pièce est à 15 cm au-dessus de l'établi : on scie sans se pencher."],
  });

  addN("traineau_scie", {
    titre: "Traîneau de coupe pour scie sur table", cat: "Atelier", mots: "traineau sled scie sur table coupe transversale equerre gabarit precision 90",
    resume: "Plateau qui coulisse dans les rainures de la table, avec deux joues : coupes transversales parfaitement d'équerre, en sécurité.",
    params: [DIM("L", "Largeur du plateau", 500, 1000, 700), DIM("P", "Profondeur", 400, 700, 500), pPan("CP18"), pBois("chene", ["chene", "pin", "libre"])],
    build(p) { const k = K(p), { L, P } = p; k.pa("Base du traîneau", 0, 0, 0, L, P, k.pe); k.ca("Joue arrière (guide, d'équerre)", 0, P - 70, k.pe, L, 70, 90); k.ta("Joue avant", 0, 0, k.pe, L, 45, 70); k.pl("Patin de rainure (bois dur ou UHMW)", R(L * 0.25), 0, -10, 19, P, 10); k.pl("Patin de rainure (bois dur ou UHMW)", R(L * 0.7), 0, -10, 19, P, 10); return k.b; },
    montage: () => [["Patins + base", ["Patin de rainure (bois dur ou UHMW)", "Base du traîneau"]], ["Joues", ["Joue arrière (guide, d'équerre)", "Joue avant"]]],
    quinc: () => [["Vis 4×30 (patins), vis 5×60 (joues)", 20], ["Bloc de protection (sortie de lame)", 1], ["Butée réglable (option)", 1]],
    etapes: () => ["Patins ajustés sans jeu dans les rainures de ta table (mesurer : souvent 19 × 9,5 mm), collés-vissés sous le plateau.", "Joue avant vissée, puis première coupe à mi-plateau : le trait de scie sert de référence.", "Joue arrière : réglée d'équerre au trait par la méthode des 5 coupes (erreur divisée par 4), vissée.", "Bloc de protection derrière la sortie de lame : la lame ne sort jamais vers l'opérateur."],
    machines: ["scie_table"],
  });

  addN("equerres_serrage", {
    titre: "Équerres de serrage (lot)", cat: "Outils", mots: "equerre serrage clamping square collage assemblage caisson angle droit",
    resume: "Équerres épaisses en contreplaqué avec angle dégagé : on y serre deux panneaux à 90° pendant le collage ou le vissage.",
    params: [DIM("c", "Côté", 100, 300, 200), NB("nb", "Nombre", 2, 8, 4), pPan("CP18")],
    build(p) { const k = K(p); for (let i = 0; i < p.nb; i++) k.pa("Équerre (gabarit)", i * (p.c + 20), 0, 0, p.c, k.pe, p.c); return k.b; },
    plan2d(p) { const c = p.c, m = 30; return { svg: svgMM(c + 10, c + 10, `<path d="M5,5 L${c + 5},5 L${c + 5},${m + 5} L${m + 5},${c + 5} L5,${c + 5} Z" ${PIECE}/><circle cx="20" cy="20" r="10" fill="#fff" stroke="#c0392b" stroke-width="0.4"/><rect x="${c / 2}" y="${m / 2}" width="20" height="12" fill="#fff" stroke="#c0392b" stroke-width="0.4"/>${TXT(40, 50, "dégagement d'angle Ø 20 (colle)", 6)}`) }; },
    montage: () => [["Découpe", ["Équerre (gabarit)"]]],
    quinc: () => [],
    etapes: () => ["Découper un peu plus grand, puis dresser les 2 côtés à la scie sur table ou à la défonceuse + gabarit : contrôler à l'équerre de précision.", "Percer un trou Ø 20 dans l'angle (la colle ne colle pas l'équerre) et des fenêtres pour les serre-joints.", "Coller 2 épaisseurs pour plus de rigidité."],
  });

  addN("crochet_etabli", {
    titre: "Crochet d'établi (bench hook) + taquet de sciage", cat: "Outils", mots: "bench hook crochet etabli scie a main taquet sciage butee",
    resume: "Une planchette avec une tasseau dessous (accroche l'établi) et un dessus (butée) : on scie à la main en sécurité, sans serre-joint.",
    params: [DIM("L", "Longueur", 250, 450, 300), DIM("l", "Largeur", 150, 300, 200), pBois("chene", ["chene", "pin", "libre"])],
    build(p) { const k = K(p), { L, l } = p; tab(k, "Planchette", 0, 0, 30, L, l); k.ta("Tasseau dessous (accroche l'établi)", L - 45, 0, 0, 45, l, 30); k.ta("Butée dessus", 0, 0, 30 + k.e, 45, R(l * 0.85), 30); return k.b; },
    montage: () => [["Planchette + tasseaux", ["Planchette", "Tasseau dessous (accroche l'établi)", "Butée dessus"]]],
    quinc: () => [["Tourillons Ø 8 + colle (pas de vis : la scie les toucherait)", 4]],
    etapes: () => ["Butée dessus plus courte que la planchette (côté droit pour un droitier) : la scie descend dans la planchette, pas dans l'établi.", "Assemblage collé + tourillons, aucun métal sur le trajet de la lame.", "Ajouter un trait de scie à 45° dans la butée : petite boîte à onglets intégrée."],
  });

  // ---------- musique, loisirs ----------
  addN("cajon", {
    titre: "Cajón (percussion)", cat: "Jeux", mots: "cajon percussion musique instrument caisse batterie flamenco",
    resume: "Caisse de résonance en contreplaqué, face de frappe fine (tapa) et timbre en fil de caisse claire. Trou de sortie au dos.",
    params: [DIM("H", "Hauteur", 450, 500, 480), DIM("L", "Largeur", 280, 320, 300), pPan("CP18")],
    build(p) { const k = K(p), e = Math.min(k.pe, 15), { H, L } = p, P = 290; k.pa("Côté", 0, 0, 0, e, P, H); k.pa("Côté", L - e, 0, 0, e, P, H); k.pa("Dessus / dessous", e, 0, 0, L - 2 * e, P, e); k.pa("Dessus / dessous", e, 0, H - e, L - 2 * e, P, e); k.pa("Dos (trou Ø 120)", e, P - e, e, L - 2 * e, e, H - 2 * e); k.add("Tapa (face de frappe, CP 3–5 mm)", "CP5", 0, -4, 0, L, 4, H); k.ta("Tasseau de timbre", e, 60, R(H * 0.55), L - 2 * e, 20, 20); return k.b; },
    montage: () => [["Caisse", ["Côté", "Dessus / dessous", "Dos (trou Ø 120)"]], ["Timbre + tapa", ["Tasseau de timbre", "Tapa (face de frappe, CP 3–5 mm)"]]],
    autresFourn: () => [["Timbre de caisse claire (fil à spirales) ou cordes de guitare", 1], ["Contreplaqué bouleau 3 mm (tapa, idéal)", "300 × 480"], ["Patins caoutchouc", 4]],
    quinc: () => [["Vis 3×16 tête fraisée (tapa)", 12], ["Colle + vis 4×40", 16]],
    etapes: () => ["Caisse en CP 12–15 mm (bouleau idéal), collée et vissée ; trou Ø 120 au dos, décalé vers le haut.", "Timbre fixé en diagonale contre l'intérieur de la tapa, dans la moitié haute.", "Tapa vissée tout autour SAUF les 2 vis des coins hauts, laissées un peu desserrées : le « slap » claque là.", "Régler le son en serrant/desserrant les vis des coins hauts."],
  });

  addN("pupitre", {
    titre: "Pupitre / lutrin (musique, livre, tablette)", cat: "Maison", mots: "pupitre lutrin partition livre cuisine recette tablette support lecture",
    resume: "Plateau incliné réglable à crémaillère, rebord porte-livre ; version de table ou sur pied.",
    params: [DIM("L", "Largeur", 250, 600, 400), DIM("H", "Hauteur du plateau", 250, 450, 320), sel("v", "Version", [["table", "De table (livre de recettes, tablette)"], ["pied", "Sur pied (partitions)"]], "table"), pBois("chene", ["chene", "pin", "libre"])],
    build(p) { const k = K(p), { L, H } = p, z0 = p.v === "pied" ? 1000 : 0; tab(k, "Plateau (incliné en vrai)", 0, 0, z0 + 60, L, H, 12); k.pl("Rebord porte-livre", 0, -25, z0 + 40, L, 25, 30); k.ta("Béquille à crans", R(L / 2 - 22), H - 20, z0, 45, 20, R(H * 0.7)); tab(k, "Base / socle", -20, -40, z0, L + 40, 200);
      if (p.v === "pied") { k.ca("Colonne", R(L / 2 - 35), 60, 0, 70, 70, z0); k.ta("Pied en croix", R(L / 2 - 250), 72, 0, 500, 45, 45); k.ta("Pied en croix", R(L / 2 - 22), -150, 0, 45, 500, 45); } return k.b; },
    montage: () => [["Base", ["Base / socle", "Colonne", "Pied en croix"]], ["Plateau", ["Plateau (incliné en vrai)", "Rebord porte-livre", "Béquille à crans"]]],
    quinc: () => [["Charnières (plateau / base)", 2], ["Charnière de béquille", 1], ["Vis + colle", 20]],
    etapes: () => ["Crémaillère : 3–4 crans sciés dans la base où vient se loger la béquille (inclinaisons 30 à 70°).", "Rebord de 30 mm, entaillé au milieu pour laisser tomber la page.", "Version sur pied : colonne en tenon dans la croix, pieds à mi-bois."],
  });

  addN("presentoir_gradins", {
    titre: "Présentoir à gradins (marché, boutique, collection)", cat: "Rangement", mots: "presentoir gradins marche boutique exposition collection figurines epices",
    resume: "Petits gradins de table, démontables : marché de créateurs, épices, figurines, plantes grasses.",
    params: [DIM("L", "Largeur", 300, 1200, 600), NB("n", "Marches", 2, 5, 3), DIM("pm", "Profondeur de marche", 60, 200, 100), pBois("pin", BOIS_ALL)],
    build(p) { const k = K(p), { L, n, pm } = p; for (let i = 0; i < n; i++) { const z = i * 80; k.pl("Marche", 0, i * pm, z + 80 - k.e, L, pm, k.e); k.pl("Contremarche", 0, i * pm, z, L, k.e, 80 - k.e); } [0, L - k.e].forEach((x) => { for (let i = 0; i < n; i++) k.pl("Joue (en escalier)", x, i * pm, 0, k.e, pm, (i + 1) * 80 - k.e); }); return k.b; },
    montage: () => [["Joues", ["Joue (en escalier)"]], ["Marches", ["Contremarche", "Marche"]]],
    quinc: () => [["Vis 4×40 ou tourillons + colle", 24]],
    etapes: () => ["Joues découpées en escalier d'une seule pièce si la planche est assez large (le dessin les montre en blocs).", "Version démontable : marches posées dans des rainures des joues, sans colle."],
  });

  // ---------- paramètres communs ----------
  NEW.forEach((id) => { const g = GEN[id], ps = g.params, i = ps.findIndex((d) => d.id === "panneau"); if (i >= 0 && !ps.some((d) => d.id === "ep")) ps.splice(i + 1, 0, C.lib.pEp()); const j = ps.findIndex((d) => d.id === "bois"); if (j >= 0 && !ps.some((d) => d.id === "essence")) ps.splice(j + 1, 0, ...C.lib.pLibre());
    if (!g.noFix && j >= 0 && !ps.some((d) => d.id === "fixation")) { let has = false; try { has = g.build(C.norm(g, {})).some((b) => /Traverse|Ceinture|Longeron|Entretoise|Barreau|Repose|Rail|Raidisseur arrière|Solive|Lisse|Cadre de tablette|Cadre bas/.test(b.nom) && b.mat !== "metal"); } catch (e) {} if (has) ps.push(C.lib.pFix()); } });
  // actions supplémentaires pour l'index « quel outil pour… » et les liens automatiques
  const OF = G.OUTILS_FAB;
  if (OF) {
    [[/défonceuse sur table|table de défonceuse|toupie/i, "table_defonceuse", "Profiler en série à la défonceuse (table)"], [/aspirat|cyclone|copeaux et poussi/i, "separateur_cyclone", "Aspirer copeaux et poussières"], [/ranger (les |des )?planches|stock(er|age) (du|le) bois|râtelier/i, "ratelier_planches", "Ranger planches et chutes"],
      [/queues? d'aronde|tenons? à la scie|scier (les )?tenons/i, "presse_moxon", "Tenir une planche pour scier tenons et queues d'aronde"], [/coupe transversale|traîneau/i, "traineau_scie", "Couper parfaitement d'équerre à la scie sur table"], [/équerres? de serrage|assembler à 90|maintenir à 90/i, "equerres_serrage", "Assembler deux panneaux à 90°"],
      [/scier à la main|scie à dos|scie japonaise/i, "crochet_etabli", "Scier à la main en sécurité"], [/semis/i, "etagere_semis", "Faire ses semis en intérieur"], [/ruche|abeilles/i, "ruche_warre", "Accueillir des abeilles"], [/hérisson/i, "abri_herisson", "Aider les hérissons"], [/chauves?-souris/i, "abri_chauve_souris", "Accueillir des chauves-souris"], [/tour à bois|tournage|gouges/i, "rack_gouges", "Ranger ses gouges près du tour"], [/panneaux (debout|stockés)|chutes de panneaux/i, "chariot_panneaux", "Ranger les panneaux"]]
      .forEach((a) => { if (!OF.ACTIONS.some((x) => x[1] === a[1])) OF.ACTIONS.push(a); });
    const ix = (G.FICHES || []).find((f) => f.id === "o_actions"); if (ix) { ix.etapes = OF.ACTIONS.filter((a) => GEN[a[1]]).map((a) => `${a[2]} → ${GEN[a[1]].titre}`); ix.liens = [...new Set(OF.ACTIONS.map((a) => a[1]).filter((id) => GEN[id]))]; }
  }
  G.CATALOGUE3 = { NEW };
})(window);
