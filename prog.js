/* Programmer les cartes des montages : matériel, logiciels, pilotes, coûts, pas à pas.
   Vérifié nov. 2026 (docs Arduino, Espressif, Random Nerd Tutorials) ; déc. 2026 : dernière version officielle du paquet esp32 = 3.3.12
   (une 4.0 est en préparation : les programmes de l'appli restent sur la 3.3.x) ; pilote CH9102 = CH343SER (WCH). */
(function (G) {
  const URL_ESP32 = "https://espressif.github.io/arduino-esp32/package_esp32_index.json";
  const LOGICIELS = [
    { nom: "Arduino IDE 2", prix: "gratuit", ou: "arduino.cc › Software (Windows, macOS, Linux)", role: "écrire, compiler et envoyer les programmes ; installe aussi les bibliothèques (Outils › Gérer les bibliothèques)" },
    { nom: "Paquet de cartes « esp32 » d'Espressif, version 3.3.x", prix: "gratuit", ou: "dans l'IDE : Fichier › Préférences › URL de gestionnaire de cartes supplémentaires : " + URL_ESP32 + " puis Outils › Carte › Gestionnaire de cartes › « esp32 » : choisir la dernière 3.3.x dans la liste des versions avant « Installer »", role: "nécessaire pour toutes les cartes ESP32 ; les programmes de l'appli sont écrits pour la 3.x (ledcAttach…) ; une future version 4.x n'est pas encore validée pour eux" },
    { nom: "Pilote CH340 / CH9102 (WCH)", prix: "gratuit", ou: "wch-ic.com › Downloads : CH341SER pour la puce CH340, CH343SER pour la CH9102 (Windows) ; souvent installé tout seul par Windows Update ; inutile sous Linux et les macOS récents", role: "clones d'Arduino Nano, FireBeetle, LOLIN D32, LilyGO, programmateur ESP32-CAM-MB" },
    { nom: "Pilote CP210x (Silicon Labs)", prix: "gratuit", ou: "silabs.com › « CP210x USB to UART Bridge VCP Drivers »", role: "ESP32-DevKitC d'Espressif (puce CP2102N) et certains modules" },
    { nom: "Application ntfy (téléphone)", prix: "gratuit", ou: "Google Play ou F-Droid, « ntfy »", role: "recevoir les alertes des montages Wi-Fi (s'abonner au sujet indiqué dans le programme)" },
    { nom: "KiCad (facultatif)", prix: "gratuit", ou: "kicad.org (version 7 ou plus récente)", role: "ouvrir et modifier les circuits imprimés du fichier « Cartes_KiCad_Atelier »" }
  ];
  const CARTES = {
    nano: { usage: "niveau « base » de la plupart des montages", nom: "Arduino Nano", prog: "aucun : câble USB seulement (la carte a son propre convertisseur USB)", cable: "câble USB de DONNÉES (mini-USB pour la Nano officielle, USB-C ou micro-USB pour beaucoup de clones) — les câbles « charge seule » ne marchent pas", pilote: "Nano officielle (puce FTDI) : rien à installer ; clone : CH340", carte: "Outils › Carte › Arduino AVR Boards › « Arduino Nano » ; Processeur : « ATmega328P », ou « ATmega328P (Old Bootloader) » si l'envoi échoue (beaucoup de clones)", cout: "0 € de logiciel ; câble ≈ 3 à 5 €",
      etapes: ["Installer Arduino IDE 2 (et le pilote CH340 pour un clone).", "Brancher la Nano SEULE au PC (hors de la carte, ou carte non alimentée par ailleurs).", "Outils › Carte : « Arduino Nano » ; Outils › Port : le port qui apparaît en branchant (COM3… sous Windows, /dev/ttyUSB0 sous Linux).", "Installer les bibliothèques listées par le montage (Outils › Gérer les bibliothèques).", "Copier le programme de l'appli dans un nouveau croquis, cliquer « Téléverser » (flèche →).", "Ouvrir le Moniteur série à 115200 bauds pour voir les messages de démarrage."],
      pannes: ["« avrdude: stk500_getsync() not in sync » : choisir « ATmega328P (Old Bootloader) ».", "Aucun port : câble de charge seule ou pilote CH340 absent.", "Rebrancher les modules une fois le programme envoyé si une broche D0/D1 est utilisée."],
      option: "Programmateur ISP (USBasp ≈ 5 €, ou une autre carte Arduino en « Arduino as ISP ») : seulement pour réinstaller le bootloader d'une carte « briquée » ou programmer un ATmega328P nu. Pas nécessaire pour les montages." },
    esp32: { usage: "niveaux Wi-Fi / téléphone de la plupart des montages", nom: "ESP32 DevKitC (38 broches)", prog: "aucun : câble USB seulement", cable: "câble micro-USB ou USB-C de DONNÉES selon la carte", pilote: "CP210x (DevKitC d'Espressif), CH340 ou CH9102 (clones) : regarder le nom de la puce près de la prise USB", carte: "Outils › Carte › esp32 › « ESP32 Dev Module » (paquet esp32 3.3.x)", cout: "0 € de logiciel ; câble ≈ 3 à 5 €",
      etapes: ["Installer Arduino IDE 2, ajouter l'URL des cartes ESP32 (Préférences) puis, dans le Gestionnaire de cartes, installer « esp32 » par Espressif en choisissant la dernière version 3.3.x dans la liste (ex. 3.3.12 ; pas une 4.x).", "Installer le pilote CP210x, CH340 ou CH9102 (nom de la puce près de la prise USB) si aucun port n'apparaît.", "Outils › Carte : « ESP32 Dev Module » ; Port : celui de la carte ; laisser les autres réglages par défaut.", "Installer les bibliothèques listées par le montage.", "Coller le programme, renseigner le nom et le mot de passe Wi-Fi en haut du programme si le montage en a besoin, puis « Téléverser ».", "Si l'envoi reste sur « Connecting…… » : maintenir le bouton BOOT de la carte jusqu'à ce que le pourcentage démarre.", "Moniteur série à 115200 bauds : l'adresse IP et les messages s'affichent."],
      pannes: ["« Failed to connect to ESP32 » : maintenir BOOT pendant « Connecting… », ou baisser Upload Speed à 115200.", "Redémarrages en boucle (« Brownout ») : alimentation USB trop faible, essayer un autre port ou câble.", "Erreur de compilation sur ledcAttach : le paquet esp32 est en 2.x, le mettre à jour en 3.3.x.", "Erreurs de compilation après une mise à jour du paquet esp32 en 4.x : revenir à la dernière 3.3.x (Gestionnaire de cartes › choisir la version › Installer)."],
      option: "Après le premier envoi par USB, certains programmes peuvent être mis à jour par Wi-Fi (OTA) si on l'ajoute ; pas indispensable." },
    esp32lp: { usage: "ruche, lampe solaire, boîte aux lettres (sur batterie)", nom: "FireBeetle 2 ESP32-E ou LOLIN D32 (basse consommation)", prog: "aucun : câble USB seulement", cable: "USB-C (FireBeetle 2) ou micro-USB (LOLIN D32), câble de données", pilote: "CH340 en général", carte: "« FireBeetle 2 ESP32-E » ou « LOLIN D32 » dans Outils › Carte › esp32 (sinon « ESP32 Dev Module » marche aussi)", cout: "0 € de logiciel ; câble ≈ 3 à 5 €",
      etapes: ["Même installation que l'ESP32 DevKitC (IDE + paquet esp32 3.3.x).", "Débrancher la batterie 18650 pendant le premier envoi (ou mettre l'interrupteur sur arrêt) pour éviter les surprises.", "Choisir la carte et le port, coller le programme, « Téléverser ».", "Les montages basse consommation dorment presque tout le temps : le port USB disparaît pendant le sommeil. Pour renvoyer un programme, appuyer sur RST juste avant de cliquer « Téléverser » (ou maintenir BOOT)."],
      pannes: ["Port introuvable alors que tout marchait : la carte est en sommeil profond, voir ci-dessus.", "Batterie qui se vide : vérifier que la LED d'alimentation a été désactivée/coupée comme indiqué dans le montage."],
      option: "" },
    ttgo: { usage: "ruche LoRa (2 cartes)", nom: "LilyGO TTGO LoRa32 T3 (ESP32 + radio LoRa)", prog: "aucun : câble USB seulement", cable: "micro-USB ou USB-C selon la version, câble de données", pilote: "CH9102 (pilote « CH343SER » de WCH) ou CP210x selon la série", carte: "Outils › Carte › esp32 › « TTGO LoRa32-OLED » (réglage de révision selon la carte) ; sinon « ESP32 Dev Module »", cout: "0 € de logiciel ; câble ≈ 3 à 5 €",
      etapes: ["Même installation que l'ESP32 DevKitC.", "TOUJOURS visser l'antenne 868 MHz avant de mettre sous tension (émettre sans antenne peut abîmer la radio).", "Choisir la carte et le port, installer la bibliothèque LoRa du montage, « Téléverser ».", "Programmer les DEUX cartes (émetteur au rucher, récepteur à la maison) avec leur programme respectif."],
      pannes: ["Pas de réception : même fréquence (868E6) et même « mot de synchro » des deux côtés, antennes vissées."],
      option: "" },
    espcam: { usage: "radar de vitesse (photo)", nom: "ESP32-CAM (AI-Thinker)", prog: "OUI : la carte n'a pas de prise USB. Le plus simple : la petite carte « ESP32-CAM-MB » (puce CH340, prise micro-USB, boutons RST et IO0), ou sa version « ESP32-CAM-NB » à prise USB-C, sur laquelle on enfiche l'ESP32-CAM ; souvent vendue avec. Autre solution : un adaptateur USB-série 3,3 V (FTDI FT232RL ou CP2102) + 4 fils.", cable: "micro-USB (carte MB) ou USB-C (carte NB), de données", pilote: "CH340 ou CH9102 selon la carte MB / NB (pilotes WCH)", carte: "Outils › Carte › esp32 › « AI Thinker ESP32-CAM »", cout: "carte ESP32-CAM-MB ou NB ≈ 2 à 6 € (souvent incluse) ; adaptateur USB-série 3,3 V ≈ 5 à 8 €",
      etapes: ["Même installation que l'ESP32 DevKitC (IDE + paquet esp32 3.3.x).", "Enficher l'ESP32-CAM sur la carte MB ou NB (antenne/caméra du côté opposé à la prise USB, broches bien alignées), brancher au PC.", "Outils › Carte : « AI Thinker ESP32-CAM » ; Port : celui de la carte MB / NB (CH340 ou CH9102).", "« Téléverser ». Si l'envoi reste sur « Connecting… » : maintenir IO0, appuyer brièvement sur RST, relâcher IO0.", "Une fois envoyé, appuyer sur RST pour démarrer le programme ; ouvrir le Moniteur série à 115200 bauds.", "Avec un adaptateur USB-série à la place : U0R ↔ TX, U0T ↔ RX, 5V et GND ; relier GPIO0 à GND pendant l'envoi, puis retirer ce fil et faire RST pour démarrer."],
      pannes: ["« Failed to write to target RAM » : baisser Upload Speed (Outils) à 115200.", "« Brownout detector was triggered » : alimentation trop faible, alimenter en 5 V 1 A (pas en 3,3 V).", "Pas de port : essayer la carte MB / NB seule (elle doit apparaître comme CH340 ou CH9102), sinon câble ou pilote."],
      option: "" }
  };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  function carteHTML(k, titre) {
    const c = CARTES[k]; if (!c) return "";
    return `<div class="panel" style="background:#fff"><h4 style="margin-top:0">${esc(titre || c.nom)}</h4><div class="tw"><table>
      <tr><th>Programmateur spécial ?</th><td>${esc(c.prog)}</td></tr><tr><th>Câble</th><td>${esc(c.cable)}</td></tr><tr><th>Pilote USB</th><td>${esc(c.pilote)}</td></tr><tr><th>Carte à choisir</th><td>${esc(c.carte)}</td></tr><tr><th>Coût</th><td>${esc(c.cout)}</td></tr></table></div>
      <p style="margin:8px 0 2px"><b>Pas à pas</b></p><ol>${c.etapes.map((x) => `<li>${esc(x)}</li>`).join("")}</ol>
      ${c.pannes.length ? `<p style="margin:8px 0 2px"><b>Si ça ne marche pas</b></p><ul>${c.pannes.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}${c.option ? `<p class="muted" style="font-size:13px">${esc(c.option)}</p>` : ""}</div>`;
  }
  function logicielsHTML() {
    return `<div class="tw"><table><tr><th>Logiciel</th><th>Prix</th><th>Où le trouver</th><th>À quoi il sert</th></tr>${LOGICIELS.map((l) => `<tr><td><b>${esc(l.nom)}</b></td><td>${esc(l.prix)}</td><td>${esc(l.ou)}</td><td>${esc(l.role)}</td></tr>`).join("")}</table></div>`;
  }
  // « Programmer pas à pas », en tête de la partie Programme de chaque montage : étapes numérotées propres au montage
  // (cartes, bibliothèques, Wi-Fi à renseigner, deuxième programme, vitesse du moniteur série)
  const ENVOI = {   // ce qui coince le plus souvent au moment de « Téléverser », carte par carte
    nano: "Si l'envoi échoue (« not in sync ») : Outils › Processeur › « ATmega328P (Old Bootloader) », puis recommencer.",
    esp32: "Si ça reste sur « Connecting… » : maintenir le bouton BOOT de la carte jusqu'à ce que le pourcentage démarre.",
    esp32lp: "Batterie débranchée pendant l'envoi. Si ça reste sur « Connecting… » : maintenir BOOT ; si la carte dort (plus de port), appuyer sur RST juste avant de cliquer.",
    ttgo: "Antenne vissée avant de brancher. Si ça reste sur « Connecting… » : maintenir le bouton BOOT jusqu'au pourcentage.",
    espcam: "Si ça reste sur « Connecting… » : maintenir IO0, appuyer brièvement sur RST, relâcher IO0. Une fois envoyé, appuyer sur RST pour démarrer."
  };
  // bibliothèques faciles à confondre dans le gestionnaire : ce qu'il faut prendre
  const NOTES_BIBLIO = { OneWire: "celui qui s'appelle exactement « OneWire », par Jim Studt, Tom Pollard… et Paul Stoffregen ; souvent proposé tout seul en installant DallasTemperature" };
  // bibliothèques : nom affiché dans le gestionnaire d'Arduino IDE (sans l'auteur) ; « A + B » = deux bibliothèques
  const ALIAS_LIB = { "Adafruit GFX": "Adafruit GFX Library" };
  function libsDe(...listes) {
    const out = [];
    listes.forEach((L) => (L || []).forEach((x) => { const t = String(x); if (/^carte\s/i.test(t)) return;
      t.split(/\s\+\s/).forEach((q) => { const nom = q.trim(), c0 = nom.split(" (")[0].trim(), cle = ALIAS_LIB[c0] || c0; if (cle && !out.some((y) => y.cle === cle)) out.push({ cle, nom: ALIAS_LIB[c0] ? cle : nom }); }); }));
    return out;
  }
  // o.inst : ce qui est déjà installé sur l'ordinateur ({ ide, esp32, ports: {nano, esp32…}, biblio: {nom: date} }) ;
  // o.avant : montages déjà programmés ([{ id, titre, cartes, biblio }]) ; sans o.inst, toutes les étapes sont montrées
  function pasApasHTML(o) {
    const ks = [...new Set(o.cartes || [])].filter((k) => CARTES[k]); if (!ks.length) return "";
    const esp = ks.some((k) => k !== "nano"), L = [], gras = (t) => `<b>${t}</b>`, I = o.inst || null;
    const note = (x) => NOTES_BIBLIO[String(x).split(" (")[0]] ? ` (${esc(NOTES_BIBLIO[String(x).split(" (")[0]])})` : "";
    const ports = (I && I.ports) || {}, libI = (I && I.biblio) || {};
    const okIDE = !!(I && I.ide), okESP = !esp || !!(I && I.esp32), okPort = ks.every((k) => ports[k]), toutOk = okIDE && okESP && okPort;
    const ck = (cle, txt) => I ? ` <label class="inst-ck noprint"><input type="checkbox" data-instk="${esc(cle)}"> ${esc(txt || "c'est fait")}</label>` : "";
    const nomsCartes = ks.map((k) => esc(CARTES[k].nom.split(" (")[0])).join(", ");
    // ---------- ce qui ne se fait qu'une fois par ordinateur ----------
    let unique = 0;
    if (I && toutOk) L.push({ deja: true, h: `✔ ${gras("Déjà installé sur ton ordinateur")} : Arduino IDE 2${esp ? ", cartes ESP32 3.3.x" : ""}, pilote USB (${nomsCartes}). Rien à refaire. <a href="#" data-inst="raz" class="noprint">Autre ordinateur ? Tout me remontrer</a>` });
    else {
      if (!okIDE) { L.push(`${gras("Télécharger le logiciel")} : Arduino IDE 2, gratuit, sur arduino.cc › Software (Windows, macOS ou Linux), puis l'installer.${ck("ide")}`); unique++; }
      else L.push({ deja: true, h: `✔ Arduino IDE 2 : déjà installé.` });
      if (esp && !okESP) {
        L.push(`${gras("Ajouter les cartes ESP32")} : Fichier › Préférences › « URL de gestionnaire de cartes supplémentaires » : coller <code>${esc(URL_ESP32)}</code> › OK.`);
        L.push(`${gras("Installer le paquet ESP32")} : Outils › Carte › Gestionnaire de cartes › chercher « esp32 » (Espressif Systems) › choisir la <b>dernière version 3.3.x</b> dans la liste (ex. 3.3.12 ; si une 4.x apparaît, ne pas la prendre) › Installer (quelques minutes).${ck("esp32")}`); unique += 2;
      } else if (esp) L.push({ deja: true, h: `✔ Cartes ESP32 (paquet esp32 3.3.x) : déjà installées.` });
    }
    L.push(`${gras("Brancher la carte")} avec un câble USB de données${ks.includes("espcam") ? " (ESP32-CAM enfichée sur sa carte ESP32-CAM-MB ou NB)" : ""}. Dans Outils › Port, un nouveau port doit apparaître (COM3, COM4…).${okPort ? "" : ` Sinon, installer le pilote : ${ks.map((k) => esc(CARTES[k].pilote)).join(" ; ")}.${ck("port:" + ks.join(","), "la carte apparaît")}`}`);
    L.push(`${gras("Choisir la carte")} : ${ks.map((k) => (ks.length > 1 ? esc(CARTES[k].nom) + " → " : "") + esc(CARTES[k].carte)).join(" ; ")}. Puis Outils › Port : celui qui est apparu.`);
    // ---------- bibliothèques : seulement celles qui manquent ----------
    const LB = libsDe(o.biblio, o.biblio2), dejaL = I ? LB.filter((x) => libI[x.cle]) : [], manq = I ? LB.filter((x) => !libI[x.cle]) : LB;
    if (!LB.length) L.push(`${gras("Bibliothèques")} : aucune à installer pour ce programme.`);
    else if (!manq.length) L.push({ deja: true, h: `✔ ${gras("Bibliothèques")} : toutes déjà installées (${dejaL.map((x) => esc(x.cle)).join(", ")}).` });
    else L.push(`${gras("Installer les bibliothèques")}${dejaL.length ? ` (déjà installées : ${dejaL.map((x) => esc(x.cle)).join(", ")} ✔)` : ""} : Outils › Gérer les bibliothèques, chercher puis « Installer », une par une : ${manq.map((x) => gras(esc(x.nom)) + note(x.nom) + (I ? ` <label class="inst-ck noprint"><input type="checkbox" data-instlib="${esc(x.cle)}"> installée</label>` : "")).join(", ")}. Quand il propose des dépendances : « Tout installer ». Une bibliothèque déjà installée affiche « INSTALLED » : rien à faire.`);
    if (o.reglages) L.push(`${gras("Régler le programme")} : vérifier les valeurs dans <a href="#" data-vreg>⚙️ Réglages du programme</a> (au-dessus de ces étapes)${o.appli ? " : alertes, envoi vers l'écran « Mes appareils »" : ""}… Le programme se met à jour tout seul : à faire <b>avant</b> de le copier.`);
    L.push(`${gras("Copier le programme")} : <button class="btn noprint" data-copprog="1" style="margin:4px 0;padding:6px 12px">📋 Copier le programme</button> puis, dans Arduino IDE : Fichier › Nouveau croquis, <b>Ctrl+A</b> puis <b>Ctrl+V</b> (le programme remplace l'exemple). Autre solution : « Télécharger le fichier .ino » (sous ces étapes) et l'ouvrir dans Arduino IDE.`);
    const wifi = Array.isArray(o.wifi) ? o.wifi : o.wifi ? ["WIFI_NOM", "WIFI_MDP"] : [];
    if (wifi.length) L.push((o.wifiChoisi ? `${gras("Wi-Fi")} : déjà réglé. Le nom et le mot de passe de ta box « ${esc(o.wifiChoisi.lieu)} »<span class="wf-ssid"> (${esc(o.wifiChoisi.ssid)})</span> sont écrits tout seuls dans le programme que tu copies ou télécharges : rien à taper. Une autre box : « 📶 Wi-Fi de la box », dans les réglages du programme.`
      : `${gras("Régler le Wi-Fi")} : en haut du programme, remplacer le nom et le mot de passe de l'exemple par ceux de ta box (<code>${esc(wifi[0])}</code>, <code>${esc(wifi[1] || "")}</code>), en gardant les guillemets.${o.wifiGere ? " Pour ne plus les retaper : <a href=\"#\" data-mwifi=\"ajout\">enregistre le Wi-Fi de ta box</a> une fois, l'appli l'écrira dans chaque programme copié." : " À retaper à chaque nouvelle copie du programme."}`) + `${o.ntfy ? (o.reglages ? " Alertes sur le téléphone : dans l'appli ntfy, s'abonner au « Sujet des alertes » des réglages (<code>NTFY_SUJET</code>)." : " Choisir aussi un nom de sujet à toi pour les alertes (<code>NTFY_SUJET</code>, à reprendre dans l'appli ntfy du téléphone).") : ""}`);
    if (o.ble) L.push(`${gras("Place pour le Bluetooth")} : le Bluetooth prend beaucoup de place dans la carte. Si « Vérifier » affiche <i>Sketch too big</i> (programme trop gros) : Outils › Partition Scheme › « Huge APP (3MB No OTA/1MB SPIFFS) », puis recommencer.`);
    L.push(`${gras("Téléverser")} : flèche → en haut à gauche, attendre « Téléversement terminé ». ${ks.map((k) => esc(ENVOI[k] || "")).join(" ")}`);
    L.push(`${gras("Vérifier")} : Outils › Moniteur série, régler ${o.vitesse ? `<b>${esc(o.vitesse)} bauds</b>` : "la vitesse indiquée dans <code>Serial.begin</code>"} en bas à droite : les messages du programme s'affichent${wifi.length ? " (dont l'adresse IP de la carte)" : ""}.`);
    if (o.deux) L.push(`${gras("Deuxième carte")} : brancher l'autre carte et refaire les étapes « Brancher la carte » à « Vérifier » avec le programme « ${esc(o.titre2 || "Programme 2")} » <button class="btn sec noprint" data-copprog="2" style="margin:4px 0;padding:6px 12px">📋 Copier le programme 2</button>${(o.biblio2 || []).length ? ` (bibliothèques : ${o.biblio2.map((x) => gras(esc(x))).join(", ")})` : ""}.`);
    // ---------- montages déjà programmés : confirmer d'un clic ce qui est installé ----------
    let conf = "";
    if (I && !toutOk && !o.instNon) {
      const av = (o.avant || []).filter((a) => a.id !== o.courant), libsAv = libsDe(...av.map((a) => a.biblio)).map((x) => x.cle).filter((c) => LB.some((y) => y.cle === c) && !libI[c]);
      const avEsp = av.some((a) => (a.cartes || []).some((k) => k !== "nano"));
      if (av.length) conf = `<div class="inst-conf noprint"><b>Déjà dans tes montages : ${esc(av.slice(0, 3).map((a) => "« " + a.titre + " »").join(", "))}${av.length > 3 ? "…" : ""}.</b> Si tu l'as programmé sur cet ordinateur, Arduino IDE${avEsp ? ", les cartes ESP32" : ""} et le pilote USB y sont déjà installés${libsAv.length ? `, ainsi que ${libsAv.length > 1 ? "les bibliothèques" : "la bibliothèque"} ${esc(libsAv.join(", "))} (aussi utile${libsAv.length > 1 ? "s" : ""} ici)` : ""} : pas besoin de les réinstaller. Tu confirmes ?<div class="btns" style="margin-top:6px"><button class="btn" data-inst="avant">✔ Oui, c'est installé</button><button class="btn sec" data-inst="non">Non (autre ordinateur…)</button></div></div>`;
      else conf = `<div class="inst-conf noprint">Tu as déjà programmé une carte${esp ? " ESP32" : ""} sur cet ordinateur ? <button class="btn sec" data-inst="tout" style="margin:4px 0;padding:6px 12px">✔ Arduino IDE${esp ? " et les cartes ESP32" : ""} sont déjà installés</button> <span class="muted" style="font-size:13px">(les étapes déjà faites disparaissent ; les bibliothèques se cochent une par une)</span></div>`;
    }
    let n = 0; const items = L.map((x) => typeof x === "object" ? `<li class="deja" style="margin:6px 0;list-style:none;margin-left:-18px">${x.h}</li>` : `<li value="${++n}" style="margin:6px 0">${x}</li>`);
    return `<div class="note prog-pas"><b style="font-size:16px">Programmer pas à pas</b> <span class="muted" style="font-size:13px">(sur un ordinateur${unique === 1 ? " ; l'étape 1 ne se fait qu'une fois" : unique === 2 ? " ; les étapes 1 et 2 ne se font qu'une fois" : unique ? ` ; les étapes 1 à ${unique} ne se font qu'une fois` : ""})</span>${conf}
      <ol style="margin:8px 0 0;padding-left:22px">${items.join("")}</ol>
      <p class="muted" style="font-size:13px;margin:8px 0 0">Ça coince ? Bouton « Programmer la carte » en haut de la fiche : pannes courantes et solutions.</p></div>`;
  }
  // cartes programmables d'un montage (blocs du kit)
  function cartesDe(B) {
    const vus = []; (B && B.blocs || []).forEach((b) => { if (CARTES[b.k] && !vus.some((v) => v.k === b.k)) vus.push({ k: b.k, titre: b.titre }); });
    return vus;
  }
  G.PROG = { CARTES, LOGICIELS, URL_ESP32, carteHTML, logicielsHTML, cartesDe, pasApasHTML, ENVOI, libsDe };
})(typeof window !== "undefined" ? window : globalThis);
