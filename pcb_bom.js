/* Pièces des circuits imprimés KiCad (Cartes_KiCad_Atelier) : catalogue + quantités par carte. Généré par outils/kicad/bom.py */
(function (G) {
  G.PCBBOM = {
 "pieces": {
  "mkds2": {
   "nom": "Bornier à vis 2 points, pas 5,08 mm (Phoenix Contact MKDS 1,5/2-5,08, réf. 1715721)",
   "fou": "RS",
   "ref": "193-0564 (sachet de 5)",
   "aut": "Rapid 52-3852 ; génériques « KF301-2P » sur AliExpress",
   "prix": 0.5,
   "cond": "à l'unité"
  },
  "mkds3": {
   "nom": "Bornier à vis 3 points, pas 5,08 mm (Phoenix Contact MKDS 1,5/3-5,08, réf. 1715734)",
   "fou": "Farnell",
   "ref": "3041530",
   "aut": "RS 193-0570 ; Rapid 52-3854 ; génériques « KF301-3P »",
   "prix": 0.7,
   "cond": "à l'unité"
  },
  "sock20": {
   "nom": "Barrette femelle 20 contacts, pas 2,54 mm, à recouper (Würth 61302011821)",
   "fou": "RS",
   "ref": "205-3211 (sachet de 5)",
   "aut": "Bürklin 56F8248 ; DigiKey 732-61302011821-ND ; barrettes femelles 1×20 génériques",
   "prix": 0.9,
   "cond": "1 barrette par rangée de la carte Arduino / ESP32 (on coupe à 15 ou 19 : on sacrifie le contact suivant)"
  },
  "pin40": {
   "nom": "Barrette mâle sécable 40 contacts, pas 2,54 mm (Würth 61304011121)",
   "fou": "RS",
   "ref": "828-1642 (sachet de 5)",
   "aut": "Farnell 2356175 ; barrettes mâles 1×40 génériques",
   "prix": 0.9,
   "cond": "se coupe à la pince en morceaux de 3 à 9 contacts"
  },
  "c100n": {
   "nom": "Condensateur céramique 100 nF 50 V, pas 5,08 mm (KEMET C322C104K5R5TA)",
   "fou": "RS",
   "ref": "538-1433 (sachet de 5)",
   "aut": "RS 538-1449 (KEMET C322C104M5U5TA) si rupture",
   "prix": 0.25,
   "cond": "à l'unité"
  },
  "c100u": {
   "nom": "Condensateur chimique 100 µF 25 V, Ø 6,3 mm pas 2,5 mm (Panasonic EEU-FR1E101)",
   "fou": "RS",
   "ref": "739-6812 (sachet de 25)",
   "aut": "Panasonic EEU-FC1E101S (RS 449-1040)",
   "prix": 0.15,
   "cond": "à l'unité ; attention au sens (bande « − » côté GND)"
  },
  "c10u": {
   "nom": "Condensateur chimique 10 µF 50 V, Ø 5 mm pas 2 mm (Panasonic EEU-FR1H100)",
   "fou": "RS",
   "ref": "766-0084 (sachet de 25)",
   "aut": "Panasonic EEU-FC1H100L (RS 571-256)",
   "prix": 0.15,
   "cond": "à l'unité ; attention au sens"
  },
  "entretoise": {
   "nom": "Entretoise hexagonale M3 × 10 mm femelle-femelle laiton nickelé (Ettinger 05.03.103) + vis M3 × 6",
   "fou": "Farnell",
   "ref": "1466761",
   "aut": "RS 176-8403 (Würth 970100321, sachet de 10)",
   "prix": 0.3,
   "cond": "1 par trou de fixation"
  },
  "dip8": {
   "nom": "Support de circuit intégré DIP-8, 7,62 mm (TE Connectivity 1-2199298-2)",
   "fou": "Farnell",
   "ref": "2445620 (par 10)",
   "aut": "RS 674-2479 (ASSMANN AR 08 HZL-TT, tulipe, sachet de 10) ; supports DIP-8 génériques",
   "prix": 0.15,
   "cond": "1 par circuit intégré, encoche du côté de la patte 1 ; le circuit lui-même est dans la liste de courses du montage"
  },
  "c10u_fg16": {
   "nom": "Condensateur céramique 10 µF X7R 25 V, pas 2,5 mm (TDK FG16X7R1E106KRT06)",
   "fou": "Mouser",
   "ref": "810-FG16X7R1E106KRT6",
   "aut": "Farnell 3416640 (par 5)",
   "prix": 0.35,
   "cond": "à l'unité ; non polarisé (pas de sens)"
  },
  "c39p_fg18": {
   "nom": "Condensateur céramique 39 pF C0G 50 V, pas 2,5 mm (TDK FG18C0G1H390JNT06)",
   "fou": "Mouser",
   "ref": "810-FG18C0G1H390JNT6",
   "aut": "pas de code Farnell relevé",
   "prix": 0.25,
   "cond": "à l'unité"
  },
  "c270p_fg18": {
   "nom": "Condensateur céramique 270 pF C0G 50 V, pas 2,5 mm (TDK FG18C0G1H271JNT00)",
   "fou": "Mouser",
   "ref": "810-FG18C0G1H271JNT0",
   "aut": "Farnell 3618999",
   "prix": 0.2,
   "cond": "à l'unité"
  },
  "c1n_fg18": {
   "nom": "Condensateur céramique 1 nF C0G 50 V, pas 2,5 mm (TDK FG18C0G1H102JNT06)",
   "fou": "Mouser",
   "ref": "chercher « FG18C0G1H102JNT06 »",
   "aut": "DigiKey 445-173171-1-ND",
   "prix": 0.2,
   "cond": "à l'unité"
  },
  "c100n_fg18": {
   "nom": "Condensateur céramique 100 nF X7R 50 V, pas 2,5 mm (TDK FG18X7R1H104KNT06)",
   "fou": "RS",
   "ref": "242-7575 (sachet de 50)",
   "aut": "DigiKey (même référence)",
   "prix": 0.2,
   "cond": "à l'unité"
  },
  "r590k": {
   "nom": "Résistance 590 kΩ 1/4 W 1 % film métallique (KOA MF1/4DCT52R5903F)",
   "fou": "Farnell",
   "ref": "3541449 (par 10)",
   "aut": "Mouser 660-MF1/4DCT52R5903F",
   "prix": 0.1,
   "cond": "à l'unité"
  },
  "r8_2k": {
   "nom": "Résistance 8,2 kΩ 1/4 W 1 % (Vishay MRS25000C8201FCT00)",
   "fou": "Farnell",
   "ref": "9470441 (par 10)",
   "aut": "Mouser 594-MRS25000C8201FCT",
   "prix": 0.2,
   "cond": "à l'unité"
  },
  "r100": {
   "nom": "Résistance 100 Ω 1/4 W 1 % film métallique (Yageo MFR-25FTE52-100R)",
   "fou": "RS",
   "ref": "chercher « MFR-25FTE52-100R »",
   "aut": "ou un assortiment de résistances 1/4 W (déjà dans « Résistances et condensateurs »)",
   "prix": 0.05,
   "cond": "à l'unité"
  },
  "r100m": {
   "nom": "Résistance 100 MΩ 1 % haute tension, 10,3 mm (Ohmite MOX-400231006FE)",
   "fou": "Mouser",
   "ref": "chercher « MOX-400231006FE »",
   "aut": "DigiKey (même référence)",
   "prix": 9,
   "cond": "à l'unité ; c'est la référence de la mesure : ne pas la remplacer par une 1/4 W ordinaire"
  },
  "pcb": {
   "nom": "Circuit imprimé (lot de 5) fabriqué d'après le fichier Gerber",
   "fou": "JLCPCB",
   "ref": "FR-4 2 couches 1,6 mm, finition HASL",
   "aut": "PCBWay ; Aisler (Europe) ; Eurocircuits (Europe, plus cher)",
   "prix": 0,
   "cond": "dès 2 $ les 5 jusqu'à 100 × 100 mm ; plus grand : prix affiché au dépôt du fichier ; port en plus"
  },
  "r4_7k": {
   "nom": "Résistance 4,7 kΩ 1/4 W 1 % film métallique (Yageo MFR-25FTE52-4K7)",
   "fou": "RS",
   "ref": "199-7625 (bande de 100)",
   "aut": "ou un assortiment de résistances 1/4 W (déjà dans « Résistances et condensateurs »)",
   "prix": 0.05,
   "cond": "à l'unité"
  },
  "r10k": {
   "nom": "Résistance 10 kΩ 1/4 W 1 % film métallique (Yageo MFR-25FTE52-10K)",
   "fou": "RS",
   "ref": "199-7658 (bande de 100)",
   "aut": "ou un assortiment de résistances 1/4 W (déjà dans « Résistances et condensateurs »)",
   "prix": 0.05,
   "cond": "à l'unité"
  },
  "r100k": {
   "nom": "Résistance 100 kΩ 1/4 W 1 % film métallique (Yageo MFR-25FTE52-100K)",
   "fou": "RS",
   "ref": "199-7656 (bande de 100)",
   "aut": "ou un assortiment de résistances 1/4 W (déjà dans « Résistances et condensateurs »)",
   "prix": 0.05,
   "cond": "à l'unité"
  },
  "r1m": {
   "nom": "Résistance 1 MΩ 1/4 W 1 % film métallique (Yageo MFR-25FTE52-1M)",
   "fou": "RS",
   "ref": "chercher « MFR-25FTE52-1M »",
   "aut": "ou un assortiment de résistances 1/4 W (déjà dans « Résistances et condensateurs »)",
   "prix": 0.05,
   "cond": "à l'unité"
  },
  "r6_8k": {
   "nom": "Résistance 6,8 kΩ 1/4 W 1 % film métallique (Yageo MFR-25FTE52-6K8)",
   "fou": "RS",
   "ref": "chercher « MFR-25FTE52-6K8 »",
   "aut": "ou un assortiment de résistances 1/4 W (déjà dans « Résistances et condensateurs »)",
   "prix": 0.05,
   "cond": "à l'unité"
  },
  "r47k": {
   "nom": "Résistance 47 kΩ 1/4 W 1 % film métallique (Yageo MFR-25FTE52-47K)",
   "fou": "RS",
   "ref": "chercher « MFR-25FTE52-47K »",
   "aut": "ou un assortiment de résistances 1/4 W (déjà dans « Résistances et condensateurs »)",
   "prix": 0.05,
   "cond": "à l'unité"
  },
  "r27k": {
   "nom": "Résistance 27 kΩ 1/4 W 1 % film métallique (Yageo MFR-25FTE52-27K)",
   "fou": "RS",
   "ref": "chercher « MFR-25FTE52-27K »",
   "aut": "ou un assortiment de résistances 1/4 W (déjà dans « Résistances et condensateurs »)",
   "prix": 0.05,
   "cond": "à l'unité"
  },
  "r22k": {
   "nom": "Résistance 22 kΩ 1/4 W 1 % film métallique (Yageo MFR-25FTE52-22K)",
   "fou": "RS",
   "ref": "chercher « MFR-25FTE52-22K »",
   "aut": "ou un assortiment de résistances 1/4 W (déjà dans « Résistances et condensateurs »)",
   "prix": 0.05,
   "cond": "à l'unité"
  },
  "r15k": {
   "nom": "Résistance 15 kΩ 1/4 W 1 % film métallique (Yageo MFR-25FTE52-15K)",
   "fou": "RS",
   "ref": "chercher « MFR-25FTE52-15K »",
   "aut": "ou un assortiment de résistances 1/4 W (déjà dans « Résistances et condensateurs »)",
   "prix": 0.05,
   "cond": "à l'unité"
  },
  "r10m": {
   "nom": "Résistance 10 MΩ 1/4 W 5 % couche métallisée (Vishay VR25000001005JA100)",
   "fou": "RS",
   "ref": "484-4595 (sachet de 25)",
   "aut": "ou un assortiment de résistances 1/4 W (déjà dans « Résistances et condensateurs »)",
   "prix": 0.05,
   "cond": "à l'unité"
  }
 },
 "cartes": {
  "abri_solaire_base": {
   "nom": "abri_solaire",
   "l": 104,
   "h": 78,
   "trous": 1,
   "pieces": {
    "sock20": 2,
    "mkds3": 2,
    "mkds2": 7,
    "r100k": 1,
    "r6_8k": 1,
    "c100n": 2,
    "r10k": 1,
    "c100u": 1,
    "entretoise": 1,
    "pcb": 1
   },
   "contactsMales": 0
  },
  "air_atelier_base": {
   "nom": "air_atelier",
   "l": 90,
   "h": 65,
   "trous": 2,
   "pieces": {
    "sock20": 2,
    "mkds2": 3,
    "mkds3": 2,
    "c100u": 1,
    "c100n": 1,
    "pin40": 1,
    "entretoise": 2,
    "pcb": 1
   },
   "contactsMales": 4
  },
  "air_atelier_confort": {
   "nom": "air_atelier",
   "l": 104,
   "h": 75,
   "trous": 2,
   "pieces": {
    "sock20": 2,
    "mkds2": 4,
    "mkds3": 2,
    "c100u": 1,
    "c100n": 2,
    "pin40": 1,
    "entretoise": 2,
    "pcb": 1
   },
   "contactsMales": 4
  },
  "alarme_fosse_base": {
   "nom": "alarme_fosse",
   "l": 94,
   "h": 75,
   "trous": 2,
   "pieces": {
    "sock20": 2,
    "mkds2": 6,
    "c100u": 1,
    "c100n": 1,
    "entretoise": 2,
    "pcb": 1
   },
   "contactsMales": 0
  },
  "alarme_fosse_pro": {
   "nom": "alarme_fosse",
   "l": 108,
   "h": 87,
   "trous": 1,
   "pieces": {
    "sock20": 2,
    "mkds2": 8,
    "c100u": 1,
    "c100n": 1,
    "entretoise": 1,
    "pcb": 1
   },
   "contactsMales": 0
  },
  "alarme_gel_base": {
   "nom": "alarme_gel",
   "l": 94,
   "h": 75,
   "trous": 3,
   "pieces": {
    "sock20": 2,
    "mkds2": 2,
    "mkds3": 2,
    "r4_7k": 1,
    "c100u": 1,
    "c100n": 2,
    "entretoise": 3,
    "pcb": 1
   },
   "contactsMales": 0
  },
  "alarme_gel_pro": {
   "nom": "alarme_gel",
   "l": 94,
   "h": 75,
   "trous": 3,
   "pieces": {
    "sock20": 2,
    "mkds2": 3,
    "mkds3": 2,
    "r4_7k": 1,
    "c100u": 1,
    "c100n": 2,
    "entretoise": 3,
    "pcb": 1
   },
   "contactsMales": 0
  },
  "arrosage_base": {
   "nom": "arrosage",
   "l": 95,
   "h": 65,
   "trous": 2,
   "pieces": {
    "sock20": 2,
    "mkds3": 3,
    "mkds2": 2,
    "c100u": 1,
    "c100n": 1,
    "entretoise": 2,
    "pcb": 1
   },
   "contactsMales": 0
  },
  "arrosage_confort": {
   "nom": "arrosage",
   "l": 94,
   "h": 87,
   "trous": 2,
   "pieces": {
    "sock20": 2,
    "mkds2": 3,
    "mkds3": 4,
    "c100u": 1,
    "c100n": 2,
    "entretoise": 2,
    "pcb": 1
   },
   "contactsMales": 0
  },
  "arrosage_meteo_base": {
   "nom": "arrosage_meteo",
   "l": 95,
   "h": 75,
   "trous": 2,
   "pieces": {
    "sock20": 2,
    "mkds3": 3,
    "mkds2": 2,
    "r4_7k": 1,
    "c100u": 1,
    "c100n": 2,
    "entretoise": 2,
    "pcb": 1
   },
   "contactsMales": 0
  },
  "arrosage_meteo_pro": {
   "nom": "arrosage_meteo",
   "l": 95,
   "h": 75,
   "trous": 2,
   "pieces": {
    "sock20": 2,
    "mkds3": 3,
    "mkds2": 2,
    "r4_7k": 1,
    "c100u": 1,
    "c100n": 2,
    "entretoise": 2,
    "pcb": 1
   },
   "contactsMales": 0
  },
  "arrosage_pro": {
   "nom": "arrosage",
   "l": 94,
   "h": 87,
   "trous": 2,
   "pieces": {
    "sock20": 2,
    "mkds2": 3,
    "mkds3": 6,
    "r4_7k": 1,
    "c100u": 1,
    "c100n": 2,
    "entretoise": 2,
    "pcb": 1
   },
   "contactsMales": 0
  },
  "arrosage_web_base": {
   "nom": "arrosage_web",
   "l": 95,
   "h": 65,
   "trous": 2,
   "pieces": {
    "sock20": 2,
    "mkds3": 3,
    "mkds2": 2,
    "c100u": 1,
    "c100n": 1,
    "entretoise": 2,
    "pcb": 1
   },
   "contactsMales": 0
  },
  "arrosage_web_confort": {
   "nom": "arrosage_web",
   "l": 94,
   "h": 87,
   "trous": 2,
   "pieces": {
    "sock20": 2,
    "mkds2": 3,
    "mkds3": 4,
    "c100u": 1,
    "c100n": 2,
    "entretoise": 2,
    "pcb": 1
   },
   "contactsMales": 0
  },
  "arrosage_web_pro": {
   "nom": "arrosage_web",
   "l": 94,
   "h": 87,
   "trous": 2,
   "pieces": {
    "sock20": 2,
    "mkds2": 3,
    "mkds3": 6,
    "r4_7k": 1,
    "c100u": 1,
    "c100n": 2,
    "entretoise": 2,
    "pcb": 1
   },
   "contactsMales": 0
  },
  "aspiration_base": {
   "nom": "aspiration",
   "l": 85,
   "h": 65,
   "trous": 2,
   "pieces": {
    "sock20": 2,
    "mkds2": 4,
    "mkds3": 1,
    "r10k": 2,
    "c10u": 1,
    "c100u": 1,
    "c100n": 1,
    "entretoise": 2,
    "pcb": 1
   },
   "contactsMales": 0
  },
  "aspiration_confort": {
   "nom": "aspiration",
   "l": 94,
   "h": 75,
   "trous": 3,
   "pieces": {
    "sock20": 2,
    "mkds2": 4,
    "mkds3": 1,
    "r10k": 4,
    "c10u": 2,
    "c100u": 1,
    "c100n": 2,
    "entretoise": 3,
    "pcb": 1
   },
   "contactsMales": 0
  },
  "aspiration_pro": {
   "nom": "aspiration",
   "l": 104,
   "h": 87,
   "trous": 1,
   "pieces": {
    "sock20": 2,
    "mkds2": 4,
    "mkds3": 3,
    "r10k": 4,
    "c10u": 2,
    "c100u": 1,
    "c100n": 2,
    "entretoise": 1,
    "pcb": 1
   },
   "contactsMales": 0
  },
  "boite_lettres_base": {
   "nom": "boite_lettres",
   "l": 68,
   "h": 50,
   "trous": 3,
   "pieces": {
    "mkds2": 3,
    "r100k": 4,
    "c100n": 1,
    "pin40": 1,
    "entretoise": 3,
    "pcb": 1
   },
   "contactsMales": 5
  },
  "camera_thermique_portable": {
   "nom": "camera_thermique",
   "l": 85,
   "h": 75,
   "trous": 3,
   "pieces": {
    "sock20": 2,
    "mkds2": 4,
    "c100u": 1,
    "c100n": 2,
    "pin40": 1,
    "entretoise": 3,
    "pcb": 1
   },
   "contactsMales": 16
  },
  "camera_thermique_wifi": {
   "nom": "camera_thermique",
   "l": 85,
   "h": 75,
   "trous": 3,
   "pieces": {
    "sock20": 2,
    "mkds2": 4,
    "c100u": 1,
    "c100n": 2,
    "pin40": 1,
    "entretoise": 3,
    "pcb": 1
   },
   "contactsMales": 16
  },
  "chatiere_base": {
   "nom": "chatiere",
   "l": 90,
   "h": 65,
   "trous": 2,
   "pieces": {
    "sock20": 2,
    "mkds2": 3,
    "mkds3": 2,
    "c100u": 1,
    "c100n": 1,
    "pin40": 1,
    "entretoise": 2,
    "pcb": 1
   },
   "contactsMales": 4
  },
  "chatiere_confort": {
   "nom": "chatiere",
   "l": 100,
   "h": 87,
   "trous": 1,
   "pieces": {
    "sock20": 2,
    "mkds2": 2,
    "mkds3": 4,
    "c100u": 1,
    "c100n": 2,
    "entretoise": 1,
    "pcb": 1
   },
   "contactsMales": 0
  },
  "chatiere_pro": {
   "nom": "chatiere",
   "l": 100,
   "h": 87,
   "trous": 1,
   "pieces": {
    "sock20": 2,
    "mkds2": 2,
    "mkds3": 4,
    "c100u": 1,
    "c100n": 2,
    "pin40": 1,
    "entretoise": 1,
    "pcb": 1
   },
   "contactsMales": 3
  },
  "chauffe_eau_solaire_base": {
   "nom": "chauffe_eau_solaire",
   "l": 100,
   "h": 77,
   "trous": 1,
   "pieces": {
    "sock20": 2,
    "mkds3": 6,
    "mkds2": 3,
    "r4_7k": 1,
    "c100u": 1,
    "c100n": 1,
    "pin40": 1,
    "entretoise": 1,
    "pcb": 1
   },
   "contactsMales": 4
  },
  "chauffe_eau_solaire_confort": {
   "nom": "chauffe_eau_solaire",
   "l": 100,
   "h": 87,
   "trous": 1,
   "pieces": {
    "sock20": 2,
    "mkds3": 7,
    "mkds2": 3,
    "r4_7k": 1,
    "c100u": 1,
    "c100n": 2,
    "pin40": 1,
    "entretoise": 1,
    "pcb": 1
   },
   "contactsMales": 4
  },
  "chauffe_eau_solaire_pro": {
   "nom": "chauffe_eau_solaire",
   "l": 133,
   "h": 87,
   "trous": 1,
   "pieces": {
    "sock20": 2,
    "mkds3": 9,
    "mkds2": 3,
    "r4_7k": 1,
    "c100u": 1,
    "c100n": 2,
    "pin40": 1,
    "entretoise": 1,
    "pcb": 1
   },
   "contactsMales": 4
  },
  "compost_base": {
   "nom": "compost",
   "l": 83,
   "h": 65,
   "trous": 3,
   "pieces": {
    "sock20": 2,
    "mkds2": 2,
    "mkds3": 1,
    "r4_7k": 1,
    "c100u": 1,
    "c100n": 1,
    "pin40": 1,
    "entretoise": 3,
    "pcb": 1
   },
   "contactsMales": 4
  },
  "compte_tours_base": {
   "nom": "compte_tours",
   "l": 90,
   "h": 65,
   "trous": 2,
   "pieces": {
    "sock20": 2,
    "mkds2": 3,
    "mkds3": 2,
    "c100u": 1,
    "c100n": 1,
    "pin40": 1,
    "entretoise": 2,
    "pcb": 1
   },
   "contactsMales": 4
  },
  "compte_tours_confort": {
   "nom": "compte_tours",
   "l": 94,
   "h": 75,
   "trous": 3,
   "pieces": {
    "sock20": 2,
    "mkds2": 3,
    "mkds3": 2,
    "c100u": 1,
    "c100n": 2,
    "pin40": 1,
    "entretoise": 3,
    "pcb": 1
   },
   "contactsMales": 4
  },
  "compteur_pluie_base": {
   "nom": "compteur_pluie",
   "l": 94,
   "h": 75,
   "trous": 3,
   "pieces": {
    "sock20": 2,
    "mkds2": 1,
    "mkds3": 1,
    "c100u": 1,
    "c100n": 1,
    "entretoise": 3,
    "pcb": 1
   },
   "contactsMales": 0
  },
  "compteur_pluie_pro": {
   "nom": "compteur_pluie",
   "l": 94,
   "h": 75,
   "trous": 3,
   "pieces": {
    "sock20": 2,
    "mkds2": 1,
    "mkds3": 1,
    "c100u": 1,
    "c100n": 1,
    "entretoise": 3,
    "pcb": 1
   },
   "contactsMales": 0
  },
  "congelateur_base": {
   "nom": "congelateur",
   "l": 94,
   "h": 75,
   "trous": 3,
   "pieces": {
    "sock20": 2,
    "mkds2": 3,
    "mkds3": 1,
    "r4_7k": 1,
    "c100u": 1,
    "c100n": 2,
    "entretoise": 3,
    "pcb": 1
   },
   "contactsMales": 0
  },
  "congelateur_pro": {
   "nom": "congelateur",
   "l": 94,
   "h": 75,
   "trous": 3,
   "pieces": {
    "sock20": 2,
    "mkds3": 2,
    "mkds2": 2,
    "r4_7k": 1,
    "r47k": 1,
    "r10k": 1,
    "c100u": 1,
    "c100n": 2,
    "entretoise": 3,
    "pcb": 1
   },
   "contactsMales": 0
  },
  "delestage_base": {
   "nom": "delestage",
   "l": 99,
   "h": 77,
   "trous": 1,
   "pieces": {
    "sock20": 2,
    "mkds3": 1,
    "mkds2": 6,
    "r100k": 1,
    "r6_8k": 1,
    "c100n": 2,
    "c100u": 1,
    "entretoise": 1,
    "pcb": 1
   },
   "contactsMales": 0
  },
  "delestage_confort": {
   "nom": "delestage",
   "l": 95,
   "h": 87,
   "trous": 1,
   "pieces": {
    "sock20": 2,
    "mkds3": 3,
    "mkds2": 5,
    "c100u": 1,
    "c100n": 2,
    "pin40": 1,
    "entretoise": 1,
    "pcb": 1
   },
   "contactsMales": 4
  },
  "delestage_pro": {
   "nom": "delestage",
   "l": 95,
   "h": 87,
   "trous": 1,
   "pieces": {
    "sock20": 2,
    "mkds3": 3,
    "mkds2": 7,
    "c100u": 1,
    "c100n": 2,
    "pin40": 1,
    "entretoise": 1,
    "pcb": 1
   },
   "contactsMales": 4
  },
  "distributeur_croquettes_base": {
   "nom": "distributeur_croquettes",
   "l": 88,
   "h": 68,
   "trous": 3,
   "pieces": {
    "sock20": 2,
    "mkds3": 1,
    "mkds2": 4,
    "c100u": 1,
    "c100n": 1,
    "pin40": 1,
    "entretoise": 3,
    "pcb": 1
   },
   "contactsMales": 18
  },
  "distributeur_croquettes_confort": {
   "nom": "distributeur_croquettes",
   "l": 98,
   "h": 75,
   "trous": 3,
   "pieces": {
    "sock20": 2,
    "mkds3": 1,
    "mkds2": 4,
    "c100u": 1,
    "c100n": 2,
    "pin40": 1,
    "entretoise": 3,
    "pcb": 1
   },
   "contactsMales": 14
  },
  "distributeur_croquettes_pro": {
   "nom": "distributeur_croquettes",
   "l": 98,
   "h": 80,
   "trous": 3,
   "pieces": {
    "sock20": 2,
    "mkds3": 1,
    "mkds2": 4,
    "r47k": 1,
    "r10k": 1,
    "c100u": 1,
    "c100n": 2,
    "pin40": 1,
    "entretoise": 3,
    "pcb": 1
   },
   "contactsMales": 21
  },
  "distributeur_croquettes_simple": {
   "nom": "distributeur_croquettes",
   "l": 94,
   "h": 75,
   "trous": 3,
   "pieces": {
    "sock20": 2,
    "mkds3": 1,
    "mkds2": 1,
    "c100u": 1,
    "c100n": 2,
    "pin40": 1,
    "entretoise": 3,
    "pcb": 1
   },
   "contactsMales": 6
  },
  "escalier_base": {
   "nom": "escalier",
   "l": 83,
   "h": 65,
   "trous": 3,
   "pieces": {
    "sock20": 2,
    "mkds2": 1,
    "mkds3": 3,
    "c100u": 1,
    "c100n": 1,
    "entretoise": 3,
    "pcb": 1
   },
   "contactsMales": 0
  },
  "escalier_pro": {
   "nom": "escalier",
   "l": 94,
   "h": 75,
   "trous": 3,
   "pieces": {
    "sock20": 2,
    "mkds2": 1,
    "mkds3": 3,
    "c100u": 1,
    "c100n": 1,
    "entretoise": 3,
    "pcb": 1
   },
   "contactsMales": 0
  },
  "fermentation_base": {
   "nom": "fermentation",
   "l": 104,
   "h": 65,
   "trous": 2,
   "pieces": {
    "sock20": 2,
    "mkds2": 4,
    "mkds3": 2,
    "r4_7k": 1,
    "c100u": 1,
    "c100n": 1,
    "pin40": 1,
    "entretoise": 2,
    "pcb": 1
   },
   "contactsMales": 4
  },
  "fermentation_confort": {
   "nom": "fermentation",
   "l": 94,
   "h": 75,
   "trous": 3,
   "pieces": {
    "sock20": 2,
    "mkds2": 3,
    "mkds3": 1,
    "r4_7k": 1,
    "c100u": 1,
    "c100n": 2,
    "entretoise": 3,
    "pcb": 1
   },
   "contactsMales": 0
  },
  "fermentation_pro": {
   "nom": "fermentation",
   "l": 94,
   "h": 75,
   "trous": 3,
   "pieces": {
    "sock20": 2,
    "mkds2": 3,
    "mkds3": 2,
    "r4_7k": 1,
    "c100u": 1,
    "c100n": 2,
    "entretoise": 3,
    "pcb": 1
   },
   "contactsMales": 0
  },
  "fileuse_pet_base": {
   "nom": "fileuse_pet",
   "l": 98,
   "h": 94,
   "trous": 3,
   "pieces": {
    "sock20": 2,
    "mkds3": 1,
    "mkds2": 3,
    "r4_7k": 1,
    "r10k": 2,
    "c100u": 1,
    "c100n": 2,
    "pin40": 1,
    "entretoise": 3,
    "pcb": 1
   },
   "contactsMales": 29
  },
  "fuite_eau_base": {
   "nom": "fuite_eau",
   "l": 99,
   "h": 87,
   "trous": 1,
   "pieces": {
    "sock20": 2,
    "mkds3": 2,
    "mkds2": 7,
    "r1m": 4,
    "c100u": 1,
    "c100n": 2,
    "entretoise": 1,
    "pcb": 1
   },
   "contactsMales": 0
  },
  "fuite_eau_pro": {
   "nom": "fuite_eau",
   "l": 99,
   "h": 87,
   "trous": 1,
   "pieces": {
    "sock20": 2,
    "mkds3": 3,
    "mkds2": 7,
    "r1m": 4,
    "c100u": 1,
    "c100n": 2,
    "entretoise": 1,
    "pcb": 1
   },
   "contactsMales": 0
  },
  "garage_base": {
   "nom": "garage",
   "l": 94,
   "h": 75,
   "trous": 3,
   "pieces": {
    "sock20": 2,
    "mkds2": 2,
    "mkds3": 1,
    "c100u": 1,
    "c100n": 1,
    "entretoise": 3,
    "pcb": 1
   },
   "contactsMales": 0
  },
  "humidite_bois_atelier": {
   "nom": "humidite_bois",
   "l": 86,
   "h": 112,
   "trous": 2,
   "pieces": {
    "sock20": 2,
    "mkds2": 4,
    "dip8": 1,
    "mkds3": 1,
    "r100m": 1,
    "r1m": 1,
    "c1n_fg18": 1,
    "r6_8k": 1,
    "r100": 1,
    "c100n_fg18": 1,
    "r4_7k": 1,
    "c100u": 1,
    "c100n": 2,
    "pin40": 1,
    "entretoise": 2,
    "pcb": 1
   },
   "contactsMales": 14
  },
  "humidite_bois_base": {
   "nom": "humidite_bois",
   "l": 83,
   "h": 65,
   "trous": 3,
   "pieces": {
    "sock20": 2,
    "mkds2": 3,
    "r10m": 1,
    "c100n": 2,
    "c100u": 1,
    "pin40": 1,
    "entretoise": 3,
    "pcb": 1
   },
   "contactsMales": 4
  },
  "humidite_bois_pro": {
   "nom": "humidite_bois",
   "l": 86,
   "h": 112,
   "trous": 2,
   "pieces": {
    "sock20": 2,
    "mkds2": 4,
    "dip8": 1,
    "mkds3": 1,
    "r100m": 1,
    "r1m": 1,
    "c1n_fg18": 1,
    "r6_8k": 1,
    "r100": 1,
    "c100n_fg18": 1,
    "r4_7k": 1,
    "c100u": 1,
    "c100n": 2,
    "pin40": 1,
    "entretoise": 2,
    "pcb": 1
   },
   "contactsMales": 18
  },
  "journal_portes_base": {
   "nom": "journal_portes",
   "l": 94,
   "h": 75,
   "trous": 3,
   "pieces": {
    "sock20": 2,
    "mkds2": 2,
    "c100u": 1,
    "c100n": 2,
    "pin40": 1,
    "entretoise": 3,
    "pcb": 1
   },
   "contactsMales": 4
  },
  "journal_portes_wifi": {
   "nom": "journal_portes",
   "l": 94,
   "h": 75,
   "trous": 3,
   "pieces": {
    "sock20": 2,
    "mkds2": 2,
    "c100u": 1,
    "c100n": 2,
    "pin40": 1,
    "entretoise": 3,
    "pcb": 1
   },
   "contactsMales": 4
  },
  "lampe_solaire_base": {
   "nom": "lampe_solaire",
   "l": 104,
   "h": 66,
   "trous": 2,
   "pieces": {
    "sock20": 2,
    "mkds3": 2,
    "mkds2": 4,
    "r10k": 1,
    "r100k": 1,
    "r6_8k": 1,
    "c100n": 2,
    "c100u": 1,
    "entretoise": 2,
    "pcb": 1
   },
   "contactsMales": 0
  },
  "lampe_solaire_confort": {
   "nom": "lampe_solaire",
   "l": 104,
   "h": 66,
   "trous": 2,
   "pieces": {
    "mkds3": 2,
    "mkds2": 4,
    "r10k": 1,
    "r100k": 1,
    "r22k": 1,
    "c100n": 3,
    "c100u": 1,
    "pin40": 1,
    "entretoise": 2,
    "pcb": 1
   },
   "contactsMales": 7
  },
  "lampe_tactile_base": {
   "nom": "lampe_tactile",
   "l": 83,
   "h": 65,
   "trous": 3,
   "pieces": {
    "sock20": 2,
    "mkds3": 1,
    "mkds2": 2,
    "c100u": 1,
    "c100n": 1,
    "pin40": 1,
    "entretoise": 3,
    "pcb": 1
   },
   "contactsMales": 3
  },
  "linky_base": {
   "nom": "linky",
   "l": 94,
   "h": 75,
   "trous": 3,
   "pieces": {
    "sock20": 2,
    "mkds2": 5,
    "r4_7k": 1,
    "c100u": 1,
    "c100n": 2,
    "entretoise": 3,
    "pcb": 1
   },
   "contactsMales": 0
  },
  "linky_pro": {
   "nom": "linky",
   "l": 94,
   "h": 75,
   "trous": 3,
   "pieces": {
    "sock20": 2,
    "mkds2": 5,
    "r4_7k": 1,
    "c100u": 1,
    "c100n": 2,
    "entretoise": 3,
    "pcb": 1
   },
   "contactsMales": 0
  },
  "meteo_base": {
   "nom": "meteo",
   "l": 94,
   "h": 75,
   "trous": 3,
   "pieces": {
    "sock20": 2,
    "mkds2": 3,
    "c100u": 1,
    "c100n": 2,
    "pin40": 1,
    "entretoise": 3,
    "pcb": 1
   },
   "contactsMales": 4
  },
  "meteo_pro": {
   "nom": "meteo",
   "l": 94,
   "h": 75,
   "trous": 3,
   "pieces": {
    "sock20": 2,
    "mkds2": 3,
    "mkds3": 1,
    "r4_7k": 1,
    "c100u": 1,
    "c100n": 2,
    "pin40": 1,
    "entretoise": 3,
    "pcb": 1
   },
   "contactsMales": 4
  },
  "moniteur_batterie_base": {
   "nom": "moniteur_batterie",
   "l": 99,
   "h": 77,
   "trous": 1,
   "pieces": {
    "sock20": 2,
    "mkds3": 1,
    "mkds2": 6,
    "r100k": 1,
    "r6_8k": 1,
    "c100n": 2,
    "c100u": 1,
    "entretoise": 1,
    "pcb": 1
   },
   "contactsMales": 0
  },
  "moniteur_batterie_confort": {
   "nom": "moniteur_batterie",
   "l": 95,
   "h": 87,
   "trous": 1,
   "pieces": {
    "sock20": 2,
    "mkds3": 3,
    "mkds2": 5,
    "c100u": 1,
    "c100n": 2,
    "pin40": 1,
    "entretoise": 1,
    "pcb": 1
   },
   "contactsMales": 4
  },
  "moniteur_batterie_pro": {
   "nom": "moniteur_batterie",
   "l": 95,
   "h": 87,
   "trous": 1,
   "pieces": {
    "sock20": 2,
    "mkds3": 3,
    "mkds2": 7,
    "c100u": 1,
    "c100n": 2,
    "pin40": 1,
    "entretoise": 1,
    "pcb": 1
   },
   "contactsMales": 4
  },
  "niveau_cuve_base": {
   "nom": "niveau_cuve",
   "l": 94,
   "h": 75,
   "trous": 3,
   "pieces": {
    "sock20": 2,
    "mkds2": 3,
    "c100u": 1,
    "c100n": 2,
    "pin40": 1,
    "entretoise": 3,
    "pcb": 1
   },
   "contactsMales": 4
  },
  "niveau_cuve_pro": {
   "nom": "niveau_cuve",
   "l": 94,
   "h": 75,
   "trous": 3,
   "pieces": {
    "sock20": 2,
    "mkds2": 3,
    "c100u": 1,
    "c100n": 2,
    "pin40": 1,
    "entretoise": 3,
    "pcb": 1
   },
   "contactsMales": 4
  },
  "ph_base": {
   "nom": "ph",
   "l": 94,
   "h": 75,
   "trous": 3,
   "pieces": {
    "sock20": 2,
    "mkds2": 2,
    "mkds3": 2,
    "r4_7k": 1,
    "c100u": 1,
    "c100n": 2,
    "pin40": 1,
    "entretoise": 3,
    "pcb": 1
   },
   "contactsMales": 4
  },
  "ph_pro": {
   "nom": "ph",
   "l": 94,
   "h": 75,
   "trous": 3,
   "pieces": {
    "sock20": 2,
    "mkds2": 2,
    "mkds3": 2,
    "r4_7k": 1,
    "c100u": 1,
    "c100n": 2,
    "pin40": 1,
    "entretoise": 3,
    "pcb": 1
   },
   "contactsMales": 4
  },
  "pluviometre_base": {
   "nom": "pluviometre",
   "l": 94,
   "h": 75,
   "trous": 3,
   "pieces": {
    "sock20": 2,
    "mkds2": 2,
    "c100u": 1,
    "c100n": 1,
    "entretoise": 3,
    "pcb": 1
   },
   "contactsMales": 0
  },
  "pluviometre_pro": {
   "nom": "pluviometre",
   "l": 94,
   "h": 75,
   "trous": 3,
   "pieces": {
    "sock20": 2,
    "mkds2": 2,
    "c100u": 1,
    "c100n": 1,
    "entretoise": 3,
    "pcb": 1
   },
   "contactsMales": 0
  },
  "pompe_fil_soleil_base": {
   "nom": "pompe_fil_soleil",
   "l": 94,
   "h": 65,
   "trous": 2,
   "pieces": {
    "sock20": 2,
    "mkds2": 6,
    "r100k": 1,
    "r22k": 1,
    "c100n": 2,
    "c100u": 1,
    "entretoise": 2,
    "pcb": 1
   },
   "contactsMales": 0
  },
  "pompe_fil_soleil_pro": {
   "nom": "pompe_fil_soleil",
   "l": 94,
   "h": 75,
   "trous": 2,
   "pieces": {
    "sock20": 2,
    "mkds2": 6,
    "r100k": 1,
    "r15k": 1,
    "c100n": 2,
    "c100u": 1,
    "entretoise": 2,
    "pcb": 1
   },
   "contactsMales": 0
  },
  "pompe_recup_base": {
   "nom": "pompe_recup",
   "l": 99,
   "h": 77,
   "trous": 1,
   "pieces": {
    "sock20": 2,
    "mkds2": 6,
    "mkds3": 2,
    "c100u": 1,
    "c100n": 1,
    "entretoise": 1,
    "pcb": 1
   },
   "contactsMales": 0
  },
  "pompe_recup_confort": {
   "nom": "pompe_recup",
   "l": 99,
   "h": 87,
   "trous": 1,
   "pieces": {
    "sock20": 2,
    "mkds2": 8,
    "mkds3": 2,
    "c100u": 1,
    "c100n": 1,
    "entretoise": 1,
    "pcb": 1
   },
   "contactsMales": 0
  },
  "pompe_recup_pro": {
   "nom": "pompe_recup",
   "l": 123,
   "h": 87,
   "trous": 1,
   "pieces": {
    "sock20": 2,
    "mkds3": 5,
    "mkds2": 8,
    "r4_7k": 1,
    "c100u": 1,
    "c100n": 2,
    "entretoise": 1,
    "pcb": 1
   },
   "contactsMales": 0
  },
  "porte_poulailler_base": {
   "nom": "porte_poulailler",
   "l": 99,
   "h": 65,
   "trous": 2,
   "pieces": {
    "sock20": 2,
    "mkds3": 1,
    "mkds2": 5,
    "c100u": 1,
    "c100n": 1,
    "entretoise": 2,
    "pcb": 1
   },
   "contactsMales": 0
  },
  "porte_poulailler_confort": {
   "nom": "porte_poulailler",
   "l": 94,
   "h": 75,
   "trous": 3,
   "pieces": {
    "sock20": 2,
    "mkds3": 1,
    "mkds2": 4,
    "c100u": 1,
    "c100n": 1,
    "entretoise": 3,
    "pcb": 1
   },
   "contactsMales": 0
  },
  "porte_poulailler_pro": {
   "nom": "porte_poulailler",
   "l": 99,
   "h": 87,
   "trous": 1,
   "pieces": {
    "sock20": 2,
    "mkds3": 1,
    "mkds2": 6,
    "r100k": 1,
    "r27k": 1,
    "c100u": 1,
    "c100n": 1,
    "entretoise": 1,
    "pcb": 1
   },
   "contactsMales": 0
  },
  "poulailler_securite_base": {
   "nom": "poulailler_securite",
   "l": 95,
   "h": 77,
   "trous": 1,
   "pieces": {
    "sock20": 2,
    "mkds3": 5,
    "mkds2": 5,
    "r4_7k": 1,
    "c100u": 1,
    "c100n": 1,
    "pin40": 1,
    "entretoise": 1,
    "pcb": 1
   },
   "contactsMales": 4
  },
  "poulailler_securite_pro": {
   "nom": "poulailler_securite",
   "l": 95,
   "h": 87,
   "trous": 1,
   "pieces": {
    "sock20": 2,
    "mkds3": 5,
    "mkds2": 5,
    "r4_7k": 1,
    "c100u": 1,
    "c100n": 2,
    "pin40": 1,
    "entretoise": 1,
    "pcb": 1
   },
   "contactsMales": 4
  },
  "poulailler_web_base": {
   "nom": "poulailler_web",
   "l": 99,
   "h": 65,
   "trous": 2,
   "pieces": {
    "sock20": 2,
    "mkds3": 1,
    "mkds2": 5,
    "c100u": 1,
    "c100n": 1,
    "entretoise": 2,
    "pcb": 1
   },
   "contactsMales": 0
  },
  "poulailler_web_confort": {
   "nom": "poulailler_web",
   "l": 94,
   "h": 75,
   "trous": 3,
   "pieces": {
    "sock20": 2,
    "mkds3": 1,
    "mkds2": 4,
    "c100u": 1,
    "c100n": 1,
    "entretoise": 3,
    "pcb": 1
   },
   "contactsMales": 0
  },
  "poulailler_web_pro": {
   "nom": "poulailler_web",
   "l": 99,
   "h": 87,
   "trous": 1,
   "pieces": {
    "sock20": 2,
    "mkds3": 1,
    "mkds2": 6,
    "r100k": 1,
    "r27k": 1,
    "c100u": 1,
    "c100n": 1,
    "entretoise": 1,
    "pcb": 1
   },
   "contactsMales": 0
  },
  "prise_energie_base": {
   "nom": "prise_energie",
   "l": 94,
   "h": 75,
   "trous": 3,
   "pieces": {
    "sock20": 2,
    "mkds2": 3,
    "c100u": 1,
    "c100n": 1,
    "entretoise": 3,
    "pcb": 1
   },
   "contactsMales": 0
  },
  "prise_energie_pro": {
   "nom": "prise_energie",
   "l": 94,
   "h": 75,
   "trous": 3,
   "pieces": {
    "sock20": 2,
    "mkds2": 3,
    "c100u": 1,
    "c100n": 1,
    "entretoise": 3,
    "pcb": 1
   },
   "contactsMales": 0
  },
  "production_solaire_base": {
   "nom": "production_solaire",
   "l": 94,
   "h": 75,
   "trous": 3,
   "pieces": {
    "sock20": 2,
    "mkds2": 1,
    "mkds3": 2,
    "c100u": 1,
    "c100n": 2,
    "entretoise": 3,
    "pcb": 1
   },
   "contactsMales": 0
  },
  "production_solaire_pro": {
   "nom": "production_solaire",
   "l": 94,
   "h": 75,
   "trous": 3,
   "pieces": {
    "sock20": 2,
    "mkds2": 1,
    "mkds3": 2,
    "c100u": 1,
    "c100n": 2,
    "entretoise": 3,
    "pcb": 1
   },
   "contactsMales": 0
  },
  "radar_vitesse_ampli_cms": {
   "nom": "radar_vitesse_ampli_cms",
   "l": 38,
   "h": 28,
   "trous": 2,
   "pieces": {
    "sock20": 1,
    "pin40": 1,
    "entretoise": 2,
    "pcb": 1
   },
   "contactsMales": 4,
   "cms": {
    "joints": 58,
    "tarif": {
     "circuits": 2.0,
     "miseEnRoute": 8.18,
     "pochoir": 1.53,
     "joint": 0.0016,
     "extended": 3.07,
     "verifPlacement": 0.45
    },
    "devis": {
     "vehicules_2": {
      "total": 23.18,
      "extended": 3,
      "composants": 1.62
     },
     "vehicules_5": {
      "total": 25.89,
      "extended": 3,
      "composants": 4.06
     },
     "pietons_2": {
      "total": 23.2,
      "extended": 3,
      "composants": 1.64
     },
     "pietons_5": {
      "total": 25.94,
      "extended": 3,
      "composants": 4.11
     }
    },
    "lignes": {
     "vehicules": [
      {
       "valeur": "MCP6022",
       "boitier": "SOIC-8",
       "refs": [
        "U1"
       ],
       "lcsc": "C57639",
       "mpn": "Microchip MCP6022T-I/SN",
       "cat": "Extended"
      },
      {
       "valeur": "LM393",
       "boitier": "SOIC-8",
       "refs": [
        "U2"
       ],
       "lcsc": "C7955",
       "mpn": "onsemi LM393DR2G",
       "cat": "Basic"
      },
      {
       "valeur": "10uF",
       "boitier": "0805",
       "refs": [
        "C1",
        "C2",
        "C3",
        "C4",
        "C5",
        "C8",
        "C9",
        "C11"
       ],
       "lcsc": "C15850",
       "mpn": "Samsung CL21A106KAYNNNE (25 V X5R)",
       "cat": "Basic"
      },
      {
       "valeur": "39pF",
       "boitier": "0805",
       "refs": [
        "C6",
        "C7"
       ],
       "lcsc": "C1817",
       "mpn": "FH 0805CG390J500NT (C0G 50 V)",
       "cat": "Extended"
      },
      {
       "valeur": "10k",
       "boitier": "0805",
       "refs": [
        "R2",
        "R3",
        "R10",
        "R12"
       ],
       "lcsc": "C17414",
       "mpn": "UNI-ROYAL 0805W8F1002T5E (1 %)",
       "cat": "Basic"
      },
      {
       "valeur": "4.7k",
       "boitier": "0805",
       "refs": [
        "R4",
        "R5",
        "R6"
       ],
       "lcsc": "C17673",
       "mpn": "UNI-ROYAL 0805W8F4701T5E (1 %)",
       "cat": "Basic"
      },
      {
       "valeur": "590k",
       "boitier": "0805",
       "refs": [
        "R7",
        "R8"
       ],
       "lcsc": "C322528",
       "mpn": "FH RS-05K5903FT (1 %)",
       "cat": "Extended"
      },
      {
       "valeur": "8.2k",
       "boitier": "0805",
       "refs": [
        "R9"
       ],
       "lcsc": "C17828",
       "mpn": "UNI-ROYAL 0805W8F8201T5E (1 %)",
       "cat": "Basic"
      },
      {
       "valeur": "1M",
       "boitier": "0805",
       "refs": [
        "R13"
       ],
       "lcsc": "C17514",
       "mpn": "UNI-ROYAL 0805W8F1004T5E (1 %)",
       "cat": "Basic"
      }
     ],
     "pietons": [
      {
       "valeur": "MCP6022",
       "boitier": "SOIC-8",
       "refs": [
        "U1"
       ],
       "lcsc": "C57639",
       "mpn": "Microchip MCP6022T-I/SN",
       "cat": "Extended"
      },
      {
       "valeur": "LM393",
       "boitier": "SOIC-8",
       "refs": [
        "U2"
       ],
       "lcsc": "C7955",
       "mpn": "onsemi LM393DR2G",
       "cat": "Basic"
      },
      {
       "valeur": "10uF",
       "boitier": "0805",
       "refs": [
        "C1",
        "C2",
        "C3",
        "C4",
        "C5",
        "C8",
        "C9",
        "C11"
       ],
       "lcsc": "C15850",
       "mpn": "Samsung CL21A106KAYNNNE (25 V X5R)",
       "cat": "Basic"
      },
      {
       "valeur": "270pF",
       "boitier": "0805",
       "refs": [
        "C6",
        "C7"
       ],
       "lcsc": "C113828",
       "mpn": "YAGEO CC0805JRNPO9BN271 (C0G 50 V)",
       "cat": "Extended"
      },
      {
       "valeur": "10k",
       "boitier": "0805",
       "refs": [
        "R2",
        "R3",
        "R10",
        "R12"
       ],
       "lcsc": "C17414",
       "mpn": "UNI-ROYAL 0805W8F1002T5E (1 %)",
       "cat": "Basic"
      },
      {
       "valeur": "4.7k",
       "boitier": "0805",
       "refs": [
        "R4",
        "R5",
        "R6"
       ],
       "lcsc": "C17673",
       "mpn": "UNI-ROYAL 0805W8F4701T5E (1 %)",
       "cat": "Basic"
      },
      {
       "valeur": "590k",
       "boitier": "0805",
       "refs": [
        "R7",
        "R8"
       ],
       "lcsc": "C322528",
       "mpn": "FH RS-05K5903FT (1 %)",
       "cat": "Extended"
      },
      {
       "valeur": "8.2k",
       "boitier": "0805",
       "refs": [
        "R9"
       ],
       "lcsc": "C17828",
       "mpn": "UNI-ROYAL 0805W8F8201T5E (1 %)",
       "cat": "Basic"
      },
      {
       "valeur": "1M",
       "boitier": "0805",
       "refs": [
        "R13"
       ],
       "lcsc": "C17514",
       "mpn": "UNI-ROYAL 0805W8F1004T5E (1 %)",
       "cat": "Basic"
      }
     ]
    },
    "main": [
     [
      "J1",
      "Barrette femelle 1 × 3, pas de 2,54 mm (le radar s'y enfiche)"
     ],
     [
      "J2",
      "Barrette mâle 1 × 4, pas de 2,54 mm (5V, GND, 3V3, SORTIE)"
     ]
    ]
   }
  },
  "radar_vitesse_base": {
   "nom": "radar_vitesse",
   "l": 100,
   "h": 113,
   "trous": 3,
   "pieces": {
    "sock20": 2,
    "mkds2": 1,
    "mkds3": 1,
    "dip8": 2,
    "r10k": 4,
    "c10u_fg16": 8,
    "r4_7k": 3,
    "r590k": 2,
    "c39p_fg18": 2,
    "r8_2k": 1,
    "r1m": 1,
    "c100u": 1,
    "c100n": 2,
    "pin40": 1,
    "entretoise": 3,
    "pcb": 1
   },
   "contactsMales": 4
  },
  "radar_vitesse_base_cms": {
   "nom": "radar_vitesse",
   "l": 85,
   "h": 75,
   "trous": 3,
   "pieces": {
    "sock20": 2,
    "mkds2": 1,
    "c100u": 1,
    "c100n": 2,
    "pin40": 1,
    "entretoise": 3,
    "pcb": 1
   },
   "contactsMales": 8
  },
  "radar_vitesse_base_fait": {
   "nom": "radar_vitesse",
   "l": 94,
   "h": 75,
   "trous": 3,
   "pieces": {
    "sock20": 2,
    "mkds2": 1,
    "mkds3": 1,
    "c100u": 1,
    "c100n": 2,
    "pin40": 1,
    "entretoise": 3,
    "pcb": 1
   },
   "contactsMales": 4
  },
  "radar_vitesse_cam": {
   "nom": "radar_vitesse",
   "l": 82,
   "h": 98,
   "trous": 3,
   "pieces": {
    "mkds3": 1,
    "dip8": 2,
    "mkds2": 1,
    "r10k": 4,
    "c10u_fg16": 8,
    "r4_7k": 3,
    "r590k": 2,
    "c39p_fg18": 2,
    "r8_2k": 1,
    "r1m": 1,
    "c100u": 1,
    "c100n": 2,
    "pin40": 1,
    "entretoise": 3,
    "pcb": 1
   },
   "contactsMales": 4
  },
  "radar_vitesse_cam_cms": {
   "nom": "radar_vitesse",
   "l": 78,
   "h": 50,
   "trous": 3,
   "pieces": {
    "mkds2": 1,
    "c100u": 1,
    "c100n": 2,
    "pin40": 1,
    "entretoise": 3,
    "pcb": 1
   },
   "contactsMales": 8
  },
  "radar_vitesse_cam_fait": {
   "nom": "radar_vitesse",
   "l": 68,
   "h": 50,
   "trous": 3,
   "pieces": {
    "mkds3": 1,
    "mkds2": 1,
    "c100u": 1,
    "c100n": 2,
    "pin40": 1,
    "entretoise": 3,
    "pcb": 1
   },
   "contactsMales": 4
  },
  "radar_vitesse_pro": {
   "nom": "radar_vitesse",
   "l": 100,
   "h": 113,
   "trous": 3,
   "pieces": {
    "sock20": 2,
    "mkds2": 2,
    "mkds3": 1,
    "dip8": 2,
    "r10k": 4,
    "c10u_fg16": 8,
    "r4_7k": 3,
    "r590k": 2,
    "c39p_fg18": 2,
    "r8_2k": 1,
    "r1m": 1,
    "c100u": 1,
    "c100n": 2,
    "pin40": 1,
    "entretoise": 3,
    "pcb": 1
   },
   "contactsMales": 4
  },
  "radar_vitesse_pro_cms": {
   "nom": "radar_vitesse",
   "l": 85,
   "h": 75,
   "trous": 3,
   "pieces": {
    "sock20": 2,
    "mkds2": 2,
    "c100u": 1,
    "c100n": 2,
    "pin40": 1,
    "entretoise": 3,
    "pcb": 1
   },
   "contactsMales": 8
  },
  "radar_vitesse_pro_fait": {
   "nom": "radar_vitesse",
   "l": 94,
   "h": 75,
   "trous": 3,
   "pieces": {
    "sock20": 2,
    "mkds2": 2,
    "mkds3": 1,
    "c100u": 1,
    "c100n": 2,
    "pin40": 1,
    "entretoise": 3,
    "pcb": 1
   },
   "contactsMales": 4
  },
  "recharge_surplus_base": {
   "nom": "recharge_surplus",
   "l": 94,
   "h": 75,
   "trous": 3,
   "pieces": {
    "sock20": 2,
    "mkds2": 3,
    "c100u": 1,
    "c100n": 1,
    "entretoise": 3,
    "pcb": 1
   },
   "contactsMales": 0
  },
  "recharge_surplus_pro": {
   "nom": "recharge_surplus",
   "l": 94,
   "h": 75,
   "trous": 3,
   "pieces": {
    "sock20": 2,
    "mkds2": 3,
    "c100u": 1,
    "c100n": 1,
    "entretoise": 3,
    "pcb": 1
   },
   "contactsMales": 0
  },
  "ruche_base": {
   "nom": "ruche",
   "l": 78,
   "h": 50,
   "trous": 3,
   "pieces": {
    "mkds3": 1,
    "r4_7k": 1,
    "c100n": 1,
    "pin40": 1,
    "entretoise": 3,
    "pcb": 1
   },
   "contactsMales": 9
  },
  "ruche_lora_base": {
   "nom": "ruche_lora",
   "l": 78,
   "h": 50,
   "trous": 3,
   "pieces": {
    "mkds3": 1,
    "r4_7k": 1,
    "c100n": 1,
    "pin40": 1,
    "entretoise": 3,
    "pcb": 1
   },
   "contactsMales": 9
  },
  "ruche_lora_pro": {
   "nom": "ruche_lora",
   "l": 78,
   "h": 50,
   "trous": 3,
   "pieces": {
    "mkds3": 1,
    "r4_7k": 1,
    "c100n": 1,
    "pin40": 1,
    "entretoise": 3,
    "pcb": 1
   },
   "contactsMales": 9
  },
  "ruche_pro": {
   "nom": "ruche",
   "l": 78,
   "h": 50,
   "trous": 3,
   "pieces": {
    "mkds3": 1,
    "mkds2": 1,
    "r4_7k": 1,
    "r100k": 2,
    "c100n": 1,
    "pin40": 1,
    "entretoise": 3,
    "pcb": 1
   },
   "contactsMales": 10
  },
  "serre_base": {
   "nom": "serre",
   "l": 104,
   "h": 77,
   "trous": 1,
   "pieces": {
    "sock20": 2,
    "mkds3": 3,
    "mkds2": 5,
    "r10k": 1,
    "c100u": 1,
    "c100n": 1,
    "entretoise": 1,
    "pcb": 1
   },
   "contactsMales": 0
  },
  "serre_confort": {
   "nom": "serre",
   "l": 104,
   "h": 87,
   "trous": 1,
   "pieces": {
    "sock20": 2,
    "mkds3": 3,
    "mkds2": 5,
    "r10k": 1,
    "c100u": 1,
    "c100n": 2,
    "entretoise": 1,
    "pcb": 1
   },
   "contactsMales": 0
  },
  "serre_pro": {
   "nom": "serre",
   "l": 99,
   "h": 87,
   "trous": 1,
   "pieces": {
    "sock20": 2,
    "mkds3": 4,
    "mkds2": 7,
    "r10k": 1,
    "c100u": 1,
    "c100n": 2,
    "entretoise": 1,
    "pcb": 1
   },
   "contactsMales": 0
  },
  "tableau_bord_base": {
   "nom": "tableau_bord",
   "l": 94,
   "h": 75,
   "trous": 3,
   "pieces": {
    "sock20": 2,
    "mkds2": 1,
    "c100u": 1,
    "c100n": 1,
    "entretoise": 3,
    "pcb": 1
   },
   "contactsMales": 0
  },
  "tableau_bord_pro": {
   "nom": "tableau_bord",
   "l": 94,
   "h": 75,
   "trous": 3,
   "pieces": {
    "sock20": 2,
    "mkds2": 1,
    "c100u": 1,
    "c100n": 1,
    "entretoise": 3,
    "pcb": 1
   },
   "contactsMales": 0
  },
  "thermo_alambic_base": {
   "nom": "thermo_alambic",
   "l": 83,
   "h": 65,
   "trous": 3,
   "pieces": {
    "sock20": 2,
    "mkds2": 3,
    "mkds3": 1,
    "r4_7k": 1,
    "c100u": 1,
    "c100n": 1,
    "pin40": 1,
    "entretoise": 3,
    "pcb": 1
   },
   "contactsMales": 4
  },
  "thermo_alambic_pro": {
   "nom": "thermo_alambic",
   "l": 94,
   "h": 75,
   "trous": 3,
   "pieces": {
    "sock20": 2,
    "mkds2": 3,
    "mkds3": 1,
    "r4_7k": 1,
    "c100u": 1,
    "c100n": 2,
    "pin40": 1,
    "entretoise": 3,
    "pcb": 1
   },
   "contactsMales": 4
  },
  "thermo_fumoir_base": {
   "nom": "thermo_fumoir",
   "l": 85,
   "h": 75,
   "trous": 3,
   "pieces": {
    "sock20": 2,
    "mkds2": 2,
    "c100u": 1,
    "c100n": 2,
    "pin40": 1,
    "entretoise": 3,
    "pcb": 1
   },
   "contactsMales": 9
  },
  "thermo_fumoir_pro": {
   "nom": "thermo_fumoir",
   "l": 85,
   "h": 75,
   "trous": 3,
   "pieces": {
    "sock20": 2,
    "mkds2": 2,
    "c100u": 1,
    "c100n": 2,
    "pin40": 1,
    "entretoise": 3,
    "pcb": 1
   },
   "contactsMales": 9
  },
  "tracker_base": {
   "nom": "tracker",
   "l": 90,
   "h": 77,
   "trous": 1,
   "pieces": {
    "sock20": 2,
    "mkds3": 4,
    "mkds2": 3,
    "r10k": 2,
    "c100u": 1,
    "c100n": 1,
    "entretoise": 1,
    "pcb": 1
   },
   "contactsMales": 0
  },
  "tracker_pro": {
   "nom": "tracker",
   "l": 94,
   "h": 87,
   "trous": 2,
   "pieces": {
    "sock20": 2,
    "mkds3": 4,
    "mkds2": 3,
    "r10k": 2,
    "c100u": 1,
    "c100n": 2,
    "entretoise": 2,
    "pcb": 1
   },
   "contactsMales": 0
  },
  "veilleuse_pir_base": {
   "nom": "veilleuse_pir",
   "l": 90,
   "h": 65,
   "trous": 2,
   "pieces": {
    "sock20": 2,
    "mkds3": 2,
    "mkds2": 3,
    "r10k": 1,
    "c100u": 1,
    "c100n": 1,
    "entretoise": 2,
    "pcb": 1
   },
   "contactsMales": 0
  },
  "ventil_cave_base": {
   "nom": "ventil_cave",
   "l": 95,
   "h": 65,
   "trous": 2,
   "pieces": {
    "sock20": 2,
    "mkds3": 3,
    "mkds2": 2,
    "r10k": 2,
    "c100u": 1,
    "c100n": 1,
    "entretoise": 2,
    "pcb": 1
   },
   "contactsMales": 0
  },
  "ventil_cave_confort": {
   "nom": "ventil_cave",
   "l": 95,
   "h": 75,
   "trous": 2,
   "pieces": {
    "sock20": 2,
    "mkds3": 3,
    "mkds2": 2,
    "r10k": 2,
    "c100u": 1,
    "c100n": 2,
    "entretoise": 2,
    "pcb": 1
   },
   "contactsMales": 0
  },
  "wled_base": {
   "nom": "wled",
   "l": 94,
   "h": 75,
   "trous": 3,
   "pieces": {
    "sock20": 2,
    "mkds2": 1,
    "mkds3": 1,
    "c100u": 1,
    "c100n": 1,
    "entretoise": 3,
    "pcb": 1
   },
   "contactsMales": 0
  }
 },
 "variantes": {
  "radar_vitesse": [
   "ampli"
  ]
 }
};
})(typeof window !== "undefined" ? window : globalThis);
