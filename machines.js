/* Machines & outils : « Mon atelier », besoins de chaque modèle, suggestions selon les machines possédées,
   fiches techniques (machines, fraises de défonceuse, assemblages, finitions, savoir-faire). */
(function (G) {
  "use strict";
  const C = G.COMMERCE, box = C.lib.box;
  // [id, nom, groupe, description courte]
  const MACHINES = [
    ["scie_main", "Scie égoïne / scie japonaise", "Outils à main", "Coupes droites à la main, sans courant."],
    ["scie_dos", "Scie à dos + boîte à onglets", "Outils à main", "Coupes précises à 90° et 45° de petites sections."],
    ["ciseaux", "Ciseaux à bois + maillet", "Outils à main", "Mortaises, tenons, entailles, ajustages."],
    ["rabot_main", "Rabot à main (varlope, rabot de bout)", "Outils à main", "Dresser, mettre d'épaisseur, chanfreiner."],
    ["serre_joints", "Serre-joints (au moins 4)", "Outils à main", "Collages, maintien pendant le vissage."],
    ["visseuse", "Perceuse-visseuse sans fil", "Électroportatif", "Percer, visser : indispensable."],
    ["ponceuse", "Ponceuse orbitale / excentrique", "Électroportatif", "Ponçage des faces avant finition."],
    ["scie_circ", "Scie circulaire", "Électroportatif", "Coupes droites rapides de planches et panneaux."],
    ["rail", "Rail de guidage / scie plongeante", "Électroportatif", "Découpe propre et droite des grands panneaux."],
    ["scie_sauteuse", "Scie sauteuse", "Électroportatif", "Courbes, découpes intérieures, formes."],
    ["scie_sabre", "Scie sabre", "Électroportatif", "Démolition, coupe des clous de palettes, branches."],
    ["oscillant", "Outil multifonction oscillant", "Électroportatif", "Coupes plongeantes, affleurage, ponçage des angles."],
    ["defonceuse", "Défonceuse + jeu de fraises", "Électroportatif", "Profils d'arêtes, rainures, feuillures, copiage, assemblages."],
    ["rabot_elec", "Rabot électrique", "Électroportatif", "Mise d'épaisseur rapide, feuillures."],
    ["ponceuse_bande", "Ponceuse à bande / à disque / à tambour", "Électroportatif", "Dégrossir, poncer les courbes, chants."],
    ["lamelleuse", "Lamelleuse ou Domino", "Électroportatif", "Assemblages rapides et invisibles."],
    ["kreg", "Gabarit de vis de poche (type Kreg)", "Électroportatif", "Assemblages vissés invisibles par l'arrière."],
    ["forstner", "Mèches Forstner + scies cloches", "Électroportatif", "Trous à fond plat, charnières Ø35, grands trous."],
    ["scie_onglets", "Scie à onglets / radiale", "Machines stationnaires", "Coupes d'équerre et d'onglet précises et répétitives."],
    ["scie_table", "Scie sur table", "Machines stationnaires", "Refente, débit précis, rainures, languettes."],
    ["scie_ruban", "Scie à ruban", "Machines stationnaires", "Courbes épaisses, refente de grumes, débit d'ébauches de tournage."],
    ["degau", "Dégauchisseuse-raboteuse", "Machines stationnaires", "Bois brut → bois dressé, d'équerre et calibré."],
    ["perceuse_colonne", "Perceuse à colonne", "Machines stationnaires", "Perçages d'équerre, en série, Forstner, mortaises."],
    ["toupie", "Toupie / table de défonceuse", "Machines stationnaires", "Profils en série, tenons, plates-bandes."],
    ["aspiration", "Aspiration d'atelier", "Machines stationnaires", "Santé (poussières fines) et propreté."],
    ["tour", "Tour à bois", "Tournage", "Pièces de révolution : pieds, bols, plateaux, manches…"],
    ["mandrin", "Mandrin 4 mors + plateau / vis à bois", "Tournage", "Tenir une pièce par un seul bout (bols, plateaux, creux)."],
    ["gouges", "Gouges de base (dégrossir, profiler, bédane, plane)", "Tournage", "Le jeu indispensable pour le tournage entre pointes."],
    ["gouge_bol", "Gouge à bol", "Tournage", "Creuser et profiler les bols, plats, plateaux."],
    ["creuseuse", "Outil à creuser (crochet, anneau, barre à creuser)", "Tournage", "Vases et formes creuses à ouverture étroite."],
    ["lunette", "Lunette de tour (steady)", "Tournage", "Tenir les pièces longues et fines (manches, balustres)."],
    ["meche_lampe", "Mèche longue pour pied de lampe", "Tournage", "Percer l'axe d'un pied de lampe (passage du câble)."],
    ["disqueuse", "Disqueuse (meuleuse)", "Métal", "Couper, ébarber, meuler le métal."],
    ["poste_souder", "Poste à souder (MIG / arc)", "Métal", "Assembler les structures métal."],
    ["cnc", "CNC / découpe laser (ou fablab)", "Numérique", "Découpes de formes et motifs à partir d'un fichier SVG."],
    ["pyrograveur", "Pyrograveur", "Finition & déco", "Dessins, textes, personnalisation."],
  ];
  const M = Object.fromEntries(MACHINES.map((m) => [m[0], { id: m[0], nom: m[1], groupe: m[2], desc: m[3] }]));
  const GROUPES = [...new Set(MACHINES.map((m) => m[2]))];
  const LS = "ac_atelier";
  const DEF_TOUR = { hp: 150, ep: 450, w: 550, vmin: 500 };
  function load() { try { const o = JSON.parse(localStorage.getItem(LS) || "null"); return o && o.have ? Object.assign({ tour: Object.assign({}, DEF_TOUR) }, o) : null; } catch (e) { return null; } }
  function save(o) { try { localStorage.setItem(LS, JSON.stringify(o)); } catch (e) {} }
  const has = (id) => { const a = load(); return !!(a && a.have.includes(id)); };

  // ---------- besoins d'un modèle calculé ----------
  // chaque besoin : { ids: [alternatives], why, opt } — satisfait si l'atelier possède l'une des alternatives
  function besoins(r) {
    const out = [], add = (ids, why, opt) => { const k = ids.join("|"); const ex = out.find((b) => b.ids.join("|") === k); if (ex) { if (!ex.why.includes(why)) ex.why += " ; " + why; if (!opt) ex.opt = false; } else out.push({ ids, why, opt: !!opt }); };
    const g = r.g, p = r.p || {}, parts = r.parts || [], txt = [(r.etapes || []).join(" "), (r.quinc || []).map((x) => x[0]).join(" "), (r.notes || []).join(" ")].join(" ");
    const bois = parts.some((x) => x.stock && C.ST[x.stock] && !C.ST[x.stock].panneau && C.ST[x.stock].mat !== "metal") || !!r.cp, pan = parts.some((x) => x.stock && C.ST[x.stock] && C.ST[x.stock].panneau && C.ST[x.stock].mat === "panneau");
    if (bois) add(["scie_onglets", "scie_circ", "scie_main"], "couper les planches et tasseaux à longueur");
    if (pan) add(["rail", "scie_circ", "scie_table"], "découper les panneaux (ou découpe en magasin)", true);
    const refente = Object.entries(r.p1 || {}).some(([st, bs]) => { const S = C.ST[st]; if (!S || !S.sec || S.sec[0] === S.sec[1]) return false; return bs.some((bb) => (bb.segs || []).some((sg) => sg.k > 1) || (bb.items || []).some((i) => i.l && i.l < S.sec[0] - 5)); }) || /refendr|refend/i.test(txt);
    if (refente) add(["scie_table", "scie_circ", "scie_ruban"], "refendre des planches en largeur");
    if (g.plan2d) add(["scie_sauteuse", "cnc"], "découper les formes du gabarit");
    if (/raboter|à raboter|dégauch|mise d'épaisseur|dresser/i.test(txt)) add(["degau", "rabot_elec", "rabot_main"], "mettre d'épaisseur / dresser");
    if (/collées sur chant|coller|collage|collé/i.test(txt) || (r.notes || []).some((n) => /collées/.test(n))) add(["serre_joints"], "serrer les collages");
    if (p.fixation === "tenon") add(["ciseaux", "defonceuse", "toupie"], "tenons et mortaises");
    if (p.fixation === "tourillons" || /tourillon/i.test(txt)) add(["visseuse", "perceuse_colonne"], "percer les tourillons (gabarit)");
    if (/défonceuse|feuillure|rainure|rigole|profil/i.test(txt)) add(["defonceuse", "toupie", "scie_table"], "feuillures, rainures ou profils", !/défonceuse/i.test(txt));
    if (/forstner|scie cloche|Ø ?35/i.test(txt)) add(["forstner"], "trous à fond plat / grands trous");
    if (/scie sauteuse|découpe intérieure|découper[^.]{0,60}(trou|entrée|fente|forme)/i.test(txt)) add(["scie_sauteuse", "cnc"], "découpes intérieures et courbes");
    if (/perceuse à colonne/i.test(txt)) add(["perceuse_colonne"], "perçages d'équerre", true);
    if (/scie sur table/i.test(txt)) add(["scie_table"], "coupes précises / rainures", true);
    if (/scie à ruban/i.test(txt)) add(["scie_ruban", "scie_sauteuse"], "découpes courbes épaisses", true);
    if (/ponceuse à (bande|tambour|disque)|poncer les courbes/i.test(txt)) add(["ponceuse_bande"], "poncer les courbes", true);
    if (/lamelle/i.test(txt)) add(["lamelleuse"], "lamelles", true);
    if (/pyrograv/i.test(txt)) add(["pyrograveur"], "décor", true);
    if (/tour à bois|\btourné(e|s|es)?\b|au tour\b/i.test(txt)) add(["tour"], "pièces tournées", true);
    if (r.metal || parts.some((x) => x.stock && C.ST[x.stock] && C.ST[x.stock].mat === "metal")) { add(["disqueuse"], "couper le métal"); add(["poste_souder", "perceuse_colonne"], "assembler le métal (soudure ou boulons)"); }
    if (/soud/i.test(txt)) add(["poste_souder"], "soudure");
    if (bois || pan) { add(["visseuse"], "percer et visser"); add(["ponceuse"], "poncer avant finition"); }
    (g.machines || []).forEach((id) => add([id], "machine de base de ce projet"));
    return out;
  }
  function etat(bs) { const a = load(); if (!a) return null; const ok = bs.filter((b) => b.ids.some((i) => a.have.includes(i))), manque = bs.filter((b) => !b.ids.some((i) => a.have.includes(i))); return { ok, manque, bloquant: manque.filter((b) => !b.opt) }; }

  // ---------- « avec tes machines, tu peux aussi… » ----------
  function idees(r) {
    const a = load(), names = (r.parts || []).map((x) => x.nom).join(" | "), out = [];
    const H = (id) => !a || a.have.includes(id);
    if (/Plateau|Dessus|Tablette|Assise|Banc/i.test(names)) {
      if (H("defonceuse")) out.push(["defonceuse", "Arrondir les arêtes du plateau ou de l'assise (fraise quart-de-rond R6 à R12), ou un chanfrein de 3 mm (fraise à chanfreiner 45°) : plus doux au toucher, moins d'éclats."]);
      if (H("defonceuse")) out.push(["defonceuse", "Profil décoratif sur le chant du plateau : doucine, congé ou baguette (voir la fiche « Les fraises de défonceuse »)."]);
    }
    if (/Porte/i.test(names) && H("forstner")) out.push(["forstner", "Charnières invisibles : logements Ø 35 à la mèche Forstner (gabarit), 12 mm de profondeur, à 3–5 mm du chant."]);
    if (/Porte|Façade/i.test(names) && H("defonceuse")) out.push(["defonceuse", "Portes à cadre et panneau : cadre rainuré + plate-bande (fraises profil/contre-profil + plate-bande, sur table)."]);
    if (/Tiroir|tiroir/i.test(names) && H("defonceuse")) out.push(["defonceuse", "Tiroirs en queues d'aronde (gabarit à queues d'aronde + fraise 14°) au lieu des tiroirs vissés."]);
    if (/Dos|Fond/i.test(names) && H("defonceuse")) out.push(["defonceuse", "Dos et fonds encastrés dans une feuillure ou une rainure (fraise droite 6–8 mm) : plus propre et plus rigide qu'un dos cloué."]);
    if (/Pied/i.test(names) && H("tour")) out.push(["tour", "Pieds tournés au lieu de pieds carrés : voir « Pied de table / de meuble tourné » dans Tournage (vérifie l'entre-pointes de ton tour)."]);
    if (/Plateau|planches collées/i.test(names + " " + (r.notes || []).join(" ")) && H("lamelleuse")) out.push(["lamelleuse", "Plateau collé : lamelles ou Dominos tous les 20 cm pour aligner parfaitement les planches pendant le collage."]);
    if (/Traverse|Ceinture/i.test(names) && H("kreg")) out.push(["kreg", "Ceintures et traverses fixées par vis de poche (gabarit Kreg) : aucune vis visible."]);
    if (H("pyrograveur")) out.push(["pyrograveur", "Personnaliser : nom, date, motif à la pyrogravure avant la finition."]);
    if (H("cnc") && !r.g.plan2d) out.push(["cnc", "Découpe CNC / laser : demande-moi dans l'onglet Créer une version à découpe numérique (fichier SVG)."]);
    if (/Lame|lames|Latte/i.test(names) && H("defonceuse")) out.push(["defonceuse", "Lames extérieures : arrondir les arêtes (quart-de-rond R3) : l'eau ruisselle, la finition tient mieux."]);
    return out.slice(0, 6);
  }

  // ---------- fraises de défonceuse (profils dessinés) ----------
  const prof = (d, cut) => `<svg viewBox="0 0 90 60" width="90" height="60"><path d="${d}" fill="#e9d3a9" stroke="#5a4326" stroke-width="1"/>${cut || ""}</svg>`;
  const FRAISES = [
    ["Quart-de-rond (arrondi)", "R3 à R12, avec roulement", "Adoucir arêtes de plateaux, tablettes, jouets ; le plus utilisé.", prof("M5,55 L5,15 L55,15 A15,15 0 0 1 70,30 L70,55 Z")],
    ["Congé (gorge concave)", "R6 à R16, roulement", "Moulure creuse sur chant de plateau, cadre, socle.", prof("M5,55 L5,15 L55,15 A15,15 0 0 0 70,30 L70,55 Z")],
    ["Chanfrein 45°", "angle 45° (ou 15–30°)", "Casser une arête, assembler des caissons à 8 pans, bord de plateau moderne.", prof("M5,55 L5,15 L55,15 L70,30 L70,55 Z")],
    ["Doucine (ogee)", "classique ou romaine", "Profil « à l'ancienne » de chant de plateau, corniche, encadrement.", prof("M5,55 L5,15 L50,15 C60,15 58,30 64,30 C70,30 70,40 70,45 L70,55 Z")],
    ["Demi-rond / nez de marche", "R6 à R20 (2 passes)", "Bord entièrement arrondi : marche, rampe, plateau d'enfant.", prof("M5,55 L5,15 L55,15 A15,20 0 0 1 55,55 Z")],
    ["Baguette (bead)", "R3 à R10", "Petit boudin décoratif au bord d'un chant ou d'un cadre.", prof("M5,55 L5,15 L52,15 L52,20 A8,8 0 0 1 70,30 L70,55 Z")],
    ["Droite (rainure)", "Ø 3 à 20 mm", "Rainures pour fonds et dos, mortaises, logements, lettrage.", prof("M5,55 L5,15 L30,15 L30,30 L45,30 L45,15 L80,15 L80,55 Z")],
    ["Feuillure", "à roulement, 6 à 12 mm", "Logement de vitre, de dos de meuble, de fond de cadre ; assemblage à feuillure.", prof("M5,55 L5,15 L55,15 L55,30 L70,30 L70,55 Z")],
    ["Gorge (fond rond)", "Ø 6 à 25", "Cannelures, rigole de planche à découper, poignées creusées.", prof("M5,55 L5,15 L30,15 A8,10 0 0 0 46,15 L80,15 L80,55 Z")],
    ["Queue d'aronde", "8° à 14°", "Tiroirs à queues d'aronde (avec gabarit), coulisses, glissières.", prof("M5,55 L5,15 L30,15 L26,35 L50,35 L46,15 L80,15 L80,55 Z")],
    ["En V (gravure)", "60° ou 90°", "Lettrage, rainures décoratives, lambris, chanfreins de panneaux.", prof("M5,55 L5,15 L30,15 L40,32 L50,15 L80,15 L80,55 Z")],
    ["Affleureuse (copier)", "roulement en bout ou en tête", "Copier un gabarit, affleurer un placage ou un stratifié, reproduire une pièce.", prof("M5,55 L5,15 L70,15 L70,55 Z", '<path d="M70,10 L70,58" stroke="#c0392b" stroke-dasharray="3 2"/>')],
    ["Profil / contre-profil", "jeu de 2 fraises (sur table)", "Portes à cadre et panneau : tenon et mortaise moulurés.", prof("M5,55 L5,15 L40,15 C45,15 45,25 50,25 L55,25 L55,35 L80,35 L80,55 Z")],
    ["Plate-bande", "grand diamètre, sur table uniquement", "Panneaux de portes « à l'ancienne » (bord aminci).", prof("M5,55 L5,40 L40,28 L80,28 L80,55 Z")],
    ["Rainure-languette", "jeu de 2, sur table", "Lambris, plateaux et parquets assemblés.", prof("M5,55 L5,15 L60,15 L60,28 L75,28 L75,38 L60,38 L60,55 Z")],
    ["Tenons (fraise à tenons / à disque)", "rainure de 3–6 mm", "Rainures de lamelles, tenons courts, rainures de chant.", prof("M5,55 L5,15 L80,15 L80,30 L60,30 L60,36 L80,36 L80,55 Z")],
  ];
  const fraisesHTML = () => `<h3>Les fraises et ce qu'elles font</h3><div class="tw"><table><tr><th>Profil (coupe du chant)</th><th>Fraise</th><th>Usages</th></tr>${FRAISES.map((f) => `<tr><td>${f[3]}</td><td><b>${f[0]}</b><br><span class="muted">${f[1]}</span></td><td>${f[2]}</td></tr>`).join("")}</table></div>`;

  // ---------- fiches techniques ----------
  const T = [], add = (o) => T.push(Object.assign({ cat: "Techniques", niveau: "", temps: "", cout: "", materiel: [], outils: [], securite: [], astuce: "", liens: [] }, o));
  const b = (nom, x, y, z, dx, dy, dz, mat) => box(nom, x, y, z, dx, dy, dz, mat || "bois");
  // machines
  add({ id: "t_defonceuse", titre: "La défonceuse : tout ce qu'elle sait faire", mots: "defonceuse fraises arrondi gorge rainure feuillure profil copiage gabarit queue d aronde chanfrein congé doucine",
    resume: "La machine la plus polyvalente de l'atelier : profils d'arêtes, rainures, feuillures, copie de gabarits, assemblages, lettrage, cercles au compas, mise à plat de plateaux.",
    materiel: ["Défonceuse 1 200–2 000 W (pinces 8 et 12 mm), vitesse variable", "Fraises carbure de base : quart-de-rond R6, droite Ø 8 et 12, chanfrein 45°, feuillure, affleureuse", "Bagues de copiage, guide parallèle, compas"],
    etapes: ["Arrondir / profiler une arête : fraise à roulement, la pièce bien tenue, plusieurs passes légères ; la défonceuse avance de GAUCHE à DROITE quand on est face au chant (contre la rotation).", "Rainure / feuillure : fraise droite + guide parallèle (ou fraise à feuillure à roulement), profondeur par passes de 3–6 mm.", "Copier une forme : gabarit en CP / MDF + fraise affleureuse à roulement ou bague de copiage → pièces identiques en série (pieds courbes, lettres, patins).", "Cercle parfait : défonceuse montée sur un compas (planchette pivotant sur un clou) → plateaux ronds, miroirs, horloges sans tour.", "Mise à plat d'un plateau / d'une tranche : traîneau de surfaçage sur 2 rails + fraise à surfacer Ø 30–50.", "Assemblages : queues d'aronde (gabarit), tenons et mortaises (gabarit ou table), rainure-languette, lamelles.", "Lettrage et gravure : fraise en V + gabarit de lettres, ou à main levée.", "Sur table (« toupie ») : profils en série sur petites pièces, plates-bandes, profil / contre-profil."],
    securite: ["Fraise serrée sur au moins 3/4 de sa queue ; jamais de grosse fraise (> Ø 40) à main levée.", "Vitesse : plus la fraise est grosse, plus on ralentit (Ø 50 → ≈ 12 000 tr/min).", "Lunettes, casque antibruit, aspiration ; pièce TOUJOURS bridée."],
    astuce: "Un jeu de 5 fraises (quart-de-rond R6, chanfrein, droite 8, feuillure, affleureuse) couvre 90 % des usages ; acheter le reste au besoin, en carbure.",
    html: "FRAISES", liens: ["table_defonceuse", "gabarit_percage", "cadre_photo", "planche_decouper", "lettres_bois", "panneau_ajoure"] });
  add({ id: "t_scie_table", titre: "La scie sur table : débits précis, refentes, rainures", mots: "scie sur table refente debit rainure languette traineau guide parallele",
    resume: "Pour débiter des pièces exactes en série, refendre, faire des rainures et des tenons ; avec un traîneau, des coupes transversales parfaites.",
    etapes: ["Refente : guide parallèle, couteau diviseur en place, poussoir en fin de passe.", "Coupe transversale : guide d'onglet ou traîneau (jamais le guide parallèle seul : la pièce se coince et est projetée).", "Rainures : plusieurs passes décalées ou lame à rainurer ; tenons : traîneau + butée.", "Débit en série : butée sur le traîneau, pièces strictement identiques."],
    securite: ["Hauteur de lame : 3–5 mm au-dessus de la pièce.", "Jamais les mains dans l'axe de la lame ; se placer de côté (rejet).", "Poussoirs, peigne presseur, couteau diviseur : toujours."],
    liens: ["traineau_scie", "poussoirs", "equerres_serrage"] });
  add({ id: "t_scie_sauteuse", titre: "Scie sauteuse et scie à ruban : courbes et formes", mots: "scie sauteuse ruban courbe forme decoupe interieure chantourner gabarit",
    resume: "Pour toutes les formes : courbes, découpes intérieures, silhouettes, gabarits ; la scie à ruban coupe aussi les fortes épaisseurs et débite les ébauches de tournage.",
    etapes: ["Découpe intérieure : trou de départ Ø 8–10 dans la chute, lame insérée, puis on suit le trait.", "Lame fine (à chantourner) pour les petits rayons, lame large pour le droit ; mouvement pendulaire à 0 pour une coupe nette.", "Rester 1 mm à l'extérieur du trait, finir à la ponceuse à tambour ou à la râpe.", "Scie à ruban : débiter des disques de tournage (pivot central), refendre une grume, découper des pièces de 100 mm d'épaisseur."],
    securite: ["Pièce bridée (sauteuse) ; à la scie à ruban, protège-lame à 5 mm au-dessus de la pièce."], liens: ["silhouette_murale", "panneau_ajoure", "cheval_bascule", "adirondack", "camion_bois"] });
  add({ id: "t_perceuse_colonne", titre: "La perceuse à colonne : perçages parfaits", mots: "perceuse a colonne percage equerre forstner scie cloche roues mortaise serie",
    resume: "Des trous parfaitement d'équerre, à la bonne profondeur, en série : tourillons, Forstner, roues de jouets, mortaises, ponçage au tambour.",
    etapes: ["Butée de profondeur réglée sur une chute d'essai.", "Table auxiliaire en bois + guide + butée : trous en série alignés.", "Forstner : vitesse lente (≈ 500 tr/min en Ø 35), sortie de mèche sur une martyre.", "Roues de jouets à la scie cloche ; ponçage de courbes au tambour monté dans le mandrin."],
    securite: ["Pièce toujours bridée ou tenue par un étau : une Forstner qui accroche fait tourner la pièce."], liens: ["gabarit_percage", "camion_bois", "rack_gouges", "puissance4_geant"] });
  add({ id: "t_degau", titre: "Dégauchir, raboter : du bois brut au bois prêt à assembler", mots: "degauchisseuse raboteuse bois brut dresser equerre epaisseur corroyage scierie",
    resume: "Le corroyage : transformer une planche brute (moins chère, plus belle) en pièce droite, d'équerre et d'épaisseur. Indispensable pour le bois de scierie et la récupération.",
    etapes: ["1. Dégauchir une face (la rendre plane) ; 2. dégauchir un chant d'équerre à cette face ; 3. raboter l'autre face à l'épaisseur ; 4. refendre / raboter le dernier chant à la largeur.", "Laisser les planches se stabiliser 48 h dans l'atelier avant et après le corroyage.", "Bois de palette : enlever TOUS les clous (détecteur, aimant) avant la machine."],
    securite: ["Poussoirs à la dégauchisseuse, jamais de pièce de moins de 300 mm.", "Aspiration obligatoire : énormément de copeaux."], liens: ["arrache_palette", "r_palettes"] });
  add({ id: "t_assemblages", titre: "Les assemblages : lequel choisir ?", mots: "assemblage tenon mortaise queue d aronde mi bois tourillon lamelle domino vis de poche rainure languette enfourchement onglet",
    resume: "Du plus simple au plus noble : vissé, tourillonné, à lamelles, à mi-bois, tenon-mortaise, queues d'aronde. Ce qu'ils demandent comme outils et où les utiliser.",
    html: "ASSEMBLAGES", liens: ["gabarit_percage", "presse_moxon", "boite_onglets", "crochet_etabli"],
    ill: [b("Mortaise", 0, 0, 0, 70, 70, 300), b("Tenon", 70, 15, 200, 250, 40, 70), b("Mi-bois A", 0, 200, 0, 300, 70, 35), b("Mi-bois B", 115, 115, 35, 70, 300, 35)] });
  add({ id: "t_tour", titre: "Ton tour à bois : capacités, réglages, ce qu'il peut faire", mots: "tour a bois capacite hauteur de pointe entre pointes diametre maximum vitesse puissance bol plateau",
    resume: "Deux chiffres décident de ce que ton tour peut faire : la hauteur de pointe (le rayon maxi au-dessus du banc) et l'entre-pointes (la longueur maxi). Renseigne-les dans Réglages → Mon atelier : chaque objet de tournage te dira s'il passe.",
    etapes: ["Hauteur de pointe (HP) : distance entre l'axe et le banc. Diamètre maxi = 2 × HP (un tour « 300 mm » a une HP de 150 mm). Au-dessus du support d'outil (chariot), c'est 40 à 60 mm de moins.", "Entre-pointes (EP) : longueur maxi d'une pièce tenue entre les 2 pointes ; avec un mandrin il faut retirer ≈ 80–100 mm.", "Puissance : 370 W pour les petites pièces, 750 W pour des bols de 300, 1 500 W et plus pour 450 mm et au-delà. Une variation électronique de vitesse change tout.", "Vitesse : en tr/min, environ 150 000 ÷ diamètre (mm) pour démarrer (ébauche équilibrée), jusqu'à 230 000 ÷ diamètre pour finir — toujours moins si la pièce vibre.", "Trop grand pour ton tour ? Tête pivotante ou tournage extérieur (côté gauche) sur certains modèles ; sinon plateau rond fait à la défonceuse au compas, pied tourné en 2 parties assemblées par tenon."],
    securite: ["Visière complète, pas de manches flottantes ni de bijoux ; se placer hors de l'axe au démarrage.", "Ébauche fendue, nœud vicieux, écorce incluse : on ne tourne pas. Toujours tourner la pièce à la main avant d'allumer."],
    liens: [], html: "TOUR" });
  add({ id: "t_gouges", titre: "Les gouges et outils de tournage", mots: "gouge degrossir profiler bol bedane plane grattoir creuser affutage tournage outils",
    resume: "Quel outil pour quel travail, et comment les affûter.", html: "GOUGES",
    etapes: ["Affûtage à la meule (grain 80–120, idéalement CBN) avec un support à gouges : angle de biseau 40–45° (gouge à bol), 35° (gouge à profiler), 25–30° (plane).", "Affûter souvent, peu : un outil qui gratte au lieu de couper déchire le fil et vibre.", "Toujours : biseau appuyé (« frotter le biseau ») avant d'engager le tranchant."], liens: [] });
  add({ id: "t_finitions", titre: "Finitions : huile, cire, vernis, teinte, peinture", mots: "finition huile cire vernis teinture lasure saturateur peinture alimentaire jouet exterieur",
    resume: "Quelle finition pour quel objet, et comment l'appliquer.", html: "FINITIONS",
    etapes: ["Préparer : ponçage progressif sans sauter de grain (80 → 120 → 180 → 240), dépoussiérer.", "Relever le fil : humidifier, laisser sécher, poncer au 240 avant une finition à l'eau.", "Couches fines, égrenage au 320 entre les couches de vernis."], securite: ["Chiffons imbibés d'huile de lin : risque d'auto-inflammation, les étaler à plat pour sécher ou les mettre dans l'eau."] });
  add({ id: "t_bois", titre: "Choisir son bois : essences, sec ou vert, défauts", mots: "essence bois chene hetre frene noyer pin douglas meleze humidite sechage fil nœuds",
    resume: "Quelle essence pour quel usage, comment acheter du bois sec, lire le fil et éviter les pièges.", html: "BOIS",
    etapes: ["Humidité : 8–12 % pour un meuble d'intérieur, 15–18 % en extérieur ; humidimètre à 20 €.", "Séchage à l'air : 1 an par 2,5 cm d'épaisseur, empilé avec baguettes, à l'abri, bouts peints (paraffine).", "Fil droit, sans fente ni nœud noir ; acheter 15–20 % de plus (chutes, défauts)."] });
  add({ id: "t_bois_vert", titre: "Travail du bois vert : cuillères, bols, tabourets", mots: "bois vert cuillere sculpture hache couteau croche bol herminette tabouret greenwood spoon carving",
    resume: "Le bois fraîchement coupé se travaille au couteau et à la hachette comme du beurre : cuillères, spatules, bols à l'herminette, assemblages de tabouret qui se serrent en séchant.",
    materiel: ["Branche fraîche de bouleau, cerisier, érable, aulne, tilleul (sans nœuds)", "Hachette, couteau droit (sloyd), couteau croche (creuser)"],
    etapes: ["Fendre la branche en deux (moelle exclue), tracer la cuillère, dégrossir à la hachette sur un billot.", "Affiner au couteau droit : prises « levier » et « pouce », toujours le tranchant loin du corps.", "Creuser le cuilleron au couteau croche, dans le sens du fil.", "Sécher lentement (sac papier, 1 semaine), finition huile de lin ou de noix crue.", "Tabouret en bois vert : pieds secs (tenons) dans une assise verte : elle se resserre en séchant."],
    securite: ["Gant anti-coupure sur la main qui tient la pièce, trousse de secours à portée."], liens: ["billot_enclume"] });
  add({ id: "t_cintrage", titre: "Cintrer le bois : vapeur et lamellé-collé", mots: "cintrage vapeur cintrer courber bois lamelle colle moule chaise luge arc",
    resume: "Deux façons d'obtenir une courbe solide : ramollir le bois à la vapeur et le plier sur un moule, ou coller des lames fines sur un moule (lamellé-collé).",
    etapes: ["Vapeur : caisson (tube PVC/bois isolé) + générateur de vapeur (décolleuse à papier peint) ; 1 h par 25 mm d'épaisseur.", "Essences qui cintrent bien : frêne, chêne, hêtre, orme, noyer, de préférence vert ou peu sec, à fil droit.", "Plier vite sur le moule avec une bande d'acier côté extérieur (évite l'éclatement), brider, laisser sécher 1 semaine.", "Lamellé-collé : lames de 2–4 mm, encollées, serrées entre moule et contre-moule 24 h : la courbe ne bouge plus (léger retour)."],
    securite: ["Vapeur : gants épais, brûlures graves possibles."], liens: ["planche_equilibre", "adirondack"] });
  add({ id: "t_placage", titre: "Placage, marqueterie et incrustations", mots: "placage marqueterie incrustation inlay epoxy filet bois precieux decor",
    resume: "Habiller un panneau d'une feuille de bois précieux, composer un motif en marqueterie, incruster un filet ou une forme.",
    etapes: ["Placage : feuille de 0,6 mm collée sur un panneau stable (colle vinylique ou urée), serrée sous presse ou sous vide ; plaquer les 2 faces (sinon le panneau tuile).", "Marqueterie : découpe des pièces au cutter ou à la scie à chantourner (« en paquet » : couches superposées découpées ensemble).", "Incrustation : défoncer le logement au gabarit (bague de copiage + anneau), découper la pièce avec le même gabarit sans l'anneau : elles s'emboîtent.", "Incrustation époxy : creuser, remplir de résine colorée, araser."], liens: ["echiquier", "panneau_chevrons", "plateau_riviere"] });
  add({ id: "t_pyrogravure", titre: "Pyrogravure, gravure et sculpture décorative", mots: "pyrogravure gravure sculpture decor lettrage personnaliser chip carving",
    resume: "Personnaliser un objet : dessin brûlé au pyrograveur, lettres en V à la défonceuse, sculpture en taille d'épargne.",
    etapes: ["Pyrogravure : décalquer le motif (papier carbone), bois clair et dur (tilleul, érable, hêtre), pointe chaude, gestes lents et réguliers.", "Taille d'épargne (chip carving) : petits triangles enlevés au couteau à 2 coupes, motifs géométriques.", "Lettrage : fraise en V + gabarit ; ou gravure laser au fablab."], liens: ["lettres_bois", "planche_decouper"] });
  add({ id: "t_beton", titre: "Béton : pots, plateaux, pieds de table", mots: "beton pot plateau ciment moule decoration beton cire table",
    resume: "Le béton se moule dans des coffrages en bois ou mélaminé : pots, vide-poches, plateaux, pieds, combinés avec le bois.",
    materiel: ["Mortier fin / béton fibré (prêt à gâcher)", "Coffrage en mélaminé (démoulage facile), silicone pour les angles", "Huile de démoulage", "Treillis ou fibres (plateaux)"],
    etapes: ["Coffrage en mélaminé vissé, angles au silicone lissé (arrondis), huilé.", "Mélanger pâteux, couler, vibrer (tapoter, ponceuse sans papier contre le moule) pour faire sortir les bulles.", "Démouler à 24–48 h, cure humide 7 jours (sous plastique), poncer à l'eau, hydrofuge / cire."], securite: ["Le ciment brûle la peau : gants, lunettes."], liens: [] });
  add({ id: "t_cuir", titre: "Cuir pour l'atelier : étuis, tabliers, protections", mots: "cuir etui ciseaux tablier garniture machoire couture sellier",
    resume: "Étuis de ciseaux et de hachette, tablier, garnitures de mâchoires d'étau : quelques outils de sellier suffisent.",
    materiel: ["Cuir de 2–3 mm (étuis), 1,5 mm (tablier)", "Griffes à frapper, fil ciré, 2 aiguilles (point sellier)", "Cutter, règle, colle néoprène"],
    etapes: ["Patron en carton, découpe au cutter sur une plaque.", "Coller les bords, marquer les points à la griffe, coudre au point sellier.", "Poncer et lisser les tranches, cirer."], liens: ["presse_moxon"] });

  const ASSEMBLAGES = [["Vissé / collé-vissé", "Visseuse", "★", "Caissons, structures rapides, extérieur.", "Vis visibles (bouchons possibles)."], ["Vis de poche (Kreg)", "Gabarit Kreg + visseuse", "★", "Cadres de meubles, ceintures, faces de caissons.", "Invisible côté face ; démontable."],
    ["Tourillons", "Perceuse + gabarit", "★★", "Panneaux, caissons, chaises simples.", "Invisible ; alignement précis exigé."], ["Lamelles / Domino", "Lamelleuse ou Domino", "★", "Plateaux collés, caissons, onglets.", "Rapide et très précis."],
    ["Mi-bois", "Scie + ciseau (ou défonceuse)", "★★", "Cadres, croisements, établis, treillis.", "Robuste, visible, facile."], ["Tenon-mortaise", "Ciseaux / défonceuse / mortaiseuse", "★★★", "Tables, chaises, portes, établis : le roi des assemblages.", "Très solide, durable, démontable si chevillé."],
    ["Enfourchement", "Scie + ciseau", "★★", "Angles de cadres, pieds de tables.", "Tenon ouvert, simple à faire."], ["Queues d'aronde", "Scie à dos + ciseaux, ou gabarit + défonceuse", "★★★★", "Tiroirs, coffres, boîtes.", "Le plus beau ; résiste à l'arrachement."],
    ["Queues droites (boîte à doigts)", "Scie sur table + gabarit, ou défonceuse", "★★", "Boîtes, caisses, coffrets.", "Décoratif, grande surface de collage."], ["Rainure-languette", "Défonceuse ou scie sur table", "★★", "Lambris, plateaux, fonds de meuble.", "Aligne les planches, laisse travailler le bois."],
    ["Onglet (45°)", "Scie à onglets + sangle", "★★", "Cadres, chants de caissons.", "Aucun bois de bout visible ; à renforcer (clé, lamelle)."], ["Feuillure", "Défonceuse / scie", "★", "Dos de meubles, cadres, vitrages.", "Simple, augmente le collage."]];
  const FIN = [["Huile dure / huile-cire", "Meubles, plateaux, objets", "Aspect naturel, se répare localement, 2–3 couches."], ["Huile alimentaire (lin crue, noix, paraffine)", "Planches, bols, ustensiles", "Contact alimentaire ; à renouveler."], ["Cire d'abeille", "Jouets, objets, tournage", "Douce, peu protectrice."],
    ["Vernis acrylique (eau)", "Meubles intérieurs, jouets (norme EN 71-3)", "Protège bien, ne jaunit pas."], ["Vernis polyuréthane / marin", "Plateaux sollicités, salle de bain, extérieur", "Très résistant, film plastique."], ["Saturateur / lasure", "Extérieur (terrasse, bardage, mobilier)", "Pénètre, ne s'écaille pas ; entretien annuel."],
    ["Teinture (eau / alcool)", "Changer la couleur avant vernis/huile", "Essai sur chute obligatoire."], ["Brou de noix, café, vinaigre + paille de fer", "Teintes naturelles maison", "Le vinaigre ferreux noircit le chêne (tanins)."], ["Peinture (acrylique, glycéro, chaux)", "Meubles peints, jouets", "Sous-couche d'accroche sur bois résineux."],
    ["Shou sugi ban (bois brûlé)", "Bardage, déco, plateaux", "Brûler au chalumeau, brosser, huiler : imputrescible et très graphique."], ["Chaulage / céruse", "Chêne, frêne (pores ouverts)", "Pâte blanche dans les pores brossés : effet blanchi."]];
  const BOIS = [["Pin / sapin", "Tendre", "Meubles d'intérieur, structures, peinture", "Bon marché, se marque."], ["Douglas, mélèze", "Mi-dur, durable", "Extérieur sans traitement (classe 3)", "Résineux, éclats."], ["Chêne", "Dur, durable", "Meubles, plateaux, extérieur, tonneaux", "Noircit au contact du fer humide."], ["Hêtre", "Dur", "Jouets, ustensiles, tournage, établis", "Pas en extérieur."],
    ["Frêne", "Dur, souple", "Manches d'outils, cintrage, meubles", "Nerveux, beau veinage."], ["Noyer", "Mi-dur", "Ébénisterie, tournage, objets", "Cher, superbe."], ["Érable, merisier", "Mi-dur à dur", "Tournage, planches, meubles fins", "Merisier fonce à la lumière."], ["Robinier (acacia)", "Très dur, très durable", "Extérieur classe 4 sans traitement, piquets", "Difficile à travailler."],
    ["Châtaignier", "Mi-dur, durable", "Bardage, piquets, extérieur", "Tanins : vis inox."], ["Peuplier, tilleul", "Tendre, léger", "Sculpture, pyrogravure, CP", "Ne résiste pas dehors."], ["Bois de palette (pin, épicéa, peuplier)", "Variable", "Récupération, rustique", "Marquage HT, clous, défauts."]];
  const GOUGES = [["Gouge à dégrossir", "Entre pointes", "Arrondir un carrelet en cylindre.", "Jamais sur un bol (grain en travers) : elle peut casser."], ["Gouge à profiler (spindle)", "Entre pointes", "Gorges, boules, profils fins.", "Biseau 30–35°."], ["Gouge à bol", "Bols, plats, plateaux", "Extérieur et intérieur des pièces en travers du fil.", "Profil « griffe » 40–60°, la plus polyvalente."],
    ["Bédane / outil de plongée", "Entre pointes", "Cotes de diamètre, tenons, séparation.", "Avec compas d'extérieur."], ["Plane (skew)", "Entre pointes", "Surfaces lisses, boules, V, finition.", "Exige de l'entraînement."], ["Grattoir", "Bols, creux", "Finition de surfaces, fonds de bols.", "Incliné vers le bas, tranchant avec morfil."],
    ["Outil à crochet / anneau / barre à creuser", "Formes creuses", "Creuser sous l'épaule d'un vase.", "Petites passes, souffler les copeaux."], ["Outil à tronçonner", "Partout", "Séparer la pièce du tenon.", "Ne jamais tronçonner entre pointes jusqu'au bout."]];
  const tbl = (h, rows) => `<div class="tw"><table><tr>${h.map((x) => `<th>${x}</th>`).join("")}</tr>${rows.map((r) => `<tr>${r.map((c, i) => `<td>${i ? c : "<b>" + c + "</b>"}</td>`).join("")}</tr>`).join("")}</table></div>`;
  const HTML = {
    FRAISES: fraisesHTML,
    ASSEMBLAGES: () => `<h3>Tableau comparatif</h3>` + tbl(["Assemblage", "Outils", "Difficulté", "Pour", "Remarque"], ASSEMBLAGES),
    FINITIONS: () => `<h3>Quelle finition ?</h3>` + tbl(["Finition", "Pour", "À savoir"], FIN),
    BOIS: () => `<h3>Les essences courantes</h3>` + tbl(["Essence", "Dureté", "Usages", "À savoir"], BOIS),
    GOUGES: () => `<h3>Les outils</h3>` + tbl(["Outil", "Travail", "Pour", "À savoir"], GOUGES),
    TOUR: () => { const a = load(), t = a && a.tour; return `<h3>Capacités courantes des tours</h3>` + tbl(["Type de tour", "Hauteur de pointe", "Ø maxi", "Entre-pointes", "Ce qu'on fait"], [["Mini-tour", "100–125 mm", "200–250 mm", "300–450 mm", "stylos, petits bols, boîtes, manches"], ["Tour d'établi / « midi »", "150–175 mm", "300–350 mm", "450–650 mm", "bols, plats, pieds courts, moulins"], ["Tour sur pied", "200–250 mm", "400–500 mm", "750–1 100 mm", "saladiers, plateaux, pieds de table, balustres"], ["Gros tour / tête pivotante", "≥ 300 mm", "≥ 600 mm (plus en extérieur)", "1 000 mm et +", "plateaux de guéridon, grands plats, colonnes"]]) + (t ? `<div class="note"><b>Ton tour :</b> hauteur de pointe ${t.hp} mm → Ø maxi ${2 * t.hp} mm ; entre-pointes ${t.ep} mm ; ${t.w} W.</div>` : `<div class="note">Renseigne ton tour dans <b>Réglages → Mon atelier</b> pour que chaque objet de tournage te dise s'il est faisable.</div>`); },
  };
  if (G.FICHES) T.forEach((f) => G.FICHES.push(f));

  // fiches machines : liens automatiques vers des modèles qui l'utilisent (calculés à la demande dans l'app)
  G.MACHINES = { LIST: MACHINES, M, GROUPES, load, save, has, besoins, etat, idees, HTML, FRAISES, DEF_TOUR };
})(window);
/* Consignes de sécurité par machine (affichées sur les fiches et en mode atelier). */
(function (G) {
  "use strict";
  if (!G.MACHINES) return;
  G.MACHINES.SECU = {
    defonceuse: ["Lunettes + casque antibruit + masque FFP2 (poussière fine).", "Pièce bridée (serre-joints), jamais tenue à la main.", "Sens d'avance : de gauche à droite face au bord (contre la rotation), passes de 5 mm maxi.", "Attendre l'arrêt complet de la fraise avant de poser la machine ; débrancher pour changer de fraise."],
    scie_table: ["Couteau diviseur et protecteur de lame en place ; lame dépassant de 5 mm au-dessus de la pièce.", "Poussoir pour toute pièce de moins de 15 cm entre lame et guide ; jamais les mains dans l'axe de la lame.", "Se placer à côté de l'axe de coupe (risque de rejet).", "Pas de gants, manches serrées, cheveux attachés."],
    scie_circ: ["Pièce bien calée, chute libre de tomber (sinon la lame se pince et la scie recule).", "Profondeur de lame = épaisseur + 5 mm ; câble derrière la machine.", "Laisser le capot de protection revenir avant de poser la scie."],
    scie_onglets: ["Pièce plaquée contre le guide, main à 15 cm minimum de la lame.", "Laisser la lame s'arrêter en bas avant de remonter.", "Pièces courtes : serre-joint ou presseur, jamais à la main."],
    scie_ruban: ["Guide-lame abaissé à 5 mm au-dessus de la pièce.", "Pièces rondes : les caler dans un V (elles tournent).", "Poussoir pour les petites pièces."],
    scie_sauteuse: ["Semelle bien à plat sur la pièce, lame à l'arrêt pour entrer et sortir d'une coupe.", "Rien sous la zone de coupe (la lame dépasse dessous)."],
    toupie: ["Machine dangereuse : formation conseillée. Protecteurs et presseurs obligatoires.", "Jamais d'usinage de petites pièces sans gabarit à poignées."],
    rabot_elec: ["Pièce bridée ; attendre l'arrêt des fers avant de poser le rabot (ou le poser sur sa béquille)."],
    degau: ["Protecteur de fers en place ; poussoirs pour les pièces courtes (moins de 30 cm : à éviter)."],
    perceuse_colonne: ["Pièce bridée dans un étau (la mèche peut l'entraîner en rotation).", "Pas de gants, cheveux attachés ; retirer la clé du mandrin."],
    tour: ["Visière intégrale + masque à poussières ; pas de gants, manches serrées, bijoux retirés.", "Vérifier le serrage et tourner la pièce à la main avant de démarrer ; démarrer en vitesse lente.", "Porte-outil au plus près de la pièce, outil toujours appuyé dessus avant d'attaquer.", "Se tenir hors de l'axe de la pièce au démarrage (éclatement)."],
    disqueuse: ["Lunettes ou visière, gants, protection auditive ; capot de protection en place.", "Disque adapté (métal / pierre), jamais un disque fissuré ; poignée latérale montée.", "Étincelles : rien d'inflammable autour, sciure balayée."],
    poste_souder: ["Masque de soudure automatique, gants cuir, vêtements coton à manches longues.", "Extincteur à portée, rien d'inflammable à moins de 5 m ; surveiller 30 min après.", "Pièce galvanisée : NE PAS souder sans aspiration (fumées toxiques) ou meuler le zinc avant.", "Ventilation : fumées de soudage nocives."],
    plasma: ["Comme la soudure : masque teinte 5–8, gants, vêtements coton, extincteur."],
    chalumeau: ["Bouteilles debout et attachées, flexibles contrôlés (eau savonneuse).", "Extincteur à portée, zone dégagée ; lunettes teintées."],
    laser: ["Ne jamais laisser une découpe laser sans surveillance (feu).", "Extraction des fumées vers l'extérieur ; pas de PVC / vinyle (gaz chloré)."],
    cnc: ["Pièce bridée, carter fermé, aspiration ; rester à côté de la machine pendant l'usinage."],
    ponceuse_bande: ["Pièce tenue fermement ou butée ; masque FFP2 et aspiration."],
    fer_souder: ["Support de fer, ventilation (fumées de flux) ; jamais de 230 V sous tension en travaillant."],
  };
})(window);
