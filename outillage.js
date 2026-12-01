/* Outillage à avoir pour réaliser tous les projets du catalogue : par famille, priorité, nombre de modèles concernés,
   références de fabricant (✓ = vérifiée chez le distributeur le 23/11/2026) et où l'acheter. Hors ligne, coches enregistrées. */
(function (G) {
  "use strict";
  // [outil, priorité 1-3, sert à / modèles, références, où l'acheter]
  const S = [
    { t: "Le socle indispensable", i: "Avec une perceuse-visseuse, une ponceuse, une scie et des serre-joints, 441 des 458 modèles sont faisables. Le kit DeWalt DCK623P3 regroupe six machines et trois batteries.", r: [
      ["Perceuse-visseuse à percussion 18 V", 1, "441 modèles", "DeWalt DCD796P2-QW ✓ (RS 136-2888) ou machine nue DCD796NT-XJ ✓ (RS 657-081) ; Würth gamme 18 V M-CUBE ; Festool TPC 18/4", "RS, Würth, Legallais"],
      ["Visseuse à chocs 18 V", 2, "grosses vis, tire-fonds", "DeWalt DCF887N-XJ ✓ (RS 793-2604)", "RS, Würth"],
      ["Kit 6 outils 18 V (perceuse, visseuse à chocs, circulaire, meuleuse, scie sabre, lampe, 3 batteries 5 Ah)", 1, "socle complet", "DeWalt DCK623P3 ✓ (DCD796 + DCF887 + DCS570 + DCG405 + DCS367 + DCL050)", "RS, quincailleries, grandes surfaces"],
      ["Ponceuse excentrique Ø125 + aspiration", 1, "441 modèles", "DeWalt DCW210N (kit DCW210P2-QW ✓, RS 134-725) ; Festool ETS EC 125/3 EQ ; Mirka Deros", "RS, Würth, revendeurs Festool"],
      ["Scie à onglets radiale 250 mm", 1, "382 modèles (ou circulaire, ou égoïne)", "DeWalt DWS727-QS filaire ✓ (RS 173-637) ou DCS727N-XJ 54 V ✓ (RS 192-9439) ; Festool KS 60 E", "RS, Legallais, Manutan"],
      ["Scie circulaire 184–190 mm", 1, "275 modèles (refente)", "DeWalt DCS570N (dans le kit DCK623P3) ou DWE576K-QS filaire", "RS, Würth"],
      ["Scie plongeante + rail de guidage", 2, "141 modèles à panneaux (sinon découpe en magasin)", "Festool TS 55 FEBQ-Plus-FS ✓ réf. 577010 (rail 1 400 mm) ou machine seule 576703 ✓ ; DeWalt DWS520KT", "revendeurs Festool, Legallais"],
      ["Serre-joints à vis (4 × 600 mm + 4 × 300 mm)", 1, "258 modèles", "Bessey GZ ou TG ; serre-joints à une main Bessey EZS ; Würth", "Würth, Manutan, Legallais"],
      ["Scie sauteuse 18 V", 1, "64 modèles (courbes, gabarits)", "DeWalt DCS334N (kit DCS334P2-QW ✓, RS 441-002) ; Festool PSC 420", "RS, Würth"],
      ["Mèches Forstner Ø15–50 + scies cloches bois", 2, "45 modèles", "Bosch ou Famag ; scies cloches Würth ou Bosch Progressor ; mèche à charnière Ø35", "Würth, Conrad, Manutan"],
      ["Coffret forets bois, métal HSS, béton + fraisoir", 1, "tous", "Würth ZEBRA ; coffret mixte DeWalt Extreme ou Bosch", "Würth, RS"],
      ["Embouts Torx et Pozidriv + porte-embout magnétique", 1, "tous", "Wera Bit-Check ; coffret embouts Würth", "Würth, RS, Conrad"]] },
    { t: "Électroportatif complémentaire", r: [
      ["Scie sabre 18 V", 2, "palettes (clous), démolition, branches", "DeWalt DCS367NT-XJ ✓ (RS 274-3057), aussi dans le kit DCK623P3", "RS, Würth"],
      ["Défonceuse 1 000 W + coffret de fraises queue 8 mm", 2, "34 modèles, 40 en option (feuillures, rainures, profils)", "Festool OF 1010 REBQ-Plus ✓ réf. 576919 ; DeWalt D26203 ; Makita RT0702C (affleureuse)", "revendeurs Festool, Legallais, RS"],
      ["Rabot électrique 82 mm", 2, "68 modèles : mise d'épaisseur du bois de palette", "DeWalt DCP580N ; Makita KP0800", "RS, Würth"],
      ["Outil multifonction oscillant", 3, "affleurage, coupes plongeantes", "DeWalt DCS356N ; Fein MultiMaster", "RS, Würth"],
      ["Ponceuse à bande 75 mm", 3, "5 modèles (courbes, chants)", "Makita 9404 ; Festool BS 75", "Legallais, Manutan"],
      ["Lamelleuse ou fraiseuse Domino", 3, "6 modèles en option", "Festool DF 500 Q-Plus ✓ réf. 576413 (remplacée par DF 500 RQ-Plus ✓ réf. 578462) ; lamelleuse DeWalt DW682K", "revendeurs Festool, Legallais"],
      ["Gabarit de vis de poche", 3, "assemblages vissés cachés", "Kreg Pocket-Hole Jig 720 ; Wolfcraft Undercover Jig", "Manutan, grandes surfaces"],
      ["Meuleuse 125 mm", 2, "56 modèles métal", "DeWalt DCG405N (dans le kit DCK623P3)", "RS, Würth"],
      ["Décapeur thermique", 3, "résine (bulles), gaine thermo", "DeWalt D26414 ; Steinel HL 2020 E", "RS, Conrad, Würth"],
      ["Aspirateur d'atelier classe M", 2, "santé : poussières fines", "Festool CTM 26 ou CTL 26 ; DeWalt DWV902M ; Kärcher NT 30/1 Tact", "revendeurs Festool, RS"],
      ["Agrafeuse", 3, "toile, grillage, moustiquaire", "Rapid R34 ; Arrow T50", "Würth, Manutan"],
      ["Pyrograveur", 3, "4 modèles (déco, gravure)", "Peter Child ; Pebeo", "magasins de loisirs créatifs"]] },
    { t: "Machines d'atelier", i: "Aucune n'est obligatoire : l'appli propose toujours une méthode avec un outil portatif.", r: [
      ["Scie sur table", 2, "275 modèles (refente), 11 en option", "DeWalt DWE7492 ; Scheppach HS 105 ; Festool CSC SYS 50", "RS, Legallais, Manutan"],
      ["Perceuse à colonne", 2, "105 modèles (ou perceuse-visseuse)", "Bosch PBD 40 ; Scheppach DP 16 VLS ; Optimum B 16", "Conrad, Manutan, Legallais"],
      ["Dégauchisseuse-raboteuse", 2, "68 modèles : palettes et bois brut", "Scheppach HMS 1080 ; Holzmann (gamme HOB) ; Kity d'occasion", "Manutan, revendeurs bois"],
      ["Scie à ruban", 3, "ébauches de tournage, courbes épaisses", "Scheppach Basato 3 ; Holzmann (gamme HBS) ; Record Power BS250", "Manutan, revendeurs bois"],
      ["Table de défonceuse", 3, "profils en série", "Festool CMS-OF ; Kreg PRS ; à construire (modèle dans le catalogue)", "revendeurs Festool, Manutan"],
      ["Aspiration à copeaux", 3, "raboteuse, scie sur table, tour", "Scheppach HD 2P ; Record Power CX2600", "Manutan, revendeurs bois"],
      ["CNC ou découpe laser", 3, "gabarits et formes", "Shapeoko, Sculpfun, xTool — ou un fablab", "fablabs, revendeurs"]] },
    { t: "Outils à main, mesure, traçage, serrage", r: [
      ["Mètre ruban 5 m + règle alu 1 m + crayon de menuisier", 1, "tous", "Stanley FatMax ; Hultafors ; Würth", "Würth, RS, Manutan"],
      ["Équerre de menuisier + équerre combinée + fausse équerre", 1, "tracer, vérifier l'équerrage", "Stanley ; Bahco ; Kinex", "Würth, RS"],
      ["Niveaux à bulle 60 et 120 cm", 1, "fixations, terrasses, cuves", "Stabila 70 ou 96-2", "Würth, RS, Manutan"],
      ["Pied à coulisse 150 mm", 2, "tournage, métal", "Mitutoyo ; Facom ; RS PRO", "RS, Farnell, Conrad"],
      ["Trusquin + pointe à tracer", 2, "tenons, mortaises", "Veritas ; Kirschen", "Dictum, Manutan"],
      ["Scie japonaise + boîte à onglets", 1, "coupes sans courant", "Gyokucho ; Irwin Jack ; boîte Stanley", "Dictum, Würth"],
      ["Ciseaux à bois 6 à 25 mm + maillet", 2, "tenons, mortaises", "Narex ; Kirschen ; Stanley", "Dictum, Würth"],
      ["Rabot à main n° 4 + rabot de bout", 3, "dresser sans machine", "Stanley ; Veritas ; Juuma", "Dictum, Manutan"],
      ["Pierres à affûter 1000 / 6000", 2, "ciseaux, rabots, gouges", "King ; Naniwa ; DMT", "Dictum"],
      ["Pied-de-biche + arrache-palette", 1, "démonter les palettes", "Vaughan Bear Claw ; Stanley FatMax", "Würth, Manutan"],
      ["Chasse-clou, marteau, tenailles, aimant", 1, "palettes, finitions", "Stanley ; Picard ; Facom", "Würth, RS"],
      ["Serre-joints à sangle + d'angle", 2, "cadres, caissons", "Bessey ; Wolfcraft", "Würth, Manutan"],
      ["Serre-joints longs 1 200 mm (presse à coller)", 2, "plateaux collés sur chant", "Bessey KREV ; Piher", "Manutan, Legallais"],
      ["Établi solide + étau", 1, "tout", "à construire avec l'appli ; étau Record ou Bessey", "Würth, Manutan"],
      ["Cutter, râpe, limes à bois", 1, "ajustages", "Olfa ; Stanley ; Bahco", "Würth, RS"],
      ["Tournevis + clés plates et à cliquet", 1, "quincaillerie, boulons", "Wera ; Facom ; Wiha", "Würth, RS, Farnell"]] },
    { t: "Métal et soudure", i: "56 modèles utilisent du métal ; la plupart se montent aussi en perçant et boulonnant, 16 demandent vraiment de souder.", r: [
      ["Disques à tronçonner 1 mm, à ébarber, à lamelles", 2, "56 modèles", "Würth ; Klingspor", "Würth, RS"],
      ["Poste à souder MIG sans gaz ou inverter MMA", 2, "16 obligatoires, les autres en option", "GYS Smartmig 162 ; GYS Gysmi 160P ; ESAB Rogue", "Würth, RS, Legallais"],
      ["Masque automatique + gants cuir + tablier", 2, "soudure", "Optrel ; 3M Speedglas ; GYS", "Würth, RS"],
      ["Aimants d'angle et serre-joints de soudure", 2, "soudure", "Strong Hand Tools ; GYS", "Würth"],
      ["Scie à ruban métaux ou tronçonneuse à disque", 3, "coupes d'équerre propres", "Optimum S 131 GH ; Evolution S355CPS", "Legallais, Manutan"],
      ["Forets HSS-Co 2–13 mm + huile de coupe", 2, "perçage du métal", "Würth ZEBRA ; Dormer A002", "Würth, RS, Farnell"],
      ["Étau 125 mm + limes métaux", 2, "ajustages", "Record ; Bessey ; Bahco", "Würth, RS"],
      ["Tarauds et filières M5–M12", 3, "fixations dans le métal", "Würth ; Ruko", "Würth, RS"],
      ["Chalumeau MAPP + petite enclume", 3, "forge, fonderie d'aluminium", "Rothenberger ; Express", "Würth, grandes surfaces"],
      ["Apprêt antirouille + peinture métal + dégraissant", 2, "finition métal", "spray zinc Würth ; Hammerite", "Würth"]] },
    { t: "Tournage sur bois", i: "Le tour T-Mech 400 W et ses 6 gouges sont déjà là : il suffit de compléter.", r: [
      ["Mandrin 4 mors (vérifier le filetage du tour) + mors queue d'aronde", 1, "bols, plateaux", "Record Power SC3 ; Nova G3 ; Axminster", "revendeurs tournage (Dictum, Rustica)"],
      ["Gouge à bol 10 mm", 1, "bols, plats", "Robert Sorby ; Crown ; Hamlet", "Dictum, Rustica"],
      ["Plateau à visser + vis de mandrin", 2, "première prise des bols", "Record Power ; Nova", "revendeurs tournage"],
      ["Meule à eau ou touret + guide d'affûtage", 1, "affûter les gouges", "Tormek T-4 ; Scheppach Tiger ; Oneway Wolverine", "Dictum, Manutan"],
      ["Mèche longue à lampe Ø8 × 300–600 mm", 3, "pieds de lampe", "Record Power ; Crown", "revendeurs tournage"],
      ["Lunette de tour", 3, "pièces longues et fines", "à fabriquer (fiche dans l'appli)", "—"],
      ["Compas d'épaisseur + compas à pointes", 2, "épaisseur des bols", "Crown ; Axminster", "Dictum, Rustica"],
      ["Visière + masque FFP2", 1, "sécurité au tour", "3M ; Trend Airshield", "Würth, RS"]] },
    { t: "Électronique : outils", r: [
      ["Station de soudage régulée", 1, "tous les montages", "Weller WE1010 ✓ (RS 179-731, réf. T0053298699) ; Weller WLSK3023C ✓ (RS 238-6598)", "RS, Farnell, Conrad"],
      ["Multimètre", 1, "tous les montages", "Fluke 117 ; UNI-T UT61E", "RS, Farnell, Conrad"],
      ["Pince à dénuder + coupante + à sertir", 1, "câblage", "Knipex 12 62 180 ; Knipex 70 06 ; Knipex 97 53 04", "RS, Farnell, Würth"],
      ["Plaque d'essai sans soudure (breadboard) + fils Dupont", 1, "essais avant de souder", "RS PRO platine d'essai 80 × 60 mm ✓ (RS 102-9147) ou breadboard 830 points", "RS, Conrad"],
      ["Platines à bandes (Veroboard) 160 × 100 mm, pour le montage définitif", 1, "souder les résistances, ponts diviseurs, borniers, connecteurs des modules", "Vero Technologies 09-1034 ✓ (RS 100-4328) ; couteau à couper les bandes", "RS, Farnell, Conrad"],
      ["Platines à pastilles (matrice) 160 × 100 mm", 1, "montages plus libres que les bandes", "RS PRO carte matrice FR2 160 × 100 ✓ (RS 100-4334) ; Adafruit Perma-Proto (moins chère)", "RS, Conrad"],
      ["Fils de liaison pour plaque d'essai (mâle/mâle, mâle/femelle, femelle/femelle)", 1, "essais de tous les montages", "Kitronik 4110-40 ✓ (RS 204-8241), 4128-40 ✓ (RS 204-8243) ; MikroE MIKROE-511 ✓ (RS 791-6450)", "RS, Conrad, AZ-Delivery"],
      ["Cordons à pinces crocodiles + cordons de multimètre", 1, "essais, mesures", "RS PRO lot de 10 ✓ (RS 161-6511) ; kit cordons CAT III ✓ (RS 243-2998)", "RS"],
      ["Cartes d'extension à borniers à vis (Nano, ESP32 38 broches)", 1, "essais sans soudure, montage définitif", "« Nano Terminal Adapter » ; carte borniers ESP32 38 broches", "AZ-Delivery, Gotronic"],
      ["Alimentation de laboratoire 0–30 V 5 A à limitation de courant", 2, "premiers essais sans risque (on limite le courant)", "alimentation de labo réglable (RS PRO, Peaktech, Korad)", "RS, Farnell, Conrad"],
      ["Supports de carte pour rail DIN + entretoises nylon M3", 1, "fixer cartes, modules et platines dans le coffret", "support DIN pour circuit imprimé (Phoenix UM, Camdenboss CIME) ; entretoises M3 × 10", "RS, Farnell, Conrad"],
      ["Tresse et pompe à dessouder", 2, "réparations", "Weller ; Chemtronics Soder-Wick", "RS, Farnell"],
      ["Gaine thermorétractable (assortiment)", 1, "isolation", "Würth ; RS PRO", "Würth, RS"],
      ["Étain sans plomb 0,7 mm", 1, "soudure", "Weller ; Multicore (Loctite)", "RS, Farnell, Conrad"]] },
    { t: "Électronique : stock de composants", i: "Les 38 montages utilisent surtout l'ESP32 DevKit (16) et l'Arduino Nano (13). Les modules « compatibles » (AZ-Delivery, Joy-IT) coûtent bien moins cher. Quelle alimentation choisir : 5 V s'il n'y a que la carte et des capteurs ; 12 V dès qu'il y a une pompe, un ventilateur, une électrovanne ou un moteur (avec un convertisseur 12 → 5 V pour la carte) ; 24 V pour les relais d'interface et l'automatisme. Toujours 30 % de marge sur la puissance (la fiche « clé en main » de chaque montage fait le calcul). Le montage définitif se soude sur une platine à bandes, jamais sur la plaque d'essai.", r: [
      ["Cartes ESP32 DevKit × 3", 1, "16 montages et plus", "Espressif ESP32-DevKitC-32E ✓ (Mouser 356-ESP32-DEVKITC32E) ; Arduino Nano ESP32 ABX00083 ✓ (RS 268-6962) (format Nano, puce ESP32-S3 : les numéros de broches des programmes sont à adapter)", "Mouser, RS, Farnell, Conrad"],
      ["Arduino Nano × 3", 1, "13 montages et plus", "Arduino A000005 ✓ (RS 696-1667) ; clone USB-C", "RS, Conrad"],
      ["Écrans OLED 0,96\" I2C SSD1306 × 3",  2, "7 montages",  "module 128 × 64 I2C 4 broches (AZ-Delivery, Joy-IT) ; chez RS : Midas MDOB128064V2V-YI ✓ (RS 225-6203, jaune, contrôleur SSD1306, vérifier sur la fiche le brochage 4 broches)",  "Conrad, AZ-Delivery, RS"],
      ["Sondes DS18B20 étanches × 5 + résistances 4,7 kΩ",  1, "6 montages",  "DFRobot DFR0198 ✓ (RS 204-9893), câble PVC : rester sous 100 °C ; pour le capteur solaire, prendre une PT1000 + carte Adafruit MAX31865 version PT1000 réf. 3648 (Gotronic 35867 ; Mouser ; RS UK 287-6623, pas sur RS France). Attention : RS 288-1850 = Adafruit 3328, version PT100, ne convient pas",  "RS, Farnell, Conrad"],
      ["DHT22 × 2 + BME280 × 1",  2, "serre, cave, météo",  "DHT22 Okdo TS2176-A ✓ (RS 257-6801) ; BME280 en carte : Seeed Grove 101020193 ✓ (RS 184-5082). Éviter RS 245-7080 : c'est une carte d'évaluation Bosch qui demande la carte mère Bosch",  "RS, Conrad"],
      ["Capteurs d'humidité du sol capacitifs × 4",  2, "arrosage, serre",  "étanche : DFRobot SEN0308 ✓ (RS 204-9905, en rupture jusqu'à mi-janvier 2027 ; Gotronic 36909, Farnell 3769915) ; non étanche, tête à protéger par gaine thermo et vernis : DFRobot SEN0193 ✓ (RS 204-9892, en stock) ou Seeed Grove 101020614 ✓ (RS 188-7084)",  "RS, Gotronic, Farnell"],
      ["Mesure de courant : module INA226 (carte toute faite, pas la puce seule) + shunt 50 A / 75 mV", 2, "solaire, batteries, délestage", "carte « CJMCU-226 » (AZ-Delivery, Joy-IT) avec shunt externe ; plus simple jusqu'à 15 A : Adafruit INA260 4226 (shunt intégré, Gotronic 36525) ; puce seule TI INA226AIDGST ✓ (RS 742-2889) ; carte d'évaluation TI INA226EVM ✓ (RS 265-9789, chère) ; shunt 50 A / 75 mV sur socle", "AZ-Delivery, Gotronic, RS"],
      ["Détecteur de niveau sans contact (à travers la paroi de la cuve)", 3, "alarme cuve pleine ou vide, un seuil par capteur", "DFRobot SEN0204 ✓ (RS 204-9894) ; pour un niveau en % garder le JSN-SR04T", "RS, Gotronic"],
      ["Capteur ultrason étanche JSN-SR04T", 2, "niveau de cuve", "module JSN-SR04T", "Conrad, AZ-Delivery"],
      ["Modules relais 5 V à optocoupleurs (1, 2, 4 voies) × 2", 1, "6 montages, charges jusqu'à 10 A en très basse tension", "Velleman WPM400 4 voies ✓ (RS 839-097) ; Seeit HLE-RELAY04-5V ✓ (RS 286-4004) ; Arduino 4 Relays Shield A000110 ✓ (RS 875-0292) ; modules 1 voie à cavalier JD-VCC", "RS, Conrad, AZ-Delivery"],
      ["Relais d'interface sur rail DIN (montage pro) × 4", 1, "commander une bobine de contacteur ou une charge 230 V ≤ 6 A, isolés, avec LED", "Finder 38.51.7.012.0050 bobine 12 V ✓ (RS 386-4403) ou 38.51.7.024.0050 bobine 24 V ✓ (RS 386-4419) ; commandés depuis la carte par un ULN2803A", "RS, Farnell, Würth"],
      ["Relais statique DIN (entrée 3–32 V CC, sortie 230 V CA)", 2, "pompe, radiateur, extracteur 230 V via contacteur ; silencieux", "relais statique modulaire (Finder série 77, Carlo Gavazzi, Crydom)", "RS, Farnell"],
      ["Contacteur modulaire 25 A 2 NO bobine 230 V", 2, "charges 230 V de plus de 6 A (pompe, résistance, radiateur)", "Hager ESC225 ; Schneider Acti9 iCT 25 A", "Würth, Legallais, Rexel"],
      ["MOSFET IRLZ44N × 10 + diodes 1N4007 × 20",  1, "LED, pompes, ventilateurs",  "Infineon IRLZ44NPBF ✓ (RS 541-0086) ; 1N4007",  "RS, Farnell, Conrad"],
      ["Coffret de résistances E12 1/4 W", 1, "presque tous", "Velleman K/RES-E12 ✓ (RS 283-7543, RS va le retirer) ou kit film métallique 1 % (Gotronic, AZ-Delivery)", "RS, Gotronic, Conrad"],
      ["Condensateurs 100 nF × 20 + 10 µF, 1 000 µF, 2 200 µF", 1, "LED, mesures, pompes", "kit électrolytiques Würth 860010 ✓ (RS 212-0515) ou Nova CCC-18 ✓ (RS 778-8754) ; céramiques 100 nF à l'unité", "RS, Conrad"],
      ["Convertisseurs 12 V → 5 V (buck ≥ 1 A) × 3",  1, "5 montages",  "module tout fait sans soudure de composants : Recom R-78E5.0-1.0 ✓ (RS 144-6290, 8–28 V → 5 V 1 A, 3 broches) ; module LM2596 réglable (AZ-Delivery) pour plus de 1 A. Éviter RS 533-3743 : puce LM2596 seule, il faut ajouter bobine, diode et condensateurs",  "RS, Conrad, AZ-Delivery"],
      ["Alimentation 230 V → 5 V sur rail DIN", 1, "cartes et capteurs seuls, sans moteur", "Mean Well HDR-15-5 (5 V 2,4 A ✓, DigiKey 1866-2241-ND) ou HDR-30-5 (5 V 3 A) ; HDR-60-5 (5 V 6,5 A ✓, RS 145-7870)", "RS, Farnell, DigiKey"],
      ["Alimentation 230 V → 12 V sur rail DIN", 1, "le cas courant : pompes, ventilateurs, électrovannes 12 V + convertisseur 5 V pour la carte", "Mean Well HDR-15-12 (12 V 1,25 A ✓, RS 145-7860), HDR-30-12 (12 V 2 A ✓, RS 145-7865), HDR-60-12 (12 V 4,5 A)", "RS, Farnell, DigiKey"],
      ["Alimentation 230 V → 24 V sur rail DIN", 1, "relais d'interface et automatismes 24 V, moteurs et vérins 24 V, électrovannes 24 V CC", "Mean Well HDR-15-24 (✓ RS 145-7862), HDR-30-24 (✓ RS 145-7868), HDR-60-24 (24 V 2,5 A ✓, RS 145-7873)", "RS, Farnell, DigiKey"],
      ["Transformateur 230 V / 24 V CA (électrovannes d'arrosage)", 1, "électrovannes 24 V CA standard (Rain Bird, Hunter)", "transformateur de sécurité modulaire 25 VA (Legrand, Hager, Schneider)", "Würth, Legallais, Rexel"],
      ["Blocs secteur certifiés (prise) 5 V USB et 12 V 2 A", 2, "montages d'intérieur sans 230 V dans le boîtier (distributeur de croquettes, lampes)", "Mean Well GST25E12 (12 V 2 A) ; chargeur USB 5 V 2 A de marque", "RS, Farnell, Conrad"],
      ["Commande de moteur à courant continu (cartes toutes faites, pas les puces seules)",  2, "poulailler, serre, suiveur solaire, vérins",  "jusqu'à 10 A, sens + vitesse, logique 3,3/5 V : Cytron MD10C (Gotronic 38321) ; 1 × 15 A : DFRobot DRI0042 (12 à 36 V, Farnell 3974127 ✓ ; la DRI0018 2 × 15 A, Farnell 3769956, n'est plus fabriquée) ; chez RS en stock : RS PRO 752-2009 (6–15 V, 3 A, PWM, en boîtier ; vérifier l'inversion de sens). Adafruit DRV8871 (RS 288-1849) n'est plus disponible chez RS ; Arduino Motor Shield Rev3 A000079 (RS 182-5518) : format Uno seulement",  "Gotronic, RS, Farnell"],
      ["Modules spéciaux selon les montages",  3, "1 à 2 montages chacun",  "horloge DS3231 Okdo TS2154-A ✓ (RS 257-6779) ; HX711 MikroE MIKROE-3168 ✓ (RS 249-3961) ; MAX6675 ; PZEM-004T v3 ; LoRa SX1276 ; YF-S201 ; PIR AM312",  "RS, Conrad, AZ-Delivery"],
      ["Boîtiers IP65 + presse-étoupes + Wago 221 × 5", 1, "extérieur", "Hammond ; Spelsberg ; Wago 221", "RS, Farnell, Würth"],
      ["Fusibles + porte-fusibles", 1, "12 V, batteries", "Littelfuse", "RS, Farnell, Würth"]] },
    { t: "Moteurs et actionneurs", i: "Les montages pilotent des moteurs : choisir le moteur selon le couple utile (N·cm) et la vitesse (tr/min), puis la carte de commande selon le courant. Un motoréducteur se commande avec un pont en H (DRV8871, BTS7960), un moteur pas à pas avec un TMC2209. Les références marquées ✓ ont été vérifiées chez le fournisseur.", r: [
      ["Motoréducteur 12 V à courant continu, environ 80 tr/min", 2, "porte de poulailler (treuil), ouvrants légers, agitateur", "RS PRO 12 V 66 tr/min 10 N·cm ✓ (RS 413-0622) ; motoréducteurs 37 mm 12 V (Pololu, DFRobot FIT0185)", "RS, Gotronic"],
      ["Motoréducteur 24 V lent et costaud, environ 30 tr/min", 3, "suiveur solaire, trappe lourde, ouvrant de serre", "RS PRO 24 V 30 tr/min 30 N·cm ✓ (RS 258-8344)", "RS"],
      ["Moteur pas à pas NEMA 17 (≈ 0,4–0,5 N·m) × 2", 2, "distributeur de croquettes (vis sans fin), dosages, positionnement", "Moons 17HD1008 bipolaire 0,41 N·m 0,8 A ✓ (RS 283-5416, en stock) ; RS 440-458 n'est plus vendu ; NEMA 17 bipolaire 4 fils 1,5–2 A (Joy-IT, Pololu)", "RS, Conrad"],
      ["Driver pas à pas TMC2209 (silencieux) × 2", 2, "distributeur de croquettes", "module TMC2209 (BigTreeTech, FYSETC) ; alternative Pololu A4988 / DRV8825", "Conrad, Gotronic, AZ-Delivery"],
      ["Vérin électrique linéaire 12 V avec fins de course, course 100–300 mm", 3, "ouvrant de serre, trappe, suiveur solaire", "vérin 12 V 500–1 000 N à fins de course intégrés (Joy-IT, ECO-WORTHY, Progressive Automations), commandé par BTS7960", "Conrad, Amazon"],
      ["Servomoteurs MG996R × 2", 3, "petites trappes, volets d'aération légers", "servo métal 180° MG996R ; SG90 pour les essais", "Conrad, AZ-Delivery"],
      ["Pompes 12 V (immergée et à membrane)", 2, "arrosage, récupération d'eau, cuves", "pompe à membrane 12 V auto-amorçante (Seaflo, Shurflo) ; petite pompe immergée 12 V", "Conrad, accastillage, Amazon"],
      ["Électrovannes 12 V CC normalement fermées × 2", 2, "arrosage, coupure en cas de fuite", "électrovanne laiton 1/2\" 12 V NF (pression mini 0,2 bar) ; à prévoir avec diode 1N4007", "Conrad, RS"],
      ["Ventilateurs 12 V (80 et 120 mm) × 3", 2, "serre, cave, boîtiers", "Noctua NF-A12x25 / NF-A8 ; Sunon ; ventilateur 4 fils PWM pour réguler la vitesse", "RS, Farnell, Conrad"],
      ["Fins de course et capteurs de position", 2, "poulailler, trappes, vérins", "micro-rupteur à levier Omron D2F / SS-5GL ; capteur à effet Hall + aimant", "RS, Farnell, Conrad"]] },
    { t: "Distillerie, entretien écolo, savon", i: "Ces fournitures viennent de boutiques d'œnologie et de brassage (Rolling Beers, Brouwland) et de droguerie (Aroma-Zone, Biocoop).", r: [
      ["Cuves de fermentation 60–120 L + barboteurs et bondes", 1, "eaux-de-vie", "fûts PEHD alimentaires à couvercle", "boutiques de brassage, Manutan"],
      ["Densimètre + éprouvette 250 ml", 1, "suivi de fermentation", "Dujardin-Salleron ; Alla France", "œnologie"],
      ["Alcoomètre 0–100 % + table de correction", 1, "coupes, réduction", "Dujardin-Salleron ; Alla France", "œnologie"],
      ["Thermomètre sonde", 1, "fermentation, chauffe", "Testo 104 ; ou montage DS18B20 de l'appli", "RS, Conrad"],
      ["Levures, enzyme pectolytique, nutriments, acide citrique", 1, "fermentation", "Lalvin EC-1118 ; Still Spirits Turbo", "boutiques de brassage"],
      ["Désinfectant sans rinçage", 1, "hygiène", "Star San ; métabisulfite", "boutiques de brassage"],
      ["Bocaux numérotés, dames-jeannes, bouteilles, bouchons", 1, "coupes, repos", "Le Parfait ; bonbonnes verre", "grandes surfaces, œnologie"],
      ["Pompe de bassin + tuyau et raccords (condenseur)", 2, "économiser l'eau", "Oase ou Heissner + raccords Gardena", "jardineries, Würth"],
      ["Broyeur à fruits, passoire, étamine, entonnoir", 2, "préparation, filtration", "broyeur manuel", "œnologie"],
      ["Balances 1 g / 5 kg et 0,1 g", 1, "savon, lessives, recettes", "Soehnle ; balance de précision 0,1 g", "Conrad, grandes surfaces"],
      ["Bases d'entretien : savon de Marseille 72 %, savon noir, bicarbonate, cristaux de soude, percarbonate, acide citrique, vinaigre blanc", 1, "26 fiches Entretien écolo", "L'Arbre Vert ; La Droguerie écologique ; Briochin", "Biocoop, droguerie, Aroma-Zone"],
      ["Savon à froid : soude 99 %, huiles, moules, gants, lunettes", 2, "fiche savon à froid", "soude caustique pure", "Aroma-Zone, droguerie"],
      ["Flacons pompe, vaporisateurs, bocaux en verre", 1, "produits maison étiquetés", "Aroma-Zone ; Le Parfait", "Aroma-Zone, grandes surfaces"]] },
    { t: "Consommables et quincaillerie de base", i: "Les quantités exactes de chaque modèle sont dans sa liste de courses.", r: [
      ["Vis bois Torx Ø3,5–6 mm, 16–120 mm (coffret)", 1, "tous", "Würth ASSY 4 ; Spax", "Würth"],
      ["Vis inox A2 pour l'extérieur", 1, "terrasse, jardin, poulailler", "Würth ASSY 4 A2 ; vis terrasse Würth", "Würth"],
      ["Boulons, rondelles, écrous M6–M10 + tiges filetées", 2, "métal, assemblages", "coffret ORSY Würth", "Würth, RS"],
      ["Équerres, plaques, sabots métalliques", 2, "structures", "Simpson Strong-Tie ; Würth", "Würth, Legallais"],
      ["Colle à bois D3 + colle PU D4", 1, "collages", "Titebond II et III ; colle bois D3 Würth", "Würth, Manutan"],
      ["Tourillons Ø8 et Ø10, lamelles n° 20", 2, "assemblages", "Würth ; Wolfcraft", "Würth"],
      ["Disques abrasifs Ø125 grains 80 à 240", 1, "ponçage", "Mirka Abranet ; Festool Granat ; Würth", "Würth, revendeurs Festool"],
      ["Lames de rechange (circulaire, sauteuse, sabre)", 1, "coupe", "DeWalt Extreme ; Bosch ; Festool", "RS, Würth"],
      ["Huile de lin cuite, cire d'abeille, saturateur, térébenthine végétale", 1, "finitions", "Liberon ; Blanchon ; Osmo", "Würth, droguerie"],
      ["Mastic à bois, ruban de masquage, chiffons de coton", 2, "finitions", "Würth ; 3M", "Würth, RS"],
      ["Bande de chant thermocollante", 3, "panneaux", "—", "grandes surfaces"]] },
    { t: "Sécurité", i: "À acheter avec les premières machines.", r: [
      ["Lunettes de protection", 1, "machines, soude, lessives", "3M SecureFit ; Uvex", "Würth, RS"],
      ["Casque anti-bruit (SNR ≥ 30 dB)", 1, "scies, raboteuse, meuleuse", "3M Peltor Optime ; Würth", "Würth, RS"],
      ["Masques FFP2/FFP3 + demi-masque A2-P2", 1, "ponçage, résine, finitions", "3M Aura 9332+ ; 3M série 6000", "Würth, RS"],
      ["Gants nitrile, cuir, anti-coupure", 1, "produits, palettes, métal", "Ansell ; Würth", "Würth, RS"],
      ["Poussoirs et cales", 1, "scie sur table, défonceuse", "à fabriquer (gabarits dans l'appli)", "—"],
      ["Extincteur + bocal métallique fermé pour chiffons huilés", 1, "atelier, distillerie, huile de lin", "Sicli ; Desautel", "Würth, Manutan"],
      ["Trousse de premiers secours", 1, "atelier", "trousse pro", "Würth, Manutan"]] },
  ];
  const key = (s, r) => (s.t + "|" + r[0]).slice(0, 90);
  function render(app, ctx) {
    const { esc, store } = ctx, have = store.get("ac_outillage", {}), f = store.get("ac_outillage_f", "tout");
    const all = S.flatMap((s) => s.r.map((r) => [s, r])), nb = all.length, ok = all.filter(([s, r]) => have[key(s, r)]).length;
    let h = `<h2>Outillage à avoir</h2><p class="lead">Tout ce qu'il faut pour réaliser les projets de l'appli, par priorité. Coche ce que tu as déjà : il reste la liste à acheter.</p>
      <p><b>${ok} / ${nb}</b> déjà dans ton atelier.</p><div class="chips" style="flex-wrap:wrap">${[["tout", "Tout"], ["acheter", "À acheter"], ["p1", "Priorité 1 à acheter"]].map(([k, l]) => `<button class="chip ${f === k ? "on" : ""}" data-of="${k}">${l}</button>`).join("")}</div>
      <p class="muted">Priorité 1 : sert à presque tout. 2 : très utile ou pour une famille de projets. 3 : confort. ✓ = référence vérifiée chez le distributeur le 23/11/2026 (prix et stocks variables) ; les autres sont des modèles de fabricant à taper dans la recherche de Würth, RS, Farnell, Conrad, Manutan ou Legallais. Würth : donne le nom de gamme à ton commercial (les codes article ne s'affichent qu'avec un compte pro).</p>`;
    S.forEach((s, si) => {
      const rows = s.r.filter((r) => f === "tout" || (!have[key(s, r)] && (f === "acheter" || r[1] === 1)));
      if (!rows.length) return;
      h += `<details class="panel" ${si < 1 || f !== "tout" ? "open" : ""}><summary><b>${esc(s.t)}</b> <span class="muted">(${s.r.filter((r) => have[key(s, r)]).length}/${s.r.length})</span></summary>${s.i ? `<p class="muted">${esc(s.i)}</p>` : ""}<div class="tw"><table><tr><th></th><th>Outil</th><th>Prio.</th><th>Sert à</th><th>Références</th><th>Où</th></tr>${rows.map((r) => `<tr><td><input type="checkbox" data-oh="${esc(key(s, r))}" ${have[key(s, r)] ? "checked" : ""} aria-label="J'ai : ${esc(r[0])}"></td><td>${esc(r[0])}</td><td>${r[1]}</td><td>${esc(r[2])}</td><td>${esc(r[3])}</td><td>${esc(r[4])}</td></tr>`).join("")}</table></div></details>`;
    });
    h += `<div class="btns noprint"><button class="btn" id="oCopy">Copier la liste à acheter</button><button class="btn sec" id="oPrint">Imprimer / PDF</button></div><div id="oMsg" class="muted"></div>`;
    app.innerHTML = h;
    app.querySelectorAll("[data-of]").forEach((b) => b.onclick = () => { store.set("ac_outillage_f", b.dataset.of); render(app, ctx); });
    app.querySelectorAll("[data-oh]").forEach((c) => c.onchange = () => { const H = store.get("ac_outillage", {}); if (c.checked) H[c.dataset.oh] = 1; else delete H[c.dataset.oh]; store.set("ac_outillage", H); const y = window.scrollY; render(app, ctx); window.scrollTo(0, y); });
    app.querySelector("#oCopy").onclick = async () => { const H = store.get("ac_outillage", {}); const t = S.map((s) => { const L = s.r.filter((r) => !H[key(s, r)]); return L.length ? s.t.toUpperCase() + "\n" + L.map((r) => `- [P${r[1]}] ${r[0]} — ${r[3]} (${r[4]})`).join("\n") : ""; }).filter(Boolean).join("\n\n");
      try { await navigator.clipboard.writeText(t); app.querySelector("#oMsg").textContent = "Liste copiée : colle-la dans un mail, un SMS ou tes notes."; } catch (e) { app.querySelector("#oMsg").textContent = "Copie impossible sur cet appareil."; } };
    app.querySelector("#oPrint").onclick = () => { app.querySelectorAll("details").forEach((d) => d.open = true); window.print(); };
  }
  G.OUTILLAGE = { S, render, key };
})(window);
