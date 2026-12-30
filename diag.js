/* Dépanneur électronique (9.48) : on colle un message d'Arduino IDE (compilation, téléversement, installation),
   du moniteur série ou de la page d'un appareil ; l'appli dit ce qu'il veut dire et quoi faire, pas à pas, pour un débutant.
   Tout se passe dans l'appli, sans internet. Seul le bouton « Demander à l'IA » envoie quelque chose, et alors sans aucun
   secret (Wi-Fi, noms secrets, adresses du réseau, nom d'utilisateur de l'ordinateur : retirés par masque() avant l'envoi).
   Écrit pour Arduino IDE 2 (en français ou en anglais), le paquet esp32 3.3.x d'Espressif et « Arduino AVR Boards » (Nano). */
(function (G) {
  "use strict";
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const nb = (s) => Number(String(s == null ? "" : s).replace(/[^\d]/g, "")) || 0;
  const URL_ESP32 = "https://espressif.github.io/arduino-esp32/package_esp32_index.json";
  // taille lisible : 1 043 233 octets → « 1 019 Ko (1,0 Mo) »
  const ko = (n) => { const k = Math.round(n / 1024), s = String(k).replace(/\B(?=(\d{3})+(?!\d))/g, " "); return k >= 1000 ? `${s} Ko (${(n / 1048576).toFixed(2).replace(".", ",")} Mo)` : `${s} Ko`; };
  const gras = (t) => `<b>${t}</b>`;

  // fichiers qui n'existent qu'avec le paquet des cartes ESP32 (ou seulement pour les cartes Arduino AVR)
  const ESP_SEUL = ["WiFi.h", "WebServer.h", "ESPmDNS.h", "HTTPClient.h", "WiFiClientSecure.h", "WiFiClient.h", "Preferences.h", "Update.h", "BLEDevice.h", "BLEServer.h", "BLEUtils.h", "BLE2902.h", "esp_camera.h", "SD_MMC.h", "esp_sleep.h", "esp_wifi.h", "esp_task_wdt.h", "esp_system.h", "esp_now.h"];
  const AVR_SEUL = ["avr/wdt.h", "avr/sleep.h", "avr/power.h", "avr/interrupt.h", "SoftwareSerial.h"];
  // bibliothèques des programmes de l'appli : fichier → nom exact dans le gestionnaire de bibliothèques d'Arduino IDE
  const BUSIO = { nom: "Adafruit BusIO", auteur: "Adafruit", chercher: "Adafruit BusIO", note: "bibliothèque « de service » des autres bibliothèques Adafruit" };
  const LIBS = {
    "OneWire.h": { nom: "OneWire", auteur: "Jim Studt, Tom Pollard… Paul Stoffregen", chercher: "OneWire", note: "celle qui s'appelle exactement « OneWire » ; souvent proposée toute seule en installant DallasTemperature" },
    "DallasTemperature.h": { nom: "DallasTemperature", auteur: "Miles Burton", chercher: "DallasTemperature", note: "« Tout installer » ajoute OneWire" },
    "Adafruit_SSD1306.h": { nom: "Adafruit SSD1306", auteur: "Adafruit", chercher: "SSD1306", note: "« Tout installer » ajoute Adafruit GFX Library et Adafruit BusIO" },
    "Adafruit_GFX.h": { nom: "Adafruit GFX Library", auteur: "Adafruit", chercher: "Adafruit GFX" },
    "Adafruit_I2CDevice.h": BUSIO, "Adafruit_SPIDevice.h": BUSIO, "Adafruit_BusIO_Register.h": BUSIO,
    "Adafruit_Sensor.h": { nom: "Adafruit Unified Sensor", auteur: "Adafruit", chercher: "Adafruit Unified Sensor" },
    "Adafruit_BME280.h": { nom: "Adafruit BME280 Library", auteur: "Adafruit", chercher: "BME280", note: "« Tout installer » ajoute Adafruit Unified Sensor et Adafruit BusIO" },
    "Adafruit_ADS1X15.h": { nom: "Adafruit ADS1X15", auteur: "Adafruit", chercher: "ADS1X15" },
    "Adafruit_MAX31865.h": { nom: "Adafruit MAX31865 library", auteur: "Adafruit", chercher: "MAX31865" },
    "Adafruit_NeoPixel.h": { nom: "Adafruit NeoPixel", auteur: "Adafruit", chercher: "NeoPixel" },
    "HX711.h": { nom: "HX711 Arduino Library", auteur: "Bogdan Necula", chercher: "HX711", note: "celle de Bogdan Necula, pas une autre « HX711 »" },
    "VL53L0X.h": { nom: "VL53L0X", auteur: "Pololu", chercher: "VL53L0X", note: "celle de Pololu (l'« Adafruit_VL53L0X » ne s'utilise pas pareil)" },
    "RTClib.h": { nom: "RTClib", auteur: "Adafruit", chercher: "RTClib" },
    "INA226.h": { nom: "INA226", auteur: "Rob Tillaart", chercher: "INA226", note: "celle de Rob Tillaart" },
    "DHT.h": { nom: "DHT sensor library", auteur: "Adafruit", chercher: "DHT sensor", note: "« Tout installer » ajoute Adafruit Unified Sensor" },
    "PZEM004Tv30.h": { nom: "PZEM004Tv30", auteur: "Jakub Mandula", chercher: "PZEM004Tv30" },
    "max6675.h": { nom: "MAX6675 library", auteur: "Adafruit", chercher: "MAX6675" },
    "LoRa.h": { nom: "LoRa", auteur: "Sandeep Mistry", chercher: "LoRa", note: "celle de Sandeep Mistry" },
    "Servo.h": { nom: "Servo", auteur: "Arduino", chercher: "Servo", note: "pour la Nano ; souvent déjà installée" }
  };
  // cartes : comment la choisir dans Arduino IDE (textes de prog.js quand il est là, pour dire partout la même chose)
  const CARTE_MENU = { esp32: "Outils › Carte › esp32 › « ESP32 Dev Module »", espcam: "Outils › Carte › esp32 › « AI Thinker ESP32-CAM »", esp32lp: "Outils › Carte › esp32 › « FireBeetle 2 ESP32-E » ou « LOLIN D32 » (« ESP32 Dev Module » marche aussi)", ttgo: "Outils › Carte › esp32 › « TTGO LoRa32-OLED »", nano: "Outils › Carte › Arduino AVR Boards › « Arduino Nano »" };
  const carteTxt = (k) => (G.PROG && G.PROG.CARTES && G.PROG.CARTES[k] ? G.PROG.CARTES[k].carte : CARTE_MENU[k] || CARTE_MENU.esp32);
  const cartesCtx = (ctx) => (ctx && Array.isArray(ctx.cartes) ? ctx.cartes : []);
  const espCtx = (ctx) => cartesCtx(ctx).filter((k) => k !== "nano");
  const vitesse = (ctx) => (ctx && ctx.vitesse) || "115200";
  // schémas de partition des cartes ESP32 de 4 Mo, reconnus à la place maximale annoncée par Arduino IDE
  const SCHEMAS = {
    1310720: { nom: "Default 4MB with spiffs (1.2MB APP/1.5MB SPIFFS)", ota: true },
    1966080: { nom: "Minimal SPIFFS (1.9MB APP with OTA/190KB SPIFFS)", ota: true },
    2097152: { nom: "No OTA (2MB APP/2MB SPIFFS)", ota: false },
    3145728: { nom: "Huge APP (3MB No OTA/1MB SPIFFS)", ota: false },
    1048576: { nom: "No OTA (1MB APP/3MB SPIFFS)", ota: false }
  };

  // ---------- lecture du message : ce qu'on peut en tirer avant les règles ----------
  function lire(texte) {
    const t = String(texte || "").replace(/\r\n?/g, "\n");
    const I = { t, avr: false, esp: false, espArduino: false, version: "", vmaj: 0, prog: null, ram: null, manque: [], gcc: null, resets: 0 };
    I.espArduino = /packages[\\\/]+arduino[\\\/]+hardware[\\\/]+esp32|arduino:esp32:/i.test(t);
    I.avr = /avr-g\+\+|avr-gcc|-mmcu=atmega|[\\\/]hardware[\\\/]+avr[\\\/]|arduino:avr:|avrdude/i.test(t);
    I.esp = /xtensa-esp|packages[\\\/]+esp32[\\\/]+hardware|esp32:esp32:|esptool|ESP32-D0WD|ets Jun\s+8 2016/i.test(t) || I.espArduino;
    const v = t.match(/packages[\\\/]+esp32[\\\/]+hardware[\\\/]+esp32[\\\/]+(\d+)\.(\d+)\.(\d+)/i);
    if (v) { I.version = `${v[1]}.${v[2]}.${v[3]}`; I.vmaj = Number(v[1]); }
    const mP = t.match(/Sketch uses\s+(\d[\d\s.,\u00a0\u202f]*?)\s*bytes\s*\((\d+)\s*%\)[^\n]*?Maximum is\s+(\d[\d\s.,\u00a0\u202f]*?)\s*bytes/i)
      || t.match(/croquis utilise\s+(\d[\d\s.,\u00a0\u202f]*?)\s*octets\s*\((\d+)\s*%\)[^\n]*?maximum est de\s+(\d[\d\s.,\u00a0\u202f]*?)\s*octets/i);
    if (mP) I.prog = { n: nb(mP[1]), pct: Number(mP[2]), max: nb(mP[3]) };
    const mR = t.match(/Global variables use\s+(\d[\d\s.,\u00a0\u202f]*?)\s*bytes\s*\((\d+)\s*%\)[^\n]*?Maximum is\s+(\d[\d\s.,\u00a0\u202f]*?)\s*bytes/i)
      || t.match(/variables globales utilisent\s+(\d[\d\s.,\u00a0\u202f]*?)\s*octets\s*\((\d+)\s*%\)[^\n]*?maximum est de\s+(\d[\d\s.,\u00a0\u202f]*?)\s*octets/i);
    if (mR) I.ram = { n: nb(mR[1]), pct: Number(mR[2]), max: nb(mR[3]) };
    if (I.prog && !I.avr && !I.esp) { if (I.prog.max <= 32768) I.avr = true; else I.esp = true; }
    const vus = new Set();
    t.replace(/(?:fatal error|erreur fatale)\s*:\s*([\w\/.+-]+?\.h(?:pp)?)\s*:\s*(?:No such file or directory|Aucun fichier ou dossier de ce type)/gi, (m, h) => { vus.add(h); return m; });
    t.replace(/Alternatives for ([\w\/.+-]+?\.h(?:pp)?)\s*:\s*\[\s*\]/g, (m, h) => { vus.add(h); return m; });
    I.manque = [...vus];
    const g = t.match(/^(?:.*?[\\\/])?([^\\\/\n:]+\.(?:ino|cpp|c|h))\s*:\s*(\d+)\s*:(?:\s*(\d+)\s*:)?\s*(?:fatal\s+)?error\s*:\s*(.+)$/im);
    if (g) I.gcc = { fichier: g[1], ligne: Number(g[2]), msg: g[4].trim() };
    I.resets = Math.max((t.match(/rst:0x[0-9a-f]+\s*\(/gi) || []).length, (t.match(/ets Jun\s+8 2016/gi) || []).length);
    return I;
  }
  // première ligne du message qui correspond (montrée sous l'explication : « passage reconnu »)
  function ligne(t, re) { const L = t.split("\n"); for (const l of L) if (re.test(l)) return l.trim().slice(0, 300); return ""; }

  // ---------- étapes reprises par plusieurs explications ----------
  const ETAPE_PAQUET = `Pas de menu « esp32 » ? Le paquet des cartes ESP32 n'est pas installé : Fichier › Préférences › « URL de gestionnaire de cartes supplémentaires » : colle <code>${esc(URL_ESP32)}</code> › OK, puis Outils › Carte › Gestionnaire de cartes › cherche « esp32 » (Espressif Systems) › choisis la <b>dernière version 3.3.x</b> › Installer (quelques minutes).`;
  const ETAPE_PORT = "Outils › Port : débranche puis rebranche la carte en regardant la liste ; le port qui apparaît est le bon (COM3, COM4… sous Windows).";
  const ETAPE_RECOPIE = "Recopie tout le programme avec le bouton <b>📋 Copier</b> de l'appli, puis dans Arduino IDE : clique dans le texte, <b>Ctrl+A</b> (tout sélectionner) puis <b>Ctrl+V</b> : rien de l'ancien texte ne doit rester.";
  const ETAPE_MESWIFI = `Pour ne plus rien taper : enregistre ta box une fois dans <a href="#" data-mwifi="liste">📶 Mes Wi-Fi</a> ; l'appli écrit son nom et son mot de passe dans le programme copié, sans faute de frappe, caractères spéciaux compris.`;
  const etapeSecours = (ctx) => ctx && ctx.pageWifi && ctx.pageWifi.secours ? `Sans box, l'appareil ouvre son réseau de secours ${gras(esc(ctx.pageWifi.secours))} (mot de passe ${gras(esc(ctx.pageWifi.mdp || ""))}) : connecte ton téléphone dessus, ouvre <code>http://192.168.4.1/wifi</code> et choisis ta box dans la liste.` : "Montage avec page « Wi-Fi de l'appareil » : sans box, il ouvre son réseau de secours (nom et mot de passe dans les réglages du montage) ; connecte ton téléphone dessus et ouvre <code>http://192.168.4.1/wifi</code> pour choisir ta box.";
  // envoi vers une ESP32 qui ne répond pas : la méthode dépend de la carte
  function etapesBoot(ctx) {
    const ks = cartesCtx(ctx), cam = ks.includes("espcam"), autre = !ks.length || ks.some((k) => k !== "espcam" && k !== "nano");
    const L = [];
    if (autre) L.push("Clique → Téléverser ; quand « Connecting…… » apparaît en bas, appuie sur le bouton <b>BOOT</b> de la carte et <b>garde-le appuyé</b>.", "Relâche-le quand le pourcentage démarre (« Writing at … (10 %) »).");
    if (cam) L.push("ESP32-CAM sur sa carte ESP32-CAM-MB (ou NB) : garde le bouton <b>IO0</b> appuyé, appuie brièvement sur <b>RST</b>, relâche IO0, puis clique → Téléverser. Avec un adaptateur USB-série : GPIO0 relié à GND avant de brancher, fil retiré après l'envoi.");
    if (ks.includes("esp32lp")) L.push("Carte sur batterie : débranche la batterie ; si la carte dort (le port disparaît), appuie sur RST juste avant de cliquer → Téléverser.");
    L.push("Toujours rien : Outils › Upload Speed › <b>115200</b>, puis recommence.");
    L.push("Programme la carte seule (débranchée du montage) : un fil sur GPIO 0, 2, 12 ou 15 peut l'empêcher de passer en mode programmation. Essaie aussi un autre câble USB de données et un autre port de l'ordinateur.");
    return L;
  }

  // ---------- les explications ----------
  // chaque règle lit le message (I) et le montage (ctx) et renvoie une explication, une liste, ou rien
  const R = (id, cat, niveau, titre, texte, etapes, extrait) => ({ id, cat, niveau, titre, texte, etapes: etapes || [], extrait: extrait || "" });
  const REGLES = [
    // ----- installation -----
    function install(I) {
      const re = /Failed to install (?:platform|library)|[ÉE]chec de l.installation|Error during download|context deadline exceeded|Client\.Timeout|fetched archive size differs|archive hash differs|testing local archive integrity|connection reset by peer|i\/o timeout|Error installing/i;
      if (!re.test(I.t)) return null;
      const lib = /library|biblioth/i.test(ligne(I.t, re));
      return R("install", "install", "erreur", lib ? "Installation d'une bibliothèque coupée" : "Installation coupée (paquet de cartes ou bibliothèque)",
        "Arduino IDE n'a pas pu finir un téléchargement : le paquet esp32 pèse plusieurs centaines de mégaoctets et l'installation abandonne si internet est lent ou coupé un instant. Rien n'est cassé : on recommence proprement.",
        ["Ferme Arduino IDE.",
          "Vide le dossier des téléchargements à moitié faits : touche Windows + R, tape <code>%LOCALAPPDATA%\\Arduino15\\staging</code> puis Entrée, et supprime ce qu'il contient (Mac : <code>~/Library/Arduino15/staging</code> ; Linux : <code>~/.arduino15/staging</code>).",
          "Donne-lui plus de temps : touche Windows + R, tape <code>%USERPROFILE%\\.arduinoIDE</code> puis Entrée, ouvre <b>arduino-cli.yaml</b> avec le Bloc-notes et ajoute à la fin les deux lignes <code>network:</code> et <code>&nbsp;&nbsp;connection_timeout: 600s</code> (deux espaces au début de la 2e). S'il y a déjà une ligne <code>network:</code>, ajoute seulement la 2e juste en dessous. Enregistre.",
          lib ? "Rouvre Arduino IDE et réinstalle la bibliothèque (Outils › Gérer les bibliothèques)." : "Rouvre Arduino IDE et relance l'installation : Outils › Carte › Gestionnaire de cartes › « esp32 » › dernière 3.3.x › Installer. Laisse l'ordinateur allumé jusqu'au bout (5 à 15 minutes).",
          "Encore en échec : essaie une autre connexion internet (par exemple le partage de connexion du téléphone)."], ligne(I.t, re));
    },
    // ----- mauvaise carte, mauvais paquet, paquet trop ancien -----
    function paquetArduino(I) {
      if (!I.espArduino && !/No DFU capable USB device/i.test(I.t)) return null;
      return R("paquet_arduino", "carte", "erreur", "Mauvais paquet de cartes : « Arduino ESP32 Boards » au lieu de « esp32 » d'Espressif",
        "Le paquet « Arduino ESP32 Boards » ne sert qu'à la carte Arduino Nano ESP32. Les cartes ESP32 des montages (DevKitC, ESP32-CAM…) demandent le paquet « esp32 » d'Espressif Systems.",
        [ETAPE_PAQUET, "Puis choisis la carte dans ce paquet-là : Outils › Carte › <b>esp32</b> › « ESP32 Dev Module » (le menu « Arduino ESP32 Boards » propose aussi des cartes : ce ne sont pas les bonnes).", ETAPE_PORT + " Puis recommence."],
        ligne(I.t, /arduino[\\\/]+hardware[\\\/]+esp32|arduino:esp32|No DFU/i));
    },
    function carteEsp32(I, ctx) {
      const h = I.manque.find((x) => ESP_SEUL.includes(x)), err = /This code is intended to run on the ESP32 platform|Please check your Tools->Board setting/i.test(I.t);
      if (!h && !err) return null;
      const ks = espCtx(ctx), k = h === "esp_camera.h" || h === "SD_MMC.h" ? "espcam" : ks[0] || "esp32";
      const L = [`${esc(carteTxt(k))}.`, ETAPE_PAQUET, ETAPE_PORT + " Puis recommence (✓ Vérifier, puis → Téléverser)."];
      if (cartesCtx(ctx).includes("nano")) L.push("Tu n'as qu'une Arduino Nano ? Choisis dans les réglages du montage le niveau prévu pour la Nano, puis recopie son programme.");
      return R("carte_esp32", "carte", "erreur", "Mauvaise carte choisie : ce programme est pour une ESP32",
        (h ? `Il manque <code>${esc(h)}</code> : ce fichier fait partie du paquet des cartes ESP32. Il manque quand Arduino IDE est réglé sur une autre carte (souvent « Arduino Nano » ou « Arduino Uno »).` : "Une bibliothèque du programme signale qu'il faut une carte ESP32.") + (I.avr ? " Le message montre d'ailleurs que la carte choisie est une carte Arduino AVR." : ""),
        L, h ? ligne(I.t, new RegExp(h.replace(/[.\/]/g, "\\$&"))) : ligne(I.t, /ESP32 platform|Tools->Board/i));
    },
    function carteNano(I, ctx) {
      const h = I.manque.find((x) => AVR_SEUL.includes(x)), servo = /only supports boards with an? AVR/i.test(I.t);
      if (!h && !servo) return null;
      const L = [`${esc(carteTxt("nano"))}.`, "Outils › Processor : « ATmega328P » (si l'envoi échoue ensuite : « ATmega328P (Old Bootloader) »).", ETAPE_PORT + " Puis recommence."];
      if (espCtx(ctx).length) L.push("Tu as une ESP32 et pas de Nano ? Choisis dans les réglages du montage un niveau prévu pour l'ESP32, puis recopie son programme.");
      return R("carte_nano", "carte", "erreur", "Mauvaise carte choisie : ce programme est pour une Arduino Nano",
        h ? `<code>${esc(h)}</code> n'existe que pour les cartes Arduino AVR (Nano, Uno) : Arduino IDE est réglé sur une carte ESP32.` : "La bibliothèque Servo d'Arduino ne marche que sur les cartes AVR (Nano, Uno) : la carte choisie dans Arduino IDE est une ESP32.",
        L, h ? ligne(I.t, new RegExp(h.replace(/[.\/]/g, "\\$&"))) : ligne(I.t, /only supports boards/i));
    },
    function coeur(I) {
      const api = I.t.match(/'(ledcAttach|ledcAttachChannel|ledcDetach|ledcOutputInvert|ledcFade|rgbLedWrite|esp_task_wdt_config_t)' (?:was not declared|has not been declared|does not name a type)|conversion from 'std::(?:__cxx11::)?string'[^\n]*to non-scalar type 'String'|'ARDUINO_EVENT_WIFI_\w+' was not declared|timerBegin[^\n]*too (?:many|few) arguments/);
      const erreur = /error\s*:|Compilation error|Erreur de compilation|exit status [1-9]/i.test(I.t);
      if (I.vmaj && I.vmaj < 3 || api && !(I.vmaj >= 3)) {
        return R("coeur_ancien", "carte", api || erreur ? "erreur" : "attention", I.version ? `Paquet esp32 trop ancien (version ${esc(I.version)})` : "Paquet esp32 probablement trop ancien (2.x)",
          "Les programmes de l'appli sont écrits pour le paquet esp32 3.3.x. Avec une version 2.x ou plus ancienne, des fonctions n'existent pas encore (ex. <code>ledcAttach</code>) ou ont changé, et la compilation échoue.",
          ["Outils › Carte › Gestionnaire de cartes, cherche « esp32 » (Espressif Systems).", "Dans la liste des versions, choisis la <b>dernière 3.3.x</b> (ex. 3.3.12), puis « Installer » : elle remplace l'ancienne.", "Recommence « Vérifier » (✓ en haut à gauche)."],
          api ? api[0] : ligne(I.t, /hardware[\\\/]+esp32[\\\/]+\d/i));
      }
      if (I.vmaj >= 4 && erreur) return R("coeur_4", "carte", "erreur", `Paquet esp32 ${esc(I.version)} : trop récent pour ces programmes`,
        "Les programmes de l'appli sont vérifiés avec le paquet esp32 3.3.x ; une version 4.x change des fonctions.",
        ["Outils › Carte › Gestionnaire de cartes › « esp32 » : choisis la <b>dernière 3.3.x</b> dans la liste des versions › Installer (elle remplace la 4.x).", "Recommence « Vérifier »."], ligne(I.t, /hardware[\\\/]+esp32[\\\/]+4\./i));
      return null;
    },
    function puceAutre(I) {
      const m = I.t.match(/This chip is (ESP32-?[A-Z0-9]+), not (ESP32[-A-Z0-9]*)/i);
      if (!m) return null;
      const chip = m[1].toUpperCase().replace(/^ESP32(?!-)/, "ESP32-"), menu = { "ESP32-S3": "ESP32S3 Dev Module", "ESP32-S2": "ESP32S2 Dev Module", "ESP32-C3": "ESP32C3 Dev Module", "ESP32-C6": "ESP32C6 Dev Module", "ESP32-H2": "ESP32H2 Dev Module" }[chip];
      return R("puce_autre", "carte", "erreur", `Ta carte est une ${esc(chip)}, pas une ESP32 « classique »`,
        `L'envoi a reconnu une ${esc(chip)}. Les montages de l'appli sont prévus pour l'ESP32 classique (module ESP32-WROOM-32, carte DevKitC) : sur une ${esc(chip)}, plusieurs broches n'existent pas ou servent à autre chose, et le câblage ne correspondrait pas.`,
        ["Le plus sûr : une carte <b>ESP32 DevKitC (ESP32-WROOM-32)</b>, comme dans la liste de courses du montage.", `Pour un essai quand même : Outils › Carte › esp32 › « ${esc(menu || chip + " Dev Module")} », en sachant que les broches du montage seront à adapter.`], m[0]);
    },
    // ----- bibliothèques -----
    function biblioManque(I, ctx) {
      const hs = I.manque.filter((h) => !ESP_SEUL.includes(h) && !AVR_SEUL.includes(h));
      if (!hs.length) return null;
      const connues = [], vues = new Set(), inconnues = [];
      hs.forEach((h) => { const L = LIBS[h] || LIBS[h.split("/").pop()]; if (L) { if (!vues.has(L.nom)) { vues.add(L.nom); connues.push(L); } } else inconnues.push(h); });
      const n = connues.length + inconnues.length;
      const titre = n > 1 ? `Il manque ${n} bibliothèques` : connues.length ? `Il manque la bibliothèque « ${esc(connues[0].nom)} »` : `Il manque le fichier ${esc(inconnues[0])}`;
      const L = ["Outils › <b>Gérer les bibliothèques…</b> (Ctrl+Maj+I) : la liste s'ouvre à gauche."];
      connues.forEach((b) => L.push(`Tape « ${esc(b.chercher)} » dans la case de recherche, puis sur ${gras("« " + esc(b.nom) + " »")} (${esc(b.auteur)}) clique <b>INSTALLER</b>${b.note ? ` — ${esc(b.note)}` : ""}.`));
      inconnues.forEach((h) => L.push(`<code>${esc(h)}</code> : cherche « ${esc(h.replace(/\.h(pp)?$/, "").split("/").pop())} » dans la case de recherche et installe la bibliothèque qui porte ce nom.`));
      L.push("S'il propose d'installer aussi des dépendances : <b>TOUT INSTALLER</b>.", "Recommence « Vérifier » (✓ en haut à gauche) : s'il manque encore quelque chose, colle le nouveau message ici.");
      const LB = ctx && G.PROG && G.PROG.libsDe ? G.PROG.libsDe(ctx.biblio, ctx.biblio2) : [];
      if (LB.length) L.push(`Pour ce montage, il faut en tout : ${LB.map((x) => gras(esc(x.nom))).join(", ")}.`);
      return R("biblio_manque", "biblio", "erreur", titre,
        `Le programme utilise ${hs.map((h) => `<code>${esc(h)}</code>`).join(", ")}, qui vient d'une bibliothèque à installer une fois dans Arduino IDE.`,
        L, ligne(I.t, new RegExp(hs[0].replace(/[.\/+]/g, "\\$&"))));
    },
    function biblioDouble(I) {
      const re = /Multiple libraries were found for|Plusieurs biblioth[eè]ques (?:ont été )?trouv[ée]es pour/i;
      if (!re.test(I.t)) return null;
      return R("biblio_double", "biblio", "info", "« Plusieurs bibliothèques trouvées » : ce n'est pas une erreur",
        "Arduino IDE a trouvé deux bibliothèques du même nom et dit laquelle il utilise (ligne « Used: » ou « Utilisé : »). Tant que la compilation va au bout, il n'y a rien à faire.",
        ["Si une erreur suit et que la bibliothèque « Utilisé » est dans <code>Documents\\Arduino\\libraries</code> alors que c'est une bibliothèque de la carte (WiFi, WebServer, SD…), déplace ce dossier hors de « libraries » et recommence."], ligne(I.t, re));
    },
    function archi(I) {
      const re = /claims to run on [\w, ]+ architecture|pr[ée]tend (?:fonctionner|être compatible)/i;
      if (!re.test(I.t)) return null;
      return R("biblio_archi", "biblio", "info", "Avertissement : une bibliothèque n'est pas prévue pour cette carte",
        "C'est un avertissement, pas une erreur : beaucoup de bibliothèques marchent quand même. Si la compilation va au bout, ignore-le.",
        ["Si la compilation échoue : vérifie que la carte choisie (Outils › Carte) est bien celle du montage."], ligne(I.t, re));
    },
    function membre(I) {
      const m = I.t.match(/'class (\w+)' has no member named '(\w+)'|no matching function for call to '(\w+)::(\w+)/);
      if (!m) return null;
      return R("biblio_version", "biblio", "erreur", "Une bibliothèque n'a pas la version attendue",
        `<code>${esc(m[1] || m[3])}</code> ne connaît pas <code>${esc(m[2] || m[4])}</code> : la bibliothèque installée (ou le paquet de cartes) n'a pas la même version que celle pour laquelle le programme est écrit.`,
        ["Outils › Gérer les bibliothèques : en haut, choisis « Type : Peut être mis à jour » (ou « Updatable ») et mets tout à jour.", "Paquet esp32 : la dernière 3.3.x (Outils › Carte › Gestionnaire de cartes).", "Vérifie que c'est la bonne bibliothèque (même nom et même auteur que dans la liste du montage).", "Recommence « Vérifier »."], m[0]);
    },
    // ----- programme copié, collé ou modifié -----
    function stray(I) {
      const re = /stray '(?:\\\d{3}|\\u[0-9a-f]{4}|[^']{1,3})' in program/i;
      if (!re.test(I.t)) return null;
      return R("caracteres", "prog", "erreur", "Des caractères spéciaux se sont glissés dans le programme",
        "« stray '\\302' » (ou \\342, \\240…) : le programme contient des caractères invisibles ou typographiques (espace insécable, guillemets “ ”, tiret –), venus d'un copier-coller depuis une page web, un PDF ou un traitement de texte.",
        [ETAPE_RECOPIE, "Autre solution : « Télécharger le fichier .ino » sous le programme, puis l'ouvrir dans Arduino IDE (Fichier › Ouvrir…).", "Si tu as tapé une valeur toi-même : à la ligne indiquée dans le message, retape les guillemets au clavier (\") et les espaces."], ligne(I.t, re));
    },
    function guillemet(I, ctx) {
      const re = /missing terminating ["'] character/i;
      if (!re.test(I.t)) return null;
      const L = ["Va à la ligne indiquée dans le message (le nombre après le nom du fichier, par exemple <code>:12:</code>).", "La valeur doit être entre deux guillemets droits, avec le point-virgule à la fin : <code>const char* WIFI_MDP = \"tonmotdepasse\";</code>", "Si ton mot de passe contient un guillemet \" ou une barre \\, écris-les <code>\\\"</code> et <code>\\\\</code>."];
      if (!ctx || ctx.wifiGere !== false) L.push(ETAPE_MESWIFI);
      return R("guillemet", "prog", "erreur", "Guillemet oublié dans le programme",
        "« missing terminating \" character » : un texte entre guillemets n'est pas refermé, presque toujours à la ligne qu'on a modifiée à la main (nom ou mot de passe du Wi-Fi, sujet des alertes…).", L, ligne(I.t, re));
    },
    function redef(I) {
      const re = /redefinition of '|multiple definition of [`'](?:setup|loop)|previous definition of '/i;
      if (!re.test(I.t)) return null;
      return R("deux_programmes", "prog", "erreur", "Deux programmes dans le même croquis",
        "« redefinition of … » : la même chose est écrite deux fois. Arduino IDE assemble tous les fichiers .ino du dossier du croquis (les onglets en haut de l'éditeur) : un ancien programme resté dans un 2e onglet, ou le programme collé deux fois, donne cette erreur.",
        ["Regarde les onglets en haut de l'éditeur : s'il y en a plusieurs, supprime ceux en trop (bouton ⋮ à droite des onglets › « Supprimer »).", "Ou plus simple : Fichier › Nouveau croquis, <b>Ctrl+A</b> puis <b>Ctrl+V</b> du programme de l'appli, et enregistre sous un nouveau nom sans espace ni accent (ex. <code>station_meteo_v2</code>).", "Un seul programme par croquis : chaque montage dans son propre croquis."], ligne(I.t, re));
    },
    function incomplet(I) {
      const re = /expected '\}' at end of input|expected declaration before '\}'|undefined reference to [`'](?:setup|loop)|expected unqualified-id before|expected initializer before|expected '[;,)\]]' before|expected primary-expression before|expected constructor, destructor, or type conversion/i;
      if (!re.test(I.t) || /missing terminating/i.test(I.t)) return null;
      return R("incomplet", "prog", "erreur", "Programme incomplet ou abîmé",
        "Ces erreurs (« expected … », « … at end of input », « undefined reference to setup ») arrivent quand une partie du programme manque (copie coupée, texte effacé par erreur) ou qu'un signe a sauté en modifiant une valeur.",
        [ETAPE_RECOPIE, "Vérifie la fin : la dernière ligne du programme de l'appli doit être là (souvent une accolade <code>}</code>).", "Pour changer une valeur, passe plutôt par « ⚙️ Réglages du programme » dans l'appli : le programme se met à jour tout seul, sans risque de casser la ponctuation."], ligne(I.t, re));
    },
    function nonDeclare(I, ctx) {
      const m = I.t.match(/'(\w+)' (?:was not declared in this scope|does not name a type|has not been declared)/);
      if (!m || I.manque.length) return null;
      if (/^(ledcAttach|ledcAttachChannel|ledcDetach|ledcOutputInvert|ledcFade|rgbLedWrite|esp_task_wdt_config_t)$/.test(m[1])) return null;   // paquet esp32 trop ancien : règle coeur
      const dansProg = ctx && ctx.code && new RegExp("\\b" + m[1] + "\\b").test(ctx.code);
      return R("non_declare", "prog", "erreur", `Nom inconnu du compilateur : ${esc(m[1])}`,
        dansProg ? `<code>${esc(m[1])}</code> est bien défini dans le programme de l'appli : ton croquis n'a donc pas tout le programme (copie incomplète, ou une partie effacée).`
          : `Le compilateur ne connaît pas <code>${esc(m[1])}</code>. Causes les plus fréquentes : une bibliothèque manquante (cherche aussi « No such file or directory » plus haut dans le message), une autre version de bibliothèque ou du paquet esp32, ou un programme modifié.`,
        dansProg ? [ETAPE_RECOPIE, "Recommence « Vérifier »."] : [ETAPE_RECOPIE, "Installe toutes les bibliothèques listées au-dessus du programme dans l'appli (Outils › Gérer les bibliothèques).", "Paquet esp32 : la dernière 3.3.x.", "Recommence « Vérifier »."], m[0]);
    },
    function nomCroquis(I, ctx) {
      const re = /invalid sketch name|nom (?:de|du) croquis[^\n]{0,30}(?:invalide|pas valide|non valide)|The name must start with a letter|Le nom doit commencer/i;
      if (!re.test(I.t)) return null;
      const s = String((ctx && ctx.titre) || "mon montage").split(" (")[0].normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "").slice(0, 40) || "mon_montage";
      return R("nom_croquis", "prog", "erreur", "Nom de croquis refusé",
        "Arduino IDE n'accepte que des lettres sans accent, des chiffres et le trait de soulignement (_), sans espace, en commençant par une lettre (63 caractères au plus).",
        [`Enregistre sous un nom comme <code>${esc(/^[a-z]/.test(s) ? s : "m_" + s)}</code>.`, "Pas d'accent (é → e), pas d'espace ni d'apostrophe (remplace-les par _)."], ligne(I.t, re));
    },
    // ----- taille du programme et mémoire -----
    function tropGros(I, ctx) {
      const re = /Sketch too big|Croquis trop (?:gros|grand)|articles\/360013825179|text section exceeds available space|will not fit in region|region [`'"]?\w+[`'"]? overflowed/i;
      if (!re.test(I.t) && !(I.prog && I.prog.n > I.prog.max)) return null;
      const avr = I.avr || (I.prog && I.prog.max <= 32768) || (!I.esp && cartesCtx(ctx).length === 1 && cartesCtx(ctx)[0] === "nano");
      const taille = I.prog ? ` Il fait ${gras(ko(I.prog.n))} pour ${ko(I.prog.max)} de place avec le réglage actuel.` : "";
      if (avr) return R("trop_gros", "taille", "erreur", "Programme trop gros pour l'Arduino Nano",
        "La Nano n'a que 30 Ko pour le programme." + taille,
        ["Choisis un niveau plus simple du montage, ou retire une option (écran, journal…) dans les réglages, puis recopie le programme.", "Ou passe au niveau ESP32 du montage : bien plus de place."], ligne(I.t, re));
      const ble = (ctx && ctx.ble) || /BLEDevice|BLE2902/.test(I.t), page = ctx && ctx.pageWifi;
      const L = ["Outils › <b>Partition Scheme</b> › « Minimal SPIFFS (1.9MB APP with OTA/190KB SPIFFS) » : 1,9 Mo pour le programme, et la mise à jour sans câble (page /maj) reste possible.", "Recommence « Vérifier »."];
      if (ble || (I.prog && I.prog.n > 1966080)) L.push(`Encore trop gros${ble ? " (le Bluetooth prend beaucoup de place)" : ""} : « Huge APP (3MB No OTA/1MB SPIFFS) ». 3 Mo de place, mais plus de mise à jour sans câble${page ? " : chaque nouveau programme passera par le câble" : ""}.`);
      return R("trop_gros", "taille", "erreur", "Programme trop gros pour le réglage de la carte",
        "Le programme ne tient pas dans la place que le schéma de partition actuel lui laisse." + taille + " Ce n'est pas grave : il suffit de lui donner plus de place.", L, ligne(I.t, re));
    },
    function ramNano(I) {
      const re = /Low memory available|m[ée]moire disponible (?:est )?faible|stability problems may occur|probl[eè]mes de stabilit[ée]|Not enough memory|m[ée]moire insuffisante/i;
      const plein = I.ram && I.ram.max <= 8192 && I.ram.pct >= 85;
      if (!re.test(I.t) && !plein) return null;
      return R("ram_nano", "taille", "attention", "Mémoire vive de la Nano presque pleine",
        `La Nano n'a que 2 Ko de mémoire vive${I.ram ? ` (ici ${I.ram.pct} % utilisés)` : ""} : au-delà de 85 % environ, elle peut se bloquer ou redémarrer au hasard.`,
        ["Retire une option dans les réglages du montage (écran, journal…), puis recopie le programme.", "Ou prends le niveau ESP32 du montage : plus de 150 fois plus de mémoire."], ligne(I.t, re) || ligne(I.t, /variables globales|Global variables/i));
    },
    function tailleOk(I, ctx) {
      if (!I.prog || I.prog.n > I.prog.max || /error\s*:|Sketch too big|Croquis trop|exit status [1-9]/i.test(I.t)) return null;
      const p = I.prog, sch = !I.avr && p.max > 32768 ? SCHEMAS[p.max] : null, L = [];
      let txt = `Le programme fait ${gras(ko(p.n))}, soit ${p.pct} % de la place (${ko(p.max)}).`;
      if (I.avr || p.max <= 32768) txt += " Place prévue pour une Arduino Nano.";
      else if (sch) {
        txt += ` Ce maximum est celui du schéma de partition « ${esc(sch.nom)} »${sch.nom.startsWith("Huge") ? " (sur une carte de 4 Mo)" : ""}.`;
        L.push(sch.ota ? "Avec ce schéma, la mise à jour sans câble (page /maj des montages qui en ont une) est possible." : "Avec ce schéma, pas de mise à jour sans câble : pour la page /maj, téléverse une fois par câble avec « Default 4MB with spiffs » ou « Minimal SPIFFS (1.9MB APP with OTA/190KB SPIFFS) » (Outils › Partition Scheme), si le programme y tient.");
        if (sch.ota && p.pct >= 90) L.push("Il reste peu de place : une future version un peu plus grosse pourrait ne plus tenir. « Minimal SPIFFS (1.9MB APP with OTA/190KB SPIFFS) » donne 1,9 Mo en gardant la mise à jour sans câble.");
      }
      if (I.ram) L.push(`Mémoire vive : ${I.ram.pct} % utilisés au démarrage${I.ram.max <= 8192 && I.ram.pct >= 75 ? " (la Nano est à l'étroit : évite d'ajouter des options)" : " : c'est bon"}.`);
      L.push("Étape suivante : → <b>Téléverser</b> (flèche en haut à gauche), puis le moniteur série à " + esc(vitesse(ctx)) + " baud.");
      return R("compil_ok", "ok", "ok", "Compilation réussie", txt, L, ligne(I.t, /Sketch uses|croquis utilise/i));
    },
    // ----- envoi vers la carte -----
    function bootEsp(I, ctx) {
      const re = /Failed to connect to (?:ESP32|Espressif device)|No serial data received|Wrong boot mode detected|Timed out waiting for packet header/i;
      if (!re.test(I.t)) return null;
      return R("envoi_boot", "envoi", "erreur", "La carte ne passe pas en mode programmation",
        "« Failed to connect » / « No serial data received » / « Wrong boot mode » : l'ordinateur voit la carte mais elle n'a pas basculé en mode programmation. C'est très courant, surtout sur les cartes sans basculement automatique.",
        etapesBoot(ctx), ligne(I.t, re));
    },
    function portOccupe(I) {
      // « the port is busy or doesn't exist » : la cause entre parenthèses tranche (PermissionError = occupé, FileNotFoundError = absent)
      const re = /PermissionError\(13|Acc[eè]s refus[ée]|Access is denied|Resource busy|Device or resource busy/i, flou = /port is busy/i, absent = /FileNotFoundError|introuvable|cannot find the file/i;
      if (!(re.test(I.t) || (flou.test(I.t) && !absent.test(I.t))) || /Permission denied: '\/dev\/|can't open device "\/dev\/|ne fonctionne pas correctement|is not functioning/i.test(I.t)) return null;
      return R("port_occupe", "envoi", "erreur", "Le port USB est déjà utilisé par un autre programme",
        "« Accès refusé » / « port is busy » : un autre logiciel a ouvert le port de la carte, et un seul à la fois peut s'en servir.",
        ["Ferme le moniteur série s'il est ouvert dans une autre fenêtre d'Arduino IDE (ou dans un 2e Arduino IDE).", "Ferme les autres logiciels qui parlent aux ports USB : trancheur d'imprimante 3D (Cura, PrusaSlicer…), un onglet du navigateur relié à la carte, un autre terminal série.", "Débranche la carte, attends 5 secondes, rebranche-la, puis choisis à nouveau le port dans Outils › Port.", "Toujours bloqué : redémarre l'ordinateur."], ligne(I.t, re) || ligne(I.t, flou));
    },
    function portLinux(I) {
      const re = /Permission denied: '\/dev\/tty|can't open device "\/dev\/tty\w*": Permission denied/i;
      if (!re.test(I.t)) return null;
      return R("port_linux", "envoi", "erreur", "Linux : pas le droit d'ouvrir le port série",
        "Sous Linux, il faut faire partie du groupe « dialout » pour parler aux cartes.",
        ["Dans un terminal : <code>sudo usermod -a -G dialout $USER</code>", "Ferme ta session et reconnecte-toi (ou redémarre).", "Recommence le téléversement."], ligne(I.t, re));
    },
    function portAbsent(I) {
      const re = /FileNotFoundError\(2|Le fichier sp[ée]cifi[ée] est introuvable|The system cannot find the file specified|does not exist or your board is not connected|no upload port provided|aucun port (?:de téléversement )?(?:n'a été )?(?:fourni|sélectionné)|Board at \S+ is not available|could not open port '[^']*': FileNotFound|No such file or directory: '\/dev\/tty/i;
      if (!re.test(I.t)) return null;
      return R("port_absent", "envoi", "erreur", "Le port choisi n'existe plus (ou aucun port n'est choisi)",
        "La carte s'est débranchée, son port a changé de numéro, ou aucun port n'est choisi dans Arduino IDE.",
        [ETAPE_PORT, "Aucun port n'apparaît : câble de charge seule (prends un câble de données) ou pilote USB manquant (voir plus bas « Aucun port dans Outils › Port »).", "Carte sur batterie qui dort : appuie sur RST juste avant de cliquer → Téléverser."], ligne(I.t, re));
    },
    function usbInstable(I) {
      const re = /Write timeout|Packet content transfer stopped|MD5 of file does not match|Failed to write to target RAM|serial exception error|Possible serial noise or corruption|ne fonctionne pas correctement|is not functioning|device reports readiness to read but returned no data|Invalid head of packet|Corrupt data/i;
      if (!re.test(I.t)) return null;
      return R("usb_instable", "envoi", "erreur", "Liaison USB instable pendant l'envoi",
        "L'envoi a commencé puis s'est coupé ou a reçu des données abîmées : câble trop long ou fatigué, port USB faible, hub, ou carte mal alimentée.",
        ["Un autre câble (court, de données), branché directement sur l'ordinateur (pas de hub ni de rallonge).", "Outils › Upload Speed › <b>115200</b>, puis recommence.", "Débranche ce qui consomme pendant l'envoi (relais, moteurs, rubans LED).", "Windows dit « Un périphérique attaché au système ne fonctionne pas correctement » (en anglais « A device attached to the system is not functioning ») : essaie un autre port USB ; si ça revient toujours, réinstalle le pilote de la puce USB (CH340, CP210x)."], ligne(I.t, re));
    },
    function envoiOk(I, ctx) {
      const re = /Hard resetting via RTS pin|Hash of data verified/i;
      if (!re.test(I.t) || /A fatal error occurred/i.test(I.t)) return null;
      const L = [`Outils › <b>Moniteur série</b>, vitesse <b>${esc(vitesse(ctx))} baud</b> (liste en bas à droite) : les messages du démarrage s'affichent.`];
      if (cartesCtx(ctx).includes("espcam")) L.push("ESP32-CAM : appuie sur RST pour démarrer le programme (retire d'abord le fil IO0-GND si tu en as mis un).");
      return R("envoi_ok", "ok", "ok", "Téléversement réussi",
        "« Hard resetting via RTS pin… » n'est pas une erreur : c'est la dernière ligne d'un envoi réussi. La carte redémarre avec le nouveau programme.", L, ligne(I.t, re));
    },
    function avrSync(I) {
      const re = /stk500_getsync|not in sync|stk500_recv\(\)|programmer is not responding|stk500v2_ReceiveMessage|timeout communicating with programmer/i;
      if (!re.test(I.t)) return null;
      return R("avr_sync", "envoi", "erreur", "La Nano ne répond pas pendant l'envoi",
        "« not in sync » / « programmer is not responding » : Arduino IDE n'arrive pas à parler à la Nano. Cause n° 1 : les clones de Nano ont un ancien programme de démarrage.",
        ["Outils › <b>Processor</b> › « ATmega328P (Old Bootloader) », puis recommence.", "Si ça ne change rien : remets « ATmega328P » et vérifie Outils › Port (le port qui apparaît en branchant la Nano).", "Clone avec puce CH340 (près de la prise USB) : installe le pilote CH341SER (wch-ic.com) si aucun port n'apparaît.", "Rien ne doit être branché sur D0 et D1 (RX, TX) pendant l'envoi : débranche la Nano du montage.", "Câble de données, pas de charge seule."], ligne(I.t, re));
    },
    function avrVerif(I) {
      const re = /verification error,? first mismatch|content mismatch|verification error/i;
      if (!re.test(I.t)) return null;
      return R("avr_verif", "envoi", "erreur", "Vérification ratée après l'envoi",
        "« verification error » : ce qui a été écrit dans la Nano ne correspond pas au programme envoyé (liaison instable, alimentation, carte fatiguée).",
        ["Recommence l'envoi une fois.", "Autre câble et autre port USB, Nano débranchée du montage.", "Outils › Processor : essaie « ATmega328P (Old Bootloader) ».", "Si l'erreur revient toujours, la Nano est sans doute abîmée : essaie une autre carte."], ligne(I.t, re));
    },
    function avrOk(I, ctx) {
      const re = /bytes of flash verified|avrdude(?:\.exe)?:? done\.?\s+Thank you/i;
      if (!re.test(I.t) || /not in sync|verification error|can't open device/i.test(I.t)) return null;
      return R("avr_ok", "ok", "ok", "Téléversement réussi",
        "« bytes of flash verified » / « avrdude done. Thank you. » : le programme est bien dans la Nano.",
        [`Outils › <b>Moniteur série</b>, vitesse <b>${esc(vitesse(ctx))} baud</b> : les messages du démarrage s'affichent.`], ligne(I.t, re));
    },
    // ----- démarrage et fonctionnement (moniteur série) -----
    function brownout(I) {
      const re = /Brownout detector was triggered/i;
      if (!re.test(I.t)) return null;
      return R("brownout", "demarrage", "erreur", "Alimentation trop faible (« Brownout »)",
        "La tension de l'ESP32 a baissé et la carte s'est remise à zéro par sécurité. Ça arrive surtout au démarrage du Wi-Fi ou du Bluetooth, qui demandent des pics de courant.",
        ["Branche la carte directement sur un port USB de l'ordinateur (pas un hub), avec un câble court.", "Relais, servos, moteurs et rubans LED : leur propre alimentation 5 V (masse reliée à celle de l'ESP32), pas le 5 V de la carte.", "Sur le montage : bloc 5 V d'au moins 1 A (2 A pour l'ESP32-CAM), branché sur la broche 5V (ou VIN), jamais en 3,3 V.", "Un condensateur de 470 à 1000 µF entre 5 V et GND, près de la carte, aide aussi."], ligne(I.t, re));
    },
    function bootDownload(I) {
      const re = /boot:0x[0-9a-f]+ \(DOWNLOAD|waiting for download/i;
      if (!re.test(I.t)) return null;
      return R("boot_download", "demarrage", "erreur", "La carte a démarré en mode programmation",
        "« DOWNLOAD_BOOT » / « waiting for download » : la broche GPIO 0 était reliée à la masse au démarrage (bouton BOOT appuyé, ou fil IO0-GND de l'ESP32-CAM). La carte attend un programme au lieu de lancer le sien.",
        ["Relâche BOOT (ou retire le fil IO0-GND).", "Appuie une fois sur <b>EN</b> (ou RST) : le programme démarre.", "Si ça recommence : un fil ou un module sur GPIO 0 la tire vers la masse ; débranche-le."], ligne(I.t, re));
    },
    function bootFlash(I) {
      const re = /flash read err|ets_main\.c \d+|invalid header: 0x[0-9a-f]+/i;
      if (!re.test(I.t)) return null;
      return R("boot_flash", "demarrage", "erreur", "La carte n'arrive pas à lire son programme au démarrage",
        "« flash read err » / « invalid header » : souvent une broche de démarrage tenue au mauvais niveau à la mise sous tension (GPIO 12 surtout), parfois un programme mal écrit dans la carte.",
        ["Débranche ce qui est relié à GPIO 12, 15, 2 et 0, puis appuie sur EN.", "Téléverse à nouveau le programme.", "Si la carte repart sans ces fils : le module branché sur GPIO 12 doit aller sur une autre broche (les montages de l'appli n'utilisent jamais GPIO 12)."], ligne(I.t, re));
    },
    function plantage(I, ctx) {
      const re = /Guru Meditation Error|panic'ed|abort\(\) was called|assert failed|Stack smashing|CORRUPT HEAP|Stack canary watchpoint/i;
      if (!re.test(I.t)) return null;
      const L = ["Si une ligne du programme dit « … introuvable » ou « … absente » juste avant : c'est la piste ; vérifie ce module (fils, alimentation).", "Recopie le programme de l'appli tel quel (sans modification) et téléverse-le.", "Bibliothèques à jour (Outils › Gérer les bibliothèques) et paquet esp32 en 3.3.x."];
      if (ctx && ctx.ia) L.push("Toujours pas : « 🤖 Demander à l'IA » ci-dessous, avec tout le message (lignes « Backtrace » comprises).");
      return R("plantage", "demarrage", "erreur", "Le programme a planté (« Guru Meditation Error »)",
        "L'ESP32 s'est arrêtée sur une erreur et redémarre. Regarde la ligne juste avant « Guru Meditation » : elle dit souvent ce qui ne va pas.", L, ligne(I.t, re));
    },
    function chienDeGarde(I) {
      const re = /task_wdt|Task watchdog got triggered|TG[01]WDT_SYS_RESET|Interrupt wdt timeout/i;
      if (!re.test(I.t)) return null;
      return R("chien_de_garde", "demarrage", "erreur", "Le programme s'est bloqué (chien de garde)",
        "« watchdog » / « WDT » : une partie du programme est restée bloquée trop longtemps et la carte a été redémarrée par sécurité. Le plus souvent : un capteur ou un module qui ne répond pas, ou une alimentation qui flanche.",
        ["Vérifie les fils des modules (surtout SDA et SCL) et leur alimentation.", "Regarde les dernières lignes avant le redémarrage : elles disent où le programme en était.", "Recopie le programme de l'appli sans modification et téléverse-le."], ligne(I.t, re));
    },
    function boucle(I) {
      if (I.resets < 3) return null;
      return R("boucle", "demarrage", "erreur", "La carte redémarre en boucle",
        `Le démarrage de l'ESP32 apparaît ${I.resets} fois : la carte redémarre sans arrêt. La cause est dans les lignes qui précèdent chaque redémarrage (voir les autres explications ci-dessus, s'il y en a).`,
        ["Alimentation : port USB de l'ordinateur directement, câble court ; relais, servos et rubans LED alimentés à part.", "Débranche les modules un par un : celui qui fait cesser les redémarrages est mal câblé (court-circuit, + et − inversés).", "Recopie le programme de l'appli sans modification et téléverse-le."], ligne(I.t, /rst:0x|ets Jun/i));
    },
    function baud(I, ctx) {
      const n = (I.t.match(/[\u2E2E\uFFFD]/g) || []).length;
      if (n < 4) return null;
      return R("baud", "demarrage", "attention", "Signes bizarres dans le moniteur série : mauvaise vitesse",
        "Des « ⸮ » ou « � » à la place du texte : le moniteur série n'écoute pas à la même vitesse que le programme.",
        [`Dans le moniteur série, choisis <b>${esc(vitesse(ctx))} baud</b> dans la liste en bas à droite (la vitesse écrite dans <code>Serial.begin(…)</code> du programme).`, "Appuie sur EN (ou RST) : les messages du démarrage s'affichent lisiblement."], "");
    },
    // ----- capteurs et modules (messages des programmes de l'appli et des bibliothèques) -----
    function bme(I) {
      const re = /BME280 introuvable|Could not find a valid BME280/i;
      if (!re.test(I.t)) return null;
      return R("bme280", "capteur", "erreur", "Capteur BME280 introuvable",
        "Le programme ne trouve le BME280 à aucune de ses deux adresses (0x76 et 0x77).",
        ["SDA → GPIO 21, SCL → GPIO 22, VCC → 3V3, GND → GND (pas de 5 V).", "Module à 6 broches : relie SDO à GND (adresse 0x76) et CSB au 3,3 V (mode I2C).", "Les modules bon marché marqués « BME/BMP280 » sont souvent des BMP280 (sans humidité) : la bibliothèque BME280 ne les reconnaît pas. Il faut un vrai BME280 (celui de la liste de courses).", "Fils courts, bien enfoncés ; puis appuie sur EN."], ligne(I.t, re));
    },
    function ads(I) {
      const re = /ADS1115 introuvable/i;
      if (!re.test(I.t)) return null;
      return R("ads1115", "capteur", "erreur", "Convertisseur ADS1115 introuvable",
        "Le programme ne trouve pas l'ADS1115 à son adresse (0x48, broche ADDR à la masse).",
        ["SDA → GPIO 21, SCL → GPIO 22, VDD → 3V3, GND → GND.", "ADDR relié à GND (adresse 0x48).", "Fils courts, bien enfoncés ; puis appuie sur EN."], ligne(I.t, re));
    },
    function ecran(I) {
      const re = /SSD1306 allocation failed|SSD1306[^\n]{0,30}(?:failed|introuvable|absent)|[EÉ]cran (?:OLED )?(?:absent|introuvable)/i;
      if (!re.test(I.t)) return null;
      return R("ecran", "capteur", "erreur", "Écran OLED introuvable",
        "L'écran ne répond pas sur le bus I2C.",
        ["SDA → GPIO 21, SCL → GPIO 22 (Nano : SDA → A4, SCL → A5), VCC → 3,3 V, GND → GND.", "Adresse : la plupart des écrans 0,96 pouce sont en 0x3C (certains en 0x3D, réglé par une petite résistance au dos).", "Écran 1,3 pouce : souvent une puce SH1106 au lieu de SSD1306 (image noire ou décalée) ; prends un écran 0,96 pouce SSD1306, comme dans la liste de courses."], ligne(I.t, re));
    },
    function i2c(I) {
      const re = /i2c[^\n]{0,80}(?:nack|NACK|timeout|failed|error|Error)|Wire\.cpp[^\n]{0,80}(?:Error|error|failed)|esp32-hal-i2c[^\n]{0,80}(?:Error|error|failed)/i;
      if (!re.test(I.t) || /BME280 introuvable|ADS1115 introuvable|SSD1306 allocation/i.test(I.t)) return null;
      return R("i2c", "capteur", "erreur", "Un module I2C ne répond pas",
        "Les modules I2C (écran OLED, capteur BME280, ADS1115, horloge…) parlent par 2 fils, SDA et SCL. Ce message veut dire qu'un module ne répond pas.",
        ["SDA → GPIO 21 et SCL → GPIO 22 sur l'ESP32 (A4 et A5 sur la Nano) : un fil inversé suffit à tout bloquer.", "VCC du module → 3,3 V (ou 5 V si le module l'accepte), GND → GND commun.", "Fils courts et bien enfoncés.", "Adresses habituelles : écran 0x3C (parfois 0x3D), BME280 0x76 ou 0x77, ADS1115 0x48."], ligne(I.t, re));
    },
    function ds18b20(I) {
      const re = /-127(?:[.,]0+)\b|-127\s*°\s*C|DS18B20[^\n]{0,40}-127/i;
      if (!re.test(I.t)) return null;
      return R("ds18b20", "capteur", "erreur", "Sonde de température DS18B20 non détectée (-127 °C)",
        "-127 °C est la valeur que donne la bibliothèque quand la sonde DS18B20 ne répond pas.",
        ["Résistance de 4,7 kΩ entre le fil de données et le 3,3 V : une patte de la résistance et le fil de données (jaune) vont tous les deux sur la même broche (GPIO 4 pour la station météo).", "Rouge → 3,3 V, noir → GND, jaune → broche du montage (couleurs différentes sur certaines sondes : regarde la notice).", "Sonde étanche : ses fils fins se coupent facilement près du manchon ; vérifie la continuité au multimètre.", "Plusieurs sondes sur le même fil de données : une seule résistance de 4,7 kΩ pour toutes."], ligne(I.t, re));
    },
    function pzem(I) {
      const re = /Module PZEM sans reponse|PZEM[^\n]{0,30}(?:sans r[ée]ponse|no response|error)/i;
      if (!re.test(I.t)) return null;
      return R("pzem", "capteur", "erreur", "Le compteur PZEM-004T ne répond pas",
        "Le PZEM-004T ne répond que si son côté 230 V est sous tension : son 5 V ne sert qu'à la liaison avec la carte.",
        ["⚠ 230 V : coupe le disjoncteur avant de toucher aux bornes du PZEM ; le câblage du secteur se fait par une personne habilitée.", "Côté carte : TX du PZEM → RX de la carte, RX du PZEM → TX de la carte (croisés), 5 V et GND.", "Remets le courant, puis appuie sur EN : les mesures arrivent en quelques secondes."], ligne(I.t, re));
    },
    function camera(I) {
      const re = /Camera absente|Camera init failed|camera probe failed|esp_camera_init/i;
      if (!re.test(I.t)) return null;
      return R("camera", "capteur", "erreur", "La caméra de l'ESP32-CAM ne démarre pas",
        "Le programme ne trouve pas la caméra.",
        ["Nappe de la caméra : soulève le petit volet noir du connecteur, enfonce la nappe à fond (contacts vers la carte), referme le volet.", "Alimentation 5 V 2 A : la caméra et le Wi-Fi tirent beaucoup, une alimentation faible empêche la caméra de démarrer.", "Carte choisie dans Arduino IDE : « AI Thinker ESP32-CAM ».", "Caméra OV2640 (celle livrée avec la carte)."], ligne(I.t, re));
    },
    function microsd(I) {
      const re = /Carte microSD absente|Card Mount Failed|SD_MMC[^\n]{0,40}(?:failed|error)/i;
      if (!re.test(I.t)) return null;
      return R("microsd", "capteur", "attention", "Carte microSD absente ou illisible",
        "Le programme continue, mais sans carte les photos ne sont pas enregistrées.",
        ["Carte microSD de 32 Go au plus, formatée en FAT32.", "Enfoncée jusqu'au clic, contacts vers la carte.", "Appuie sur RST après l'avoir mise."], ligne(I.t, re));
    },
    function horloge(I) {
      const re = /Horloge DS3231 absente|Couldn't find RTC/i;
      if (!re.test(I.t)) return null;
      return R("ds3231", "capteur", "attention", "Horloge DS3231 introuvable",
        "Le programme ne trouve pas le module horloge : les horaires ne peuvent pas être suivis.",
        ["SDA → SDA de la carte, SCL → SCL, VCC → 3,3 V ou 5 V, GND → GND.", "Pile CR2032 en place dans le module (sinon l'heure se perd à chaque coupure).", "En attendant : le mode « Libre » du montage marche sans horloge."], ligne(I.t, re));
    },
    // ----- Wi-Fi (messages des programmes de l'appli : moniteur série et écran) -----
    function wifiIntrouvable(I, ctx) {
      const re = /Box introuvable|code (?:201|210|211|212)\b|NO_AP_FOUND/i;
      if (!re.test(I.t)) return null;
      return R("wifi_introuvable", "wifi", "erreur", "La carte ne trouve pas ta box",
        "Le nom du Wi-Fi écrit dans le programme (ou choisi sur la page /wifi) n'est pas visible par la carte.",
        ["Nom exact, majuscules, espaces et tirets compris (« Livebox-A1B2 » n'est pas « livebox-a1b2 »).", "La box doit émettre en 2,4 GHz : les ESP32 ne voient pas le 5 GHz. Box à deux noms (dont un avec « 5G ») : prends celui sans « 5G ».", "Pour l'essai, rapproche la carte de la box : un boîtier métallique ou un mur épais coupe le Wi-Fi.", etapeSecours(ctx), ETAPE_MESWIFI], ligne(I.t, re));
    },
    function wifiMdp(I, ctx) {
      const re = /Mot de passe refus[ée]|code (?:15|23|202|204)\b|AUTH_FAIL|HANDSHAKE_TIMEOUT/i;
      if (!re.test(I.t)) return null;
      return R("wifi_mdp", "wifi", "erreur", "La box refuse le mot de passe",
        "La carte voit bien la box, mais le mot de passe ne va pas. Cas réel : un seul caractère oublié suffit.",
        ["Majuscules et minuscules comptent ; sur l'étiquette de la box, 0 (zéro) et O, l (L minuscule) et 1, se confondent facilement.", "Entre les guillemets du programme, sans espace en trop au début ni à la fin.", ETAPE_MESWIFI, ctx && ctx.pageWifi ? "Ou, sans retéléverser : page <b>/wifi</b> de l'appareil (par son réseau de secours si besoin), où tu retapes le mot de passe." : "Après correction, téléverse à nouveau le programme."], ligne(I.t, re));
    },
    function wifiRefuse(I) {
      const re = /La box refuse|code (?:2|4|203|205|208|209)\b|ASSOC_FAIL|Association refused/i;
      if (!re.test(I.t)) return null;
      return R("wifi_refuse", "wifi", "attention", "La box refuse la carte pour l'instant",
        "La box répond, mais refuse la connexion. Certaines box refusent une connexion trop rapide après une coupure (« Association refused too many times »).",
        ["Attends 1 à 2 minutes : le programme réessaie tout seul toutes les 10 secondes au démarrage, puis chaque minute.", "Filtrage par adresse MAC activé dans la box ? Ajoute la carte, ou désactive le filtrage.", "Trop d'appareils connectés : la box a une limite ; déconnecte-en un.", "Box réglée en « WPA3 seulement » : essaie le mode mixte « WPA2/WPA3 » dans ses réglages Wi-Fi."], ligne(I.t, re));
    },
    function wifiSignal(I) {
      const re = /Signal perdu|code 200\b|BEACON_TIMEOUT/i;
      if (!re.test(I.t)) return null;
      return R("wifi_signal", "wifi", "attention", "Signal Wi-Fi perdu",
        "La carte était connectée, puis n'a plus entendu la box : trop loin, ou un obstacle (boîtier métallique, mur épais).",
        ["Rapproche la carte de la box, ou ajoute un répéteur Wi-Fi.", "Boîtier métallique : l'antenne de l'ESP32 (le bout de la carte avec le dessin en zigzag) doit être hors du métal.", "Le programme se reconnecte tout seul dès que le signal revient."], ligne(I.t, re));
    },
    function secours(I, ctx) {
      const re = /reseau de secours|Wi-Fi de secours|Secours : |Box absente/i;
      if (!re.test(I.t) || /Wi-Fi OK/i.test(I.t)) return null;
      return R("secours", "wifi", "info", "L'appareil a ouvert son réseau de secours",
        "Sans box, l'appareil crée son propre petit réseau Wi-Fi pour qu'on puisse le régler, et réessaie la box régulièrement.",
        [etapeSecours(ctx), "Une fois la box choisie (ou le programme corrigé), l'appareil s'y connecte et le réseau de secours disparaît."], ligne(I.t, re));
    },
    function wifiOk(I) {
      const m = I.t.match(/Wi-Fi OK : page de l'appareil (http:\/\/[\d.]+)(?:\s*\(ou (http:\/\/[\w-]+\.local)\))?/i);
      if (!m) return null;
      return R("wifi_ok", "ok", "ok", "Connectée à ta box",
        `La carte est sur ton Wi-Fi. Sa page : <code>${esc(m[1])}</code>${m[2] ? ` ou <code>${esc(m[2])}</code>` : ""}, depuis un téléphone ou un ordinateur connecté à la même box.`,
        ["« Mes appareils » (menu ☰) montre son état de partout, dès son premier message (1 à 2 minutes)."], m[0]);
    },
    // ----- page /maj de l'appareil (mise à jour sans câble) -----
    function maj(I) {
      const re = /Mise à jour (?:sans câble impossible|refusée)|Pas de place dans la carte pour un nouveau programme|Ce n'est pas le bon fichier|n'est pas un programme pour cette carte|Fichier vide ou trop petit|Mot de passe de la box faux|ne vient pas de l'appli|programme d'un autre montage|La carte refuse (?:ce programme|d'écrire ce fichier)|Envoi interrompu/i;
      if (!re.test(I.t)) return null;
      const L = [];
      if (/impossible|Pas de place/i.test(I.t)) L.push("La carte a été programmée avec un schéma de partition sans mise à jour (« Huge APP », « No OTA ») : téléverse-la une fois par câble avec Outils › Partition Scheme › « Default 4MB with spiffs (1.2MB APP/1.5MB SPIFFS) » ou « Minimal SPIFFS (1.9MB APP with OTA/190KB SPIFFS) ». Ensuite, la page /maj marche.");
      if (/bon fichier|pas un programme|vide ou trop petit/i.test(I.t)) L.push("Le bon fichier finit par <b>.ino.bin</b> : Croquis › Exporter les binaires compilés, puis Croquis › Afficher le dossier des croquis › dossier <b>build</b> › le dossier qui est dedans. Pas ceux qui contiennent « bootloader », « partitions » ou « merged ».");
      if (/Mot de passe de la box/i.test(I.t)) L.push("Tape le mot de passe de la box à laquelle l'appareil est connecté en ce moment (son nom est écrit sur la page).");
      if (/ne vient pas de l'appli/i.test(I.t)) L.push("L'appareil a un programme d'avant la 9.45, ou le fichier ne vient pas de l'appli : si tu es sûr de toi, coche « installer quand même » en bas du formulaire.");
      if (/autre montage/i.test(I.t)) L.push("Le fichier exporté est celui d'un autre croquis : ouvre dans Arduino IDE le croquis de CET appareil, colle son programme, puis exporte à nouveau.");
      if (/refuse (?:ce programme|d'écrire)/i.test(I.t)) L.push("Exporte à nouveau le fichier (avec la même carte qu'au premier téléversement dans Outils › Carte), puis recommence ; si ça revient, un téléversement par câble remet tout d'aplomb.");
      if (/Envoi interrompu/i.test(I.t)) L.push("Le Wi-Fi a coupé pendant l'envoi : rapproche-toi de la box et recommence. Rien n'a été installé, l'ancien programme continue.");
      return R("maj", "maj", "attention", "La page /maj a refusé la mise à jour", "Rien n'a été installé : le programme actuel continue de tourner. Voici quoi faire selon la raison donnée.", L, ligne(I.t, re));
    },
    function majOk(I) {
      const re = /Programme installé|nouveau programme installe/i;
      if (!re.test(I.t)) return null;
      return R("maj_ok", "ok", "ok", "Mise à jour sans câble réussie", "Le nouveau programme est installé ; l'appareil redémarre avec. Le Wi-Fi gardé dans la carte reste en place.", ["« Mes appareils » dira « ✔ Programme à jour » à son prochain message."], ligne(I.t, re));
    },
    // ----- démarrage normal (rassurer) -----
    function demarrageNormal(I) {
      if (!/rst:0x1 \(POWERON_RESET\)|ets Jun\s+8 2016/i.test(I.t) || I.resets >= 3 || /DOWNLOAD|Brownout|Guru Meditation|panic|flash read err|invalid header|task_wdt|abort\(\)/i.test(I.t)) return null;
      return R("demarrage", "info", "info", "Démarrage normal de l'ESP32",
        "Les lignes « ets Jun 8 2016 », « rst:0x1 (POWERON_RESET) », « load:… » s'affichent à chaque mise sous tension : ce ne sont pas des erreurs. Les messages du programme viennent juste après.", [], ligne(I.t, /POWERON_RESET|ets Jun/i));
    }
  ];

  const ORDRE = ["install", "carte", "biblio", "prog", "taille", "envoi", "demarrage", "capteur", "wifi", "maj", "info", "ok"];
  // analyse complète : explications triées (erreurs d'abord), plus ce que le message apprend (carte, version, tailles)
  function analyse(texte, ctx) {
    const I = lire(texte), liste = [];
    if (!I.t.trim()) return { I, liste, vide: true };
    REGLES.forEach((f) => { try { const r = f(I, ctx || {}); if (r) (Array.isArray(r) ? r : [r]).forEach((x) => liste.push(x)); } catch (e) { /* une règle qui échoue ne bloque pas les autres */ } });
    const rang = (r) => (r.niveau === "erreur" ? 0 : r.niveau === "attention" ? 1 : r.niveau === "info" ? 3 : 2) * 100 + ORDRE.indexOf(r.cat);
    liste.sort((a, b) => rang(a) - rang(b));
    // une compilation ratée n'est pas « réussie » ; les messages de réussite passent après les erreurs
    const erreur = liste.some((r) => r.niveau === "erreur");
    return { I, liste: erreur ? liste.filter((r) => r.niveau !== "ok") : liste, vide: false };
  }

  // ---------- sans message : on choisit ce qui ne va pas ----------
  const SYMPTOMES = [
    { id: "port", titre: "Aucun port dans Outils › Port", etapes: () => [
      "Débranche puis rebranche la carte en regardant Outils › Port : le port qui apparaît est le bon (COM3, COM4… sous Windows ; /dev/ttyUSB0 ou /dev/ttyACM0 sous Linux ; /dev/cu.usbserial… ou /dev/cu.wchusbserial… sur Mac).",
      "Essaie un autre câble : beaucoup de câbles USB ne font que charger. Un câble qui sert à transférer les photos d'un téléphone convient.",
      "Windows : touche Windows + X › <b>Gestionnaire de périphériques</b> › « Ports (COM et LPT) ». « USB-SERIAL CH340 (COM5) » ou « Silicon Labs CP210x… (COM5) » : c'est ton port. « Périphérique inconnu » ou un triangle jaune dans « Autres périphériques » : installe le pilote de la puce USB (nom écrit sur la petite puce près de la prise : CH340 → CH341SER, CH9102 → CH343SER, sur wch-ic.com ; CP2102 → CP210x, sur silabs.com), puis rebranche.",
      "Branche la carte directement sur l'ordinateur (pas sur un hub), carte seule, débranchée du montage.",
      "Carte sur batterie qui dort (ruche, boîte aux lettres…) : le port disparaît pendant le sommeil ; appuie sur RST juste avant de cliquer → Téléverser."] },
    { id: "connecting", titre: "L'envoi reste sur « Connecting…… »", etapes: (ctx) => etapesBoot(ctx) },
    { id: "moniteur", titre: "Le moniteur série n'affiche rien, ou des signes bizarres", etapes: (ctx) => [
      `Outils › Moniteur série, puis dans la liste en bas à droite : <b>${esc(vitesse(ctx))} baud</b> (la vitesse de <code>Serial.begin(…)</code> dans le programme).`,
      "Appuie une fois sur le bouton EN (ou RST) de la carte : les messages du démarrage s'affichent.",
      "Le port choisi doit être celui de la carte (le même que pour le téléversement).",
      "Une seule fenêtre de moniteur série à la fois : ferme les autres.",
      "ESP32-CAM : retire le fil IO0-GND (ou relâche IO0), puis appuie sur RST."] },
    { id: "ecran_noir", titre: "L'écran OLED reste noir", etapes: () => [
      "Le programme démarre-t-il ? Regarde le moniteur série au démarrage.",
      "Câblage : SDA → GPIO 21, SCL → GPIO 22 (Nano : SDA → A4, SCL → A5), VCC → 3,3 V, GND → GND. Un fil SDA/SCL inversé suffit à tout bloquer.",
      "Adresse : la plupart des écrans 0,96 pouce sont en 0x3C (certains en 0x3D).",
      "Écran 1,3 pouce : souvent une puce SH1106 au lieu de SSD1306 ; prends un écran 0,96 pouce SSD1306 comme dans la liste de courses."] },
    { id: "ecran_decale", titre: "L'écran affiche des lignes décalées ou du bruit", etapes: () => [
      "Appuie sur EN (redémarrage) : si tout revient, c'était l'écran démarré trop vite après une coupure de courant. Corrigé dans les programmes de l'appli depuis la 9.39 (bus I2C à 100 kHz, attente au démarrage) : recopie le programme et téléverse-le.",
      "Fils I2C courts (moins de 20 cm), bien enfoncés, masse commune.",
      "Écran 1,3 pouce : puce SH1106 probable (voir « L'écran OLED reste noir »)."] },
    { id: "wifi", titre: "La carte ne se connecte pas à ma box", etapes: (ctx) => [
      "Regarde ce que dit le moniteur série (ou l'écran) : « Box introuvable », « Mot de passe refuse », « La box refuse » ou « Signal perdu ». Colle la ligne dans la case ci-dessus pour l'explication.",
      "La box doit émettre en 2,4 GHz (les ESP32 ne voient pas le 5 GHz). Box à nom unique pour le 2,4 et le 5 GHz : c'est bon en général.",
      "Nom et mot de passe exacts, majuscules comprises. " + ETAPE_MESWIFI,
      etapeSecours(ctx),
      "Pour l'essai, rapproche la carte de la box (un boîtier métallique coupe le Wi-Fi)."] },
    { id: "page", titre: "La page http://….local ne s'ouvre pas", etapes: () => [
      "Le téléphone ou l'ordinateur doit être sur la même box que l'appareil (pas en 4G/5G, pas sur un Wi-Fi « invité »).",
      "Essaie l'adresse en chiffres (http://192.168.…) : elle s'affiche dans le moniteur série au démarrage, sur l'écran de l'appareil s'il en a un, et dans « Mes appareils ».",
      "Écris bien <b>http://</b> (et non https://) : les appareils n'ont pas de certificat.",
      "Certains téléphones Android et certains réseaux ne trouvent pas les noms « .local » : l'adresse en chiffres marche toujours. Pour qu'elle ne change pas : « Wi-Fi et réseau » dans les réglages du programme (adresse fixe), ou réserve-la dans la box (bail statique)."] },
    { id: "ntfy", titre: "Je ne reçois pas les alertes sur le téléphone", etapes: () => [
      "Appli <b>ntfy</b> installée et abonnée au sujet exact du programme (« Sujet des alertes », <code>NTFY_SUJET</code>, dans « ⚙️ Réglages du programme ») : même orthographe, sans espace.",
      "L'appareil est connecté à la box : le moniteur série affiche « Wi-Fi OK » au démarrage.",
      "Les notifications de l'appli ntfy sont autorisées dans les réglages du téléphone, et l'économiseur de batterie ne la bloque pas.",
      "Une alerte ne part que quand un seuil est franchi : vérifie les seuils dans les réglages du programme.",
      "ntfy.sh gratuit : 250 messages par jour pour toute la maison (alertes et nouvelles des appareils comprises)."] },
    { id: "sonde", titre: "Une sonde de température affiche -127 °C ou 85 °C", etapes: () => [
      "-127 °C : la sonde DS18B20 ne répond pas. Vérifie la résistance de 4,7 kΩ entre le fil de données et le 3,3 V : une patte de la résistance et le fil jaune vont tous les deux sur la même broche (GPIO 4 pour la station météo).",
      "Rouge → 3,3 V, noir → GND, jaune → broche du montage (couleurs différentes sur certaines sondes : regarde la notice).",
      "85 °C : c'est la valeur de démarrage de la sonde, lue trop tôt ou avec une alimentation trop faible. Si elle reste, vérifie le 3,3 V et la résistance."] },
    { id: "redemarre", titre: "La carte redémarre sans arrêt", etapes: (ctx) => [
      `Ouvre le moniteur série (${esc(vitesse(ctx))} baud) et colle ici les lignes qui défilent : elles disent pourquoi (alimentation, plantage…).`,
      "Alimentation : port USB de l'ordinateur directement, câble court ; relais, servos et rubans LED alimentés à part.",
      "Débranche les modules un par un : celui qui fait cesser les redémarrages est mal câblé (court-circuit, + et − inversés)."] },
    { id: "chauffe", titre: "Un composant chauffe très fort ou sent le brûlé", etapes: () => [
      "<b>Débranche tout de suite</b> l'alimentation (USB et bloc secteur).",
      "Cherche l'erreur avant de rebrancher : + et − inversés, 12 V arrivé sur une broche 3,3 V ou 5 V, court-circuit sur la plaque (fil qui relie le rail + au rail −), composant posé à l'envers (régulateur, condensateur chimique : sa bande « − » côté masse).",
      "Rebranche sans les modules, puis ajoute-les un par un en surveillant la chaleur (approche le dos de la main, sans toucher).",
      "Un composant qui a chauffé très fort est souvent abîmé : remplace-le."] },
    { id: "silence", titre: "« Mes appareils » dit « Pas de nouvelles »", etapes: () => [
      "L'appareil est-il allumé (écran, voyant, moniteur série) ?",
      "Connecté à la box ? Le moniteur série affiche « Wi-Fi OK » au démarrage.",
      "La box a-t-elle internet ? Les nouvelles passent par ntfy.sh.",
      "Réglages du programme : « Envoi vers l'appli » à 0 = jamais. Par défaut, au plus toutes les 30 minutes, et toutes les 3 heures si rien ne change.",
      "Les messages restent 12 heures sur ntfy.sh : un appareil éteint plus longtemps disparaît de la liste puis revient à son prochain message."] },
    { id: "maj", titre: "La page /maj refuse mon fichier", etapes: () => [
      "Choisis le fichier qui finit par <b>.ino.bin</b> (pas « .bootloader.bin », « .partitions.bin » ni « .merged.bin ») : Croquis › Exporter les binaires compilés, puis Croquis › Afficher le dossier des croquis › dossier <b>build</b>.",
      "Le programme doit être celui de cet appareil (la page le vérifie) ; sinon, « installer quand même ».",
      "Le mot de passe demandé est celui de la box à laquelle l'appareil est connecté.",
      "« Mise à jour sans câble impossible » : la carte a été programmée avec un schéma sans OTA (« Huge APP », « No OTA ») ; téléverse-la une fois par câble avec « Default 4MB with spiffs » ou « Minimal SPIFFS (1.9MB APP with OTA/190KB SPIFFS) » (Outils › Partition Scheme)."] },
    { id: "ble", titre: "Le Bluetooth ne trouve pas l'appareil", etapes: () => [
      "Sur ordinateur : Chrome, Edge ou Opera (pas Firefox ni Safari). Sur Android : l'appli Atelier Créateur (autorise « Appareils à proximité ») ou Chrome.",
      "Bluetooth du téléphone allumé ; appareil alimenté, à moins de 5 mètres.",
      "Un seul téléphone connecté à la fois : déconnecte l'autre.",
      "iPhone : pas de Bluetooth dans le navigateur ; utilise un téléphone Android ou un ordinateur."] }
  ];

  // ---------- ce qui part vers l'IA : jamais de secret ----------
  // secrets : valeurs exactes connues de l'appli (Wi-Fi enregistrés, noms secrets des appareils), remplacées partout
  function masque(texte, secrets) {
    let s = String(texte || "");
    (secrets || []).map(String).filter((x) => x.length >= 3).sort((a, b) => b.length - a.length).forEach((x) => { s = s.split(x).join("(retiré)"); });
    s = s.replace(/^(.*?\b(?:WIFI_NOM|WIFI_SSID|WIFI_MDP|WIFI_PASS|APPLI_SUJET|NTFY_SUJET|IP_APPAREIL|IP_BOX|\w*(?:ssid|passw|pwd|mdp|token|secret|api_?key)\w*)\b[^=\n]*=).*$/gim, "$1 (retiré)");
    s = s.replace(/(WiFi\.begin\s*\().*$/gim, '$1"MaBox", "motdepasse");');
    s = s.replace(/(mot de passe de la box\s*\()[^)\n]*(\))/gi, "$1(retiré)$2");
    s = s.replace(/(\bBox\s*:\s*)(?![\s(]|code\b|essai\b|a regler)[^\n(]+/gi, "$1(retiré) ");
    s = s.replace(/\b(?:\d{1,3}\.){3}\d{1,3}\b/g, "<adresse IP>");
    s = s.replace(/\b(?:[0-9a-f]{2}[:-]){5}[0-9a-f]{2}\b/gi, "<adresse MAC>");
    s = s.replace(/\b[a-z0-9][a-z0-9-]{0,62}\.local\b/gi, "appareil.local");
    s = s.replace(/([A-Za-z]:[\\\/]+(?:Users|Utilisateurs|Documents and Settings)[\\\/]+)[^\\\/\s"'<>]+/gi, "$1…");
    s = s.replace(/(\/(?:Users|home)\/)[^\/\s"'<>]+/g, "$1…");
    s = s.replace(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g, "(adresse mail)");
    s = s.replace(/(ntfy\.sh\/)[\w-]+/gi, "$1(sujet)");
    return s;
  }

  // ---------- affichage ----------
  const ICONE = { erreur: "❌", attention: "⚠️", info: "ℹ️", ok: "✅" };
  function carteR(r) {
    return `<div class="diag-r diag-${r.niveau}" data-dgr="${esc(r.id)}"><div class="diag-t">${ICONE[r.niveau] || ""} <b>${r.titre}</b></div><p style="margin:4px 0">${r.texte}</p>${r.etapes.length ? `<ol>${r.etapes.map((e) => `<li>${e}</li>`).join("")}</ol>` : ""}${r.extrait ? `<p class="muted diag-x">Reconnu dans : <code>${esc(r.extrait)}</code></p>` : ""}</div>`;
  }
  function resultatsHTML(A, ia) {
    if (A.vide) return "";
    const I = A.I, faits = [];
    if (I.gcc) faits.push(`première erreur : <code>${esc(I.gcc.fichier)}</code>, ligne ${I.gcc.ligne} : <code>${esc(I.gcc.msg.slice(0, 200))}</code>`);
    if (I.version) faits.push(`paquet esp32 installé : ${esc(I.version)}${I.vmaj === 3 ? " ✔" : ""}`);
    if (I.espArduino) faits.push("paquet de cartes : « Arduino ESP32 Boards »");
    else if (I.avr && !I.esp) faits.push("carte choisie : Arduino AVR (Nano, Uno)");
    else if (I.esp && !I.avr) faits.push("carte : ESP32");
    let h = faits.length ? `<p class="muted" style="margin:6px 0">D'après le message : ${faits.join(" ; ")}.</p>` : "";
    if (!A.liste.length) h += `<div class="diag-r diag-info"><div class="diag-t">🔎 <b>Je ne reconnais pas ce message</b></div><ul style="margin:6px 0 0;padding-left:20px"><li>Colle tout le texte de la zone « Sortie » d'Arduino IDE (en bas de la fenêtre) : la ligne la plus utile est souvent la première qui contient « error » (remonte un peu).</li><li>Regarde aussi la liste « Pas de message ? » ci-dessous.</li>${ia ? "<li>Ou demande à l'IA, juste en dessous.</li>" : ""}</ul></div>`;
    return h + A.liste.map(carteR).join("");
  }
  function sympHTML(s, ctx) {
    return `<div class="diag-r diag-info" data-dgsr="${esc(s.id)}"><div class="diag-t">🩺 <b>${esc(s.titre)}</b></div><ol>${s.etapes(ctx || {}).map((e) => `<li>${e}</li>`).join("")}</ol></div>`;
  }
  function html(ctx, o) {
    o = o || {}; ctx = ctx || {};
    const nom = ctx.titre ? String(ctx.titre).split(" (")[0] : "";
    return `<div class="panel diag-p">${o.titre === false ? "" : `<h3 style="margin-top:0">🩺 Dépanneur${nom ? " : " + esc(nom) : ""}</h3>`}
      <p class="muted" style="margin:0 0 6px">Colle ici le message d'Arduino IDE (zone « Sortie » en bas de la fenêtre), du moniteur série ou de la page de l'appareil : l'appli l'explique pas à pas, sans internet.</p>
      <textarea data-dg="t" rows="5" spellcheck="false" autocomplete="off" aria-label="Message à expliquer" placeholder="Exemple : fatal error: OneWire.h: No such file or directory">${esc(o.texte || "")}</textarea>
      <div class="btns" style="margin:6px 0"><button class="btn" data-dg="go">Expliquer</button><button class="btn sec" data-dg="coller">📋 Coller</button><button class="btn sec" data-dg="eff">Effacer</button></div>
      <div data-dg="r" aria-live="polite"></div><div data-dg="ia"></div>
      <h4 style="margin:12px 0 4px">Pas de message ? Choisis ce qui ne va pas</h4>
      <div class="chips" style="flex-wrap:wrap">${SYMPTOMES.map((s) => `<button class="chip" data-dgs="${s.id}" aria-expanded="false">${esc(s.titre)}</button>`).join("")}</div>
      <div data-dg="s"></div></div>`;
  }
  // hooks : { iaMode() → "cle" | "claude" | "", ia(texte) → Promise<{cause, etapes, verifier, autres} | {copie, msg}>, apercu(texte) → ce qui part, toast(t) }
  function bind(root, ctx, hooks, o) {
    if (!root) return; ctx = ctx || {}; hooks = hooks || {}; o = o || {};
    const q = (k) => root.querySelector(`[data-dg="${k}"]`), T = q("t"), RZ = q("r"), IAZ = q("ia"), SZ = q("s");
    if (!T) return;
    const iaM = () => (hooks.iaMode ? hooks.iaMode() : "");
    let tm = 0;
    const montre = () => {
      const m = iaM(), A = analyse(T.value, Object.assign({}, ctx, { ia: !!m }));
      RZ.innerHTML = resultatsHTML(A, !!m);
      if (!m || A.vide) { IAZ.innerHTML = ""; return; }
      if (IAZ.dataset.pour === T.value) return;
      IAZ.dataset.pour = T.value;
      IAZ.innerHTML = `<div class="note diag-ia"><b>🤖 Demander à l'IA</b> <span class="muted">— le message part sans ton Wi-Fi, ni tes adresses, ni ton nom d'utilisateur (retirés avant l'envoi)${ctx.code ? ", avec le programme du montage, lui aussi sans secret" : ""}.</span>
        <div class="btns" style="margin:6px 0"><button class="btn sec" data-dg="iago">🤖 ${m === "claude" ? "Préparer la demande pour mon assistant" : "Demander à l'IA"}</button></div>
        <details data-dg="apercu"><summary class="muted">Voir ce qui part</summary><pre style="white-space:pre-wrap;font-size:12px;max-height:240px;overflow:auto"></pre></details><div data-dg="iar" aria-live="polite"></div></div>`;
      const ap = IAZ.querySelector('[data-dg="apercu"]');
      ap.ontoggle = () => { if (ap.open) ap.querySelector("pre").textContent = hooks.apercu ? hooks.apercu(T.value) : masque(T.value); };
      IAZ.querySelector('[data-dg="iago"]').onclick = async (ev) => {
        const b = ev.currentTarget, out = IAZ.querySelector('[data-dg="iar"]');
        if (!hooks.ia) return; b.disabled = true; out.innerHTML = `<p><span class="spin"></span>${iaM() === "claude" ? "Préparation…" : "L'IA réfléchit…"}</p>`;
        try {
          const r = await hooks.ia(T.value);
          if (!r) out.innerHTML = "";
          else if (r.copie) out.innerHTML = `<p class="muted">${esc(r.msg || "La demande est copiée : colle-la dans ton assistant.")}</p>`;
          else out.innerHTML = `<div class="diag-r diag-info diag-iar"><div class="diag-t">🤖 <b>Ce qu'en dit l'IA</b></div>${r.cause ? `<p style="margin:4px 0">${esc(r.cause)}</p>` : ""}${(r.etapes || []).length ? `<ol>${r.etapes.slice(0, 15).map((e) => `<li>${esc(e)}</li>`).join("")}</ol>` : ""}${r.verifier ? `<p style="margin:4px 0"><b>Pour vérifier :</b> ${esc(r.verifier)}</p>` : ""}${(r.autres || []).length ? `<p class="muted" style="margin:4px 0">Autres causes possibles : ${r.autres.slice(0, 6).map(esc).join(" ; ")}</p>` : ""}<p class="muted" style="margin:4px 0">Réponse d'une IA : à vérifier avant de toucher au 230 V ou de dessouder quoi que ce soit.</p><p class="noprint iasig" style="margin:4px 0;font-size:13px"><a href="#" data-iasig="diag">⚑ Signaler cette réponse de l'IA</a></p></div>`;
        } catch (e) { out.innerHTML = `<p class="err">${esc(e && e.message ? e.message : String(e))}</p>`; }
        b.disabled = false;
      };
    };
    T.oninput = () => { clearTimeout(tm); tm = setTimeout(montre, 300); };
    q("go").onclick = montre;
    q("eff").onclick = () => { T.value = ""; RZ.innerHTML = ""; IAZ.innerHTML = ""; delete IAZ.dataset.pour; T.focus(); };
    q("coller").onclick = async () => {
      try { const t = navigator.clipboard && navigator.clipboard.readText ? await navigator.clipboard.readText() : ""; if (t) { T.value = t; montre(); return; } } catch (e) { /* refusé par le navigateur */ }
      T.focus(); if (hooks.toast) hooks.toast("Appuie longuement dans la case (ou Ctrl+V), puis « Coller ».", 5000);
    };
    root.querySelectorAll("[data-dgs]").forEach((b) => b.onclick = () => {
      const s = SYMPTOMES.find((x) => x.id === b.dataset.dgs), deja = b.classList.contains("on");
      root.querySelectorAll("[data-dgs]").forEach((x) => { x.classList.remove("on"); x.setAttribute("aria-expanded", "false"); });
      if (deja || !s) { SZ.innerHTML = ""; return; }
      b.classList.add("on"); b.setAttribute("aria-expanded", "true"); SZ.innerHTML = sympHTML(s, ctx);
    });
    if (o.sympt) { const b = root.querySelector(`[data-dgs="${o.sympt}"]`); if (b) b.click(); }
    if (T.value.trim()) montre();
  }
  // un texte collé ailleurs (recherche du catalogue) ressemble-t-il à un message d'erreur ?
  const RESSEMBLE = /fatal error|error\s*:|No such file or directory|avrdude|esptool|A fatal error occurred|Failed to connect|Sketch too big|Croquis trop|Guru Meditation|Brownout|exit status \d|stk500|not in sync|was not declared|Compilation error|Erreur de compilation|[ÉE]chec du t[ée]l[ée]versement|Failed uploading|rst:0x|Box introuvable|Mot de passe refuse/i;
  const ressemble = (t) => String(t || "").length >= 12 && RESSEMBLE.test(String(t || ""));

  G.DIAG = { REGLES, SYMPTOMES, LIBS, SCHEMAS, lire, analyse, masque, html, bind, resultatsHTML, ressemble };
})(typeof window !== "undefined" ? window : globalThis);
