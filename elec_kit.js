/* Électronique « clé en main » : à partir d'une description du montage (blocs, liaisons, câbles extérieurs, niveau),
   l'appli calcule le schéma de câblage, le bilan d'alimentation, la section des câbles, le coffret et son implantation
   sur rail DIN, les presse-étoupes, la nomenclature chiffrée, le montage pas à pas, les essais et le programme du niveau choisi. */
(function (G) {
  "use strict";
  // ---------- bibliothèque de composants ----------
  // din : largeur en modules de 18 mm sur rail DIN (0 = hors coffret) ; ma5 / ma12 : consommation (mA) sur le 5 V / 12 V
  const LIB = {
    nano: { w: 57, h: 43, nom: "Arduino Nano sur carte d'extension à borniers à vis", ref: "Arduino A000005 ✓ (RS 696-1667) ou clone USB-C ; carte « Nano Terminal Adapter »", ou: "RS, Conrad, AZ-Delivery", prix: 14, din: 4, ma5: 40 },
    esp32: { w: 70, h: 60, nom: "ESP32 DevKit 38 broches sur carte d'extension à borniers", ref: "Espressif ESP32-DevKitC-32E ✓ (Mouser 356-ESP32-DEVKITC32E) ; carte borniers 38 broches", ou: "Mouser, RS, Conrad, AZ-Delivery", prix: 18, din: 5, ma5: 180 },
    max31865: { nom: "Module MAX31865 version PT1000 (résistance de référence 4 300 Ω)", ref: "Adafruit 3648 (Gotronic 35867) — pas la 3328, qui est la version PT100", ou: "Gotronic, Mouser", prix: 12, din: 2, ma5: 5 },
    pt1000: { nom: "Sonde PT1000 à plongeur Ø6 × 50 mm, câble silicone 1,5 m (−50 / +200 °C)", ref: "sonde PT1000 « capteur solaire » (câble silicone)", ou: "magasins solaire, Conrad", prix: 14, din: 0 },
    ds18: { nom: "Sonde DS18B20 étanche inox, câble 2 m", ref: "DS18B20 version câblée", ou: "RS, Conrad", prix: 3, din: 0, ma5: 2 },
    mosfet: { nom: "Module MOSFET logique D4184 (15 A) sur support DIN", ref: "module MOSFET D4184 ; diode 1N5822 en roue libre", ou: "Conrad, AZ-Delivery", prix: 4, din: 2 },
    ssr: { nom: "Relais statique modulaire DIN, entrée 3–32 V CC, sortie 230 V CA ≥ 2 A", ref: "relais statique DIN (Finder série 77, Carlo Gavazzi, Crydom)", ou: "RS, Farnell, Würth", prix: 22, din: 1, ma5: 12 },
    buck: { w: 43, h: 21, nom: "Convertisseur 12 V → 5 V 3 A (LM2596 ou MP1584) sur support DIN", ref: "DFRobot DFR0379 ✓ (LM2596 avec afficheur de tension : Farnell 3769933, Mouser) ou module LM2596 générique réglé à 5,1 V", ou: "Farnell, Mouser, AZ-Delivery, Amazon", prix: 4, din: 3 },
    oled: { w: 27, h: 27, nom: "Écran OLED 0,96\" I2C SSD1306 (derrière la porte transparente)", ref: "module 128 × 64 I2C", ou: "Conrad, AZ-Delivery", prix: 5, din: 0, ma5: 20, interne: 1 },
    bouton: { nom: "Bouton poussoir étanche IP67 Ø16 mm (sur le côté du coffret)", ref: "bouton IP67 16 mm à fermeture", ou: "RS, Conrad", prix: 4, din: 0, interne: 1 },
    led: { nom: "Voyant LED rouge Ø8 mm + résistance 330 Ω", ref: "voyant 8 mm 5 V", ou: "RS, Conrad", prix: 2, din: 0, interne: 1 },
    debit: { nom: "Débitmètre à effet Hall YF-B5 (½\", jusqu'à 110 °C) + pont 10 kΩ / 20 kΩ", ref: "YF-B5 laiton", ou: "Conrad, AZ-Delivery", prix: 9, din: 0, ma5: 15 },
    pression: { nom: "Capteur de pression ¼\" 0–6 bar, sortie 0,5–4,5 V + pont 10 kΩ / 20 kΩ", ref: "transmetteur de pression 5 V inox", ou: "Conrad, AZ-Delivery", prix: 15, din: 0, ma5: 10 },
    pompe12: { nom: "Pompe de circulation 12 V CC eau chaude (110 °C)", ref: "pompe solaire 12 V à balais ou à entrée vitesse", ou: "magasins solaire, Amazon", prix: 45, din: 0 },
    circ230: { nom: "Circulateur 230 V « solaire »", ref: "Grundfos UPM3 Solar ou Wilo Para ST solaire", ou: "négoces chauffage", prix: 140, din: 0 },
    contacteur: { nom: "Contacteur modulaire 25 A 2 NO, bobine 230 V", ref: "Hager ESC225 ; Schneider Acti9 iCT 25 A", ou: "Würth, Legallais, Rexel", prix: 30, din: 1 },
    tmc: { w: 45, h: 35, nom: "Driver de moteur pas à pas TMC2209 (silencieux) sur carte porte-driver + condensateur 100 µF", ref: "Adafruit 6121 ✓ (TMC2209 sur borniers, Mouser / DigiKey 1528-6121-ND, ≈ 9 €) ; Trinamic TMC2209 SilentStepStick (Farnell 3131532, stock variable) ; BigTreeTech TMC2209 V1.3 (Amazon) + support à borniers. Mode autonome 1/8 de pas : MS1 et MS2 à la masse", ou: "Mouser, DigiKey, Farnell, Amazon", prix: 9, din: 0, ma5: 5 },
    nema17: { nom: "Moteur pas à pas NEMA 17 (0,4 N·m, 1,5 A) + câble 4 fils", ref: "RS PRO 535-0489 ✓ (0,44 N·m, 1,68 A, axe Ø 5 à méplat, en stock RS) ; moins cher : StepperOnline 17HS15-1504S-X1 (0,45 N·m, 1,5 A, ≈ 9 €) ou 17HS4401", ou: "RS, StepperOnline, Amazon", prix: 12, din: 0 },
    hx711: { w: 35, h: 22, nom: "Amplificateur de balance HX711", ref: "SparkFun SEN-13879 ✓ (Mouser 474-SEN-13879 ; RS 283-6587 indisponible) ou module HX711 vert générique", ou: "Mouser, DigiKey, AZ-Delivery", prix: 3, din: 0, ma5: 2 },
    cellule: { nom: "Cellule de charge en barre 1 kg (chat) ou 5 kg (chien)", ref: "Adafruit 4540 (1 kg) ou 4541 (5 kg) ✓ (Mouser 485-4541) ; cellule en barre générique 1 / 5 kg à 4 fils", ou: "Mouser, Adafruit, AZ-Delivery", prix: 6, din: 0 },
    rtc: { w: 38, h: 22, nom: "Horloge DS3231 avec pile CR2032 (garde l'heure sans courant)", ref: "Adafruit 3013 ✓ (DS3231, Mouser 485-3013, ≈ 15 €) ; générique ZS-042 (≈ 3 €) : retirer la diode de charge si pile CR2032 non rechargeable", ou: "Mouser, AZ-Delivery, Amazon", prix: 4, din: 0, ma5: 1 },
    vl53: { nom: "Capteur laser de distance VL53L0X (niveau du réservoir)", ref: "Adafruit 3317 ✓ (VL53L0X, DigiKey 1528-1814-ND, The Pi Hut) ou module VL53L0X générique", ou: "DigiKey, Mouser, AZ-Delivery", prix: 6, din: 0, ma5: 20 },
    fdxb: { w: 40, h: 22, nom: "Lecteur de puce d'identification animale 134,2 kHz FDX-B (WL-134) + bobine", ref: "module « WL-134 » 134,2 kHz FDX-B ISO 11784/85, sortie TTL 9600 bauds, livré avec antenne 97 × 97 mm (≈ 17 à 25 € sur eBay / AliExpress, chercher « WL-134 134.2K AGV FDX-B »)", ou: "eBay, AliExpress", prix: 15, din: 0, ma5: 50 },
    rdm6300: { w: 38, h: 19, nom: "Lecteur RFID 125 kHz RDM6300 + antenne (sous la gamelle)", ref: "Seeed 113990014 ✓ (RDM6300 « 125 kHz RFID module UART », DigiKey 113990014-ND, Seeed) ; médailles EM4100 125 kHz", ou: "DigiKey, Seeed, AZ-Delivery", prix: 6, din: 0, ma5: 50 },
    ups: { w: 70, h: 50, nom: "Module de secours DC-UPS 12 V + batterie plomb 12 V 1,3 Ah", ref: "mini-onduleur CC 12 V 1 A (ex. MHPower DL181-12, ≈ 28 €) ou module DC-UPS + batterie AGM 12 V 1,3 Ah", ou: "Kaufland, Amazon, Conrad", prix: 35, din: 0 },
    relais1: { nom: "Module 1 relais 10 A à optocoupleur sur support DIN", ref: "module relais 1 voie (cavalier JD-VCC)", ou: "Conrad, AZ-Delivery", prix: 4, din: 3, ma5: 75 },
    relais4: { nom: "Module 4 relais 10 A à optocoupleurs sur support DIN", ref: "module 4 relais, cavalier JD-VCC retiré (VCC 3,3 V, JD-VCC 5 V)", ou: "Conrad, AZ-Delivery", prix: 8, din: 4, ma5: 300 },
    relais8: { nom: "Module 8 relais 10 A à optocoupleurs sur support DIN", ref: "module 8 relais, cavalier JD-VCC retiré", ou: "Conrad, AZ-Delivery", prix: 12, din: 7, ma5: 600 },
    transfo24: { nom: "Transformateur modulaire 230 V / 24 V CA 25 VA (électrovannes)", ref: "transformateur de sécurité DIN 24 V (Legrand, Hager, Schneider)", ou: "Würth, Legallais, Rexel", prix: 30, din: 2 },
    vanne12: { nom: "Électrovanne 12 V CC ¾\" normalement fermée", ref: "électrovanne 12 V NF (diode 1N4007 en parallèle)", ou: "Conrad, jardineries", prix: 12, din: 0 },
    vanne24: { nom: "Électrovanne d'arrosage 24 V CA 1 pouce", ref: "Rain Bird 100-DV ou Hunter PGV", ou: "jardineries, négoces arrosage", prix: 25, din: 0 },
    solcap: { nom: "Capteur d'humidité du sol capacitif v1.2 (résiné)", ref: "capteur capacitif v1.2 (pas le modèle à fourche)", ou: "Conrad, AZ-Delivery", prix: 3, din: 0, ma5: 5 },
    pluvio: { nom: "Capteur de pluie à contact sec", ref: "Hunter Mini-Clik ou Rain Bird RSD-BEx", ou: "jardineries, négoces arrosage", prix: 30, din: 0 },
    flotteur: { nom: "Interrupteur à flotteur à contact sec (inox ou PP)", ref: "flotteur à câble ou tige", ou: "Conrad, jardineries", prix: 5, din: 0 },
    jsn: { nom: "Capteur à ultrasons étanche JSN-SR04T (niveau de la cuve)", ref: "JSN-SR04T v3", ou: "Conrad, AZ-Delivery", prix: 9, din: 0, ma5: 30 },
    pompe230: { nom: "Pompe de surface ou immergée 230 V", ref: "pompe d'arrosage / de relevage 230 V", ou: "jardineries, négoces", prix: 120, din: 0 },
    relaisAuto: { nom: "Relais de puissance 12 V 40 A (type automobile) + support, commandé par module MOSFET", ref: "relais Bosch 0 332 019 150 ou équivalent + support à vis ; diode 1N4007 sur la bobine", ou: "Würth, centres auto, Conrad", prix: 14, din: 3, ma5: 0 },
    ina226: { nom: "Module INA226 (tension, courant) + shunt externe", ref: "module INA226 (retirer R100) ; shunt 50 A / 75 mV ou 100 A / 75 mV", ou: "Conrad, AZ-Delivery", prix: 14, din: 2, ma5: 1 },
    buzzer: { nom: "Buzzer actif 5 V (alarme)", ref: "buzzer actif 5 V", ou: "Conrad, RS", prix: 1, din: 0, ma5: 30, interne: 1 },
    drv8871: { nom: "Pont en H DRV8871 (3,6 A, protégé) sur support DIN", ref: "module DRV8871", ou: "Conrad, Adafruit (revendeurs), AZ-Delivery", prix: 8, din: 2, ma5: 2 },
    motoreduc: { nom: "Motoréducteur 12 V 10–30 tr/min + tambour de ficelle", ref: "motoréducteur 37 mm 12 V", ou: "Conrad, AZ-Delivery", prix: 14, din: 0 },
    fdc: { nom: "Fins de course étanches (microrupteurs à levier IP67)", ref: "microrupteur IP67 à galet", ou: "RS, Conrad", prix: 4, din: 0 },
    ldr: { nom: "Photorésistance (LDR) + 10 kΩ, dans un tube transparent", ref: "LDR GL5528", ou: "Conrad, RS", prix: 1, din: 0 },
    sct013: { nom: "Pince ampèremétrique SCT-013-030 (30 A → 1 V) + 2 × 10 kΩ + 10 µF (point milieu)", ref: "YHDC SCT-013-030", ou: "Conrad, AZ-Delivery, Amazon", prix: 9, din: 0 },
    relais230: { nom: "Relais d'interface bobine 230 V CA (détection secteur, contact sec)", ref: "Finder 38.51.0.240.0060 ou équivalent", ou: "Würth, Legallais, Farnell", prix: 16, din: 1 },
    ilsPorte: { nom: "Contact de porte ILS + aimant", ref: "contact magnétique NF", ou: "Conrad, RS", prix: 3, din: 0 },
    resist: { nom: "Résistance d'appoint du ballon (existante ou kit 1,5–3 kW)", ref: "résistance blindée stéatite du ballon", ou: "négoces chauffage", prix: 0, din: 0 },
  };
  const ALIMS = [["Mean Well HDR-15-12 (12 V 1,25 A, rail DIN)", 15, 1, 22], ["Mean Well HDR-30-12 (12 V 2 A, rail DIN)", 24, 2, 28], ["Mean Well HDR-60-12 (12 V 4,5 A, rail DIN)", 54, 3, 38], ["Mean Well HDR-100-12N (12 V 7,1 A, rail DIN)", 85, 4, 55]];
  const ADAPT = [["Bloc secteur 12 V 1 A certifié CE (jack 5,5 × 2,1 mm)", 12, 0, 12], ["Bloc secteur 12 V 2 A certifié CE (jack 5,5 × 2,1 mm)", 24, 0, 15], ["Bloc secteur 12 V 3 A certifié CE (jack 5,5 × 2,1 mm)", 36, 0, 19], ["Bloc secteur 12 V 5 A certifié CE (jack 5,5 × 2,1 mm)", 60, 0, 25]];
  // implantation sur une plaque (électronique intégrée dans un meuble) : rangées successives
  function plaque(items, Wp) {
    let x = 8, y = 8, hr = 0; const pos = [];
    items.forEach((it, i) => { if (x + it.w + 8 > Wp) { x = 8; y += hr + 10; hr = 0; } pos.push({ ...it, x, y, n: i + 1 }); x += it.w + 10; hr = Math.max(hr, it.h); });
    const Hp = y + hr + 8, k = 2.2;
    let s = `<svg viewBox="0 0 ${Wp * k + 20} ${Hp * k + 40}" style="width:100%;max-width:${Wp * k + 20}px;height:auto;background:#fff;border:1px solid #ddd;border-radius:8px;font-family:system-ui,sans-serif" role="img" aria-label="Implantation sur la plaque"><rect x="10" y="10" width="${Wp * k}" height="${Hp * k}" rx="6" fill="#f3e9d8" stroke="#8b5a2b"/>`;
    pos.forEach((q) => { s += `<rect x="${10 + q.x * k}" y="${10 + q.y * k}" width="${q.w * k}" height="${q.h * k}" rx="4" fill="${q.c || "#e7f5ff"}" stroke="#495057"/><circle cx="${10 + (q.x + q.w / 2) * k}" cy="${10 + (q.y + q.h / 2) * k}" r="11" fill="#fff" stroke="#495057"/><text x="${10 + (q.x + q.w / 2) * k}" y="${14 + (q.y + q.h / 2) * k}" font-size="11" font-weight="700" text-anchor="middle">${q.n}</text>`;
      [[q.x + 3, q.y + 3], [q.x + q.w - 3, q.y + 3], [q.x + 3, q.y + q.h - 3], [q.x + q.w - 3, q.y + q.h - 3]].forEach(([a, b]) => { s += `<circle cx="${10 + a * k}" cy="${10 + b * k}" r="2.5" fill="#868e96"/>`; }); });
    s += `<text x="10" y="${Hp * k + 30}" font-size="11" fill="#666">Plaque de contreplaqué 5 mm, ${Math.round(Wp)} × ${Math.round(Hp)} mm</text></svg>`;
    return { svg: s + `<p class="muted" style="margin:4px 0">Points gris : entretoises nylon M3 × 10 (la plaque ne touche pas les soudures).</p><ol style="font-size:13.5px;margin-top:6px;columns:2;column-gap:24px">${pos.map((q) => `<li>${esc(q.nom)}</li>`).join("")}</ol>`, Hp };
  }
  const COFFRETS = [[8, 1, "Coffret étanche IP65, porte transparente, 1 rangée 8 modules", 35], [12, 1, "Coffret étanche IP65, porte transparente, 1 rangée 12 modules", 45], [24, 2, "Coffret étanche IP65, porte transparente, 2 rangées 24 modules", 75], [36, 3, "Coffret étanche IP65, porte transparente, 3 rangées 36 modules", 110], [48, 4, "Coffret étanche IP65, porte transparente, 4 rangées 48 modules", 150]];
  const SECT = [0.25, 0.5, 0.75, 1, 1.5, 2.5, 4, 6, 10], FUS = [0.5, 1, 1.6, 2, 3.15, 4, 5, 6.3, 8, 10, 16, 20];
  const COUL = { "+12V": "#d62828", "+24V": "#a61e4d", "+5V": "#f08c00", "3V3": "#f08c00", GND: "#222", DATA: "#e9b400", PWM: "#7b2cbf", I2C: "#1c7ed6", SPI: "#2b8a3e", AN: "#0c8599", ON: "#c2255c", PT: "#868e96", L: "#8b5a2b", N: "#1864ab", PE: "#5c940d" };
  const fr = (x, d) => Number(x).toLocaleString("fr-FR", { maximumFractionDigits: d == null ? 1 : d });
  const esc = (t) => String(t == null ? "" : t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  // ---------- câbles ----------
  function cable(run) {
    const out = { ...run };
    if (run.t === "dc") { // chute de tension ≤ 3 %
      const Smin = 2 * run.L * run.I * 0.0175 / (0.03 * run.U); out.S = SECT.find((s) => s >= Math.max(Smin, 0.75)) || 10;
      out.chute = 2 * run.L * run.I * 0.0175 / out.S / run.U * 100; out.ref = (run.ext ? "H07RN-F" : "H05VV-F") + " 2 × " + fr(out.S, 2) + " mm²"; out.od = out.S <= 1 ? 7 : out.S <= 2.5 ? 9.5 : 11;
      out.note = "Chute de tension " + fr(out.chute, 1) + " % (≤ 3 %)."; }
    else if (run.t === "ac") { out.S = run.I > 13 ? 4 : run.I > 8 ? 2.5 : 1.5; out.ref = "H07RN-F 3G" + fr(out.S, 1) + " (phase, neutre, terre)"; out.od = out.S <= 1.5 ? 9.5 : out.S <= 2.5 ? 11.5 : 13.5;
      out.note = run.prot ? "Protégé par le " + run.prot + "." : "Protégé par disjoncteur " + (out.S >= 4 ? 25 : out.S >= 2.5 ? 16 : 10) + " A courbe C (NF C 15-100)."; }
    else if (run.t === "pt") { out.S = 0.75; out.ref = "Câble silicone de la sonde, puis 2 × 0,75 mm² (boîte de dérivation étanche)"; out.od = 6.5;
      const R = 2 * run.L * 0.0175 / 0.75, err = R / 3.85; out.note = "Erreur due au câble : +" + fr(err, 2) + " °C (" + fr(R, 2) + " Ω de boucle sur une PT1000), " + (err < 0.5 ? "négligeable." : "à corriger dans le programme (OFFSET_CAPTEUR).") + " Ne pas passer à côté de câbles 230 V."; out.err = err; }
    else { out.S = 0.25; out.ref = "LiYCY 3 × 0,25 mm² blindé (ou câble d'alarme 2 paires)"; out.od = 5;
      out.note = run.t === "ds" ? (run.L > 20 ? "Plus de 20 m : mettre la résistance de tirage à 2,2 kΩ au lieu de 4,7 kΩ ; blindage relié au GND côté coffret seulement." : "Blindage relié au GND côté coffret seulement.") : "Blindage au GND côté coffret ; écarter de 10 cm des câbles 230 V."; }
    out.pe = out.od <= 9 ? "M16" : out.od <= 12 ? "M20" : "M25";
    out.m = Math.ceil(run.L * 1.1 + 0.5);
    return out;
  }
  const fusible = (I) => FUS.find((f) => f >= I * 1.25) || 20;

  // ---------- schéma de câblage (SVG) ----------
  function schema(B) {
    const W = 980, col = { L: 10, M: 400, R: 720 }, wB = 250, wM = 180, pinH = 15, head = 22;
    const left = B.blocs.filter((b) => b.side === "L"), right = B.blocs.filter((b) => b.side === "R"), mcu = B.blocs.find((b) => b.side === "M");
    const place = (arr) => { let y = 20; arr.forEach((b) => { b.y = y; b.h = head + b.pins.length * pinH + 6; y += b.h + 18; }); return y; };
    const hL = place(left), hR = place(right);
    const wires = B.fils.map((f) => { const [ba, pa] = f.a.split("."), [bb, pb] = f.b.split("."); return { f, A: B.blocs.find((x) => x.id === ba), pa, Bm: B.blocs.find((x) => x.id === bb), pb }; });
    const pinY = (b, p) => b.y + head + b.pins.findIndex((x) => x[0] === p) * pinH + 10;
    // broches de la carte : à gauche celles reliées aux blocs de gauche, à droite les autres, triées par hauteur
    const mL = wires.filter((w) => w.A.side === "L").sort((a, b) => pinY(a.A, a.pa) - pinY(b.A, b.pa)), mR = wires.filter((w) => w.A.side === "R").sort((a, b) => pinY(a.A, a.pa) - pinY(b.A, b.pa));
    const mPins = Math.max(mL.length, mR.length) + mcu.pins.length;
    mcu.h = head + mPins * pinH + 10; mcu.y = Math.max(20, (Math.max(hL, hR) - mcu.h) / 2);
    const H = Math.max(hL, hR, mcu.y + mcu.h + 20) + 30;
    let s = `<svg viewBox="0 0 ${W} ${H}" style="width:100%;min-width:860px;height:auto;background:#fff;border:1px solid #ddd;border-radius:8px;font-family:system-ui,sans-serif" role="img" aria-label="Schéma de câblage">`;
    const tag = (x, y, net, anchor) => `<rect x="${anchor === "end" ? x - 44 : x}" y="${y - 8}" width="44" height="14" rx="3" fill="${COUL[net] || "#555"}"/><text x="${anchor === "end" ? x - 22 : x + 22}" y="${y + 3}" font-size="9.5" fill="#fff" text-anchor="middle" font-weight="700">${esc(net)}</text>`;
    const boite = (b, x, w) => { let t = `<rect x="${x}" y="${b.y}" width="${w}" height="${b.h}" rx="6" fill="#f8f9fa" stroke="#495057"/><text x="${x + 8}" y="${b.y + 15}" font-size="11.5" font-weight="700" fill="#212529">${esc(b.titre)}</text>`;
      b.pins.forEach((p, i) => { const y = b.y + head + i * pinH + 10, droite = b.side === "L";
        t += `<text x="${droite ? x + w - 8 : x + 8}" y="${y + 4}" font-size="10.5" text-anchor="${droite ? "end" : "start"}" fill="#343a40">${esc(p[0])}</text>`;
        if (p[1]) t += droite ? tag(x - 4, y, p[1], "end") : tag(x + w + 4, y, p[1]); });
      return t; };
    left.forEach((b) => { s += boite(b, col.L + 48, wB - 48); });
    right.forEach((b) => { s += boite(b, col.R, wB - 48); });
    // carte
    s += `<rect x="${col.M}" y="${mcu.y}" width="${wM}" height="${mcu.h}" rx="8" fill="#e7f5ff" stroke="#1864ab" stroke-width="1.5"/><text x="${col.M + wM / 2}" y="${mcu.y + 15}" font-size="12" font-weight="700" text-anchor="middle" fill="#1864ab">${esc(mcu.titre)}</text>`;
    mcu.pins.forEach((p, i) => { const y = mcu.y + head + i * pinH + 10; s += `<text x="${col.M + 8}" y="${y + 4}" font-size="10.5" fill="#343a40">${esc(p[0])}</text>` + tag(col.M + wM - 48, y, p[1]); });
    const base = mcu.y + head + mcu.pins.length * pinH;
    const trace = (arr, gauche) => arr.forEach((w, k) => {
      const y1 = pinY(w.A, w.pa), y2 = base + k * pinH + 10, c = COUL[w.f.t] || "#555";
      const x1 = gauche ? col.L + wB : col.R, x2 = gauche ? col.M : col.M + wM, lane = gauche ? x1 + 20 + k * (110 / Math.max(1, arr.length)) : x1 - 20 - k * (110 / Math.max(1, arr.length));
      s += `<path d="M${x1} ${y1} H${lane} V${y2} H${x2}" fill="none" stroke="${c}" stroke-width="2"/><circle cx="${x1}" cy="${y1}" r="2.6" fill="${c}"/><circle cx="${x2}" cy="${y2}" r="2.6" fill="${c}"/>`;
      s += `<text x="${gauche ? x2 + 6 : x2 - 6}" y="${y2 + 4}" font-size="10.5" font-weight="700" text-anchor="${gauche ? "start" : "end"}" fill="${c}">${esc(w.pb)}</text>`;
      if (w.f.lab) s += `<text x="${(lane + x2) / 2}" y="${y2 - 3}" font-size="9" text-anchor="middle" fill="#666">${esc(w.f.lab)}</text>`;
    });
    trace(mL, true); trace(mR, false);
    return s + `<text x="10" y="${H - 10}" font-size="10" fill="#666">Étiquettes de couleur = alimentation commune (tous les +5 V ensemble, tous les GND ensemble…). Traits = liaisons de signal, broche par broche.</text></svg>`;
  }
  function chaine(rows) {
    const W = 920, gap = 22, rh = 64, nMax = Math.max(...rows.map((r) => r.length)), bw = Math.min(150, (W - 20 - gap * (nMax - 1)) / nMax); let s = `<svg viewBox="0 0 ${W} ${rows.length * (rh + 16) + 10}" style="width:100%;height:auto;background:#fff;border:1px solid #ddd;border-radius:8px;font-family:system-ui,sans-serif" role="img" aria-label="Schéma d'alimentation">`;
    rows.forEach((r, j) => { const y = 10 + j * (rh + 16); r.forEach((b, i) => { const x = 10 + i * (bw + gap), c = b.c || "#495057";
      s += `<rect x="${x}" y="${y}" width="${bw}" height="${rh}" rx="6" fill="#fff" stroke="${c}" stroke-width="1.6"/>`;
      String(b.t).split("\n").forEach((l, k) => { s += `<text x="${x + bw / 2}" y="${y + 18 + k * 14}" font-size="${k ? 10 : 11}" ${k ? "" : 'font-weight="700"'} text-anchor="middle" fill="${k ? "#555" : c}">${esc(l)}</text>`; });
      if (i < r.length - 1) s += `<path d="M${x + bw + 2} ${y + rh / 2} h${gap - 6}" stroke="#495057" stroke-width="2" marker-end="url(#fl)"/>`; }); });
    return s + `<defs><marker id="fl" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="#495057"/></marker></defs></svg>`;
  }
  // ---------- implantation sur rail DIN ----------
  function implantation(items, cof) {
    const mod = 18, W = 40 + cof[0] / cof[1] * mod * 2.2, rows = cof[1], rh = 120; let x = 20, row = 0;
    let s = `<svg viewBox="0 0 ${W} ${rows * rh + 30}" style="width:100%;max-width:${Math.min(920, W * 1.2)}px;height:auto;background:#fff;border:1px solid #ddd;border-radius:8px;font-family:system-ui,sans-serif" role="img" aria-label="Implantation dans le coffret">`;
    for (let r = 0; r < rows; r++) s += `<rect x="12" y="${20 + r * rh + 48}" width="${W - 24}" height="10" fill="#ced4da"/>`;
    const lim = cof[0] / cof[1];
    let used = 0;
    items.forEach((it, i) => { it.n = i + 1; if (used + it.din > lim && row < rows - 1) { row++; used = 0; x = 20; }
      const w = it.din * mod * 2.2 - 4, y = 20 + row * rh + 8;
      s += `<rect x="${x}" y="${y}" width="${w}" height="90" rx="4" fill="${it.c || "#f1f3f5"}" stroke="#495057"/>`;
      s += `<circle cx="${x + w / 2}" cy="${y + 22}" r="11" fill="#fff" stroke="#495057"/><text x="${x + w / 2}" y="${y + 26}" font-size="11" font-weight="700" text-anchor="middle">${it.n}</text>`;
      if (w > 70) { const mots = it.nom.split(" "), lignes = []; let l = ""; mots.forEach((m) => { if ((l + " " + m).length * 5.4 > w - 8 && l) { lignes.push(l); l = m; } else l = l ? l + " " + m : m; }); lignes.push(l); lignes.slice(0, 4).forEach((t, k) => { s += `<text x="${x + w / 2}" y="${y + 48 + k * 11}" font-size="9" text-anchor="middle" fill="#212529">${esc(t)}</text>`; }); }
      x += w + 4; used += it.din; });
    return s + `<text x="12" y="${rows * rh + 22}" font-size="10" fill="#666">Vue de face, porte ouverte · ${esc(cof[2])}</text></svg><ol style="font-size:13.5px;margin-top:6px;columns:2;column-gap:24px">${items.map((it) => `<li>${esc(it.nom)} <span class="muted">(${it.din} mod.)</span></li>`).join("")}</ol>`;
  }
  function faceInf(pes) {
    const W = 420, n = pes.length; let s = `<svg viewBox="0 0 ${W} 90" style="width:100%;max-width:420px;height:auto;background:#fff;border:1px solid #ddd;border-radius:8px;font-family:system-ui,sans-serif" role="img" aria-label="Perçage de la face inférieure"><rect x="10" y="20" width="${W - 20}" height="50" rx="6" fill="#f8f9fa" stroke="#495057"/>`;
    pes.forEach((p, i) => { const x = 10 + (W - 20) * (i + 1) / (n + 1), r = p.pe === "M16" ? 8 : p.pe === "M20" ? 10 : 12.5; s += `<circle cx="${x}" cy="45" r="${r}" fill="#fff" stroke="#495057"/><text x="${x}" y="49" font-size="8.5" text-anchor="middle">${p.pe}</text><text x="${x}" y="84" font-size="8.5" text-anchor="middle" fill="#555">${esc(p.court)}</text>`; });
    return s + `<text x="12" y="13" font-size="10" fill="#666">Face inférieure (les câbles entrent par le bas : l'eau ne suit pas le câble)</text></svg>`;
  }

  // ---------- calcul complet d'un montage ----------
  // nom de sujet ntfy : lettres, chiffres, « - » et « _ », 64 caractères au plus (rien d'autre ne peut entrer dans un programme)
  const nomSujet = (v) => String(v == null ? "" : v).replace(/[^A-Za-z0-9_-]/g, "").slice(0, 64);
  // groupes des « Réglages du programme »
  const GRP_NET = "Wi-Fi et réseau", GRP_MES = "Mesures et affichage", GRP_ETAL = "Corrections des sondes (étalonnage)", GRP_TEL = "Alertes sur le téléphone (ntfy)", GRP_APP = "Écran « Mes appareils » de l'appli";
  function calc(id, p0, sansPlace) {
    const K = KITS[id]; const p = {}; K.params.forEach((d) => { let v = p0 && p0[d.id] != null && p0[d.id] !== "" ? (d.type === "num" ? Number(p0[d.id]) : p0[d.id]) : d.def;
      if (d.type === "num") { if (!isFinite(v)) v = d.def; if (d.min != null) v = Math.max(d.min, v); if (d.max != null) v = Math.min(d.max, v); }
      if (d.type === "txt") v = d.net ? NETS[d.net](v) : nomSujet(v);   // sujets ntfy : lettres, chiffres, - et _ ; nom sur le réseau, adresse : nettoyés (rien d'autre n'entre dans le programme)
      if (d.auto && (!p0 || p0[d.id] == null || p0[d.id] === "")) v = null;   // valeur prévue par l'appli tant qu'on ne la change pas
      else if (d.auto && d.type === "sel" && !d.options.some((o) => String(o[0]) === String(v))) v = null;
      p[d.id] = v; });
    if (p0 && p0.wifi != null && p0.wifi !== "") p.wifi = String(p0.wifi).slice(0, 40);   // Wi-Fi choisi (wifi.js) : seulement son repère, jamais le nom ni le mot de passe
    const B = K.build(p);
    finitionCode(id, p, B);
    // alimentation
    const ma5 = B.blocs.reduce((a, b) => a + (LIB[b.k] && LIB[b.k].ma5 || 0) * (b.q || 1), 0) + (B.ma5 || 0), w12 = B.w12 || 0;
    const meuble = B.boitier === "meuble", bat = !!B.batterie, AL = meuble ? (B.autonome ? [[B.autonome[0], 999, 0, B.autonome[1]]] : ADAPT) : bat ? [[B.source || "Alimentation par la batterie " + B.batterie + " V (fusible 2 A)", 999, 0, 0]] : ALIMS;
    const I12 = (w12 + ma5 / 1000 * 5 / 0.85) / 12, fus12 = fusible(I12);
    const P = (w12 + ma5 / 1000 * 5 / 0.85) * 1.3, alim = B.alimForce || AL.find((a) => a[1] >= P) || AL[AL.length - 1];
    // câbles extérieurs
    const runs = B.runs.map((x) => x.ref ? Object.assign({ m: Math.ceil(x.L * 1.1 + 0.3), pe: "passe-câble", note: x.note || "" }, x) : cable(x));
    if (meuble) {
      const items = B.blocs.filter((b) => LIB[b.k] && LIB[b.k].w && !b.dehors).map((b) => ({ nom: b.titre || LIB[b.k].nom, w: LIB[b.k].w, h: LIB[b.k].h, c: b.k === "esp32" || b.k === "nano" ? "#e7f5ff" : "#f1f3f5" }));
      items.push({ nom: B.bornier || (B.autonome ? "Bornier d'alimentation (+5 V, 3,3 V, GND) Wago 221" : "Bornier d'alimentation (+12 V, +5 V, GND) Wago 221"), w: 40, h: 20, c: "#ebfbee" });
      const pl = plaque(items, B.plaqueL || 180);
      const bom = [];
      B.blocs.forEach((b) => { const L = LIB[b.k]; if (L) bom.push([b.titre || L.nom, b.q || 1, L.prix, L.ref, L.ou, "lib:" + b.k]); });
      (B.extra || []).forEach((x) => bom.push(x));
      if (B.autonome) bom.push([B.autonome[0], 1, B.autonome[1], B.autonome[2], B.autonome[3]]); else bom.push([alim[0], 1, alim[3], "Mean Well GST25E12-P1J ✓ (12 V 2,08 A, RS 117-6178) ou équivalent certifié", "RS, Farnell, Conrad"], ["Embase jack 5,5 × 2,1 mm + interrupteur à bascule + porte-fusible en ligne " + fr(fus12, 2) + " A", 1, 6, "embase jack châssis, interrupteur 6 A", "RS, Conrad"]);
      bom.push(
        ["Plaque de contreplaqué 5 mm + entretoises nylon M3 × 10 + vis", 1, 6, "kit entretoises M3", "Würth, Conrad"], ["Bornier Wago 221 (5 entrées) × 3", 3, 1.2, "Wago 221-415 ✓ (RS 883-7557, sachet de 10)", "Würth, RS"], ["Fils de câblage 0,5 mm², gaine thermo, serre-câbles, passe-câbles", 1, 10, "assortiment", "Würth"]);
      const total = bom.reduce((a, x) => a + (typeof x[1] === "number" ? x[1] : parseFloat(x[1]) || 1) * x[2], 0);
      return { K, p, B, alim, P, I12: (w12 + ma5 / 1000 * 5 / 0.85) / 12, fus12, ma5, runs, meuble, pl, bom, total, code: B.code, biblio: B.biblio };
    }
    // éléments sur rail
    const rail = bat ? [{ nom: B.source ? "Porte-fusible sectionneur 10 × 38, fusible 2 A gG (alimentation de l'électronique depuis le panneau)" : "Porte-fusible sectionneur 10 × 38, fusible 2 A gG (alimentation du coffret depuis la batterie)", din: 1, c: "#fff4e6" }] : [{ nom: "Disjoncteur 1P+N 2 A courbe C (alimentation)", din: 1, c: "#e7f5ff" }, { nom: alim[0], din: alim[2], c: "#fff4e6" }, { nom: "Porte-fusible 5 × 20 sur rail, fusible " + fr(fus12, 2) + " A (12 V)", din: 1, c: "#fff4e6" }];
    (B.railAvant || []).forEach((r) => rail.push(r));
    B.blocs.forEach((b) => { const L = LIB[b.k]; if (L && L.din) for (let q = 0; q < (b.q || 1); q++) rail.push({ nom: b.titre || L.nom, din: L.din, c: b.k === "esp32" || b.k === "nano" ? "#e7f5ff" : "#f1f3f5" }); });
    const grp = (r) => /isjoncteur|Mean Well|usible/.test(r.nom) ? 0 : /ontacteur|statique/.test(r.nom) ? 1 : /bornes/.test(r.nom) ? 3 : 2;
    const nBornes = runs.reduce((a, r) => a + (r.t === "ac" ? 3 : r.t === "pt" || r.t === "dc" ? 2 : 3), 0) + 4;
    rail.push({ nom: nBornes + " bornes à ressort sur rail (départs vers l'extérieur)", din: Math.ceil(nBornes * 5.2 / 18), c: "#ebfbee" });
    rail.sort((a, b) => grp(a) - grp(b));
    const modules = rail.reduce((a, r) => a + r.din, 0);
    // « prévoir la place pour évoluer » : le coffret est choisi pour le niveau le plus complet
    const haut = K.niveaux ? K.niveaux[K.niveaux.length - 1][0] : null, mMax = !sansPlace && p.place === "oui" && haut && haut !== p.niveau ? calc(id, Object.assign({}, p, { niveau: haut, place: "non" }), true).modules : modules;
    const reserve = Math.ceil(Math.max(modules, mMax) * 1.25);
    const cof = COFFRETS.find((c) => c[0] >= reserve) || COFFRETS[COFFRETS.length - 1];
    const pes = (bat ? [] : [{ pe: "M20", court: "secteur", ref: "H07RN-F 3G1,5" }]).concat(runs.map((r) => ({ pe: r.pe, court: r.court || r.a })));
    // nomenclature
    const bom = [];
    B.blocs.forEach((b) => { const L = LIB[b.k]; if (L) bom.push([b.titre || L.nom, b.q || 1, L.prix, L.ref, L.ou, "lib:" + b.k]); });
    (B.extra || []).forEach((x) => bom.push(x));
    if (bat) bom.push(["Porte-fusible sectionneur 10 × 38 sur rail + fusibles 2 A gG", 1, 9, "porte-fusible DIN 10 × 38", "Würth, Legallais, RS"]);
    else bom.push([alim[0], 1, alim[3], B.alimForce ? alim[4] || "" : "Mean Well série HDR", "RS, Farnell, Conrad"], ["Disjoncteur 1P+N 2 A courbe C", 1, 12, "Hager MFN702 ou équivalent", "Würth, Legallais, Rexel"], ["Porte-fusible 5 × 20 sur rail + fusibles " + fr(fus12, 2) + " A temporisés", 1, 6, "porte-fusible DIN 5 × 20", "RS, Farnell"]);
    bom.push([cof[2], 1, cof[3], "Legrand Plexo³, Hager Golf ou Schneider Mini Kaedra", "Würth, Legallais, Rexel"], ["Bornes à ressort sur rail (gris, bleu, vert-jaune) + butées", nBornes, 0.9, "Wago 2002 ou Phoenix PT 2,5", "Würth, RS"], ["Supports rail DIN pour cartes électroniques", B.blocs.filter((b) => LIB[b.k] && LIB[b.k].din && !/^(ssr|contacteur)$/.test(b.k)).length, 3, "support DIN pour circuit imprimé", "RS, Conrad"]);
    const peN = {}; pes.forEach((x) => { peN[x.pe] = (peN[x.pe] || 0) + 1; }); Object.keys(peN).forEach((k) => bom.push(["Presse-étoupe " + k + " IP68 + contre-écrou", peN[k], k === "M16" ? 1.5 : 2, "presse-étoupe polyamide " + k, "Würth, RS"]));
    const cab = {}; runs.forEach((r) => { cab[r.ref] = (cab[r.ref] || 0) + r.m; }); Object.keys(cab).forEach((k) => bom.push(["Câble " + k, cab[k] + " m", k.includes("3G") ? 1.6 : k.includes("LiYCY") ? 1.1 : 1, k.split(" (")[0], "Würth, Rexel, RS"]));
    bom.push(["Fils de câblage interne 0,5 mm² (rouge, noir, couleurs), embouts de câblage, gaine thermo, serre-câbles, étiquettes", 1, 15, "coffret embouts Würth + pince à sertir", "Würth"]);
    const total = bom.reduce((a, x) => a + (typeof x[1] === "number" ? x[1] : parseFloat(x[1]) || 1) * x[2], 0);
    return { K, p, B, alim, P, I12, fus12, ma5, runs, rail, modules, cof, pes, bom, total, code: B.code, biblio: B.biblio };
  }

  // ---------- affichage ----------
  function html(id, r) {
    const K = r.K, B = r.B, p = r.p;
    let h = `<div class="panel" id="kit"><h3 style="margin-top:0">Réalisation clé en main</h3><p class="muted">Règle le montage : schéma, câbles, coffret, nomenclature, montage et programme se recalculent.</p><div class="sform">`;
    K.params.forEach((d) => { if (d.prog || (d.si && !d.si(p))) return; h += `<label style="font-size:12.5px">${esc(d.label)}${d.unit ? " (" + esc(d.unit) + ")" : ""}</label>` + (d.type === "sel" ? `<select data-kp="${d.id}" style="padding:8px">${d.options.map((o) => `<option value="${esc(o[0])}" ${String(p[d.id]) === String(o[0]) ? "selected" : ""}>${esc(o[1])}</option>`).join("")}</select>` : `<input data-kp="${d.id}" type="number" inputmode="decimal" value="${p[d.id]}" ${d.min != null ? `min="${d.min}" max="${d.max}"` : ""} step="${d.step || 1}">`); });
    const grpsProg = [...new Set(progListe(r).map((d) => grpDe(d, r) || "Réglages"))];
    h += `</div>${grpsProg.length ? `<p class="muted noprint" style="font-size:13px;margin:8px 0 0">${esc(grpsProg.join(" · "))} : <a href="#" data-vreg>⚙️ Réglages du programme</a> (partie Programme, plus bas).</p>` : ""}</div>`;
    // niveaux
    h += `<h3>${K.niveaux.length === 1 ? "Ce que fait le montage" : K.niveaux.length === 2 ? "Les deux niveaux" : K.niveaux.length === 4 ? "Les quatre niveaux" : "Les trois niveaux"}</h3><div class="tw"><table><tr><th></th>${K.niveaux.map((n) => `<th>${esc(n[1])}${n[0] === p.niveau ? " ✓" : ""}</th>`).join("")}</tr>${K.compare.map((row) => `<tr><td>${esc(row[0])}</td>${row.slice(1).map((c) => `<td>${esc(c)}</td>`).join("")}</tr>`).join("")}<tr><td><b>Coût du matériel</b></td>${K.niveaux.map((n) => `<td><b>≈ ${fr(calc(id, Object.assign({}, p, { niveau: n[0] })).total, 0)} €</b></td>`).join("")}</tr></table></div><p class="muted">${esc(K.evolution)}</p>`;
    // conception
    h += `<h3>Comment c'est conçu</h3><ul>${B.conception.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>${grpsProg.length ? `<p class="muted" style="font-size:13px;margin-top:-4px">Les seuils et durées cités sont ceux prévus par l'appli ; ils se changent dans <a href="#" data-vreg>⚙️ Réglages du programme</a>.</p>` : ""}`;
    h += `<h3>Schéma d'alimentation</h3><div style="overflow:auto">${chaine(B.chaine(r)).replace('style="width:100%;', 'style="width:100%;min-width:700px;')}</div>`;
    h += `<h3>Schéma de câblage</h3><p class="muted noprint">Sur téléphone : faire glisser le schéma de côté, ou le pincer pour zoomer.</p><div class="tw" style="overflow:auto">${schema(B)}</div>`;
    h += `<details class="panel"><summary><b>Câblage broche par broche (tableau)</b></summary><div class="tw"><table><tr><th>De</th><th>Vers la carte</th><th>Signal</th></tr>${B.fils.map((f) => { const [a, pa] = f.a.split("."); const bl = B.blocs.find((x) => x.id === a); return `<tr><td>${esc(bl.titre)} · ${esc(pa)}</td><td>${esc(f.b.split(".")[1])}</td><td>${esc(f.t)}${f.lab ? " · " + esc(f.lab) : ""}</td></tr>`; }).join("")}${B.blocs.filter((b) => b.pins).flatMap((b) => b.pins.filter((q) => q[1]).map((q) => `<tr><td>${esc(b.titre)} · ${esc(q[0])}</td><td colspan="2">${esc(q[1])} (bornier d'alimentation commun)</td></tr>`)).join("")}</table></div></details><!--CABPAS-->`;
    // alimentation
    h += `<h3>Bilan d'alimentation</h3><ul><li>Électronique : ${fr(r.ma5, 0)} mA sur le 5 V (≈ ${fr(r.ma5 / 1000 * 5 / 0.85, 1)} W côté 12 V).</li>${B.w12 ? `<li>Charges 12 V : ${fr(B.w12, 0)} W.</li>` : ""}${B.bilanAlim ? B.bilanAlim.map((x) => `<li>${esc(x)}</li>`).join("") : B.source ? `<li>Consommation propre du montage : <b>${fr(r.ma5 / 1000 * 5 / 0.85, 1)} W</b>, prise sur le panneau seulement quand il y a du soleil (pas de batterie).</li><li>${esc(B.source)}.</li>` : B.batterie ? `<li>Consommation propre du montage : <b>${fr(r.ma5 / 1000 * 5 / 0.85, 1)} W</b>, soit <b>${fr(r.ma5 / 1000 * 5 / 0.85 * 24 / B.batterie, 1)} Ah par jour</b> pris sur la batterie.</li><li>Alimentation directe depuis la batterie par un porte-fusible sectionneur (fusible 2 A gG au plus près de la borne +).</li>` : `<li>Besoin avec 30 % de marge : <b>${fr(r.P, 0)} W</b> → <b>${esc(r.alim[0])}</b>.</li><li>Fusible 12 V : <b>${fr(r.fus12, 2)} A temporisé</b> (courant normal ${fr(r.I12, 2)} A).</li>`}</ul>`;
    // câbles
    if (r.meuble) h += `<h3>Liaisons ${esc(B.lieu || "dans le meuble")}</h3><div class="tw"><table><tr><th>Liaison</th><th>Longueur</th><th>Câble</th><th>Remarque</th></tr>${B.autonome ? `<tr><td>Alimentation</td><td>—</td><td>${esc(B.autonome[0])}</td><td>Aucun secteur.</td></tr>` : `<tr><td>Prise → meuble</td><td>1,5 m (fourni)</td><td>bloc secteur certifié : aucun 230 V dans le meuble</td><td>Jack + interrupteur à l'arrière du socle.</td></tr>`}${r.runs.map((x) => `<tr><td>${esc(x.a)}</td><td>${fr(x.L)} m</td><td>${esc(x.ref)}</td><td>${esc(x.note)}</td></tr>`).join("")}</table></div><h3>Implantation ${esc(B.lieu || "dans le meuble")}</h3>${r.pl.svg}<ul>${(B.implant || []).map((x) => `<li>${esc(x)}</li>`).join("")}</ul>`;
    else h += `<h3>Câbles extérieurs</h3><div class="tw"><table><tr><th>Liaison</th><th>Longueur</th><th>Câble</th><th>Presse-étoupe</th><th>Remarque</th></tr>${B.batterie ? "" : `<tr><td>Secteur → coffret</td><td>selon pose</td><td>H07RN-F 3G1,5 depuis un circuit protégé 10 ou 16 A (différentiel 30 mA)</td><td>M20</td><td>Le disjoncteur 2 A du coffret protège l'alimentation.</td></tr>`}${r.runs.map((x) => `<tr><td>${esc(x.a)}</td><td>${fr(x.L)} m (prévoir ${x.m} m)</td><td>${esc(x.ref)}</td><td>${x.pe}</td><td>${esc(x.note)}</td></tr>`).join("")}</table></div>`;
    // coffret
    if (!r.meuble) h += `<h3>Coffret et implantation</h3><p><b>${r.modules} modules</b> occupés, coffret choisi ${p.place === "oui" ? "pour accueillir le niveau le plus complet" : ""} avec 25 % de réserve → <b>${esc(r.cof[2])}</b>.</p>${implantation(r.rail, r.cof)}<p style="margin-top:8px">${faceInf(r.pes)}</p>
      <ul><li>Écran derrière la porte transparente (lisible sans ouvrir) ; bouton et voyant sur le côté, au-dessus des presse-étoupes.</li><li>Rangée du haut : secteur et puissance ; en bas : électronique et bornes de départ. Le 230 V et le très basse tension ne se croisent pas (goulotte séparée ou 10 mm d'écart).</li><li>Coffret à l'abri du soleil direct et à plus de 1 m du ballon (vapeur, chaleur).</li></ul>`;
    // nomenclature
    h += `<h3>Nomenclature (niveau ${esc((K.niveaux.find((n) => n[0] === p.niveau) || [])[1] || "")})</h3><div class="tw"><table><tr><th>Article</th><th>Qté</th><th>≈ €</th><th>Référence</th><th>Où</th></tr>${r.bom.map((x) => `<tr><td>${esc(x[0])}</td><td>${esc(String(x[1]))}</td><td>${fr((typeof x[1] === "number" ? x[1] : parseFloat(x[1]) || 1) * x[2], 0)}</td><td>${esc(x[3])}</td><td>${esc(x[4])}</td></tr>`).join("")}</table></div><p class="budget">Total ≈ <b>${fr(r.total, 0)} €</b>${(B.horsTotal || (id === "e_chauffe_eau_solaire" ? "hors capteur solaire, ballon et plomberie" : "")) ? " (" + esc(B.horsTotal || "hors capteur solaire, ballon et plomberie") + ")" : ""}.</p>`;
    // commande rapide (listes à coller chez le distributeur) et classeur Excel de sourcing
    if (B.commande) h += `<div class="panel" id="cmdRapide" style="background:#f8f9fa"><h4 style="margin-top:0">Commande rapide des composants de l'ampli</h4><p class="muted" style="margin:0 0 6px">${esc(B.commande.note)} Ne commander que chez UN des deux distributeurs.</p>
      <p style="margin:6px 0 2px"><b>Mouser</b> (conseillé) : mouser.fr › « Assistant Prix et disponibilité », coller ces lignes. <button class="btn sec noprint" data-kcopie="cmdMouser" style="padding:4px 10px">📋 Copier</button></p><pre id="cmdMouser" class="cmd">${esc(B.commande.mouser)}</pre>
      ${B.commande.farnell ? `<p style="margin:6px 0 2px"><b>Farnell</b> : fr.farnell.com › « Commande rapide ». <button class="btn sec noprint" data-kcopie="cmdFarnell" style="padding:4px 10px">📋 Copier</button></p><pre id="cmdFarnell" class="cmd">${esc(B.commande.farnell)}</pre>` : ""}
      ${B.classeur ? `<p class="noprint" style="margin:8px 0 0"><button class="btn sec" data-kclasseur="radar">📊 Classeur Excel du radar</button> <span class="muted" style="font-size:13px">où acheter chez chaque fournisseur, nomenclature complète avec les variantes, calculs de l'ampli, listes de commande</span></p>` : ""}</div>`;
    // montage, essais
    h += `<h3>Montage pas à pas</h3><ol>${B.montage.map((x) => `<li>${esc(x)}${/c[âa]bler (les signaux|selon)|broche par broche/i.test(x) ? ` <a href="#" data-vcab class="noprint" style="white-space:nowrap">→ câblage fil par fil (débutant)</a>` : ""}${/t[ée]l[ée]vers|programm/i.test(x) ? ` <a href="#" data-vprog class="noprint" style="white-space:nowrap">→ programmer pas à pas</a>` : ""}</li>`).join("")}</ol>`;
    h += `<h3>Essais avant la mise en service</h3><div class="tw"><table><tr><th>Essai</th><th>Résultat attendu</th></tr>${B.essais.map((x) => `<tr><td>${esc(x[0])}</td><td>${esc(x[1])}</td></tr>`).join("")}</table></div>`;
    if (B.alertes && B.alertes.length) h += B.alertes.map((a) => `<div class="warn">${esc(a)}</div>`).join("");
    return h;
  }
  // « Réglages du programme » : paramètres « prog » du kit (seuils d'alerte, mesures, corrections des sondes, relevé…),
  // groupés par thème, avec une aide ; chaque changement refait le programme (bloc RÉGLAGES en tête du code)
  // paramètres « prog » visibles pour ces réglages (niveau, Wi-Fi présent dans le programme, sujet d'alertes…)
  const progListe = (r) => r.K.params.filter((d) => d.prog && (!d.si || d.si(r.p)) && (!d.quand || d.quand(r)));
  const grpDe = (d, r) => typeof d.grp === "function" ? d.grp(r) : d.grp;   // groupe qui dépend du niveau (journal des portes : Bluetooth ou page web)
  function progHTML(id, r, lecture) {
    const p = r.p, L = progListe(r); if (!L.length) return "";
    let h = `<div class="panel prog-reg" id="progReg"><h4 style="margin:0 0 4px">⚙️ Réglages du programme</h4><p class="muted" style="font-size:13px;margin:0 0 4px">${lecture ? "Valeurs enregistrées avec ce projet. Pour les changer : « Modifier les réglages »." : "Les valeurs proposées sont celles que l'appli a prévues pour ton montage. Change une valeur : le programme ci-dessous se met à jour tout seul (blocs « RÉGLAGES » en tête du programme) ; ↺ revient à la valeur prévue. Copie-le et téléverse-le ensuite. Une valeur changée seulement dans Arduino IDE, l'appli ne la connaît pas : la prochaine copie du programme la remplace. Mieux vaut la changer ici."}</p>`;
    const grps = []; L.forEach((d) => { const n = grpDe(d, r) || "Réglages"; let g = grps.find((x) => x.n === n); if (!g) grps.push(g = { n, L: [] }); g.L.push(d); });
    const aWifi = /\b(WIFI_NOM|WIFI_SSID)\b/.test(r.code || "");
    if (aWifi && !grps.some((g) => g.n === GRP_NET)) grps.unshift({ n: GRP_NET, L: [] });
    grps.sort((a, b) => (b.n === GRP_NET) - (a.n === GRP_NET));   // le Wi-Fi d'abord : sans lui, rien ne marche
    grps.forEach((g) => {
      h += `<p class="reg-grp">${esc(g.n)}</p><div class="regs">`;
      if (g.n === GRP_NET && aWifi) h += wifiBloc(r, lecture);
      g.L.map((d, i) => [d, i]).sort((a, b) => ((a[0].rang || 0) - (b[0].rang || 0)) || a[1] - b[1]).map((x) => x[0]).forEach((d) => {
        const v = d.type === "txt" ? (p[d.id] || (d.valeur ? d.valeur(r) : "")) : d.auto && p[d.id] == null ? (r.B.auto || {})[d.id] : p[d.id];
        const raz = d.auto && p[d.id] != null && !lecture ? `<button type="button" class="btn sec noprint reg-raz" data-kraz="${d.id}" title="Revenir à la valeur prévue par l'appli">↺</button>` : "";
        const champ = d.type === "sel" ? `<span class="reg-txt"><select data-kp="${d.id}"${lecture ? " disabled" : ""}>${d.options.map((o) => `<option value="${esc(o[0])}" ${String(v) === String(o[0]) ? "selected" : ""}>${esc(o[1])}</option>`).join("")}</select>${raz}</span>`
          : d.type === "txt" ? `<span class="reg-txt"><input data-kp="${d.id}"${d.net ? ` data-knet="${d.net}"` : ""} type="text" value="${esc(v)}" maxlength="64" autocomplete="off" autocapitalize="off" spellcheck="false"${d.net === "ip" ? ' inputmode="decimal"' : ""}${lecture ? " disabled" : ""}>${lecture || !d.gen ? "" : `<button type="button" class="btn sec noprint" data-kgen="${d.id}" data-kpre="${esc(d.gen(r))}" title="Tirer un nouveau nom au hasard">🎲</button>`}</span>`
          : `<span class="reg-txt"><input data-kp="${d.id}" type="number" inputmode="decimal" value="${v == null ? "" : v}"${d.min != null ? ` min="${d.min}" max="${d.max}"` : ""} step="${d.step || 1}"${lecture ? " disabled" : ""}>${raz}</span>`;
        h += `<label class="reg"><span class="reg-l">${esc(d.label)}${d.unit ? ` <span class="muted">(${esc(d.unit)})</span>` : ""}</span>${champ}${d.aide ? `<span class="reg-a muted">${esc(typeof d.aide === "function" ? d.aide(r) : d.aide)}</span>` : ""}</label>`;
      });
      h += `</div>`;
      if (g.n === GRP_NET) h += adresseLigne(r);
    });
    return h + `</div>`;
  }
  // Wi-Fi de la box (9.41, wifi.js) : choisi parmi « Mes Wi-Fi » ; nom et mot de passe écrits dans le programme seulement
  // quand il sort de l'appli (copie, .ino, dossier du projet), le mot de passe n'est jamais affiché
  // box changée plus tard (9.44) : la carte garde un Wi-Fi choisi sur sa page /wifi, sans retéléverser
  function wifiPageLigne(r) {
    if (!r.B.pageWifi || !r.B.secours) return "";
    return `<p class="reg-plein muted reg-wpage" style="font-size:12.5px;margin:2px 0 0">🔁 Box changée plus tard ? Pas besoin de retéléverser : page <b>http://${esc(r.B.nomReseau || "")}.local/wifi</b> (sur ton Wi-Fi), ou, si l'appareil ne trouve plus sa box, connecte ton téléphone à son réseau de secours <b>${esc(r.B.secours.nom)}</b> (mot de passe <b>${esc(r.B.secours.mdp)}</b>) et ouvre <b>http://192.168.4.1/wifi</b> : choisis ta box, tape son mot de passe, c'est gardé dans la carte.</p>
      <p class="reg-plein muted reg-wmaj" style="font-size:12.5px;margin:2px 0 0">⬆️ Nouveau programme plus tard (réglages changés, nouvelle version de l'appli) ? Pas besoin de câble non plus : page <b>http://${esc(r.B.nomReseau || "")}.local/maj</b>, avec le fichier .ino.bin exporté par Arduino IDE (étapes dans « Programmer pas à pas »).</p>`;
  }
  function wifiBloc(r, lecture) { return wifiBloc0(r, lecture) + wifiPageLigne(r); }
  function wifiBloc0(r, lecture) {
    const W = G.WIFI;
    if (!W) return `<p class="reg-plein muted" style="font-size:12.5px;margin:0">🔒 Le nom et le mot de passe de ton Wi-Fi se tapent dans le programme, dans Arduino IDE (étape « Régler le Wi-Fi »).</p>`;
    const L = W.liste(), w = W.choisi(r.p);
    if (!L.length) return `<div class="reg-plein reg-wifi"><b>📶 Wi-Fi de la box</b> : aucun enregistré pour l'instant.${lecture ? "" : `<br><a href="#" class="btn sec noprint" data-mwifi="ajout" style="display:inline-block;padding:6px 12px;margin:6px 0 2px">+ Enregistrer le Wi-Fi de ta box</a>`}<span class="reg-a muted">Une seule fois pour tous tes montages : le nom et le mot de passe seront écrits tout seuls dans le programme quand tu le copies. Sinon, tu les tapes en haut du programme, dans Arduino IDE, à chaque copie.</span></div>`;
    return `<label class="reg"><span class="reg-l">📶 Wi-Fi de la box</span><span class="reg-txt"><select data-kp="wifi"${lecture ? " disabled" : ""}>${L.map((x) => `<option value="${esc(x.id)}" ${w && w.id === x.id ? "selected" : ""}>${esc(x.lieu)} (${esc(x.ssid)})</option>`).join("")}<option value="aucun" ${w ? "" : "selected"}>Aucun : je le tape dans Arduino IDE</option></select></span><span class="reg-a muted">${w ? "Le nom et le mot de passe de cette box sont écrits tout seuls dans le programme quand tu le copies ou le télécharges (à l'écran, le mot de passe reste masqué)." : "Tu tapes le nom et le mot de passe de ta box en haut du programme, dans Arduino IDE."}${lecture ? "" : ` <a href="#" data-mwifi="1">Gérer mes Wi-Fi</a>`}</span></label>`;
  }
  // adresse de la page de l'appareil : nom en .local, adresse fixe, ou dernière adresse vue dans « Mes appareils »
  function adresseLigne(r) {
    const n = r.B.nomReseau; if (!n || r.B.dort) return "";
    const fixe = r.p.ipfixe === "fixe" ? (r.B.reseau || {}).ip : "", vu = !fixe && G.APPAREIL_VU ? G.APPAREIL_VU(r.p) : "";
    return `<p class="reg-adr">🌐 Page de l'appareil (chez toi, sur ton Wi-Fi) : <b>http://${esc(n)}.local</b> sur PC et iPhone${fixe ? `, ou <b>http://${esc(fixe)}</b> partout` : vu ? `, ou <a href="http://${esc(vu)}" target="_blank" rel="noopener">http://${esc(vu)}</a> (dernière adresse vue dans Mes appareils)` : `, ou l'adresse en chiffres affichée au démarrage (moniteur série, écran) et dans <a href="#" data-vapp>Mes appareils</a>`}. Chaque appareil a la sienne : un nom différent pour chaque appareil.</p>`;
  }
  // nom sur le réseau : minuscules, chiffres et tirets ; adresse : 4 nombres de 0 à 255
  const nomReseau = (v) => String(v == null ? "" : v).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9-]+/g, "-").replace(/-{2,}/g, "-").replace(/^-+|-+$/g, "").slice(0, 24).replace(/-+$/, "");
  const octets = (v) => { const m = String(v || "").trim().match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/); if (!m) return null; const o = m.slice(1).map(Number); return o.every((x) => x <= 255) && o[0] > 0 && o[3] > 0 && o[3] < 255 ? o : null; };
  const ipNet = (v) => (octets(v) ? octets(v).join(".") : "");
  const NETS = { nom: nomReseau, ip: ipNet };
  // nom de sujet ntfy au hasard (10 caractères) : impossible à deviner, donc personne d'autre ne lit tes messages
  // code d'accès à 6 chiffres (journal des portes, 9.53), tiré avec le générateur du navigateur
  const codeHasard = () => { const n = new Uint32Array(1); if (G.crypto && G.crypto.getRandomValues) G.crypto.getRandomValues(n); else n[0] = Math.floor(Math.random() * 4294967296); return String(100000 + n[0] % 900000); };
  const auHasard = (pre) => { const a = "abcdefghijkmnpqrstuvwxyz23456789", n = new Uint8Array(10); (G.crypto && G.crypto.getRandomValues ? G.crypto.getRandomValues(n) : n.forEach((_, i) => { n[i] = Math.floor(Math.random() * 256); }));
    return nomSujet(String(pre || "atelier").slice(0, 40) + "-" + Array.from(n, (x) => a[x % a.length]).join("")); };
  function bind(root, id, store, rerender) {
    const ecrit = (k, v) => { const all = store.get("ac_kits", {}), o = all[id] || {}; o[k] = v; all[id] = o; store.set("ac_kits", all); rerender(); };
    root.querySelectorAll("[data-kp]").forEach((el) => el.onchange = () => {
      if (el.type !== "text") { ecrit(el.dataset.kp, el.value); return; }
      // texte nettoyé (rien d'autre n'entre dans le programme) ; refusé en entier : on le dit, au lieu de remettre la valeur prévue sans rien dire
      const net = el.dataset.knet, v = (NETS[net] || nomSujet)(el.value);
      if (el.value.trim() && !v && G.toast) G.toast(net === "ip" ? "Adresse refusée : 4 nombres de 0 à 255 séparés par des points (ex. 192.168.1.50). L'appli garde l'adresse proposée." : net === "nom" ? "Nom refusé : des lettres, des chiffres et des tirets (ex. meteo-jardin). L'appli garde le nom prévu." : "Nom refusé : des lettres, des chiffres, - et _.", 6000);
      ecrit(el.dataset.kp, v);
    });
    root.querySelectorAll("[data-kgen]").forEach((b) => b.onclick = () => ecrit(b.dataset.kgen, b.dataset.kpre === "#code" ? codeHasard() : auHasard(b.dataset.kpre)));
    root.querySelectorAll("[data-kraz]").forEach((b) => b.onclick = (ev) => { ev.preventDefault(); ecrit(b.dataset.kraz, ""); });
    bindCopie(root);
  }
  // boutons « 📋 Copier » de la commande rapide (aussi dans Mes projets, où le reste du montage est en lecture seule)
  function bindCopie(root) {
    root.querySelectorAll("[data-kcopie]").forEach((b) => b.onclick = async () => { const t = (root.querySelector("#" + b.dataset.kcopie) || {}).textContent || "", lab = b.dataset.lab || (b.dataset.lab = b.textContent);
      let ok = false; try { await navigator.clipboard.writeText(t); ok = true; } catch (e) { /* presse-papiers refusé */ }
      b.textContent = ok ? "✔ Copié" : "Sélectionne le texte et copie-le"; setTimeout(() => { b.textContent = lab; }, 2500); });
  }
  const KITS = {};
  const CODE_BASE = String.raw`// Régulation de chauffe-eau solaire — NIVEAU BASE (Arduino Nano) — Atelier Créateur (Oodadou)
// Sonde capteur PT1000 (tient 200 °C en stagnation) via MAX31865, sonde ballon DS18B20, pompe 12 V à vitesse variable
// (ou circulateur 230 V par relais), écran OLED, bouton façade, LED de défaut, chien de garde, énergie mémorisée.
#include <SPI.h>
#include <Adafruit_MAX31865.h>
#include <OneWire.h>
#include <DallasTemperature.h>
#include <Wire.h>
#include <Adafruit_SSD1306.h>
#include <EEPROM.h>
#include <avr/wdt.h>

// ---------- broches (voir le schéma de l'appli) ----------
const int PIN_CS_PT1000 = 10;      // MAX31865 : CS D10, SDI D11, SDO D12, CLK D13
const int PIN_DS18 = 2;            // sonde(s) ballon DS18B20 (4,7 kΩ vers 5 V)
const int PIN_POMPE = 9;           // module MOSFET (pompe 12 V) ou relais (circulateur 230 V)
const int PIN_BOUTON = 4;          // bouton façade vers GND (pull-up interne)
const int PIN_LED = 5;             // LED défaut (330 Ω)
// ---------- réglages (ceux que l'appli a calculés pour toi) ----------
const bool POMPE_PWM = true;       // true : pompe 12 V à balais ou à entrée vitesse ; false : tout ou rien (relais, pompe brushless)
const float DT_MARCHE = 7.0;       // démarrage si capteur > ballon + 7 °C
const float DT_ARRET = 3.0;        // arrêt sous + 3 °C
const unsigned long MARCHE_MINI = 120000UL;  // la pompe tourne au moins 2 min (évite les marche/arrêt)
const float T_BALLON_MAX = 75.0;   // ballon assez chaud
const float T_CAPTEUR_MAX = 130.0; // stagnation : pompe bloquée jusqu'à 110 °C (le glycol se dégrade au-delà de 150-170 °C)
const float T_GEL = 3.0;           // antigel par circulation (circuit sans glycol seulement)
const bool ANTIGEL_PAR_CIRCULATION = false;
const bool REFROIDISSEMENT_NUIT = true;  // vacances : ballon trop chaud -> on le refroidit la nuit par le capteur froid
const float DEBIT_LMIN = 2.0;      // débit estimé à pleine vitesse (L/min) pour compter l'énergie
const float RREF = 4300.0, RNOM = 1000.0;
const float OFFSET_CAPTEUR = 0.0;  // erreur due au câble de la sonde (calculée par l'appli selon la longueur)  // module MAX31865 version PT1000

Adafruit_MAX31865 pt(PIN_CS_PT1000);
OneWire ow(PIN_DS18);
DallasTemperature ds(&ow);
Adafruit_SSD1306 ecran(128, 64, &Wire, -1);

bool marche = false, surchauffe = false, force = false;
int vitesse = 0, page = 0;
unsigned long tMarche = 0, tForce = 0, tSauve = 0, tBouton = 0, tArret = 0;
float kwh = 0, kwhJour = 0;
float tc = 0, tb = 0;
String defaut = "";

void pompe(int v) { vitesse = v; if (POMPE_PWM) analogWrite(PIN_POMPE, v); else digitalWrite(PIN_POMPE, v > 0 ? HIGH : LOW); }

float lirePT1000() {
  float t = pt.temperature(RNOM, RREF) - OFFSET_CAPTEUR;
  uint8_t f = pt.readFault();
  if (f) { pt.clearFault(); return -999; }   // fil coupé ou court-circuit
  return t;
}
float lireDS(int i) { float t = ds.getTempCByIndex(i); return (t < -100 || t == 85.0) ? -999 : t; }  // -127 : absente ; 85 : valeur de démarrage

void setup() {
  pinMode(PIN_POMPE, OUTPUT); pompe(0);
  pinMode(PIN_BOUTON, INPUT_PULLUP); pinMode(PIN_LED, OUTPUT);
  Serial.begin(9600);
  pt.begin(MAX31865_2WIRE);        // 2 fils : l'appli calcule l'erreur due à la longueur du câble
  ds.begin(); ds.setResolution(11);
  ecran.begin(SSD1306_SWITCHCAPVCC, 0x3C);
  EEPROM.get(0, kwh); if (isnan(kwh) || kwh < 0 || kwh > 100000) kwh = 0;
  wdt_enable(WDTO_8S);             // si le programme se bloque, la carte redémarre (pompe à l'arrêt)
}

void bouton() {
  bool appui = digitalRead(PIN_BOUTON) == LOW;
  if (appui && !tBouton) tBouton = millis();
  if (!appui && tBouton) {
    unsigned long d = millis() - tBouton; tBouton = 0;
    if (d > 3000) { force = !force; tForce = millis(); }   // appui long : marche forcée 5 min (test, purge)
    else if (d > 50) page = (page + 1) % 3;                // appui court : page suivante
  }
  if (force && millis() - tForce > 300000UL) force = false;
}

void loop() {
  wdt_reset();
  bouton();
  ds.requestTemperatures();
  tc = lirePT1000(); tb = lireDS(0);
  defaut = tc < -500 ? "SONDE CAPTEUR" : tb < -500 ? "SONDE BALLON" : "";
  float dt = tc - tb;
  int v = 0;
  if (defaut.length()) { marche = false; }
  else {
    if (tc > T_CAPTEUR_MAX) surchauffe = true; else if (tc < T_CAPTEUR_MAX - 20) surchauffe = false;
    if (!marche && dt > DT_MARCHE && tb < T_BALLON_MAX && !surchauffe) { marche = true; if (millis() - tArret > 28800000UL) kwhJour = 0; tMarche = millis(); }   // 8 h sans soleil = nouvelle journée
    bool mini = millis() - tMarche < MARCHE_MINI;
    if (marche && !mini && (dt < DT_ARRET || tb >= T_BALLON_MAX)) marche = false;
    if (marche && surchauffe) marche = false;            // sécurité immédiate
    if (marche) tArret = millis();
    if (marche) v = POMPE_PWM ? constrain(map((long)dt, (long)DT_ARRET, 25L, 110L, 255L), 110L, 255L) : 255;
    if (!marche && ANTIGEL_PAR_CIRCULATION && tc < T_GEL) v = 150;
    if (!marche && REFROIDISSEMENT_NUIT && tb > T_BALLON_MAX - 3 && tc < tb - 15) v = 160;   // on vide la chaleur en trop
    if (marche) { float e = DEBIT_LMIN * v / 255.0 / 60.0 * 5.0 * 4.186 * dt / 3600.0; kwh += e; kwhJour += e; }
  }
  if (force && !defaut.length() && !surchauffe) v = 255;
  pompe(v);
  digitalWrite(PIN_LED, defaut.length() || surchauffe ? (millis() / 400) % 2 : LOW);   // clignote en cas de défaut
  if (millis() - tSauve > 3600000UL) { EEPROM.put(0, kwh); tSauve = millis(); }       // 1 écriture / h : l'EEPROM dure des décennies

  ecran.clearDisplay(); ecran.setTextColor(SSD1306_WHITE); ecran.setTextSize(1); ecran.setCursor(0, 0);
  if (page == 0) {
    ecran.print("Capteur "); ecran.print(tc, 1); ecran.println(" C");
    ecran.print("Ballon  "); ecran.print(tb, 1); ecran.println(" C");
    ecran.print("Ecart   "); ecran.print(dt, 1); ecran.println(" C");
    ecran.print("Pompe   "); ecran.print(vitesse * 100 / 255); ecran.println(force ? " % FORCE" : " %");
  } else if (page == 1) {
    ecran.print("Aujourd'hui "); ecran.print(kwhJour, 2); ecran.println(" kWh");
    ecran.print("Total       "); ecran.print(kwh, 1); ecran.println(" kWh");
  } else {
    ecran.print("Marche > "); ecran.print(DT_MARCHE, 0); ecran.println(" C d'ecart");
    ecran.print("Ballon max "); ecran.print(T_BALLON_MAX, 0); ecran.println(" C");
  }
  ecran.setCursor(0, 54);
  if (defaut.length()) { ecran.print("DEFAUT "); ecran.print(defaut); }
  else if (surchauffe) ecran.print("SURCHAUFFE CAPTEUR");
  ecran.display();
  Serial.print(tc); Serial.print(';'); Serial.print(tb); Serial.print(';'); Serial.println(vitesse);
  delay(5000);
}
`;
  const CODE_ESP = String.raw`// Régulation de chauffe-eau solaire — NIVEAU CONFORT / PRO (ESP32) — Atelier Créateur (Oodadou)
// Confort : tout le niveau Base + page web (téléphone), réglages modifiables sans reprogrammer, courbe 24 h,
//           débitmètre (énergie réelle), 2e sonde en haut du ballon, alertes sur le téléphone (appli ntfy).
// Pro     : + appoint électrique piloté (heures creuses, consigne), cycle anti-légionelle intelligent,
//           capteur de pression du circuit solaire (fuite, surpression), heure exacte par Internet.
#include <WiFi.h>
#include <WebServer.h>
#include <HTTPClient.h>
#include <Preferences.h>
#include <SPI.h>
#include <Adafruit_MAX31865.h>
#include <OneWire.h>
#include <DallasTemperature.h>
#include <Wire.h>
#include <Adafruit_SSD1306.h>
#include <time.h>

#define PRO 0                      // 0 = Confort, 1 = Pro (appoint, anti-légionelle, pression)

const char* WIFI_NOM = "MaBox";            // ton Wi-Fi
const char* WIFI_MDP = "motdepasse";
const char* NTFY_SUJET = "cesi-maison-a1b2c3";   // sujet secret de l'appli ntfy (choisis-le long et unique)
// ---------- broches (voir le schéma) ----------
const int PIN_CS = 5;              // MAX31865 : CS 5, SCK 18, SDO(MISO) 19, SDI(MOSI) 23
const int PIN_DS18 = 4;            // DS18B20 ballon bas + ballon haut (4,7 kΩ vers 3,3 V)
const int PIN_POMPE = 25;          // module MOSFET (pompe 12 V) ou relais (circulateur 230 V)
const int PIN_DEBIT = 33;          // débitmètre (sortie via pont 10 kΩ / 20 kΩ)
const int PIN_BOUTON = 27, PIN_LED = 14;
const int PIN_APPOINT = 26;        // Pro : relais statique DIN -> bobine du contacteur de la résistance
const int PIN_PRESSION = 34;       // Pro : capteur 0,5–4,5 V via pont 10 kΩ / 20 kΩ
const bool POMPE_PWM = true;
const float P_APPOINT_KW = 2.0;    // Pro : puissance de la résistance d'appoint (kW)
const float IMP_PAR_L = 396.0;     // débitmètre YF-B5 : F (Hz) = 6,6 × débit (L/min)
const float CP = 3.8;              // kJ/(kg.K) du mélange eau + 40 % propylène glycol
const float RREF = 4300.0, RNOM = 1000.0;
const float OFFSET_CAPTEUR = 0.0;  // erreur due au câble de la sonde (calculée par l'appli selon la longueur)
const int I_BAS = 0, I_HAUT = 1;   // ordre des sondes : vérifier sur la page web (pince une sonde dans la main)

Adafruit_MAX31865 pt(PIN_CS);
OneWire ow(PIN_DS18);
DallasTemperature ds(&ow);
Adafruit_SSD1306 ecran(128, 64, &Wire, -1);
WebServer web(80);
Preferences pref;

// réglages modifiables depuis la page web (mémorisés)
float dtMarche = 7, dtArret = 3, tBallonMax = 75, tCapteurMax = 130, consAppoint = 52, legio = 62;
int hcDebut = 23 * 60 + 30, hcFin = 6 * 60 + 30, jourLegio = 0;   // heures creuses, dimanche = 0
bool appointAuto = true;

volatile unsigned long impulsions = 0;
void IRAM_ATTR compte() { impulsions++; }

float tc = 0, tbas = 0, thaut = 0, debitLmin = 0, pression = 0, kwh = 0, kwhJour = 0, kwhAppoint = 0;
bool marche = false, surchauffe = false, appoint = false, enLegio = false;
int vitesse = 0, jourCourant = -1;
unsigned long tMarche = 0, t5s = 0, tSauve = 0, tHist = 0, dernier60 = 0, tAlerte[6] = {0};
String defaut = "";
// historique 24 h : 96 points (1 / 15 min)
float hC[96], hB[96]; uint8_t hP[96]; int hN = 0;

void ntfy(int k, const String& titre, const String& msg) {
  if (WiFi.status() != WL_CONNECTED || (tAlerte[k] && millis() - tAlerte[k] < 3600000UL)) return;   // 1 alerte / h maxi par type
  tAlerte[k] = millis();
  HTTPClient h; h.begin((String("http://ntfy.sh/") + NTFY_SUJET).c_str());
  h.addHeader("Title", titre); h.addHeader("Tags", "sun_with_face");
  h.POST(msg); h.end();
}
void pompe(int v) { vitesse = v; if (POMPE_PWM) analogWrite(PIN_POMPE, v); else digitalWrite(PIN_POMPE, v > 0 ? HIGH : LOW); }
float lireDS(int i) { float t = ds.getTempCByIndex(i); return (t < -100 || t == 85.0) ? -999 : t; }
int minutesDuJour(int& jour) { struct tm t; if (!getLocalTime(&t, 10)) { jour = -1; return -1; } jour = t.tm_wday; return t.tm_hour * 60 + t.tm_min; }
bool dansHC(int m) { return m >= 0 && (hcDebut > hcFin ? (m >= hcDebut || m < hcFin) : (m >= hcDebut && m < hcFin)); }

void charger() {
  pref.begin("cesi", false);
  dtMarche = pref.getFloat("dtm", dtMarche); dtArret = pref.getFloat("dta", dtArret); tBallonMax = pref.getFloat("tbm", tBallonMax);
  consAppoint = pref.getFloat("app", consAppoint); legio = pref.getFloat("leg", legio); kwh = pref.getFloat("kwh", 0); kwhAppoint = pref.getFloat("kwa", 0);
  hcDebut = pref.getInt("hcd", hcDebut); hcFin = pref.getInt("hcf", hcFin); jourLegio = pref.getInt("jl", jourLegio); appointAuto = pref.getInt("aa", 1);
  dernier60 = pref.getULong("d60", 0);
}
void sauver() {
  pref.putFloat("dtm", dtMarche); pref.putFloat("dta", dtArret); pref.putFloat("tbm", tBallonMax); pref.putFloat("app", consAppoint); pref.putFloat("leg", legio);
  pref.putInt("hcd", hcDebut); pref.putInt("hcf", hcFin); pref.putInt("jl", jourLegio); pref.putInt("aa", appointAuto ? 1 : 0);
}

String hhmm(int m) { char b[6]; snprintf(b, 6, "%02d:%02d", m / 60, m % 60); return String(b); }
int lireHHMM(const String& t) { int i = t.indexOf(':'); return i < 0 ? 0 : constrain(t.substring(0, i).toInt() * 60 + t.substring(i + 1).toInt(), 0, 1439); }
String courbe() {   // petit graphique SVG des 24 dernières heures
  String s = "<svg viewBox='0 0 400 150' style='width:100%;background:#fff;border:1px solid #ddd'>";
  for (int k = 0; k < 2; k++) {
    s += "<polyline fill='none' stroke='" + String(k ? "#1f6fb2" : "#d9480f") + "' stroke-width='2' points='";
    for (int i = 0; i < hN; i++) { float v = k ? hB[i] : hC[i]; s += String(i * 400 / 95) + "," + String(150 - constrain((int)(v * 1.1), 0, 150)) + " "; }
    s += "'/>";
  }
  for (int i = 0; i < hN; i++) if (hP[i]) s += "<rect x='" + String(i * 400 / 95) + "' y='146' width='4' height='4' fill='#2b8a3e'/>";
  return s + "</svg><small>rouge : capteur · bleu : ballon · vert : pompe en marche (24 h)</small>";
}
void pagePrincipale() {
  String s = "<!doctype html><meta name=viewport content='width=device-width'><meta http-equiv=refresh content=30><title>Chauffe-eau solaire</title><body style='font-family:sans-serif;max-width:480px;margin:auto;padding:10px'>";
  s += "<h2>Chauffe-eau solaire</h2>";
  if (defaut.length()) s += "<p style='color:#c00'><b>DÉFAUT : " + defaut + "</b></p>";
  s += "<table style='width:100%;font-size:18px'><tr><td>Capteur</td><td><b>" + String(tc, 1) + " °C</b></td></tr><tr><td>Ballon haut</td><td><b>" + String(thaut, 1) + " °C</b></td></tr><tr><td>Ballon bas</td><td><b>" + String(tbas, 1) + " °C</b></td></tr>";
  s += "<tr><td>Pompe</td><td>" + String(vitesse * 100 / 255) + " % · " + String(debitLmin, 1) + " L/min</td></tr><tr><td>Solaire aujourd'hui</td><td>" + String(kwhJour, 2) + " kWh</td></tr><tr><td>Solaire total</td><td>" + String(kwh, 1) + " kWh</td></tr>";
#if PRO
  s += "<tr><td>Pression</td><td>" + String(pression, 1) + " bar</td></tr><tr><td>Appoint</td><td>" + String(appoint ? (enLegio ? "MARCHE (anti-légionelle)" : "MARCHE") : "arrêt") + " · " + String(kwhAppoint, 1) + " kWh</td></tr>";
#endif
  s += "</table>" + courbe();
  s += "<h3>Réglages</h3><form action='/regler' method='post'>Marche si écart &gt; <input name=dtm size=3 value=" + String(dtMarche, 0) + "> °C, arrêt sous <input name=dta size=3 value=" + String(dtArret, 0) + "> °C<br>Ballon maxi <input name=tbm size=3 value=" + String(tBallonMax, 0) + "> °C<br>";
#if PRO
  s += "Appoint : consigne haut de ballon <input name=app size=3 value=" + String(consAppoint, 0) + "> °C, heures creuses de <input type=time name=hcd value=" + hhmm(hcDebut) + "> à <input type=time name=hcf value=" + hhmm(hcFin) + "><br>Anti-légionelle <input name=leg size=3 value=" + String(legio, 0) + "> °C, jour (0 = dimanche) <input name=jl size=2 value=" + String(jourLegio) + ">, appoint auto (1/0) <input name=aa size=2 value=" + String(appointAuto ? 1 : 0) + "><br>";
#endif
  s += "<button>Enregistrer</button></form><p><a href=/json>Données (JSON)</a></p></body>";
  web.send(200, "text/html; charset=utf-8", s);
}
void regler() {
  auto f = [](const char* n, float& v, float mn, float mx) { if (web.hasArg(n)) v = constrain(web.arg(n).toFloat(), mn, mx); };
  f("dtm", dtMarche, 3, 20); f("dta", dtArret, 1, dtMarche - 1); f("tbm", tBallonMax, 40, 90); f("app", consAppoint, 40, 65); f("leg", legio, 60, 70);
  if (web.hasArg("hcd")) hcDebut = lireHHMM(web.arg("hcd"));
  if (web.hasArg("hcf")) hcFin = lireHHMM(web.arg("hcf"));
  if (web.hasArg("jl")) jourLegio = constrain(web.arg("jl").toInt(), 0, 6);
  if (web.hasArg("aa")) appointAuto = web.arg("aa").toInt() == 1;
  sauver(); web.sendHeader("Location", "/"); web.send(303);
}

void setup() {
  pinMode(PIN_POMPE, OUTPUT); pompe(0);
  pinMode(PIN_APPOINT, OUTPUT); digitalWrite(PIN_APPOINT, LOW);
  pinMode(PIN_BOUTON, INPUT_PULLUP); pinMode(PIN_LED, OUTPUT);
  pinMode(PIN_DEBIT, INPUT); attachInterrupt(digitalPinToInterrupt(PIN_DEBIT), compte, FALLING);
  Serial.begin(115200);
  SPI.begin(18, 19, 23, PIN_CS); pt.begin(MAX31865_2WIRE);
  ds.begin(); ds.setResolution(11);
  ecran.begin(SSD1306_SWITCHCAPVCC, 0x3C);
  charger();
  WiFi.mode(WIFI_STA); WiFi.setAutoReconnect(true); WiFi.begin(WIFI_NOM, WIFI_MDP);
  for (int i = 0; i < 40 && WiFi.status() != WL_CONNECTED; i++) delay(250);
  if (WiFi.status() != WL_CONNECTED) { WiFi.mode(WIFI_AP); WiFi.softAP("ChauffeEau-Solaire", "soleil2024"); }   // sans box : réseau propre (192.168.4.1)
  configTzTime("CET-1CEST,M3.5.0,M10.5.0/3", "pool.ntp.org");
  web.on("/", pagePrincipale); web.on("/regler", HTTP_POST, regler);
  web.on("/json", []() { web.send(200, "application/json", "{\"capteur\":" + String(tc, 1) + ",\"bas\":" + String(tbas, 1) + ",\"haut\":" + String(thaut, 1) + ",\"pompe\":" + String(vitesse) + ",\"debit\":" + String(debitLmin, 2) + ",\"kwh_jour\":" + String(kwhJour, 3) + ",\"pression\":" + String(pression, 2) + ",\"appoint\":" + String(appoint ? 1 : 0) + "}"); });
  web.begin();
}

void regulation() {
  ds.requestTemperatures();
  float t = pt.temperature(RNOM, RREF) - OFFSET_CAPTEUR; if (pt.readFault()) { pt.clearFault(); t = -999; }
  tc = t; tbas = lireDS(I_BAS); thaut = lireDS(I_HAUT); if (thaut < -500) thaut = tbas;
  unsigned long n = impulsions; impulsions = 0; debitLmin = n / IMP_PAR_L * 12.0;    // impulsions sur 5 s -> L/min
  defaut = tc < -500 ? "sonde capteur" : tbas < -500 ? "sonde ballon" : "";
  float dt = tc - tbas; int v = 0;
  if (defaut.length()) { marche = false; ntfy(0, "Chauffe-eau solaire : defaut", "Sonde en panne : " + defaut + ". Pompe arretee."); }
  else {
    if (tc > tCapteurMax) { if (!surchauffe) ntfy(1, "Capteur solaire en surchauffe", "Capteur a " + String(tc, 0) + " C : pompe bloquee jusqu'au refroidissement."); surchauffe = true; }
    else if (tc < tCapteurMax - 20) surchauffe = false;
    if (!marche && dt > dtMarche && tbas < tBallonMax && !surchauffe) { marche = true; tMarche = millis(); }
    if (marche && millis() - tMarche > 120000UL && (dt < dtArret || tbas >= tBallonMax)) marche = false;
    if (surchauffe) marche = false;
    if (marche) v = POMPE_PWM ? constrain(map((long)dt, (long)dtArret, 25L, 110L, 255L), 110L, 255L) : 255;
    if (!marche && thaut > tBallonMax - 3 && tc < tbas - 15) v = 160;              // vacances : refroidissement de nuit
    if (marche && debitLmin < 0.2 && millis() - tMarche > 60000UL) ntfy(2, "Pompe solaire sans debit", "La pompe tourne mais rien ne circule : air dans le circuit, vanne fermee ou pompe bloquee.");
    if (v > 0 && debitLmin > 0) { float e = debitLmin / 60.0 * 5.0 * CP * dt / 3600.0; if (e > 0) { kwh += e; kwhJour += e; } }
    if (thaut > 80) ntfy(3, "Ballon tres chaud", "Haut du ballon a " + String(thaut, 0) + " C : attention aux brulures au robinet (mitigeur thermostatique conseille).");
  }
  pompe(v);
  int jour; int m = minutesDuJour(jour);
  if (jour >= 0 && jour != jourCourant) { if (jourCourant >= 0) kwhJour = 0; jourCourant = jour; }   // minuit : nouveau compteur du jour
#if PRO
  time_t maintenant = time(nullptr);
  if (thaut >= 60 && maintenant > 1700000000) dernier60 = maintenant;               // le soleil a déjà fait le travail
  bool legioDue = maintenant > 1700000000 && (maintenant - (time_t)dernier60) > 7L * 86400L && jour == jourLegio;
  bool veut = false; enLegio = false;
  if (appointAuto && !defaut.length() && dansHC(m)) {
    if (legioDue && thaut < legio) { veut = true; enLegio = true; }
    else if (thaut < consAppoint - (appoint ? 0 : 5)) veut = true;                    // hystérésis 5 °C
  }
  pression = (analogRead(PIN_PRESSION) * 3.3 / 4095.0 * 1.5 - 0.5) / 4.0 * 6.0;    // 0,5–4,5 V = 0–6 bar
  if (pression < 0.8 || pression > 5.5) { ntfy(4, "Pression du circuit solaire", "Pression " + String(pression, 1) + " bar : fuite ou vase d'expansion a verifier."); }
  appoint = veut; digitalWrite(PIN_APPOINT, appoint ? HIGH : LOW);
  if (appoint) kwhAppoint += P_APPOINT_KW * 5.0 / 3600.0;                                   // puissance de la résistance (kW) × 5 s
#endif
  digitalWrite(PIN_LED, defaut.length() || surchauffe ? (millis() / 400) % 2 : LOW);
}

void loop() {
  web.handleClient();
  if (millis() - t5s >= 5000) { t5s = millis(); regulation();
    ecran.clearDisplay(); ecran.setTextColor(SSD1306_WHITE); ecran.setTextSize(1); ecran.setCursor(0, 0);
    ecran.print("Capteur "); ecran.print(tc, 1); ecran.println(" C");
    ecran.print("Ballon  "); ecran.print(tbas, 1); ecran.print(" / "); ecran.print(thaut, 0); ecran.println(" C");
    ecran.print("Pompe   "); ecran.print(vitesse * 100 / 255); ecran.print(" % "); ecran.print(debitLmin, 1); ecran.println(" L/m");
    ecran.print("Jour    "); ecran.print(kwhJour, 2); ecran.println(" kWh");
    ecran.setCursor(0, 54); if (defaut.length()) { ecran.print("DEFAUT "); ecran.print(defaut); } else if (WiFi.status() == WL_CONNECTED) { ecran.print(WiFi.localIP()); } else ecran.print("Wi-Fi : 192.168.4.1");
    ecran.display();
  }
  if (millis() - tHist >= 900000UL || !tHist) { tHist = millis(); if (hN == 96) { for (int i = 1; i < 96; i++) { hC[i - 1] = hC[i]; hB[i - 1] = hB[i]; hP[i - 1] = hP[i]; } hN = 95; } hC[hN] = tc; hB[hN] = tbas; hP[hN] = vitesse > 0; hN++; }
  if (millis() - tSauve > 3600000UL) { tSauve = millis(); pref.putFloat("kwh", kwh); pref.putFloat("kwa", kwhAppoint); pref.putULong("d60", dernier60); }
}
`;
  // =====================================================================================================
  // Régulation de chauffe-eau solaire
  KITS.e_chauffe_eau_solaire = {
    params: [
      { id: "niveau", label: "Niveau", type: "sel", def: "base", options: [["base", "Base — Arduino Nano, autonome"], ["confort", "Confort — ESP32, Wi-Fi, débitmètre"], ["pro", "Pro — + appoint électrique, anti-légionelle, pression"]] },
      { id: "pompe", label: "Pompe", type: "sel", def: "12pwm", options: [["12pwm", "12 V à vitesse variable (à balais ou entrée vitesse)"], ["12tor", "12 V tout ou rien (pompe brushless)"], ["230", "Circulateur 230 V"]] },
      { id: "wpompe", label: "Puissance de la pompe", unit: "W", type: "num", def: 20, min: 5, max: 120 },
      { id: "capteurM", label: "Câble coffret → capteur solaire", unit: "m", type: "num", def: 12, min: 1, max: 60 },
      { id: "ballonM", label: "Câble coffret → ballon", unit: "m", type: "num", def: 2, min: 0.5, max: 30, step: 0.5 },
      { id: "pompeM", label: "Câble coffret → pompe", unit: "m", type: "num", def: 2, min: 0.5, max: 30, step: 0.5 },
      { id: "tmax", label: "Température maxi du ballon", unit: "°C", type: "num", def: 75, min: 50, max: 90 },
      { id: "glycol", label: "Circuit rempli d'antigel (glycol)", type: "sel", def: "oui", options: [["oui", "Oui (conseillé)"], ["non", "Non : antigel par circulation"]] },
      { id: "kw", label: "Résistance d'appoint", unit: "kW", type: "num", def: 2, min: 0.5, max: 3.6, step: 0.1, si: (p) => p.niveau === "pro" },
      { id: "place", label: "Coffret : prévoir la place pour évoluer", type: "sel", def: "oui", options: [["oui", "Oui : taille du niveau Pro"], ["non", "Non : juste ce niveau"]] },
    ],
    niveaux: [["base", "Base"], ["confort", "Confort"], ["pro", "Pro"]],
    compare: [
      ["Carte", "Arduino Nano", "ESP32 (Wi-Fi)", "ESP32 (Wi-Fi)"],
      ["Sondes", "PT1000 capteur + DS18B20 bas de ballon", "+ DS18B20 haut de ballon", "+ capteur de pression"],
      ["Pompe", "vitesse selon l'écart, marche mini 2 min", "+ débitmètre : alarme « pompe sans débit »", "idem"],
      ["Énergie solaire", "estimée (débit supposé)", "mesurée (débit réel × écart)", "mesurée + énergie d'appoint"],
      ["Réglages", "dans le programme", "page web, mémorisés", "page web, mémorisés"],
      ["Alertes", "écran + voyant", "+ téléphone (ntfy)", "+ fuite / surpression"],
      ["Appoint électrique", "—", "—", "heures creuses + anti-légionelle intelligent"],
      ["Sécurités", "surchauffe, sonde HS, ballon maxi, chien de garde", "idem + Wi-Fi de secours", "idem + pression"],
    ],
    evolution: "On évolue sans tout refaire : même coffret (prévu avec la place), mêmes sondes, mêmes câbles. Base → Confort : remplacer le Nano par l'ESP32 sur son support, ajouter la sonde haute et le débitmètre. Confort → Pro : ajouter capteur de pression, relais statique, contacteur et disjoncteur 16 A, puis passer PRO à 1 dans le programme.",
    build(p) {
      const esp = p.niveau !== "base", pro = p.niveau === "pro", p230 = p.pompe === "230", V = esp ? "3V3" : "+5V";
      const pin = (nano, gpio) => esp ? "GPIO " + gpio : nano;
      const blocs = [], fils = [], runs = [], extra = [], railAvant = []; let extraDisj = false;
      blocs.push({ id: "mcu", k: esp ? "esp32" : "nano", side: "M", titre: esp ? "ESP32 DevKit" : "Arduino Nano", pins: esp ? [["VIN (5 V)", "+5V"], ["GND", "GND"], ["3V3 (sortie)", "3V3"]] : [["5V", "+5V"], ["GND", "GND"]] });
      blocs.push({ id: "max", k: "max31865", side: "L", titre: "MAX31865 (PT1000)", pins: [["VIN", V], ["GND", "GND"], ["CLK", null], ["SDO", null], ["SDI", null], ["CS", null], ["RTD+ / F+ ← sonde", "PT"], ["RTD− / F− ← sonde", "PT"]] });
      fils.push({ a: "max.CLK", b: "mcu." + pin("D13", 18), t: "SPI" }, { a: "max.SDO", b: "mcu." + pin("D12", 19), t: "SPI" }, { a: "max.SDI", b: "mcu." + pin("D11", 23), t: "SPI" }, { a: "max.CS", b: "mcu." + pin("D10", 5), t: "SPI" });
      blocs.push({ id: "ds", k: "ds18", q: esp ? 2 : 1, side: "L", titre: esp ? "DS18B20 ballon bas + haut" : "DS18B20 bas de ballon", pins: [["rouge", V], ["noir", "GND"], ["jaune DATA (4,7 kΩ vers " + V + ")", null]] });
      fils.push({ a: "ds.jaune DATA (4,7 kΩ vers " + V + ")", b: "mcu." + pin("D2", 4), t: "DATA", lab: "1-Wire" });
      if (esp) { blocs.push({ id: "deb", k: "debit", side: "L", titre: "Débitmètre YF-B5", pins: [["rouge", "+5V"], ["noir", "GND"], ["jaune → pont 10 k / 20 k", null]] }); fils.push({ a: "deb.jaune → pont 10 k / 20 k", b: "mcu.GPIO 33", t: "DATA", lab: "impulsions" }); }
      if (pro) { blocs.push({ id: "pre", k: "pression", side: "L", titre: "Capteur de pression 0–6 bar", pins: [["+ (rouge)", "+5V"], ["− (noir)", "GND"], ["signal → pont 10 k / 20 k", null]] }); fils.push({ a: "pre.signal → pont 10 k / 20 k", b: "mcu.GPIO 34", t: "AN", lab: "0–3 V" }); }
      blocs.push({ id: "bt", k: "bouton", side: "L", titre: "Bouton façade", pins: [["contact 1", null], ["contact 2", "GND"]] }); fils.push({ a: "bt.contact 1", b: "mcu." + pin("D4", 27), t: "ON", lab: "pull-up interne" });
      if (p230) { blocs.push({ id: "out", k: "ssr", side: "R", titre: "Relais statique pompe", pins: [["entrée +", null], ["entrée −", "GND"], ["sortie 1 ← L (disj. 2 A)", "L"], ["sortie 2 → L circulateur", null]] }); fils.push({ a: "out.entrée +", b: "mcu." + pin("D9", 25), t: "ON", lab: "marche / arrêt" }); }
      else { blocs.push({ id: "out", k: "mosfet", side: "R", titre: "Module MOSFET pompe", pins: [["SIG", null], ["GND (commande)", "GND"], ["V+ / VIN", "+12V"], ["OUT+ → pompe (+)", null], ["OUT− → pompe (−)", null], ["diode 1N5822 sur la pompe", null]] }); fils.push({ a: "out.SIG", b: "mcu." + pin("D9", 25), t: "PWM", lab: p.pompe === "12pwm" ? "vitesse" : "marche / arrêt" }); }
      blocs.push({ id: "oled", k: "oled", side: "R", titre: "Écran OLED I2C", pins: [["VCC", V], ["GND", "GND"], ["SDA", null], ["SCL", null]] });
      fils.push({ a: "oled.SDA", b: "mcu." + pin("A4", 21), t: "I2C" }, { a: "oled.SCL", b: "mcu." + pin("A5", 22), t: "I2C" });
      blocs.push({ id: "led", k: "led", side: "R", titre: "Voyant défaut", pins: [["anode (330 Ω en série)", null], ["cathode", "GND"]] }); fils.push({ a: "led.anode (330 Ω en série)", b: "mcu." + pin("D5", 14), t: "ON" });
      if (pro) { blocs.push({ id: "app", k: "ssr", side: "R", titre: "Relais statique appoint", pins: [["entrée +", null], ["entrée −", "GND"], ["sortie 1 ← L (disj. 2 A)", "L"], ["sortie 2 → bobine A1 contacteur", null]] }); fils.push({ a: "app.entrée +", b: "mcu.GPIO 26", t: "ON", lab: "appoint" });
        railAvant.push({ nom: "Disjoncteur 1P+N 16 A courbe C (appoint)", din: 1, c: "#ffe3e3" }); extraDisj = true; }
      blocs.push({ id: "buck", k: "buck", titre: "Convertisseur 12 V → 5 V" });
      blocs.push({ id: "pt", k: "pt1000" });
      if (p230) blocs.push({ id: "po", k: "circ230" }); else blocs.push({ id: "po", k: "pompe12" });
      if (pro) blocs.push({ id: "ct", k: "contacteur", titre: "Contacteur 25 A 2 NO bobine 230 V (appoint)" });
      if (extraDisj) extra.push(["Disjoncteur 1P+N 16 A courbe C (appoint)", 1, 14, "Hager MFN716 ou équivalent", "Würth, Legallais, Rexel"]);
      runs.push({ a: "Sonde PT1000 du capteur (toit)", court: "PT1000", t: "pt", L: p.capteurM });
      runs.push({ a: esp ? "Sondes du ballon (bas + haut)" : "Sonde du ballon", court: "ballon", t: "ds", L: p.ballonM });
      if (p230) runs.push({ a: "Circulateur 230 V", court: "pompe", t: "ac", L: p.pompeM, I: p.wpompe / 230, prot: "disjoncteur 2 A du coffret (via le relais statique)" });
      else runs.push({ a: "Pompe 12 V", court: "pompe", t: "dc", L: p.pompeM, I: p.wpompe / 12, U: 12, ext: true });
      if (esp) runs.push({ a: "Débitmètre (retour capteur)", court: "débit", t: "sig", L: p.pompeM });
      if (pro) { runs.push({ a: "Capteur de pression", court: "pression", t: "sig", L: p.pompeM }); runs.push({ a: "Résistance d'appoint (circuit dédié 16 A)", court: "appoint", t: "ac", L: p.ballonM, I: p.kw * 1000 / 230, prot: "disjoncteur 16 A courbe C du coffret, sur un circuit dédié du tableau" }); }
      extra.push(["Résistances 4,7 kΩ, 330 Ω" + (esp ? ", 10 kΩ et 20 kΩ (ponts)" : "") + ", diode 1N5822", 1, 1, "assortiment 1/4 W", "RS, Conrad"]);
      extra.push(["Doigts de gant laiton ½\" (Ø intérieur 6–8 mm) pour les sondes", esp ? 3 : 2, 6, "doigt de gant 100 mm", "négoces chauffage"]);
      extra.push(["Boîtes de dérivation étanches IP65 (jonction des câbles de sondes)", 2, 4, "boîte Plexo 80 × 80", "Würth, Legallais"]);
      extra.push(["Pâte thermique + isolant haute température (EPDM 150 °C) autour du doigt de gant du capteur", 1, 12, "manchon EPDM solaire", "négoces chauffage"]);
      const off = Math.round(2 * p.capteurM * 0.0175 / 0.75 / 3.85 * 10) / 10;
      let code = esp ? CODE_ESP.replace("#define PRO 0 ", "#define PRO " + (pro ? 1 : 0) + " ") : CODE_BASE;
      code = code.replace("const bool POMPE_PWM = true;", "const bool POMPE_PWM = " + (p.pompe === "12pwm") + ";").replace("const float OFFSET_CAPTEUR = 0.0;", "const float OFFSET_CAPTEUR = " + off.toFixed(1) + ";");
      code = esp ? code.replace("float dtMarche = 7, dtArret = 3, tBallonMax = 75,", "float dtMarche = 7, dtArret = 3, tBallonMax = " + p.tmax + ",").replace("const float P_APPOINT_KW = 2.0;", "const float P_APPOINT_KW = " + Number(p.kw).toFixed(1) + ";")
        : code.replace("const float T_BALLON_MAX = 75.0;", "const float T_BALLON_MAX = " + Number(p.tmax).toFixed(1) + ";").replace("const bool ANTIGEL_PAR_CIRCULATION = false;", "const bool ANTIGEL_PAR_CIRCULATION = " + (p.glycol === "non") + ";");
      const conception = [
        "Sonde du capteur en PT1000 (et non DS18B20) : en été, un capteur à l'arrêt (stagnation) monte à 150–200 °C ; une DS18B20 est limitée à 125 °C et casse, une PT1000 à câble silicone tient 200 °C. Elle est lue par un MAX31865, le circuit des régulateurs solaires du commerce.",
        "Démarrage à +7 °C d'écart, arrêt à +3 °C, marche mini 2 min : la pompe ne fait pas du marche/arrêt quand un nuage passe" + (p.pompe === "12pwm" ? ", et sa vitesse suit l'écart (lente au lever du soleil, pleine vitesse en plein midi)." : "."),
        "Surchauffe : au-delà de 130 °C au capteur la pompe est bloquée jusqu'à 110 °C (on n'envoie pas de vapeur dans le ballon ; le glycol se dégrade au-delà de 150–170 °C).",
        "Vacances : si le ballon dépasse la consigne et que le capteur est froid (nuit), la pompe tourne pour évacuer la chaleur en trop par le capteur.",
        "Sonde absente ou fil coupé (MAX31865 et DS18B20 le détectent) : pompe arrêtée, voyant clignotant" + (esp ? ", alerte sur le téléphone." : "."),
        "Chien de garde : si le programme se bloque, la carte redémarre d'elle-même (pompe à l'arrêt au redémarrage).",
        "Électronique alimentée en 12 V par une alimentation sur rail DIN, puis 5 V par un convertisseur : la pompe et la carte ne se perturbent pas ; un fusible protège le 12 V, un disjoncteur 2 A le secteur.",
      ];
      if (esp) conception.push("Débitmètre : l'énergie est mesurée (débit réel × écart de température × chaleur massique du glycol, 3,8 kJ/kg.K) ; s'il n'y a pas de débit alors que la pompe tourne (air, vanne fermée), alerte.", "Réglages modifiables sur la page web du téléphone, gardés en mémoire même après une coupure ; courbe des 24 dernières heures ; sans box, l'ESP32 crée son propre Wi-Fi (192.168.4.1).");
      if (pro) conception.push("Appoint électrique seulement en heures creuses et seulement si le haut du ballon est sous la consigne : le solaire passe toujours en premier.", "Anti-légionelle intelligent : un cycle à 62 °C est lancé une fois par semaine seulement si le ballon n'a pas déjà dépassé 60 °C grâce au soleil dans les 7 derniers jours (en été, il ne coûte rien).", "La résistance est commandée par un contacteur modulaire (pas par un relais de carte) : coupure franche de 2 kW et plus, durée de vie de centaines de milliers de manœuvres.", "Pression du circuit solaire surveillée : sous 0,8 bar (fuite, vase d'expansion) ou au-dessus de 5,5 bar (soupape à 6 bar), alerte.");
      const montage = [
        "Percer la face inférieure du coffret selon le plan (foret étagé), monter les presse-étoupes.",
        "Fixer le rail, clipser les éléments dans l'ordre de l'implantation : secteur en haut, électronique et bornes de départ en bas.",
        "Câbler le secteur : phase (marron) et neutre (bleu) au disjoncteur 2 A puis à l'alimentation ; terre (vert-jaune) à la borne de terre et au rail. Embouts sertis sur tous les fils souples.",
        "Sans rien d'autre de branché, mettre sous tension et régler le convertisseur à 5,1 V au multimètre. Couper.",
        "Câbler les alimentations communes : +12 V et GND vers le module de pompe, +5 V et GND vers la carte" + (esp ? " (broche VIN) ; 3,3 V de l'ESP32 vers MAX31865, sondes DS18B20 et écran." : ", le MAX31865, les sondes et l'écran."),
        "Câbler les signaux broche par broche (schéma et tableau). Fils courts, torsadés par paire signal / GND pour les liaisons SPI et I2C.",
        "Souder la résistance de 4,7 kΩ entre DATA et " + V + " sur le bornier des sondes" + (esp ? ", et les ponts 10 kΩ / 20 kΩ des entrées débitmètre et pression." : "."),
        p.pompe === "230" ? "Relais statique : entrée sur la carte, sortie en série dans la phase du circulateur ; neutre et terre directement du bornier." : "Pompe 12 V : diode 1N5822 aux bornes de la pompe (cathode côté +) ; elle protège le MOSFET des surtensions du moteur.",
        "Sonde PT1000 dans un doigt de gant à la sortie haute du capteur (point le plus chaud), pâte thermique, isolant EPDM haute température ; câble silicone jusqu'à la boîte de dérivation, puis câble 2 × 0,75 mm².",
        "Sonde DS18B20 dans un doigt de gant au tiers bas du ballon" + (esp ? ", la seconde au tiers haut ; débitmètre sur le retour froid vers le capteur (sens de la flèche)." : "."),
        pro ? "Appoint : circuit dédié 16 A depuis le tableau (différentiel 30 mA), disjoncteur 16 A et contacteur dans le coffret, câble 3G2,5 vers la résistance. Bobine du contacteur (A1) via le relais statique, A2 au neutre." : "Repérer chaque câble aux deux bouts (étiquettes) et noter les couleurs sur la porte.",
        "Téléverser le programme (les réglages calculés ici y sont déjà), puis faire les essais du tableau ci-dessous avant de remplir le circuit.",
      ];
      const essais = [
        ["Tension de l'alimentation à vide", "12,0 V ± 0,3 V"], ["Sortie du convertisseur, avant de brancher la carte", "5,05 à 5,15 V"],
        ["Continuité de la terre (borne PE ↔ rail ↔ coffret)", "< 0,5 Ω"], ["Résistance de la sonde PT1000 débranchée, à 20 °C", "≈ 1 078 Ω (1 000 Ω à 0 °C, +3,85 Ω/°C)"],
        ["Températures affichées comparées à un thermomètre", "± 1 °C"], ["Appui long sur le bouton (3 s)", "pompe à 100 % pendant 5 min (purge, test)"],
        ["Sonde capteur chauffée dans la main ou un verre d'eau chaude", "la pompe démarre au-delà de 7 °C d'écart"],
        ["Débrancher une sonde", "DÉFAUT à l'écran, voyant clignotant, pompe arrêtée" + (esp ? ", alerte reçue sur le téléphone" : "")],
      ];
      if (esp) essais.push(["Page web (adresse affichée en bas de l'écran)", "températures, débit, courbe ; un réglage enregistré survit à une coupure de courant"], ["Pompe forcée, circuit plein", "débit affiché > 0,5 L/min"]);
      if (pro) essais.push(["Pression affichée comparée au manomètre du groupe solaire", "± 0,2 bar"], ["Consigne d'appoint mise au-dessus de la température du ballon, en heures creuses", "le contacteur colle, l'appoint passe à MARCHE"]);
      return { blocs, fils, runs, extra, railAvant, w12: p230 ? 0 : p.wpompe, conception, montage, essais, code, biblio: ["Adafruit MAX31865", "OneWire", "DallasTemperature (Miles Burton)", "Adafruit SSD1306", "Adafruit GFX Library"],
        chaine: (r) => { const rows = [[{ t: "Secteur 230 V\nL, N, PE (différentiel 30 mA)", c: "#8b5a2b" }, { t: "Disjoncteur\n2 A courbe C", c: "#8b5a2b" }, { t: "Alimentation 12 V\n" + r.alim[0].split(" (")[0].replace("Mean Well ", ""), c: "#d62828" }, { t: "Fusible " + fr(r.fus12, 2) + " A\n+12 V", c: "#d62828" }].concat(p230 ? [] : [{ t: "Module MOSFET\npompe " + p.wpompe + " W", c: "#d62828" }]).concat([{ t: "Convertisseur 5 V\n" + (esp ? "ESP32 (VIN) → 3,3 V" : "Nano, sondes, écran"), c: "#f08c00" }])];
          if (p230) rows.push([{ t: "Disjoncteur 2 A\n(même départ)", c: "#8b5a2b" }, { t: "Relais statique\ncommande " + pin("D9", 25), c: "#c2255c" }, { t: "Circulateur 230 V\n" + p.wpompe + " W", c: "#8b5a2b" }]);
          if (pro) rows.push([{ t: "Circuit dédié 16 A\n(tableau, 30 mA)", c: "#8b5a2b" }, { t: "Disjoncteur 16 A\ndans le coffret", c: "#8b5a2b" }, { t: "Contacteur 25 A\nbobine ← relais statique", c: "#c2255c" }, { t: "Résistance\n" + fr(p.kw) + " kW", c: "#8b5a2b" }]);
          return rows; },
        alertes: ["Travaux sur le 230 V : hors tension, consignation, différentiel 30 mA en amont ; coffret raccordé à la terre.", "Eau sanitaire : ballon solaire en préchauffage du chauffe-eau habituel, mitigeur thermostatique à la sortie (le ballon peut dépasser 70 °C : risque de brûlure)."] };
    },
  };
  const CODE_CROQ_BASE = String.raw`// Distributeur de croquettes — NIVEAU BASE (Arduino Nano) — Atelier Créateur (Oodadou)
// Vis sans fin + moteur pas à pas silencieux (TMC2209), portion PESÉE par une balance sous la gamelle,
// horloge DS3231 (garde l'heure sans courant), niveau du réservoir par capteur laser, déblocage automatique de la vis.
#include <Wire.h>
#include <RTClib.h>
#include <HX711.h>
#include <VL53L0X.h>
#include <Adafruit_SSD1306.h>
#include <EEPROM.h>
#include <avr/wdt.h>

// ---------- broches (voir le schéma) ----------
const int PIN_STEP = 3, PIN_DIR = 4, PIN_EN = 5;   // TMC2209 (EN à LOW = moteur alimenté)
const int PIN_HX_DT = 6, PIN_HX_SCK = 7;           // balance (HX711)
const int PIN_BOUTON = 8, PIN_LED = 9;             // bouton façade, voyant
// ---------- réglages (calculés par l'appli) ----------
const int NB_REPAS = 2;
const int REPAS[6][2] = { {7, 30}, {19, 0}, {0, 0}, {0, 0}, {0, 0}, {0, 0} };   // heures des repas
const float PORTION_G = 30.0;          // grammes par repas
const float CAL_BALANCE = 420.0;       // facteur de la cellule de charge (voir l'étalonnage)
const int HAUTEUR_RESERVOIR_MM = 300;  // du capteur laser au fond de la trémie
const int PAS_PAR_TOUR = 1600;         // 200 pas × 8 micro-pas
const bool SENS_INVERSE = false;       // si la vis tourne à l'envers : true

RTC_DS3231 rtc; HX711 bal; VL53L0X laser; Adafruit_SSD1306 ecran(128, 64, &Wire, -1);
float gParTour = 8.0;                  // appris tout seul à chaque repas
float poids = 0, apresRepas = 0, mangeJour = 0, donneJour = 0;
int niveau = 100, dernierRepas = -1, manuels = 0, jour = -1;
String etat = "Pret";
bool defaut = false;

float lirePoids() { return bal.is_ready() ? bal.get_units(5) : poids; }
void moteur(long pas, bool avant) {
  digitalWrite(PIN_DIR, avant != SENS_INVERSE ? HIGH : LOW); digitalWrite(PIN_EN, LOW); delay(5);
  for (long i = 0; i < pas; i++) { digitalWrite(PIN_STEP, HIGH); delayMicroseconds(400); digitalWrite(PIN_STEP, LOW); delayMicroseconds(400); if (i % 400 == 0) wdt_reset(); }
  digitalWrite(PIN_EN, HIGH);          // moteur coupé entre deux repas : silence, pas d'échauffement
}
// distribue jusqu'à atteindre la portion dans la gamelle (complète si elle n'est pas vide)
void distribuer(float portion) {
  float w0 = lirePoids();
  if (w0 > portion * 0.8) { etat = "Gamelle encore pleine"; return; }
  mangeJour += max(0.0f, apresRepas - w0);                       // ce qui a été mangé depuis le dernier repas
  float cible = portion - max(0.0f, w0), donne = 0, dernier = w0; int quarts = 0, plat = 0, essais = 0;
  int maxQuarts = (int)(cible / gParTour * 4 * 3) + 8;
  etat = "Distribution...";
  while (donne < cible - 1) {
    moteur(PAS_PAR_TOUR / 4, true); quarts++; delay(300);
    float w = lirePoids(); donne = w - w0;
    if (w - dernier < 0.5) plat++; else plat = 0;
    dernier = w;
    if (plat >= 4) {                                           // rien ne tombe depuis 1 tour : croquette coincée ?
      moteur(PAS_PAR_TOUR / 2, false); plat = 0; essais++;     // demi-tour en arrière, puis on réessaie
      if (essais > 3) { defaut = true; etat = niveau < 10 ? "RESERVOIR VIDE" : "VIS BLOQUEE"; break; }
    }
    if (quarts > maxQuarts) { defaut = true; etat = "RESERVOIR VIDE ?"; break; }
  }
  if (quarts > 0 && donne > 1) gParTour = constrain(0.8 * gParTour + 0.2 * (donne / (quarts / 4.0)), 2.0, 40.0);   // apprentissage
  donneJour += max(0.0f, donne);
  apresRepas = lirePoids();
  if (!defaut) etat = "Servi " + String(donne, 0) + " g";
  EEPROM.put(0, gParTour);
}

void setup() {
  pinMode(PIN_STEP, OUTPUT); pinMode(PIN_DIR, OUTPUT); pinMode(PIN_EN, OUTPUT); digitalWrite(PIN_EN, HIGH);
  pinMode(PIN_BOUTON, INPUT_PULLUP); pinMode(PIN_LED, OUTPUT);
  Serial.begin(9600); Wire.begin();
  ecran.begin(SSD1306_SWITCHCAPVCC, 0x3C);
  if (!rtc.begin()) etat = "HORLOGE ABSENTE";
  if (rtc.lostPower()) rtc.adjust(DateTime(F(__DATE__), F(__TIME__)));   // pile de l'horloge changée : heure du téléversement
  laser.init(); laser.setTimeout(500);
  bal.begin(PIN_HX_DT, PIN_HX_SCK); bal.set_scale(CAL_BALANCE); bal.tare();   // gamelle VIDE posée au démarrage
  float g; EEPROM.get(0, g); if (g > 2 && g < 40) gParTour = g;
  wdt_enable(WDTO_8S);
}

void loop() {
  wdt_reset();
  DateTime t = rtc.now();
  if (t.day() != jour) { jour = t.day(); mangeJour = 0; donneJour = 0; manuels = 0; }
  poids = lirePoids();
  int d = laser.readRangeSingleMillimeters();
  if (!laser.timeoutOccurred() && d < 2000) niveau = constrain(100 - (long)d * 100 / HAUTEUR_RESERVOIR_MM, 0L, 100L);
  for (int i = 0; i < NB_REPAS; i++) {
    int m = REPAS[i][0] * 60 + REPAS[i][1];
    if (t.hour() * 60 + t.minute() == m && dernierRepas != m) { dernierRepas = m; distribuer(PORTION_G); }
  }
  // bouton : appui court = demi-portion (1 fois par jour maxi), appui long 3 s = tare (gamelle vide) et effacer le défaut
  if (digitalRead(PIN_BOUTON) == LOW) {
    unsigned long t0 = millis(); while (digitalRead(PIN_BOUTON) == LOW && millis() - t0 < 4000) { delay(20); wdt_reset(); }
    if (millis() - t0 > 3000) { bal.tare(); defaut = false; etat = "Tare faite"; }
    else if (manuels < 1) { manuels++; distribuer(PORTION_G / 2); }
    else etat = "Bonus deja donne";
  }
  digitalWrite(PIN_LED, defaut || niveau < 15 ? (millis() / 500) % 2 : LOW);
  ecran.clearDisplay(); ecran.setTextColor(SSD1306_WHITE); ecran.setTextSize(1); ecran.setCursor(0, 0);
  char h[6]; snprintf(h, 6, "%02d:%02d", t.hour(), t.minute()); ecran.print(h); ecran.print("  reservoir "); ecran.print(niveau); ecran.println(" %");
  ecran.print("Gamelle "); ecran.print(poids, 0); ecran.println(" g");
  ecran.print("Mange  "); ecran.print(mangeJour, 0); ecran.print(" / "); ecran.print(donneJour, 0); ecran.println(" g");
  ecran.print("Vis    "); ecran.print(gParTour, 1); ecran.println(" g/tour");
  ecran.setCursor(0, 54); ecran.print(etat); ecran.display();
  delay(500);
}
`;
  const CODE_CROQ_ESP = String.raw`// Distributeur de croquettes — NIVEAU CONFORT / PRO (ESP32) — Atelier Créateur (Oodadou)
// Confort : tout le niveau Base + page web (horaires, portions, « donner maintenant », tare), historique 7 jours,
//           alertes sur le téléphone (réservoir bas, vis bloquée, gamelle non mangée depuis 24 h), heure par Internet.
// Pro     : + 2 animaux reconnus par leur médaille RFID (portion de chacun servie quand il se présente),
//           horloge DS3231 de secours, alerte de coupure secteur (fonctionne sur batterie).
#include <WiFi.h>
#include <WebServer.h>
#include <HTTPClient.h>
#include <Preferences.h>
#include <Wire.h>
#include <HX711.h>
#include <VL53L0X.h>
#include <Adafruit_SSD1306.h>
#include <time.h>

#define PRO 0

const char* WIFI_NOM = "MaBox";
const char* WIFI_MDP = "motdepasse";
const char* NTFY_SUJET = "croquettes-maison-x7k2";
// ---------- broches ----------
const int PIN_STEP = 25, PIN_DIR = 26, PIN_EN = 27;
const int PIN_HX_DT = 32, PIN_HX_SCK = 33;
const int PIN_BOUTON = 14, PIN_LED = 13;
const int PIN_RFID_RX = 16;            // Pro : RDM6300 (TX du module via pont 1 kΩ / 2 kΩ)
const int PIN_SECTEUR = 35;            // Pro : présence secteur (pont 47 kΩ / 10 kΩ sur le 12 V de l'adaptateur)
// ---------- réglages de départ (modifiables sur la page web) ----------
const float CAL_BALANCE = 420.0;
const int HAUTEUR_RESERVOIR_MM = 300;
const int PAS_PAR_TOUR = 1600;
const bool SENS_INVERSE = false;
int nbRepas = 2, repas[6] = { 7 * 60 + 30, 19 * 60, 12 * 60, 0, 0, 0 };
float portion = 30.0;
// Pro : 2 animaux
String nomA = "Animal 1", nomB = "Animal 2", tagA = "", tagB = "";
float portionA = 30.0, portionB = 30.0;

HX711 bal; VL53L0X laser; Adafruit_SSD1306 ecran(128, 64, &Wire, -1); WebServer web(80); Preferences pref;
float gParTour = 8.0, poids = 0, apresRepas = 0, mangeJour = 0, donneJour = 0, hist[7] = {0};
int niveau = 100, dernierRepas = -1, jourCourant = -1;
unsigned long tAlerte[6] = {0}, tDernierRepasMange = 0;
String etat = "Pret", dernierTag = "";
bool defaut = false, aServirA = false, aServirB = false;

void ntfy(int k, const String& titre, const String& msg) {
  if (WiFi.status() != WL_CONNECTED || (tAlerte[k] && millis() - tAlerte[k] < 6UL * 3600000UL)) return;
  tAlerte[k] = millis(); HTTPClient h; h.begin((String("http://ntfy.sh/") + NTFY_SUJET).c_str()); h.addHeader("Title", titre); h.addHeader("Tags", "cat"); h.POST(msg); h.end();
}
float lirePoids() { return bal.wait_ready_timeout(200) ? bal.get_units(5) : poids; }
void moteur(long pas, bool avant) {
  digitalWrite(PIN_DIR, avant != SENS_INVERSE ? HIGH : LOW); digitalWrite(PIN_EN, LOW); delay(5);
  for (long i = 0; i < pas; i++) { digitalWrite(PIN_STEP, HIGH); delayMicroseconds(400); digitalWrite(PIN_STEP, LOW); delayMicroseconds(400); if (i % 800 == 0) yield(); }
  digitalWrite(PIN_EN, HIGH);
}
float distribuer(float p) {
  float w0 = lirePoids();
  if (w0 > p * 0.8) { etat = "Gamelle encore pleine"; return 0; }
  mangeJour += max(0.0f, apresRepas - w0);
  float cible = p - max(0.0f, w0), donne = 0, dernier = w0; int quarts = 0, plat = 0, essais = 0, maxQ = (int)(cible / gParTour * 12) + 8;
  while (donne < cible - 1) {
    moteur(PAS_PAR_TOUR / 4, true); quarts++; delay(300);
    float w = lirePoids(); donne = w - w0; plat = (w - dernier < 0.5) ? plat + 1 : 0; dernier = w;
    if (plat >= 4) { moteur(PAS_PAR_TOUR / 2, false); plat = 0; if (++essais > 3) { defaut = true; etat = niveau < 10 ? "RESERVOIR VIDE" : "VIS BLOQUEE"; ntfy(0, "Distributeur : " + etat, "Rien n'est tombe malgre 3 deblocages. Verifier la vis et le reservoir."); break; } }
    if (quarts > maxQ) { defaut = true; etat = "RESERVOIR VIDE ?"; ntfy(0, "Distributeur : reservoir vide ?", "La vis tourne mais la gamelle ne se remplit pas."); break; }
  }
  if (quarts > 0 && donne > 1) gParTour = constrain(0.8 * gParTour + 0.2 * (donne / (quarts / 4.0)), 2.0, 40.0);
  donneJour += max(0.0f, donne); apresRepas = lirePoids(); if (!defaut) etat = "Servi " + String(donne, 0) + " g";
  pref.putFloat("gpt", gParTour);
  return donne;
}
int minutes(int& jour) { struct tm t; if (!getLocalTime(&t, 10)) { jour = -1; return -1; } jour = t.tm_yday; return t.tm_hour * 60 + t.tm_min; }
String hhmm(int m) { char b[6]; snprintf(b, 6, "%02d:%02d", m / 60, m % 60); return String(b); }
int lireHHMM(const String& s) { int i = s.indexOf(':'); return i < 0 ? 0 : constrain(s.substring(0, i).toInt() * 60 + s.substring(i + 1).toInt(), 0, 1439); }
void sauver() { pref.putInt("nr", nbRepas); pref.putBytes("rp", repas, sizeof(repas)); pref.putFloat("po", portion); pref.putFloat("pa", portionA); pref.putFloat("pb", portionB); }

#if PRO
String lireTag() {   // trame RDM6300 : 0x02 + 10 caractères hexa + 2 de contrôle + 0x03
  static char b[14]; static int n = 0;
  while (Serial2.available()) { int c = Serial2.read(); if (c == 0x02) n = 0; else if (c == 0x03 && n == 12) { b[10] = 0; n = 0; return String(b); } else if (n < 13) b[n++] = (char)c; }
  return "";
}
#endif

void page() {
  String s = "<!doctype html><meta name=viewport content='width=device-width'><title>Croquettes</title><body style='font-family:sans-serif;max-width:480px;margin:auto;padding:10px'><h2>Distributeur de croquettes</h2>";
  if (defaut) s += "<p style='color:#c00'><b>" + etat + "</b></p>";
  s += "<table style='width:100%;font-size:18px'><tr><td>Gamelle</td><td><b>" + String(poids, 0) + " g</b></td></tr><tr><td>Réservoir</td><td><b>" + String(niveau) + " %</b></td></tr><tr><td>Mangé aujourd'hui</td><td>" + String(mangeJour, 0) + " g</td></tr><tr><td>Servi aujourd'hui</td><td>" + String(donneJour, 0) + " g</td></tr><tr><td>État</td><td>" + etat + "</td></tr></table>";
  s += "<svg viewBox='0 0 280 90' style='width:100%'>"; float mx = 1; for (int i = 0; i < 7; i++) mx = max(mx, hist[i]);
  for (int i = 0; i < 7; i++) { int hh = (int)(hist[i] / mx * 70); s += "<rect x='" + String(i * 40 + 5) + "' y='" + String(80 - hh) + "' width='30' height='" + String(hh) + "' fill='#c98a12'/><text x='" + String(i * 40 + 20) + "' y='" + String(76 - hh) + "' font-size='9' text-anchor='middle'>" + String(hist[i], 0) + "</text>"; }
  s += "</svg><small>grammes mangés, 7 derniers jours (le plus récent à droite)</small>";
  s += "<p><a href=/donner>Donner une portion maintenant</a> · <a href=/tare>Tare (gamelle vide posée)</a></p><h3>Repas</h3><form action=/regler method=post>";
  for (int i = 0; i < 6; i++) s += "Repas " + String(i + 1) + " <input type=time name=r" + String(i) + " value=" + (i < nbRepas ? hhmm(repas[i]) : String("")) + "><br>";
  s += "Portion <input name=po size=4 value=" + String(portion, 0) + "> g<br>";
#if PRO
  s += "<h3>Animaux (médaille RFID)</h3>Dernière médaille lue : <b>" + (dernierTag.length() ? dernierTag : String("aucune")) + "</b><br>" + nomA + " : médaille " + tagA + ", portion <input name=pa size=4 value=" + String(portionA, 0) + "> g <a href=/tagA>associer la dernière lue</a><br>" + nomB + " : médaille " + tagB + ", portion <input name=pb size=4 value=" + String(portionB, 0) + "> g <a href=/tagB>associer la dernière lue</a><br>";
#endif
  s += "<button>Enregistrer</button></form><p>Vis : " + String(gParTour, 1) + " g par tour (appris)</p></body>";
  web.send(200, "text/html; charset=utf-8", s);
}
void regler() {
  int n = 0; for (int i = 0; i < 6; i++) { String a = "r" + String(i); if (web.hasArg(a) && web.arg(a).length() >= 4) repas[n++] = lireHHMM(web.arg(a)); }
  nbRepas = n;
  if (web.hasArg("po")) portion = constrain(web.arg("po").toFloat(), 5.0f, 400.0f);
  if (web.hasArg("pa")) portionA = constrain(web.arg("pa").toFloat(), 5.0f, 400.0f);
  if (web.hasArg("pb")) portionB = constrain(web.arg("pb").toFloat(), 5.0f, 400.0f);
  sauver(); web.sendHeader("Location", "/"); web.send(303);
}

void setup() {
  pinMode(PIN_STEP, OUTPUT); pinMode(PIN_DIR, OUTPUT); pinMode(PIN_EN, OUTPUT); digitalWrite(PIN_EN, HIGH);
  pinMode(PIN_BOUTON, INPUT_PULLUP); pinMode(PIN_LED, OUTPUT);
  Serial.begin(115200); Wire.begin(21, 22);
  ecran.begin(SSD1306_SWITCHCAPVCC, 0x3C); laser.init(); laser.setTimeout(500);
  bal.begin(PIN_HX_DT, PIN_HX_SCK); bal.set_scale(CAL_BALANCE); bal.tare();
  pref.begin("croq", false); gParTour = pref.getFloat("gpt", gParTour); nbRepas = pref.getInt("nr", nbRepas); if (pref.getBytesLength("rp") == sizeof(repas)) pref.getBytes("rp", repas, sizeof(repas));
  portion = pref.getFloat("po", portion); portionA = pref.getFloat("pa", portionA); portionB = pref.getFloat("pb", portionB);
#if PRO
  Serial2.begin(9600, SERIAL_8N1, PIN_RFID_RX, -1);
  char t[16]; if (pref.getBytes("ta", t, 16) == 16) tagA = String(t); if (pref.getBytes("tb", t, 16) == 16) tagB = String(t);
#endif
  WiFi.mode(WIFI_STA); WiFi.setAutoReconnect(true); WiFi.begin(WIFI_NOM, WIFI_MDP);
  for (int i = 0; i < 40 && WiFi.status() != WL_CONNECTED; i++) delay(250);
  if (WiFi.status() != WL_CONNECTED) { WiFi.mode(WIFI_AP); WiFi.softAP("Croquettes", "miaou2024"); }
  configTzTime("CET-1CEST,M3.5.0,M10.5.0/3", "pool.ntp.org");
  web.on("/", page); web.on("/regler", HTTP_POST, regler);
  web.on("/donner", []() { distribuer(portion); web.sendHeader("Location", "/"); web.send(303); });
  web.on("/tare", []() { bal.tare(); defaut = false; etat = "Tare faite"; web.sendHeader("Location", "/"); web.send(303); });
#if PRO
  web.on("/tagA", []() { tagA = dernierTag; char t[16] = {0}; tagA.toCharArray(t, 16); pref.putBytes("ta", t, 16); web.sendHeader("Location", "/"); web.send(303); });
  web.on("/tagB", []() { tagB = dernierTag; char t[16] = {0}; tagB.toCharArray(t, 16); pref.putBytes("tb", t, 16); web.sendHeader("Location", "/"); web.send(303); });
#endif
  web.begin();
  tDernierRepasMange = millis();
}

void loop() {
  web.handleClient();
  static unsigned long t1 = 0; if (millis() - t1 < 1000) return; t1 = millis();
  poids = lirePoids();
  int d = laser.readRangeSingleMillimeters(); if (!laser.timeoutOccurred() && d < 2000) niveau = constrain(100 - (long)d * 100 / HAUTEUR_RESERVOIR_MM, 0L, 100L);
  int jour, m = minutes(jour);
  if (jour >= 0 && jour != jourCourant) { if (jourCourant >= 0) { for (int i = 0; i < 6; i++) hist[i] = hist[i + 1]; hist[6] = mangeJour; } mangeJour = 0; donneJour = 0; jourCourant = jour; }
  for (int i = 0; i < nbRepas && m >= 0; i++) if (m == repas[i] && dernierRepas != m) { dernierRepas = m;
#if PRO
    aServirA = tagA.length() > 0; aServirB = tagB.length() > 0; if (!aServirA && !aServirB) distribuer(portion);   // sans médaille associée : comme Confort
#else
    distribuer(portion);
#endif
  }
#if PRO
  String tg = lireTag(); if (tg.length()) { dernierTag = tg;
    if (tg == tagA && aServirA) { aServirA = false; distribuer(portionA); } else if (tg == tagB && aServirB) { aServirB = false; distribuer(portionB); } }
  float vs = analogRead(PIN_SECTEUR) * 3.3 / 4095.0 * 5.7; if (vs < 9.0) ntfy(3, "Coupure de courant", "Le distributeur fonctionne sur batterie.");
#endif
  if (apresRepas - poids > 3) tDernierRepasMange = millis();                        // le niveau de la gamelle a baissé : l'animal mange
  if (millis() - tDernierRepasMange > 24UL * 3600000UL) ntfy(1, "L'animal ne mange pas", "La gamelle n'a pas baisse depuis 24 h : a surveiller (ou appeler le veterinaire si ca dure).");
  if (niveau < 15) ntfy(2, "Reservoir presque vide", "Reste " + String(niveau) + " % de croquettes.");
  if (digitalRead(PIN_BOUTON) == LOW) { unsigned long t0 = millis(); while (digitalRead(PIN_BOUTON) == LOW && millis() - t0 < 4000) delay(20);
    if (millis() - t0 > 3000) { bal.tare(); defaut = false; etat = "Tare faite"; } else distribuer(portion / 2); }
  digitalWrite(PIN_LED, defaut || niveau < 15 ? (millis() / 500) % 2 : LOW);
  ecran.clearDisplay(); ecran.setTextColor(SSD1306_WHITE); ecran.setTextSize(1); ecran.setCursor(0, 0);
  ecran.print(m >= 0 ? hhmm(m) : String("--:--")); ecran.print("  reservoir "); ecran.print(niveau); ecran.println(" %");
  ecran.print("Gamelle "); ecran.print(poids, 0); ecran.println(" g");
  ecran.print("Mange  "); ecran.print(mangeJour, 0); ecran.println(" g aujourd'hui");
  ecran.setCursor(0, 44); ecran.print(etat); ecran.setCursor(0, 54); ecran.print(WiFi.status() == WL_CONNECTED ? WiFi.localIP().toString() : String("Wi-Fi 192.168.4.1")); ecran.display();
}
`;
  // =====================================================================================================
  // Distributeur de croquettes automatique
  const ration = (p) => { const f = p.animal === "chien" ? { sterilise: 1.4, normal: 1.6, actif: 2.0 }[p.activite] : { sterilise: 1.0, normal: 1.2, actif: 1.4 }[p.activite];
    const kcal = 70 * Math.pow(p.poids, 0.75) * f, g = kcal / p.kcal * 100; return { kcal: Math.round(kcal), g: Math.round(g), portion: Math.round(g / p.repas) }; };
  // Niveau « Simple » : d'après le guide de Vincent (ESP32 + TMC2208, sans balance, dosage au tour de vis calibré)
  const CODE_CROQ_SIMPLE = String.raw`// Distributeur de croquettes — NIVEAU SIMPLE (ESP32, sans balance) — Atelier Créateur (Oodadou)
// D'après le guide de Vincent : vis sans fin + moteur pas à pas, portions dosées au tour de vis (calibration sur la page web),
// 6 repas par jour, heure par Internet, page web http://croquettes.local, bouton, anti-bourrage, Wi-Fi de secours,
// historique des 7 derniers jours ; une ou deux gamelles (une vis et un moteur par gamelle).
#include <WiFi.h>
#include <WebServer.h>
#include <ESPmDNS.h>
#include <Preferences.h>
#include <time.h>

const char* WIFI_SSID = "NOM_DE_TON_WIFI";      // réseau 2,4 GHz
const char* WIFI_PASS = "MOT_DE_PASSE_WIFI";
const char* HOSTNAME = "croquettes";            // -> http://croquettes.local
const char* TZ_INFO = "CET-1CEST,M3.5.0,M10.5.0/3";
const int NB_GAMELLES = 1;                      // 2 = deuxième vis / moteur / driver
const int PIN_STEP = 26, PIN_DIR = 27, PIN_EN = 25, PIN_BOUTON = 33, PIN_LED = 2;
const int PIN_STEP2 = 16, PIN_DIR2 = 17, PIN_EN2 = 4;   // deuxième gamelle
const int PAS_PAR_TOUR = 1600;                  // moteur 200 pas × 8 micro-pas (TMC2208 MS1/MS2 non branchés)
const int DEMI_PERIODE_US = 300;                // vitesse : plus grand = plus lent et plus fort
const bool SENS_AVANT = HIGH;                   // LOW si la vis tourne à l'envers
const float TOURS_AVANT_RECUL = 2.0, TOURS_RECUL = 0.25;   // anti-bourrage
const float PORTION_MAX_G = 100;                // sécurité par repas
float G_PAR_TOUR = 5.0;                         // remplacé par la calibration (page web)
float G_PAR_TOUR2 = 5.0;                        // vis de la gamelle 2
float PORTION_BOUTON = 10;
int H[6] = {7, 19, 12, 16, 22, 10}, M[6] = {30, 0, 30, 0, 0, 0}; float G[6] = {20, 20, 0, 0, 0, 0}; bool ACTIF[6] = {true, true, false, false, false, false};
float G2[6] = {0, 0, 0, 0, 0, 0};               // portions de la gamelle 2
int servi[6] = {-1, -1, -1, -1, -1, -1};        // jour de l'année du dernier service de chaque repas (gardé en mémoire)
int jH[7] = {-1, -1, -1, -1, -1, -1, -1}; float gH[7] = {0}, g2H[7] = {0}; int vH[7] = {0};   // historique 7 jours

WebServer web(80); Preferences pref;
String hist[12]; int nh = 0; bool heureOK = false;

void sauver() { pref.putFloat("gpt", G_PAR_TOUR); pref.putFloat("gpt2", G_PAR_TOUR2); pref.putFloat("pbt", PORTION_BOUTON); pref.putBytes("h", H, sizeof(H)); pref.putBytes("m", M, sizeof(M)); pref.putBytes("g", G, sizeof(G)); pref.putBytes("g2", G2, sizeof(G2)); pref.putBytes("a", ACTIF, sizeof(ACTIF)); pref.putBytes("s", servi, sizeof(servi)); }
void sauverHisto() { pref.putBytes("jh", jH, sizeof(jH)); pref.putBytes("gh", gH, sizeof(gH)); pref.putBytes("g2h", g2H, sizeof(g2H)); pref.putBytes("vh", vH, sizeof(vH)); }
void charger() { G_PAR_TOUR = pref.getFloat("gpt", G_PAR_TOUR); G_PAR_TOUR2 = pref.getFloat("gpt2", G_PAR_TOUR2); PORTION_BOUTON = pref.getFloat("pbt", PORTION_BOUTON);
  if (pref.getBytesLength("h") == sizeof(H)) { pref.getBytes("h", H, sizeof(H)); pref.getBytes("m", M, sizeof(M)); pref.getBytes("g", G, sizeof(G)); pref.getBytes("a", ACTIF, sizeof(ACTIF)); pref.getBytes("s", servi, sizeof(servi)); }
  if (pref.getBytesLength("g2") == sizeof(G2)) pref.getBytes("g2", G2, sizeof(G2));
  if (pref.getBytesLength("jh") == sizeof(jH)) { pref.getBytes("jh", jH, sizeof(jH)); pref.getBytes("gh", gH, sizeof(gH)); pref.getBytes("g2h", g2H, sizeof(g2H)); pref.getBytes("vh", vH, sizeof(vH)); } }
String maintenant() { struct tm t; if (!getLocalTime(&t, 10)) return String("heure inconnue"); char b[20]; snprintf(b, sizeof(b), "%02d/%02d %02d:%02d", t.tm_mday, t.tm_mon + 1, t.tm_hour, t.tm_min); return String(b); }
void note(const String& s) { for (int i = 11; i > 0; i--) hist[i] = hist[i - 1]; hist[0] = maintenant() + " — " + s; if (nh < 12) nh++; }
// cumul du jour (case 0 = aujourd'hui) : grammes servis par gamelle, passages
void cumul(int v, float g, int passages) { struct tm t; if (!getLocalTime(&t, 10)) return;
  if (jH[0] != t.tm_yday) { for (int i = 6; i > 0; i--) { jH[i] = jH[i - 1]; gH[i] = gH[i - 1]; g2H[i] = g2H[i - 1]; vH[i] = vH[i - 1]; } jH[0] = t.tm_yday; gH[0] = 0; g2H[0] = 0; vH[0] = 0; }
  if (v == 1) g2H[0] += g; else gH[0] += g; vH[0] += passages; sauverHisto(); }

// tourne de n tours (négatif = recul), démarrage doux ; v = gamelle (0 ou 1)
void tourne(float tours, int v) {
  int st = v ? PIN_STEP2 : PIN_STEP; digitalWrite(v ? PIN_DIR2 : PIN_DIR, tours >= 0 ? SENS_AVANT : !SENS_AVANT);
  long pas = (long)(fabs(tours) * PAS_PAR_TOUR);
  for (long i = 0; i < pas; i++) { int d = DEMI_PERIODE_US + (i < 400 ? (400 - i) : 0);
    digitalWrite(st, HIGH); delayMicroseconds(d); digitalWrite(st, LOW); delayMicroseconds(d); if (i % 800 == 0) yield(); }
}
float tournerAvecRecul(float tours, int v) {
  int en = v ? PIN_EN2 : PIN_EN; digitalWrite(en, LOW); digitalWrite(PIN_LED, HIGH); delay(20); float fait = 0;
  while (fait < tours) { float t = min(TOURS_AVANT_RECUL, tours - fait); tourne(t, v); fait += t; if (fait < tours) { tourne(-TOURS_RECUL, v); tourne(TOURS_RECUL, v); } web.handleClient(); }
  digitalWrite(en, HIGH); digitalWrite(PIN_LED, LOW); return fait;   // moteur coupé au repos : silence, pas de chauffe
}
void servir(float g, const String& pourquoi, int v) { g = constrain(g, 0, PORTION_MAX_G); if (g <= 0 || v >= NB_GAMELLES) return; tournerAvecRecul(g / (v ? G_PAR_TOUR2 : G_PAR_TOUR), v); cumul(v, g, 0);
  note(String(g, 0) + " g" + (NB_GAMELLES > 1 ? " gamelle " + String(v + 1) : String("")) + " (" + pourquoi + ")"); }

String page() {
  String s = "<!doctype html><meta charset=utf-8><meta name=viewport content='width=device-width'><title>Croquettes</title><body style='font-family:sans-serif;max-width:520px;margin:auto;padding:10px'><h2>Croquettes</h2>";
  s += "<p>" + maintenant() + (heureOK ? "" : " <b style=color:#a00>(pas d'heure : repas programmés en attente)</b>") + "</p>";
  s += "<form action=/servir><input name=g type=number value=" + String(PORTION_BOUTON, 0) + " style=width:70px> g ";
  if (NB_GAMELLES > 1) s += "<select name=v><option value=0>gamelle 1</option><option value=1>gamelle 2</option></select> ";
  s += "<button>Servir maintenant</button></form><h3>Repas</h3><form action=/repas>";
  for (int i = 0; i < 6; i++) { s += "<p><input type=checkbox name=a" + String(i) + (ACTIF[i] ? " checked" : "") + "> <input name=h" + String(i) + " type=number min=0 max=23 value=" + String(H[i]) + " style=width:50px> h <input name=m" + String(i) + " type=number min=0 max=59 value=" + String(M[i]) + " style=width:50px> — <input name=g" + String(i) + " type=number value=" + String(G[i], 0) + " style=width:60px> g";
    if (NB_GAMELLES > 1) s += " + <input name=k" + String(i) + " type=number value=" + String(G2[i], 0) + " style=width:60px> g (gamelle 2)"; s += "</p>"; }
  s += "<p>Portion du bouton <input name=pb type=number value=" + String(PORTION_BOUTON, 0) + " style=width:60px> g" + (NB_GAMELLES > 1 ? " (gamelle 1)" : "") + "</p><button>Enregistrer</button></form>";
  s += "<h3>7 derniers jours</h3><table border=1 cellpadding=4 style=border-collapse:collapse><tr><th>jour</th><th>servi (g)</th>" + String(NB_GAMELLES > 1 ? "<th>gamelle 2 (g)</th>" : "") + "<th>passages</th></tr>";
  for (int i = 0; i < 7; i++) if (jH[i] >= 0) s += "<tr><td>" + String(i == 0 ? "aujourd'hui" : (i == 1 ? "hier" : "il y a " + String(i) + " j")) + "</td><td>" + String(gH[i], 0) + "</td>" + (NB_GAMELLES > 1 ? "<td>" + String(g2H[i], 0) + "</td>" : String("")) + "<td>" + String(vH[i]) + "</td></tr>";
  s += "</table>";
  s += "<h3>Calibration</h3><p>Grammes par tour : <b>" + String(G_PAR_TOUR, 2) + "</b>" + (NB_GAMELLES > 1 ? " · gamelle 2 : <b>" + String(G_PAR_TOUR2, 2) + "</b>" : String("")) + "</p><p><a href=/cal10?v=0>Lancer 10 tours</a>" + (NB_GAMELLES > 1 ? " · <a href=/cal10?v=1>10 tours gamelle 2</a>" : "") + " (bol taré sous la goulotte), puis :</p><form action=/cal><input name=p type=number step=0.1 placeholder='poids obtenu (g)'> " + (NB_GAMELLES > 1 ? "<select name=v><option value=0>gamelle 1</option><option value=1>gamelle 2</option></select> " : "") + "<button>Valider</button></form>";
  s += "<h3>Derniers repas</h3><ul>"; for (int i = 0; i < nh; i++) s += "<li>" + hist[i] + "</li>"; s += "</ul><p><a href=/api>données (JSON)</a></p></body>";
  return s;
}
void retour() { web.sendHeader("Location", "/"); web.send(303); }

void setup() {
  Serial.begin(115200);
  pinMode(PIN_STEP, OUTPUT); pinMode(PIN_DIR, OUTPUT); pinMode(PIN_EN, OUTPUT); digitalWrite(PIN_EN, HIGH);
  if (NB_GAMELLES > 1) { pinMode(PIN_STEP2, OUTPUT); pinMode(PIN_DIR2, OUTPUT); pinMode(PIN_EN2, OUTPUT); digitalWrite(PIN_EN2, HIGH); }
  pinMode(PIN_BOUTON, INPUT_PULLUP); pinMode(PIN_LED, OUTPUT);
  pref.begin("croq", false); charger();
  WiFi.mode(WIFI_STA); WiFi.setHostname(HOSTNAME); WiFi.begin(WIFI_SSID, WIFI_PASS);
  for (int i = 0; i < 40 && WiFi.status() != WL_CONNECTED; i++) delay(250);
  if (WiFi.status() != WL_CONNECTED) { WiFi.mode(WIFI_AP_STA); WiFi.softAP("Croquettes-Secours", "miaou1234"); WiFi.begin(WIFI_SSID, WIFI_PASS); Serial.println("Wi-Fi de secours : http://192.168.4.1"); }
  else { Serial.print("http://"); Serial.println(WiFi.localIP()); }
  MDNS.begin(HOSTNAME); configTzTime(TZ_INFO, "pool.ntp.org");
  web.on("/", []() { web.send(200, "text/html; charset=utf-8", page()); });
  web.on("/servir", []() { float g = web.arg("g").toFloat(); int v = constrain((int)web.arg("v").toInt(), 0, NB_GAMELLES - 1); retour(); servir(g > 0 ? g : PORTION_BOUTON, "à distance", v); });
  web.on("/repas", []() { for (int i = 0; i < 6; i++) { ACTIF[i] = web.hasArg("a" + String(i)); H[i] = constrain((int)web.arg("h" + String(i)).toInt(), 0, 23); M[i] = constrain((int)web.arg("m" + String(i)).toInt(), 0, 59); G[i] = constrain(web.arg("g" + String(i)).toFloat(), 0, PORTION_MAX_G); if (NB_GAMELLES > 1) G2[i] = constrain(web.arg("k" + String(i)).toFloat(), 0, PORTION_MAX_G); }
    if (web.arg("pb").toFloat() > 0) PORTION_BOUTON = web.arg("pb").toFloat(); sauver(); retour(); });
  web.on("/cal10", []() { int v = constrain((int)web.arg("v").toInt(), 0, NB_GAMELLES - 1); retour(); tournerAvecRecul(10, v); note("calibration : 10 tours, gamelle " + String(v + 1)); });
  web.on("/cal", []() { float p = web.arg("p").toFloat(); int v = constrain((int)web.arg("v").toInt(), 0, NB_GAMELLES - 1); if (p > 1) { if (v) G_PAR_TOUR2 = p / 10.0; else G_PAR_TOUR = p / 10.0; sauver(); note("calibration gamelle " + String(v + 1) + " : " + String(p / 10.0, 2) + " g/tour"); } retour(); });
  web.on("/api", []() { String j = "{\"g_par_tour\":" + String(G_PAR_TOUR, 2) + ",\"gamelles\":" + String(NB_GAMELLES) + ",\"repas\":["; for (int i = 0; i < 6; i++) j += String(i ? "," : "") + "{\"actif\":" + String(ACTIF[i] ? "true" : "false") + ",\"h\":" + String(H[i]) + ",\"m\":" + String(M[i]) + ",\"g\":" + String(G[i], 0) + ",\"g2\":" + String(G2[i], 0) + "}";
    j += "],\"jours\":["; bool prem = true; for (int i = 0; i < 7; i++) if (jH[i] >= 0) { j += String(prem ? "" : ",") + "{\"il_y_a\":" + String(i) + ",\"g\":" + String(gH[i], 0) + ",\"g2\":" + String(g2H[i], 0) + ",\"passages\":" + String(vH[i]) + "}"; prem = false; }
    web.send(200, "application/json", j + "]}"); });
  web.begin();
}

void loop() {
  web.handleClient();
  static bool avant = HIGH; bool b = digitalRead(PIN_BOUTON); if (avant == HIGH && b == LOW) { delay(40); if (digitalRead(PIN_BOUTON) == LOW) servir(PORTION_BOUTON, "bouton", 0); } avant = b;
  static unsigned long tc = 0; if (millis() - tc < 1000) return; tc = millis();
  struct tm t; heureOK = getLocalTime(&t, 10); if (!heureOK) return;
  for (int i = 0; i < 6; i++) if (ACTIF[i] && (G[i] > 0 || G2[i] > 0) && t.tm_hour == H[i] && t.tm_min == M[i] && servi[i] != t.tm_yday) { servi[i] = t.tm_yday; sauver(); String q = "repas de " + String(H[i]) + " h " + String(M[i]); servir(G[i], q, 0); servir(G2[i], q, 1); }
}
`;
  // mécanique du distributeur : meuble (fiche), tour + vis imprimée dans un tube PVC, tour + distributeur de céréales
  function mecaCroq(p) {
    const m = p.meca || "meuble";
    if (m === "vis3d") return { gpt: 5, horsTotal: "électronique et mécanique (tour, vis, tube, trémie)", extra: [
      ["Vis sans fin Ø 34, pas 24, imprimée en 3D (fiche impression 3D « Vis sans fin pour distributeur de croquettes »), PETG ≈ 25 g", 1, 3, "PETG", "magasins 3D, Amazon"],
      ["Tube PVC d'évacuation Ø 40 (≈ 36 mm intérieur), 20 cm + bouchon Ø 40 (palier, percé Ø 6,5)", 1, 6, "tube et bouchon PVC Ø 40", "magasins de bricolage"],
      ["Coude PVC Ø 40 à 45° (goulotte) + boîte alimentaire 2–3 L avec couvercle (trémie)", 1, 8, "coude PVC 45°, boîte hermétique", "magasins de bricolage, supermarché"],
      ["Contreplaqué 10 mm 40 × 60 cm (socle, 2 montants, étagère, dos, plaque moteur) + vis à bois + 2 équerres 30 mm", 1, 14, "CP 10 mm", "magasins de bricolage"],
      ["Vis M3 × 10 (moteur) × 4 + 2 colliers de serrage Ø 40 + silicone alimentaire", 1, 6, "visserie M3, colliers", "Würth, magasins de bricolage"]],
      conception: "Mécanique (guide de Vincent, variante tube PVC) : vis sans fin Ø 34 au pas de 24 imprimée en 3D, qui tourne dans un simple tube PVC Ø 40 du commerce au lieu d'un tube imprimé — moins d'impression, intérieur lisse, facile à laver. Trémie = boîte alimentaire 2–3 L collée sur une fenêtre au-dessus du tube, sortie par une fenêtre dessous au bout, goulotte en coude PVC 45°. Environ 5 g par tour.",
      montage: ["Tour en contreplaqué 10 mm : socle 30 × 25 cm, 2 montants 28 × 15 cm, étagère 25 × 15 cm à 16 cm du sol, dos 28 × 27 cm (cache les fils). Visser ou lester la tour pour qu'elle ne bascule pas.", "Imprimer la vis (fiche impression 3D « Vis sans fin pour distributeur de croquettes » : PETG, 4 périmètres, supports arborescents sous les spires) ; ébarber les spires, elle doit tourner dans le tube sans frotter.", "Tube PVC Ø 40 de 15 cm : fenêtre 24 × 45 mm sur le dessus côté moteur (entrée), fenêtre 26 × 33 mm dessous au bout (sortie) ; bouchon au bout percé Ø 6,5 pour le pion de la vis.", "Plaque moteur en CP : trou Ø 23 et 4 trous Ø 3,4 à 31 mm d'entraxe ; moteur vissé derrière, vis emboîtée sur l'axe (méplat : une goutte de colle si c'est lâche), tube tenu par 2 colliers ; la sortie dépasse de 5,5 cm le bord de l'étagère.", "Trémie : boîte percée d'un rectangle 24 × 45 mm, collée au silicone alimentaire sur l'entrée ; deux plans inclinés à l'intérieur si les croquettes font une voûte. Coude 45° sous la sortie, 2 à 3 cm au-dessus de la gamelle."],
      implant: "Électronique dans une boîte fixée sous l'étagère, à l'abri des croquettes et des pattes.",
      alertes: ["Plastique d'impression et PVC d'évacuation ne sont pas certifiés alimentaires : croquettes sèches seulement, nettoyage tous les 15 jours (pinceau, chiffon humide, séchage complet), pas de lave-vaisselle pour la vis imprimée. Pour un contact alimentaire certifié, préférer la variante « distributeur de céréales »."] };
    if (m === "cereales") return { gpt: 25, horsTotal: "électronique et mécanique (tour, distributeur de céréales)", extra: [
      ["Distributeur de céréales simple à molette (roue à palettes)", 1, 20, "distributeur à molette ≈ 30 g par tour (ex. Pearl ZX6167, double) ou simple à 1 réservoir", "Pearl, Amazon, magasins de cuisine"],
      ["Accouplement rigide 5 mm → axe de la molette (6 à 8 mm)", 1, 4, "accouplement 5 → 8 mm (Adafruit 1176 souple, ou rigide 14 × 25 mm Tinytronics / Amazon)", "Adafruit, Tinytronics, Amazon"],
      ["Contreplaqué 10 mm 40 × 60 cm (tour + planche moteur) + vis à bois, colliers ou équerres", 1, 14, "CP 10 mm", "magasins de bricolage"],
      ["Vis M3 × (épaisseur + 4 mm) pour le moteur × 4", 1, 1, "visserie M3", "Würth"]],
      conception: "Mécanique sans imprimante 3D : un distributeur de céréales à molette fait déjà trémie et doseur, en plastique alimentaire ; le moteur remplace la main par un accouplement 5 mm → axe de la molette. La roue à palettes donne beaucoup par tour (20 à 40 g) : portions moins fines qu'avec une vis, la calibration en tient compte.",
      montage: ["Tour en contreplaqué 10 mm (socle 30 × 25 cm, montants 28 × 15 cm) avec une planche verticale pour le moteur.", "Démonter la molette, mesurer l'axe (rond ou carré, 6 à 8 mm), choisir l'accouplement (un axe carré se lime ou se colle dans un manchon).", "Planche moteur : trou Ø 23 et 4 trous Ø 3,4 à 31 mm d'entraxe ; moteur vissé derrière la planche.", "Aligner précisément l'axe du moteur et celui de la roue (un désaxement fait forcer le moteur) ; fixer le distributeur sur la tour, sortie 2 à 3 cm au-dessus de la gamelle."],
      implant: "Électronique dans une boîte fixée au dos de la tour.", alertes: [] };
    return { gpt: 8, horsTotal: "électronique ; le meuble est chiffré dans sa fiche", extra: [],
      conception: "Mécanique « meuble » : vis Ø 40 dans un tube PVC Ø 50 fendu sur le dessus, sous la trémie inclinée du meuble (fiche « Distributeur de croquettes automatique », chiffrée à part).",
      montage: ["Construire le meuble (fiche « Distributeur de croquettes automatique »), réservoir verni ou huilé à l'intérieur.", "Imprimer (fiche impression 3D « Vis sans fin pour distributeur de croquettes », Ø 44 pour un tube Ø 50) ou acheter la vis sans fin et la monter dans le tube PVC Ø 50 fendu sur le dessus ; accoupler l'axe du moteur NEMA 17 (manchon 5 mm)."],
      implant: "Plaque au fond du socle du meuble.", alertes: [] };
  }
  function croqSimple(p) {
    const rt = ration(p), MC = mecaCroq(p), blocs = [], fils = [], runs = [], extra = [];
    blocs.push({ id: "mcu", k: "esp32", side: "M", titre: "ESP32 DevKit", pins: [["VIN (5 V)", "+5V"], ["GND", "GND"], ["3V3 (sortie)", "3V3"]] });
    blocs.push({ id: "bt", k: "bouton", side: "L", titre: "Bouton « portion »", pins: [["contact 1", null], ["contact 2", "GND"]] }); fils.push({ a: "bt.contact 1", b: "mcu.GPIO 33", t: "ON", lab: "pull-up interne" });
    blocs.push({ id: "drv", k: "tmc", side: "R", titre: "Driver TMC2208 / TMC2209 (mode autonome)", pins: [["STEP", null], ["DIR", null], ["EN", null], ["VIO", "3V3"], ["GND", "GND"], ["VM (100 µF)", "+12V"], ["A1 A2 B1 B2 → moteur", null], ["MS1 MS2 PDN CLK : non branchés (1/8 de pas)", null]] });
    fils.push({ a: "drv.STEP", b: "mcu.GPIO 26", t: "PWM" }, { a: "drv.DIR", b: "mcu.GPIO 27", t: "ON" }, { a: "drv.EN", b: "mcu.GPIO 25", t: "ON", lab: "haut = moteur coupé" });
    const plus = p.plus || "aucun", rtcOn = plus !== "aucun", cpl = plus === "complet";
    const deux = p.gamelles === "2";
    if (deux) { blocs.push({ id: "drv2", k: "tmc", side: "R", titre: "Driver TMC2208 n° 2 (gamelle 2)", pins: [["STEP", null], ["DIR", null], ["EN", null], ["VIO", "3V3"], ["GND", "GND"], ["VM (100 µF)", "+12V"], ["A1 A2 B1 B2 → moteur 2", null]] }, { id: "mot2", k: "nema17", titre: "Moteur pas à pas n° 2" });
      fils.push({ a: "drv2.STEP", b: "mcu.GPIO 16", t: "PWM" }, { a: "drv2.DIR", b: "mcu.GPIO 17", t: "ON" }, { a: "drv2.EN", b: "mcu.GPIO 4", t: "ON", lab: "haut = moteur 2 coupé" }); }
    if (rtcOn) { blocs.push({ id: "rtc", k: "rtc", side: "L", titre: "Horloge DS3231 (pile CR2032)", pins: [["VCC", "3V3"], ["GND", "GND"], ["SDA", null], ["SCL", null]] }); fils.push({ a: "rtc.SDA", b: "mcu.GPIO 21", t: "I2C" }, { a: "rtc.SCL", b: "mcu.GPIO 22", t: "I2C" }); }
    if (cpl) { blocs.push({ id: "pir", k: "am312", side: "L", titre: "Détecteur de passage AM312 (vise la gamelle)", pins: [["VCC (3,3 V)", "3V3"], ["GND", "GND"], ["OUT", null]] }); fils.push({ a: "pir.OUT", b: "mcu.GPIO 32", t: "ON", lab: "3,3 V : direct sur l'ESP32" }); }
    blocs.push({ id: "buck", k: "buck", titre: "Convertisseur 12 V → 5 V" }, { id: "mot", k: "nema17" });
    if (cpl) runs.push({ a: "Détecteur de passage", L: 0.5, ref: "câble 3 fils 0,22 mm²", note: "Le petit AM312 se colle sous l'étagère ou sur la tour, lentille tournée vers la place du chat devant la gamelle (portée ≈ 3 m : le masquer avec un tube de 2 cm pour qu'il ne voie que la gamelle)." });
    runs.push({ a: "Moteur → driver", L: 0.4, ref: "câble 4 fils du moteur (fourni), connecteur JST-XH", note: "Les 2 fils qui « sonnent » ensemble au multimètre forment une bobine (A1/A2), les 2 autres B1/B2. Jamais brancher ou débrancher le moteur sous tension : le driver grille." }, { a: "Bouton (façade)", L: 0.3, ref: "2 fils 0,22 mm²", note: "Bouton à portée de main, pas des pattes." });
    extra.push(["Condensateur 100 µF 25 V (au plus près de VM / GND du driver) + petit radiateur collé sur le driver", deux ? 2 : 1, 1.5, "électrolytique 100 µF 25 V", "RS, Conrad"]); MC.extra.forEach((x) => extra.push(x));
    if (deux) { const mec2 = MC.extra.filter((x) => !/Contreplaqué/.test(x[0])).map((x) => ["Gamelle 2 : " + x[0].charAt(0).toLowerCase() + x[0].slice(1), x[1], x[2], x[3], x[4]]);
      if (!mec2.length) mec2.push(["Gamelle 2 : deuxième vis Ø 40 + tube PVC Ø 50 fendu + manchon 5 mm (meuble élargi à deux trémies)", 1, 15, "vis imprimée ou du commerce, tube PVC Ø 50", "magasins de bricolage"]);
      mec2.forEach((x) => extra.push(x)); }
    const nr = Math.min(6, Math.max(1, Math.round(p.repas))), H0 = [[7, 30], [19, 0], [12, 30], [16, 0], [22, 0], [10, 0]], hs = H0.slice(0, nr).sort((a, b) => a[0] * 60 + a[1] - b[0] * 60 - b[1]), all = hs.concat(H0.slice(nr));
    let code = repl(CODE_CROQ_SIMPLE, [["float G_PAR_TOUR = 5.0;", "float G_PAR_TOUR = " + MC.gpt + ".0;"], ["float PORTION_BOUTON = 10;", "float PORTION_BOUTON = " + Math.max(5, Math.round(rt.portion / 2)) + ";"],
      ["float G_PAR_TOUR2 = 5.0;", "float G_PAR_TOUR2 = " + MC.gpt + ".0;"], ["const int NB_GAMELLES = 1;", "const int NB_GAMELLES = " + (deux ? 2 : 1) + ";"],
      ["float G2[6] = {0, 0, 0, 0, 0, 0};", "float G2[6] = {" + all.map((x, i) => (deux && i < nr ? rt.portion : 0)).join(", ") + "};"],
      ["int H[6] = {7, 19, 12, 16, 22, 10}, M[6] = {30, 0, 30, 0, 0, 0}; float G[6] = {20, 20, 0, 0, 0, 0}; bool ACTIF[6] = {true, true, false, false, false, false};",
        "int H[6] = {" + all.map((x) => x[0]).join(", ") + "}, M[6] = {" + all.map((x) => x[1]).join(", ") + "}; float G[6] = {" + all.map((x, i) => (i < nr ? rt.portion : 0)).join(", ") + "}; bool ACTIF[6] = {" + all.map((x, i) => (i < nr ? "true" : "false")).join(", ") + "};"]]);
    const sujet = "croquettes-" + (Math.round(p.poids * 7 + p.kcal) % 997 + 101) + "-" + (p.animal === "chien" ? "chien" : "chat");
    if (rtcOn) code = repl(code, [["#include <time.h>", "#include <time.h>\n#include <sys/time.h>\n#include <Wire.h>\n#include <RTClib.h>   // bibliothèque « RTClib » (Adafruit)"],
      ["WebServer web(80); Preferences pref;", "WebServer web(80); Preferences pref; RTC_DS3231 rtc; bool rtcOK = false;"],
      ["MDNS.begin(HOSTNAME); configTzTime(TZ_INFO, \"pool.ntp.org\");", "Wire.begin(21, 22); rtcOK = rtc.begin();\n  // l'horloge garde l'heure UTC : elle remet l'heure de l'ESP32 au démarrage, même sans Internet\n  if (rtcOK && !rtc.lostPower()) { struct timeval tv = { (time_t)rtc.now().unixtime(), 0 }; settimeofday(&tv, nullptr); }\n  MDNS.begin(HOSTNAME); configTzTime(TZ_INFO, \"pool.ntp.org\");"],
      ["struct tm t; heureOK = getLocalTime(&t, 10); if (!heureOK) return;", "struct tm t; heureOK = getLocalTime(&t, 10); if (!heureOK) return;\n  // heure Internet reçue : on recale l'horloge DS3231 une fois par heure\n  static unsigned long tRtc = 0; if (rtcOK && WiFi.status() == WL_CONNECTED && (tRtc == 0 || millis() - tRtc > 3600000UL)) { tRtc = millis(); rtc.adjust(DateTime((uint32_t)time(nullptr))); }"],
      ["(heureOK ? \"\" : \" <b style=color:#a00>(pas d'heure : repas programmés en attente)</b>\")", "(heureOK ? \"\" : \" <b style=color:#a00>(pas d'heure : repas programmés en attente)</b>\") + (rtcOK ? \" · horloge DS3231 OK\" : \" · <b style=color:#a00>horloge DS3231 absente</b>\")"]]);
    if (cpl) code = repl(code, [["WebServer web(80);", ntfyFn(sujet, 3) + "\nconst int PIN_PIR = 32;\nconst unsigned long ATTENTE_MAX_MS = 4UL * 3600000UL;   // alerte si le chat n'est pas venu 4 h après un repas\nunsigned long tRepas = 0, tVisite = 0; bool attendVisite = false; int visitesJour = 0, jourVisites = -1;\nWebServer web(80);"],
      ["pinMode(PIN_BOUTON, INPUT_PULLUP);", "pinMode(PIN_BOUTON, INPUT_PULLUP); pinMode(PIN_PIR, INPUT);"],
      ["servi[i] = t.tm_yday; sauver();", "servi[i] = t.tm_yday; sauver(); tRepas = millis(); attendVisite = true; ntfy(1, \"Repas servi\", String(G[i], 0) + \" g à \" + String(H[i]) + \" h \" + String(M[i]));"],
      ["static unsigned long tc = 0;", "// passage du chat devant la gamelle (une visite = un passage séparé d'au moins 1 min)\n  static bool pirAvant = LOW; bool pv = digitalRead(PIN_PIR); if (pv == HIGH && pirAvant == LOW && (tVisite == 0 || millis() - tVisite > 60000UL)) { tVisite = millis(); attendVisite = false; struct tm tv; if (getLocalTime(&tv, 10)) { if (tv.tm_yday != jourVisites) { jourVisites = tv.tm_yday; visitesJour = 0; } } visitesJour++; cumul(0, 0, 1); note(\"passage du chat\"); } pirAvant = pv;\n  if (attendVisite && millis() - tRepas > ATTENTE_MAX_MS) { attendVisite = false; ntfy(0, \"Le chat n'est pas venu manger\", \"Aucun passage devant la gamelle depuis 4 h après le repas : vérifier le chat et la gamelle.\"); note(\"ALERTE : pas de passage après le repas\"); }\n  static unsigned long tc = 0;"],
      ["s += \"<h3>Calibration</h3>", "s += \"<p>Passages du chat aujourd'hui : <b>\" + String(visitesJour) + \"</b>\" + (attendVisite ? \" · repas pas encore visité\" : \"\") + \"</p>\";\n  s += \"<h3>Calibration</h3>"]]);
    if (p.animal === "chien") code = code.replace(/chat/g, "chien");
    const R = { boitier: "meuble", lieu: MC.implant.startsWith("Électronique dans une boîte") ? "dans la boîte de l'électronique" : "dans le meuble", plaqueL: 120, blocs, fils, runs, extra, w12: 8, code, biblio: [], horsTotal: MC.horsTotal,
      conception: [`Ration calculée pour un ${p.animal} de ${p.poids} kg : ≈ ${rt.kcal} kcal par jour, soit ${rt.g} g de croquettes à ${p.kcal} kcal / 100 g, en ${nr} repas de ${rt.portion} g (déjà mis dans le programme). Vérifier avec la ration du paquet.`, MC.conception,
        "Dosage au tour de vis : portion (g) ÷ grammes par tour = nombre de tours. Les grammes par tour se mesurent une fois (page web › Calibration : 10 tours dans un bol taré sur une balance de cuisine) et se refont à chaque changement de croquettes.",
        "Moteur pas à pas + driver TMC2208 / 2209 en mode autonome (1/8 de pas, silencieux) : démarrage doux, petit recul d'un quart de tour tous les 2 tours (anti-bourrage), moteur coupé au repos (aucun bruit, aucune chauffe).",
        "Page web http://croquettes.local : servir maintenant, 6 repas avec leur portion, portion du bouton, calibration, 12 derniers repas, quantités servies et passages sur les 7 derniers jours, /api en JSON (Home Assistant). Sans box : Wi-Fi « Croquettes-Secours » (miaou1234) pour servir à la main. Réglages gardés en mémoire ; un repas n'est servi qu'une fois par jour, même si la carte redémarre.",
        "Limite de ce niveau : il ne voit ni la trémie vide ni une vis bloquée, et ne sait pas si le chat a mangé. Le niveau Confort ajoute la balance sous la gamelle (portions pesées, alerte « ne mange pas ») et le laser du réservoir, sur la même mécanique.",
        "Un seul bloc secteur 12 V certifié alimente tout (moteur en direct, ESP32 par le convertisseur réglé à 5 V) : aucun 230 V dans le montage."],
      montage: MC.montage.concat(["Convertisseur : 12 V seul sur l'entrée, régler la sortie à 5,0 V au multimètre AVANT de brancher l'ESP32 (plus de 5,5 V la détruit).", "Driver : condensateur 100 µF au plus près de VM / GND ; Vref ≈ 1,1 V (≈ 0,8 A, formule du vendeur), moteur débranché.", "Câbler selon le schéma (masse commune jack, convertisseur, driver, ESP32), puis le moteur, toujours hors tension.", "Mettre le nom et le mot de passe du Wi-Fi (2,4 GHz) en haut du programme, téléverser (carte « ESP32 Dev Module » ; maintenir BOOT si l'envoi reste sur « Connecting… »).", "Calibrer : remplir la trémie, servir 20 g pour amorcer la vis, puis page web › Calibration › « Lancer 10 tours » dans un bol taré, saisir le poids ; refaire 2 fois."]),
      essais: [["Sortie du convertisseur, ESP32 débranché", "5,0 V ± 0,1"], ["Page web, trémie vide : « Servir 10 g »", "la vis tourne doucement, recule un peu tous les 2 tours, s'arrête ; LED bleue allumée pendant le service"], ["Sens de rotation", "la vis pousse vers la sortie (sinon SENS_AVANT = LOW, ou inverser les 2 fils d'UNE bobine, hors tension)"], ["Moteur qui vibre sans tourner", "bobines mal appariées ou Vref trop bas"], ["Bouton", "une portion servie"], ["Rodage 3 jours", "repas à l'heure, quantité plausible, rien à côté de la gamelle ; laisser une réserve de croquettes au chat pendant le rodage"]],
      chaine: (r) => [[{ t: "Prise 230 V\n(bloc secteur certifié)", c: "#8b5a2b" }, { t: "Bloc 12 V 2 A\njack 5,5 × 2,1", c: "#d62828" }, { t: "+12 V\ndriver du moteur", c: "#d62828" }, { t: "Convertisseur 5 V\nESP32", c: "#f08c00" }]],
      alertes: ["Le distributeur ne remplace pas un passage humain : au-delà de 24 h d'absence, quelqu'un vérifie que le chat mange et boit.", "Croquettes sèches uniquement (la pâtée colmate la vis et tourne)."].concat(MC.alertes) };
    if (deux) {
      R.conception.splice(2, 0, "Deux gamelles : une deuxième vis avec son moteur et son driver (GPIO 16, 17, 4), chaque repas a deux portions réglables séparément, chaque vis sa calibration. Les vis tournent l'une après l'autre : un seul bloc 12 V 2 A suffit. Pour deux animaux qui se volent la gamelle, il faut les identifier : niveau Pro (médaille ou puce).");
      R.montage.splice(R.montage.length - 3, 0, "Deuxième driver et deuxième moteur câblés comme le premier (STEP → GPIO 16, DIR → GPIO 17, EN → GPIO 4), avec leur condensateur 100 µF ; les deux gamelles à au moins 1 m l'une de l'autre.");
      R.essais.push(["Page web : servir 10 g sur la gamelle 2", "seule la vis 2 tourne ; « gamelle 2 » dans les derniers repas"], ["Calibration", "10 tours et poids saisi pour chaque gamelle (les deux vis ne donnent jamais exactement pareil)"]);
    }
    if (rtcOn) {
      R.biblio = ["RTClib (Adafruit) — gestionnaire de bibliothèques"];
      R.conception.splice(5, 0, "Horloge DS3231 à pile : l'heure Internet la recale toutes les heures ; si la box est coupée ou si l'ESP32 redémarre sans Wi-Fi, c'est elle qui donne l'heure et les repas partent quand même (le guide d'origine attend Internet).");
      R.montage.splice(R.montage.length - 2, 0, "Horloge DS3231 : VCC sur 3V3, SDA → GPIO 21, SCL → GPIO 22 ; pile CR2032 en place (sur le module ZS-042, retirer la diode de charge ou mettre une LIR2032 rechargeable).");
      R.essais.push(["Box débranchée, ESP32 redémarré", "la page (Wi-Fi de secours) affiche la bonne heure et « horloge DS3231 OK » ; le repas suivant part à l'heure"]);
    }
    if (cpl) {
      R.conception.splice(6, 0, `Détecteur de passage AM312 visant la place devant la gamelle : chaque passage est noté (compteur du jour sur la page) ; si le ${p.animal} ne vient pas dans les 4 h après un repas, alerte sur le téléphone. Chaque repas servi envoie aussi une notification. Appli gratuite ntfy : s'abonner au « Sujet des alertes » indiqué dans ⚙️ Réglages du programme.`);
      R.montage.splice(R.montage.length - 2, 0, "Détecteur AM312 : VCC sur 3V3 (pas 5 V : sa sortie irait à 5 V sur l'ESP32), OUT → GPIO 32 ; le masquer avec un bout de gaine ou de tube pour qu'il ne voie que la gamelle.");
      R.essais.push(["Passer la main devant le détecteur", "« passage du chat » dans les derniers repas, compteur du jour + 1 (un passage par minute au plus)"], ["Repas servi (téléphone abonné à ntfy)", "notification « Repas servi » ; sans passage pendant 4 h : « Le chat n'est pas venu manger »"]);
    }
    return R;
  }
  KITS.e_distributeur_croquettes = {
    params: [
      { id: "niveau", label: "Niveau", type: "sel", def: "base", options: [["simple", "Simple — ESP32 sans balance, dosage au tour de vis (guide de Vincent)"], ["base", "Base — Arduino Nano, autonome, portion pesée"], ["confort", "Confort — ESP32, téléphone, alertes"], ["pro", "Pro — 2 animaux (RFID), batterie de secours"]] },
      { id: "meca", label: "Mécanique", type: "sel", def: "meuble", options: [["meuble", "Meuble en bois + vis Ø 40 dans un tube PVC Ø 50 (fiche du meuble)"], ["vis3d", "Tour en bois + vis imprimée 3D dans un tube PVC Ø 40"], ["cereales", "Tour en bois + distributeur de céréales détourné (sans imprimante 3D)"]] },
      { id: "gamelles", label: "Nombre de gamelles", type: "sel", def: "1", si: (p) => p.niveau === "simple", options: [["1", "Une gamelle"], ["2", "Deux gamelles (2 animaux, 2 vis et 2 moteurs, portions séparées)"]] },
      { id: "plus", label: "Ajouts au niveau Simple", type: "sel", def: "aucun", si: (p) => p.niveau === "simple", options: [["aucun", "Rien de plus (montage du guide)"], ["rtc", "+ horloge DS3231 : repas à l'heure même sans Internet"], ["complet", "+ horloge, détecteur de passage du chat et alertes sur le téléphone"]] },
      { id: "rfid", label: "Identification des animaux", type: "sel", def: "medaille", si: (p) => p.niveau === "pro", options: [["medaille", "Médaille 125 kHz au collier (RDM6300)"], ["puce", "Puce d'identification déjà implantée (lecteur 134,2 kHz FDX-B)"]] },
      { id: "animal", label: "Animal", type: "sel", def: "chat", options: [["chat", "Chat"], ["chien", "Chien"]] },
      { id: "poids", label: "Poids de l'animal", unit: "kg", type: "num", def: 4, min: 1, max: 60, step: 0.5 },
      { id: "activite", label: "Mode de vie", type: "sel", def: "sterilise", options: [["sterilise", "Stérilisé / d'intérieur"], ["normal", "Normal"], ["actif", "Très actif / jeune"]] },
      { id: "kcal", label: "Énergie des croquettes (sur le paquet)", unit: "kcal / 100 g", type: "num", def: 370, min: 250, max: 500 },
      { id: "repas", label: "Repas par jour", type: "num", def: 3, min: 1, max: 6 },
      { id: "hres", label: "Hauteur du réservoir (capteur → fond)", unit: "mm", type: "num", def: 300, min: 150, max: 700 },
    ],
    niveaux: [["simple", "Simple"], ["base", "Base"], ["confort", "Confort"], ["pro", "Pro"]],
    compare: [
      ["Carte", "ESP32 (heure par Internet)", "Arduino Nano + horloge DS3231", "ESP32 (heure par Internet)", "ESP32 + horloge DS3231 de secours"],
      ["Portion", "tours de vis × grammes par tour (calibré sur la page web)", "pesée par la balance, vis qui apprend ses g/tour", "idem", "une portion par animal"],
      ["Repas", "jusqu'à 6, réglés sur le téléphone", "horaires fixés dans le programme", "jusqu'à 6, réglés sur le téléphone", "idem, servis quand l'animal se présente"],
      ["Sécurités", "anti-bourrage (petit recul tous les 2 tours), portion maxi, Wi-Fi de secours", "pas de remplissage d'une gamelle pleine, déblocage de la vis, bonus 1×/jour", "idem", "idem + fonctionne sans courant (batterie)"],
      ["Suivi", "12 derniers repas sur la page web", "écran : mangé / servi du jour", "+ historique 7 jours sur le téléphone", "idem, par animal"],
      ["Alertes", "— (ne voit ni réservoir vide ni vis bloquée)", "voyant", "téléphone : réservoir bas, vis bloquée, ne mange pas depuis 24 h", "+ coupure de courant"],
    ],
    evolution: "Même mécanique à tous les niveaux. Simple → Confort : ajouter la cellule de charge + HX711 sous la gamelle, le laser du réservoir et l'écran, téléverser le programme Confort (portions pesées, alertes). Base → Confort : remplacer le Nano par l'ESP32 (la plaque prévoit sa place). Confort → Pro : ajouter le lecteur RFID sous la gamelle, le module de secours et sa batterie, puis passer PRO à 1.",
    build(p) {
      if (p.niveau === "simple") return croqSimple(p);
      const esp = p.niveau !== "base", pro = p.niveau === "pro", V = esp ? "3V3" : "+5V", pin = (n, g) => esp ? "GPIO " + g : n, rt = ration(p), MC = mecaCroq(p), puce = pro && p.rfid === "puce";
      const blocs = [], fils = [], runs = [], extra = [];
      blocs.push({ id: "mcu", k: esp ? "esp32" : "nano", side: "M", titre: esp ? "ESP32 DevKit" : "Arduino Nano", pins: esp ? [["VIN (5 V)", "+5V"], ["GND", "GND"], ["3V3 (sortie)", "3V3"]] : [["5V", "+5V"], ["GND", "GND"]] });
      blocs.push({ id: "hx", k: "hx711", side: "L", titre: "HX711 (balance)", pins: [["VCC", V], ["GND", "GND"], ["DT", null], ["SCK", null], ["E+ E− A+ A− ← cellule", "CELL"]] });
      fils.push({ a: "hx.DT", b: "mcu." + pin("D6", 32), t: "DATA" }, { a: "hx.SCK", b: "mcu." + pin("D7", 33), t: "DATA" });
      blocs.push({ id: "las", k: "vl53", side: "L", titre: "Laser VL53L0X (réservoir)", pins: [["VIN", V], ["GND", "GND"], ["SDA", null], ["SCL", null]] });
      fils.push({ a: "las.SDA", b: "mcu." + pin("A4", 21), t: "I2C" }, { a: "las.SCL", b: "mcu." + pin("A5", 22), t: "I2C" });
      if (!esp || pro) { blocs.push({ id: "rtc", k: "rtc", side: "L", titre: "Horloge DS3231", pins: [["VCC", V], ["GND", "GND"], ["SDA", null], ["SCL", null]] }); fils.push({ a: "rtc.SDA", b: "mcu." + pin("A4", 21), t: "I2C" }, { a: "rtc.SCL", b: "mcu." + pin("A5", 22), t: "I2C" }); }
      if (pro) { blocs.push({ id: "rf", k: puce ? "fdxb" : "rdm6300", side: "L", titre: puce ? "Lecteur de puce 134,2 kHz FDX-B" : "Lecteur RFID RDM6300", pins: [["+5V", "+5V"], ["GND", "GND"], ["TX → pont 1 k / 2 k", null], ["ANT ← antenne (sous la gamelle)", null]] }); fils.push({ a: "rf.TX → pont 1 k / 2 k", b: "mcu.GPIO 16", t: "DATA", lab: "9600 bauds" });
        blocs.push({ id: "sec", titre: "Présence secteur (pont 47 k / 10 k)", side: "L", pins: [["entrée ← 12 V adaptateur", "+12V"], ["sortie", null], ["bas du pont", "GND"]] }); fils.push({ a: "sec.sortie", b: "mcu.GPIO 35", t: "AN" }); }
      blocs.push({ id: "bt", k: "bouton", side: "L", titre: "Bouton façade", pins: [["contact 1", null], ["contact 2", "GND"]] }); fils.push({ a: "bt.contact 1", b: "mcu." + pin("D8", 14), t: "ON", lab: "pull-up interne" });
      blocs.push({ id: "drv", k: "tmc", side: "R", titre: "Driver TMC2209", pins: [["STEP", null], ["DIR", null], ["EN", null], ["VIO", V], ["GND", "GND"], ["VM (100 µF)", "+12V"], ["M1A M1B M2A M2B → moteur", null], ["MS1 MS2 : 8 micro-pas", null]] });
      fils.push({ a: "drv.STEP", b: "mcu." + pin("D3", 25), t: "PWM" }, { a: "drv.DIR", b: "mcu." + pin("D4", 26), t: "ON" }, { a: "drv.EN", b: "mcu." + pin("D5", 27), t: "ON", lab: "bas = moteur alimenté" });
      blocs.push({ id: "oled", k: "oled", side: "R", titre: "Écran OLED I2C (façade)", pins: [["VCC", V], ["GND", "GND"], ["SDA", null], ["SCL", null]] });
      fils.push({ a: "oled.SDA", b: "mcu." + pin("A4", 21), t: "I2C" }, { a: "oled.SCL", b: "mcu." + pin("A5", 22), t: "I2C" });
      blocs.push({ id: "led", k: "led", side: "R", titre: "Voyant (réservoir bas, défaut)", pins: [["anode (330 Ω en série)", null], ["cathode", "GND"]] }); fils.push({ a: "led.anode (330 Ω en série)", b: "mcu." + pin("D9", 13), t: "ON" });
      blocs.push({ id: "buck", k: "buck", titre: "Convertisseur 12 V → 5 V" }, { id: "mot", k: "nema17" }, { id: "cel", k: "cellule" });
      if (pro) blocs.push({ id: "ups", k: "ups" });
      runs.push({ a: "Moteur → driver", L: 0.4, ref: "câble 4 fils du moteur (fourni), connecteur JST-XH", note: "Bobine A sur M1A/M1B, bobine B sur M2A/M2B (au multimètre : quelques ohms entre les fils d'une même bobine). Ne jamais débrancher le moteur sous tension : le driver grille." });
      runs.push({ a: "Cellule de charge → HX711", L: 0.3, ref: "4 fils de la cellule (fournis), torsadés", note: "Rouge E+, noir E−, blanc A−, vert A+ (si le poids est négatif : inverser A+ et A−)." });
      runs.push({ a: "Laser (haut du réservoir) → carte", L: p.hres / 1000 + 0.3, ref: "câble 4 fils 0,14 mm² torsadé (SDA avec GND, SCL avec GND)", note: p.hres > 500 ? "Bus I2C long : résistances de tirage 4,7 kΩ sur SDA et SCL." : "Capteur collé sous le couvercle côté charnière, visant le fond de la trémie." });
      runs.push({ a: "Écran, bouton, voyant (façade)", L: 0.25, ref: "nappe 6 fils + connecteurs Dupont", note: "Écran derrière une fenêtre en plexiglas de la façade du socle." });
      if (pro) runs.push(puce ? { a: "Bobine du lecteur 134,2 kHz (autour de l'entrée de la gamelle)", L: 0.4, ref: "fils de la bobine (fournis), torsadés", note: "La puce implantée se lit à 3–8 cm seulement : bobine autour d'un petit tunnel ou d'un arceau devant la gamelle, là où passe la tête (la puce est entre les omoplates ou dans le cou). Loin du moteur." } : { a: "Antenne RFID (sous le plateau de la gamelle)", L: 0.3, ref: "fils de l'antenne (fournis)", note: "Antenne à plat sous le plateau, à plus de 5 cm du moteur (il perturbe la lecture). Médailles 125 kHz EM4100." });
      extra.push(["Résistances 330 Ω" + (pro ? ", 1 kΩ, 2 kΩ, 10 kΩ, 47 kΩ" : "") + ", condensateur 100 µF 25 V (driver)", 1, 1, "assortiment", "RS, Conrad"]);
      if (pro && !puce) extra.push(["Médailles RFID 125 kHz EM4100 (collier)", 2, 2, "médaille EM4100 étanche", "Conrad, AZ-Delivery"]);
      MC.extra.forEach((x) => extra.push(x));
      const off = 0;
      let code = esp ? CODE_CROQ_ESP.replace("#define PRO 0", "#define PRO " + (pro ? 1 : 0)) : CODE_CROQ_BASE;
      if (puce) code = repl(code, [["String lireTag() {   // trame RDM6300 : 0x02 + 10 caractères hexa + 2 de contrôle + 0x03\n  static char b[14]; static int n = 0;\n  while (Serial2.available()) { int c = Serial2.read(); if (c == 0x02) n = 0; else if (c == 0x03 && n == 12) { b[10] = 0; n = 0; return String(b); } else if (n < 13) b[n++] = (char)c; }",
        "String lireTag() {   // trame FDX-B du module 134,2 kHz (WL-134) : 0x02 + 10 hexa (numéro) + 4 hexa (pays) + … + 0x03 ; on garde numéro + pays\n  static char b[34]; static int n = 0;\n  while (Serial2.available()) { int c = Serial2.read(); if (c == 0x02) n = 0; else if (c == 0x03) { bool ok = n >= 26; b[14] = 0; n = 0; if (ok) return String(b); } else if (n < 33) b[n++] = (char)c; }"]]);
      const nr = Math.min(6, Math.max(1, Math.round(p.repas))), H = [[7, 30], [19, 0], [12, 30], [16, 0], [22, 0], [10, 0]], hs = H.slice(0, nr).sort((a, b) => a[0] * 60 + a[1] - b[0] * 60 - b[1]);
      code = code.replace("const int HAUTEUR_RESERVOIR_MM = 300;", "const int HAUTEUR_RESERVOIR_MM = " + Math.round(p.hres) + ";");
      if (esp) code = code.replace("int nbRepas = 2, repas[6] = { 7 * 60 + 30, 19 * 60, 12 * 60, 0, 0, 0 };", "int nbRepas = " + nr + ", repas[6] = { " + hs.map((x) => x[0] + " * 60 + " + x[1]).concat([0, 0, 0, 0, 0, 0]).slice(0, 6).join(", ") + " };").replace("float portion = 30.0;", "float portion = " + rt.portion + ".0;").replace("float portionA = 30.0, portionB = 30.0;", "float portionA = " + rt.portion + ".0, portionB = " + rt.portion + ".0;");
      else code = code.replace("const int NB_REPAS = 2;", "const int NB_REPAS = " + nr + ";").replace("const int REPAS[6][2] = { {7, 30}, {19, 0}, {0, 0}, {0, 0}, {0, 0}, {0, 0} };", "const int REPAS[6][2] = { " + hs.map((x) => "{" + x[0] + ", " + x[1] + "}").concat(Array(6).fill("{0, 0}")).slice(0, 6).join(", ") + " };").replace("const float PORTION_G = 30.0;", "const float PORTION_G = " + rt.portion + ".0;");
      const conception = [
        `Ration calculée pour un ${p.animal} de ${p.poids} kg (${{ sterilise: "stérilisé / d'intérieur", normal: "mode de vie normal", actif: "très actif" }[p.activite]}) : ≈ ${rt.kcal} kcal par jour, soit ${rt.g} g de croquettes à ${p.kcal} kcal / 100 g, en ${nr} repas de ${rt.portion} g. Vérifier avec la ration indiquée sur le paquet, et en parler au vétérinaire si l'animal doit maigrir ou grossir.`,
        "Vis sans fin plutôt que trappe : une trappe se coince avec une croquette dans le joint et vide parfois tout le réservoir ; la vis dose par petites quantités et ne peut pas « tout lâcher ».",
        "La portion est PESÉE par la balance sous la gamelle, pas comptée en tours : les croquettes changent de taille d'une marque à l'autre. La vis apprend à chaque repas combien de grammes elle donne par tour.",
        "Si la gamelle contient encore plus de 80 % de la portion, rien n'est ajouté (l'animal n'a pas mangé : pas d'empilement ni de croquettes rances) ; sinon elle est seulement complétée.",
        "Croquette coincée : si le poids ne monte plus pendant un tour, demi-tour en arrière puis on réessaie (3 fois), sinon défaut « vis bloquée » ou « réservoir vide » selon le niveau mesuré par le laser.",
        "Moteur piloté par un TMC2209 en mode silencieux et coupé entre deux repas : pas de bruit qui effraie l'animal, pas d'échauffement.",
        "Bouton : un appui donne une demi-portion, une seule fois par jour (les enfants ne peuvent pas suralimenter l'animal) ; appui long = tare de la gamelle vide.",
        "Alimentation par un bloc secteur 12 V certifié : aucun 230 V dans le meuble, rien de dangereux si l'animal mordille un câble à l'arrière (câble protégé par une gaine).",
        !esp ? "Horloge DS3231 à pile : l'heure des repas est gardée même après une coupure de courant." : "Heure par Internet ; sans box, l'ESP32 crée son propre Wi-Fi (192.168.4.1) pour régler les repas.",
      ];
      if (esp) conception.push("Alerte « ne mange pas depuis 24 h » : la gamelle n'a pas baissé, c'est souvent le premier signe qu'un chat est malade.");
      conception.splice(1, 0, MC.conception);
      if (pro && puce) conception.push("Identification par la puce que l'animal porte déjà (norme ISO 11784/11785, 134,2 kHz) : pas de médaille à perdre. Portée courte (3–8 cm) : la bobine entoure l'entrée de la gamelle.");
      if (pro) conception.push("Deux animaux : chaque " + (puce ? "puce" : "médaille RFID") + " est associée à une portion ; la portion d'un animal est servie quand il se présente (son identifiant est lu à la gamelle). Pour empêcher l'autre de finir la gamelle, une trappe motorisée peut être ajoutée (évolution).", "Module de secours et batterie 12 V : les repas continuent pendant une coupure (plusieurs jours avec 1,3 Ah, le moteur ne consomme que pendant les repas) ; alerte de coupure sur le téléphone.");
      const montage = [
        ...MC.montage,
        "Visser la cellule de charge entre le plancher (côté fixe) et le plateau de la gamelle (côté flèche), avec deux cales : la barre doit pouvoir fléchir.",
        "Fixer les modules sur la plaque de contreplaqué avec les entretoises (implantation ci-dessus), plaque vissée au fond du socle, côté dos.",
        "Câbler l'alimentation : jack → interrupteur → fusible → bornier +12 V" + (pro ? " (par le module de secours)" : "") + " ; régler le convertisseur à 5,1 V AVANT de brancher la carte.",
        "Driver TMC2209 : condensateur 100 µF au plus près de VM/GND ; régler le courant (Vref ≈ 1,0 V pour 1 A) au multimètre, moteur débranché, carte alimentée.",
        "Câbler les signaux broche par broche (schéma), puis le moteur (toujours hors tension), la cellule, le laser sous le couvercle, écran / bouton / voyant en façade.",
        "Téléverser le programme (ration et horaires déjà calculés), puis étalonner la balance (essais ci-dessous) et reporter CAL_BALANCE.",
      ];
      const essais = [
        ["Sortie du convertisseur, avant de brancher la carte", "5,05 à 5,15 V"], ["Vref du TMC2209 (moteur débranché)", "≈ 1,0 V (courant moteur 1 A)"],
        ["Démarrage gamelle vide posée", "gamelle 0 g ± 1 g"], ["Poser un objet de poids connu (paquet de 500 g, pièce de 2 € = 8,5 g)", "même poids ± 2 % ; sinon ajuster CAL_BALANCE (nouveau = ancien × affiché / réel)"],
        ["Réservoir vide puis plein", "niveau 0 % puis 90–100 %"], ["Appui court sur le bouton", "demi-portion servie, la vis s'arrête au bon poids"],
        ["Bloquer la vis à la main (croquette coincée) pendant une distribution", "demi-tours en arrière, puis « VIS BLOQUÉE » et voyant clignotant au 4e essai"],
        ["Gamelle encore pleine à l'heure d'un repas", "rien n'est ajouté (« Gamelle encore pleine »)"],
      ];
      if (esp) essais.push(["Page web : « Donner une portion maintenant »", "portion servie ; historique et poids à jour"], ["Réservoir sous 15 %", "alerte sur le téléphone (appli ntfy)"]);
      if (pro) essais.push(["Présenter chaque médaille près de la gamelle, puis « associer la dernière lue »", "la médaille s'affiche sur la page, chaque animal a sa portion"], ["Débrancher le bloc secteur", "le distributeur continue sur batterie, alerte « coupure de courant »"]);
      return { boitier: "meuble", plaqueL: 190, blocs, fils, runs, extra, w12: 8, conception, montage, essais, code, horsTotal: "électronique ; le meuble est chiffré dans sa fiche",
        biblio: ["HX711 (Bogdan Necula)", "VL53L0X (Pololu)", "Adafruit SSD1306", "Adafruit GFX Library"].concat(!esp ? ["RTClib (Adafruit)"] : []),
        implant: [MC.implant, "Plaque au fond du socle, côté dos, loin du plateau de la balance (les vibrations du moteur faussent la pesée pendant la distribution : le programme attend 0,3 s avant de peser).", "Trous d'aération dans le dos du socle (le convertisseur et le driver tiédissent).", "Câbles fixés au meuble par des serre-câbles : rien ne doit pendre près de la vis."],
        chaine: (r) => [[{ t: "Prise 230 V\n(bloc secteur certifié)", c: "#8b5a2b" }, { t: r.alim[0].split(" certifié")[0].replace("Bloc secteur ", "Bloc ") + "\njack 5,5 × 2,1", c: "#d62828" }, { t: "Interrupteur\n+ fusible " + fr(r.fus12, 2) + " A", c: "#d62828" }].concat(pro ? [{ t: "Module de secours\n+ batterie 12 V", c: "#d62828" }] : []).concat([{ t: "+12 V\ndriver du moteur", c: "#d62828" }, { t: "Convertisseur 5 V\n" + (esp ? "ESP32 → 3,3 V capteurs" : "Nano, balance, capteurs"), c: "#f08c00" }])],
        alertes: ["Le distributeur ne remplace pas la surveillance : vérifier chaque jour que l'animal mange et boit (l'eau n'est pas gérée ici) ; ne pas partir plus de 48 h en comptant sur lui seul.", "Croquettes uniquement (pas de pâtée : elle colle dans la vis et tourne)."].concat(MC.alertes) };
    },
  };
  if (G.ELEC && !G.ELEC.some((x) => x.id === "e_distributeur_croquettes")) G.ELEC.push({ id: "e_distributeur_croquettes", titre: "Distributeur de croquettes automatique (balance, vis sans fin)", carte: "Arduino Nano ou ESP32", niveau: "Intermédiaire", liens: ["distributeur_croquettes"],
    resume: "Repas à heure fixe, portion pesée par une balance sous la gamelle, vis sans fin silencieuse qui se débloque seule, niveau du réservoir par laser ; ration calculée selon l'animal. Simple (guide de Vincent) : ESP32 + moteur pas à pas, dosage au tour de vis, page web à 6 repas ; mécanique au choix : meuble, tour en bois + vis imprimée dans un tube PVC, ou distributeur de céréales. Confort : réglages et alertes sur le téléphone ; Pro : deux animaux reconnus par leur médaille ou leur puce sous-cutanée.",
    materiel: [["Voir la réalisation clé en main", 1, 0]], cablage: [], biblio: [], code: CODE_CROQ_BASE, etapes: [] });
  const CODE_RECUP_ESP = String.raw`// Pompe d'eau de pluie automatique — NIVEAU CONFORT / PRO (ESP32) — Atelier Créateur (Oodadou)
// Confort : toutes les sécurités du niveau Base (cuve vide, réservoir plein, marche trop longue, pompe désamorcée,
//           pause anti-court-cycle) + niveau de la cuve en litres (ultrasons), page web, statistiques, alertes téléphone.
// Pro     : + appoint automatique par l'eau de ville quand la cuve est vide (électrovanne, disconnecteur obligatoire),
//           + protection gel du local de la pompe (alerte et arrêt sous 2 °C).
#include <WiFi.h>
#include <WebServer.h>
#include <HTTPClient.h>
#include <Preferences.h>
#include <OneWire.h>
#include <DallasTemperature.h>
#include <time.h>

#define PRO 0
const char* WIFI_NOM = "MaBox";
const char* WIFI_MDP = "motdepasse";
const char* NTFY_SUJET = "pluie-maison-q4m8";
// ---------- broches ----------
const int PIN_DEBIT = 27;        // débitmètre (pont 10 kΩ / 20 kΩ)
const int PIN_CUVE_BAS = 33, PIN_RES_BAS = 32, PIN_RES_HAUT = 25;   // flotteurs vers GND
const int PIN_POMPE = 26;        // module MOSFET (pompe 12 V) ou relais statique (contacteur 230 V)
const int PIN_BOUTON = 14, PIN_LED = 13;
const int PIN_TRIG = 18, PIN_ECHO = 19;   // JSN-SR04T (ECHO via pont 10 kΩ / 20 kΩ)
const int PIN_VILLE = 23;        // Pro : relais statique -> électrovanne eau de ville
const int PIN_DS18 = 4;          // Pro : sonde de température du local
// ---------- réglages (calculés par l'appli) ----------
const float IMP_PAR_L = 450.0;
const unsigned long MARCHE_MAX = 900000UL, PAUSE_MIN = 120000UL, AMORCAGE = 30000UL, FORCE = 120000UL;
const float DEBIT_MIN = 1.0;
const int CUVE_LITRES = 1000, CUVE_HAUTEUR_MM = 1100, CAPTEUR_AU_PLEIN_MM = 250;   // capteur à 25 cm au-dessus de l'eau quand la cuve est pleine
const float PRIX_EAU_M3 = 4.3;   // €/m³ (eau + assainissement) : pour les économies affichées

volatile unsigned long impulsions = 0;
void IRAM_ATTR compte() { impulsions++; }
enum Etat { ARRET, MARCHE, DEFAUT, VILLE };
Etat etat = ARRET; String raison = "", dernierDefaut = "";
unsigned long tDebut = 0, tArret = 0, tMesure = 0, impPrec = 0, tAlerte[6] = {0};
bool force = false; float debit = 0, litresTotal = 0, litresVille = 0, tLocal = 20; int cuvePct = -1, cuveL = -1;
float jour[7] = {0}; int jourCourant = -1;
WebServer web(80); Preferences pref; OneWire ow(PIN_DS18); DallasTemperature ds(&ow);

void ntfy(int k, const String& titre, const String& msg) {
  if (WiFi.status() != WL_CONNECTED || (tAlerte[k] && millis() - tAlerte[k] < 6UL * 3600000UL)) return;
  tAlerte[k] = millis(); HTTPClient h; h.begin((String("http://ntfy.sh/") + NTFY_SUJET).c_str()); h.addHeader("Title", titre); h.addHeader("Tags", "droplet"); h.POST(msg); h.end();
}
bool cuveOK() { return digitalRead(PIN_CUVE_BAS) == LOW; }
bool reservoirBas() { return digitalRead(PIN_RES_BAS) == HIGH; }
bool reservoirPlein() { return digitalRead(PIN_RES_HAUT) == LOW; }
void pompe(bool on) { digitalWrite(PIN_POMPE, on ? HIGH : LOW); }
void ville(bool on) { digitalWrite(PIN_VILLE, on ? HIGH : LOW); }
void demarre(bool f) { force = f; etat = MARCHE; tDebut = millis(); pompe(true); }
void arrete(const String& r) { pompe(false); ville(false); etat = ARRET; tArret = millis(); raison = r; }
void defaut(const String& r) { pompe(false); ville(false); etat = DEFAUT; raison = r; dernierDefaut = r; ntfy(0, "Pompe eau de pluie : defaut", r); }
int mesureCuve() {
  digitalWrite(PIN_TRIG, LOW); delayMicroseconds(5); digitalWrite(PIN_TRIG, HIGH); delayMicroseconds(20); digitalWrite(PIN_TRIG, LOW);
  unsigned long d = pulseIn(PIN_ECHO, HIGH, 30000UL); if (!d) return -1;
  long mm = d * 343L / 2000L, eau = CUVE_HAUTEUR_MM - (mm - CAPTEUR_AU_PLEIN_MM);
  return constrain(eau * 100L / CUVE_HAUTEUR_MM, 0L, 100L);
}
void page() {
  String s = "<!doctype html><meta name=viewport content='width=device-width'><meta http-equiv=refresh content=20><title>Eau de pluie</title><body style='font-family:sans-serif;max-width:480px;margin:auto;padding:10px'><h2>Eau de pluie</h2>";
  const char* E[] = {"arrêt", "POMPE EN MARCHE", "DÉFAUT", "APPOINT EAU DE VILLE"};
  s += "<table style='width:100%;font-size:18px'><tr><td>État</td><td><b>" + String(E[etat]) + "</b> " + raison + "</td></tr>";
  s += "<tr><td>Cuve</td><td><b>" + (cuvePct < 0 ? String("?") : String(cuvePct) + " % ≈ " + String(cuveL) + " L") + "</b></td></tr>";
  s += "<tr><td>Réservoir</td><td>" + String(reservoirPlein() ? "plein" : reservoirBas() ? "bas" : "entre deux") + "</td></tr><tr><td>Débit</td><td>" + String(debit, 1) + " L/min</td></tr>";
  s += "<tr><td>Eau de pluie utilisée</td><td>" + String(litresTotal / 1000.0, 2) + " m³ ≈ " + String(litresTotal / 1000.0 * PRIX_EAU_M3, 0) + " € économisés</td></tr>";
#if PRO
  s += "<tr><td>Appoint eau de ville</td><td>" + String(litresVille / 1000.0, 2) + " m³</td></tr><tr><td>Local de la pompe</td><td>" + String(tLocal, 1) + " °C</td></tr>";
#endif
  s += "</table><svg viewBox='0 0 280 90' style='width:100%'>"; float mx = 1; for (int i = 0; i < 7; i++) mx = max(mx, jour[i]);
  for (int i = 0; i < 7; i++) { int hh = (int)(jour[i] / mx * 70); s += "<rect x='" + String(i * 40 + 5) + "' y='" + String(80 - hh) + "' width='30' height='" + String(hh) + "' fill='#1c7ed6'/><text x='" + String(i * 40 + 20) + "' y='" + String(76 - hh) + "' font-size='9' text-anchor='middle'>" + String(jour[i], 0) + "</text>"; }
  s += "</svg><small>litres pompés, 7 derniers jours</small><p><a href=/force>Marche forcée 2 min</a> · <a href=/stop>Arrêt</a> · <a href=/acquitter>Acquitter le défaut</a></p>";
  if (dernierDefaut.length()) s += "<p style='color:#a00'>Dernier défaut : " + dernierDefaut + "</p>";
  web.send(200, "text/html; charset=utf-8", s + "</body>");
}
void retour() { web.sendHeader("Location", "/"); web.send(303); }

void setup() {
  pinMode(PIN_POMPE, OUTPUT); pompe(false); pinMode(PIN_VILLE, OUTPUT); ville(false);
  pinMode(PIN_CUVE_BAS, INPUT_PULLUP); pinMode(PIN_RES_BAS, INPUT_PULLUP); pinMode(PIN_RES_HAUT, INPUT_PULLUP);
  pinMode(PIN_BOUTON, INPUT_PULLUP); pinMode(PIN_LED, OUTPUT); pinMode(PIN_TRIG, OUTPUT); pinMode(PIN_ECHO, INPUT);
  pinMode(PIN_DEBIT, INPUT); attachInterrupt(digitalPinToInterrupt(PIN_DEBIT), compte, FALLING);
  Serial.begin(115200); ds.begin();
  pref.begin("pluie", false); litresTotal = pref.getFloat("lt", 0); litresVille = pref.getFloat("lv", 0);
  WiFi.mode(WIFI_STA); WiFi.setAutoReconnect(true); WiFi.begin(WIFI_NOM, WIFI_MDP);
  for (int i = 0; i < 40 && WiFi.status() != WL_CONNECTED; i++) delay(250);
  if (WiFi.status() != WL_CONNECTED) { WiFi.mode(WIFI_AP); WiFi.softAP("EauDePluie", "pluie2024"); }
  configTzTime("CET-1CEST,M3.5.0,M10.5.0/3", "pool.ntp.org");
  web.on("/", page); web.on("/force", []() { if (etat != DEFAUT && cuveOK() && !reservoirPlein()) demarre(true); retour(); });
  web.on("/stop", []() { arrete("arrêt à distance"); retour(); }); web.on("/acquitter", []() { if (etat == DEFAUT) { etat = ARRET; tArret = millis(); raison = ""; } retour(); });
  web.begin(); tArret = millis() - PAUSE_MIN;
}

void loop() {
  web.handleClient();
  unsigned long t = millis();
  if (t - tMesure >= 5000) {
    noInterrupts(); unsigned long imp = impulsions; interrupts();
    float l = (imp - impPrec) / IMP_PAR_L; impPrec = imp; debit = l * 60000.0 / (t - tMesure); tMesure = t;
    if (etat == MARCHE) { litresTotal += l; jour[6] += l; } else if (etat == VILLE) litresVille += l;
    int p = mesureCuve(); if (p >= 0) { cuvePct = p; cuveL = (long)p * CUVE_LITRES / 100; }
    if (cuvePct >= 0 && cuvePct < 10) ntfy(1, "Cuve de pluie presque vide", "Reste environ " + String(cuveL) + " L.");
    struct tm tm; if (getLocalTime(&tm, 10) && tm.tm_yday != jourCourant) { if (jourCourant >= 0) { for (int i = 0; i < 6; i++) jour[i] = jour[i + 1]; jour[6] = 0; pref.putFloat("lt", litresTotal); pref.putFloat("lv", litresVille); } jourCourant = tm.tm_yday; }
#if PRO
    ds.requestTemperatures(); float tl = ds.getTempCByIndex(0); if (tl > -100) tLocal = tl;
    if (tLocal < 2) { if (etat == MARCHE) arrete("gel"); ntfy(2, "Risque de gel", "Local de la pompe a " + String(tLocal, 1) + " C : proteger ou vidanger la pompe."); }
#endif
  }
  static bool avant = HIGH; bool bt = digitalRead(PIN_BOUTON), b = (avant == HIGH && bt == LOW); avant = bt; if (b) delay(30);
  switch (etat) {
    case ARRET:
      digitalWrite(PIN_LED, LOW);
#if PRO
      if (tLocal < 2) break;
      if (!cuveOK() && reservoirBas() && !reservoirPlein()) { etat = VILLE; tDebut = t; ville(true); raison = "cuve vide"; ntfy(3, "Appoint eau de ville", "La cuve de pluie est vide : le reservoir est rempli par l'eau de ville."); break; }
#endif
      if (b && cuveOK() && !reservoirPlein()) demarre(true);
      else if (cuveOK() && reservoirBas() && !reservoirPlein() && t - tArret > PAUSE_MIN) demarre(false);
      break;
    case MARCHE:
      digitalWrite(PIN_LED, HIGH);
      if (!cuveOK()) arrete("cuve vide");
      else if (reservoirPlein()) arrete("réservoir plein");
      else if (b) arrete("bouton");
      else if (force && t - tDebut > FORCE) arrete("fin de marche forcée");
      else if (t - tDebut > MARCHE_MAX) defaut("marche trop longue : fuite ou flotteur bloqué ?");
      else if (t - tDebut > AMORCAGE && debit < DEBIT_MIN) defaut("pas de débit : pompe désamorcée, crépine ou tuyau bouché ?");
      break;
    case VILLE:
      digitalWrite(PIN_LED, (t / 1000) % 2);
      if (reservoirPlein() || cuveOK() || t - tDebut > MARCHE_MAX) { ville(false); etat = ARRET; tArret = t; raison = cuveOK() ? "la pluie est revenue" : "réservoir plein"; }
      break;
    case DEFAUT:
      digitalWrite(PIN_LED, (t / 300) % 2);
      if (b) { etat = ARRET; tArret = t; raison = ""; }
      break;
  }
}
`;
  // =====================================================================================================
  // outils communs aux montages d'eau
  const codeDe = (id) => ((G.ELEC || []).find((x) => x.id === id) || {}).code || "";
  const repl = (code, pairs) => pairs.reduce((c, [a, b]) => { if (!c.includes(a)) throw new Error("ancre absente : " + a.slice(0, 50)); return c.replace(a, b); }, code);
  const fil24 = (L, n, U, I) => { const S = [0.5, 0.8, 1, 1.5, 2.5].find((x) => 2 * L * I * 0.0175 / x <= 0.1 * U) || 2.5; return { S, ch: 2 * L * I * 0.0175 / S / U * 100 }; };
  const GPIO_Z = [25, 26, 27, 14, 16, 17];

  // =====================================================================================================
  // Arrosage automatique (Base : 1 sortie selon le sol ; Confort : zones + programme au téléphone ; Pro : météo, débit, alertes)
  KITS.e_arrosage = {
    params: [
      { id: "niveau", label: "Niveau", type: "sel", def: "confort", options: [["base", "Base — Nano, arrose quand le sol est sec"], ["confort", "Confort — ESP32, zones et programme au téléphone"], ["pro", "Pro — + météo, débitmètre, alertes"]] },
      { id: "source", label: "Arrivée d'eau", type: "sel", def: "pompe12", options: [["pompe12", "Pompe 12 V dans la cuve"], ["pompe230", "Pompe 230 V (surface ou immergée)"], ["reseau", "Réseau ou gravité (électrovannes seules)"]] },
      { id: "vannes", label: "Électrovannes", type: "sel", def: "24", options: [["24", "24 V CA (standard arrosage)"], ["12", "12 V CC"]], si: (p) => p.niveau !== "base" || p.source === "reseau" },
      { id: "zones", label: "Nombre de zones", type: "num", def: 4, min: 1, max: 6, si: (p) => p.niveau !== "base" },
      { id: "wpompe", label: "Puissance de la pompe", unit: "W", type: "num", def: 40, min: 5, max: 1500, si: (p) => p.source !== "reseau" },
      { id: "sol", label: "Capteur d'humidité du sol", type: "sel", def: "oui", options: [["oui", "Oui"], ["non", "Non"]], si: (p) => p.niveau !== "base" },
      { id: "dV", label: "Câble coffret → électrovannes", unit: "m", type: "num", def: 15, min: 1, max: 150 },
      { id: "dC", label: "Câble coffret → capteurs (sol, pluie)", unit: "m", type: "num", def: 10, min: 1, max: 50 },
      { id: "dP", label: "Câble coffret → pompe / cuve", unit: "m", type: "num", def: 5, min: 1, max: 50 },
      { id: "place", label: "Coffret : prévoir la place pour évoluer", type: "sel", def: "oui", options: [["oui", "Oui : taille du niveau Pro"], ["non", "Non : juste ce niveau"]] },
    ],
    niveaux: [["base", "Base"], ["confort", "Confort"], ["pro", "Pro"]],
    compare: [
      ["Carte", "Arduino Nano", "ESP32 (Wi-Fi)", "ESP32 (Wi-Fi)"],
      ["Zones", "1 sortie (pompe ou vanne)", "1 à 6 électrovannes + pompe", "1 à 6 électrovannes + pompe"],
      ["Quand arroser", "dès que le sol est sec (pauses de 30 min)", "programme horaire et jours, sauté s'il pleut ou si le sol est humide", "idem, durées ajustées à la chaleur de la veille"],
      ["Sécurités", "cuve vide", "cuve vide, pause pluie 48 h", "+ arrêt si rien ne coule, alerte fuite (eau qui coule vanne fermée)"],
      ["Suivi", "moniteur série", "page web, journal", "+ litres par jour, total, alertes téléphone"],
    ],
    evolution: "Base → Confort : l'ESP32 et le module de relais remplacent le Nano et sa sortie (même coffret, mêmes capteurs). Confort → Pro : ajouter la sonde d'air à l'ombre et le débitmètre ; le programme est le même avec les fonctions Pro activées.",
    build(p) {
      const esp = p.niveau !== "base", pro = p.niveau === "pro", nz = esp ? Math.max(1, Math.min(6, Math.round(p.zones))) : 1, pompe = p.source !== "reseau", v24 = p.vannes === "24" && (esp || !pompe), sol = !esp || p.sol === "oui";
      const blocs = [], fils = [], runs = [], extra = [], railAvant = [], V = esp ? "3V3" : "+5V", pin = (n, g) => esp ? "GPIO " + g : n;
      blocs.push({ id: "mcu", k: esp ? "esp32" : "nano", side: "M", titre: esp ? "ESP32 DevKit" : "Arduino Nano", pins: esp ? [["VIN (5 V)", "+5V"], ["GND", "GND"], ["3V3 (sortie)", "3V3"]] : [["5V", "+5V"], ["GND", "GND"]] });
      if (sol) { blocs.push({ id: "sol", k: "solcap", side: "L", titre: "Capteur d'humidité du sol", pins: [["VCC", V], ["GND", "GND"], ["AOUT", null]] }); fils.push({ a: "sol.AOUT", b: "mcu." + pin("A0", 34), t: "AN" }); runs.push({ a: "Capteur d'humidité du sol", court: "sol", t: "sig", L: p.dC }); }
      if (pompe) { blocs.push({ id: "flo", k: "flotteur", side: "L", titre: "Flotteur bas de la cuve", pins: [["contact 1", null], ["contact 2", "GND"]] }); fils.push({ a: "flo.contact 1", b: "mcu." + pin("D4", 33), t: "ON", lab: "fermé = eau" }); runs.push({ a: "Flotteur de la cuve", court: "flotteur", t: "sig", L: p.dP }); }
      if (esp) { blocs.push({ id: "plu", k: "pluvio", side: "L", titre: "Capteur de pluie (contact sec)", pins: [["contact 1", null], ["contact 2", "GND"]] }); fils.push({ a: "plu.contact 1", b: "mcu.GPIO 32", t: "ON", lab: "ouvert = pluie" }); runs.push({ a: "Capteur de pluie (toit, à découvert)", court: "pluie", t: "sig", L: p.dC }); }
      if (pro) { blocs.push({ id: "ds", k: "ds18", side: "L", titre: "Sonde d'air DS18B20 (à l'ombre)", pins: [["rouge", V], ["noir", "GND"], ["jaune DATA (4,7 kΩ vers 3V3)", null]] }); fils.push({ a: "ds.jaune DATA (4,7 kΩ vers 3V3)", b: "mcu.GPIO 4", t: "DATA" });
        blocs.push({ id: "deb", k: "debit", side: "L", titre: "Débitmètre YF-B5 (départ)", pins: [["rouge", "+5V"], ["noir", "GND"], ["jaune → pont 10 k / 20 k", null]] }); fils.push({ a: "deb.jaune → pont 10 k / 20 k", b: "mcu.GPIO 35", t: "DATA", lab: "impulsions" });
        runs.push({ a: "Sonde d'air + débitmètre", court: "air/débit", t: "ds", L: p.dP }); }
      // sorties
      let relaisActifBas = false;
      if (esp) {
        const nCan = nz + (pompe ? 1 : 0), mod = nCan <= 4 ? "relais4" : "relais8";
        const pins = [["VCC (optocoupleurs)", "3V3"], ["JD-VCC (bobines)", "+5V"], ["GND", "GND"]];
        for (let i = 0; i < nz; i++) { pins.push(["IN" + (i + 1) + " → vanne " + (i + 1), null]); fils.push({ a: "rel.IN" + (i + 1) + " → vanne " + (i + 1), b: "mcu.GPIO " + GPIO_Z[i], t: "ON" }); }
        if (pompe) { pins.push(["IN" + (nz + 1) + " → " + (p.source === "pompe230" ? "bobine contacteur pompe" : "pompe 12 V"), null]); fils.push({ a: "rel.IN" + (nz + 1) + " → " + (p.source === "pompe230" ? "bobine contacteur pompe" : "pompe 12 V"), b: "mcu.GPIO 13", t: "ON", lab: "pompe" }); }
        pins.push(["COM des vannes ← " + (v24 ? "24 V CA (transfo)" : "+12 V"), v24 ? null : "+12V"]);
        blocs.push({ id: "rel", k: mod, side: "R", titre: "Module " + (mod === "relais4" ? 4 : 8) + " relais", pins });
        relaisActifBas = true;
      } else if (p.source === "pompe230") { blocs.push({ id: "out", k: "ssr", side: "R", titre: "Relais statique → contacteur pompe", pins: [["entrée +", null], ["entrée −", "GND"], ["sortie 1 ← L (disj. 2 A)", "L"], ["sortie 2 → bobine A1 contacteur", null]] }); fils.push({ a: "out.entrée +", b: "mcu.D7", t: "ON" }); }
      else if (!pompe && v24) { blocs.push({ id: "out", k: "relais1", side: "R", titre: "Module 1 relais → vanne 24 V CA", pins: [["IN", null], ["VCC", "+5V"], ["GND", "GND"], ["COM ← 24 V CA (transfo)", null], ["NO → vanne", null]] }); fils.push({ a: "out.IN", b: "mcu.D7", t: "ON" }); relaisActifBas = true; }
      else { blocs.push({ id: "out", k: "mosfet", side: "R", titre: "Module MOSFET " + (pompe ? "pompe 12 V" : "électrovanne 12 V"), pins: [["SIG", null], ["GND (commande)", "GND"], ["V+ / VIN", "+12V"], ["OUT+ / OUT− → " + (pompe ? "pompe" : "vanne"), null], ["diode 1N5822 aux bornes", null]] }); fils.push({ a: "out.SIG", b: "mcu.D7", t: "ON" }); }
      if (p.source === "pompe230") { blocs.push({ id: "ct", k: "contacteur", titre: "Contacteur 25 A 2 NO bobine 230 V (pompe)" }); railAvant.push({ nom: "Disjoncteur 1P+N 10 A courbe C (pompe)", din: 1, c: "#ffe3e3" }); extra.push(["Disjoncteur 1P+N 10 A courbe C (pompe)", 1, 12, "Hager MFN710 ou équivalent", "Würth, Legallais, Rexel"]); }
      if (v24) blocs.push({ id: "tr", k: "transfo24" });
      blocs.push({ id: "buck", k: "buck", titre: "Convertisseur 12 V → 5 V" });
      if (pompe) blocs.push({ id: "po", k: p.source === "pompe230" ? "pompe230" : "pompe12" });
      if (esp || !pompe) blocs.push({ id: "va", k: v24 ? "vanne24" : "vanne12", q: nz });
      // câbles de puissance
      if (pompe) runs.push(p.source === "pompe230" ? { a: "Pompe 230 V", court: "pompe", t: "ac", L: p.dP, I: p.wpompe / 230, prot: "disjoncteur 10 A courbe C du coffret (via le contacteur)" } : { a: "Pompe 12 V", court: "pompe", t: "dc", L: p.dP, I: p.wpompe / 12, U: 12, ext: true });
      if (esp || !pompe) { const f = fil24(p.dV, nz, v24 ? 24 : 12, v24 ? 0.4 : 0.6); runs.push({ a: "Électrovannes (" + nz + ")", court: "vannes", L: p.dV, ref: "câble d'arrosage " + (nz + 1) + " conducteurs " + fr(f.S, 1) + " mm² (un commun + un fil par vanne), enterrable", note: "Chute de tension " + fr(f.ch, 1) + " % au démarrage de la vanne (≤ 10 %). Connexions enterrées dans des connecteurs à gel (type DBY).", pe: "M20" }); }
      const w12 = (p.source === "pompe12" ? p.wpompe : 0) + (!v24 && (esp || !pompe) ? 6 : 0);
      // programme
      let code;
      if (!esp) code = repl(codeDe("e_arrosage"), [["const bool RELAIS_ACTIF_BAS = false;", "const bool RELAIS_ACTIF_BAS = " + relaisActifBas + ";"]].concat(pompe ? [] : [["bool eau = digitalRead(PIN_NIVEAU) == LOW;", "bool eau = true;                               // réseau ou gravité : pas de cuve"]]));
      else { const z = GPIO_Z.slice(0, nz);
        code = repl(codeDe("e_arrosage_web"), [["const int NZ = 4;", "const int NZ = " + nz + ";"], ["const int VANNE[NZ] = {25, 26, 27, 14};", "const int VANNE[NZ] = {" + z.join(", ") + "};"], ["Prog prog = {7, 0, 0x7F, {10, 10, 10, 10}};", "Prog prog = {7, 0, 0x7F, {" + z.map(() => 10).join(", ") + "}};"],
          ["const int PIN_POMPE = 13;", "const int PIN_POMPE = " + (pompe ? 13 : -1) + ";"], ["const int PIN_SOL = 34;", "const int PIN_SOL = " + (sol ? 34 : -1) + ";"], ["bool pluie() { return digitalRead(PIN_PLUIE) == LOW; }", "bool pluie() { return digitalRead(PIN_PLUIE) == HIGH; }   // capteur à contact sec : il s'ouvre quand il pleut"]].concat(pompe ? [] : [["bool eauDispo() { return digitalRead(PIN_CUVE) == LOW; }", "bool eauDispo() { return true; }   // réseau ou gravité"]]));
        if (pro) code = repl(code, [
          ["const int SOL_ASSEZ = 60;", `const int SOL_ASSEZ = 60;
// ---------- fonctions Pro : météo, débit, alertes ----------
#include <HTTPClient.h>
#include <OneWire.h>
#include <DallasTemperature.h>
const char* NTFY_SUJET = "arrosage-maison-z3p9";   // sujet secret de l'appli ntfy
const int PIN_DS18 = 4, PIN_DEBIT = 35;            // sonde d'air à l'ombre ; débitmètre (pont 10 k / 20 k)
const float IMP_PAR_L = 396.0;                     // YF-B5 : 6,6 × débit (L/min) en Hz
OneWire ow(PIN_DS18); DallasTemperature ds(&ow);
volatile unsigned long impulsions = 0; void IRAM_ATTR compte() { impulsions++; }
float tAir = 20, tMaxHier = 20, tMaxJour = -50, debitL = 0, litresJour = 0, litresTotal = 0; unsigned long tAl[4] = {0}, tSansEau = 0, tFuite = 0;
void ntfy(int k, const String& ti, const String& m) { if (WiFi.status() != WL_CONNECTED || (tAl[k] && millis() - tAl[k] < 6UL * 3600000UL)) return; tAl[k] = millis(); HTTPClient h; h.begin((String("http://ntfy.sh/") + NTFY_SUJET).c_str()); h.addHeader("Title", ti); h.POST(m); h.end(); }
// besoin des plantes selon la chaleur de la veille : 1 à 20 °C, +10 % par degré au-dessus, -5 % par degré en dessous (borné 0,3 à 1,8)
float coefMeteo() { return constrain(1.0 + (tMaxHier > 20 ? 0.10 : 0.05) * (tMaxHier - 20), 0.3, 1.8); }`],
          ["if (prog.duree[z] > 0) { demarre(z, prog.duree[z]); return; }", "if (prog.duree[z] > 0) { demarre(z, max(1, (int)(prog.duree[z] * coefMeteo() + 0.5))); return; }"],
          ['  s += "</div>";\n  s += "<h3>Arroser maintenant</h3>', '  s += "</div>";\n  s += "<div class=\'b\'>Air " + String(tAir, 1) + " °C (maxi hier " + String(tMaxHier, 1) + " °C) · durées × " + String(coefMeteo(), 2) + "<br>Débit " + String(debitL, 1) + " L/min · aujourd\'hui " + String(litresJour, 0) + " L · total " + String(litresTotal / 1000.0, 2) + " m³</div>";\n  s += "<h3>Arroser maintenant</h3>'],
          ["pinMode(PIN_CUVE, INPUT_PULLUP); pinMode(PIN_PLUIE, INPUT_PULLUP);", "pinMode(PIN_CUVE, INPUT_PULLUP); pinMode(PIN_PLUIE, INPUT_PULLUP);\n  ds.begin(); pinMode(PIN_DEBIT, INPUT); attachInterrupt(digitalPinToInterrupt(PIN_DEBIT), compte, FALLING);"],
          ["void loop() {\n  server.handleClient();", `void loop() {
  server.handleClient();
  static unsigned long tp = 0;
  if (millis() - tp >= 10000) { float dtm = (millis() - tp) / 60000.0; tp = millis();
    noInterrupts(); unsigned long n = impulsions; impulsions = 0; interrupts();
    float l = n / IMP_PAR_L; debitL = l / dtm; litresJour += l; litresTotal += l;
    ds.requestTemperatures(); float ta = ds.getTempCByIndex(0); if (ta > -100) { tAir = ta; tMaxJour = max(tMaxJour, ta); }
    struct tm tt; static int jj = -1; if (getLocalTime(&tt, 10) && tt.tm_yday != jj) { if (jj >= 0) { if (tMaxJour > -50) tMaxHier = tMaxJour; tMaxJour = -50; litresJour = 0; } jj = tt.tm_yday; }
    if (zone >= 0 && debitL < 0.3) { if (!tSansEau) tSansEau = millis(); if (millis() - tSansEau > 90000UL) { stopTout(); note("Arrêt : rien ne coule"); ntfy(0, "Arrosage : pas d'eau", "Une zone est ouverte mais rien ne coule (pompe, cuve, vanne, filtre)."); } } else tSansEau = 0;
    if (zone < 0 && debitL > 0.5) { if (!tFuite) tFuite = millis(); if (millis() - tFuite > 180000UL) ntfy(1, "Arrosage : fuite ?", "De l'eau coule alors qu'aucune zone n'est ouverte (vanne bloquee, tuyau perce)."); } else tFuite = 0;
    if (!eauDispo()) ntfy(2, "Cuve vide", "Plus d'eau pour l'arrosage.");
  }`]]);
      }
      const conception = [
        esp ? "Une électrovanne par zone : chaque zone (potager, haie, pelouse, pots) a sa durée ; la vanne s'ouvre AVANT la pompe et la pompe s'arrête AVANT la vanne, pour éviter les coups de bélier." : "Le Nano mesure l'humidité du sol toutes les 10 s et n'arrose que sous " + 35 + " %, par courtes séquences suivies de 30 min de pause : l'eau a le temps de descendre, on ne noie pas les racines.",
        pompe ? "Flotteur bas de la cuve : la pompe ne tourne jamais à sec (une pompe qui tourne à vide chauffe et casse en quelques minutes)." : "Eau du réseau ou par gravité : pas de pompe ; un clapet anti-retour (ou disconnecteur) protège le réseau d'eau potable.",
        v24 ? "Électrovannes 24 V CA, le standard de l'arrosage (Rain Bird, Hunter) : alimentées par un transformateur de sécurité séparé, commutées par les relais. Pas de diode sur du courant alternatif." : "Électrovannes 12 V CC : une diode 1N4007 en parallèle sur chaque vanne (cathode côté +) protège les contacts des relais.",
        p.source === "pompe230" ? "Pompe 230 V commandée par un contacteur modulaire, lui-même commandé par la carte : jamais de moteur 230 V sur un relais de carte électronique." : "",
        esp ? "Module de relais à optocoupleurs, cavalier JD-VCC retiré : la partie commande est alimentée en 3,3 V par l'ESP32, les bobines en 5 V séparément. C'est la seule façon fiable de piloter ces modules avec un ESP32." : "",
        esp ? "Capteur de pluie à contact sec (le même que sur les programmateurs du commerce) : il s'ouvre quand il pleut et se referme en séchant ; le programme du jour est sauté. Pause de 48 h possible depuis le téléphone." : "",
        esp && sol ? "Capteur d'humidité capacitif : au-dessus de 60 % le programme est sauté. Il se calibre sur la page web (valeur brute à l'air sec, puis dans l'eau)." : "",
        pro ? "Météo : les durées sont multipliées selon la température maximale de la veille (+10 % par degré au-dessus de 20 °C, −5 % par degré en dessous) : moins d'eau par temps frais, plus en canicule." : "",
        pro ? "Débitmètre au départ : si une zone est ouverte et que rien ne coule pendant 90 s, tout s'arrête (cuve, pompe, filtre bouché) ; si l'eau coule alors que tout est fermé, alerte fuite." : "",
      ].filter(Boolean);
      const montage = [
        "Percer la face inférieure du coffret (plan), monter les presse-étoupes et le coffret à l'abri de la pluie directe.",
        "Clipser les éléments sur le rail dans l'ordre de l'implantation ; câbler le secteur (L marron, N bleu, PE vert-jaune) au disjoncteur 2 A puis à l'alimentation" + (v24 ? " et au transformateur 24 V" : "") + ".",
        "Régler le convertisseur à 5,1 V au multimètre AVANT de brancher la carte.",
        esp ? "Module de relais : retirer le cavalier JD-VCC ; VCC au 3,3 V de l'ESP32, JD-VCC au +5 V, GND commun." : "Câbler la sortie (" + (p.source === "pompe230" ? "relais statique vers la bobine du contacteur" : "module MOSFET, diode sur la charge") + ").",
        esp || !pompe ? "Électrovannes : un fil commun relié " + (v24 ? "au 24 V du transformateur" : "au −") + ", et un fil par vanne vers le contact NO de son relais ; connexions enterrées dans des connecteurs à gel." : "Pompe 12 V : + par le module MOSFET, diode de roue libre aux bornes de la pompe.",
        "Capteurs : flotteur au bas de la cuve (à 10 cm au-dessus de la crépine), capteur de pluie dégagé, capteur de sol enterré verticalement à la profondeur des racines (10–15 cm), câble protégé par une gaine.",
        "Téléverser le programme ; sur la page web (Confort / Pro), régler les jours, l'heure et la durée de chaque zone.",
      ];
      const essais = [["Sortie du convertisseur (carte débranchée)", "5,05 à 5,15 V"], ["Continuité de la terre (PE ↔ rail ↔ coffret)", "< 0,5 Ω"]];
      if (v24) essais.push(["Tension du transformateur à vide", "24 à 28 V CA"]);
      essais.push([esp ? "« Arroser maintenant », zone par zone, 1 min" : "Capteur de sol à l'air libre (sec)", esp ? "chaque vanne s'ouvre dans l'ordre, la pompe démarre après la vanne" : "la sortie s'active 8 s, puis pause de 30 min"]);
      if (pompe) essais.push(["Soulever le flotteur de la cuve (cuve « vide »)", "arrêt immédiat, refus de démarrer"]);
      if (esp) essais.push(["Mouiller le capteur de pluie", "« programme sauté : il pleut »"]);
      if (pro) essais.push(["Fermer le robinet en amont pendant un arrosage", "arrêt après 90 s, alerte « pas d'eau » sur le téléphone"], ["Sonde d'air dans la main", "température qui monte ; durées × plus grand le lendemain"]);
      return { blocs, fils, runs, extra, railAvant, w12, conception, montage, essais, code, biblio: esp ? (pro ? ["OneWire", "DallasTemperature (Miles Burton)"] : []) : [], horsTotal: "hors tuyaux, goutteurs et cuve",
        chaine: (r) => { const rows = [[{ t: "Secteur 230 V\nL, N, PE (30 mA)", c: "#8b5a2b" }, { t: "Disjoncteur\n2 A courbe C", c: "#8b5a2b" }, { t: "Alimentation 12 V\n" + r.alim[0].split(" (")[0].replace("Mean Well ", ""), c: "#d62828" }, { t: "Fusible " + fr(r.fus12, 2) + " A\n+12 V", c: "#d62828" }, { t: "Convertisseur 5 V\n" + (esp ? "ESP32, bobines relais" : "Nano, capteur"), c: "#f08c00" }]];
          if (v24) rows.push([{ t: "Disjoncteur 2 A\n(même départ)", c: "#8b5a2b" }, { t: "Transformateur\n230 / 24 V CA", c: "#1864ab" }, { t: "Relais\n1 par zone", c: "#c2255c" }, { t: "Électrovannes\n24 V CA × " + nz, c: "#1864ab" }]);
          if (p.source === "pompe230") rows.push([{ t: "Disjoncteur 10 A\ncourbe C", c: "#8b5a2b" }, { t: "Contacteur\nbobine ← " + (esp ? "relais" : "relais statique"), c: "#c2255c" }, { t: "Pompe 230 V\n" + p.wpompe + " W", c: "#8b5a2b" }]);
          return rows; },
        alertes: ["Eau de pluie et eau potable : deux réseaux séparés, jamais raccordés ; robinets d'eau de pluie signalés « eau non potable »."].concat(p.source === "pompe230" ? ["Travaux sur le 230 V hors tension, différentiel 30 mA en amont."] : []) };
    },
  };

  // =====================================================================================================
  // Pompe d'eau de pluie (cuve → réservoir) avec sécurités
  KITS.e_pompe_recup = {
    params: [
      { id: "niveau", label: "Niveau", type: "sel", def: "base", options: [["base", "Base — Nano, toutes les sécurités"], ["confort", "Confort — ESP32, niveau de cuve, téléphone"], ["pro", "Pro — + appoint eau de ville, protection gel"]] },
      { id: "pompe", label: "Pompe", type: "sel", def: "230", options: [["12", "12 V (batterie solaire, membrane)"], ["230", "230 V (surface ou immergée)"]] },
      { id: "wpompe", label: "Puissance de la pompe", unit: "W", type: "num", def: 600, min: 10, max: 1500 },
      { id: "debit", label: "Débitmètre", type: "sel", def: "s201", options: [["s201", "YF-S201 ½\" (≤ 30 L/min)"], ["b5", "YF-B5 ¾\" (≤ 25 L/min, eau chaude)"]] },
      { id: "cuveL", label: "Volume de la cuve", unit: "L", type: "num", def: 1000, min: 200, max: 20000, si: (p) => p.niveau !== "base" },
      { id: "cuveH", label: "Hauteur d'eau de la cuve pleine", unit: "mm", type: "num", def: 1100, min: 400, max: 3000, si: (p) => p.niveau !== "base" },
      { id: "prix", label: "Prix de l'eau (eau + assainissement)", unit: "€/m³", type: "num", def: 4.3, min: 1, max: 10, step: 0.1, si: (p) => p.niveau !== "base" },
      { id: "dP", label: "Câble coffret → pompe", unit: "m", type: "num", def: 5, min: 1, max: 50 },
      { id: "dF", label: "Câble coffret → flotteurs (cuve, réservoir)", unit: "m", type: "num", def: 8, min: 1, max: 50 },
      { id: "place", label: "Coffret : prévoir la place pour évoluer", type: "sel", def: "oui", options: [["oui", "Oui : taille du niveau Pro"], ["non", "Non : juste ce niveau"]] },
    ],
    niveaux: [["base", "Base"], ["confort", "Confort"], ["pro", "Pro"]],
    compare: [
      ["Carte", "Arduino Nano", "ESP32 (Wi-Fi)", "ESP32 (Wi-Fi)"],
      ["Sécurités", "cuve vide, réservoir plein, marche trop longue (fuite), pas de débit (désamorçage), pause 2 min", "idem", "idem + gel du local"],
      ["Cuve", "flotteur bas", "+ niveau en % et en litres (ultrasons)", "idem"],
      ["Suivi", "litres pompés (moniteur série)", "page web : m³ et euros économisés, 7 jours", "+ m³ d'eau de ville"],
      ["Cuve vide", "le réservoir attend la pluie", "alerte téléphone", "appoint automatique par l'eau de ville"],
    ],
    evolution: "Même coffret, mêmes flotteurs, même débitmètre. Base → Confort : ESP32 à la place du Nano, ajouter le capteur à ultrasons sur la cuve. Confort → Pro : électrovanne d'eau de ville avec disconnecteur, sonde de température du local.",
    build(p) {
      const esp = p.niveau !== "base", pro = p.niveau === "pro", p230 = p.pompe === "230", V = esp ? "3V3" : "+5V", pin = (n, g) => esp ? "GPIO " + g : n;
      const blocs = [], fils = [], runs = [], extra = [], railAvant = [];
      blocs.push({ id: "mcu", k: esp ? "esp32" : "nano", side: "M", titre: esp ? "ESP32 DevKit" : "Arduino Nano", pins: esp ? [["VIN (5 V)", "+5V"], ["GND", "GND"], ["3V3 (sortie)", "3V3"]] : [["5V", "+5V"], ["GND", "GND"]] });
      blocs.push({ id: "deb", k: "debit", side: "L", titre: "Débitmètre " + (p.debit === "b5" ? "YF-B5" : "YF-S201"), pins: [["rouge", "+5V"], ["noir", "GND"], [esp ? "jaune → pont 10 k / 20 k" : "jaune", null]] }); fils.push({ a: "deb." + (esp ? "jaune → pont 10 k / 20 k" : "jaune"), b: "mcu." + pin("D2", 27), t: "DATA", lab: "impulsions" });
      [["fc", "Flotteur bas de la cuve", "D4", 33, "fermé = eau"], ["fb", "Flotteur bas du réservoir", "D5", 32, "ouvert = pomper"], ["fh", "Flotteur haut du réservoir", "D6", 25, "fermé = plein"]].forEach(([id, t, n, g, lab]) => { blocs.push({ id, k: "flotteur", side: "L", titre: t, pins: [["contact 1", null], ["contact 2", "GND"]] }); fils.push({ a: id + ".contact 1", b: "mcu." + pin(n, g), t: "ON", lab }); });
      blocs.push({ id: "bt", k: "bouton", side: "L", titre: "Bouton (marche forcée / acquitter)", pins: [["contact 1", null], ["contact 2", "GND"]] }); fils.push({ a: "bt.contact 1", b: "mcu." + pin("D8", 14), t: "ON" });
      if (esp) { blocs.push({ id: "us", k: "jsn", side: "L", titre: "Ultrasons JSN-SR04T (cuve)", pins: [["5V", "+5V"], ["GND", "GND"], ["TRIG", null], ["ECHO → pont 10 k / 20 k", null]] }); fils.push({ a: "us.TRIG", b: "mcu.GPIO 18", t: "ON" }, { a: "us.ECHO → pont 10 k / 20 k", b: "mcu.GPIO 19", t: "DATA" }); }
      if (pro) { blocs.push({ id: "ds", k: "ds18", side: "L", titre: "Sonde DS18B20 (local de la pompe)", pins: [["rouge", V], ["noir", "GND"], ["jaune DATA (4,7 kΩ vers 3V3)", null]] }); fils.push({ a: "ds.jaune DATA (4,7 kΩ vers 3V3)", b: "mcu.GPIO 4", t: "DATA" }); }
      if (p230) { blocs.push({ id: "out", k: "ssr", side: "R", titre: "Relais statique → contacteur pompe", pins: [["entrée +", null], ["entrée −", "GND"], ["sortie 1 ← L (disj. 2 A)", "L"], ["sortie 2 → bobine A1 contacteur", null]] }); fils.push({ a: "out.entrée +", b: "mcu." + pin("D7", 26), t: "ON", lab: "pompe" });
        blocs.push({ id: "ct", k: "contacteur", titre: "Contacteur 25 A 2 NO bobine 230 V (pompe)" }); railAvant.push({ nom: "Disjoncteur 1P+N " + (p.wpompe > 1100 ? 16 : 10) + " A courbe C (pompe)", din: 1, c: "#ffe3e3" }); extra.push(["Disjoncteur 1P+N " + (p.wpompe > 1100 ? 16 : 10) + " A courbe C (pompe)", 1, 12, "Hager MFN7" + (p.wpompe > 1100 ? 16 : 10) + " ou équivalent", "Würth, Legallais, Rexel"]); }
      else { blocs.push({ id: "out", k: "mosfet", side: "R", titre: "Module MOSFET pompe 12 V", pins: [["SIG", null], ["GND (commande)", "GND"], ["V+ / VIN", "+12V"], ["OUT+ / OUT− → pompe", null], ["diode 1N5822 aux bornes", null]] }); fils.push({ a: "out.SIG", b: "mcu." + pin("D7", 26), t: "ON", lab: "pompe" }); }
      blocs.push({ id: "led", k: "led", side: "R", titre: "Voyant (marche / défaut)", pins: [["anode (220 Ω en série)", null], ["cathode", "GND"]] }); fils.push({ a: "led.anode (220 Ω en série)", b: "mcu." + pin("D13", 13), t: "ON" });
      if (pro) { blocs.push({ id: "vv", k: "mosfet", side: "R", titre: "Module MOSFET électrovanne eau de ville", pins: [["SIG", null], ["GND (commande)", "GND"], ["V+ / VIN", "+12V"], ["OUT → électrovanne 12 V NF", null], ["diode 1N4007 aux bornes", null]] }); fils.push({ a: "vv.SIG", b: "mcu.GPIO 23", t: "ON", lab: "eau de ville" });
        blocs.push({ id: "ev", k: "vanne12", titre: "Électrovanne 12 V NF (appoint eau de ville)" });
        extra.push(["Disconnecteur BA (ou surverse avec rupture de charge AB) sur l'arrivée d'eau de ville", 1, 120, "disconnecteur à zone de pression réduite contrôlable", "négoces plomberie"]); }
      blocs.push({ id: "buck", k: "buck", titre: "Convertisseur 12 V → 5 V" }, { id: "po", k: p230 ? "pompe230" : "pompe12" });
      runs.push(p230 ? { a: "Pompe 230 V", court: "pompe", t: "ac", L: p.dP, I: p.wpompe / 230, prot: "disjoncteur " + (p.wpompe > 1100 ? 16 : 10) + " A courbe C du coffret (via le contacteur)" } : { a: "Pompe 12 V", court: "pompe", t: "dc", L: p.dP, I: p.wpompe / 12, U: 12, ext: true });
      runs.push({ a: "Flotteurs (cuve + réservoir) et débitmètre", court: "flotteurs", t: "sig", L: p.dF });
      if (esp) runs.push({ a: "Capteur à ultrasons (couvercle de la cuve)", court: "ultrasons", t: "sig", L: p.dF });
      if (pro) runs.push({ a: "Électrovanne d'eau de ville", court: "vanne", t: "dc", L: p.dP, I: 0.6, U: 12, ext: true });
      extra.push(["Résistances 220 Ω" + (esp ? ", 10 kΩ et 20 kΩ (ponts)" : "") + ", diode 1N5822" + (pro ? ", 4,7 kΩ" : ""), 1, 1, "assortiment", "RS, Conrad"], ["Crépine flottante (aspiration sous la surface, eau la plus propre) + clapet anti-retour", 1, 25, "crépine flottante Ø 25", "jardineries, négoces"]);
      let code = esp ? CODE_RECUP_ESP.replace("#define PRO 0", "#define PRO " + (pro ? 1 : 0)).replace("const int CUVE_LITRES = 1000, CUVE_HAUTEUR_MM = 1100,", "const int CUVE_LITRES = " + Math.round(p.cuveL) + ", CUVE_HAUTEUR_MM = " + Math.round(p.cuveH) + ",").replace("const float PRIX_EAU_M3 = 4.3;", "const float PRIX_EAU_M3 = " + Number(p.prix).toFixed(2) + ";")
        : repl(codeDe("e_pompe_recup"), [["const bool RELAIS_ACTIF_BAS = true;", "const bool RELAIS_ACTIF_BAS = false;   // module MOSFET ou relais statique : actif à l'état haut"]]);
      code = code.replace("const float IMP_PAR_L = 450.0;", "const float IMP_PAR_L = " + (p.debit === "b5" ? "396.0" : "450.0") + ";");
      const conception = [
        "Cinq sécurités : cuve vide (flotteur), réservoir plein (flotteur haut), marche trop longue (15 min : fuite ou flotteur bloqué), pas de débit après 30 s (pompe désamorcée, crépine bouchée), pause de 2 min entre deux démarrages (le moteur ne fait pas de court-cycle).",
        "Deux flotteurs sur le réservoir (bas et haut) : la pompe démarre au niveau bas et s'arrête au niveau haut ; elle ne fait pas du marche/arrêt toutes les minutes.",
        p230 ? "Pompe 230 V commandée par un contacteur modulaire (lui-même commandé par un relais statique) et protégée par son propre disjoncteur : jamais de moteur sur un relais de carte." : "Pompe 12 V par un module MOSFET, diode de roue libre aux bornes du moteur.",
        "Défaut : la pompe reste arrêtée et le voyant clignote jusqu'à l'acquittement par le bouton (on ne relance pas une pompe désamorcée en boucle).",
        "Crépine flottante : la pompe aspire sous la surface, là où l'eau est la plus propre (ni le dépôt du fond, ni le pollen de surface).",
      ];
      if (esp) conception.push("Niveau de la cuve par ultrasons (capteur étanche JSN-SR04T sous le couvercle) : pourcentage, litres restants, alerte sous 10 %. Le flotteur bas reste la sécurité principale.", "Compteur : m³ d'eau de pluie utilisés et euros économisés au prix de l'eau de la commune.");
      if (pro) conception.push("Appoint eau de ville : quand la cuve est vide et le réservoir bas, une électrovanne remplit le réservoir avec l'eau du réseau, jusqu'au flotteur haut ou au retour de la pluie. Un disconnecteur (ou une surverse avec rupture de charge) est obligatoire : l'eau de pluie ne doit jamais pouvoir remonter dans le réseau.", "Protection gel : sous 2 °C dans le local, la pompe ne démarre plus et une alerte demande de protéger ou vidanger la pompe.");
      const montage = [
        "Percer la face inférieure du coffret selon le plan, monter les presse-étoupes ; coffret au sec, au-dessus du niveau de la cuve.",
        "Rail : disjoncteurs, alimentation, fusible, " + (p230 ? "relais statique et contacteur, " : "") + "carte, modules et bornes de départ (implantation).",
        "Câbler le secteur ; régler le convertisseur à 5,1 V au multimètre avant de brancher la carte.",
        "Flotteurs : un fil au GND commun, l'autre à son entrée. Flotteur bas de cuve 10 cm au-dessus de la crépine ; flotteurs bas et haut du réservoir écartés d'au moins 20 cm.",
        "Débitmètre sur le refoulement, flèche dans le sens de l'eau, 10 cm de tuyau droit avant et après." + (esp ? " Ponts 10 kΩ / 20 kΩ sur les sorties du débitmètre et de l'écho (signaux 5 V vers l'ESP32 en 3,3 V)." : ""),
        p230 ? "Pompe 230 V : contacteur → pompe en H07RN-F 3G" + (p.wpompe > 1100 ? "2,5" : "1,5") + ", terre de la pompe raccordée. Bobine du contacteur (A1) par le relais statique, A2 au neutre." : "Pompe 12 V : module MOSFET, diode 1N5822 aux bornes de la pompe.",
        "Téléverser le programme, puis étalonner le débitmètre avec un seau de 10 L (IMP_PAR_L = impulsions comptées / 10).",
      ];
      const essais = [["Sortie du convertisseur (carte débranchée)", "5,05 à 5,15 V"], ["Continuité de la terre", "< 0,5 Ω"], ["Réservoir « bas » (flotteur bas ouvert), cuve pleine", "la pompe démarre"], ["Lever le flotteur haut du réservoir", "arrêt immédiat"], ["Lever le flotteur bas de la cuve pendant la marche", "arrêt « cuve vide »"], ["Fermer la vanne du refoulement pendant la marche", "défaut « pas de débit » au bout de 30 s, voyant clignotant"], ["Appui sur le bouton", "acquitte le défaut ; à l'arrêt : marche forcée 2 min"]];
      if (esp) essais.push(["Niveau de cuve affiché (page web)", "± 5 % du niveau mesuré à la règle"]);
      if (pro) essais.push(["Cuve « vide » et réservoir bas", "l'électrovanne d'eau de ville s'ouvre jusqu'au flotteur haut"], ["Sonde du local dans un verre d'eau glacée", "pompe bloquée, alerte gel"]);
      return { blocs, fils, runs, extra, railAvant, w12: (p230 ? 0 : p.wpompe) + (pro ? 8 : 0), conception, montage, essais, code, biblio: pro ? ["OneWire", "DallasTemperature (Miles Burton)"] : esp ? ["OneWire", "DallasTemperature (Miles Burton)"] : [], horsTotal: "hors cuve, réservoir et plomberie",
        chaine: (r) => { const rows = [[{ t: "Secteur 230 V\nL, N, PE (30 mA)", c: "#8b5a2b" }, { t: "Disjoncteur\n2 A courbe C", c: "#8b5a2b" }, { t: "Alimentation 12 V\n" + r.alim[0].split(" (")[0].replace("Mean Well ", ""), c: "#d62828" }, { t: "Fusible " + fr(r.fus12, 2) + " A\n+12 V", c: "#d62828" }].concat(p230 ? [] : [{ t: "Module MOSFET\npompe " + p.wpompe + " W", c: "#d62828" }]).concat([{ t: "Convertisseur 5 V\n" + (esp ? "ESP32, capteurs" : "Nano, débitmètre"), c: "#f08c00" }])];
          if (p230) rows.push([{ t: "Disjoncteur " + (p.wpompe > 1100 ? 16 : 10) + " A\ncourbe C", c: "#8b5a2b" }, { t: "Contacteur 25 A\nbobine ← relais statique", c: "#c2255c" }, { t: "Pompe 230 V\n" + p.wpompe + " W", c: "#8b5a2b" }]);
          return rows; },
        alertes: ["Réseau d'eau de pluie séparé et signalé « eau non potable » ; déclaration en mairie si l'eau de pluie part ensuite à l'égout (WC, lave-linge)."].concat(p230 ? ["Travaux sur le 230 V hors tension, différentiel 30 mA en amont, pompe raccordée à la terre."] : []) };
    },
  };
  // =====================================================================================================
  // Batterie solaire : coupure basse tension + surplus (Base), moniteur d'état de charge + délestage (Confort), 2 étages + alertes (Pro)
  KITS.e_delestage = {
    params: [
      { id: "niveau", label: "Niveau", type: "sel", def: "confort", options: [["base", "Base — Nano, à la tension"], ["confort", "Confort — ESP32, état de charge mesuré, écran, page web"], ["pro", "Pro — + 2 étages de délestage, alertes"]] },
      { id: "techno", label: "Batterie", type: "sel", def: "lifepo4", options: [["lifepo4", "LiFePO4 (lithium fer phosphate)"], ["plomb", "Plomb / AGM / gel"]] },
      { id: "U", label: "Tension du parc", type: "sel", def: "12", options: [["12", "12 V"], ["24", "24 V"]] },
      { id: "ah", label: "Capacité", unit: "Ah", type: "num", def: 100, min: 7, max: 1000 },
      { id: "iCh", label: "Courant des appareils coupés en batterie basse", unit: "A", type: "num", def: 15, min: 1, max: 60 },
      { id: "iCh2", label: "Courant des appareils « non essentiels » (2e étage)", unit: "A", type: "num", def: 8, min: 1, max: 60, si: (p) => p.niveau === "pro" },
      { id: "iSu", label: "Courant de la charge de surplus", unit: "A", type: "num", def: 10, min: 1, max: 60 },
      { id: "iMax", label: "Courant maxi dans la batterie (charge ou décharge)", unit: "A", type: "num", def: 50, min: 10, max: 200, si: (p) => p.niveau !== "base" },
      { id: "dB", label: "Distance coffret → batterie / appareils", unit: "m", type: "num", def: 2, min: 0.5, max: 20, step: 0.5 },
      { id: "place", label: "Coffret : prévoir la place pour évoluer", type: "sel", def: "oui", options: [["oui", "Oui : taille du niveau Pro"], ["non", "Non : juste ce niveau"]] },
    ],
    niveaux: [["base", "Base"], ["confort", "Confort"], ["pro", "Pro"]],
    compare: [
      ["Carte", "Arduino Nano", "ESP32 (Wi-Fi) + écran", "ESP32 (Wi-Fi) + écran"],
      ["Mesure", "tension seule (pont diviseur, référence 1,1 V)", "tension + courant (shunt) → état de charge en %", "idem"],
      ["Coupure des appareils", "sous une tension (confirmée 10 s)", "sous 15 % d'état de charge (tension en secours)", "2 étages : non essentiels à 40 %, essentiels à 15 %"],
      ["Surplus", "au-dessus d'une tension pendant 1 min", "batterie pleine ET courant de charge positif", "idem"],
      ["Suivi", "voyant", "écran + page web : %, A, W, autonomie, Ah sur 24 h", "+ alertes téléphone"],
    ],
    evolution: "Même coffret, mêmes relais de puissance. Base → Confort : ESP32 à la place du Nano, ajouter l'INA226 et le shunt sur le − de la batterie. Confort → Pro : un relais de plus pour le 2e étage.",
    build(p) {
      const esp = p.niveau !== "base", pro = p.niveau === "pro", U = Number(p.U), k = U / 12, lfp = p.techno === "lifepo4";
      const blocs = [], fils = [], runs = [], extra = [], V = esp ? "3V3" : "+5V", pin = (n, g) => esp ? "GPIO " + g : n;
      const gros = Math.max(p.iCh, p.iSu, pro ? p.iCh2 : 0) > 8 || U === 24, actifBas = !gros;
      blocs.push({ id: "mcu", k: esp ? "esp32" : "nano", side: "M", titre: esp ? "ESP32 DevKit" : "Arduino Nano", pins: esp ? [["VIN (5 V)", "+5V"], ["GND", "GND"], ["3V3 (sortie)", "3V3"]] : [["5V", "+5V"], ["GND", "GND"]] });
      if (esp) { blocs.push({ id: "ina", k: "ina226", side: "L", titre: "INA226 + shunt (sur le − batterie)", pins: [["VCC", "3V3"], ["GND", "GND"], ["SDA", null], ["SCL", null], ["IN+ / IN− → vis du shunt", null], ["VBUS ← + batterie (fusible 2 A)", null]] }); fils.push({ a: "ina.SDA", b: "mcu.GPIO 21", t: "I2C" }, { a: "ina.SCL", b: "mcu.GPIO 22", t: "I2C" }); }
      else { blocs.push({ id: "pont", titre: "Pont diviseur 100 k / " + (U === 24 ? "3,3 k" : "6,8 k") + " + 100 nF", side: "L", pins: [["haut ← + batterie (fusible 2 A)", null], ["milieu", null], ["bas", "GND"]] }); fils.push({ a: "pont.milieu", b: "mcu.A0", t: "AN", lab: "référence 1,1 V" }); }
      const sorties = [["ch", "Appareils (coupés en batterie basse)", pin("D7", 25), p.iCh], ["su", "Charge de surplus", pin("D8", 26), p.iSu]].concat(pro ? [["ch2", "Appareils non essentiels (2e étage)", "GPIO 27", p.iCh2]] : []);
      if (gros) sorties.forEach(([id, t, g, I]) => { blocs.push({ id, k: "mosfet", side: "R", titre: "MOSFET + relais 40 A : " + { ch: "appareils", su: "surplus", ch2: "non essentiels" }[id], pins: [["SIG", null], ["GND (commande)", "GND"], ["V+ ← + batterie", "+12V"], ["OUT → bobine du relais 40 A (diode)", null]] }); fils.push({ a: id + ".SIG", b: "mcu." + g, t: "ON" }); blocs.push({ id: id + "r", k: "relaisAuto", titre: "Relais 40 A " + (U === 24 ? "bobine 24 V " : "") + "— " + t.toLowerCase() }); });
      else { const pins = [["VCC", "+5V"], ["GND", "GND"]]; sorties.forEach(([id, t], i) => { pins.push(["IN" + (i + 1) + " → " + t.split(" (")[0].toLowerCase(), null]); }); blocs.push({ id: "rel", k: sorties.length > 2 ? "relais4" : "relais1", q: sorties.length > 2 ? 1 : 2, side: "R", titre: "Relais 10 A (" + sorties.length + " voies)", pins }); sorties.forEach(([id, t, g], i) => fils.push({ a: "rel.IN" + (i + 1) + " → " + t.split(" (")[0].toLowerCase(), b: "mcu." + g, t: "ON" })); }
      if (esp) { blocs.push({ id: "oled", k: "oled", side: "R", titre: "Écran OLED I2C", pins: [["VCC", "3V3"], ["GND", "GND"], ["SDA", null], ["SCL", null]] }); fils.push({ a: "oled.SDA", b: "mcu.GPIO 21", t: "I2C" }, { a: "oled.SCL", b: "mcu.GPIO 22", t: "I2C" });
        blocs.push({ id: "bz", k: "buzzer", side: "R", titre: "Buzzer (alarme)", pins: [["+", null], ["−", "GND"]] }); fils.push({ a: "bz.+", b: "mcu.GPIO 4", t: "ON" }); }
      else { blocs.push({ id: "led", k: "led", side: "R", titre: "Voyant", pins: [["anode (330 Ω)", null], ["cathode", "GND"]] }); fils.push({ a: "led.anode (330 Ω)", b: "mcu.D13", t: "ON" }); }
      blocs.push({ id: "buck", k: "buck", titre: "Convertisseur " + U + " V → 5 V" });
      sorties.forEach(([id, t, g, I]) => runs.push({ a: t, court: id === "su" ? "surplus" : id === "ch2" ? "non essent." : "appareils", t: "dc", L: p.dB, I, U, ext: false }));
      runs.push({ a: "Batterie → coffret (puissance, " + Math.round(p.iCh + p.iSu + (pro ? p.iCh2 : 0)) + " A maxi)", court: "batterie", t: "dc", L: p.dB, I: p.iCh + p.iSu + (pro ? p.iCh2 : 0), U, ext: false });
      if (esp) runs.push({ a: "Shunt (sur le − batterie) → INA226", court: "shunt", L: p.dB, ref: "paire torsadée 2 × 0,5 mm² (mesure) + fil 0,5 mm² vers le + (VBUS)", note: "Mesure aux deux petites vis du shunt, jamais sur les gros câbles : sinon l'erreur dépasse 10 %." });
      extra.push(["Fusible de batterie ANL / MEGA " + fusible(p.iCh + p.iSu + (pro ? p.iCh2 : 0)) + " A + porte-fusible, au plus près du + batterie", 1, 15, "porte-fusible ANL", "Würth, centres auto"], ["Fusibles de départ (un par circuit) + porte-fusibles lames", sorties.length, 3, "porte-fusible lame auto", "Würth, centres auto"]);
      if (esp) extra.push(["Shunt " + (p.iMax > 50 ? 100 : 50) + " A / 75 mV", 1, p.iMax > 50 ? 15 : 9, "shunt FL-2 " + (p.iMax > 50 ? 100 : 50) + " A", "Conrad, Amazon"]);
      // seuils
      const T = lfp ? { coupe: 12.0, rep: 12.9, son: 13.8, soff: 13.2, plein: 14.0, al: 12.0, rend: 0.98 } : { coupe: 11.8, rep: 12.6, son: 14.0, soff: 12.8, plein: 14.2, al: 11.9, rend: 0.85 };
      const f2 = (x) => (x * k).toFixed(1);
      let code;
      if (!esp) code = repl(codeDe("e_delestage"), [["const float R1 = 100000.0, R2 = 6800.0;", "const float R1 = 100000.0, R2 = " + (U === 24 ? "3300.0" : "6800.0") + ";"], ["const bool RELAIS_ACTIF_BAS = true;", "const bool RELAIS_ACTIF_BAS = " + actifBas + ";"],
        ["const float V_COUPE = 12.0;", "const float V_COUPE = " + f2(T.coupe) + ";"], ["const float V_REPRISE = 12.9;", "const float V_REPRISE = " + f2(T.rep) + ";"], ["const float V_SURPLUS_ON = 13.8;", "const float V_SURPLUS_ON = " + f2(T.son) + ";"], ["const float V_SURPLUS_OFF = 13.2;", "const float V_SURPLUS_OFF = " + f2(T.soff) + ";"]]);
      else { const sh = p.iMax > 50 ? 100 : 50;
        code = repl(codeDe("e_moniteur_batterie"), [["const float CAPA_AH = 100.0;", "const float CAPA_AH = " + Number(p.ah).toFixed(1) + ";"], ["const float SHUNT_OHM = 0.0015;", "const float SHUNT_OHM = " + (0.075 / sh).toFixed(5) + ";"], ["const float I_MAX = 50.0;", "const float I_MAX = " + sh + ".0;"],
          ["const float V_PLEINE = 14.0;", "const float V_PLEINE = " + f2(T.plein) + ";"], ["const float V_ALARME = 12.0;", "const float V_ALARME = " + f2(T.al) + ";"], ["const float RENDEMENT = 0.98;", "const float RENDEMENT = " + T.rend + ";"],
          ["const int PIN_BUZ = 4;              // buzzer actif (alarme)", `const int PIN_BUZ = 4;              // buzzer actif (alarme)
// ---------- délestage : décidé sur l'état de charge, la tension sert de secours ----------
// (la tension d'une LiFePO4 bouge à peine entre 20 et 90 % : seul le comptage des Ah dit vraiment où on en est)
#define PRO ${pro ? 1 : 0}
#include <HTTPClient.h>
const int PIN_CHARGES = 25, PIN_SURPLUS = 26, PIN_CHARGES2 = 27;   // vers les relais de puissance
const bool RELAIS_ACTIF_BAS = ${actifBas};
const float SOC_COUPE = 15, SOC_REPRISE = 30;          // appareils : coupés sous 15 %, rallumés au-dessus de 30 %
const float SOC_COUPE2 = 40, SOC_REPRISE2 = 55;        // Pro : appareils non essentiels coupés plus tôt
const float SOC_SURPLUS = 98, SOC_SURPLUS_FIN = 92;     // surplus : batterie pleine et le soleil donne encore
const char* NTFY_SUJET = "batterie-maison-k8v1";
bool charges = true, charges2 = true, surplus = false; unsigned long tSurplusOff = 0, tAl[4] = {0};
void relais(int pin, bool on) { digitalWrite(pin, (on ^ RELAIS_ACTIF_BAS) ? HIGH : LOW); }
void ntfy(int k, const String& ti, const String& m) { if (WiFi.status() != WL_CONNECTED || (tAl[k] && millis() - tAl[k] < 6UL * 3600000UL)) return; tAl[k] = millis(); HTTPClient h; h.begin((String("http://ntfy.sh/") + NTFY_SUJET).c_str()); h.addHeader("Title", ti); h.POST(m); h.end(); }`],
          ["  ah = constrain(ah, (float)0.0, CAPA_AH);", `  ah = constrain(ah, (float)0.0, CAPA_AH);
  { float s = ah / CAPA_AH * 100.0; bool vBas = V > 5 && V < V_ALARME - 0.2;
    if (charges && (s < SOC_COUPE || vBas)) { charges = false; surplus = false; relais(PIN_CHARGES, false); relais(PIN_SURPLUS, false); }
    else if (!charges && s > SOC_REPRISE && V > V_ALARME) { charges = true; relais(PIN_CHARGES, true); }
    if (!surplus && charges && s >= SOC_SURPLUS && I > 0.5 && t - tSurplusOff > 300000UL) { surplus = true; relais(PIN_SURPLUS, true); }
    else if (surplus && (s < SOC_SURPLUS_FIN || I < -1.0)) { surplus = false; tSurplusOff = t; relais(PIN_SURPLUS, false); }
#if PRO
    if (charges2 && (s < SOC_COUPE2 || vBas)) { charges2 = false; relais(PIN_CHARGES2, false); ntfy(1, "Batterie a " + String((int)s) + " %", "Appareils non essentiels coupes pour garder l'essentiel."); }
    else if (!charges2 && s > SOC_REPRISE2) { charges2 = true; relais(PIN_CHARGES2, true); }
    if (!charges) ntfy(0, "Batterie vide", "Tous les appareils sont coupes jusqu'a la recharge (" + String(V, 2) + " V).");
    if (V > V_PLEINE + 0.8) ntfy(2, "Surtension batterie", String(V, 2) + " V : verifier le regulateur de charge.");
#endif
  }`],
          ["  pinMode(PIN_BUZ, OUTPUT);", "  pinMode(PIN_BUZ, OUTPUT);\n  pinMode(PIN_CHARGES, OUTPUT); pinMode(PIN_SURPLUS, OUTPUT); pinMode(PIN_CHARGES2, OUTPUT);\n  relais(PIN_CHARGES, true); relais(PIN_SURPLUS, false); relais(PIN_CHARGES2, true);"],
          [`+ autonomie() + "</div>";`, `+ autonomie() + "</div>";\n  s += "<div class='b'>Appareils : <b>" + String(charges ? "alimentés" : "COUPÉS") + "</b> · surplus : <b>" + String(surplus ? "en marche" : "arrêt") + "</b>" + String(PRO ? (charges2 ? " · non essentiels : alimentés" : " · non essentiels : COUPÉS") : "") + "</div>";`]]); }
      const conception = [
        esp ? "Mesure du courant par un shunt sur le − de la batterie : tout ce qui entre (panneaux) et sort (appareils) y passe ; l'ESP32 compte les ampères-heures et connaît l'état de charge réel. La tension d'une LiFePO4 reste presque plate entre 20 et 90 % : décider à la tension seule, c'est couper trop tôt ou trop tard." : "Mesure de tension avec la référence interne 1,1 V du Nano (stable même si le 5 V varie) et 32 lectures moyennées ; coupure confirmée pendant 10 s pour ignorer les appels de courant (démarrage d'un moteur).",
        "Hystérésis partout : les appareils coupés ne se rallument qu'après une vraie recharge (" + (esp ? "30 %" : fr(T.rep * k, 1) + " V") + "), le surplus a 5 min de pause entre deux allumages : pas de claquements de relais.",
        "Surplus : quand la batterie est pleine et que les panneaux produisent encore, une charge utile s'allume (pompe de remplissage, chauffe-eau 12 V, recharge d'outils) au lieu que le régulateur jette l'énergie.",
        gros ? "Courants forts : chaque sortie passe par un relais de puissance 40 A (type automobile) commandé par un module MOSFET ; les relais de carte (10 A) ne tiendraient pas." : "Courants modestes (≤ 8 A) : relais 10 A de carte, suffisants.",
        "Fusible de batterie (ANL / MEGA) au plus près de la borne + : en cas de court-circuit, une batterie de " + p.ah + " Ah peut débiter plusieurs centaines d'ampères ; un fusible par départ derrière.",
        "Seuils " + (lfp ? "LiFePO4" : "plomb / AGM") + " en " + U + " V : coupure " + fr(T.coupe * k, 1) + " V, reprise " + fr(T.rep * k, 1) + " V, surplus au-dessus de " + fr(T.son * k, 1) + " V.",
      ];
      if (pro) conception.push("Deux étages : à 40 % les appareils non essentiels (congélateur d'appoint, déshumidificateur, chargeurs) sont coupés pour garder la lumière, la pompe d'eau et le frigo jusqu'à 15 %.");
      const montage = [
        "Poser le fusible ANL / MEGA au plus près du + de la batterie, puis le porte-fusible sectionneur 2 A qui alimente le coffret.",
        esp ? "Shunt sur le câble − de la batterie, AVANT toute dérivation (le − des panneaux et des appareils doit passer par le shunt). Retirer la résistance R100 soudée sur le module INA226." : "Pont diviseur soudé au plus près de la carte (100 kΩ côté batterie, " + (U === 24 ? "3,3" : "6,8") + " kΩ côté GND, 100 nF en parallèle).",
        "Régler le convertisseur à 5,1 V au multimètre avant de brancher la carte.",
        gros ? "Relais 40 A : contact 30 au + (après le fusible de départ), 87 vers les appareils ; bobine 85/86 par le module MOSFET, diode 1N4007 sur la bobine." : "Module de relais : COM au + (après le fusible de départ), NO vers les appareils.",
        "Sections des câbles de puissance selon le tableau ; cosses serties, gaine thermorétractable, câbles fixés (pas de cosse qui tourne).",
        esp ? "Téléverser, puis à la première charge complète appuyer sur « batterie pleine » (recalage à 100 %)." : "Téléverser, puis mesurer la tension au multimètre et corriger CAL dans le programme si l'écart dépasse 0,05 V.",
      ];
      const essais = [["Tension mesurée par le montage vs multimètre", "± 0,05 V (corriger CAL" + (esp ? " ou le shunt" : "") + ")"], ["Alimentation de labo (ou batterie déchargée) sous le seuil de coupure", "appareils coupés après 10 s, voyant / alarme"], ["Remonter au-dessus du seuil de reprise", "appareils rallumés"]];
      if (esp) essais.push(["Charger 5 A (lampe, chargeur) : courant affiché", "± 0,2 A, signe − en décharge (sinon SENS = −1)"], ["Batterie pleine avec soleil", "surplus allumé, coupé si le courant devient négatif"]);
      if (pro) essais.push(["État de charge sous 40 %", "non essentiels coupés, alerte sur le téléphone"]);
      return { batterie: U, blocs, fils, runs, extra, railAvant: [], w12: 0, conception, montage, essais, code, horsTotal: "hors batterie, panneaux et régulateur",
        biblio: esp ? ["INA226 (Rob Tillaart)", "Adafruit SSD1306", "Adafruit GFX Library"] : [],
        chaine: () => [[{ t: "Batterie " + U + " V\n" + p.ah + " Ah " + (lfp ? "LiFePO4" : "plomb"), c: "#d62828" }, { t: "Fusible ANL\n" + fusible(p.iCh + p.iSu + (pro ? p.iCh2 : 0)) + " A", c: "#d62828" }, { t: "Porte-fusible 2 A\n(coffret)", c: "#d62828" }, { t: "Convertisseur 5 V\n" + (esp ? "ESP32, INA226, écran" : "Nano"), c: "#f08c00" }],
          [{ t: "+ batterie\n(après fusible ANL)", c: "#d62828" }].concat(sorties.map(([id, t, g, I]) => ({ t: (gros ? "Relais 40 A" : "Relais 10 A") + "\n" + t.split(" (")[0].toLowerCase() + " " + I + " A", c: "#c2255c" })))],
        alertes: ["Une batterie peut débiter des centaines d'ampères : outils isolés, bijoux retirés, fusible ANL posé AVANT de raccorder le reste." + (lfp ? " LiFePO4 : la batterie doit avoir son propre BMS ; ce montage s'ajoute, il ne le remplace pas." : "")] };
    },
  };
  KITS.e_moniteur_batterie = Object.assign({}, KITS.e_delestage, { params: KITS.e_delestage.params.map((d) => d.id === "niveau" ? Object.assign({}, d, { def: "confort" }) : d) });

  // =====================================================================================================
  // Porte de poulailler : Base (lumière, Nano), Confort (heures du soleil calculées, ESP32, téléphone), Pro (+ éclairage d'hiver, batterie, alertes)
  KITS.e_porte_poulailler = {
    params: [
      { id: "niveau", label: "Niveau", type: "sel", def: "confort", options: [["base", "Base — Nano, à la lumière du jour"], ["confort", "Confort — ESP32, horaires du soleil, téléphone"], ["pro", "Pro — + éclairage d'hiver, surveillance batterie, alertes"]] },
      { id: "alim", label: "Alimentation", type: "sel", def: "solaire", options: [["solaire", "Panneau solaire + batterie (poulailler isolé)"], ["secteur", "Secteur (prise à proximité)"]] },
      { id: "lat", label: "Latitude du poulailler", unit: "°", type: "num", def: 44.9, min: 41, max: 51.5, step: 0.1, si: (p) => p.niveau !== "base" },
      { id: "lon", label: "Longitude", unit: "°", type: "num", def: 4.4, min: -5, max: 9.6, step: 0.1, si: (p) => p.niveau !== "base" },
      { id: "dM", label: "Câble coffret → moteur et fins de course", unit: "m", type: "num", def: 1, min: 0.3, max: 10, step: 0.1 },
      { id: "wLum", label: "Éclairage d'hiver (ruban LED)", unit: "W", type: "num", def: 4, min: 1, max: 15, si: (p) => p.niveau === "pro" },
      { id: "auto", label: "Autonomie sans soleil", unit: "jours", type: "num", def: 5, min: 2, max: 10, si: (p) => p.alim === "solaire" },
    ],
    niveaux: [["base", "Base"], ["confort", "Confort"], ["pro", "Pro"]],
    compare: [
      ["Carte", "Arduino Nano", "ESP32 (Wi-Fi)", "ESP32 (Wi-Fi)"],
      ["Quand ouvrir / fermer", "lumière stable 10 min (photorésistance)", "lever / coucher du soleil calculés, jamais avant 7 h", "idem"],
      ["Commande", "automatique", "+ téléphone : ouvrir, fermer, manuel / auto, journal", "idem"],
      ["Sécurités", "fins de course, moteur coupé après 15 s", "idem, porte « bloquée » signalée", "+ alerte téléphone si la porte n'a pas fermé"],
      ["En plus", "—", "—", "éclairage d'hiver progressif (14 h de jour), batterie surveillée"],
    ],
    evolution: "Même moteur, même pont en H, mêmes fins de course. Base → Confort : ESP32 à la place du Nano (la photorésistance n'est plus utile). Confort → Pro : ruban LED et son module MOSFET, pont diviseur de mesure de la batterie.",
    build(p) {
      const esp = p.niveau !== "base", pro = p.niveau === "pro", sol = p.alim === "solaire", pin = (n, g) => esp ? "GPIO " + g : n;
      const blocs = [], fils = [], runs = [], extra = [];
      blocs.push({ id: "mcu", k: esp ? "esp32" : "nano", side: "M", titre: esp ? "ESP32 DevKit" : "Arduino Nano", pins: esp ? [["VIN (5 V)", "+5V"], ["GND", "GND"], ["3V3 (sortie)", "3V3"]] : [["5V", "+5V"], ["GND", "GND"]] });
      blocs.push({ id: "fh", k: "fdc", side: "L", titre: "Fin de course HAUT (porte ouverte)", pins: [["C", null], ["NO", "GND"]] }); fils.push({ a: "fh.C", b: "mcu." + pin("D2", 32), t: "ON" });
      blocs.push({ id: "fb", titre: "Fin de course BAS (porte fermée)", side: "L", pins: [["C", null], ["NO", "GND"]] }); fils.push({ a: "fb.C", b: "mcu." + pin("D3", 33), t: "ON" });
      if (!esp) { blocs.push({ id: "ldr", k: "ldr", side: "L", titre: "Photorésistance (dehors, vers le ciel nord)", pins: [["patte 1", "+5V"], ["patte 2 + 10 kΩ vers GND", null]] }); fils.push({ a: "ldr.patte 2 + 10 kΩ vers GND", b: "mcu.A0", t: "AN" }); }
      if (pro) { blocs.push({ id: "vb", titre: "Mesure batterie (pont 100 k / 27 k)", side: "L", pins: [["haut ← + 12 V", "+12V"], ["milieu", null], ["bas", "GND"]] }); fils.push({ a: "vb.milieu", b: "mcu.GPIO 34", t: "AN" }); }
      blocs.push({ id: "drv", k: "drv8871", side: "R", titre: "Pont en H DRV8871", pins: [["IN1", null], ["IN2", null], ["GND", "GND"], ["VM ← +12 V", "+12V"], ["OUT1 / OUT2 → moteur", null]] }); fils.push({ a: "drv.IN1", b: "mcu." + pin("D8", 25), t: "ON" }, { a: "drv.IN2", b: "mcu." + pin("D9", 26), t: "ON" });
      if (pro) { blocs.push({ id: "lum", k: "mosfet", side: "R", titre: "MOSFET éclairage d'hiver", pins: [["SIG", null], ["GND (commande)", "GND"], ["V+", "+12V"], ["OUT → ruban LED 12 V blanc chaud", null]] }); fils.push({ a: "lum.SIG", b: "mcu.GPIO 27", t: "PWM", lab: "lever progressif" }); }
      blocs.push({ id: "buck", k: "buck", titre: "Convertisseur 12 V → 5 V" }, { id: "mot", k: "motoreduc" });
      extra.push(["Fin de course étanche (2e)", 1, 4, "microrupteur IP67 à galet", "RS, Conrad"], ["Porte guillotine (contreplaqué ou alu) + glissières en U, ficelle tressée", 1, 15, "voir la fiche du poulailler", "Würth, magasins de bricolage"]);
      if (pro) extra.push(["Ruban LED 12 V blanc chaud " + p.wLum + " W (IP65) + diffuseur", 1, 10, "ruban LED 12 V 2700 K", "Conrad"], ["Résistances 100 kΩ et 27 kΩ (1 %)", 1, 0.5, "1 %", "RS, Conrad"]);
      // énergie : solaire
      const ah = (esp ? 0.05 : 0.012) * 24 + (pro ? p.wLum / 12 * 3 : 0) + 0.02, bat = Math.ceil(ah * p.auto / 0.5 / 1) , wc = Math.ceil(ah * 12 / (1.0 * 0.65) / 5) * 5;
      const batStd = [7, 9, 12, 18, 26, 40, 60].find((x) => x >= bat) || 60, wcStd = [10, 20, 30, 50, 80, 100].find((x) => x >= wc) || 100;
      if (sol) extra.push(["Panneau solaire " + wcStd + " Wc (dimensionné pour l'hiver)", 1, wcStd * 1.2 + 15, "panneau monocristallin 12 V", "Conrad, magasins solaire"], ["Régulateur de charge PWM 10 A avec coupure basse tension", 1, 15, "régulateur PWM 12 V 10 A", "Conrad, magasins solaire"], ["Batterie AGM 12 V " + batStd + " Ah", 1, batStd * 2.2 + 8, "batterie AGM (supporte le froid mieux que le lithium)", "Conrad, centres auto"]);
      runs.push({ a: "Moteur (pont en H → motoréducteur)", court: "moteur", t: "dc", L: p.dM, I: 1.0, U: 12, ext: true }, { a: "Fins de course haut et bas", court: "fins de course", t: "sig", L: p.dM });
      if (!esp) runs.push({ a: "Photorésistance (dehors)", court: "lumière", t: "sig", L: p.dM });
      if (pro) runs.push({ a: "Ruban LED d'hiver (dans le dortoir)", court: "LED", t: "dc", L: p.dM + 1, I: p.wLum / 12, U: 12, ext: false });
      if (sol) runs.push({ a: "Panneau → régulateur → batterie", court: "solaire", t: "dc", L: 3, I: wcStd / 17, U: 12, ext: true });
      let code = esp ? codeDe("e_poulailler_web").replace("const float LATITUDE = 44.90, LONGITUDE = 4.40;", "const float LATITUDE = " + Number(p.lat).toFixed(2) + ", LONGITUDE = " + Number(p.lon).toFixed(2) + ";") : codeDe("e_porte_poulailler");
      if (pro) code = repl(code, [
        ["const unsigned long SECURITE = 15000UL; // le moteur ne tourne jamais plus de 15 s", `const unsigned long SECURITE = 15000UL; // le moteur ne tourne jamais plus de 15 s
// ---------- fonctions Pro : alertes, batterie, éclairage d'hiver ----------
#include <HTTPClient.h>
const char* NTFY_SUJET = "poulailler-maison-m2t6";   // sujet secret de l'appli ntfy
const int PIN_BAT = 34, PIN_LUM = 27;                // pont 100 k / 27 k ; module MOSFET du ruban LED
const float JOUR_MINI = 14 * 60;                     // minutes de jour visées l'hiver (ponte)
float vBat = 0; int lum = 0; unsigned long tAl[4] = {0};
void ntfy(int k, const String& ti, const String& m) { if (WiFi.status() != WL_CONNECTED || (tAl[k] && millis() - tAl[k] < 6UL * 3600000UL)) return; tAl[k] = millis(); HTTPClient h; h.begin((String("http://ntfy.sh/") + NTFY_SUJET).c_str()); h.addHeader("Title", ti); h.POST(m); h.end(); }`],
        [`else { etat = BLOQUEE; note("BLOCAGE à l'ouverture"); }`, `else { etat = BLOQUEE; note("BLOCAGE à l'ouverture"); ntfy(0, "Poulailler : porte bloquee", "La porte n'a pas atteint la position ouverte."); }`],
        [`else { etat = BLOQUEE; note("BLOCAGE à la fermeture"); }`, `else { etat = BLOQUEE; note("BLOCAGE à la fermeture"); ntfy(1, "Poulailler : porte PAS fermee", "La porte n'est pas descendue : les poules sont exposees cette nuit."); }`],
        [`  s += "</div><form action='/ouvrir'`, `  s += "<br>Batterie : " + String(vBat, 2) + " V · éclairage d'hiver : " + String(lum * 100 / 255) + " %";\n  s += "</div><form action='/ouvrir'`],
        ["pinMode(FC_HAUT, INPUT_PULLUP); pinMode(FC_BAS, INPUT_PULLUP);", "pinMode(FC_HAUT, INPUT_PULLUP); pinMode(FC_BAS, INPUT_PULLUP);\n  pinMode(PIN_LUM, OUTPUT); analogWrite(PIN_LUM, 0);"],
        ["  if (t.tm_yday != jourCalc) calculSoleil(t);", `  if (t.tm_yday != jourCalc) calculSoleil(t);
  vBat = analogRead(PIN_BAT) * 3.3 / 4095.0 * (127.0 / 27.0);
  if (vBat > 5 && vBat < 11.8) ntfy(2, "Poulailler : batterie faible", String(vBat, 2) + " V : verifier le panneau solaire (neige, ombre, salete).");
  { int mm = t.tm_hour * 60 + t.tm_min, duree = coucher - lever, debut = coucher - (int)JOUR_MINI, v = 0;   // lumière ajoutée le matin, avant le lever
    if (lever >= 0 && duree < JOUR_MINI && mm >= debut && mm < lever + 20) v = constrain((mm - debut) * 255 / 20, 0, 255);   // montée progressive en 20 min
    if (vBat > 5 && vBat < 12.0) v = 0;                                                                                    // batterie faible : priorité à la porte
    lum = v; analogWrite(PIN_LUM, v); }`]]);
      const conception = [
        esp ? "Pas de capteur de lumière : l'ESP32 calcule chaque jour le lever et le coucher du soleil pour la position du poulailler (" + fr(p.lat, 1) + "° N). Ouverture 30 min après le lever mais jamais avant 7 h (renards à l'aube), fermeture 30 min après le coucher, quand les poules sont rentrées." : "Photorésistance : la porte attend 10 min de lumière stable avant de bouger (un nuage noir ou les phares d'une voiture ne la déclenchent pas).",
        "Fins de course en haut et en bas : le moteur s'arrête dès la position atteinte, et quoi qu'il arrive au bout de 15 s (ficelle cassée, porte coincée) ; la porte est alors signalée « bloquée » et le mode automatique s'arrête.",
        "Pont en H DRV8871 : protégé contre la surchauffe et la surintensité, il coupe tout seul si le moteur force (contrairement au vieux L298N qui chauffe et perd 2 V).",
        "Porte guillotine verticale tirée par une ficelle : si la ficelle casse, la porte tombe et se FERME (sécurité positive : les poules restent protégées).",
      ];
      if (sol) conception.push("Énergie : ≈ " + fr(ah, 2) + " Ah par jour. Batterie AGM " + batStd + " Ah pour " + p.auto + " jours sans soleil (décharge limitée à 50 %), panneau " + wcStd + " Wc calculé pour le mois de décembre (≈ 1 h de plein soleil équivalent). AGM plutôt que lithium : elle se recharge sous 0 °C.");
      if (pro) conception.push("Éclairage d'hiver : quand le jour dure moins de 14 h, un ruban LED blanc chaud s'allume le matin et monte en 20 min, comme une aube ; la ponte continue l'hiver. Jamais le soir : les poules doivent se coucher à la tombée du jour pour rentrer avant la fermeture.", "Alerte « porte pas fermée » : la seule qui compte vraiment, une nuit porte ouverte suffit à un renard.");
      const montage = ["Monter la porte guillotine dans ses glissières, enrouler la ficelle sur le tambour du motoréducteur (2–3 tours d'avance).", "Fins de course : le haut actionné par la porte ouverte, le bas par la porte fermée ; contacts C et NO, NO au GND commun.", "Coffret IP65 sur le côté abrité du poulailler, presse-étoupes en bas ; " + (sol ? "panneau orienté plein sud, incliné à 60° (soleil d'hiver), au-dessus de la neige." : "alimentation par un circuit extérieur protégé 30 mA."), "Régler le convertisseur à 5,1 V avant de brancher la carte.", "Câbler selon le schéma, puis téléverser le programme (position déjà renseignée).", "Premier essai porte décrochée : vérifier le sens de rotation (inverser les fils du moteur si besoin)."];
      const essais = [["Sortie du convertisseur (carte débranchée)", "5,05 à 5,15 V"], ["Ouverture / fermeture complètes", "arrêt net sur chaque fin de course, moins de 15 s"], ["Débrancher un fin de course pendant une manœuvre", "arrêt au bout de 15 s, porte « BLOQUÉE »"]];
      if (!esp) essais.push(["Cacher la photorésistance 10 min", "la porte se ferme"]);
      if (esp) essais.push(["Page web : heures d'ouverture et de fermeture du jour", "lever / coucher conformes à un éphéméride (± 5 min)"]);
      if (pro) essais.push(["Bloquer la porte à la main pendant la fermeture", "alerte « porte pas fermée » sur le téléphone"], ["Tension batterie affichée vs multimètre", "± 0,1 V"]);
      return { batterie: sol ? 12 : 0, blocs, fils, runs, extra, w12: sol ? 0 : 12 + (pro ? p.wLum : 0), conception, montage, essais, code, horsTotal: "hors porte et poulailler", biblio: [],
        chaine: (r) => [(sol ? [{ t: "Panneau " + wcStd + " Wc", c: "#d62828" }, { t: "Régulateur PWM\n10 A", c: "#d62828" }, { t: "Batterie AGM\n12 V " + batStd + " Ah", c: "#d62828" }, { t: "Porte-fusible 2 A\n(coffret)", c: "#d62828" }] : [{ t: "Secteur 230 V\n(circuit extérieur 30 mA)", c: "#8b5a2b" }, { t: "Disjoncteur\n2 A courbe C", c: "#8b5a2b" }, { t: "Alimentation 12 V\n" + r.alim[0].split(" (")[0].replace("Mean Well ", ""), c: "#d62828" }, { t: "Fusible " + fr(r.fus12, 2) + " A", c: "#d62828" }]).concat([{ t: "Pont en H\nmoteur 12 V", c: "#c2255c" }, { t: "Convertisseur 5 V\n" + (esp ? "ESP32" : "Nano"), c: "#f08c00" }])],
        alertes: ["Wi-Fi au poulailler (Confort, Pro) : le tester avec le téléphone à l'endroit du coffret ; si le signal est faible, un répéteur extérieur ou le niveau Base."] };
    },
  };
  KITS.e_poulailler_web = Object.assign({}, KITS.e_porte_poulailler, { params: KITS.e_porte_poulailler.params.map((d) => d.id === "niveau" ? Object.assign({}, d, { def: "confort" }) : d) });
  // =====================================================================================================
  // patch commun : passer un programme Nano « capteurs + sorties » sur ESP32 avec page web d'état et alertes ntfy
  const webESP = (titre, sujet, o) => (o && o.reglages ? `#include <WiFi.h>
#include <WebServer.h>
#include <HTTPClient.h>
WebServer web(80); String etatWeb = "démarrage"; unsigned long tAl[6] = {0};
void envoiNtfy(const String& ti, const String& m) { if (WiFi.status() != WL_CONNECTED) return; HTTPClient h; h.begin((String("http://ntfy.sh/") + NTFY_SUJET).c_str()); h.addHeader("Title", ti); h.POST(m); h.end(); }
void ntfy(int k, const String& ti, const String& m) { if (WiFi.status() != WL_CONNECTED || (tAl[k] && millis() - tAl[k] < ${o.pause || "3UL * 3600000UL"})) return; tAl[k] = millis(); envoiNtfy(ti, m); }
` : `#include <WiFi.h>
#include <WebServer.h>
#include <HTTPClient.h>
const char* WIFI_NOM = "MaBox";              // ton Wi-Fi
const char* WIFI_MDP = "motdepasse";
const char* NTFY_SUJET = "${sujet}";   // sujet secret de l'appli ntfy (téléphone)
WebServer web(80); String etatWeb = "démarrage"; unsigned long tAl[6] = {0};
void ntfy(int k, const String& ti, const String& m) { if (WiFi.status() != WL_CONNECTED || (tAl[k] && millis() - tAl[k] < 3UL * 3600000UL)) return; tAl[k] = millis(); HTTPClient h; h.begin((String("http://ntfy.sh/") + NTFY_SUJET).c_str()); h.addHeader("Title", ti); h.POST(m); h.end(); }
`) + `void pageWeb() { web.send(200, "text/html; charset=utf-8", "<!doctype html><meta name=viewport content='width=device-width'><meta http-equiv=refresh content=15><title>${titre}</title><body style='font-family:sans-serif;max-width:480px;margin:auto;padding:10px'><h2>${titre}</h2><div style='font-size:18px;line-height:1.6'>" + etatWeb + "</div></body>"); }
void wifiDemarre() { WiFi.mode(WIFI_STA); WiFi.setAutoReconnect(true); WiFi.begin(WIFI_NOM, WIFI_MDP); for (int i = 0; i < 120 && WiFi.status() != WL_CONNECTED; i++) delay(250);
  if (WiFi.status() != WL_CONNECTED) { WiFi.mode(WIFI_AP); WiFi.softAP("${titre.replace(/[^A-Za-z]/g, "")}", "atelier2024"); Serial.println("Box introuvable : reseau Wi-Fi \\"${titre.replace(/[^A-Za-z]/g, "")}\\" (mot de passe atelier2024), page http://192.168.4.1 ; la box est reessayee chaque minute"); }
  else { Serial.print("Wi-Fi OK, page web : http://"); Serial.println(WiFi.localIP()); }
  web.on("/", pageWeb); web.begin(); }
// attente qui laisse répondre la page web
void attendre(unsigned long ms) { unsigned long t0 = millis(); while (millis() - t0 < ms) { web.handleClient(); delay(5); } }
`;

  // =====================================================================================================
  // Serre / châssis autonome
  KITS.e_serre = {
    params: [
      { id: "niveau", label: "Niveau", type: "sel", def: "confort", options: [["base", "Base — Nano, autonome"], ["confort", "Confort — ESP32, page web, alertes gel / surchauffe"], ["pro", "Pro — + arrosage goutte-à-goutte selon le sol"]] },
      { id: "wVent", label: "Ventilateur 12 V", unit: "W", type: "num", def: 6, min: 2, max: 60 },
      { id: "brume", label: "Brumisation", type: "sel", def: "oui", options: [["oui", "Oui (pompe 12 V + buses)"], ["non", "Non"]] },
      { id: "wBrume", label: "Pompe de brumisation 12 V", unit: "W", type: "num", def: 30, min: 5, max: 80, si: (p) => p.brume === "oui" },
      { id: "hg", label: "Chauffage hors-gel", type: "sel", def: "230", options: [["230", "Radiateur 230 V (secteur obligatoire)"], ["non", "Aucun"]] },
      { id: "wHg", label: "Puissance du radiateur hors-gel", unit: "W", type: "num", def: 1000, min: 200, max: 3000, si: (p) => p.hg === "230" },
      { id: "dS", label: "Distance coffret → capteurs et ventilateur", unit: "m", type: "num", def: 3, min: 0.5, max: 20, step: 0.5 },
      { id: "place", label: "Coffret : prévoir la place pour évoluer", type: "sel", def: "oui", options: [["oui", "Oui : taille du niveau Pro"], ["non", "Non : juste ce niveau"]] },
    ],
    niveaux: [["base", "Base"], ["confort", "Confort"], ["pro", "Pro"]],
    compare: [
      ["Carte", "Arduino Nano", "ESP32 (Wi-Fi)", "ESP32 (Wi-Fi)"],
      ["Climat", "ventilation progressive 25 → 32 °C, ventilation si humide, brumisation chaud et sec, hors-gel", "idem", "idem"],
      ["Alarmes", "buzzer : gel, surchauffe, capteur absent", "+ téléphone", "+ téléphone"],
      ["Suivi", "moniteur série, mini / maxi 24 h", "page web : T, HR, ventilation, mini / maxi", "idem + humidité du sol"],
      ["Arrosage", "—", "—", "goutte-à-goutte quand le sol est sec (vanne 12 V)"],
    ],
    evolution: "Même coffret, mêmes capteurs, mêmes sorties. Base → Confort : ESP32 à la place du Nano. Confort → Pro : capteur de sol et électrovanne 12 V du goutte-à-goutte.",
    build(p) {
      const esp = p.niveau !== "base", pro = p.niveau === "pro", br = p.brume === "oui", hg = p.hg === "230", V = esp ? "3V3" : "+5V", pin = (n, g) => esp ? "GPIO " + g : n;
      const blocs = [], fils = [], runs = [], extra = [], railAvant = [];
      blocs.push({ id: "mcu", k: esp ? "esp32" : "nano", side: "M", titre: esp ? "ESP32 DevKit" : "Arduino Nano", pins: esp ? [["VIN (5 V)", "+5V"], ["GND", "GND"], ["3V3 (sortie)", "3V3"]] : [["5V", "+5V"], ["GND", "GND"]] });
      blocs.push({ id: "dht", titre: "DHT22 / AM2302 (abri ventilé, à l'ombre)", side: "L", pins: [["VCC", V], ["GND", "GND"], ["DATA (10 kΩ vers " + V + ")", null]] }); fils.push({ a: "dht.DATA (10 kΩ vers " + V + ")", b: "mcu." + pin("D2", 4), t: "DATA" });
      if (pro) { blocs.push({ id: "sol", k: "solcap", side: "L", titre: "Capteur d'humidité du sol", pins: [["VCC", V], ["GND", "GND"], ["AOUT", null]] }); fils.push({ a: "sol.AOUT", b: "mcu.GPIO 34", t: "AN" }); }
      blocs.push({ id: "ven", k: "mosfet", side: "R", titre: "MOSFET ventilateur " + p.wVent + " W", pins: [["SIG", null], ["GND (commande)", "GND"], ["V+", "+12V"], ["OUT → ventilateur (diode)", null]] }); fils.push({ a: "ven.SIG", b: "mcu." + pin("D9", 25), t: "PWM", lab: "vitesse" });
      if (br) { blocs.push({ id: "bru", k: "mosfet", side: "R", titre: "MOSFET pompe de brumisation", pins: [["SIG", null], ["GND (commande)", "GND"], ["V+", "+12V"], ["OUT → pompe (diode)", null]] }); fils.push({ a: "bru.SIG", b: "mcu." + pin("D7", 26), t: "ON" }); }
      if (hg) { blocs.push({ id: "hg", k: "ssr", side: "R", titre: "Relais statique → contacteur hors-gel", pins: [["entrée +", null], ["entrée −", "GND"], ["sortie 1 ← L (disj. 2 A)", "L"], ["sortie 2 → bobine A1 contacteur", null]] }); fils.push({ a: "hg.entrée +", b: "mcu." + pin("D8", 27), t: "ON" });
        blocs.push({ id: "ct", k: "contacteur", titre: "Contacteur 25 A bobine 230 V (hors-gel)" }); const In = p.wHg / 230; railAvant.push({ nom: "Disjoncteur 1P+N " + (In > 8 ? 16 : 10) + " A courbe C (hors-gel)", din: 1, c: "#ffe3e3" }); extra.push(["Disjoncteur 1P+N " + (In > 8 ? 16 : 10) + " A courbe C (hors-gel)", 1, 12, "Hager MFN7" + (In > 8 ? 16 : 10), "Würth, Legallais, Rexel"], ["Radiateur hors-gel " + p.wHg + " W IP24 (ou câble chauffant de serre)", 1, 45, "convecteur IP24 avec thermostat de sécurité", "magasins de bricolage"]);
        runs.push({ a: "Radiateur hors-gel 230 V", court: "hors-gel", t: "ac", L: p.dS, I: In, prot: "disjoncteur " + (In > 8 ? 16 : 10) + " A du coffret (via le contacteur)" }); }
      if (pro) { blocs.push({ id: "vg", k: "mosfet", side: "R", titre: "MOSFET électrovanne goutte-à-goutte", pins: [["SIG", null], ["GND (commande)", "GND"], ["V+", "+12V"], ["OUT → vanne 12 V (diode)", null]] }); fils.push({ a: "vg.SIG", b: "mcu.GPIO 13", t: "ON", lab: "arrosage" }); blocs.push({ id: "va", k: "vanne12", titre: "Électrovanne 12 V (goutte-à-goutte)" }); runs.push({ a: "Capteur de sol + électrovanne", court: "sol/vanne", t: "dc", L: p.dS, I: 0.6, U: 12, ext: true }); }
      blocs.push({ id: "bz", k: "buzzer", side: "R", titre: "Buzzer (alarme)", pins: [["+", null], ["−", "GND"]] }); fils.push({ a: "bz.+", b: "mcu." + pin("D6", 14), t: "ON" });
      blocs.push({ id: "buck", k: "buck", titre: "Convertisseur 12 V → 5 V" });
      extra.push(["Capteur DHT22 / AM2302 + abri ventilé (coupelles blanches)", 1, 8, "AM2302 câblé", "Conrad"], ["Ventilateur 12 V " + p.wVent + " W (extracteur ou 120 mm IP55)", 1, 12, "ventilateur IP55", "Conrad"], ["Diodes 1N5822 (roue libre), résistance 10 kΩ", 1, 1, "assortiment", "RS, Conrad"]);
      if (br) extra.push(["Pompe de brumisation 12 V + buses + tuyau 6 mm", 1, 25, "pompe à membrane 12 V", "Conrad, jardineries"]);
      runs.push({ a: "Ventilateur 12 V", court: "ventilateur", t: "dc", L: p.dS, I: p.wVent / 12, U: 12, ext: true }, { a: "Capteur DHT22 (abri, au centre de la serre)", court: "capteur", t: "sig", L: p.dS });
      if (br) runs.push({ a: "Pompe de brumisation 12 V", court: "brume", t: "dc", L: p.dS, I: p.wBrume / 12, U: 12, ext: true });
      let code = repl(codeDe("e_serre"), [["const bool RELAIS_ACTIF_BAS = true;", "const bool RELAIS_ACTIF_BAS = false;   // modules MOSFET et relais statique : actifs à l'état haut"]]);
      if (esp) code = repl(code, [
        ["#include <DHT.h>", "#include <DHT.h>\n" + webESP("Serre", "serre-maison-w5r2") + (pro ? "#define PRO 1\nconst int PIN_SOL = 34, PIN_VANNE = 13;   // capteur de sol, électrovanne goutte-à-goutte\nconst int SOL_SEC = 2800, SOL_HUMIDE = 1200, SOL_ARROSE = 35, SOL_STOP = 55;   // calibrage (valeurs brutes) et seuils en %\nbool arrose = false; int solPct = -1;\n" : "")],
        ["const int PIN_DHT = 2;", "const int PIN_DHT = 4;"], ["const int PIN_VENTIL = 9;", "const int PIN_VENTIL = 25;"], ["const int PIN_BRUME = 7;", "const int PIN_BRUME = 26;"], ["const int PIN_HORSGEL = 8;", "const int PIN_HORSGEL = 27;"], ["const int PIN_BUZ = 6;", "const int PIN_BUZ = 14;"],
        ["  Serial.begin(9600);\n  tBrume = millis() - BRUME_PAUSE;", "  Serial.begin(115200);\n  tBrume = millis() - BRUME_PAUSE;\n  wifiDemarre();" + (pro ? "\n  pinMode(PIN_VANNE, OUTPUT); digitalWrite(PIN_VANNE, LOW);" : "")],
        ["    delay(2000); return;", "    etatWeb = \"<b>Capteur DHT22 illisible</b> : vérifier le câblage.\"; ntfy(0, \"Serre : capteur en panne\", \"Le capteur ne repond plus : ventilation a 50 %.\"); attendre(2000); return;"],
        ["  delay(2000);                                     // le DHT22 ne se lit pas plus d'une fois toutes les 2 s", `  if (T < T_ALARME_BAS + 1) ntfy(1, "Serre : gel", "Il fait " + String(T, 1) + " C dans la serre" + String(horsGel ? " (hors-gel en marche)." : "."));
  if (T > T_ALARME_HAUT) ntfy(2, "Serre : surchauffe", String(T, 1) + " C : ouvrir les portes / ombrer.");` + (pro ? `
  solPct = constrain(map(analogRead(PIN_SOL), SOL_SEC, SOL_HUMIDE, 0, 100), 0, 100);
  if (!arrose && solPct < SOL_ARROSE && T > 5) { arrose = true; digitalWrite(PIN_VANNE, HIGH); }          // pas d'arrosage quand il gèle
  if (arrose && (solPct > SOL_STOP || T <= 5)) { arrose = false; digitalWrite(PIN_VANNE, LOW); }` : "") + `
  etatWeb = "Température <b>" + String(T, 1) + " °C</b> · humidité <b>" + String(H, 0) + " %</b><br>Ventilation " + String(pwm * 100 / 255) + " %" + String(brume ? " · brumisation" : "") + String(horsGel ? " · <b>hors-gel en marche</b>" : "") + "<br>Mini / maxi 24 h : " + String(tMin, 1) + " / " + String(tMax, 1) + " °C"` + (pro ? ` + "<br>Sol : " + String(solPct) + " %" + String(arrose ? " · <b>arrosage</b>" : "")` : "") + `;
  attendre(2000);                                  // le DHT22 ne se lit pas plus d'une fois toutes les 2 s`]]);
      const conception = [
        "Ventilation progressive (de 30 % à 25 °C jusqu'à 100 % à 32 °C) plutôt que tout ou rien : moins de bruit, moins de chocs thermiques pour les plantes, moins de consommation.",
        "Ventilation aussi quand l'humidité dépasse 85 % : c'est ce qui évite mildiou et botrytis, plus encore que la chaleur.",
        br ? "Brumisation seulement s'il fait chaud ET sec (28 °C, moins de 45 %), par impulsions de 10 s toutes les 5 min maxi : on rafraîchit sans détremper." : "",
        hg ? "Hors-gel par un radiateur 230 V commandé par un contacteur (jamais par un relais de carte), protégé par son disjoncteur ; marche sous 2 °C, arrêt à 4,5 °C ; la ventilation est coupée pendant le chauffage." : "Sans hors-gel : l'alarme prévient (buzzer" + (esp ? ", téléphone" : "") + ") pour voiler les semis à temps.",
        "Capteur DHT22 dans un abri ventilé à l'ombre, au centre de la serre : au soleil il mesure 10 °C de trop. S'il ne répond plus, la ventilation passe à 50 % par sécurité.",
        "Toutes les sorties 12 V par modules MOSFET (vitesse variable pour le ventilateur), diode de roue libre sur chaque moteur et vanne.",
      ].filter(Boolean);
      if (esp) conception.push("Page web d'état (T, HR, ventilation, mini / maxi) et alertes sur le téléphone : gel, surchauffe, capteur en panne. Sans box, l'ESP32 crée son propre Wi-Fi.");
      if (pro) conception.push("Goutte-à-goutte : la vanne s'ouvre sous 35 % d'humidité du sol et se ferme à 55 % ; jamais quand il gèle (tuyaux et vanne protégés).");
      const montage = ["Coffret IP65 dans la serre, à l'ombre et à l'abri des projections de la brumisation, presse-étoupes en bas.", "Rail : " + (hg ? "disjoncteurs, contacteur et relais statique du hors-gel en haut, " : "") + "alimentation, carte et modules MOSFET, bornes de départ en bas.", "Régler le convertisseur à 5,1 V avant de brancher la carte.", "Câbler selon le schéma ; diode 1N5822 aux bornes du ventilateur et de la pompe (cathode côté +).", "Capteur DHT22 dans son abri (coupelles blanches empilées), à hauteur des plantes, au centre de la serre.", "Ventilateur en haut du pignon opposé à l'entrée d'air (l'air chaud monte) ; grille anti-insectes.", "Téléverser le programme, puis faire les essais."];
      const essais = [["Sortie du convertisseur (carte débranchée)", "5,05 à 5,15 V"], ["Souffler de l'air chaud (sèche-cheveux) sur le capteur", "ventilation qui monte progressivement" + (br ? ", brumisation si l'air est sec" : "")], ["Débrancher le capteur", "ventilation à 50 %, bip" + (esp ? ", alerte téléphone" : "")]];
      if (hg) essais.push(["Capteur au congélateur (sachet) quelques minutes", "le contacteur colle sous 2 °C, retombe à 4,5 °C"]);
      if (pro) essais.push(["Capteur de sol à l'air puis dans l'eau", "vanne ouverte puis fermée"]);
      return { blocs, fils, runs, extra, railAvant, w12: p.wVent + (br ? p.wBrume : 0) + (pro ? 6 : 0), conception, montage, essais, code, biblio: ["DHT sensor library (Adafruit)", "Adafruit Unified Sensor"], horsTotal: "hors serre et tuyaux",
        chaine: (r) => { const rows = [[{ t: "Secteur 230 V\nL, N, PE (30 mA)", c: "#8b5a2b" }, { t: "Disjoncteur\n2 A courbe C", c: "#8b5a2b" }, { t: "Alimentation 12 V\n" + r.alim[0].split(" (")[0].replace("Mean Well ", ""), c: "#d62828" }, { t: "Fusible " + fr(r.fus12, 2) + " A\n+12 V", c: "#d62828" }, { t: "MOSFET\nventilateur" + (br ? ", brume" : "") + (pro ? ", vanne" : ""), c: "#d62828" }, { t: "Convertisseur 5 V\n" + (esp ? "ESP32" : "Nano"), c: "#f08c00" }]];
          if (hg) rows.push([{ t: "Disjoncteur\n" + (p.wHg / 230 > 8 ? 16 : 10) + " A courbe C", c: "#8b5a2b" }, { t: "Contacteur 25 A\nbobine ← relais statique", c: "#c2255c" }, { t: "Radiateur hors-gel\n" + p.wHg + " W", c: "#8b5a2b" }]);
          return rows; },
        alertes: ["Serre humide : coffret IP65, presse-étoupes en bas, différentiel 30 mA en amont, radiateur IP24 minimum, rien de 230 V à portée de la brumisation."] };
    },
  };

  // =====================================================================================================
  // Ventilation intelligente de cave
  KITS.e_ventil_cave = {
    params: [
      { id: "niveau", label: "Niveau", type: "sel", def: "base", options: [["base", "Base — Nano, autonome"], ["confort", "Confort — ESP32, page web, alertes gel / cave trop chaude"]] },
      { id: "vent", label: "Ventilateur", type: "sel", def: "12", options: [["12", "12 V (120 mm ou extracteur 12 V)"], ["230", "Extracteur 230 V"]] },
      { id: "wV", label: "Puissance du ventilateur", unit: "W", type: "num", def: 8, min: 2, max: 150 },
      { id: "cible", label: "Température visée dans la cave", unit: "°C", type: "num", def: 4, min: 1, max: 14, step: 0.5 },
      { id: "dExt", label: "Câble coffret → capteur extérieur", unit: "m", type: "num", def: 8, min: 1, max: 20 },
      { id: "dV", label: "Câble coffret → ventilateur", unit: "m", type: "num", def: 3, min: 0.5, max: 20, step: 0.5 },
    ],
    niveaux: [["base", "Base"], ["confort", "Confort"]],
    compare: [["Carte", "Arduino Nano", "ESP32 (Wi-Fi)"], ["Décision", "air dehors plus frais d'au moins 2 °C, pas trop sec, jamais sous 1 °C", "idem"], ["Aération", "15 min d'air neuf par jour au minimum (éthylène, odeurs)", "idem"], ["Suivi", "moniteur série", "page web dedans / dehors + alertes gel et cave trop chaude"]],
    evolution: "Même coffret, mêmes capteurs, même ventilateur : on remplace seulement le Nano par l'ESP32.",
    build(p) {
      const esp = p.niveau === "confort", v230 = p.vent === "230", V = esp ? "3V3" : "+5V", pin = (n, g) => esp ? "GPIO " + g : n;
      const blocs = [], fils = [], runs = [], extra = [];
      blocs.push({ id: "mcu", k: esp ? "esp32" : "nano", side: "M", titre: esp ? "ESP32 DevKit" : "Arduino Nano", pins: esp ? [["VIN (5 V)", "+5V"], ["GND", "GND"], ["3V3 (sortie)", "3V3"]] : [["5V", "+5V"], ["GND", "GND"]] });
      blocs.push({ id: "di", titre: "DHT22 dedans (centre de la cave)", side: "L", pins: [["VCC", V], ["GND", "GND"], ["DATA (10 kΩ vers " + V + ")", null]] }); fils.push({ a: "di.DATA (10 kΩ vers " + V + ")", b: "mcu." + pin("D2", 4), t: "DATA" });
      blocs.push({ id: "de", titre: "DHT22 dehors (abri, face nord)", side: "L", pins: [["VCC", V], ["GND", "GND"], ["DATA (10 kΩ vers " + V + ")", null]] }); fils.push({ a: "de.DATA (10 kΩ vers " + V + ")", b: "mcu." + pin("D3", 16), t: "DATA" });
      if (v230) { blocs.push({ id: "out", k: "ssr", side: "R", titre: "Relais statique → extracteur 230 V", pins: [["entrée +", null], ["entrée −", "GND"], ["sortie 1 ← L (disj. 2 A)", "L"], ["sortie 2 → extracteur", null]] }); runs.push({ a: "Extracteur 230 V", court: "extracteur", t: "ac", L: p.dV, I: p.wV / 230, prot: "disjoncteur 2 A du coffret (via le relais statique)" }); }
      else { blocs.push({ id: "out", k: "mosfet", side: "R", titre: "MOSFET ventilateur 12 V", pins: [["SIG", null], ["GND (commande)", "GND"], ["V+", "+12V"], ["OUT → ventilateur (diode)", null]] }); runs.push({ a: "Ventilateur 12 V", court: "ventilateur", t: "dc", L: p.dV, I: p.wV / 12, U: 12, ext: true }); }
      fils.push({ a: v230 ? "out.entrée +" : "out.SIG", b: "mcu." + pin("D7", 25), t: "ON" });
      blocs.push({ id: "buck", k: "buck", titre: "Convertisseur 12 V → 5 V" });
      runs.push({ a: "Capteur extérieur (sous abri, à l'ombre)", court: "dehors", t: "sig", L: p.dExt });
      extra.push(["Capteurs DHT22 / AM2302 câblés + abri pour celui de dehors", 2, 7, "AM2302", "Conrad"], ["Gaine Ø 100 + grille anti-rongeurs + clapet anti-retour", 1, 25, "gaine PVC Ø 100", "magasins de bricolage"], [v230 ? "Extracteur 230 V " + p.wV + " W" : "Ventilateur 12 V " + p.wV + " W", 1, v230 ? 35 : 12, v230 ? "extracteur de conduit Ø 100" : "ventilateur 120 mm IP55", "magasins de bricolage, Conrad"]);
      let code = repl(codeDe("e_ventil_cave"), [["const bool RELAIS_ACTIF_BAS = true;", "const bool RELAIS_ACTIF_BAS = false;   // module MOSFET ou relais statique : actif à l'état haut"], ["const float T_CIBLE = 4.0;", "const float T_CIBLE = " + Number(p.cible).toFixed(1) + ";"]]);
      if (esp) code = repl(code, [["#include <DHT.h>", "#include <DHT.h>\n" + webESP("Cave", "cave-maison-n7c4")], ["DHT dedans(2, DHT22), dehors(3, DHT22);", "DHT dedans(4, DHT22), dehors(16, DHT22);"], ["const int PIN_VENTIL = 7;", "const int PIN_VENTIL = 25;"],
        ["void setup() { pinMode(PIN_VENTIL, OUTPUT); relais(false); dedans.begin(); dehors.begin(); Serial.begin(9600); tFin = millis() - PAUSE; }", "void setup() { pinMode(PIN_VENTIL, OUTPUT); relais(false); dedans.begin(); dehors.begin(); Serial.begin(115200); tFin = millis() - PAUSE; wifiDemarre(); }"],
        ["  if (isnan(ti) || isnan(te)) { relais(false); Serial.println(\"Capteur illisible\"); delay(5000); return; }", "  if (isnan(ti) || isnan(te)) { relais(false); etatWeb = \"<b>Capteur illisible</b>\"; ntfy(0, \"Cave : capteur en panne\", \"Ventilation arretee.\"); attendre(5000); return; }"],
        ["  delay(10000);", "  if (ti < 1.0) ntfy(1, \"Cave : risque de gel\", \"Il fait \" + String(ti, 1) + \" C dans la cave : proteger les legumes.\");\n  if (ti > T_CIBLE + 6 && te >= ti) ntfy(2, \"Cave trop chaude\", String(ti, 1) + \" C dedans, \" + String(te, 1) + \" C dehors : rien a faire tant que l'air dehors n'est pas plus frais.\");\n  etatWeb = \"Cave <b>\" + String(ti, 1) + \" °C</b> · \" + String(hi, 0) + \" %<br>Dehors \" + String(te, 1) + \" °C · \" + String(he, 0) + \" %<br>Ventilation : <b>\" + String(marche ? \"EN MARCHE\" : \"arrêt\") + \"</b>\";\n  attendre(10000);"]]);
      return { blocs, fils, runs, extra, w12: v230 ? 0 : p.wV, code, biblio: ["DHT sensor library (Adafruit)", "Adafruit Unified Sensor"], horsTotal: "hors gaines et maçonnerie",
        conception: ["Deux capteurs, dedans et dehors : on ne fait entrer l'air que s'il refroidit vraiment la cave (au moins 2 °C plus frais), jamais s'il la ferait geler (sous 1 °C), et pas s'il est trop sec (légumes qui flétrissent) sauf s'il est beaucoup plus frais.", "2 h de marche au maximum puis 30 min de pause ; 15 min d'air neuf par jour au minimum (les fruits dégagent de l'éthylène qui fait mûrir le reste).", "Cible " + fr(p.cible, 1) + " °C (légumes racines, pommes : 2–5 °C ; vin : 10–14 °C).", v230 ? "Extracteur 230 V par un relais statique (charge de quelques dizaines de watts), protégé par le disjoncteur 2 A du coffret." : "Ventilateur 12 V par module MOSFET, diode de roue libre.", "Capteur extérieur sous abri, face nord : au soleil il croirait l'air chaud."].concat(esp ? ["Page web dedans / dehors et alertes : gel dans la cave, capteur en panne, cave trop chaude."] : []),
        montage: ["Gaine d'entrée en bas de la cave (air frais lourd), sortie en haut à l'opposé ; grilles anti-rongeurs.", "Coffret dans la cave, au sec, presse-étoupes en bas.", "Régler le convertisseur à 5,1 V avant de brancher la carte.", "Câbler selon le schéma ; capteur extérieur en câble blindé, blindage au GND côté coffret.", "Téléverser le programme et faire les essais."],
        essais: [["Sortie du convertisseur (carte débranchée)", "5,05 à 5,15 V"], ["Capteur extérieur au réfrigérateur (sachet) quelques minutes", "la ventilation démarre si la cave est au-dessus de la cible"], ["Débrancher un capteur", "ventilation arrêtée" + (esp ? ", alerte téléphone" : "")]],
        chaine: (r) => [[{ t: "Secteur 230 V\nL, N, PE (30 mA)", c: "#8b5a2b" }, { t: "Disjoncteur\n2 A courbe C", c: "#8b5a2b" }, { t: "Alimentation 12 V\n" + r.alim[0].split(" (")[0].replace("Mean Well ", ""), c: "#d62828" }, { t: "Fusible " + fr(r.fus12, 2) + " A", c: "#d62828" }, { t: v230 ? "Relais statique\nextracteur 230 V" : "MOSFET\nventilateur 12 V", c: "#c2255c" }, { t: "Convertisseur 5 V\n" + (esp ? "ESP32" : "Nano"), c: "#f08c00" }]],
        alertes: [] };
    },
  };

  // =====================================================================================================
  // Détecteur de fuite d'eau avec coupure
  KITS.e_fuite_eau = {
    params: [
      { id: "niveau", label: "Niveau", type: "sel", def: "base", options: [["base", "Base — 4 sondes, coupure, alertes"], ["pro", "Pro — + débitmètre : fuites lentes, robinet oublié, chasse qui coule"]] },
      { id: "vanne", label: "Vanne de coupure", type: "sel", def: "bille", options: [["bille", "Vanne motorisée à bille 12 V (conseillé)"], ["ev", "Électrovanne 12 V normalement ouverte"]] },
      { id: "dn", label: "Diamètre de l'arrivée d'eau", type: "sel", def: "20", options: [["15", "½\" (DN 15)"], ["20", "¾\" (DN 20)"], ["25", "1\" (DN 25)"]] },
      { id: "dS", label: "Câble coffret → sondes (la plus loin)", unit: "m", type: "num", def: 10, min: 1, max: 30 },
      { id: "dV", label: "Câble coffret → vanne (compteur)", unit: "m", type: "num", def: 5, min: 0.5, max: 30, step: 0.5 },
    ],
    niveaux: [["base", "Base"], ["pro", "Pro"]],
    compare: [["Détection", "4 sondes au sol (évier, chauffe-eau, lave-linge, cave)", "+ débit continu anormal mesuré au compteur"], ["Réaction", "coupe l'eau, buzzer, alerte téléphone, rappel toutes les 15 min", "idem"], ["Réarmement", "bouton (sondes sèches)", "idem"], ["Test", "message chaque semaine", "+ manœuvre de la vanne chaque mois (évite le grippage)"]],
    evolution: "Même coffret, mêmes sondes, même vanne : Pro ajoute le débitmètre sur l'arrivée d'eau.",
    build(p) {
      const pro = p.niveau === "pro", bille = p.vanne === "bille";
      const blocs = [], fils = [], runs = [], extra = [];
      blocs.push({ id: "mcu", k: "esp32", side: "M", titre: "ESP32 DevKit", pins: [["VIN (5 V)", "+5V"], ["GND", "GND"], ["3V3 (sortie)", "3V3"]] });
      [32, 33, 34, 35].forEach((g, i) => { blocs.push({ id: "s" + i, titre: "Sonde " + (i + 1) + " (" + ["évier", "chauffe-eau", "lave-linge", "cave"][i] + ")", side: "L", pins: [["fil inox 1 (1 MΩ vers 3V3)", null], ["fil inox 2", "GND"]] }); fils.push({ a: "s" + i + ".fil inox 1 (1 MΩ vers 3V3)", b: "mcu.GPIO " + g, t: "AN" }); });
      blocs.push({ id: "bt", k: "bouton", side: "L", titre: "Bouton « réarmer »", pins: [["contact 1", null], ["contact 2", "GND"]] }); fils.push({ a: "bt.contact 1", b: "mcu.GPIO 27", t: "ON" });
      if (pro) { blocs.push({ id: "deb", k: "debit", titre: "Débitmètre " + (p.dn === "15" ? "½\"" : p.dn === "20" ? "¾\"" : "1\"") + " (après le compteur)", side: "L", pins: [["rouge", "+5V"], ["noir", "GND"], ["jaune → pont 10 k / 20 k", null]] }); fils.push({ a: "deb.jaune → pont 10 k / 20 k", b: "mcu.GPIO 14", t: "DATA" }); }
      blocs.push({ id: "out", k: "relais1", side: "R", titre: bille ? "Relais → vanne à bille (fermeture)" : "Relais → électrovanne NO", pins: [["IN", null], ["VCC", "+5V"], ["GND", "GND"], ["COM ← +12 V (fusible)", "+12V"], [bille ? "NO → fil « fermer » de la vanne" : "NO → électrovanne", null]] }); fils.push({ a: "out.IN", b: "mcu.GPIO 26", t: "ON", lab: "fermer l'eau" });
      blocs.push({ id: "bz", k: "buzzer", side: "R", titre: "Buzzer", pins: [["+", null], ["−", "GND"]] }); fils.push({ a: "bz.+", b: "mcu.GPIO 25", t: "ON" });
      blocs.push({ id: "buck", k: "buck", titre: "Convertisseur 12 V → 5 V" });
      extra.push([bille ? "Vanne motorisée à bille 12 V 3 fils (CR05), " + p.dn + " mm, raccords" : "Électrovanne 12 V normalement ouverte " + p.dn + " mm", 1, bille ? 30 : 25, bille ? "vanne CR05 3 fils (ouvre / ferme à fin de course)" : "électrovanne NO laiton", "Conrad, Amazon, négoces plomberie"], ["Sondes : plaquettes avec 2 vis inox écartées de 5 mm + résistances 1 MΩ", 4, 1.5, "à fabriquer", "Würth (vis inox)"]);
      runs.push({ a: "Sondes de fuite (câble 2 fils, en étoile)", court: "sondes", t: "sig", L: p.dS }, { a: "Vanne de coupure 12 V", court: "vanne", t: "dc", L: p.dV, I: bille ? 0.2 : 0.6, U: 12, ext: false });
      if (pro) runs.push({ a: "Débitmètre (après le compteur)", court: "débit", t: "sig", L: p.dV });
      let code = codeDe("e_fuite_eau");
      code = repl(code, [["const bool RELAIS_ACTIF_BAS = true;", "const bool RELAIS_ACTIF_BAS = true;   // module relais à optocoupleur : actif à l'état bas"]]);
      if (pro) code = repl(code, [
        ["const int PIN_BUZ = 25, PIN_RESET = 27;            // buzzer, bouton « réarmer » (rouvre l'eau)", `const int PIN_BUZ = 25, PIN_RESET = 27;            // buzzer, bouton « réarmer » (rouvre l'eau)
// ---------- Pro : débitmètre sur l'arrivée d'eau ----------
const int PIN_DEBIT = 14;                          // débitmètre après le compteur (pont 10 k / 20 k)
const float IMP_PAR_L = ${p.dn === "15" ? 450 : p.dn === "20" ? 396 : 300}.0;            // à étalonner avec un seau de 10 L
const float DEBIT_CONTINU_MIN = 120;               // de l'eau coule SANS ARRÊT depuis 2 h : fuite, robinet ou chasse qui coule
const float GROS_DEBIT_L = 300;                    // plus de 300 L d'un coup sans pause : tuyau éclaté ou robinet oublié
volatile unsigned long impulsions = 0; void IRAM_ATTR compte() { impulsions++; }
unsigned long tCoule = 0, tMensuel = 0; float litresSuite = 0, debitL = 0;`],
        ["  for (int i = 0; i < NS; i++) pinMode(SONDE[i], INPUT);", "  for (int i = 0; i < NS; i++) pinMode(SONDE[i], INPUT);\n  pinMode(PIN_DEBIT, INPUT); attachInterrupt(digitalPinToInterrupt(PIN_DEBIT), compte, FALLING); tMensuel = millis();"],
        ["  digitalWrite(PIN_BUZ, alarme && (millis() / 400) % 2);", `  { static unsigned long tm = 0; if (millis() - tm >= 10000) { float dtm = (millis() - tm) / 60000.0; tm = millis(); noInterrupts(); unsigned long n = impulsions; impulsions = 0; interrupts();
      float l = n / IMP_PAR_L; debitL = l / dtm;
      if (debitL > 0.05) { if (!tCoule) tCoule = millis(); litresSuite += l; } else { tCoule = 0; litresSuite = 0; }
      if (!alarme && tCoule && millis() - tCoule > (unsigned long)DEBIT_CONTINU_MIN * 60000UL) { alarme = true; vanneFermee(true); tRappel = millis(); envoie("Eau qui coule sans arret", "Depuis " + String((int)DEBIT_CONTINU_MIN) + " min (" + String(debitL, 1) + " L/min) : fuite, chasse d'eau ou robinet. Eau coupee.", "high"); }
      if (!alarme && litresSuite > GROS_DEBIT_L) { alarme = true; vanneFermee(true); tRappel = millis(); envoie("Gros debit anormal", String((int)litresSuite) + " L sans pause : eau coupee.", "urgent"); } } }
  if (!alarme && millis() - tMensuel > 30UL * 86400000UL) { tMensuel = millis(); vanneFermee(true); delay(15000); vanneFermee(false); envoie("Vanne de coupure : manoeuvre mensuelle", "Fermee puis rouverte (evite le grippage).", "min"); }
  digitalWrite(PIN_BUZ, alarme && (millis() / 400) % 2);`]]);
      return { blocs, fils, runs, extra, w12: bille ? 3 : 8, code, biblio: [], horsTotal: "hors plomberie",
        conception: ["Sondes à deux vis inox écartées de 5 mm, posées au point bas : l'eau ferme le circuit, l'ESP32 le lit en analogique (moyenne de 4 lectures) avec une résistance de 1 MΩ ; pas de faux positifs avec la condensation.", bille ? "Vanne motorisée à bille plutôt qu'électrovanne : elle ne consomme qu'en manœuvre, ne chauffe pas, ne crée pas de perte de charge et reste ouverte si l'électronique tombe en panne." : "Électrovanne normalement ouverte : sans courant, l'eau passe (une panne du montage ne coupe jamais l'eau de la maison) ; elle n'est alimentée que pour fermer.", "Une fois l'eau coupée, elle ne se rouvre qu'à la main (bouton « réarmer », sondes sèches) : on ne rouvre pas sur une fuite.", "Alerte urgente sur le téléphone, rappel toutes les 15 min, et un message de vie chaque semaine (on sait que le détecteur fonctionne)."].concat(pro ? ["Débitmètre après le compteur : de l'eau qui coule sans arrêt pendant 2 h (une chasse d'eau qui fuit gaspille 200 L par jour) ou plus de 300 L d'un coup sans pause (tuyau éclaté, robinet oublié) coupe l'eau, même sans eau au sol.", "Manœuvre mensuelle de la vanne : une vanne qui ne bouge jamais grippe et ne fermera pas le jour où on en a besoin."] : []),
        montage: ["Vanne juste après le compteur (et après le robinet d'arrêt général), sens de la flèche respecté.", "Câblage de la vanne selon sa notice : vanne à bille 3 fils (CR05) = un + permanent, un GND et un fil de commande, le relais alimente la commande de FERMETURE ; électrovanne NO = alimentée seulement pour fermer.", "Sondes au point bas, à plat, sous l'évier, au pied du chauffe-eau, derrière le lave-linge, en cave ; câbles en étoile vers le coffret.", "Résistance de 1 MΩ entre chaque entrée et le 3,3 V, sur le bornier.", "Régler le convertisseur à 5,1 V avant de brancher la carte.", "Téléverser, puis faire les essais (avec un seau sous la vanne au premier essai)."],
        essais: [["Sortie du convertisseur (carte débranchée)", "5,05 à 5,15 V"], ["Poser une sonde dans une assiette d'eau", "eau coupée en moins de 2 s, buzzer, alerte « FUITE » sur le téléphone"], ["Sonde séchée puis bouton « réarmer »", "eau rouverte, message « eau rouverte »"]].concat(pro ? [["Laisser couler un robinet (régler DEBIT_CONTINU_MIN à 2 pour l'essai)", "eau coupée, alerte « eau qui coule sans arrêt »"]] : []),
        chaine: (r) => [[{ t: "Secteur 230 V\nL, N, PE (30 mA)", c: "#8b5a2b" }, { t: "Disjoncteur\n2 A courbe C", c: "#8b5a2b" }, { t: "Alimentation 12 V\n" + r.alim[0].split(" (")[0].replace("Mean Well ", ""), c: "#d62828" }, { t: "Fusible " + fr(r.fus12, 2) + " A", c: "#d62828" }, { t: "Relais\nvanne de coupure", c: "#c2255c" }, { t: "Convertisseur 5 V\nESP32", c: "#f08c00" }]],
        alertes: ["Le détecteur complète l'assurance, il ne la remplace pas : couper l'eau générale en cas d'absence longue reste le plus sûr."] };
    },
  };
  // =====================================================================================================
  // éléments communs des alarmes : secours sur batterie + détection de coupure secteur
  const UPS_DIN = ["Mean Well DRC-40A (alimentation 13,8 V avec chargeur de batterie, rail DIN)", 40, 4, 45, "Mean Well DRC-40A + batterie plomb 12 V 7 Ah"];
  const pageMini = (titre) => `web.on("/", []() { web.send(200, "text/html; charset=utf-8", "<!doctype html><meta name=viewport content='width=device-width'><meta http-equiv=refresh content=30><body style='font-family:sans-serif;max-width:480px;margin:auto;padding:10px'><h2>${titre}</h2><pre style='font-size:17px;white-space:pre-wrap'>" + etatWeb + "</pre></body>"); }); web.begin();`;

  // =====================================================================================================
  // Alarme de gel des canalisations + câble chauffant
  KITS.e_alarme_gel = {
    params: [
      { id: "niveau", label: "Niveau", type: "sel", def: "base", options: [["base", "Base — sondes, câble chauffant, alertes téléphone"], ["pro", "Pro — + secours sur batterie, alerte coupure de courant, page web"]] },
      { id: "nS", label: "Nombre de sondes", type: "num", def: 3, min: 1, max: 6 },
      { id: "wC", label: "Câble chauffant (puissance totale)", unit: "W", type: "num", def: 100, min: 10, max: 2000 },
      { id: "dS", label: "Câble coffret → sonde la plus loin", unit: "m", type: "num", def: 15, min: 1, max: 60 },
      { id: "dC", label: "Câble coffret → câble chauffant", unit: "m", type: "num", def: 5, min: 0.5, max: 30, step: 0.5 },
    ],
    niveaux: [["base", "Base"], ["pro", "Pro"]],
    compare: [["Surveillance", "1 à 6 sondes sur un seul fil, alerte sous 1 °C, rappel toutes les heures", "idem"], ["Protection", "câble chauffant : marche sous 3 °C, arrêt à 6 °C", "idem"], ["Coupure de courant", "le montage s'éteint (c'est souvent le moment où il gèle)", "continue sur batterie et prévient : « câble chauffant hors service »"], ["Suivi", "messages", "+ page web des températures"]],
    evolution: "Même coffret : Pro remplace l'alimentation par une alimentation-chargeur avec batterie et ajoute un relais de détection secteur.",
    build(p) {
      const pro = p.niveau === "pro", n = Math.max(1, Math.min(6, Math.round(p.nS)));
      const blocs = [], fils = [], runs = [], extra = [], railAvant = [];
      blocs.push({ id: "mcu", k: "esp32", side: "M", titre: "ESP32 DevKit", pins: [["VIN (5 V)", "+5V"], ["GND", "GND"], ["3V3 (sortie)", "3V3"]] });
      blocs.push({ id: "ds", k: "ds18", q: n, side: "L", titre: n + " sonde(s) DS18B20 (même fil)", pins: [["rouge", "3V3"], ["noir", "GND"], ["jaune DATA (4,7 kΩ vers 3V3)", null]] }); fils.push({ a: "ds.jaune DATA (4,7 kΩ vers 3V3)", b: "mcu.GPIO 4", t: "DATA", lab: "1-Wire" });
      if (pro) { blocs.push({ id: "sec", k: "relais230", side: "L", titre: "Détection secteur (relais bobine 230 V)", pins: [["A1 / A2 ← secteur (avant l'alimentation)", "L"], ["contact COM", "GND"], ["contact NO", null]] }); fils.push({ a: "sec.contact NO", b: "mcu.GPIO 34", t: "ON", lab: "fermé = secteur (10 kΩ vers 3V3)" }); }
      blocs.push({ id: "out", k: "ssr", side: "R", titre: "Relais statique → câble chauffant", pins: [["entrée +", null], ["entrée −", "GND"], ["sortie 1 ← L (disj. 2 A)", "L"], ["sortie 2 → câble chauffant", null]] }); fils.push({ a: "out.entrée +", b: "mcu.GPIO 26", t: "ON" });
      blocs.push({ id: "bz", k: "buzzer", side: "R", titre: "Buzzer", pins: [["+", null], ["−", "GND"]] }); fils.push({ a: "bz.+", b: "mcu.GPIO 25", t: "ON" });
      blocs.push({ id: "buck", k: "buck", titre: "Convertisseur 12 V → 5 V" });
      const Ic = p.wC / 230; if (Ic > 1.5) { railAvant.push({ nom: "Disjoncteur 1P+N 10 A courbe C (câble chauffant)", din: 1, c: "#ffe3e3" }); extra.push(["Disjoncteur 1P+N 10 A courbe C (câble chauffant)", 1, 12, "Hager MFN710", "Würth, Legallais, Rexel"]); }
      extra.push(["Câble chauffant hors-gel " + p.wC + " W avec thermostat intégré (sécurité si l'électronique tombe en panne)", 1, Math.round(p.wC * 0.25 + 15), "câble chauffant autorégulant ou à thermostat", "magasins de bricolage, négoces plomberie"], ["Résistance 4,7 kΩ" + (pro ? ", 10 kΩ" : ""), 1, 0.3, "1/4 W", "RS, Conrad"]);
      if (pro) extra.push(["Batterie plomb AGM 12 V 7 Ah (secours ≈ 2 jours)", 1, 22, "batterie AGM 12 V 7 Ah", "Conrad, centres auto"]);
      runs.push({ a: "Sondes DS18B20 (en étoile ou en ligne)", court: "sondes", t: "ds", L: p.dS }, { a: "Câble chauffant 230 V", court: "chauffant", t: "ac", L: p.dC, I: Ic, prot: Ic > 1.5 ? "disjoncteur 10 A du coffret (via le relais statique)" : "disjoncteur 2 A du coffret (via le relais statique)" });
      let code = repl(codeDe("e_alarme_gel"), [["const bool RELAIS_ACTIF_BAS = true;", "const bool RELAIS_ACTIF_BAS = false;   // relais statique : actif à l'état haut"]]);
      if (pro) code = repl(code, [
        ['const char* NOMS[] = {"Cave", "Vide sanitaire", "Abri pompe", "Sonde 4", "Sonde 5", "Sonde 6"};', `const char* NOMS[] = {"Cave", "Vide sanitaire", "Abri pompe", "Sonde 4", "Sonde 5", "Sonde 6"};
// ---------- Pro : secours sur batterie, détection de coupure, page web ----------
#include <WebServer.h>
const int PIN_SECTEUR = 34;      // contact du relais à bobine 230 V : fermé = secteur présent (10 kΩ vers 3,3 V)
WebServer web(80); String etatWeb = "démarrage"; bool secteur = true;`],
        ['  notifie("Alarme gel en service", String(nb) + " sonde(s) trouvée(s).", false);', '  notifie("Alarme gel en service", String(nb) + " sonde(s) trouvée(s).", false);\n  pinMode(PIN_SECTEUR, INPUT);\n  ' + pageMini("Alarme gel")],
        ["  Serial.print(detail);", `  Serial.print(detail);
  bool s = digitalRead(PIN_SECTEUR) == LOW;
  if (secteur && !s) notifie("COUPURE DE COURANT", "Le cable chauffant ne chauffe plus. " + detail, true);
  if (!secteur && s) notifie("Courant revenu", detail, false);
  secteur = s;
  etatWeb = detail + String(chauffe ? "Câble chauffant : MARCHE\\n" : "Câble chauffant : arrêt\\n") + String(secteur ? "Secteur : présent" : "Secteur : COUPÉ (sur batterie)");`],
        ["  delay(30000);                    // mesure toutes les 30 s", "  for (int i = 0; i < 3000; i++) { web.handleClient(); delay(10); }   // mesure toutes les 30 s, page web disponible"]]);
      return { blocs, fils, runs, extra, railAvant, alimForce: pro ? UPS_DIN : null, w12: 0, code, biblio: ["OneWire", "DallasTemperature (Miles Burton)"], horsTotal: "hors pose du câble chauffant",
        conception: ["Toutes les sondes sur un seul fil (bus 1-Wire) : on en ajoute une sans recâbler la carte ; une sonde muette déclenche son propre message.", "Câble chauffant commandé par un relais statique (silencieux, sans usure) : marche sous 3 °C, arrêt à 6 °C. Choisir un câble à thermostat intégré : si l'électronique tombe en panne, il protège quand même.", "Alerte « risque de gel » sous 1 °C, rappel toutes les heures tant que ça dure, message de fin de risque.", "Le coffret reçoit le 230 V : disjoncteur 2 A, alimentation sur rail DIN, câble chauffant derrière un différentiel 30 mA (obligatoire en extérieur et en local humide)."].concat(pro ? ["Le gel arrive souvent avec une coupure de courant (tempête, neige) : en Pro, le montage tourne sur batterie (alimentation-chargeur Mean Well DRC-40A + batterie 7 Ah ≈ 2 jours) et prévient que le câble chauffant ne chauffe plus. La coupure est détectée par un relais à bobine 230 V branché avant l'alimentation."] : []),
        montage: ["Sondes au point le plus froid de chaque canalisation, collées au tuyau avec du ruban alu, SOUS l'isolant.", "Coffret au sec, presse-étoupes en bas ; disjoncteur, alimentation, relais statique, carte et bornes sur le rail.", "Régler le convertisseur à 5,1 V avant de brancher la carte.", "Résistance de 4,7 kΩ entre DATA et 3,3 V sur le bornier des sondes.", "Téléverser, noter l'ordre des sondes au moniteur série (pincer chaque sonde) et corriger les NOMS."].concat(pro ? ["Brancher la batterie sur la DRC-40A (bornes BAT) ; relais de détection secteur alimenté en amont de la DRC-40A."] : []),
        essais: [["Sortie du convertisseur (carte débranchée)", "5,05 à 5,15 V"], ["Une sonde dans un verre d'eau glacée avec glaçons", "câble chauffant en marche sous 3 °C, alerte sous 1 °C"], ["Débrancher une sonde", "message « sonde en panne »"]].concat(pro ? [["Couper le disjoncteur d'alimentation du coffret", "le montage continue, alerte « coupure de courant » ; « courant revenu » au réarmement"]] : []),
        chaine: (r) => [[{ t: "Secteur 230 V\n(30 mA)", c: "#8b5a2b" }, { t: "Disjoncteur\n2 A courbe C", c: "#8b5a2b" }, { t: pro ? "DRC-40A + batterie\n13,8 V secouru" : "Alimentation 12 V\n" + r.alim[0].split(" (")[0].replace("Mean Well ", ""), c: "#d62828" }, { t: "Convertisseur 5 V\nESP32, sondes", c: "#f08c00" }], [{ t: "Disjoncteur\n" + (p.wC / 230 > 1.5 ? "10 A" : "2 A (même départ)"), c: "#8b5a2b" }, { t: "Relais statique\n← GPIO 26", c: "#c2255c" }, { t: "Câble chauffant\n" + p.wC + " W", c: "#8b5a2b" }]],
        alertes: [] };
    },
  };

  // =====================================================================================================
  // Alarme de congélateur / frigo
  KITS.e_congelateur = {
    params: [
      { id: "niveau", label: "Niveau", type: "sel", def: "base", options: [["base", "Base — température, porte, alertes"], ["pro", "Pro — + alerte coupure de courant (sur batterie), page web"]] },
      { id: "type", label: "Appareil", type: "sel", def: "congel", options: [["congel", "Congélateur (alerte au-dessus de −12 °C)"], ["frigo", "Réfrigérateur (alerte au-dessus de 8 °C)"]] },
      { id: "porte", label: "Contact de porte", type: "sel", def: "oui", options: [["oui", "Oui"], ["non", "Non"]] },
    ],
    niveaux: [["base", "Base"], ["pro", "Pro"]],
    compare: [["Surveillance", "température (30 min de confirmation), porte ouverte plus de 2 min", "idem"], ["Coupure de courant", "le montage s'éteint avec le congélateur", "continue sur batterie et prévient tout de suite"], ["Suivi", "test hebdomadaire avec mini / maxi", "+ page web"]],
    evolution: "Même boîtier : Pro ajoute un petit module de secours et sa batterie, et un pont diviseur pour voir si le secteur est là.",
    build(p) {
      const pro = p.niveau === "pro", porte = p.porte === "oui";
      const blocs = [], fils = [], runs = [], extra = [];
      blocs.push({ id: "mcu", k: "esp32", side: "M", titre: "ESP32 DevKit", pins: [["VIN (5 V)", "+5V"], ["GND", "GND"], ["3V3 (sortie)", "3V3"]] });
      blocs.push({ id: "ds", k: "ds18", side: "L", titre: "Sonde DS18B20 (câble plat sous le joint)", pins: [["rouge", "3V3"], ["noir", "GND"], ["jaune DATA (4,7 kΩ vers 3V3)", null]] }); fils.push({ a: "ds.jaune DATA (4,7 kΩ vers 3V3)", b: "mcu.GPIO 4", t: "DATA" });
      if (porte) { blocs.push({ id: "ils", k: "ilsPorte", side: "L", titre: "Contact de porte (ILS)", pins: [["fil 1", null], ["fil 2", "GND"]] }); fils.push({ a: "ils.fil 1", b: "mcu.GPIO 27", t: "ON", lab: "fermé = porte fermée" }); }
      if (pro) { blocs.push({ id: "sec", titre: "Présence secteur (pont 47 k / 10 k)", side: "L", pins: [["haut ← 12 V du bloc secteur (avant le secours)", "+12V"], ["milieu", null], ["bas", "GND"]] }); fils.push({ a: "sec.milieu", b: "mcu.GPIO 34", t: "AN" }); blocs.push({ id: "ups", k: "ups" }); }
      blocs.push({ id: "bz", k: "buzzer", side: "R", titre: "Buzzer", pins: [["+", null], ["−", "GND"]] }); fils.push({ a: "bz.+", b: "mcu.GPIO 25", t: "ON" });
      blocs.push({ id: "buck", k: "buck", titre: "Convertisseur 12 V → 5 V" });
      runs.push({ a: "Sonde (dans l'appareil, câble plat sous le joint)", L: 1.5, ref: "câble de la sonde, partie plate sous le joint (ruban adhésif alu)", note: "Sonde au milieu de l'appareil, pas contre la paroi ni près de l'évaporateur." });
      if (porte) runs.push({ a: "Contact de porte", L: 1, ref: "2 × 0,22 mm²", note: "ILS sur la caisse, aimant sur la porte, écart < 10 mm porte fermée." });
      let code = codeDe("e_congelateur");
      if (p.type === "frigo") code = repl(code, [["const float T_ALERTE = -12.0;", "const float T_ALERTE = 8.0;"], ['const char* NOM = "Congélateur du garage";', 'const char* NOM = "Réfrigérateur";']]);
      if (pro) code = repl(code, [
        ["const int PIN_BUZ = 25;", `const int PIN_BUZ = 25;
// ---------- Pro : secours sur batterie, détection de coupure, page web ----------
#include <WebServer.h>
const int PIN_SECTEUR = 34;      // pont 47 kΩ / 10 kΩ sur le 12 V du bloc secteur, AVANT le module de secours
WebServer web(80); String etatWeb = "démarrage"; bool secteur = true;`],
        ['  envoie("Surveillance en service", String(NOM) + " : surveillé.", "low");', '  envoie("Surveillance en service", String(NOM) + " : surveillé.", "low");\n  ' + pageMini("Congélateur")],
        ["  digitalWrite(PIN_BUZ, ((alerteT || alerteP) && (t / 500) % 2) ? HIGH : LOW);", `  digitalWrite(PIN_BUZ, ((alerteT || alerteP) && (t / 500) % 2) ? HIGH : LOW);
  bool s = analogRead(PIN_SECTEUR) * 3.3 / 4095.0 * 5.7 > 9.0;
  if (secteur && !s) envoie("COUPURE DE COURANT", String(NOM) + " n'est plus alimente (" + String(tc, 1) + " C). Garder la porte fermee : un congelateur plein tient environ 24 h.", "urgent");
  if (!secteur && s) envoie("Courant revenu", String(NOM) + " : " + String(tc, 1) + " C.", "default");
  secteur = s;
  etatWeb = String(NOM) + "\\nTempérature : " + String(tc, 1) + " °C (mini " + String(tMin, 1) + ", maxi " + String(tMax, 1) + ")\\nPorte : " + String(ouverte ? "OUVERTE" : "fermée") + "\\nSecteur : " + String(secteur ? "présent" : "COUPÉ (sur batterie)");`],
        ["  delay(10000);", "  for (int i = 0; i < 1000; i++) { web.handleClient(); delay(10); }"]]);
      return { boitier: "meuble", plaqueL: 150, blocs, fils, runs, extra, w12: 0, code, biblio: ["OneWire", "DallasTemperature (Miles Burton)"], horsTotal: "petit boîtier plastique à côté de l'appareil",
        conception: ["Alerte seulement si la température reste trop haute 30 min : pas de fausse alerte au dégivrage ni quand on range les courses.", "Contact de porte : alerte au bout de 2 min de porte mal fermée, la cause la plus fréquente d'un congélateur qui décongèle.", "Message de test chaque semaine avec les mini / maxi : on sait que la surveillance marche.", "Alimentation par un bloc secteur 12 V certifié, branché sur une autre prise que l'appareil si possible."].concat(pro ? ["La panne la plus grave est la coupure de courant (disjoncteur, prise) : en Pro, le montage tourne sur un petit module de secours avec batterie et prévient tout de suite. La coupure est vue par un pont diviseur sur le 12 V du bloc secteur, avant le secours."] : []),
        montage: ["Plaque dans un petit boîtier fixé à côté de l'appareil (pas dessus : il chauffe).", "Sonde passée sous le joint par sa partie la plus fine, fixée au milieu d'une étagère.", "Régler le convertisseur à 5,1 V avant de brancher la carte.", "Téléverser et faire les essais."],
        essais: [["Sonde dans un verre d'eau tiède (régler DUREE à 1 min pour l'essai)", "alerte « température trop haute »"], ["Porte ouverte 2 min", "alerte « porte restée ouverte », buzzer"]].concat(pro ? [["Débrancher le bloc secteur", "alerte « coupure de courant », le montage reste allumé"]] : []),
        chaine: (r) => [[{ t: "Prise 230 V\n(bloc certifié)", c: "#8b5a2b" }, { t: "Bloc 12 V\njack", c: "#d62828" }].concat(pro ? [{ t: "Module de secours\n+ batterie 1,3 Ah", c: "#d62828" }] : []).concat([{ t: "Convertisseur 5 V\nESP32, sonde", c: "#f08c00" }])],
        alertes: [] };
    },
  };

  // =====================================================================================================
  // Alarme de niveau haut (fosse, puisard, poste de relevage)
  KITS.e_alarme_fosse = {
    params: [
      { id: "niveau", label: "Niveau", type: "sel", def: "pro", options: [["base", "Base — 2 flotteurs, buzzer, alertes téléphone"], ["pro", "Pro — + surveillance de la pompe (pince de courant), secours batterie"]] },
      { id: "dF", label: "Câble coffret → flotteurs", unit: "m", type: "num", def: 5, min: 1, max: 40 },
      { id: "dP", label: "Câble coffret → départ de la pompe (pince)", unit: "m", type: "num", def: 2, min: 0.5, max: 20, step: 0.5, si: (p) => p.niveau === "pro" },
      { id: "iP", label: "Courant normal de la pompe", unit: "A", type: "num", def: 4, min: 0.5, max: 25, step: 0.5, si: (p) => p.niveau === "pro" },
    ],
    niveaux: [["base", "Base"], ["pro", "Pro"]],
    compare: [["Niveaux", "« haut » (pré-alarme) et « très haut » (alarme), confirmés 5 s", "idem"], ["Pompe", "—", "courant mesuré : pompe qui ne démarre pas, marche trop longue, démarrages trop fréquents, bilan de la semaine"], ["Coupure de courant", "le montage s'éteint", "continue sur batterie et prévient (la pompe ne vide plus)"], ["Sur place", "buzzer, voyant, bouton silence", "idem + page web"]],
    evolution: "Même coffret, mêmes flotteurs : Pro ajoute la pince de courant sur le départ de la pompe, l'alimentation-chargeur avec batterie et le relais de détection secteur.",
    build(p) {
      const pro = p.niveau === "pro";
      const blocs = [], fils = [], runs = [], extra = [];
      blocs.push({ id: "mcu", k: "esp32", side: "M", titre: "ESP32 DevKit", pins: [["VIN (5 V)", "+5V"], ["GND", "GND"], ["3V3 (sortie)", "3V3"]] });
      blocs.push({ id: "fh", k: "flotteur", side: "L", titre: "Flotteur « haut »", pins: [["contact 1", null], ["contact 2", "GND"]] }); fils.push({ a: "fh.contact 1", b: "mcu.GPIO 32", t: "ON" });
      blocs.push({ id: "ft", k: "flotteur", side: "L", titre: "Flotteur « très haut »", pins: [["contact 1", null], ["contact 2", "GND"]] }); fils.push({ a: "ft.contact 1", b: "mcu.GPIO 33", t: "ON" });
      blocs.push({ id: "bt", k: "bouton", side: "L", titre: "Bouton silence", pins: [["contact 1", null], ["contact 2", "GND"]] }); fils.push({ a: "bt.contact 1", b: "mcu.GPIO 27", t: "ON" });
      if (pro) { blocs.push({ id: "ct", k: "sct013", side: "L", titre: "Pince SCT-013-030 (phase de la pompe)", pins: [["pointe → point milieu 1,65 V", null], ["corps → 2 × 10 kΩ + 10 µF", "GND"]] }); fils.push({ a: "ct.pointe → point milieu 1,65 V", b: "mcu.GPIO 35", t: "AN", lab: "courant" });
        blocs.push({ id: "sec", k: "relais230", side: "L", titre: "Détection secteur (bobine 230 V)", pins: [["A1 / A2 ← secteur", "L"], ["contact COM", "GND"], ["contact NO", null]] }); fils.push({ a: "sec.contact NO", b: "mcu.GPIO 34", t: "ON", lab: "fermé = secteur" }); }
      blocs.push({ id: "bz", k: "buzzer", side: "R", titre: "Buzzer", pins: [["+", null], ["−", "GND"]] }); fils.push({ a: "bz.+", b: "mcu.GPIO 25", t: "ON" });
      blocs.push({ id: "led", k: "led", side: "R", titre: "Voyant", pins: [["anode (220 Ω)", null], ["cathode", "GND"]] }); fils.push({ a: "led.anode (220 Ω)", b: "mcu.GPIO 26", t: "ON" });
      blocs.push({ id: "buck", k: "buck", titre: "Convertisseur 12 V → 5 V" });
      extra.push(["Flotteurs « poire » à contact sec (2), fixés sur un tube PVC", 2, 9, "flotteur à câble NO", "négoces plomberie, Conrad"], ["Résistances 220 Ω" + (pro ? ", 2 × 10 kΩ, 10 kΩ + condensateur 10 µF" : ""), 1, 0.5, "assortiment", "RS, Conrad"]);
      if (pro) extra.push(["Batterie plomb AGM 12 V 7 Ah (secours ≈ 2 jours)", 1, 22, "AGM 12 V 7 Ah", "Conrad, centres auto"]);
      runs.push({ a: "Flotteurs (dans la fosse)", court: "flotteurs", t: "sig", L: p.dF });
      if (pro) runs.push({ a: "Pince de courant (autour de la phase de la pompe)", court: "pince", L: p.dP, ref: "câble de la pince (jack 3,5 mm) ou paire torsadée blindée", note: "La pince entoure UN seul fil (la phase), jamais le câble entier : sinon elle mesure zéro." });
      let code = codeDe("e_alarme_fosse");
      if (pro) code = repl(code, [
        ["const unsigned long RAPPEL = 1800000UL;     // rappel toutes les 30 min tant que ça dure", `const unsigned long RAPPEL = 1800000UL;     // rappel toutes les 30 min tant que ça dure
// ---------- Pro : surveillance de la pompe par sa consommation, secours batterie, page web ----------
#include <WebServer.h>
#include <math.h>
const int PIN_COURANT = 35;             // pince SCT-013-030 (30 A → 1 V) sur un point milieu 1,65 V (2 × 10 kΩ + 10 µF)
const int PIN_SECTEUR = 34;             // relais à bobine 230 V : contact fermé = secteur présent (10 kΩ vers 3,3 V)
const float A_PAR_V = 30.0;             // calibre de la pince
const float I_MARCHE = ${(p.iP * 0.3).toFixed(1)};             // au-dessus (30 % du courant normal) : la pompe tourne
const float I_NORMAL = ${Number(p.iP).toFixed(1)};             // courant normal de la pompe (plaque signalétique)
const unsigned long MARCHE_MAX = 600000UL;   // 10 min d'affilée : clapet anti-retour, roue usée, débit insuffisant
const int DEMARRAGES_MAX_H = 12;        // plus de 12 démarrages par heure : flotteur de la pompe déréglé, clapet qui fuit
WebServer web(80); String etatWeb = "démarrage"; float iPompe = 0; bool pompeOn = false, secteur = true;
unsigned long tPompe = 0, demarrages = 0, secondesMarche = 0, tHeure = 0; int nHeure = 0;
float lireCourant() { long n = 0; double s = 0, m = 0; unsigned long t0 = millis(); while (millis() - t0 < 100) { int v = analogRead(PIN_COURANT); m += v; s += (double)v * v; n++; } m /= n; double var = s / n - m * m; return sqrt(var > 0 ? var : 0) * 3.3 / 4095.0 * A_PAR_V; }`],
        ['  envoie("Alarme de niveau en service", String(LIEU) + " : surveillance active.", "low");', '  envoie("Alarme de niveau en service", String(LIEU) + " : surveillance active.", "low");\n  pinMode(PIN_SECTEUR, INPUT);\n  ' + pageMini("Alarme de niveau")],
        ["  static int brut = 0;", `  static unsigned long tI = 0;
  if (t - tI >= 1000) { tI = t; iPompe = lireCourant(); bool on = iPompe > I_MARCHE;
    if (on && !pompeOn) { demarrages++; tPompe = t; if (t - tHeure > 3600000UL) { tHeure = t; nHeure = 0; } if (++nHeure > DEMARRAGES_MAX_H) { envoie("Pompe : demarrages trop frequents", String(LIEU) + " : plus de " + String(DEMARRAGES_MAX_H) + " par heure (flotteur de la pompe, clapet anti-retour).", "high"); nHeure = 0; } }
    pompeOn = on; if (on) secondesMarche++;
    if (on && t - tPompe > MARCHE_MAX && t - tEnvoi > RAPPEL) { tEnvoi = t; envoie("Pompe : marche trop longue", String(LIEU) + " : plus de 10 min sans s'arreter (clapet, roue usee, debit insuffisant).", "high"); }
    if (on && iPompe > I_NORMAL * 1.5 && t - tEnvoi > RAPPEL) { tEnvoi = t; envoie("Pompe : surintensite", String(LIEU) + " : " + String(iPompe, 1) + " A (normal " + String(I_NORMAL, 1) + " A) : roue bloquee ou moteur qui force.", "high"); }
    if (niveau >= 1 && !on && t - tChange > 60000UL && t - tEnvoi > RAPPEL) { tEnvoi = t; envoie("POMPE EN PANNE ?", String(LIEU) + " : niveau haut mais la pompe ne tourne pas (disjoncteur, flotteur de la pompe, moteur).", "urgent"); }
    bool s = digitalRead(PIN_SECTEUR) == LOW;
    if (secteur && !s) envoie("COUPURE DE COURANT", String(LIEU) + " : la pompe ne peut plus vider la fosse. L'alarme continue sur batterie.", "urgent");
    if (!secteur && s) envoie("Courant revenu", String(LIEU) + " : la pompe est de nouveau alimentee.", "default");
    secteur = s;
    const char* NV[] = {"normal", "HAUT", "TRÈS HAUT"};
    etatWeb = String(LIEU) + "\\nNiveau : " + NV[niveau] + "\\nPompe : " + String(pompeOn ? "EN MARCHE " : "arrêt ") + String(iPompe, 1) + " A\\nCette semaine : " + String(demarrages) + " démarrages, " + String(secondesMarche / 60) + " min de marche\\nSecteur : " + String(secteur ? "présent" : "COUPÉ (sur batterie)"); }
  web.handleClient();
  static int brut = 0;`],
        ['envoie("Alarme de niveau : test hebdomadaire", String(LIEU) + " : je fonctionne.", "min");', 'envoie("Alarme de niveau : test hebdomadaire", String(LIEU) + " : je fonctionne. Pompe : " + String(demarrages) + " demarrages, " + String(secondesMarche / 60) + " min de marche cette semaine.", "min"); demarrages = 0; secondesMarche = 0;']]);
      return { blocs, fils, runs, extra, alimForce: pro ? UPS_DIN : null, w12: 0, code, biblio: [], horsTotal: "hors fosse et pompe",
        conception: ["Deux flotteurs indépendants de ceux de la pompe : « haut » prévient tôt, « très haut » donne l'alarme ; chaque niveau doit rester 5 s (remous, vagues).", "Message à chaque changement de niveau, rappel toutes les 30 min, test hebdomadaire : on sait que l'alarme veille.", "Bouton silence : coupe le buzzer, pas l'alarme (le voyant reste allumé)."].concat(pro ? ["Pince ampèremétrique sur la phase de la pompe : l'alarme sait si la pompe tourne. Elle prévient AVANT le débordement si la pompe ne démarre pas alors que le niveau monte, si elle tourne trop longtemps (clapet anti-retour, roue usée), si elle force (surintensité) ou si elle démarre trop souvent (court-cycle).", "Bilan de la semaine (démarrages, minutes de marche) : une pompe qui travaille de plus en plus annonce une infiltration ou une usure.", "Une fosse déborde souvent pendant une coupure de courant (orage) : l'alarme tourne sur batterie (Mean Well DRC-40A + 7 Ah) et prévient que la pompe n'est plus alimentée."] : []),
        montage: ["Flotteurs fixés sur un tube PVC dans la fosse, « haut » 10 cm au-dessus du niveau de démarrage de la pompe, « très haut » 10 cm sous le débordement.", "Coffret au sec, au-dessus de la fosse ; câbles des flotteurs dans une gaine.", "Régler le convertisseur à 5,1 V avant de brancher la carte."].concat(pro ? ["Pince ouverte puis refermée autour du SEUL fil de phase de la pompe (dans une boîte de dérivation ou au tableau) ; point milieu 1,65 V : 2 × 10 kΩ entre 3,3 V et GND, 10 µF en parallèle sur le bas.", "Batterie sur les bornes BAT de la DRC-40A ; relais de détection secteur alimenté en amont."] : []).concat(["Téléverser et faire les essais."]),
        essais: [["Lever le flotteur « haut » 5 s", "voyant fixe, message « niveau haut »"], ["Lever le flotteur « très haut »", "voyant clignotant, buzzer, message urgent ; bouton silence coupe le buzzer"]].concat(pro ? [["Faire tourner la pompe (remplir la fosse)", "courant affiché ± 10 % de la pince d'un multimètre"], ["Niveau haut, disjoncteur de la pompe coupé", "« POMPE EN PANNE ? » au bout de 1 min"], ["Couper l'alimentation du coffret", "alerte « coupure de courant », l'alarme reste en service"]] : []),
        chaine: (r) => [[{ t: "Secteur 230 V\n(30 mA)", c: "#8b5a2b" }, { t: "Disjoncteur\n2 A courbe C", c: "#8b5a2b" }, { t: pro ? "DRC-40A + batterie\n13,8 V secouru" : "Alimentation 12 V\n" + r.alim[0].split(" (")[0].replace("Mean Well ", ""), c: "#d62828" }, { t: "Convertisseur 5 V\nESP32", c: "#f08c00" }]],
        alertes: ["La pince ne touche aucun conducteur : elle se pose sans couper le circuit de la pompe (mais boîte de dérivation ouverte = hors tension pour l'installer)."] };
    },
  };
  // =====================================================================================================
  // composants de la vague « énergie »
  Object.assign(LIB, {
    tic: { nom: "Module téléinfo Linky à optocoupleur (entrées I1 / I2, sortie série)", ref: "µTeleinfo, PiTInfo ou optocoupleur SFH620A + 1,2 kΩ + 4,7 kΩ", ou: "Tindie, Amazon, Conrad", prix: 10, din: 0, ma5: 5 },
    pzem: { nom: "Module de mesure PZEM-004T v3.0 100 A + tore ouvrant, sur support DIN", ref: "Peacefair PZEM-004T v3.0 (version tore ouvrant)", ou: "AZ-Delivery, Amazon", prix: 14, din: 4, ma5: 10 },
    bts: { nom: "Pont en H BTS7960 (IBT-2, 43 A) sur support DIN", ref: "module BTS7960 / IBT-2 ; Joy-IT SBC-MotoDriver3", ou: "AZ-Delivery, Joy-IT, Conrad", prix: 9, din: 4, ma5: 10 },
    verin: { nom: "Vérin électrique 12 V à fins de course intégrés, course 200–300 mm, 500–1 000 N, IP65", ref: "vérin linéaire 12 V (Joy-IT, ECO-WORTHY, Progressive Automations)", ou: "Conrad, Amazon", prix: 55, din: 0 },
    pompeSol: { nom: "Pompe 12 V CC (à membrane auto-amorçante ou immergée solaire)", ref: "Seaflo / Shurflo 12 V, ou pompe immergée solaire 12 V", ou: "Conrad, accastillage, Amazon", prix: 45, din: 0 },
  });
  const ntfyFn = (sujet, n) => `#include <HTTPClient.h>
const char* NTFY_SUJET = "${sujet}";   // sujet secret de l'appli ntfy (téléphone)
unsigned long tAl[${n}] = {0};
void ntfy(int k, const String& ti, const String& m) { if (WiFi.status() != WL_CONNECTED || (tAl[k] && millis() - tAl[k] < 3600000UL)) return; tAl[k] = millis(); HTTPClient h; h.begin((String("http://ntfy.sh/") + NTFY_SUJET).c_str()); h.addHeader("Title", ti); h.POST(m); h.end(); }`;
  const chaineSecteur = (r, suite) => [[{ t: "Secteur 230 V\nL, N, PE (30 mA)", c: "#8b5a2b" }, { t: "Disjoncteur\n2 A courbe C", c: "#8b5a2b" }, { t: "Alimentation 12 V\n" + r.alim[0].split(" (")[0].replace("Mean Well ", ""), c: "#d62828" }, { t: "Fusible " + fr(r.fus12, 2) + " A", c: "#d62828" }, { t: "Convertisseur 5 V\nESP32", c: "#f08c00" }]].concat(suite || []);

  // =====================================================================================================
  // Compteur Linky : consommation en direct + pilotage d'une charge (chauffe-eau…)
  KITS.e_linky = {
    params: [
      { id: "niveau", label: "Niveau", type: "sel", def: "base", options: [["base", "Base — page web, heures creuses, délestage d'une charge"], ["pro", "Pro — + alertes téléphone (proche du disjoncteur, Linky muet), bilan quotidien"]] },
      { id: "kva", label: "Puissance souscrite", unit: "kVA", type: "sel", def: "9", options: [["6", "6 kVA"], ["9", "9 kVA"], ["12", "12 kVA"], ["15", "15 kVA"]] },
      { id: "tic", label: "Mode de la téléinfo", type: "sel", def: "hist", options: [["hist", "Historique (1 200 bauds, le plus courant)"], ["std", "Standard (9 600 bauds)"]] },
      { id: "hc", label: "Charge autorisée", type: "sel", def: "hc", options: [["hc", "Seulement en heures creuses"], ["tout", "Tout le temps (délestage seul)"]] },
      { id: "wC", label: "Puissance de la charge pilotée", unit: "W", type: "num", def: 2400, min: 300, max: 3500, step: 100 },
      { id: "prix", label: "Prix du kWh", unit: "€", type: "num", def: 0.25, min: 0.1, max: 0.5, step: 0.01 },
      { id: "dL", label: "Câble Linky → coffret", unit: "m", type: "num", def: 3, min: 0.5, max: 50, step: 0.5 },
      { id: "dC", label: "Câble coffret → charge", unit: "m", type: "num", def: 8, min: 0.5, max: 40, step: 0.5 },
    ],
    niveaux: [["base", "Base"], ["pro", "Pro"]],
    compare: [["Mesure", "puissance en direct, intensité, période tarifaire, kWh et coût du jour", "idem"], ["Pilotage", "coupe la charge avant de faire disjoncter, la relance sous le seuil de reprise, heures creuses", "idem"], ["Alertes", "—", "proche de la puissance souscrite, téléinfo muette, bilan de la veille chaque matin"], ["Matériel", "ESP32, module téléinfo, relais, contacteur", "idem (seul le programme change)"]],
    evolution: "Même coffret, même câblage : Pro ne change que le programme.",
    build(p) {
      const pro = p.niveau === "pro", kva = Number(p.kva), Ic = p.wC / 230;
      const blocs = [], fils = [], runs = [], extra = [], railAvant = [];
      blocs.push({ id: "mcu", k: "esp32", side: "M", titre: "ESP32 DevKit", pins: [["VIN (5 V)", "+5V"], ["GND", "GND"], ["3V3 (sortie)", "3V3"]] });
      blocs.push({ id: "tic", k: "tic", side: "L", titre: "Module téléinfo (bornes I1 / I2 du Linky)", pins: [["I1 / I2 ← Linky (sans polarité)", null], ["VCC", "3V3"], ["GND", "GND"], ["TX (4,7 kΩ vers 3V3)", null]] }); fils.push({ a: "tic.TX (4,7 kΩ vers 3V3)", b: "mcu.GPIO 16", t: "DATA", lab: "TIC (RX2)" });
      blocs.push({ id: "out", k: "relais1", side: "R", titre: "Relais → bobine du contacteur", pins: [["IN", null], ["VCC", "+5V"], ["GND", "GND"], ["COM ← L (disj. 2 A)", "L"], ["NO → A1 du contacteur", null]] }); fils.push({ a: "out.IN", b: "mcu.GPIO 26", t: "ON", lab: "charge" });
      blocs.push({ id: "kc", k: "contacteur" }, { id: "buck", k: "buck", titre: "Convertisseur 12 V → 5 V" });
      railAvant.push({ nom: "Disjoncteur 1P+N " + (Ic > 13 ? 20 : 16) + " A courbe C (départ de la charge)", din: 1, c: "#ffe3e3" });
      extra.push(["Disjoncteur 1P+N " + (Ic > 13 ? 20 : 16) + " A courbe C (départ de la charge)", 1, 12, "Hager MFN716 / MFN720", "Würth, Legallais, Rexel"], ["Résistance 4,7 kΩ", 1, 0.2, "1/4 W", "RS, Conrad"]);
      runs.push({ a: "Bornes I1 / I2 du Linky (téléinfo)", court: "Linky", t: "sig", L: p.dL }, { a: "Charge pilotée " + p.wC + " W (via le contacteur)", court: "charge", t: "ac", L: p.dC, I: Ic, prot: "disjoncteur " + (Ic > 13 ? 20 : 16) + " A du coffret" });
      const seuil = Math.round(kva * 1000 * 0.92 / 100) * 100, rep = Math.round((kva * 1000 * 0.92 - p.wC - 300) / 100) * 100;
      let code = repl(codeDe("e_linky"), [
        ["const bool MODE_STANDARD = false;", "const bool MODE_STANDARD = " + (p.tic === "std") + ";"],
        ["const long SEUIL_VA = 5500;", "const long SEUIL_VA = " + seuil + ";"],
        ["const long REPRISE_VA = 4000;", "const long REPRISE_VA = " + Math.max(500, rep) + ";"],
        ["const bool SEULEMENT_HC = true;", "const bool SEULEMENT_HC = " + (p.hc === "hc") + ";"],
        ["const float PRIX_KWH = 0.25;", "const float PRIX_KWH = " + Number(p.prix).toFixed(3) + ";"]]);
      if (pro) code = repl(code, [
        ["WebServer server(80);", ntfyFn("linky-maison-q8r2", 3) + "\nunsigned long tTrame = 0, trPrec = 0;\nWebServer server(80);"],
        ["    pilote();\n", `    pilote();
    if (trames != trPrec) { trPrec = trames; tTrame = millis(); }
    if (millis() - tTrame > 120000UL) ntfy(0, "Linky muet", "Plus de teleinformation depuis 2 min : cable, module, ou TIC a activer chez le fournisseur.");
    if (isousc > 0 && iinst >= isousc * 9 / 10) ntfy(1, "Proche du disjoncteur", String(papp) + " VA, " + String(iinst) + " A sur " + String(isousc) + " A souscrits.");
`],
        ["      else if (tm.tm_yday != jour) { jour = tm.tm_yday; idxMinuit = total(); }", "      else if (tm.tm_yday != jour) { float k = (total() - idxMinuit) / 1000.0; ntfy(2, \"Bilan d'hier\", String(k, 1) + \" kWh, environ \" + String(k * PRIX_KWH, 2) + \" EUR.\"); jour = tm.tm_yday; idxMinuit = total(); }"]]);
      return { blocs, fils, runs, extra, railAvant, w12: 0, code, biblio: [], horsTotal: "hors pose au tableau",
        conception: ["Le Linky envoie en continu ses mesures sur ses bornes I1 / I2 (téléinformation) : le module à optocoupleur les isole et les transmet à l'ESP32. Rien n'est branché sur le 230 V du compteur.", "La charge (chauffe-eau, radiateur, borne de recharge lente) passe par un contacteur 25 A : le relais du montage ne commande que sa bobine, jamais le courant de la charge.", "Seuil de coupure " + fr(seuil, 0) + " VA (92 % de " + kva + " kVA) et reprise sous " + fr(Math.max(500, rep), 0) + " VA, avec 1 min entre deux changements : le disjoncteur d'abonnement ne saute plus.", p.hc === "hc" ? "La charge n'est autorisée qu'en heures creuses (période lue dans la téléinfo, pas d'horloge à régler)." : "La charge est autorisée tout le temps ; le montage ne fait que du délestage.", "Page web : puissance, intensité, kWh et coût du jour, boutons auto / marche / arrêt."].concat(pro ? ["Alertes sur le téléphone : à 90 % de l'intensité souscrite, quand la téléinfo se tait plus de 2 min, et chaque matin le bilan de la veille (kWh et €)."] : []),
        montage: ["Couper le disjoncteur général. Retirer le cache des bornes I1 / I2 du Linky (bornes de téléinformation, très basse tension) et y raccorder le câble 2 fils.", "Si la téléinfo ne sort rien : la faire activer (mode historique ou standard) par le fournisseur d'électricité.", "Coffret à côté du tableau : disjoncteur 2 A, alimentation, ESP32, relais ; contacteur et disjoncteur de la charge sur le même rail.", "Si le chauffe-eau a déjà un contacteur jour / nuit commandé par le Linky, mettre le contact du relais en série avec sa bobine au lieu d'ajouter un contacteur.", "Régler le convertisseur à 5,1 V avant de brancher la carte, puis téléverser."],
        essais: [["Sortie du convertisseur (carte débranchée)", "5,05 à 5,15 V"], ["Page web", "puissance qui bouge quand on allume un appareil, « trames lues » qui augmente, erreurs proches de 0"], ["Allumer un gros appareil (four, bouilloire)", "la charge pilotée se coupe au-dessus de " + fr(seuil, 0) + " VA"], ["Bouton « Marche » de la page", "le contacteur colle"]].concat(pro ? [["Débrancher I1 / I2 2 min", "alerte « Linky muet »"]] : []),
        chaine: (r) => chaineSecteur(r, [[{ t: "Disjoncteur\n" + (Ic > 13 ? 20 : 16) + " A", c: "#8b5a2b" }, { t: "Contacteur 25 A\n← relais GPIO 26", c: "#c2255c" }, { t: "Charge\n" + p.wC + " W", c: "#8b5a2b" }]]),
        alertes: ["Le délestage protège le confort, pas l'installation : le disjoncteur d'abonnement et les protections du tableau restent en place."] };
    },
  };

  // =====================================================================================================
  // Compteur d'énergie d'un appareil 230 V
  KITS.e_prise_energie = {
    params: [
      { id: "niveau", label: "Niveau", type: "sel", def: "base", options: [["base", "Base — watts, kWh, coût, veille sur une page web"], ["pro", "Pro — + alertes : appareil qui ne démarre plus, surconsommation, mesure en panne"]] },
      { id: "app", label: "Appareil", type: "sel", def: "froid", options: [["froid", "Congélateur ou réfrigérateur"], ["autre", "Autre appareil"]] },
      { id: "pose", label: "Montage", type: "sel", def: "rallonge", options: [["rallonge", "En rallonge (fiche + prise 16 A)"], ["tableau", "Au tableau, sur le départ de l'appareil"]] },
      { id: "wApp", label: "Puissance maxi de l'appareil", unit: "W", type: "num", def: 300, min: 20, max: 3500, step: 10 },
      { id: "dA", label: "Câble coffret → appareil", unit: "m", type: "num", def: 1.5, min: 0.5, max: 30, step: 0.5 },
    ],
    niveaux: [["base", "Base"], ["pro", "Pro"]],
    compare: [["Mesure", "tension, courant, watts, facteur de puissance, pointe, kWh, veille", "idem"], ["Coût", "par jour et projeté sur un an", "idem"], ["Alertes", "—", "congélateur qui ne démarre plus depuis 3 h, surconsommation 10 min, module muet"]],
    evolution: "Même coffret : Pro ne change que le programme.",
    build(p) {
      const pro = p.niveau === "pro", froid = p.app === "froid", Ia = p.wApp / 230;
      const blocs = [], fils = [], runs = [], extra = [];
      blocs.push({ id: "mcu", k: "esp32", side: "M", titre: "ESP32 DevKit", pins: [["VIN (5 V)", "+5V"], ["GND", "GND"], ["3V3 (sortie)", "3V3"]] });
      blocs.push({ id: "pz", k: "pzem", side: "L", titre: "PZEM-004T (tore sur la phase de l'appareil)", pins: [["L / N ← 230 V (bornier à vis)", "L"], ["5V", "+5V"], ["GND", "GND"], ["TX", null], ["RX", null]] });
      fils.push({ a: "pz.TX", b: "mcu.GPIO 16", t: "DATA", lab: "RX2" }, { a: "pz.RX", b: "mcu.GPIO 17", t: "DATA", lab: "TX2" });
      blocs.push({ id: "buck", k: "buck", titre: "Convertisseur 12 V → 5 V" });
      if (p.pose === "rallonge") { extra.push(["Fiche 16 A 2P+T + prise femelle 16 A 2P+T + câble H07RN-F 3G1,5 (1,5 m)", 1, 14, "Legrand ou Hager", "Würth, magasins de bricolage"]); runs.push({ a: "Prise de l'appareil (sortie de la rallonge)", court: "prise", t: "ac", L: p.dA, I: Ia, prot: "disjoncteur du circuit de la prise murale (16 A)" }); }
      else runs.push({ a: "Départ de l'appareil (le tore entoure la phase)", court: "départ", t: "ac", L: p.dA, I: Ia, prot: "disjoncteur du départ au tableau" });
      let code = codeDe("e_prise_energie");
      if (!froid) code = repl(code, [['const char* APPAREIL = "Congélateur du garage";', 'const char* APPAREIL = "Appareil mesuré";']]);
      if (pro) code = repl(code, [["double whVeille = 0; unsigned long tDebut = 0;", `double whVeille = 0; unsigned long tDebut = 0;
${ntfyFn("energie-maison-k3p9", 3)}
const float W_ALERTE = ${Math.round(p.wApp * 1.2)};          // au-dessus pendant 10 min : surconsommation
const bool APPAREIL_FROID = ${froid};   // congélateur / frigo : alerte s'il ne démarre plus pendant 3 h
unsigned long tHaut = 0, tBas = 0;`],
        ['    else Serial.println("Module PZEM sans reponse : verifier le cablage");', `    else Serial.println("Module PZEM sans reponse : verifier le cablage");
    if (!isnan(v)) {
      if (W > W_ALERTE) { if (!tHaut) tHaut = millis(); if (millis() - tHaut > 600000UL) ntfy(0, "Surconsommation", String(APPAREIL) + " : " + String(W, 0) + " W depuis 10 min."); } else tHaut = 0;
      if (APPAREIL_FROID) { if (W < SEUIL_VEILLE) { if (!tBas) tBas = millis(); if (millis() - tBas > 3UL * 3600000UL) ntfy(1, "Appareil arrete ?", String(APPAREIL) + " ne demarre plus depuis 3 h : prise, thermostat ou compresseur."); } else tBas = 0; }
    } else ntfy(2, "Mesure en panne", "Le module PZEM ne repond plus.");`]]);
      return { blocs, fils, runs, extra, w12: 0, code, biblio: ["PZEM004Tv30 (Jakub Mandula)"], horsTotal: "",
        conception: ["Module PZEM-004T : il est isolé du 230 V et mesure tension, courant, puissance réelle, facteur de puissance et énergie ; le courant est pris par un tore autour du seul fil de phase.", "L'ESP32 lit le module toutes les 2 s et affiche sur une page web : watts, kWh, coût par jour et projeté sur un an, énergie perdue en veille (sous 5 W).", p.pose === "rallonge" ? "Montage en rallonge : fiche et prise 16 A dans le coffret, l'appareil se branche dessus ; à déplacer d'un appareil à l'autre." : "Montage au tableau : le tore se pose sur le fil de phase du départ, sans couper le circuit ; la tension se prend sur un départ protégé 2 A du coffret.", "Tout le 230 V est dans un coffret fermé, avec disjoncteur 2 A pour l'électronique."].concat(pro ? ["Alertes : " + (froid ? "congélateur qui ne démarre plus depuis 3 h (le compresseur doit tourner plusieurs fois par heure), " : "") + "surconsommation au-dessus de " + Math.round(p.wApp * 1.2) + " W pendant 10 min, module de mesure muet."] : []),
        montage: ["Tout hors tension. Coffret fermé, presse-étoupes en bas.", "PZEM : bornes de tension sur L / N après le disjoncteur 2 A ; tore refermé autour de la PHASE seule (les deux fils ensemble = 0 W).", "PZEM 5V / GND sur le 5 V du convertisseur ; TX → GPIO 16, RX → GPIO 17.", "Régler le convertisseur à 5,1 V avant de brancher la carte, puis téléverser."],
        essais: [["Sortie du convertisseur (carte débranchée)", "5,05 à 5,15 V"], ["Brancher une bouilloire de puissance connue", "puissance affichée ± 5 %"], ["Tension affichée", "220 à 245 V"]].concat(pro && froid ? [["Débrancher l'appareil (régler 3 h à 2 min pour l'essai)", "alerte « appareil arrêté ? »"]] : []),
        chaine: (r) => chaineSecteur(r, [[{ t: "Prise / départ\n" + (p.pose === "rallonge" ? "fiche 16 A" : "tableau"), c: "#8b5a2b" }, { t: "Tore PZEM\nsur la phase", c: "#0c8599" }, { t: "Appareil\n" + p.wApp + " W maxi", c: "#8b5a2b" }]]),
        alertes: ["Le tore ne se referme que sur UN conducteur : jamais autour d'un câble entier."] };
    },
  };

  // =====================================================================================================
  // Recharge des batteries d'outils sur le surplus solaire
  KITS.e_recharge_surplus = {
    params: [
      { id: "niveau", label: "Niveau", type: "sel", def: "base", options: [["base", "Base — marche / arrêt selon la batterie, plage horaire"], ["pro", "Pro — + messages sur le téléphone"]] },
      { id: "sortie", label: "Ce que le montage commande", type: "sel", def: "ond", options: [["ond", "Entrée « remote » de l'onduleur (chargeurs 230 V)"], ["12v", "Chargeurs 12 V branchés sur la batterie"]] },
      { id: "wCh", label: "Puissance des chargeurs", unit: "W", type: "num", def: 150, min: 20, max: 600, step: 10, si: (p) => p.sortie === "12v" },
      { id: "pM", label: "Démarrer au-dessus de", unit: "%", type: "num", def: 95, min: 80, max: 100 },
      { id: "pA", label: "Arrêter sous", unit: "%", type: "num", def: 85, min: 60, max: 95 },
      { id: "hMax", label: "Durée maxi par jour", unit: "h", type: "num", def: 4, min: 1, max: 10 },
      { id: "dC", label: "Câble coffret → chargeurs / onduleur", unit: "m", type: "num", def: 2, min: 0.5, max: 15, step: 0.5 },
    ],
    niveaux: [["base", "Base"], ["pro", "Pro"]],
    compare: [["Décision", "batterie presque pleine ET en charge, plage horaire, durée maxi", "idem"], ["Sécurité", "arrêt si le moniteur ne répond plus, si la batterie se décharge fort", "idem"], ["Suivi", "page web", "+ messages : marche, moniteur injoignable"]],
    evolution: "Même boîtier : Pro ne change que le programme.",
    build(p) {
      const pro = p.niveau === "pro", v12 = p.sortie === "12v", pA = Math.min(p.pA, p.pM - 5);
      const blocs = [], fils = [], runs = [], extra = [];
      blocs.push({ id: "mcu", k: "esp32", side: "M", titre: "ESP32 DevKit", pins: [["VIN (5 V)", "+5V"], ["GND", "GND"], ["3V3 (sortie)", "3V3"]] });
      if (v12) { blocs.push({ id: "out", k: "mosfet", side: "R", titre: "MOSFET → bobine du relais 40 A", pins: [["SIG", null], ["GND (commande)", "GND"], ["V+", "+12V"], ["OUT → bobine (diode 1N4007)", null]] }, { id: "ra", k: "relaisAuto" });
        runs.push({ a: "Chargeurs 12 V (par le relais 40 A)", court: "chargeurs", t: "dc", L: p.dC, I: p.wCh / 12, U: 12, ext: false }); extra.push(["Fusible auto 1,25 × courant des chargeurs + porte-fusible étanche", 1, 6, "porte-fusible ATO / MIDI", "centres auto, Würth"]); }
      else { blocs.push({ id: "out", k: "relais1", side: "R", titre: "Relais → entrée « remote » de l'onduleur", pins: [["IN", null], ["VCC", "+5V"], ["GND", "GND"], ["COM / NO → bornes remote", null]] }); runs.push({ a: "Entrée « remote » de l'onduleur (contact sec)", court: "onduleur", t: "sig", L: p.dC }); }
      fils.push({ a: v12 ? "out.SIG" : "out.IN", b: "mcu.GPIO 26", t: "ON", lab: "recharge" });
      blocs.push({ id: "buck", k: "buck", titre: "Convertisseur 12 V → 5 V" });
      let code = repl(codeDe("e_recharge_surplus"), [
        ["const bool RELAIS_ACTIF_BAS = true;", v12 ? "const bool RELAIS_ACTIF_BAS = false;   // module MOSFET : actif à l'état haut" : "const bool RELAIS_ACTIF_BAS = true;    // module relais à optocoupleur"],
        ["const float PCT_MARCHE = 95, PCT_ARRET = 85;", "const float PCT_MARCHE = " + p.pM + ", PCT_ARRET = " + pA + ";"],
        ["const unsigned long MAX_JOUR = 4UL * 3600000UL;", "const unsigned long MAX_JOUR = " + Math.round(p.hMax) + "UL * 3600000UL;"]]);
      if (pro) code = repl(code, [['String etat = "démarrage";', 'String etat = "démarrage";\n' + ntfyFn("surplus-maison-w5t1", 2)],
        ['{ relais(true); etat = "surplus solaire : recharge en cours"; }', '{ relais(true); etat = "surplus solaire : recharge en cours"; ntfy(0, "Recharge sur surplus : marche", "Batterie " + String(pct, 0) + " %, " + String(amp, 1) + " A."); }'],
        ['if (!lit()) { relais(false); etat = "moniteur de batterie injoignable : arrêt par sécurité"; return; }', 'if (!lit()) { relais(false); etat = "moniteur de batterie injoignable : arrêt par sécurité"; ntfy(1, "Recharge sur surplus", "Moniteur de batterie injoignable : chargeurs arretes."); return; }']]);
      return { blocs, fils, runs, extra, batterie: 12, w12: v12 ? 2 : 0, code, biblio: [], horsTotal: "hors chargeurs et onduleur",
        conception: ["Le montage ne mesure rien lui-même : il lit la page du « Moniteur de batterie solaire » (pourcentage et courant de la batterie) toutes les 15 s.", "Marche quand la batterie dépasse " + p.pM + " % ET se charge encore (le soleil produit plus que la maison ne consomme) ; arrêt sous " + pA + " %, si elle se décharge fort (nuage, gros appareil), hors plage 10 h – 17 h ou après " + Math.round(p.hMax) + " h dans la journée.", v12 ? "Chargeurs 12 V branchés sur la batterie par un relais 40 A, commandé par un module MOSFET ; fusible au plus près de la batterie." : "Le relais ferme l'entrée « remote » de l'onduleur (contact sec, très basse tension) : l'onduleur ne tourne que pendant la recharge, il ne consomme rien à vide le reste du temps.", "Si le moniteur ne répond plus, tout s'arrête par sécurité.", "Alimenté par la batterie solaire (fusible 2 A), aucun 230 V dans le boîtier."].concat(pro ? ["Messages sur le téléphone : recharge en marche, moniteur injoignable."] : []),
        montage: ["Relever l'adresse IP du moniteur de batterie et la mettre dans MONITEUR (en haut du programme).", v12 ? "Relais 40 A près de la batterie ; fusible sur le + batterie, câble de section calculée vers les chargeurs." : "Bornes « remote » de l'onduleur : voir sa notice (deux bornes à court-circuiter pour l'allumer).", "Régler le convertisseur à 5,1 V avant de brancher la carte, puis téléverser."],
        essais: [["Page web du montage", "pourcentage et courant identiques au moniteur"], ["Régler PCT_MARCHE au pourcentage actuel − 1 (essai)", v12 ? "le relais 40 A colle" : "l'onduleur démarre"], ["Débrancher le moniteur", "arrêt immédiat" + (pro ? ", message" : "")]],
        chaine: (r) => [[{ t: "Batterie 12 V\n(installation solaire)", c: "#d62828" }, { t: "Fusible 2 A\nporte-fusible", c: "#d62828" }, { t: "Convertisseur 5 V\nESP32", c: "#f08c00" }, { t: v12 ? "MOSFET\n→ relais 40 A" : "Relais\n→ remote onduleur", c: "#c2255c" }, { t: v12 ? "Chargeurs 12 V\n" + p.wCh + " W" : "Onduleur\n→ chargeurs 230 V", c: "#8b5a2b" }]],
        alertes: ["Batteries lithium d'outils : les recharger avec leur chargeur d'origine, dans un local ventilé, jamais sans surveillance la première fois."] };
    },
  };

  // =====================================================================================================
  // Pompage solaire au fil du soleil (panneau → pompe, sans batterie)
  KITS.e_pompe_fil_soleil = {
    params: [
      { id: "niveau", label: "Niveau", type: "sel", def: "base", options: [["base", "Base — Nano, vitesse réglée sur le soleil, flotteurs"], ["pro", "Pro — ESP32 : page web, minutes de pompage, alerte source à sec"]] },
      { id: "wc", label: "Panneau solaire", unit: "Wc", type: "num", def: 150, min: 50, max: 400, step: 10 },
      { id: "vmp", label: "Tension Vmp du panneau (étiquette)", unit: "V", type: "num", def: 18, min: 16, max: 22, step: 0.1 },
      { id: "wP", label: "Puissance de la pompe 12 V", unit: "W", type: "num", def: 60, min: 10, max: 200, step: 5 },
      { id: "dPv", label: "Câble panneau → coffret", unit: "m", type: "num", def: 5, min: 0.5, max: 30, step: 0.5 },
      { id: "dP", label: "Câble coffret → pompe", unit: "m", type: "num", def: 10, min: 0.5, max: 50, step: 0.5 },
    ],
    niveaux: [["base", "Base"], ["pro", "Pro"]],
    compare: [["Réglage", "vitesse de la pompe ajustée pour garder le panneau à sa tension de meilleure puissance", "idem"], ["Sécurités", "réservoir plein, source à sec (flotteurs), pas assez de soleil", "idem"], ["Suivi", "moniteur série", "page web, minutes de pompage du jour, alerte source à sec"]],
    evolution: "Même coffret, mêmes flotteurs : on remplace le Nano par l'ESP32 et la résistance de 22 kΩ du pont par 15 kΩ.",
    build(p) {
      const pro = p.niveau === "pro", Ipv = p.wc / p.vmp, Ip = p.wP / 12;
      const blocs = [], fils = [], runs = [], extra = [];
      blocs.push({ id: "mcu", k: pro ? "esp32" : "nano", side: "M", titre: pro ? "ESP32 DevKit" : "Arduino Nano", pins: pro ? [["VIN (5 V)", "+5V"], ["GND", "GND"], ["3V3 (sortie)", "3V3"]] : [["5V", "+5V"], ["GND", "GND"]] });
      blocs.push({ id: "vp", titre: "Pont diviseur tension panneau", side: "L", pins: [["haut ← + panneau (100 kΩ)", null], ["bas (" + (pro ? "15" : "22") + " kΩ + 100 nF)", "GND"]] }); fils.push({ a: "vp.haut ← + panneau (100 kΩ)", b: "mcu." + (pro ? "GPIO 34" : "A0"), t: "AN", lab: "tension panneau" });
      blocs.push({ id: "fp", k: "flotteur", side: "L", titre: "Flotteur haut du réservoir", pins: [["contact 1", null], ["contact 2", "GND"]] }); fils.push({ a: "fp.contact 1", b: "mcu." + (pro ? "GPIO 32" : "D4"), t: "ON", lab: "fermé = plein" });
      blocs.push({ id: "fe", k: "flotteur", side: "L", titre: "Flotteur bas de la source", pins: [["contact 1", null], ["contact 2", "GND"]] }); fils.push({ a: "fe.contact 1", b: "mcu." + (pro ? "GPIO 33" : "D5"), t: "ON", lab: "fermé = eau" });
      blocs.push({ id: "out", k: "mosfet", side: "R", titre: "MOSFET → pompe (PWM)", pins: [["SIG", null], ["GND (commande)", "GND"], ["V+ ← + panneau", null], ["OUT → pompe (Schottky 10 A)", null]] }); fils.push({ a: "out.SIG", b: "mcu." + (pro ? "GPIO 25" : "D9"), t: "PWM" });
      blocs.push({ id: "pm", k: "pompeSol" }, { id: "pv", k: "panneau" }, { id: "buck", k: "buck", titre: "Convertisseur panneau → 5 V (entrée jusqu'à 40 V)" });
      extra.push(["Condensateur 2 200 µF 35 V (entrée panneau) + diode Schottky 10 A (roue libre pompe)", 1, 4, "Panasonic FR ; SB1045", "RS, Conrad"], ["Fusible " + fusible(Ipv) + " A + porte-fusible étanche côté panneau", 1, 6, "porte-fusible MC4 ou ATO", "magasins solaire, centres auto"], ["Résistances 100 kΩ, " + (pro ? "15" : "22") + " kΩ, condensateur 100 nF", 1, 0.3, "1 %", "RS, Conrad"]);
      runs.push({ a: "Panneau solaire (+ / −)", court: "panneau", t: "dc", L: p.dPv, I: Ipv, U: p.vmp, ext: true }, { a: "Pompe 12 V", court: "pompe", t: "dc", L: p.dP, I: Ip, U: 12, ext: true }, { a: "Flotteurs (réservoir, source)", court: "flotteurs", t: "sig", L: p.dP });
      let code = repl(codeDe("e_pompe_fil_soleil"), [["const float V_MP = 17.5;", "const float V_MP = " + Number(p.vmp - 0.5).toFixed(1) + ";"], ["const float V_DEPART = 15.0;", "const float V_DEPART = " + Number(p.vmp - 3).toFixed(1) + ";"]]);
      if (pro) code = webESP("Pompage solaire", "pompe-soleil-z2m8") + repl(code, [
        ["const int PIN_VPV = A0;", "const int PIN_VPV = 34;   // ESP32 :"], ["const float R1 = 100000.0, R2 = 22000.0;", "const float R1 = 100000.0, R2 = 15000.0;   // 15 kΩ : le 3,3 V de l'ESP32 couvre jusqu'à 25 V"],
        ["const int PIN_MOSFET = 9;", "const int PIN_MOSFET = 25;"], ["const int PIN_PLEIN = 4;", "const int PIN_PLEIN = 32;"], ["const int PIN_EAU = 5;", "const int PIN_EAU = 33;"],
        ["s / 8.0 * 5.0 / 1023.0", "s / 8.0 * 3.3 / 4095.0"], ["  Serial.begin(9600);\n}", "  Serial.begin(115200); wifiDemarre();\n}"],
        ["  delay(50);\n}", `  static unsigned long tS = 0; static float minutes = 0; static int jourMs = 0;
  if (millis() - tS >= 1000) { tS = millis(); if (marche) minutes += 1 / 60.0;
    if (millis() / 86400000UL != (unsigned long)jourMs) { jourMs = millis() / 86400000UL; minutes = 0; }
    if (!eau) ntfy(0, "Pompage solaire : source a sec", "Le flotteur de la source est bas : pompe arretee.");
    etatWeb = "Panneau <b>" + String(v, 1) + " V</b><br>Pompe : <b>" + String(marche ? String(pwm * 100 / 255) + " %" : String("arrêt")) + "</b><br>" + String(plein ? "Réservoir plein" : (!eau ? "Source à sec" : "Réservoir en remplissage")) + "<br>Pompage depuis 24 h : " + String(minutes, 0) + " min"; }
  attendre(50);
}`]]);
      return { blocs, fils, runs, extra, batterie: Math.round(p.vmp), source: "Électronique alimentée par le panneau, par le convertisseur (entrée jusqu'à 40 V) et un fusible 2 A", w12: 0, code, biblio: [], horsTotal: "hors panneau, pompe et tuyauterie",
        conception: ["Pas de batterie : la pompe tourne quand il y a du soleil. La carte règle sa vitesse (PWM) pour garder le panneau vers " + fr(p.vmp - 0.5, 1) + " V, sa tension de meilleure puissance : la pompe démarre plus tôt le matin et pompe plus par temps voilé qu'en branchement direct.", "Démarrage au-dessus de " + fr(p.vmp - 2, 1) + " V, arrêt si la vitesse tombe trop bas ; 30 s d'attente entre deux démarrages.", "Flotteur haut du réservoir : arrêt quand il est plein. Flotteur bas de la source : la pompe ne tourne jamais à sec.", "MOSFET logique avec diode Schottky de roue libre et condensateur 2 200 µF sur l'entrée panneau (le panneau ne supporte pas les à-coups de courant).", "Panneau " + p.wc + " Wc ≈ " + fr(Ipv, 1) + " A sous " + fr(p.vmp, 1) + " V ; pompe " + p.wP + " W ≈ " + fr(Ip, 1) + " A. " + (p.wc < p.wP * 1.3 ? "Le panneau est juste pour la pompe : prévoir au moins " + Math.round(p.wP * 1.5) + " Wc pour qu'elle tourne plusieurs heures par jour." : "Le panneau est bien dimensionné pour la pompe.")].concat(pro ? ["Page web (Wi-Fi du jardin, ou point d'accès propre si hors de portée) : tension du panneau, vitesse, état des flotteurs, minutes de pompage ; alerte quand la source est à sec."] : []),
        montage: ["Panneau orienté plein sud, incliné de 30 à 40°.", "Coffret à l'ombre, près de la pompe ; condensateur et diode directement sur les bornes.", "Pont diviseur : 100 kΩ du + panneau vers l'entrée analogique, " + (pro ? "15" : "22") + " kΩ vers le GND, 100 nF en parallèle.", "Régler le convertisseur à 5,1 V avant de brancher la carte, puis téléverser et ajuster CAL avec un multimètre."],
        essais: [["Tension panneau au multimètre / affichée", "écart < 2 % après réglage de CAL"], ["Plein soleil, flotteurs en position « eau »", "la pompe accélère jusqu'à garder le panneau vers " + fr(p.vmp - 0.5, 1) + " V"], ["Lever le flotteur du réservoir", "arrêt de la pompe"], ["Cacher la moitié du panneau", "la pompe ralentit sans caler"]],
        chaine: (r) => [[{ t: "Panneau " + p.wc + " Wc\nVmp " + fr(p.vmp, 1) + " V", c: "#e9b400" }, { t: "Fusible " + fusible(Ipv) + " A\n+ 2 200 µF", c: "#d62828" }, { t: "MOSFET (PWM)\n+ Schottky", c: "#c2255c" }, { t: "Pompe 12 V\n" + p.wP + " W", c: "#1c7ed6" }], [{ t: "Panneau", c: "#e9b400" }, { t: "Fusible 2 A", c: "#d62828" }, { t: "Convertisseur 5 V\n" + (pro ? "ESP32" : "Nano"), c: "#f08c00" }]],
        alertes: ["Vérifier que la pompe accepte la tension à vide du panneau (Voc ≈ 22 V) si le MOSFET reste passant : pompes « solaires » 12–24 V conseillées."] };
    },
  };
  LIB.panneau = { nom: "Panneau solaire « 12 V » (Vmp ≈ 18 V)", ref: "panneau monocristallin 36 cellules", ou: "magasins solaire, Amazon", prix: 90, din: 0 };

  // =====================================================================================================
  // Suiveur solaire 1 axe
  KITS.e_tracker = {
    params: [
      { id: "niveau", label: "Niveau", type: "sel", def: "base", options: [["base", "Base — Nano, suit le soleil, retour le soir, mise à plat par vent fort"], ["pro", "Pro — ESP32 : page web, alerte vérin bloqué ou vent fort"]] },
      { id: "act", label: "Actionneur", type: "sel", def: "verin", options: [["verin", "Vérin 12 V à fins de course"], ["moto", "Motoréducteur 12 V + fins de course"]] },
      { id: "iM", label: "Courant de l'actionneur", unit: "A", type: "num", def: 4, min: 1, max: 20, step: 0.5 },
      { id: "dM", label: "Câble coffret → actionneur", unit: "m", type: "num", def: 3, min: 0.5, max: 20, step: 0.5 },
      { id: "dL", label: "Câble coffret → capteur de soleil", unit: "m", type: "num", def: 3, min: 0.5, max: 20, step: 0.5 },
    ],
    niveaux: [["base", "Base"], ["pro", "Pro"]],
    compare: [["Suivi", "2 photorésistances séparées par une cloison, correction chaque minute", "idem"], ["Sécurités", "fins de course, retour à l'est la nuit, mise à plat par vent fort", "idem + alerte si une butée n'est pas atteinte (vérin bloqué)"], ["Suivi", "moniteur série", "page web, messages"]],
    evolution: "Même coffret, même pont en H : on remplace le Nano par l'ESP32.",
    build(p) {
      const pro = p.niveau === "pro", V = pro ? "3V3" : "+5V", pin = (n, g) => pro ? "GPIO " + g : n;
      const blocs = [], fils = [], runs = [], extra = [];
      blocs.push({ id: "mcu", k: pro ? "esp32" : "nano", side: "M", titre: pro ? "ESP32 DevKit" : "Arduino Nano", pins: pro ? [["VIN (5 V)", "+5V"], ["GND", "GND"], ["3V3 (sortie)", "3V3"]] : [["5V", "+5V"], ["GND", "GND"]] });
      blocs.push({ id: "le", k: "ldr", side: "L", titre: "LDR est (10 kΩ vers GND)", pins: [["patte 1", V], ["patte 2", null]] }); fils.push({ a: "le.patte 2", b: "mcu." + pin("A0", 34), t: "AN" });
      blocs.push({ id: "lo", k: "ldr", side: "L", titre: "LDR ouest (10 kΩ vers GND)", pins: [["patte 1", V], ["patte 2", null]] }); fils.push({ a: "lo.patte 2", b: "mcu." + pin("A1", 35), t: "AN" });
      blocs.push({ id: "fc", k: "fdc", side: "L", titre: "Fins de course est / ouest", pins: [["est", null], ["ouest", null], ["commun", "GND"]] }); fils.push({ a: "fc.est", b: "mcu." + pin("D2", 32), t: "ON" }, { a: "fc.ouest", b: "mcu." + pin("D3", 33), t: "ON" });
      blocs.push({ id: "vt", titre: "Interrupteur tempête / anémomètre", side: "L", pins: [["contact 1", null], ["contact 2", "GND"]] }); fils.push({ a: "vt.contact 1", b: "mcu." + pin("D4", 27), t: "ON", lab: "fermé = vent fort" });
      blocs.push({ id: "hb", k: "bts", side: "R", titre: "Pont en H BTS7960", pins: [["RPWM", null], ["LPWM", null], ["R_EN / L_EN", "+5V"], ["VCC / GND", "+5V"], ["B+ / B− ← +12 V (fusible)", "+12V"], ["M+ / M− → " + (p.act === "verin" ? "vérin" : "moteur"), null]] });
      fils.push({ a: "hb.RPWM", b: "mcu." + pin("D8", 25), t: "PWM", lab: "vers l'est" }, { a: "hb.LPWM", b: "mcu." + pin("D9", 26), t: "PWM", lab: "vers l'ouest" });
      blocs.push({ id: "ac", k: p.act === "verin" ? "verin" : "motoreduc" }, { id: "buck", k: "buck", titre: "Convertisseur 12 V → 5 V" });
      extra.push(["Tube opaque + cloison (abri des 2 LDR), résistances 2 × 10 kΩ", 1, 3, "tube PVC Ø 32 + plaque", "magasins de bricolage"], ["Pivot du châssis (paliers, axe) et attaches du vérin", 1, 40, "paliers UCP / chapes", "Würth, magasins de bricolage"]);
      runs.push({ a: p.act === "verin" ? "Vérin 12 V" : "Motoréducteur 12 V", court: "actionneur", t: "dc", L: p.dM, I: p.iM, U: 12, ext: true }, { a: "Capteur de soleil (2 LDR) + fins de course", court: "capteurs", t: "sig", L: p.dL });
      let code = codeDe("e_tracker");
      if (pro) code = webESP("Suiveur solaire", "suiveur-soleil-h7d3") + repl(code, [
        ["const int LDR_EST = A0, LDR_OUEST = A1;", "const int LDR_EST = 34, LDR_OUEST = 35;   // ESP32 (entrées analogiques 0–4095) ;"], ["const int IN1 = 8, IN2 = 9;", "const int IN1 = 25, IN2 = 26;"], ["const int FC_EST = 2, FC_OUEST = 3;", "const int FC_EST = 32, FC_OUEST = 33;"], ["const int PIN_VENT = 4;", "const int PIN_VENT = 27;"],
        ["const int ECART = 40;", "const int ECART = 160;"], ["const int SEUIL_NUIT = 80;", "const int SEUIL_NUIT = 320;"],
        ["while (!butee(s) && millis() - t0 < maxi) delay(10); moteur(0); }", "while (!butee(s) && millis() - t0 < maxi) attendre(10); moteur(0); if (!butee(s)) ntfy(0, \"Suiveur solaire : butee non atteinte\", \"Verin bloque, fin de course ou alimentation a verifier.\"); }"],
        ["  Serial.begin(9600);", "  Serial.begin(115200); wifiDemarre();"],
        ['Serial.println("Vent fort : panneau a plat"); }', 'Serial.println("Vent fort : panneau a plat"); ntfy(1, "Suiveur solaire", "Vent fort : panneau mis a plat."); etatWeb = "<b>Vent fort : panneau à plat</b>"; }'],
        ["    delay(1000); return;", "    attendre(1000); return;"], ["  if (t - tCorr < PERIODE) return;", "  if (t - tCorr < PERIODE) { web.handleClient(); return; }"],
        ['  Serial.print("Est "); Serial.print(e); Serial.print("  Ouest "); Serial.println(o);', '  Serial.print("Est "); Serial.print(e); Serial.print("  Ouest "); Serial.println(o);\n  etatWeb = "Lumière est " + String(e) + " · ouest " + String(o) + "<br>" + String(e < SEUIL_NUIT && o < SEUIL_NUIT ? "Nuit : en attente du matin" : "Suivi du soleil") + "<br>Butées : " + String(butee(1) ? "EST " : "") + String(butee(-1) ? "OUEST" : "");']]);
      return { blocs, fils, runs, extra, batterie: 12, w12: 12 * p.iM, code, biblio: [], horsTotal: "hors châssis et panneaux",
        conception: ["Deux photorésistances de part et d'autre d'une cloison : le panneau tourne jusqu'à ce qu'elles reçoivent la même lumière. Correction toutes les minutes par petits pas (le soleil avance de 0,25° par minute) : l'actionneur ne travaille que quelques secondes par heure.", "Le soir, après 30 min de nuit, retour en butée est pour le matin.", "Vent fort (interrupteur tempête ou contact d'anémomètre) : mise à plat, moins de prise au vent.", "Pont en H BTS7960 (43 A) : largement dimensionné pour un " + (p.act === "verin" ? "vérin" : "motoréducteur") + " de " + fr(p.iM, 1) + " A, il encaisse le courant de démarrage.", "Fins de course câblés au montage EN PLUS de ceux du vérin : le programme sait où il est.", "Alimenté par la batterie de l'installation solaire (fusible 2 A pour l'électronique, fusible de l'actionneur séparé)."].concat(pro ? ["Page web et messages : vérin qui n'atteint pas sa butée (bloqué, câble coupé), mise à plat par vent fort."] : []),
        montage: ["Monter le capteur (2 LDR + cloison) sur le cadre du panneau, dans son plan, cloison orientée nord-sud.", "Fins de course aux deux extrémités de la course ; régler T_PLAT (temps pour mettre à plat depuis l'est) en chronométrant.", "Régler le convertisseur à 5,1 V avant de brancher la carte, puis téléverser.", "Premier essai panneau démonté ou à faible vitesse : vérifier le sens (vers l'est = RPWM)."],
        essais: [["Cacher la LDR ouest", "le panneau tourne vers l'est puis s'arrête à l'équilibre"], ["Appuyer sur une fin de course pendant un mouvement", "arrêt immédiat dans ce sens"], ["Fermer l'interrupteur tempête", "mise à plat" + (pro ? ", message" : "")]],
        chaine: (r) => [[{ t: "Batterie 12 V\n(installation solaire)", c: "#d62828" }, { t: "Fusible " + fusible(p.iM) + " A", c: "#d62828" }, { t: "Pont en H\nBTS7960", c: "#c2255c" }, { t: p.act === "verin" ? "Vérin 12 V" : "Motoréducteur 12 V", c: "#1c7ed6" }], [{ t: "Batterie 12 V", c: "#d62828" }, { t: "Fusible 2 A", c: "#d62828" }, { t: "Convertisseur 5 V\n" + (pro ? "ESP32" : "Nano"), c: "#f08c00" }]],
        alertes: ["Le châssis doit tenir au vent même si l'électronique est en panne : le suiveur s'ajoute à une structure calculée pour le vent, il ne la remplace pas."] };
    },
  };
  // =====================================================================================================
  // composants de la vague « solaire, poulailler, ruche »
  Object.assign(LIB, {
    pir: { nom: "Détecteur de mouvement PIR HC-SR501 en boîtier étanche", ref: "HC-SR501 + boîtier IP65 à lentille", ou: "Conrad, AZ-Delivery", prix: 6, din: 0, ma5: 1 },
    esp32lp: { w: 58, h: 26, nom: "ESP32 basse consommation (FireBeetle ESP32-E ou LOLIN D32)", ref: "DFRobot DFR0654 FireBeetle 2 ESP32-E ou Wemos LOLIN D32", ou: "Gotronic, RS, AZ-Delivery", prix: 12, din: 0, ma5: 0 },
    demipont: { nom: "Demi-ponts de jauge 50 kg (pèse-personne), lot de 4, + carte de liaison", ref: "kit 4 × 50 kg + HX711", ou: "AZ-Delivery, Amazon", prix: 8, din: 0 },
    shunt: { nom: "Shunt 50 A / 75 mV sur socle (ou 100 A / 75 mV)", ref: "shunt FL-2 sur socle bakélite", ou: "Conrad, Amazon", prix: 9, din: 0 },
  });

  // =====================================================================================================
  // Compteur de production solaire (installation 12 / 24 V)
  KITS.e_production_solaire = {
    params: [
      { id: "niveau", label: "Niveau", type: "sel", def: "base", options: [["base", "Base — puissance en direct, kWh jour / mois / an, page web"], ["pro", "Pro — + alertes : production anormalement faible, capteur absent, bilan quotidien"]] },
      { id: "u", label: "Tension de l'installation", unit: "V", type: "sel", def: "12", options: [["12", "12 V"], ["24", "24 V"]] },
      { id: "pos", label: "Où mesurer", type: "sel", def: "reg", options: [["reg", "Sortie du régulateur, vers la batterie (conseillé, MPPT ou PWM)"], ["pv", "Entre panneaux et régulateur (12 V et régulateur PWM seulement)"]] },
      { id: "wc", label: "Puissance crête des panneaux", unit: "Wc", type: "num", def: 400, min: 50, max: 2000, step: 10 },
      { id: "dS", label: "Câble coffret → shunt", unit: "m", type: "num", def: 1, min: 0.3, max: 10, step: 0.1 },
    ],
    niveaux: [["base", "Base"], ["pro", "Pro"]],
    compare: [["Mesure", "puissance en direct, kWh du jour, d'hier, du mois, de l'année, depuis le début (gardés en mémoire)", "idem"], ["Repères", "kWh par kWc, valeur en €", "idem"], ["Alertes", "—", "journée d'été très faible (panneaux sales, ombre, disjoncteur PV ouvert), capteur absent, bilan chaque matin"]],
    evolution: "Même boîtier, même shunt : Pro ne change que le programme.",
    build(p) {
      const pro = p.niveau === "pro", U = Number(p.u), pos = U === 24 ? "reg" : p.pos, Imax = pos === "pv" ? p.wc / 18 : p.wc / (U * 0.9), gros = Imax > 40;
      const blocs = [], fils = [], runs = [], extra = [];
      blocs.push({ id: "mcu", k: "esp32", side: "M", titre: "ESP32 DevKit", pins: [["VIN (5 V)", "+5V"], ["GND", "GND"], ["3V3 (sortie)", "3V3"]] });
      blocs.push({ id: "ina", k: "ina226", side: "L", titre: "INA226 (retirer R100) + shunt " + (gros ? "100" : "50") + " A / 75 mV", pins: [["IN+ / IN− ← vis de mesure du shunt", null], ["VBUS ← " + (pos === "pv" ? "+ panneaux" : "+ batterie") + " (fusible 0,5 A)", null], ["VCC", "3V3"], ["GND", "GND"], ["SDA", null], ["SCL", null]] });
      fils.push({ a: "ina.SDA", b: "mcu.GPIO 21", t: "I2C" }, { a: "ina.SCL", b: "mcu.GPIO 22", t: "I2C" });
      blocs.push({ id: "sh", k: "shunt", titre: "Shunt " + (gros ? "100" : "50") + " A / 75 mV" }, { id: "buck", k: "buck", titre: "Convertisseur " + U + " V → 5 V" });
      extra.push(["Fusible 0,5 A + porte-fusible (fil VBUS)", 1, 4, "porte-fusible en ligne 5 × 20", "RS, Conrad"]);
      runs.push({ a: "Shunt (fils de mesure IN+ / IN− et VBUS, torsadés)", court: "shunt", t: "sig", L: p.dS });
      let code = repl(codeDe("e_production_solaire"), [["const float WC = 400;", "const float WC = " + Math.round(p.wc) + ";"]]);
      if (gros) code = repl(code, [["const float SHUNT_OHM = 0.0015, I_MAX = 50.0;   // shunt 50 A / 75 mV", "const float SHUNT_OHM = 0.00075, I_MAX = 100.0; // shunt 100 A / 75 mV"]]);
      if (pro) code = repl(code, [["Preferences prefs;", "Preferences prefs;\n" + ntfyFn("solaire-maison-v4n6", 3)],
        ["      if (jJ >= 0 && tm.tm_yday != jJ) { whHier = whJour; whJour = 0; pMaxJour = 0; sauve(); }", `      if (jJ >= 0 && tm.tm_yday != jJ) { whHier = whJour; whJour = 0; pMaxJour = 0; sauve();
        ntfy(0, "Production d'hier", String(whHier / 1000.0, 2) + " kWh (" + String(whHier / WC, 1) + " kWh/kWc), mois " + String(whMois / 1000.0, 1) + " kWh.");
        if (tm.tm_mon >= 3 && tm.tm_mon <= 8 && whHier < WC * 0.4) ntfy(1, "Production tres faible", "Hier " + String(whHier / 1000.0, 2) + " kWh en pleine saison : panneaux sales, ombre, cable ou disjoncteur des panneaux ?"); }`],
        ["    if (millis() - tSauve > 600000UL) { tSauve = millis(); sauve(); }", "    if (millis() - tSauve > 600000UL) { tSauve = millis(); sauve(); if (!capteur) ntfy(2, \"Compteur solaire\", \"Capteur INA226 absent : verifier le cablage.\"); }"]]);
      return { blocs, fils, runs, extra, batterie: U, w12: 0, code, biblio: ["INA226 (Rob Tillaart)"], horsTotal: "hors panneaux",
        conception: [pos === "pv" ? "Shunt sur le fil − entre les panneaux et le régulateur : on mesure tout ce que produisent les panneaux (12 V et régulateur PWM : la tension des panneaux reste sous les 36 V que supporte l'INA226)." : "Shunt sur le fil − entre la sortie du régulateur et la batterie : on mesure l'énergie réellement mise à disposition (panneaux moins les pertes du régulateur). C'est la seule mesure juste avec un régulateur MPPT, et la tension reste sous les 36 V de l'INA226" + (U === 24 ? " (les panneaux d'une installation 24 V dépassent 40 V à vide)." : "."), "Shunt " + (gros ? "100" : "50") + " A / 75 mV pour " + fr(Imax, 0) + " A maxi attendus ; le module INA226 a sa résistance R100 retirée, il mesure la tension aux bornes du shunt externe.", "Compteurs jour, hier, mois, année et total gardés dans la mémoire de l'ESP32 (sauvegarde toutes les 10 min et à minuit) : une coupure ne les remet pas à zéro.", "Repère affiché : une bonne journée d'été ≈ 5 kWh par kWc, une journée grise d'hiver 0,3 à 1.", "Alimenté par la batterie (fusible 2 A), page /json lue par le tableau de bord de la maison."].concat(pro ? ["Alertes : bilan chaque matin, journée de pleine saison sous 0,4 kWh par kWc (panneaux sales, ombre, câble ou disjoncteur des panneaux), capteur absent."] : []),
        montage: ["Tout hors tension (couvrir les panneaux). Shunt sur le fil − " + (pos === "pv" ? "des panneaux, avant le régulateur." : "entre la sortie du régulateur et la batterie."), "Fils de mesure IN+ / IN− sur les petites vis du shunt, torsadés jusqu'au module ; VBUS par un fusible 0,5 A.", "Dessouder (ou couper) la résistance R100 du module INA226.", "Régler le convertisseur à 5,1 V avant de brancher la carte, puis téléverser."],
        essais: [["Courant affiché / pince ampèremétrique en plein soleil", "écart < 3 % (sinon inverser SENS ou vérifier le shunt)"], ["Tension affichée / multimètre", "écart < 1 %"], ["Couper puis remettre l'alimentation", "les compteurs du jour sont conservés"]],
        chaine: (r) => [[{ t: "Panneaux\n" + p.wc + " Wc", c: "#e9b400" }, { t: "Régulateur", c: "#495057" }, { t: "Shunt\n" + (pos === "pv" ? "(avant)" : "(après)") + " le régulateur", c: "#0c8599" }, { t: "Batterie " + U + " V", c: "#d62828" }], [{ t: "Batterie " + U + " V", c: "#d62828" }, { t: "Fusible 2 A", c: "#d62828" }, { t: "Convertisseur 5 V\nESP32 + INA226", c: "#f08c00" }]],
        alertes: [] };
    },
  };

  // =====================================================================================================
  // Poulailler : éclairage d'hiver, alarme anti-prédateurs, abreuvoir hors-gel
  KITS.e_poulailler_securite = {
    params: [
      { id: "niveau", label: "Niveau", type: "sel", def: "base", options: [["base", "Base — Nano + horloge, autonome"], ["pro", "Pro — ESP32 : alerte intrusion et eau gelée sur le téléphone, page web"]] },
      { id: "alim", label: "Alimentation", type: "sel", def: "secteur", options: [["secteur", "Secteur 230 V (coffret)"], ["bat", "Batterie 12 V + panneau solaire"]] },
      { id: "wLed", label: "Ruban LED blanc chaud 12 V", unit: "W", type: "num", def: 5, min: 2, max: 20 },
      { id: "wAbr", label: "Chauffe-abreuvoir 12 V", unit: "W", type: "num", def: 25, min: 10, max: 60 },
      { id: "dP", label: "Câble coffret → détecteur et sirène", unit: "m", type: "num", def: 6, min: 1, max: 30, step: 0.5 },
      { id: "dA", label: "Câble coffret → abreuvoir", unit: "m", type: "num", def: 3, min: 0.5, max: 20, step: 0.5 },
    ],
    niveaux: [["base", "Base"], ["pro", "Pro"]],
    compare: [["Éclairage", "aube progressive le matin en hiver pour 14 h de jour", "idem"], ["Alarme", "détecteur de mouvement la nuit → sirène + projecteur 20 s", "idem + message « intrusion » sur le téléphone"], ["Abreuvoir", "hors-gel : chauffe sous 2 °C, arrêt à 5 °C", "idem + alerte « eau gelée »"], ["Suivi", "moniteur série", "page web"]],
    evolution: "Même coffret, mêmes capteurs : on remplace le Nano par l'ESP32.",
    build(p) {
      const pro = p.niveau === "pro", bat = p.alim === "bat", V = pro ? "3V3" : "+5V", pin = (n, g) => pro ? "GPIO " + g : n;
      const blocs = [], fils = [], runs = [], extra = [];
      blocs.push({ id: "mcu", k: pro ? "esp32" : "nano", side: "M", titre: pro ? "ESP32 DevKit" : "Arduino Nano", pins: pro ? [["VIN (5 V)", "+5V"], ["GND", "GND"], ["3V3 (sortie)", "3V3"]] : [["5V", "+5V"], ["GND", "GND"]] });
      blocs.push({ id: "rtc", k: "rtc", side: "L", titre: "Horloge DS3231 (pile CR2032)", pins: [["VCC", V], ["GND", "GND"], ["SDA", null], ["SCL", null]] }); fils.push({ a: "rtc.SDA", b: "mcu." + pin("A4", 21), t: "I2C" }, { a: "rtc.SCL", b: "mcu." + pin("A5", 22), t: "I2C" });
      blocs.push({ id: "pir", k: "pir", side: "L", titre: "Détecteur PIR (devant la trappe)", pins: [["VCC", "+5V"], ["GND", "GND"], ["OUT", null]] }); fils.push({ a: "pir.OUT", b: "mcu." + pin("D2", 27), t: "ON" });
      blocs.push({ id: "arm", titre: "Interrupteur « alarme armée »", side: "L", pins: [["contact 1", null], ["contact 2", "GND"]] }); fils.push({ a: "arm.contact 1", b: "mcu." + pin("D3", 32), t: "ON" });
      blocs.push({ id: "ds", k: "ds18", side: "L", titre: "DS18B20 dans l'eau de l'abreuvoir", pins: [["rouge", V], ["noir", "GND"], ["jaune DATA (4,7 kΩ vers " + V + ")", null]] }); fils.push({ a: "ds.jaune DATA (4,7 kΩ vers " + V + ")", b: "mcu." + pin("D4", 4), t: "DATA" });
      blocs.push({ id: "led", k: "mosfet", side: "R", titre: "MOSFET → ruban LED 12 V", pins: [["SIG", null], ["GND (commande)", "GND"], ["V+", "+12V"], ["OUT → ruban LED", null]] }); fils.push({ a: "led.SIG", b: "mcu." + pin("D9", 25), t: "PWM", lab: "aube" });
      blocs.push({ id: "sir", k: "relais1", side: "R", titre: "Relais → sirène + projecteur 12 V", pins: [["IN", null], ["VCC", "+5V"], ["GND", "GND"], ["COM ← +12 V (fusible)", "+12V"], ["NO → sirène, projecteur", null]] }); fils.push({ a: "sir.IN", b: "mcu." + pin("D7", 26), t: "ON" });
      blocs.push({ id: "abr", k: "relais1", side: "R", titre: "Relais → chauffe-abreuvoir 12 V", pins: [["IN", null], ["VCC", "+5V"], ["GND", "GND"], ["COM ← +12 V (fusible)", "+12V"], ["NO → chauffe-abreuvoir", null]] }); fils.push({ a: "abr.IN", b: "mcu." + pin("D8", 33), t: "ON" });
      blocs.push({ id: "buck", k: "buck", titre: "Convertisseur 12 V → 5 V" });
      extra.push(["Ruban LED blanc chaud 12 V " + p.wLed + " W (2 700 K) en profilé alu étanche", 1, 12, "ruban 12 V IP65 2 700 K", "Conrad, magasins de bricolage"], ["Sirène 12 V extérieure + projecteur LED 12 V 10 W", 1, 25, "sirène 12 V 110 dB ; projecteur 12 V", "Conrad, centres auto"], ["Chauffe-abreuvoir 12 V " + p.wAbr + " W (socle chauffant)", 1, 25, "socle chauffant 12 V pour abreuvoir", "magasins agricoles, Amazon"], ["Interrupteur à clé ou à bascule étanche « alarme »", 1, 6, "interrupteur IP65", "RS, Conrad"]);
      if (bat) extra.push(["Batterie AGM 12 V 40 Ah + panneau 100 Wc + régulateur PWM 10 A", 1, 190, "AGM 12 V 40 Ah ; panneau 100 Wc", "magasins solaire, centres auto"]);
      runs.push({ a: "Détecteur PIR + sirène + projecteur", court: "alarme", t: "dc", L: p.dP, I: 1.5, U: 12, ext: true }, { a: "Chauffe-abreuvoir 12 V + sonde", court: "abreuvoir", t: "dc", L: p.dA, I: p.wAbr / 12, U: 12, ext: true }, { a: "Ruban LED (dans le poulailler)", court: "LED", t: "dc", L: 2, I: p.wLed / 12, U: 12, ext: false });
      let code = codeDe("e_poulailler_securite");
      if (pro) code = webESP("Poulailler", "poulailler-securite-b6x1") + repl(code, [
        ["const int PIN_LED = 9;", "const int PIN_LED = 25;"], ["const int PIN_PIR = 2;", "const int PIN_PIR = 27;"], ["const int PIN_ARME = 3;", "const int PIN_ARME = 32;"], ["const int PIN_SIRENE = 7;", "const int PIN_SIRENE = 26;"], ["const int PIN_ABREUV = 8;", "const int PIN_ABREUV = 33;"],
        ["  Serial.begin(9600);", "  Serial.begin(115200); wifiDemarre();"],
        ['Serial.println("INTRUSION"); }', 'Serial.println("INTRUSION"); ntfy(0, "Poulailler : intrusion", "Mouvement devant le poulailler a " + String(n.hour()) + "h" + String(n.minute()) + " : sirene declenchee."); }'],
        ['Serial.println(chauffe ? " C  chauffe" : " C"); }', 'Serial.println(chauffe ? " C  chauffe" : " C");\n    if (t > -100 && t < 0.5) ntfy(1, "Poulailler : eau gelee ?", "Eau de l\'abreuvoir a " + String(t, 1) + " C malgre le chauffage.");\n    etatWeb = String(n.hour()) + " h " + String(n.minute()) + "<br>Eau de l\'abreuvoir : <b>" + String(t, 1) + " °C</b>" + String(chauffe ? " (chauffe)" : "") + "<br>Alarme : <b>" + String(digitalRead(PIN_ARME) == LOW ? "armée" : "désarmée") + "</b>" + String(tSirene ? " — INTRUSION" : "") + "<br>Éclairage : " + String(lumiere(m, n.month()) * 100 / 200) + " %"; }'],
        ["  delay(200);\n}", "  attendre(200);\n}"]]);
      return { blocs, fils, runs, extra, batterie: bat ? 12 : null, w12: p.wLed + p.wAbr + 15, code, biblio: ["RTClib (Adafruit)", "OneWire", "DallasTemperature (Miles Burton)"], horsTotal: "hors poulailler",
        conception: ["Éclairage d'hiver seulement le matin : la lumière s'allume avant l'aube (montée progressive sur 30 min) pour atteindre 14 h de jour ; le soir, coucher naturel (les poules rejoignent le perchoir à la tombée du jour). L'horloge à pile garde l'heure sans courant.", "Alarme armée par l'interrupteur, active de 19 h à 8 h : un mouvement devant la trappe déclenche sirène et projecteur 20 s (fait fuir renard, fouine).", "Abreuvoir hors-gel : chauffe sous 2 °C, arrêt à 5 °C, sonde dans l'eau.", bat ? "Sur batterie : le chauffe-abreuvoir de " + p.wAbr + " W est le gros consommateur (≈ " + fr(p.wAbr / 12 * 10, 0) + " Ah par nuit de gel de 10 h) : batterie 40 Ah et panneau 100 Wc au minimum, et socle chauffant le plus petit possible." : "Coffret au sec dans le poulailler ou à côté, alimentation 12 V sur rail DIN, différentiel 30 mA en amont."].concat(pro ? ["Messages sur le téléphone : intrusion (avec l'heure), eau gelée malgré le chauffage ; page web d'état."] : []),
        montage: ["Ruban LED au plafond, côté perchoirs ; détecteur à 1,5 m, orienté vers l'approche (pas vers les arbres qui bougent).", "Sonde DS18B20 dans l'abreuvoir, fixée en bas (l'eau gèle d'abord en surface).", "Régler le convertisseur à 5,1 V avant de brancher la carte, puis téléverser (l'heure se règle au téléversement)."],
        essais: [["Passer devant le détecteur, alarme armée, la nuit (ou avancer l'heure pour l'essai)", "sirène + projecteur 20 s" + (pro ? ", message" : "")], ["Sonde dans un verre d'eau glacée", "chauffe-abreuvoir en marche sous 2 °C"], ["Moniteur série vers 6 h en hiver", "éclairage qui monte progressivement"]],
        chaine: (r) => [[{ t: bat ? "Batterie 12 V\n+ panneau" : "Secteur 230 V\n(30 mA)", c: bat ? "#d62828" : "#8b5a2b" }, { t: bat ? "Fusible 2 A\n+ fusible charges" : "Disjoncteur 2 A\nAlimentation 12 V", c: "#d62828" }, { t: "Relais / MOSFET\nsirène, abreuvoir, LED", c: "#c2255c" }, { t: "Convertisseur 5 V\n" + (pro ? "ESP32" : "Nano"), c: "#f08c00" }]],
        alertes: ["Une alarme ne remplace pas une trappe et un grillage solides : elle fait fuir, elle n'arrête pas."] };
    },
  };

  // =====================================================================================================
  // Ruche connectée (Wi-Fi, sur batterie)
  KITS.e_ruche = {
    params: [
      { id: "niveau", label: "Niveau", type: "sel", def: "base", options: [["base", "Base — poids, température, essaimage, réserves basses, bilan du jour"], ["pro", "Pro — + tension de la batterie, alerte vol ou ruche renversée"]] },
      { id: "res", label: "Seuil « réserves basses » (poids total)", unit: "kg", type: "num", def: 12, min: 5, max: 40 },
      { id: "per", label: "Mesure toutes les", unit: "min", type: "num", def: 30, min: 10, max: 120, step: 5 },
    ],
    niveaux: [["base", "Base"], ["pro", "Pro"]],
    compare: [["Mesures", "poids (miellée, réserves), température au-dessus du couvain", "idem + tension de la batterie"], ["Alertes", "essaimage (perte brutale), réserves basses, bilan du jour", "+ batterie faible, vol ou ruche renversée"], ["Énergie", "batterie 18650 + panneau 2 W, sommeil profond entre deux mesures", "idem"]],
    evolution: "Même balance, même boîtier : Pro ajoute un pont diviseur pour lire la batterie.",
    build(p) {
      const pro = p.niveau === "pro";
      const blocs = [], fils = [], runs = [], extra = [];
      blocs.push({ id: "mcu", k: "esp32lp", side: "M", titre: "ESP32 basse consommation", pins: [["3V3 ← régulateur", "3V3"], ["GND", "GND"]] });
      blocs.push({ id: "hx", k: "hx711", side: "L", titre: "HX711 (balance)", pins: [["E+ E− A+ A− ← demi-ponts", null], ["VCC", "3V3"], ["GND", "GND"], ["DT", null], ["SCK", null]] }); fils.push({ a: "hx.DT", b: "mcu.GPIO 16", t: "DATA" }, { a: "hx.SCK", b: "mcu.GPIO 17", t: "DATA" });
      blocs.push({ id: "ds", k: "ds18", side: "L", titre: "DS18B20 au-dessus du couvain", pins: [["rouge", "3V3"], ["noir", "GND"], ["jaune DATA (4,7 kΩ vers 3V3)", null]] }); fils.push({ a: "ds.jaune DATA (4,7 kΩ vers 3V3)", b: "mcu.GPIO 4", t: "DATA" });
      if (pro) { blocs.push({ id: "vb", titre: "Pont 100 kΩ / 100 kΩ (batterie)", side: "L", pins: [["haut ← + batterie", null], ["bas", "GND"]] }); fils.push({ a: "vb.haut ← + batterie", b: "mcu.GPIO 35", t: "AN", lab: "batterie ÷ 2" }); }
      blocs.push({ id: "cel", k: "demipont" });
      extra.push(["2 plateaux en contreplaqué marine 18 mm (balance sous la ruche) + 4 pieds", 1, 20, "CTP marine 18 mm", "magasins de bricolage"], ["Boîtier étanche IP65 sous le plateau + presse-étoupes", 1, 9, "boîtier ABS 120 × 80", "RS, Conrad"]);
      runs.push({ a: "Demi-ponts → HX711", L: 1, ref: "fils des demi-ponts (soudés sur la carte de liaison)", note: "Les 4 demi-ponts aux 4 coins, sous le plateau du haut ; câblage du kit à respecter." }, { a: "Sonde dans la ruche (entre les cadres, au-dessus du couvain)", L: 1.5, ref: "câble de la sonde, passé par un trou de 6 mm du couvre-cadres", note: "Les abeilles propolisent la sonde : la placer dans un tube grillagé." }, { a: "Panneau 2 W → chargeur", L: 1, ref: "câble du panneau", note: "Panneau orienté sud, au-dessus du toit de la ruche." });
      let code = repl(codeDe("e_ruche"), [["const int MINUTES = 30;", "const int MINUTES = " + Math.round(p.per) + ";"], ["const float RESERVE_MIN = 12.0;", "const float RESERVE_MIN = " + Number(p.res).toFixed(1) + ";"]]);
      if (pro) code = repl(code, [["const int HEURE_RAPPORT = 20;", "const int PIN_VBAT = 35;                     // pont 100 kΩ / 100 kΩ sur la batterie\nRTC_DATA_ATTR bool alerteBat = false;\nconst int HEURE_RAPPORT = 20;"],
        ['String etat = "Poids " + String(kg, 1) + " kg, intérieur " + String(tC, 1) + " °C";', 'float vb = analogRead(PIN_VBAT) / 4095.0 * 3.3 * 2.0 * 1.06;   // 1,06 : correction de l\'ADC, à ajuster au multimètre\n  String etat = "Poids " + String(kg, 1) + " kg, intérieur " + String(tC, 1) + " °C, batterie " + String(vb, 2) + " V";'],
        ["  if (kg > RESERVE_MIN + 2) alerteReserve = false;", "  if (kg > RESERVE_MIN + 2) alerteReserve = false;\n  if (vb > 2.5 && vb < 3.4 && !alerteBat) { alerteBat = true; envoie(\"Ruche : batterie faible\", etat + \" : verifier le panneau.\", true); }\n  if (vb > 3.8) alerteBat = false;\n  if (poidsPrec > 8 && kg < 3) envoie(\"RUCHE : VOL OU RENVERSEE ?\", etat + \" : la balance est presque vide.\", true);"]]);
      return { boitier: "meuble", lieu: "dans le boîtier sous la ruche", plaqueL: 110, autonome: ["Batterie 18650 3 000 mAh + panneau 2 W 6 V + chargeur CN3065 + régulateur 3,3 V faible consommation (HT7333)", 22, "batterie 18650 protégée ; DFRobot DFR0559 (chargeur solaire) ou CN3065", "Gotronic, AZ-Delivery"], bilanAlim: ["Sommeil profond entre deux mesures : quelques dizaines de µA avec une carte basse consommation (FireBeetle, LOLIN D32) ; une ESP32 DevKit classique en consomme 10 mA (régulateur, LED) et vide la batterie en 2 semaines.", "Réveil " + Math.round(24 * 60 / p.per) + " fois par jour ≈ 5 s chacun, Wi-Fi seulement quand il y a un message : une batterie 18650 tient 2 à 3 semaines sans soleil, le panneau 2 W la recharge."], blocs, fils, runs, extra, w12: 0, code, biblio: ["HX711 (Bogdan Necula)", "OneWire", "DallasTemperature (Miles Burton)"], horsTotal: "hors ruche",
        conception: ["Balance sous la ruche : 4 demi-ponts de 50 kg aux coins d'un double plateau (200 kg en tout), amplificateur HX711.", "Toutes les " + Math.round(p.per) + " min l'ESP32 se réveille, pèse, mesure la température, envoie un message seulement si nécessaire, puis se rendort.", "Essaimage : plus de 1 kg perdu d'une mesure à l'autre (un essaim emporte 1,5 à 3 kg d'abeilles) → alerte immédiate.", "Réserves : sous " + p.res + " kg de poids total → « penser au nourrissement » (régler le seuil d'après le poids de la ruche vide).", "Bilan chaque jour : poids et gain / perte depuis la veille (la miellée se voit tout de suite)."].concat(pro ? ["Tension de la batterie lue par un pont diviseur : alerte batterie faible avant la panne ; alerte si la balance devient presque vide (vol, ruche renversée par le vent ou un animal)."] : []),
        montage: ["Construire le double plateau, demi-ponts aux 4 coins (attention au sens indiqué par le kit).", "Étalonner : noter ZERO plateau vide, poser un poids connu (bidon de 10 L d'eau) et ajuster ECHELLE.", "Boîtier sous le plateau, à l'abri de la pluie ; panneau au-dessus du toit.", "Téléverser puis poser la ruche."],
        essais: [["Poser puis retirer 2 kg", "poids affiché ± 0,1 kg"], ["Retirer plus de 1 kg entre deux mesures (régler MINUTES à 1 pour l'essai)", "message « essaimage possible »"]].concat(pro ? [["Lire la batterie au multimètre", "écart < 0,05 V après correction"]] : []),
        chaine: (r) => [[{ t: "Panneau 2 W", c: "#e9b400" }, { t: "Chargeur\nCN3065", c: "#d62828" }, { t: "Batterie 18650", c: "#d62828" }, { t: "Régulateur 3,3 V\nHT7333", c: "#f08c00" }, { t: "ESP32 + HX711\n+ sonde", c: "#1c7ed6" }]],
        alertes: ["Le Wi-Fi doit atteindre le rucher ; plus loin (jusqu'à 2–5 km), voir la version « Ruche connectée par radio LoRa »."] };
    },
  };
  // =====================================================================================================
  // petits appareils (boîtier, alimentation USB) : météo, pluie, cuve, alambic, fumoir
  Object.assign(LIB, {
    bme280: { w: 20, h: 15, nom: "Capteur BME280 en carte (température, humidité, pression)", ref: "Seeed Grove 101020193 ✓ (RS 184-5082) ou module BME280 I2C", ou: "RS, Conrad, AZ-Delivery", prix: 9, din: 0, ma5: 1 },
    auget: { nom: "Pluviomètre à auget avec contact ILS (0,2794 mm par basculement)", ref: "pluviomètre de rechange de station météo (Misol WH-SP-RG)", ou: "Amazon, magasins météo", prix: 18, din: 0 },
    max6675: { w: 32, h: 16, nom: "Module MAX6675 + thermocouple K à tige inox (0–400 °C)", ref: "module MAX6675 + sonde K à vis M6", ou: "Gotronic, AZ-Delivery", prix: 8, din: 0, ma5: 2 },
  });
  const USB5 = ["Bloc secteur USB 5 V 2 A certifié CE + câble USB (ou batterie USB pour un usage nomade)", 10, "chargeur USB de marque, câble USB-C / micro-USB selon la carte", "magasins, Conrad"];
  const bilanUSB = (w) => ["Alimentation par le port USB de la carte : 5 V, environ " + fr(w, 1) + " W. Aucun 230 V dans le boîtier.", "Une batterie USB 10 000 mAh tient environ " + Math.round(37 / w) + " h."];

  // Station météo
  // Station météo : programme complet écrit ici avec ses réglages (blocs RÉGLAGES en tête), écran fiable au démarrage,
  // mesure « forcée » du BME280 (pas d'échauffement), étalonnage des sondes, altitude, alertes et relevé réglables (Pro)
  const CODE_METEO = String.raw`// Station météo d'intérieur / atelier — NIVEAU {{NIV}} (ESP32) — Atelier Créateur (Oodadou)
// Capteur BME280 : température, humidité, pression et tendance sur 3 h ; écran OLED.
// Pro : + sonde extérieure DS18B20, page web (et /json pour le tableau de bord), alertes et relevé sur le téléphone (appli ntfy). //@X
// Pro : + page web (et /json pour le tableau de bord), alertes et relevé sur le téléphone (appli ntfy) ; sans sonde extérieure. //@N
// Les réglages viennent de l'appli (« ⚙️ Réglages du programme ») ; on peut aussi les changer ici, dans les blocs RÉGLAGES.
#include <Wire.h>
#include <Adafruit_BME280.h>
#include <Adafruit_SSD1306.h>
#include <OneWire.h> //@X
#include <DallasTemperature.h> //@X

// ===================== RÉGLAGES =====================
const char* WIFI_NOM = "MaBox";                // nom de ton Wi-Fi (box) //@P
const char* WIFI_MDP = "motdepasse";           // son mot de passe //@P
const char* NTFY_SUJET = "{{SUJET}}";   // sujet des alertes : le même dans l'appli ntfy du téléphone //@P
const unsigned long MESURE_S = {{MESURE_S}};          // une mesure et un affichage toutes les {{MESURE_S}} s
const float TENDANCE_HPA = {{TEND}};           // « Beau temps » / « Degradation » au-delà de ± {{TEND}} hPa en 3 h
const float ALTITUDE_M = {{ALT}};              // altitude du lieu (m) : 0 = pression du capteur, sinon ramenée au niveau de la mer
const float CORR_T_INT = {{CTI}};              // étalonnage, ajouté aux mesures : température intérieure (°C)
const float CORR_H = {{CH}};                   //   humidité (%)
const float CORR_P = {{CP}};                   //   pression (hPa)
const float CORR_T_EXT = {{CTE}};              //   sonde extérieure (°C) //@X
const float ALERTE_GEL_C = {{GEL}};            // alerte « gel dehors » sous cette température (°C) //@X
const float ALERTE_CHUTE_HPA = {{CHUTE}};      // alerte si la pression baisse de plus de {{CHUTE}} hPa en 3 h //@P
const float PAUSE_ALERTE_H = {{PAUSE}};        // une même alerte au plus toutes les {{PAUSE}} h //@P
const float RELEVE_H = {{RELEVE}};             // relevé sur le téléphone toutes les … h (0 = jamais ; le 1er arrive 1 min après la mise sous tension) //@P
const int PIN_BOUTON = 27;                     // bouton en façade (contact vers GND) : allumer / éteindre l'écran //@BT
const unsigned long ECRAN_MIN = {{ECRAN}};     // l'écran s'éteint tout seul après … min (0 = jamais) ; le bouton le rallume //@BT
// ====================================================
//@WEBESP
Adafruit_BME280 bme;
Adafruit_SSD1306 ecran(128, 64, &Wire, -1, 100000UL, 100000UL);   // I2C à 100 kHz : fiable même avec des fils
OneWire owExt(4); DallasTemperature ext(&owExt);   // sonde extérieure : GPIO 4 (4,7 kΩ vers 3V3) //@X
bool bmeOK = false;
float tIn = 0, hIn = 0, pIn = 0, dP = 0, tExt = -127;
float pHist[24]; int nH = 0;
bool ecranOn = true, btAvant = false; unsigned long tEcranOn = 0, tBt = 0; //@BT
unsigned long tH = 0, tEcran = 0, tReleve = 0;
const char* prev = "Tendance --";
String mesuresWeb = "démarrage"; //@P

// mesure « forcée » : le capteur dort entre deux mesures, il ne chauffe pas (sinon 1 à 2 °C de trop)
bool lireBME() {
  if (!bmeOK) {
    bmeOK = bme.begin(0x76) || bme.begin(0x77);   // l'adresse du module (0x76 ou 0x77) est trouvée toute seule
    if (!bmeOK) return false;
    bme.setSampling(Adafruit_BME280::MODE_FORCED, Adafruit_BME280::SAMPLING_X1, Adafruit_BME280::SAMPLING_X1, Adafruit_BME280::SAMPLING_X1, Adafruit_BME280::FILTER_OFF);
  }
  bme.takeForcedMeasurement();
  float t = bme.readTemperature(), h = bme.readHumidity(), p = bme.readPressure() / 100.0;
  if (isnan(t) || isnan(p) || p < 300) { bmeOK = false; return false; }   // capteur débranché : recherché à la mesure suivante
  if (ALTITUDE_M > 0) p = p / pow(1.0 - ALTITUDE_M / 44330.0, 5.255);   // pression ramenée au niveau de la mer
  tIn = t + CORR_T_INT; hIn = constrain(h + CORR_H, 0.0, 100.0); pIn = p + CORR_P;
  return true;
}
// une valeur de pression par heure, gardée 24 h ; tendance = évolution sur 3 h
void tendance() {
  if (nH == 0 || millis() - tH > 3600000UL) {
    tH = millis();
    if (nH < 24) pHist[nH++] = pIn; else { for (int i = 1; i < 24; i++) pHist[i - 1] = pHist[i]; pHist[23] = pIn; }
  }
  dP = nH > 3 ? pIn - pHist[nH - 4] : 0;
  prev = nH <= 3 ? "Tendance --" : dP > TENDANCE_HPA ? "Beau temps" : dP < -TENDANCE_HPA ? "Degradation" : "Stable";
}
String txtTendance() { if (nH <= 3) return String("tendance dans 3 h"); return String(prev) + " (" + String(dP >= 0 ? "+" : "") + String(dP, 1) + " hPa en 3 h)"; } //@P
String txtExt(const char* unite) { if (tExt < -100) return String("--"); return String(tExt, 1) + unite; } //@X
// fin de l'adresse de la page en haut à droite de l'écran : « .68 » = http://192.168.1.68 ; « AP » = box introuvable ; « -- » = Wi-Fi perdu //@P
void afficher() {
  ecran.clearDisplay();
  ecran.setTextSize(1);
  if (!bmeOK) {
    ecran.setCursor(0, 0); ecran.print("Capteur BME280");
    ecran.setCursor(0, 12); ecran.print("introuvable :");
    ecran.setCursor(0, 24); ecran.print("verifier les fils");
    ecran.setCursor(0, 36); ecran.print("SDA 21, SCL 22");
  } else {
    ecran.setTextSize(2); ecran.setCursor(0, 0); ecran.print(tIn, 1); ecran.print(" C");
    ecran.setTextSize(1);
    ecran.setCursor(0, 22); ecran.print("Humidite : "); ecran.print(hIn, 0); ecran.print(" %");
    ecran.setCursor(0, 34); ecran.print("Pression : "); ecran.print(pIn, 0); ecran.print(" hPa");
    ecran.setCursor(0, 50); ecran.print(prev);
  }
  if (tExt > -100) { ecran.setCursor(80, 50); ecran.print(tExt, 1); ecran.print(" ext"); } //@X
  ecran.display();
}
// au démarrage : l'adresse de la page web pendant 5 s //@P
void ecranDemarrage() { //@P
  ecran.clearDisplay(); ecran.setTextSize(1); //@P
  ecran.setCursor(0, 0); ecran.print("Station meteo"); //@P
  if (WiFi.status() == WL_CONNECTED) { ecran.setCursor(0, 16); ecran.print("Page web :"); ecran.setCursor(0, 28); ecran.print("http://"); ecran.print(WiFi.localIP()); } //@P
  else { String r = wifiRaison(); ecran.setCursor(0, 16); ecran.print(r.length() ? r : String("Box introuvable")); ecran.setCursor(0, 28); ecran.print("Secours : Wi-Fi Meteo"); ecran.setCursor(0, 40); ecran.print("http://192.168.4.1"); ecran.setCursor(0, 52); ecran.print("Box : essai /minute"); } //@P
  ecran.display(); //@P
} //@P
// bouton en façade : un appui allume ou éteint l'écran ; sans appui, il s'éteint seul après ECRAN_MIN minutes //@BT
void ecranAllume(bool on) { ecranOn = on; tEcranOn = millis(); ecran.ssd1306_command(on ? SSD1306_DISPLAYON : SSD1306_DISPLAYOFF); } //@BT
void boutonEcran() { //@BT
  bool b = digitalRead(PIN_BOUTON) == LOW; //@BT
  if (b && !btAvant && millis() - tBt > 250) { tBt = millis(); ecranAllume(!ecranOn); }   // 250 ms : anti-rebond //@BT
  btAvant = b; //@BT
  if (ecranOn && ECRAN_MIN > 0 && millis() - tEcranOn > ECRAN_MIN * 60000UL) ecranAllume(false); //@BT
} //@BT
void afficherReglages() {
  Serial.println("Reglages : mesure toutes les " + String(MESURE_S) + " s ; tendance +/- " + String(TENDANCE_HPA, 1) + " hPa en 3 h ; altitude " + String(ALTITUDE_M, 0) + " m");
  Serial.println("Corrections : T int " + String(CORR_T_INT, 1) + " C ; H " + String(CORR_H, 0) + " % ; P " + String(CORR_P, 1) + " hPa"); //@B
  Serial.println("Corrections : T int " + String(CORR_T_INT, 1) + " C ; H " + String(CORR_H, 0) + " % ; P " + String(CORR_P, 1) + " hPa ; T ext " + String(CORR_T_EXT, 1) + " C"); //@X
  Serial.println("Corrections : T int " + String(CORR_T_INT, 1) + " C ; H " + String(CORR_H, 0) + " % ; P " + String(CORR_P, 1) + " hPa"); //@N
  Serial.println("Alertes : gel sous " + String(ALERTE_GEL_C, 1) + " C ; chute de plus de " + String(ALERTE_CHUTE_HPA, 1) + " hPa en 3 h ; au plus toutes les " + String(PAUSE_ALERTE_H, 1) + " h ; releve : " + (RELEVE_H > 0 ? "toutes les " + String(RELEVE_H, 1) + " h" : String("jamais"))); //@X
  Serial.println("Alertes : chute de plus de " + String(ALERTE_CHUTE_HPA, 1) + " hPa en 3 h ; au plus toutes les " + String(PAUSE_ALERTE_H, 1) + " h ; releve : " + (RELEVE_H > 0 ? "toutes les " + String(RELEVE_H, 1) + " h" : String("jamais"))); //@N
}

void setup() {
  Serial.begin(115200);
  Wire.begin();
  pinMode(PIN_BOUTON, INPUT_PULLUP); tEcranOn = millis(); //@BT
  delay(500);   // l'écran doit être prêt avant d'être réglé (mise sous tension)
  ecran.begin(SSD1306_SWITCHCAPVCC, 0x3C);
  ecran.setTextColor(SSD1306_WHITE);
  if (!lireBME()) Serial.println("BME280 introuvable (adresse 0x76 ou 0x77) : verifier SDA = GPIO 21, SCL = GPIO 22, VCC = 3V3");
  afficherReglages();
  ext.begin(); //@X
  wifiDemarre(); //@P
  web.on("/json", []() { web.send(200, "application/json", "{\"t_int\":" + String(tIn, 1) + ",\"h\":" + String(hIn, 0) + ",\"hpa\":" + String(pIn, 0) + ",\"t_ext\":" + String(tExt, 1) + ",\"tendance\":\"" + String(prev) + "\"}"); }); //@X
  web.on("/json", []() { web.send(200, "application/json", "{\"t_int\":" + String(tIn, 1) + ",\"h\":" + String(hIn, 0) + ",\"hpa\":" + String(pIn, 0) + ",\"tendance\":\"" + String(prev) + "\"}"); }); //@N
  ecranDemarrage(); attendre(5000); //@P
}

void loop() {
  if (lireBME()) tendance();
  ext.requestTemperatures(); //@X
  { float t = ext.getTempCByIndex(0); tExt = (t < -100 || t == 85.0) ? -127 : t + CORR_T_EXT; }   // -127 : sonde absente ; 85 : valeur de démarrage //@X
  if (millis() - tEcran > 600000UL) { tEcran = millis(); ecran.begin(SSD1306_SWITCHCAPVCC, 0x3C, false, false); ecran.setTextColor(SSD1306_WHITE); }   // toutes les 10 min l'écran est re-réglé : un parasite ne le dérègle pas longtemps
  if (!ecranOn) ecran.ssd1306_command(SSD1306_DISPLAYOFF);   // écran éteint par le bouton : il le reste //@BT
  afficher();
  if (tExt > -100 && tExt < ALERTE_GEL_C) ntfy(0, "Gel dehors", "Il fait " + String(tExt, 1) + " C dehors."); //@X
  if (nH > 3 && dP < -ALERTE_CHUTE_HPA) ntfy(1, "Chute rapide de la pression", String(dP, 1) + " hPa en 3 h : coup de vent ou orage possible."); //@P
  if (bmeOK) mesuresWeb = "Intérieur <b>" + String(tIn, 1) + " °C</b> · " + String(hIn, 0) + " %"; else mesuresWeb = "<b>Capteur BME280 introuvable</b> (fils SDA / SCL ?)"; //@P
  mesuresWeb += "<br>Dehors <b>" + txtExt(" °C") + "</b><br>Pression " + String(pIn, 0) + " hPa : " + txtTendance(); //@X
  mesuresWeb += "<br>Pression " + String(pIn, 0) + " hPa : " + txtTendance(); //@N
  etatWeb = mesuresWeb + "<p style='font-size:13px;color:#666'>Réglages : mesure toutes les " + String(MESURE_S) + " s · gel sous " + String(ALERTE_GEL_C, 1) + " °C · chute de plus de " + String(ALERTE_CHUTE_HPA, 1) + " hPa en 3 h · relevé " + (RELEVE_H > 0 ? "toutes les " + String(RELEVE_H, 1) + " h" : String("jamais")) + "</p>"; //@X
  etatWeb = mesuresWeb + "<p style='font-size:13px;color:#666'>Réglages : mesure toutes les " + String(MESURE_S) + " s · chute de plus de " + String(ALERTE_CHUTE_HPA, 1) + " hPa en 3 h · relevé " + (RELEVE_H > 0 ? "toutes les " + String(RELEVE_H, 1) + " h" : String("jamais")) + "</p>"; //@N
  if (RELEVE_H > 0 && WiFi.status() == WL_CONNECTED && millis() > 60000UL && (tReleve == 0 || millis() - tReleve > (unsigned long)(RELEVE_H * 3600000.0))) { //@P
    tReleve = millis(); //@P
    envoiNtfy("Releve meteo", "Dedans " + String(tIn, 1) + " C, " + String(hIn, 0) + " %\nDehors " + txtExt(" C") + "\nPression " + String(pIn, 0) + " hPa : " + txtTendance() + "\nPage : http://" + WiFi.localIP().toString()); //@X
    envoiNtfy("Releve meteo", "Dedans " + String(tIn, 1) + " C, " + String(hIn, 0) + " %\nPression " + String(pIn, 0) + " hPa : " + txtTendance() + "\nPage : http://" + WiFi.localIP().toString()); //@N
  } //@P
  attendre(MESURE_S * 1000UL);   // la page web répond pendant l'attente //@P //@NB
  { unsigned long t0 = millis(); while (millis() - t0 < MESURE_S * 1000UL) { web.handleClient(); boutonEcran(); delay(5); } }   // la page web et le bouton répondent pendant l'attente //@P //@BT
  delay(MESURE_S * 1000UL); //@B //@NB
  { unsigned long t0 = millis(); while (millis() - t0 < MESURE_S * 1000UL) { boutonEcran(); delay(5); } }   // le bouton répond pendant l'attente //@B //@BT
}
`;
  function codeMeteo(p) {
    const pro = p.niveau === "pro", f1 = (x) => Number(x).toFixed(1), n0 = (x) => String(Math.round(Number(x)));
    const V = { ECRAN: String(Math.round(Number(p.ecranMin) || 0)), NIV: pro ? "PRO" : "BASE", SUJET: "meteo-maison-c3h5", MESURE_S: n0(p.mesS), TEND: f1(p.tend), ALT: n0(p.alt), CTI: f1(p.cTi), CH: n0(p.cH), CP: f1(p.cP), CTE: f1(p.cTe), GEL: f1(p.gel), CHUTE: f1(p.chute), PAUSE: f1(p.pause), RELEVE: f1(p.releve) };
    let c = CODE_METEO.replace(/\{\{(\w+)\}\}/g, (m, k) => V[k])
      .replace(/^(const [^=\n]+= [^;\n]+;) +(\/\/.*)$/gm, (m, d, com) => d.padEnd(46) + " " + com);   // commentaires alignés
    const ext = pro && p.ext !== "non", bt = p.bouton === "oui";
    // marques de fin de ligne : @B base, @P pro, @X pro avec sonde extérieure, @N pro sans sonde, @BT avec le bouton en façade, @NB sans bouton
    const garde = (m) => m === "B" ? !pro : m === "P" ? pro : m === "X" ? ext : m === "N" ? pro && !ext : m === "BT" ? bt : m === "NB" ? !bt : true;
    c = c.split("\n").filter((l) => { const M = l.match(/( \/\/@(?:BT|NB|[PBXN]))+$/); return !M || M[0].trim().split(/\s+/).every((x) => garde(x.slice(3))); }).map((l) => l.replace(/( \/\/@(?:BT|NB|[PBXN]))+$/, "")).join("\n");
    return c.replace("//@WEBESP\n", pro ? webESP("Meteo", "meteo-maison-c3h5", { reglages: true, pause: "(unsigned long)(PAUSE_ALERTE_H * 3600000.0)" }) : "");
  }
  const PRO_M = (p) => p.niveau === "pro";
  KITS.e_meteo = {
    params: [{ id: "niveau", label: "Niveau", type: "sel", def: "base", options: [["base", "Base — écran : température, humidité, pression, tendance"], ["pro", "Pro — + sonde extérieure, page web / tableau de bord, alertes, relevé et écran « Mes appareils » sur le téléphone"]] },
      { id: "ext", label: "Sonde extérieure", type: "sel", def: "oui", si: PRO_M, options: [["oui", "Oui : température dehors, alerte gel"], ["non", "Non : seulement l'intérieur (pas de câble dehors)"]] },
      { id: "dE", label: "Câble boîtier → sonde extérieure", unit: "m", type: "num", def: 5, min: 1, max: 20, si: (p) => PRO_M(p) && p.ext !== "non" },
      { id: "bouton", label: "Bouton en façade", type: "sel", def: "non", options: [["non", "Non"], ["oui", "Oui : allumer / éteindre l'écran (et l'éteindre tout seul au bout de quelques minutes)"]] },
      { id: "ecranMin", prog: true, grp: GRP_MES, si: (p) => p.bouton === "oui", label: "L'écran s'éteint tout seul après", unit: "min, 0 = jamais", type: "num", def: 10, min: 0, max: 240, aide: "Le bouton en façade le rallume (un autre appui l'éteint). Un écran OLED éteint ne s'use pas et ne gêne pas la nuit ; il consomme peu (≈ 10 à 20 mA), le Wi-Fi bien plus." },
      // réglages du programme (partie Programme : « ⚙️ Réglages du programme »)
      { id: "mesS", prog: true, grp: GRP_MES, label: "Une mesure et un affichage toutes les", unit: "s", type: "num", def: 5, min: 2, max: 600, aide: "L'écran (et la page web au niveau Pro) se mettent à jour à ce rythme. Le capteur dort entre deux mesures : il ne chauffe pas." },
      { id: "tend", prog: true, grp: GRP_MES, label: "Seuil de la tendance", unit: "hPa en 3 h", type: "num", def: 1.5, min: 0.5, max: 5, step: 0.1, aide: "Pression en hausse de plus que ce seuil en 3 h : « Beau temps » ; en baisse de plus : « Dégradation » ; entre les deux : « Stable ». La tendance apparaît après 3 h de mesures." },
      { id: "alt", prog: true, grp: GRP_MES, label: "Altitude du lieu", unit: "m", type: "num", def: 0, min: 0, max: 4800, aide: "0 = pression brute du capteur. Avec l'altitude, elle est ramenée au niveau de la mer, comme dans les bulletins météo (environ 1 hPa de plus par 8 m)." },
      { id: "cTi", prog: true, grp: GRP_ETAL, label: "Correction température intérieure", unit: "°C", type: "num", def: 0, min: -5, max: 5, step: 0.1, aide: "Ajoutée à la mesure. Laisser 30 min la station à côté d'un thermomètre de confiance, à l'ombre : correction = thermomètre − station. Ex. : la station affiche 19,4 et le thermomètre 19,0 → -0.4." },
      { id: "cH", prog: true, grp: GRP_ETAL, label: "Correction humidité", unit: "%", type: "num", def: 0, min: -20, max: 20, aide: "Même principe, avec un hygromètre de confiance (ou le test du sel : 75 % dans une boîte fermée avec du sel humide)." },
      { id: "cP", prog: true, grp: GRP_ETAL, label: "Correction pression", unit: "hPa", type: "num", def: 0, min: -20, max: 20, step: 0.1, aide: "À régler après l'altitude : écart avec la pression « au niveau de la mer » d'une station météo voisine (aéroport, Météo-France)." },
      { id: "cTe", prog: true, grp: GRP_ETAL, si: (p) => PRO_M(p) && p.ext !== "non", label: "Correction sonde extérieure", unit: "°C", type: "num", def: 0, min: -5, max: 5, step: 0.1, aide: "Pour que les deux sondes disent la même chose : poser la sonde extérieure 30 min contre le capteur intérieur, puis correction = intérieur − extérieur affichés (après avoir réglé l'intérieur)." },
      { id: "gel", prog: true, grp: GRP_TEL, si: (p) => PRO_M(p) && p.ext !== "non", label: "Alerte gel dehors sous", unit: "°C", type: "num", def: 0.5, min: -20, max: 10, step: 0.5, aide: "Message « Gel dehors » sur le téléphone quand la sonde extérieure descend sous cette valeur." },
      { id: "chute", prog: true, grp: GRP_TEL, si: PRO_M, label: "Alerte chute de pression : baisse de plus de", unit: "hPa en 3 h", type: "num", def: 4, min: 1, max: 15, step: 0.5, aide: "Une baisse rapide annonce souvent un coup de vent ou un orage (4 hPa en 3 h : à surveiller ; 6 et plus : fort)." },
      { id: "pause", prog: true, grp: GRP_TEL, si: PRO_M, label: "Une même alerte au plus toutes les", unit: "h", type: "num", def: 3, min: 0.5, max: 24, step: 0.5, aide: "Évite de recevoir la même alerte en boucle." },
      { id: "releve", prog: true, grp: GRP_TEL, si: PRO_M, label: "Relevé sur le téléphone toutes les", unit: "h, 0 = jamais", type: "num", def: 0, min: 0, max: 24, aide: "Un message avec toutes les mesures et l'adresse de la page. Le premier arrive 1 min après la mise sous tension : pratique pour vérifier que tout marche. Les mesures se voient aussi à tout moment dans l'écran « Mes appareils » de l'appli." }],
    niveaux: [["base", "Base"], ["pro", "Pro"]],
    compare: [["Mesures", "intérieur : température, humidité, pression", "+ température extérieure"], ["Prévision", "tendance de la pression sur 3 h", "idem + alerte chute rapide (coup de vent, orage)"], ["Affichage", "écran OLED", "+ page web, données pour le tableau de bord, écran « Mes appareils » de l'appli (de partout)"], ["Alertes", "—", "gel dehors, chute de pression, relevé régulier"], ["Réglages", "fréquence des mesures, tendance, altitude, étalonnage", "+ seuils d'alerte, relevé, envoi vers l'appli"]],
    evolution: "Même boîtier, même carte : Pro ajoute la sonde extérieure et ne change que le programme.",
    build(p) {
      const pro = p.niveau === "pro", blocs = [], fils = [], runs = [], extra = [];
      blocs.push({ id: "mcu", k: "esp32", side: "M", titre: "ESP32 DevKit", pins: [["5V ← USB", "+5V"], ["GND", "GND"], ["3V3 (sortie)", "3V3"]] });
      blocs.push({ id: "bme", k: "bme280", dehors: true, side: "L", titre: "BME280 hors du boîtier (adresse 0x76 ou 0x77)", pins: [["VCC", "3V3"], ["GND", "GND"], ["SDA", null], ["SCL", null]] }, { id: "ol", k: "oled", side: "R", titre: "Écran OLED (même bus I2C, 0x3C)", pins: [["VCC", "3V3"], ["GND", "GND"], ["SDA", null], ["SCL", null]] });
      fils.push({ a: "bme.SDA", b: "mcu.GPIO 21", t: "I2C" }, { a: "bme.SCL", b: "mcu.GPIO 22", t: "I2C" }, { a: "ol.SDA", b: "mcu.GPIO 21", t: "I2C" }, { a: "ol.SCL", b: "mcu.GPIO 22", t: "I2C" });
      const ext = pro && p.ext !== "non", bt = p.bouton === "oui";
      if (bt) { blocs.push({ id: "bt", k: "bouton", side: "R", titre: "Bouton en façade (écran)", pins: [["contact 1", null], ["contact 2", "GND"]] }); fils.push({ a: "bt.contact 1", b: "mcu.GPIO 27", t: "ON" }); }
      if (ext) { blocs.push({ id: "ds", k: "ds18", side: "L", titre: "DS18B20 extérieure (abri, face nord)", pins: [["rouge", "3V3"], ["noir", "GND"], ["jaune DATA (4,7 kΩ vers 3V3)", null]] }); fils.push({ a: "ds.jaune DATA (4,7 kΩ vers 3V3)", b: "mcu.GPIO 4", t: "DATA" }); runs.push({ a: "Sonde extérieure", L: p.dE, ref: "câble de la sonde, rallongé en 3 × 0,25 mm² blindé si besoin", note: "Sous un abri ventilé, à l'ombre, à 1,5 m du sol." }); extra.push(["Abri pour sonde (coupelles empilées) + résistance 4,7 kΩ", 1, 8, "abri anti-rayonnement", "magasins météo, Amazon"]); }
      extra.push(["Fils de liaison femelle / femelle pour les essais sur table (sachet de 10)", 1, 4, "MikroE MIKROE-511 ✓ (RS 791-6450) ; avec le BME280 Grove : câble Grove → 4 fils femelles", "RS, Gotronic"]);
      extra.push(["Boîtier plastique (ESP32 + écran derrière une fenêtre) ; le BME280 reste dehors, au bout de son fil", 1, 6, "boîtier ABS", "Conrad, RS"]);
      const code = codeMeteo(p);
      return { boitier: "meuble", lieu: "dans le boîtier", plaqueL: 110, autonome: USB5, bilanAlim: bilanUSB(1), blocs, fils, runs, extra, w12: 0, code, biblio: ["Adafruit BME280 Library", "Adafruit SSD1306", "Adafruit GFX Library"].concat(ext ? ["OneWire", "DallasTemperature (Miles Burton)"] : []), horsTotal: "",
        conception: ["BME280 sur le même bus I2C que l'écran (adresses 0x76 ou 0x77 et 0x3C, trouvées toutes seules). Il est HORS du boîtier, au bout de 10 à 20 cm de fil (sous le boîtier ou sur le côté, à l'abri du soleil) : dans le boîtier, l'ESP32 le chaufferait de 2 à 3 °C. Il ne mesure qu'à la demande (mode « forcé ») et dort entre deux mesures : il ne s'échauffe pas.", "Tendance : la pression de l'heure comparée à celle d'il y a 3 h ; au-delà du seuil réglé (" + String(p.tend).replace(".", ",") + " hPa) : beau temps ou dégradation.", "Démarrage fiable : petite attente avant de régler l'écran, bus I2C à 100 kHz (fils longs) et écran re-réglé toutes les 10 min : plus de lignes décalées.", "Tous les réglages (fréquence des mesures, altitude, corrections des sondes" + (pro ? ", seuils d'alerte, relevé" : "") + ") sont dans « ⚙️ Réglages du programme » et en tête du programme : visibles, modifiables, rappelés dans le moniteur série au démarrage."].concat(pro ? [(ext ? "Sonde extérieure DS18B20 sous abri ; page web et /json lue par le tableau de bord ; alertes gel dehors et chute de pression" : "Sans sonde extérieure (choisi dans le montage) : page web et /json lue par le tableau de bord ; alerte chute de pression") + " ; relevé régulier ; état envoyé à l'écran « Mes appareils » de l'appli (de partout).", "Si la box ne répond pas au démarrage (coupure de courant : la box redémarre plus lentement), la station ouvre son Wi-Fi de secours « Meteo » et réessaie la box chaque minute ; dès qu'elle répond, tout repasse par la box. L'adresse de la page s'affiche à l'écran au démarrage."] : []).concat(bt ? ["Bouton en façade (GPIO 27, contact vers GND) : un appui allume ou éteint l'écran ; l'écran s'éteint tout seul après " + (Number(p.ecranMin) > 0 ? Math.round(p.ecranMin) + " min" : "… jamais (réglage à 0)") + ". Le bouton est lu en continu, même pendant l'attente entre deux mesures."] : []),
        montage: ["ESP32 et écran dans le boîtier (écran derrière une fenêtre découpée) ; BME280 à l'extérieur, relié par 4 fils de 10 à 20 cm qui sortent par un trou en bas."].concat(bt ? ["Bouton en façade : percer le boîtier (Ø 16 mm pour un bouton étanche), le relier entre GPIO 27 et GND."] : []).concat(["Régler la station dans « ⚙️ Réglages du programme » (partie Programme), puis téléverser le programme."]).concat(pro ? ["Dans la box internet : réserver l'adresse de la station (« bail statique » ou « réservation DHCP ») pour qu'elle ne change jamais."] : []),
        essais: [["Comparer avec un thermomètre de confiance après 30 min", "écart < 0,5 °C ; sinon le régler avec « Correction température intérieure »"], ["Pression affichée / bulletin météo local (ramené au niveau de la mer)", "avec l'altitude réglée : écart de quelques hPa au plus, à corriger avec « Correction pression »"], ["Couper puis remettre le courant", "écran net, l'adresse de la page s'affiche" + (pro ? " ; la page répond (ou le Wi-Fi « Meteo » si la box est éteinte)" : "")]].concat(pro ? [["Relevé réglé sur 1 h", "un message « Releve meteo » 1 min après la mise sous tension"], ["Appli › Mes appareils", "la station apparaît avec ses mesures (au plus tard 1 à 2 min après le démarrage)"]] : []).concat(bt ? [["Appui sur le bouton en façade", "l'écran s'éteint ; un 2e appui le rallume"]] : []),
        chaine: () => [[{ t: "Bloc USB 5 V", c: "#f08c00" }, { t: "ESP32", c: "#1c7ed6" }, { t: "BME280 + écran\n(bus I2C)", c: "#1c7ed6" }]],
        alertes: [] };
    },
  };

  // Pluviomètre
  KITS.e_pluviometre = {
    params: [{ id: "niveau", label: "Niveau", type: "sel", def: "base", options: [["base", "Base — pluie du jour, d'hier, du mois, de l'année, intensité"], ["pro", "Pro — + alertes forte pluie et cumul important (gouttières, cave)"]] },
      { id: "iMax", label: "Alerte au-dessus de", unit: "mm/h", type: "num", def: 20, min: 5, max: 80, si: (p) => p.niveau === "pro" },
      { id: "cMax", label: "Alerte cumul de la journée", unit: "mm", type: "num", def: 30, min: 10, max: 150, si: (p) => p.niveau === "pro" },
      { id: "dP", label: "Câble boîtier → pluviomètre", unit: "m", type: "num", def: 10, min: 1, max: 50 }],
    niveaux: [["base", "Base"], ["pro", "Pro"]],
    compare: [["Mesures", "pluie du jour, d'hier, du mois, de l'année, intensité sur 10 min", "idem"], ["Mémoire", "gardée en cas de coupure", "idem"], ["Alertes", "—", "forte pluie, gros cumul dans la journée"]],
    evolution: "Même matériel : Pro ne change que le programme.",
    build(p) {
      const pro = p.niveau === "pro", blocs = [], fils = [], runs = [], extra = [];
      blocs.push({ id: "mcu", k: "esp32", side: "M", titre: "ESP32 DevKit", pins: [["5V ← USB", "+5V"], ["GND", "GND"]] });
      blocs.push({ id: "pl", k: "auget", side: "L", titre: "Pluviomètre (contact ILS de l'auget)", pins: [["fil 1", null], ["fil 2", "GND"]] }); fils.push({ a: "pl.fil 1", b: "mcu.GPIO 27", t: "ON", lab: "1 impulsion = 0,28 mm" });
      extra.push(["Condensateur 100 nF (antirebond, sur l'entrée)", 1, 0.2, "céramique 100 nF", "RS, Conrad"], ["Boîtier intérieur + presse-étoupe", 1, 6, "boîtier ABS", "Conrad, RS"], ["Support du pluviomètre (piquet ou équerre, bien horizontal)", 1, 8, "équerre inox", "magasins de bricolage"]);
      runs.push({ a: "Pluviomètre (dehors, dégagé)", L: p.dP, ref: "câble 2 fils 0,5 mm² (ou celui du pluviomètre + boîte de jonction étanche)", note: "Pluviomètre horizontal, loin des arbres et des murs (au moins 2 fois leur hauteur)." });
      let code = codeDe("e_pluviometre");
      if (pro) code = repl(code, [["Preferences prefs;", "Preferences prefs;\n" + ntfyFn("pluie-maison-r6k2", 2)],
        ["    intensite = tot * MM_PAR_BASCULE * 6.0;       // 10 min -> par heure", `    intensite = tot * MM_PAR_BASCULE * 6.0;       // 10 min -> par heure
    if (intensite > ${Math.round(p.iMax)}) ntfy(0, "Forte pluie", String(intensite, 0) + " mm/h en ce moment (" + String(jour, 1) + " mm aujourd'hui) : gouttieres, regards, cave.");
    if (jour > ${Math.round(p.cMax)}) ntfy(1, "Gros cumul de pluie", String(jour, 0) + " mm aujourd'hui.");`]]);
      return { boitier: "meuble", lieu: "dans le boîtier", plaqueL: 100, autonome: USB5, bilanAlim: bilanUSB(0.8), blocs, fils, runs, extra, w12: 0, code, biblio: [], horsTotal: "",
        conception: ["L'auget bascule tous les 0,28 mm de pluie et ferme un contact (aimant + ILS) : l'ESP32 compte les impulsions par interruption, avec un antirebond de 200 ms.", "Cumuls jour, hier, mois, année gardés en mémoire (coupure de courant sans perte), remise à zéro à minuit avec l'heure d'Internet.", "Intensité sur les 10 dernières minutes en mm/h ; page /json pour le tableau de bord."].concat(pro ? ["Alertes au-dessus de " + Math.round(p.iMax) + " mm/h et au-delà de " + Math.round(p.cMax) + " mm dans la journée : le moment de vérifier gouttières, regards et cave."] : []),
        montage: ["Pluviomètre horizontal (niveau à bulle), dégagé ; câble jusqu'au boîtier à l'intérieur.", "Étalonner : verser lentement 100 mL d'eau dans l'entonnoir et ajuster MM_PAR_BASCULE (surface de l'entonnoir sur la notice)."],
        essais: [["Basculer l'auget 10 fois à la main", "2,8 mm affichés"], ["Couper puis remettre l'alimentation", "cumuls conservés"]],
        chaine: () => [[{ t: "Bloc USB 5 V", c: "#f08c00" }, { t: "ESP32", c: "#1c7ed6" }, { t: "Contact de l'auget", c: "#0c8599" }]],
        alertes: [] };
    },
  };

  // Niveau de cuve
  KITS.e_niveau_cuve = {
    params: [{ id: "niveau", label: "Niveau", type: "sel", def: "base", options: [["base", "Base — écran : %, litres"], ["pro", "Pro — + page web / tableau de bord, alertes cuve presque vide ou pleine"]] },
      { id: "h", label: "Distance capteur → fond", unit: "cm", type: "num", def: 150, min: 50, max: 400 },
      { id: "vol", label: "Volume de la cuve pleine", unit: "L", type: "num", def: 1000, min: 100, max: 20000, step: 100 },
      { id: "dC", label: "Câble boîtier → capteur", unit: "m", type: "num", def: 3, min: 0.5, max: 10, step: 0.5 }],
    niveaux: [["base", "Base"], ["pro", "Pro"]],
    compare: [["Mesure", "ultrasons sans contact, moyenne de 5 mesures", "idem"], ["Affichage", "écran : %, litres, distance", "+ page web, données pour le tableau de bord"], ["Alertes", "—", "cuve sous 15 % (arrosage), cuve pleine (trop-plein)"]],
    evolution: "Même matériel : Pro ne change que le programme.",
    build(p) {
      const pro = p.niveau === "pro", blocs = [], fils = [], runs = [], extra = [];
      blocs.push({ id: "mcu", k: "esp32", side: "M", titre: "ESP32 DevKit", pins: [["5V ← USB", "+5V"], ["GND", "GND"], ["3V3 (sortie)", "3V3"]] });
      blocs.push({ id: "js", k: "jsn", side: "L", titre: "JSN-SR04T (sonde dans le couvercle)", pins: [["5V", "+5V"], ["GND", "GND"], ["TRIG", null], ["ECHO (1 kΩ / 2 kΩ)", null]] }); fils.push({ a: "js.TRIG", b: "mcu.GPIO 5", t: "DATA" }, { a: "js.ECHO (1 kΩ / 2 kΩ)", b: "mcu.GPIO 18", t: "DATA", lab: "5 V → 3,3 V" });
      blocs.push({ id: "ol", k: "oled", side: "R", titre: "Écran OLED", pins: [["VCC", "3V3"], ["GND", "GND"], ["SDA", null], ["SCL", null]] }); fils.push({ a: "ol.SDA", b: "mcu.GPIO 21", t: "I2C" }, { a: "ol.SCL", b: "mcu.GPIO 22", t: "I2C" });
      extra.push(["Résistances 1 kΩ et 2 kΩ (pont sur ECHO)", 1, 0.2, "1/4 W", "RS, Conrad"], ["Boîtier étanche + presse-étoupe", 1, 7, "boîtier IP65", "RS, Conrad"]);
      runs.push({ a: "Capteur à ultrasons (dans le couvercle de la cuve)", L: p.dC, ref: "câble du JSN-SR04T (2,5 m) ; au-delà, 4 × 0,25 mm² blindé", note: "Sonde verticale, au centre, loin des parois et du trop-plein (échos parasites) ; 20 cm de zone morte sous la sonde." });
      let code = repl(codeDe("e_niveau_cuve"), [["const float HAUTEUR_CUVE = 100.0;", "const float HAUTEUR_CUVE = " + Number(p.h).toFixed(1) + ";"], ["const float LITRES_PLEIN = 1000.0;", "const float LITRES_PLEIN = " + Number(p.vol).toFixed(1) + ";"]]);
      if (pro) code = webESP("Cuve", "cuve-maison-p9a7") + repl(code, [["Adafruit_SSD1306 ecran(128, 64, &Wire, -1);", "Adafruit_SSD1306 ecran(128, 64, &Wire, -1);\nfloat pctW = -1, litresW = 0;"],
        ["  ecran.begin(SSD1306_SWITCHCAPVCC, 0x3C); ecran.setTextColor(SSD1306_WHITE);\n}", "  ecran.begin(SSD1306_SWITCHCAPVCC, 0x3C); ecran.setTextColor(SSD1306_WHITE);\n  wifiDemarre();\n  web.on(\"/json\", []() { web.send(200, \"application/json\", \"{\\\"pct\\\":\" + String(pctW, 0) + \",\\\"litres\\\":\" + String(litresW, 0) + \"}\"); });\n}"],
        ["    ecran.print((int)(pct * LITRES_PLEIN / 100)); ecran.print(\" L   (\"); ecran.print(d, 0); ecran.print(\" cm)\");", "    ecran.print((int)(pct * LITRES_PLEIN / 100)); ecran.print(\" L   (\"); ecran.print(d, 0); ecran.print(\" cm)\");\n    pctW = pct; litresW = pct * LITRES_PLEIN / 100;"],
        ["  delay(10000);\n}", `  if (!n) { etatWeb = "<b>Pas d'écho</b> : vérifier le capteur"; ntfy(2, "Cuve : capteur muet", "Pas d'echo du capteur a ultrasons."); }
  else { etatWeb = "Cuve <b>" + String(pctW, 0) + " %</b><br>" + String(litresW, 0) + " L";
    if (pctW < 15) ntfy(0, "Cuve presque vide", String(litresW, 0) + " L restants (" + String(pctW, 0) + " %)."); if (pctW > 97) ntfy(1, "Cuve pleine", "Le trop-plein va couler."); }
  attendre(10000);
}`]]);
      return { boitier: "meuble", lieu: "dans le boîtier", plaqueL: 110, autonome: USB5, bilanAlim: bilanUSB(1.2), blocs, fils, runs, extra, w12: 0, code, biblio: ["Adafruit SSD1306", "Adafruit GFX Library"], horsTotal: "",
        conception: ["Capteur à ultrasons étanche dans le couvercle : il mesure la distance jusqu'à l'eau, sans contact (rien ne s'encrasse).", "Pourcentage calculé entre « plein » (20 cm sous la sonde, sa zone morte) et le fond à " + p.h + " cm ; litres = pourcentage × " + p.vol + " L (juste pour une cuve à parois droites).", "La sortie ECHO du capteur est en 5 V : pont 1 kΩ / 2 kΩ pour la ramener à 3,3 V (l'ESP32 ne supporte pas le 5 V)."].concat(pro ? ["Page web et /json (lus par le tableau de bord et par la pompe de récupération) ; alertes sous 15 %, cuve pleine, capteur muet."] : []),
        montage: ["Percer le couvercle au diamètre de la sonde, la monter verticale, au centre.", "Mesurer au mètre la distance sonde → fond et la reporter dans HAUTEUR_CUVE.", "Téléverser."],
        essais: [["Mesurer le niveau à la règle", "écart < 2 cm"], ["Débrancher la sonde", "« pas d'écho »" + (pro ? ", alerte" : "")]],
        chaine: () => [[{ t: "Bloc USB 5 V", c: "#f08c00" }, { t: "ESP32", c: "#1c7ed6" }, { t: "JSN-SR04T + écran", c: "#1c7ed6" }]],
        alertes: [] };
    },
  };

  // Thermomètre d'alambic
  KITS.e_thermo_alambic = {
    params: [{ id: "niveau", label: "Niveau", type: "sel", def: "base", options: [["base", "Base — Nano, écran, bips aux changements de phase"], ["pro", "Pro — ESP32 : + page web et message à chaque phase (rester près de l'alambic)"]] },
      { id: "tC", label: "Début du cœur (vapeur)", unit: "°C", type: "num", def: 80, min: 76, max: 86, step: 0.5 },
      { id: "tQ", label: "Début des queues (vapeur)", unit: "°C", type: "num", def: 92, min: 86, max: 96, step: 0.5 }],
    niveaux: [["base", "Base"], ["pro", "Pro"]],
    compare: [["Mesures", "vapeur au chapiteau, eau de sortie du condenseur, vitesse de montée", "idem"], ["Phases", "chauffe, têtes, cœur, queues, fin ; bips", "idem + message sur le téléphone"], ["Condenseur", "bip si l'eau de sortie dépasse 45 °C", "idem + message"]],
    evolution: "Même boîtier, mêmes sondes : on remplace le Nano par l'ESP32.",
    build(p) {
      const pro = p.niveau === "pro", V = pro ? "3V3" : "+5V", pin = (n, g) => pro ? "GPIO " + g : n, blocs = [], fils = [], runs = [], extra = [];
      blocs.push({ id: "mcu", k: pro ? "esp32" : "nano", side: "M", titre: pro ? "ESP32 DevKit" : "Arduino Nano", pins: [["5V ← USB", "+5V"], ["GND", "GND"]].concat(pro ? [["3V3 (sortie)", "3V3"]] : []) });
      blocs.push({ id: "ds", k: "ds18", q: 2, side: "L", titre: "2 sondes DS18B20 inox (vapeur, eau de sortie)", pins: [["rouge", V], ["noir", "GND"], ["jaune DATA (4,7 kΩ vers " + V + ")", null]] }); fils.push({ a: "ds.jaune DATA (4,7 kΩ vers " + V + ")", b: "mcu." + pin("D2", 4), t: "DATA" });
      blocs.push({ id: "bt", k: "bouton", side: "L", titre: "Bouton « passe »", pins: [["contact 1", null], ["contact 2", "GND"]] }); fils.push({ a: "bt.contact 1", b: "mcu." + pin("D3", 27), t: "ON" });
      blocs.push({ id: "ol", k: "oled", side: "R", titre: "Écran OLED", pins: [["VCC", V], ["GND", "GND"], ["SDA", null], ["SCL", null]] }); fils.push({ a: "ol.SDA", b: "mcu." + pin("A4", 21), t: "I2C" }, { a: "ol.SCL", b: "mcu." + pin("A5", 22), t: "I2C" });
      blocs.push({ id: "bz", k: "buzzer", side: "R", titre: "Buzzer", pins: [["+", null], ["−", "GND"]] }); fils.push({ a: "bz.+", b: "mcu." + pin("D6", 25), t: "ON" });
      extra.push(["Doigt de gant inox Ø 6 mm pour le chapiteau (la sonde ne touche jamais l'alcool)", 1, 12, "doigt de gant inox 6 mm", "boutiques de distillation"], ["Boîtier + résistance 4,7 kΩ", 1, 6, "boîtier ABS", "Conrad, RS"]);
      runs.push({ a: "Sonde vapeur (doigt de gant du chapiteau)", L: 1.5, ref: "câble silicone de la sonde (pas de PVC près de la chauffe)", note: "Sonde en contact avec le fond du doigt de gant (pâte thermique)." }, { a: "Sonde eau de sortie du condenseur", L: 1.5, ref: "câble de la sonde", note: "Collée sur le tuyau de sortie d'eau, sous isolant." });
      let code = repl(codeDe("e_thermo_alambic"), [["const float T_COEUR = 80.0;", "const float T_COEUR = " + Number(p.tC).toFixed(1) + ";"], ["const float T_QUEUES = 92.0;", "const float T_QUEUES = " + Number(Math.max(p.tQ, p.tC + 4)).toFixed(1) + ";"]]);
      if (pro) code = webESP("Alambic", "alambic-maison-e1u5") + repl(code, [["const int PIN_SONDES = 2;", "const int PIN_SONDES = 4;"], ["const int PIN_BOUTON = 3;", "const int PIN_BOUTON = 27;"], ["const int PIN_BUZ = 6;", "const int PIN_BUZ = 25;"],
        ["  Serial.begin(9600);", "  Serial.begin(115200); wifiDemarre();"],
        ['Serial.print("Phase : "); Serial.println(nomPhase()); }', 'Serial.print("Phase : "); Serial.println(nomPhase()); ntfy(phase, String("Alambic : ") + nomPhase(), "Vapeur " + String(tv, 1) + " C."); }'],
        ["  if (eauChaude && t - tBip > 10000) { tBip = t; bip(2); }", "  if (eauChaude && t - tBip > 10000) { tBip = t; bip(2); ntfy(5, \"Alambic : eau du condenseur trop chaude\", \"Augmenter le debit d'eau.\"); }"],
        ["  delay(1000);\n}", "  etatWeb = String(passe == 1 ? \"1re passe\" : \"Bonne chauffe\") + \" · \" + String(mn) + \" min<br>Vapeur <b>\" + String(tv, 1) + \" °C</b> (\" + String(vitesse, 1) + \" °C/min)<br>Phase : <b>\" + String(nomPhase()) + \"</b><br>Eau de sortie \" + String(te, 1) + \" °C\";\n  attendre(1000);\n}"]]);
      return { boitier: "meuble", lieu: "dans le boîtier", plaqueL: 110, autonome: USB5, bilanAlim: bilanUSB(pro ? 1 : 0.4), blocs, fils, runs, extra, w12: 0, code, biblio: ["OneWire", "DallasTemperature (Miles Burton)", "Adafruit SSD1306", "Adafruit GFX Library"], horsTotal: "hors alambic",
        conception: ["Deux sondes sur un seul fil : vapeur au chapiteau (dans un doigt de gant inox, jamais au contact de l'alcool) et eau de sortie du condenseur.", "Bonne chauffe : têtes jusqu'à " + fr(p.tC, 1) + " °C, cœur jusqu'à " + fr(Math.max(p.tQ, p.tC + 4), 1) + " °C, puis queues ; bips à chaque changement. Les seuils guident, le nez et l'alcoomètre décident.", "Eau de sortie au-dessus de 45 °C : le condenseur sature, des vapeurs d'alcool s'échappent (danger d'incendie) → bips.", "Alimentation USB (batterie), boîtier loin de la flamme et des vapeurs."].concat(pro ? ["Messages à chaque phase et si le condenseur sature : utile pour noter, pas pour s'éloigner."] : []),
        montage: ["Doigt de gant dans le chapiteau, sonde au fond avec de la pâte thermique.", "Identifier les sondes au moniteur série (en chauffer une dans la main) et corriger I_VAPEUR / I_EAU.", "Téléverser."],
        essais: [["Sonde vapeur dans l'eau bouillante", "99 à 100 °C (au niveau de la mer)"], ["Sonde eau dans de l'eau à 50 °C", "bips « eau chaude »"]],
        chaine: () => [[{ t: "Batterie USB\nou bloc 5 V", c: "#f08c00" }, { t: pro ? "ESP32" : "Nano", c: "#1c7ed6" }, { t: "Sondes + écran\n+ buzzer", c: "#1c7ed6" }]],
        alertes: ["Ne jamais laisser un alambic en chauffe sans surveillance, même avec les messages. La distillation d'alcool est réglementée : vérifier ce qui est permis chez soi."] };
    },
  };

  // Thermomètre de fumoir / four
  KITS.e_thermo_fumoir = {
    params: [{ id: "niveau", label: "Niveau", type: "sel", def: "base", options: [["base", "Base — écran et buzzer hors de la plage"], ["pro", "Pro — + page web et message sur le téléphone"]] },
      { id: "mode", label: "Fumage", type: "sel", def: "chaud", options: [["chaud", "À chaud (90–120 °C)"], ["froid", "À froid (20–30 °C)"]] }],
    niveaux: [["base", "Base"], ["pro", "Pro"]],
    compare: [["Mesure", "thermocouple K jusqu'à 400 °C", "idem"], ["Alarme", "buzzer et écran hors de la plage", "idem + message sur le téléphone, page web"]],
    evolution: "Même matériel : Pro ne change que le programme.",
    build(p) {
      const pro = p.niveau === "pro", chaud = p.mode === "chaud", blocs = [], fils = [], runs = [], extra = [];
      blocs.push({ id: "mcu", k: "esp32", side: "M", titre: "ESP32 DevKit", pins: [["5V ← USB", "+5V"], ["GND", "GND"], ["3V3 (sortie)", "3V3"]] });
      blocs.push({ id: "tc", k: "max6675", side: "L", titre: "MAX6675 + thermocouple K", pins: [["VCC", "3V3"], ["GND", "GND"], ["SO", null], ["CS", null], ["SCK", null]] }); fils.push({ a: "tc.SO", b: "mcu.GPIO 19", t: "SPI" }, { a: "tc.CS", b: "mcu.GPIO 5", t: "SPI" }, { a: "tc.SCK", b: "mcu.GPIO 18", t: "SPI" });
      blocs.push({ id: "ol", k: "oled", side: "R", titre: "Écran OLED", pins: [["VCC", "3V3"], ["GND", "GND"], ["SDA", null], ["SCL", null]] }); fils.push({ a: "ol.SDA", b: "mcu.GPIO 21", t: "I2C" }, { a: "ol.SCL", b: "mcu.GPIO 22", t: "I2C" });
      blocs.push({ id: "bz", k: "buzzer", side: "R", titre: "Buzzer", pins: [["+", null], ["−", "GND"]] }); fils.push({ a: "bz.+", b: "mcu.GPIO 4", t: "ON" });
      extra.push(["Boîtier + passe-câble", 1, 6, "boîtier ABS", "Conrad, RS"]);
      runs.push({ a: "Thermocouple (au centre du fumoir, à hauteur des aliments)", L: 1.5, ref: "câble du thermocouple (gaine tressée inox)", note: "Ne pas rallonger avec du fil de cuivre ordinaire : câble de compensation type K seulement." });
      let code = codeDe("e_thermo_fumoir");
      if (!chaud) code = repl(code, [["float MIN_C = 90, MAX_C = 120;", "float MIN_C = 20, MAX_C = 30;"]]);
      if (pro) code = webESP("Fumoir", "fumoir-maison-j4s8") + repl(code, [["  delay(500);\n}", "  delay(500); wifiDemarre();\n}"],
        ["  delay(1000);\n}", "  if (alarme) ntfy(0, t < MIN_C ? \"Fumoir trop froid\" : \"Fumoir trop chaud\", String(t, 0) + \" C (plage \" + String(MIN_C, 0) + \" - \" + String(MAX_C, 0) + \").\");\n  if (isnan(t)) ntfy(1, \"Fumoir : thermocouple\", \"Thermocouple debranche ou casse.\");\n  etatWeb = \"Fumoir <b>\" + (isnan(t) ? String(\"--\") : String(t, 0) + \" °C\") + \"</b><br>Plage \" + String(MIN_C, 0) + \" – \" + String(MAX_C, 0) + \" °C\" + String(alarme ? \"<br><b>HORS PLAGE</b>\" : \"\");\n  attendre(1000);\n}"]]);
      return { boitier: "meuble", lieu: "dans le boîtier", plaqueL: 110, autonome: USB5, bilanAlim: bilanUSB(1), blocs, fils, runs, extra, w12: 0, code, biblio: ["MAX6675 library (Adafruit)", "Adafruit SSD1306", "Adafruit GFX Library"], horsTotal: "hors fumoir",
        conception: ["Thermocouple K et module MAX6675 : mesure jusqu'à 400 °C, la sonde supporte la fumée et la chaleur que ne supporterait pas une DS18B20.", "Plage " + (chaud ? "90–120 °C (fumage à chaud)" : "20–30 °C (fumage à froid : au-delà, le poisson cuit et se gâte)") + " ; buzzer et message à l'écran hors de la plage.", "Boîtier loin du foyer, seul le thermocouple entre dans le fumoir."].concat(pro ? ["Page web et message sur le téléphone hors de la plage ou si le thermocouple est débranché."] : []),
        montage: ["Percer le fumoir, passer la tige du thermocouple au centre, à hauteur des aliments.", "Téléverser ; ajuster MIN_C / MAX_C selon la recette."],
        essais: [["Thermocouple dans l'eau bouillante", "98 à 101 °C (le MAX6675 est précis à ± 2 °C)"], ["Débrancher le thermocouple", "« -- » à l'écran" + (pro ? ", message" : "")]],
        chaine: () => [[{ t: "Bloc USB 5 V", c: "#f08c00" }, { t: "ESP32", c: "#1c7ed6" }, { t: "MAX6675 + écran\n+ buzzer", c: "#1c7ed6" }]],
        alertes: [] };
    },
  };
  // =====================================================================================================
  // éclairage, jardin, abri : dernière vague
  Object.assign(LIB, {
    ws2812: { nom: "Ruban LED adressable WS2812B 5 V, 60 LED/m, en profilé alu avec diffuseur", ref: "ruban WS2812B IP30 (intérieur) ; profilé alu 17 mm", ou: "AZ-Delivery, Amazon, Conrad", prix: 0, din: 0 },
    ttp223: { w: 15, h: 11, nom: "Capteur tactile capacitif TTP223 (sous le bois, jusqu'à 5 mm)", ref: "module TTP223", ou: "AZ-Delivery, Gotronic", prix: 1, din: 0, ma5: 2 },
    am312: { nom: "Petit détecteur PIR AM312 (encastrable Ø 10 mm)", ref: "AM312 / HW-740 (2,7 à 12 V, sortie 3,3 V), ≈ 1 à 2 € ; vendu en lot de 5 sur eBay / AliExpress", ou: "eBay, AliExpress, Amazon", prix: 2, din: 0, ma5: 1 },
    debitYF: { nom: "Débitmètre à effet Hall YF-B5 ¾\" + pont 10 kΩ / 20 kΩ", ref: "YF-B5 (≈ 660 impulsions / L)", ou: "Gotronic, AZ-Delivery", prix: 9, din: 0, ma5: 15 },
  });

  // Escalier progressif
  KITS.e_escalier = {
    params: [{ id: "niveau", label: "Niveau", type: "sel", def: "base", options: [["base", "Base — Nano, vague de lumière dans le sens de la marche"], ["pro", "Pro — ESP32 : page web (passages, forcer l'éclairage), adaptateur de niveau 5 V"]] },
      { id: "nm", label: "Nombre de marches", type: "num", def: 14, min: 4, max: 25 },
      { id: "lpm", label: "LED par marche", type: "num", def: 10, min: 4, max: 30 },
      { id: "lum", label: "Luminosité", unit: "%", type: "num", def: 30, min: 10, max: 100, step: 5 }],
    niveaux: [["base", "Base"], ["pro", "Pro"]],
    compare: [["Éclairage", "marche par marche, dans le sens du passage, blanc chaud", "idem"], ["Détection", "un détecteur en bas, un en haut ; reste allumé 20 s après le dernier mouvement", "idem"], ["Suivi", "—", "page web : nombre de passages, bouton « allumer »"]],
    evolution: "Même ruban, mêmes détecteurs : on remplace le Nano par l'ESP32 et on ajoute l'adaptateur de niveau.",
    build(p) {
      const pro = p.niveau === "pro", n = Math.round(p.nm) * Math.round(p.lpm), I = n * 0.06 * p.lum / 100 + 0.3, Ia = Math.ceil(I * 1.3);
      const blocs = [], fils = [], runs = [], extra = [];
      blocs.push({ id: "mcu", k: pro ? "esp32" : "nano", side: "M", titre: pro ? "ESP32 DevKit" : "Arduino Nano", pins: [["5V ← alimentation 5 V", "+5V"], ["GND", "GND"]] });
      blocs.push({ id: "pb", k: "am312", side: "L", titre: "Détecteur bas (1re marche)", pins: [["VCC", "+5V"], ["GND", "GND"], ["OUT", null]] }, { id: "ph", k: "am312", side: "L", titre: "Détecteur haut (dernière marche)", pins: [["VCC", "+5V"], ["GND", "GND"], ["OUT", null]] });
      fils.push({ a: "pb.OUT", b: "mcu." + (pro ? "GPIO 27" : "D2"), t: "ON" }, { a: "ph.OUT", b: "mcu." + (pro ? "GPIO 32" : "D3"), t: "ON" });
      blocs.push({ id: "rb", k: "ws2812", side: "R", titre: "Ruban WS2812B (" + n + " LED)", pins: [["DIN (330 Ω" + (pro ? ", 74AHCT125" : "") + ")", null], ["5V ← alimentation (1 000 µF)", "+5V"], ["GND", "GND"]] }); fils.push({ a: "rb.DIN (330 Ω" + (pro ? ", 74AHCT125" : "") + ")", b: "mcu." + (pro ? "GPIO 16" : "D6"), t: "DATA" });
      extra.push(["Ruban WS2812B 60 LED/m : " + fr(n / 60, 1) + " m + profilés alu", 1, Math.round(n / 60 * 12 + Math.round(p.nm) * 3), "WS2812B IP30 60 LED/m", "AZ-Delivery, Amazon"], ["Condensateur 1 000 µF 10 V + résistance 330 Ω", 1, 1, "électrolytique 1 000 µF", "RS, Conrad"], ["Câble 2 × 1,5 mm² (5 V le long de l'escalier, réinjecté tous les 2 m)", 1, 8, "câble souple 2 × 1,5", "magasins de bricolage"]);
      if (pro) extra.push(["Adaptateur de niveau 74AHCT125 (3,3 V → 5 V pour le signal du ruban)", 1, 2, "74AHCT125N", "RS, Gotronic"]);
      runs.push({ a: "Ruban sous les marches (signal + 5 V)", L: Math.round(p.nm) * 0.3, ref: "ruban en continu, fils 3 × 0,5 mm² entre les marches", note: "Réinjecter le 5 V tous les 2 m environ (sinon les dernières marches jaunissent)." }, { a: "Détecteurs bas et haut", L: Math.round(p.nm) * 0.3 + 1, ref: "câble 3 × 0,25 mm²", note: "Détecteurs dans la contremarche, à 20 cm du sol, visant le palier." });
      let code = repl(codeDe("e_escalier"), [["const int MARCHES = 14;", "const int MARCHES = " + Math.round(p.nm) + ";"], ["const int LED_PAR_MARCHE = 10;", "const int LED_PAR_MARCHE = " + Math.round(p.lpm) + ";"], ["ruban.setBrightness(80);", "ruban.setBrightness(" + Math.round(p.lum * 2.55) + ");"]]);
      if (pro) code = webESP("Escalier", "escalier-maison-l2q8") + repl(code, [["const int PIN_LED = 6, PIR_BAS = 2, PIR_HAUT = 3;", "const int PIN_LED = 16, PIR_BAS = 27, PIR_HAUT = 32;\nunsigned long passages = 0; bool force = false;"],
        ["ruban.begin();", "wifiDemarre(); web.on(\"/allume\", []() { force = true; web.sendHeader(\"Location\", \"/\"); web.send(303); }); ruban.begin();"],
        ["void loop() {\n", "void loop() {\n  web.handleClient();\n  etatWeb = \"Passages depuis le démarrage : <b>\" + String(passages) + \"</b><br><a href='/allume'>Allumer l'escalier</a>\";\n"],
        ["  if (bas || haut) {\n", "  if (bas || haut || force) {\n    passages++; force = false;\n"],
        ["t = millis(); delay(50); }", "t = millis(); attendre(50); }"]]);
      return { boitier: "meuble", lieu: "sous l'escalier", plaqueL: 110, autonome: ["Alimentation 5 V " + Ia + " A " + (Ia <= 4 ? "(bloc secteur certifié)" : "(Mean Well LRS-" + (Ia <= 7 ? 35 : Ia <= 10 ? 50 : 100) + "-5 dans un boîtier fermé)"), Ia <= 4 ? 14 : 22, Ia <= 4 ? "bloc 5 V certifié CE" : "Mean Well LRS-" + (Ia <= 7 ? 35 : Ia <= 10 ? 50 : 100) + "-5", "RS, Farnell, Conrad"], bilanAlim: [n + " LED à " + p.lum + " % de luminosité en blanc chaud ≈ " + fr(I, 1) + " A sous 5 V ; alimentation " + Ia + " A (30 % de marge).", "Au repos, ruban éteint : moins de 0,5 W."], blocs, fils, runs, extra, w12: 0, code, biblio: ["Adafruit NeoPixel"], horsTotal: "",
        conception: ["Ruban adressable : chaque marche s'allume l'une après l'autre dans le sens du passage (montée ou descente), puis s'éteint dans le même sens 20 s après le dernier mouvement.", "Deux petits détecteurs AM312 encastrés dans les contremarches du bas et du haut.", "Protection du ruban : condensateur 1 000 µF sur l'alimentation, résistance 330 Ω sur le signal ; 5 V réinjecté tous les 2 m."].concat(pro ? ["ESP32 en 3,3 V : un adaptateur 74AHCT125 remet le signal en 5 V (sans lui, le ruban scintille parfois). Page web : passages, bouton « allumer »."] : []),
        montage: ["Profilés alu sous le nez de chaque marche, ruban en continu (une coupe et 3 fils par marche).", "Alimentation et carte dans un boîtier sous l'escalier ; GND commun entre alimentation, carte et ruban.", "Téléverser ; régler MARCHES et LED_PAR_MARCHE si besoin."],
        essais: [["Passer devant le détecteur du bas", "vague montante"], ["Passer devant celui du haut", "vague descendante"], ["Luminosité maxi, multimètre en série", "courant < " + Ia + " A"]],
        chaine: () => [[{ t: "Alimentation 5 V\n" + Ia + " A", c: "#f08c00" }, { t: pro ? "ESP32" : "Nano", c: "#1c7ed6" }, { t: "Ruban " + n + " LED", c: "#c2255c" }]],
        alertes: [] };
    },
  };

  // Ruban à détection de mouvement
  KITS.e_veilleuse_pir = {
    params: [{ id: "niveau", label: "Niveau", type: "sel", def: "base", options: [["base", "Base — Nano, détecteur, crépuscule, fondu"]] },
      { id: "m", label: "Longueur de ruban 12 V", unit: "m", type: "num", def: 2, min: 0.5, max: 5, step: 0.5 },
      { id: "wpm", label: "Puissance du ruban", unit: "W/m", type: "num", def: 4.8, min: 2, max: 14, step: 0.1 }],
    niveaux: [["base", "Base"]],
    compare: [["Fonction", "s'allume en douceur au passage, seulement s'il fait sombre ; s'éteint 60 s après"]],
    evolution: "",
    build(p) {
      const W = p.m * p.wpm, blocs = [], fils = [], runs = [], extra = [];
      blocs.push({ id: "mcu", k: "nano", side: "M", titre: "Arduino Nano", pins: [["5V", "+5V"], ["GND", "GND"]] });
      blocs.push({ id: "pir", k: "am312", side: "L", titre: "Détecteur PIR", pins: [["VCC", "+5V"], ["GND", "GND"], ["OUT", null]] }); fils.push({ a: "pir.OUT", b: "mcu.D2", t: "ON" });
      blocs.push({ id: "ldr", k: "ldr", side: "L", titre: "Photorésistance (10 kΩ vers GND)", pins: [["patte 1", "+5V"], ["patte 2", null]] }); fils.push({ a: "ldr.patte 2", b: "mcu.A0", t: "AN" });
      blocs.push({ id: "out", k: "mosfet", side: "R", titre: "MOSFET → ruban 12 V", pins: [["SIG", null], ["GND (commande)", "GND"], ["V+", "+12V"], ["OUT → − du ruban", null]] }); fils.push({ a: "out.SIG", b: "mcu.D9", t: "PWM" });
      blocs.push({ id: "buck", k: "buck", titre: "Convertisseur 12 V → 5 V" });
      extra.push(["Ruban LED 12 V blanc chaud " + p.m + " m + profilé alu", 1, Math.round(p.m * 6 + 5), "ruban 12 V 2 700 K", "Conrad, magasins de bricolage"]);
      runs.push({ a: "Ruban LED 12 V", L: p.m, ref: "fils 2 × 0,75 mm²", note: "Alimenter le ruban par une extrémité jusqu'à 5 m." });
      return { boitier: "meuble", lieu: "dans le boîtier", plaqueL: 110, blocs, fils, runs, extra, w12: W, code: codeDe("e_veilleuse_pir"), biblio: [], horsTotal: "",
        conception: ["Le ruban s'allume en fondu (2 s) au passage, seulement s'il fait sombre (photorésistance), et s'éteint en fondu 60 s après le dernier mouvement.", "Ruban " + fr(W, 1) + " W commandé par un MOSFET logique ; bloc secteur 12 V certifié, aucun 230 V dans le boîtier."],
        montage: ["Détecteur visant le passage, photorésistance à l'abri de la lumière du ruban.", "Régler le convertisseur à 5,1 V, téléverser, lire la valeur de lumière au moniteur série et ajuster SEUIL_NUIT."],
        essais: [["Passer de nuit", "allumage progressif"], ["Passer en plein jour", "rien ne s'allume"]],
        chaine: (r) => [[{ t: "Bloc 12 V", c: "#d62828" }, { t: "MOSFET → ruban\n" + fr(W, 1) + " W", c: "#c2255c" }, { t: "Convertisseur 5 V\nNano", c: "#f08c00" }]],
        alertes: [] };
    },
  };

  // Lampe tactile
  KITS.e_lampe_tactile = {
    params: [{ id: "niveau", label: "Niveau", type: "sel", def: "base", options: [["base", "Base — Nano, 4 intensités, appui long = éteindre"]] },
      { id: "w", label: "Puissance des LED 12 V", unit: "W", type: "num", def: 6, min: 1, max: 24 }],
    niveaux: [["base", "Base"]],
    compare: [["Fonction", "appui court : intensité suivante (4 niveaux), appui long : extinction, fondu"]],
    evolution: "",
    build(p) {
      const blocs = [], fils = [], runs = [], extra = [];
      blocs.push({ id: "mcu", k: "nano", side: "M", titre: "Arduino Nano", pins: [["5V", "+5V"], ["GND", "GND"]] });
      blocs.push({ id: "tt", k: "ttp223", side: "L", titre: "Capteur tactile TTP223", pins: [["VCC", "+5V"], ["GND", "GND"], ["SIG", null]] }); fils.push({ a: "tt.SIG", b: "mcu.D3", t: "ON" });
      blocs.push({ id: "out", k: "mosfet", side: "R", titre: "MOSFET → LED 12 V", pins: [["SIG", null], ["GND (commande)", "GND"], ["V+", "+12V"], ["OUT → − des LED", null]] }); fils.push({ a: "out.SIG", b: "mcu.D9", t: "PWM" });
      blocs.push({ id: "buck", k: "buck", titre: "Convertisseur 12 V → 5 V" });
      extra.push(["LED 12 V blanc chaud " + p.w + " W (ruban ou module COB) + dissipateur alu", 1, 8, "COB 12 V 2 700 K", "Conrad, AZ-Delivery"]);
      runs.push({ a: "LED dans l'abat-jour", L: 0.5, ref: "fils 2 × 0,5 mm²", note: "LED collée sur un dissipateur alu (elles chauffent)." }, { a: "Zone tactile", L: 0.2, ref: "feuille de cuivre ou d'alu sous le bois, reliée au TTP223", note: "Épaisseur de bois jusqu'à 5 mm ; pas de métal relié à la terre à proximité." });
      return { boitier: "meuble", lieu: "dans le pied de la lampe", plaqueL: 90, blocs, fils, runs, extra, w12: p.w, code: codeDe("e_lampe_tactile"), biblio: [], horsTotal: "hors pied de lampe",
        conception: ["Capteur tactile capacitif sous le bois : on touche le pied de la lampe, pas de bouton visible.", "Appui court : intensité suivante (éteint, veilleuse, lecture, plein) ; appui long : extinction ; changements en fondu.", "Bloc secteur 12 V certifié : aucun 230 V dans la lampe."],
        montage: ["Coller une pastille de cuivre de 3 × 3 cm sous la zone à toucher, reliée au TTP223.", "Régler le convertisseur à 5,1 V, téléverser."],
        essais: [["Toucher le pied", "intensité suivante"], ["Appui long", "extinction"]],
        chaine: () => [[{ t: "Bloc 12 V", c: "#d62828" }, { t: "MOSFET → LED\n" + p.w + " W", c: "#c2255c" }, { t: "Convertisseur 5 V\nNano", c: "#f08c00" }]],
        alertes: [] };
    },
  };

  // Thermomètre de compost
  KITS.e_compost = {
    params: [{ id: "niveau", label: "Niveau", type: "sel", def: "base", options: [["base", "Base — Nano, écran, conseil « retourner le tas »"]] },
      { id: "air", label: "Sonde d'air (comparaison)", type: "sel", def: "oui", options: [["oui", "Oui"], ["non", "Non"]] }],
    niveaux: [["base", "Base"]],
    compare: [["Fonction", "température au cœur du tas, maxi atteint, jours au-dessus de 55 °C, conseil : retourner, arroser, compost mûr"]],
    evolution: "",
    build(p) {
      const blocs = [], fils = [], runs = [], extra = [], air = p.air === "oui";
      blocs.push({ id: "mcu", k: "nano", side: "M", titre: "Arduino Nano", pins: [["5V ← USB", "+5V"], ["GND", "GND"]] });
      blocs.push({ id: "ds", k: "ds18", q: air ? 2 : 1, side: "L", titre: "DS18B20 : tige inox au cœur" + (air ? " + sonde d'air" : ""), pins: [["rouge", "+5V"], ["noir", "GND"], ["jaune DATA (4,7 kΩ vers 5V)", null]] }); fils.push({ a: "ds.jaune DATA (4,7 kΩ vers 5V)", b: "mcu.D2", t: "DATA" });
      blocs.push({ id: "bt", k: "bouton", side: "L", titre: "Bouton « tas retourné »", pins: [["contact 1", null], ["contact 2", "GND"]] }); fils.push({ a: "bt.contact 1", b: "mcu.D3", t: "ON" });
      blocs.push({ id: "ol", k: "oled", side: "R", titre: "Écran OLED", pins: [["VCC", "+5V"], ["GND", "GND"], ["SDA", null], ["SCL", null]] }); fils.push({ a: "ol.SDA", b: "mcu.A4", t: "I2C" }, { a: "ol.SCL", b: "mcu.A5", t: "I2C" });
      extra.push(["Tube inox Ø 8 mm, 50 cm, bouché en pointe (la sonde dedans, pâte thermique au fond)", 1, 10, "tube inox 8 × 1", "Würth, quincailleries"], ["Boîtier étanche + résistance 4,7 kΩ", 1, 7, "boîtier IP65", "RS, Conrad"]);
      runs.push({ a: "Sonde au cœur du tas", L: 2, ref: "câble de la sonde (PVC : le cœur du tas ne dépasse pas 75 °C)", note: "Planter la tige au centre, à mi-hauteur." });
      return { boitier: "meuble", lieu: "dans le boîtier", plaqueL: 100, autonome: ["Batterie USB 10 000 mAh (≈ 10 jours) ou bloc USB 5 V", 15, "batterie USB", "magasins"], bilanAlim: ["Nano + écran ≈ 0,3 W : une batterie USB de 10 000 mAh tient environ 10 jours (le temps d'une montée en température)."], blocs, fils, runs, extra, w12: 0, code: codeDe("e_compost"), biblio: ["OneWire", "DallasTemperature (Miles Burton)", "Adafruit SSD1306", "Adafruit GFX Library"], horsTotal: "",
        conception: ["Sonde dans une tige inox au cœur du tas" + (air ? ", deuxième sonde dans l'air pour comparer" : "") + " ; mesure toutes les 10 min, bilan horaire gardé en mémoire (coupure de batterie sans perte).", "Conseils : trop chaud au-dessus de 70 °C, « retourner » quand la température redescend nettement après un pic au-dessus de 50 °C, « froid » si le tas ne chauffe pas (azote, eau), compost presque mûr quand il reste à la température de l'air.", "Bouton « tas retourné » : remet le suivi à zéro."],
        montage: ["Glisser la sonde au fond du tube inox avec de la pâte thermique, refermer avec du mastic.", "Téléverser, planter la tige au centre du tas."],
        essais: [["Tige dans l'eau à 60 °C", "60 ± 1 °C, « phase chaude »"]],
        chaine: () => [[{ t: "Batterie USB", c: "#f08c00" }, { t: "Nano", c: "#1c7ed6" }, { t: "Sondes + écran", c: "#1c7ed6" }]],
        alertes: [] };
    },
  };

  // Humidimètre à bois
  KITS.e_humidite_bois = {
    params: [{ id: "niveau", label: "Niveau", type: "sel", def: "base", options: [["base", "Base — Nano, pointes, 4 essences, écran"]] }],
    niveaux: [["base", "Base"]],
    compare: [["Fonction", "taux d'humidité de 10 à 28 %, essence au choix, verdict « sec / presque / vert »"]],
    evolution: "",
    build() {
      const blocs = [], fils = [], runs = [], extra = [];
      blocs.push({ id: "mcu", k: "nano", side: "M", titre: "Arduino Nano", pins: [["VIN ← pile 9 V", "+5V"], ["GND", "GND"]] });
      blocs.push({ id: "pt", titre: "Pointes inox (25 mm d'écart)", side: "L", pins: [["pointe 1", "+5V"], ["pointe 2 (10 MΩ + 100 nF vers GND)", null]] }); fils.push({ a: "pt.pointe 2 (10 MΩ + 100 nF vers GND)", b: "mcu.A0", t: "AN" });
      blocs.push({ id: "bt", k: "bouton", side: "L", titre: "Bouton « essence »", pins: [["contact 1", null], ["contact 2", "GND"]] }); fils.push({ a: "bt.contact 1", b: "mcu.D2", t: "ON" });
      blocs.push({ id: "ol", k: "oled", side: "R", titre: "Écran OLED", pins: [["VCC", "+5V"], ["GND", "GND"], ["SDA", null], ["SCL", null]] }); fils.push({ a: "ol.SDA", b: "mcu.A4", t: "I2C" }, { a: "ol.SCL", b: "mcu.A5", t: "I2C" });
      extra.push(["Résistance 10 MΩ 1 % + condensateur 100 nF", 1, 0.5, "10 MΩ film métallique", "RS, Conrad"], ["2 pointes inox (vis ou clous) dans un manche isolant", 1, 2, "vis inox Ø 3", "Würth"], ["Boîtier (à imprimer, fiche 3D) + interrupteur", 1, 3, "", ""]);
      runs.push({ a: "Pointes", L: 0.3, ref: "fil 2 × 0,25 mm² court et isolé", note: "Garder les fils courts et propres : à 10 MΩ, les doigts et l'humidité faussent la mesure." });
      return { boitier: "meuble", lieu: "dans le boîtier", plaqueL: 80, autonome: ["Pile 9 V + coupleur + interrupteur", 5, "pile alcaline 9 V", "magasins"], bilanAlim: ["Nano + écran ≈ 30 mA : une pile 9 V dure une dizaine d'heures de mesure ; interrupteur pour l'éteindre."], blocs, fils, runs, extra, w12: 0, code: codeDe("e_humidite_bois"), biblio: ["Adafruit SSD1306", "Adafruit GFX Library"], horsTotal: "",
        conception: ["Mesure de la résistance du bois entre deux pointes : plus il est sec, plus elle est grande (de 0,2 MΩ à 28 % à plus de 1 000 MΩ sous 10 %). Table de référence du bois résineux, corrigée par essence.", "Verdict : sous 20 % bon à brûler, 20–25 % encore 2 à 6 mois, au-delà laisser sécher."],
        montage: ["Fendre une bûche et mesurer au milieu de la face fendue, pointes dans le sens du fil.", "Comparer une fois avec un humidimètre du commerce et régler CORR."],
        essais: [["Pointes en l'air", "« Planter les pointes »"], ["Bois de l'année / bois de 2 ans", "nettement plus de 25 % / moins de 20 %"]],
        chaine: () => [[{ t: "Pile 9 V", c: "#d62828" }, { t: "Nano", c: "#1c7ed6" }, { t: "Pointes + écran", c: "#1c7ed6" }]],
        alertes: [] };
    },
  };

  // Compteur d'eau de pluie utilisée
  KITS.e_compteur_pluie = {
    params: [{ id: "niveau", label: "Niveau", type: "sel", def: "base", options: [["base", "Base — litres et euros économisés, page web"], ["pro", "Pro — + alerte robinet ouvert / fuite, bilan du mois"]] },
      { id: "prix", label: "Prix de l'eau du réseau", unit: "€/m³", type: "num", def: 4.3, min: 2, max: 7, step: 0.1 },
      { id: "dD", label: "Câble boîtier → débitmètre", unit: "m", type: "num", def: 2, min: 0.5, max: 15, step: 0.5 }],
    niveaux: [["base", "Base"], ["pro", "Pro"]],
    compare: [["Mesure", "débit, litres du jour, du mois, de l'année, depuis l'installation", "idem"], ["Économies", "en euros au prix du réseau", "idem"], ["Alertes", "—", "eau qui coule plus de 2 h (robinet, fuite), bilan du mois"]],
    evolution: "Même matériel : Pro ne change que le programme.",
    build(p) {
      const pro = p.niveau === "pro", blocs = [], fils = [], runs = [], extra = [];
      blocs.push({ id: "mcu", k: "esp32", side: "M", titre: "ESP32 DevKit", pins: [["5V ← USB", "+5V"], ["GND", "GND"]] });
      blocs.push({ id: "db", k: "debitYF", side: "L", titre: "Débitmètre (sortie de la cuve)", pins: [["rouge", "+5V"], ["noir", "GND"], ["jaune → pont 10 k / 20 k", null]] }); fils.push({ a: "db.jaune → pont 10 k / 20 k", b: "mcu.GPIO 27", t: "DATA" });
      extra.push(["Raccords laiton ¾\" + téflon", 1, 6, "raccords laiton", "magasins de bricolage"], ["Boîtier étanche + résistances 10 kΩ et 20 kΩ", 1, 7, "boîtier IP65", "RS, Conrad"]);
      runs.push({ a: "Débitmètre (après la pompe de la cuve)", L: p.dD, ref: "câble 3 × 0,25 mm²", note: "Sens de la flèche respecté, 10 cm de tuyau droit avant le débitmètre." });
      let code = repl(codeDe("e_compteur_pluie"), [["const float IMP_PAR_L = 450.0;", "const float IMP_PAR_L = 660.0;"], ["const float PRIX_M3 = 4.30;", "const float PRIX_M3 = " + Number(p.prix).toFixed(2) + ";"]]);
      if (pro) code = repl(code, [["Preferences prefs;", "Preferences prefs;\n" + ntfyFn("eau-pluie-maison-g3w9", 2) + "\nunsigned long tCoule = 0;"],
        ["    debit = l * 60000.0 / dt;", "    debit = l * 60000.0 / dt;\n    if (debit > 0.2) { if (!tCoule) tCoule = millis(); if (millis() - tCoule > 7200000UL) ntfy(0, \"Eau de pluie : ca coule depuis 2 h\", String(debit, 1) + \" L/min : robinet ouvert ou fuite.\"); } else tCoule = 0;"],
        ["      if (jM >= 0 && tm.tm_mon != jM) mois = 0;", "      if (jM >= 0 && tm.tm_mon != jM) { ntfy(1, \"Eau de pluie : bilan du mois\", vol(mois) + \" utilises, \" + String(mois / 1000.0 * PRIX_M3, 2) + \" EUR economises.\"); mois = 0; }"]]);
      return { boitier: "meuble", lieu: "dans le boîtier", plaqueL: 100, autonome: USB5, bilanAlim: bilanUSB(0.8), blocs, fils, runs, extra, w12: 0, code, biblio: [], horsTotal: "hors plomberie",
        conception: ["Débitmètre à effet Hall sur la sortie de la cuve : chaque litre donne environ 660 impulsions, comptées par l'ESP32 ; signal 5 V ramené à 3,3 V par un pont 10 kΩ / 20 kΩ.", "Totaux gardés en mémoire (au plus une écriture par minute) ; économies au prix de l'eau du réseau, assainissement compris (" + fr(p.prix, 2) + " €/m³)."].concat(pro ? ["Alerte si l'eau coule sans arrêt plus de 2 h (robinet oublié, tuyau percé) ; bilan à chaque fin de mois."] : []),
        montage: ["Débitmètre après la pompe, avec raccords et téflon.", "Étalonner avec un seau de 10 L et ajuster IMP_PAR_L.", "Téléverser."],
        essais: [["Remplir un seau de 10 L", "10 ± 0,3 L comptés"]],
        chaine: () => [[{ t: "Bloc USB 5 V", c: "#f08c00" }, { t: "ESP32", c: "#1c7ed6" }, { t: "Débitmètre", c: "#0c8599" }]],
        alertes: [] };
    },
  };

  // Arrosage selon la météo
  KITS.e_arrosage_meteo = {
    params: [{ id: "niveau", label: "Niveau", type: "sel", def: "base", options: [["base", "Base — durée calculée chaque matin (chaleur, pluie 48 h), page web"], ["pro", "Pro — + message chaque matin avec le calcul, alerte cuve vide"]] },
      { id: "sortie", label: "Ce qui est commandé", type: "sel", def: "vanne", options: [["vanne", "Électrovanne 12 V (réseau ou cuve sous pression)"], ["pompe", "Pompe 230 V (via contacteur)"]] },
      { id: "wP", label: "Puissance de la pompe", unit: "W", type: "num", def: 600, min: 200, max: 1500, step: 50, si: (p) => p.sortie === "pompe" },
      { id: "mmMin", label: "Apport du goutte-à-goutte", unit: "mm/min", type: "num", def: 0.15, min: 0.02, max: 1, step: 0.01 },
      { id: "dV", label: "Câble coffret → vanne / pompe", unit: "m", type: "num", def: 10, min: 1, max: 50 }],
    niveaux: [["base", "Base"], ["pro", "Pro"]],
    compare: [["Calcul", "besoin selon la chaleur de la veille − pluie des 48 h (pluviomètre) = minutes d'arrosage", "idem"], ["Sécurité", "flotteur de cuve : pas d'arrosage à vide", "idem"], ["Suivi", "page web, bouton « arroser maintenant »", "+ message chaque matin, alerte cuve vide"]],
    evolution: "Même coffret : Pro ne change que le programme.",
    build(p) {
      const pro = p.niveau === "pro", pompe = p.sortie === "pompe", blocs = [], fils = [], runs = [], extra = [];
      blocs.push({ id: "mcu", k: "esp32", side: "M", titre: "ESP32 DevKit", pins: [["VIN (5 V)", "+5V"], ["GND", "GND"], ["3V3 (sortie)", "3V3"]] });
      blocs.push({ id: "ds", k: "ds18", side: "L", titre: "DS18B20 à l'ombre (air)", pins: [["rouge", "3V3"], ["noir", "GND"], ["jaune DATA (4,7 kΩ vers 3V3)", null]] }); fils.push({ a: "ds.jaune DATA (4,7 kΩ vers 3V3)", b: "mcu.GPIO 4", t: "DATA" });
      blocs.push({ id: "fl", k: "flotteur", side: "L", titre: "Flotteur bas de la cuve", pins: [["contact 1", null], ["contact 2", "GND"]] }); fils.push({ a: "fl.contact 1", b: "mcu.GPIO 33", t: "ON", lab: "fermé = eau" });
      blocs.push({ id: "out", k: "relais1", side: "R", titre: pompe ? "Relais → bobine du contacteur" : "Relais → électrovanne 12 V", pins: [["IN", null], ["VCC", "+5V"], ["GND", "GND"], [pompe ? "COM ← L (disj. 2 A)" : "COM ← +12 V (fusible)", pompe ? "L" : "+12V"], [pompe ? "NO → A1 du contacteur" : "NO → électrovanne (diode 1N4007)", null]] }); fils.push({ a: "out.IN", b: "mcu.GPIO 26", t: "ON" });
      blocs.push({ id: "buck", k: "buck", titre: "Convertisseur 12 V → 5 V" });
      if (pompe) { blocs.push({ id: "kc", k: "contacteur" }); runs.push({ a: "Pompe 230 V (via contacteur)", court: "pompe", t: "ac", L: p.dV, I: p.wP / 230, prot: "disjoncteur 10 A du coffret" }); }
      else { blocs.push({ id: "ev", k: "vanne12" }); runs.push({ a: "Électrovanne 12 V", court: "vanne", t: "dc", L: p.dV, I: 0.6, U: 12, ext: true }); }
      runs.push({ a: "Sonde d'air (à l'ombre) + flotteur", court: "capteurs", t: "sig", L: Math.min(p.dV, 15) });
      const railAvant = pompe ? [{ nom: "Disjoncteur 1P+N 10 A courbe C (pompe)", din: 1, c: "#ffe3e3" }] : [];
      if (pompe) extra.push(["Disjoncteur 1P+N 10 A courbe C (pompe)", 1, 12, "Hager MFN710", "Würth, Legallais, Rexel"]);
      let code = repl(codeDe("e_arrosage_meteo"), [["const float MM_PAR_MIN = 0.15;", "const float MM_PAR_MIN = " + Number(p.mmMin).toFixed(2) + ";"]]);
      if (pro) code = repl(code, [["WebServer server(80);", "WebServer server(80);\n" + ntfyFn("arrosage-meteo-y7c4", 2)],
        ["  Serial.println(bilan);", "  Serial.println(bilan);\n  ntfy(0, \"Arrosage du jour\", bilan);"],
        ["{ bilan = \"cuve vide : pas d'arrosage\"; return; }", "{ bilan = \"cuve vide : pas d'arrosage\"; ntfy(1, \"Arrosage : cuve vide\", \"Pas d'arrosage ce matin.\"); return; }"]]);
      return { blocs, fils, runs, extra, railAvant, w12: pompe ? 0 : 8, code, biblio: ["OneWire", "DallasTemperature (Miles Burton)"], horsTotal: "hors réseau de goutte-à-goutte",
        conception: ["Chaque matin à 6 h 30 : besoin des plantes selon la température maxi de la veille (2,5 mm à 20 °C, + 0,25 mm par degré), moins la pluie des 48 dernières heures lue sur le « Pluviomètre électronique » ; le sol garde une réserve de 15 mm au plus.", "Durée = mm à apporter ÷ " + fr(p.mmMin, 2) + " mm/min (apport du goutte-à-goutte, voir le calculateur), 90 min au plus.", "Flotteur bas de la cuve : pas d'arrosage à vide, arrêt si la cuve se vide pendant l'arrosage.", pompe ? "Pompe 230 V par un contacteur, le relais ne commande que sa bobine." : "Électrovanne 12 V normalement fermée : sans courant, l'eau est coupée."].concat(pro ? ["Message chaque matin avec le calcul ; alerte « cuve vide »."] : []),
        montage: ["Sonde d'air à l'ombre, à 1,5 m du sol ; flotteur au fond de la cuve.", "Mettre l'adresse du pluviomètre dans PLUVIO.", "Régler le convertisseur à 5,1 V, téléverser, essayer avec « arroser maintenant »."],
        essais: [["Bouton « arroser maintenant »", (pompe ? "la pompe" : "la vanne") + " s'ouvre le temps calculé"], ["Lever le flotteur pendant l'arrosage", "arrêt"]],
        chaine: (r) => chaineSecteur(r, [[{ t: pompe ? "Contacteur\n← relais" : "Relais\n→ électrovanne 12 V", c: "#c2255c" }, { t: pompe ? "Pompe " + p.wP + " W" : "Goutte-à-goutte", c: "#1c7ed6" }]]),
        alertes: [] };
    },
  };

  // Abri de jardin solaire
  KITS.e_abri_solaire = {
    params: [{ id: "niveau", label: "Niveau", type: "sel", def: "base", options: [["base", "Base — Nano : lumières automatiques, protection de la batterie"]] },
      { id: "bat", label: "Batterie", type: "sel", def: "lfp", options: [["lfp", "LiFePO4 12 V (coupure 12,0 V)"], ["pb", "Plomb AGM 12 V (coupure 11,8 V)"]] },
      { id: "wInt", label: "Ruban intérieur", unit: "W", type: "num", def: 12, min: 3, max: 40 },
      { id: "wExt", label: "Applique extérieure", unit: "W", type: "num", def: 6, min: 2, max: 20 },
      { id: "dL", label: "Câble coffret → lumières", unit: "m", type: "num", def: 4, min: 1, max: 15 }],
    niveaux: [["base", "Base"]],
    compare: [["Fonction", "lumière intérieure au mouvement ou au bouton, applique extérieure 4 h à la tombée de la nuit puis au mouvement, mode économie et coupure si la batterie faiblit"]],
    evolution: "",
    build(p) {
      const lfp = p.bat === "lfp", blocs = [], fils = [], runs = [], extra = [];
      blocs.push({ id: "mcu", k: "nano", side: "M", titre: "Arduino Nano", pins: [["5V", "+5V"], ["GND", "GND"]] });
      blocs.push({ id: "pir", k: "pir", side: "L", titre: "Détecteur PIR intérieur", pins: [["VCC", "+5V"], ["GND", "GND"], ["OUT", null]] }); fils.push({ a: "pir.OUT", b: "mcu.D2", t: "ON" });
      blocs.push({ id: "bt", k: "bouton", side: "L", titre: "Bouton lumière", pins: [["contact 1", null], ["contact 2", "GND"]] }); fils.push({ a: "bt.contact 1", b: "mcu.D3", t: "ON" });
      blocs.push({ id: "vb", titre: "Pont 100 kΩ / 6,8 kΩ + 100 nF (batterie)", side: "L", pins: [["haut ← + batterie", null], ["bas", "GND"]] }); fils.push({ a: "vb.haut ← + batterie", b: "mcu.A0", t: "AN" });
      blocs.push({ id: "ldr", k: "ldr", side: "L", titre: "Photorésistance dehors (10 kΩ vers GND)", pins: [["patte 1", "+5V"], ["patte 2", null]] }); fils.push({ a: "ldr.patte 2", b: "mcu.A1", t: "AN" });
      blocs.push({ id: "li", k: "mosfet", side: "R", titre: "MOSFET → ruban intérieur", pins: [["SIG", null], ["GND (commande)", "GND"], ["V+", "+12V"], ["OUT → ruban", null]] }, { id: "le", k: "mosfet", side: "R", titre: "MOSFET → applique extérieure", pins: [["SIG", null], ["GND (commande)", "GND"], ["V+", "+12V"], ["OUT → applique", null]] });
      fils.push({ a: "li.SIG", b: "mcu.D9", t: "PWM" }, { a: "le.SIG", b: "mcu.D10", t: "PWM" });
      blocs.push({ id: "buck", k: "buck", titre: "Convertisseur 12 V → 5 V" });
      extra.push(["Panneau 100 Wc + régulateur MPPT 10–15 A", 1, 105, "régulateur Victron SmartSolar 75/15 ou équivalent", "magasins solaire"], [lfp ? "Batterie LiFePO4 12 V 50 Ah avec BMS" : "Batterie AGM 12 V 60 Ah", 1, lfp ? 160 : 120, lfp ? "LiFePO4 12,8 V 50 Ah" : "AGM 12 V 60 Ah", "magasins solaire, centres auto"], ["Ruban LED 12 V " + p.wInt + " W + applique LED 12 V " + p.wExt + " W", 1, 30, "ruban 4 000 K ; applique IP65", "Conrad, magasins de bricolage"], ["Prise double USB 12 V encastrable (sur la sortie « load » du régulateur, fusible 5 A)", 1, 8, "prise USB 12 V", "centres auto"], ["Fusible 10 A batterie + porte-fusible, câble 2,5 mm²", 1, 12, "porte-fusible MIDI / ATO", "centres auto"]);
      runs.push({ a: "Ruban intérieur + applique extérieure", court: "lumières", t: "dc", L: p.dL, I: (p.wInt + p.wExt) / 12, U: 12, ext: true }, { a: "Détecteur, bouton, photorésistance", court: "capteurs", t: "sig", L: p.dL });
      let code = codeDe("e_abri_solaire");
      if (lfp) code = repl(code, [["const float V_COUPE = 11.8;", "const float V_COUPE = 12.0;"], ["const float V_REPRISE = 12.6;", "const float V_REPRISE = 13.0;"], ["const float V_ECO = 12.3;", "const float V_ECO = 12.8;"]]);
      return { blocs, fils, runs, extra, batterie: 12, w12: p.wInt + p.wExt, code, biblio: [], horsTotal: "",
        conception: ["Lumière intérieure au mouvement la nuit (2 min) ou au bouton (15 min, appui long pour éteindre) ; applique extérieure 4 h après la tombée de la nuit, puis seulement au mouvement.", "Tension de la batterie mesurée par pont diviseur et référence interne 1,1 V : lumières à mi-puissance sous " + (lfp ? "12,8" : "12,3") + " V, tout coupé sous " + (lfp ? "12,0" : "11,8") + " V, reprise au-dessus de " + (lfp ? "13,0" : "12,6") + " V (la batterie ne se décharge jamais trop).", "Prises USB sur la sortie « load » du régulateur, qui a sa propre coupure basse tension.", "Fusible 10 A au plus près du + batterie."],
        montage: ["Panneau orienté sud ; régulateur et batterie au sec, ventilés.", "Coffret près de la batterie, porte-fusible 2 A pour l'électronique.", "Régler le convertisseur à 5,1 V, téléverser, ajuster CAL (tension au multimètre) et SEUIL_NUIT."],
        essais: [["Tension affichée / multimètre", "écart < 0,05 V après CAL"], ["Couvrir la photorésistance", "applique allumée"], ["Alimentation de labo à " + (lfp ? "11,9" : "11,7") + " V à la place de la batterie", "tout s'éteint"]],
        chaine: () => [[{ t: "Panneau 100 Wc", c: "#e9b400" }, { t: "Régulateur MPPT", c: "#495057" }, { t: "Batterie 12 V\n" + (lfp ? "LiFePO4" : "AGM"), c: "#d62828" }, { t: "Fusible 2 A\nConvertisseur 5 V", c: "#f08c00" }, { t: "Nano\n→ MOSFET lumières", c: "#c2255c" }]],
        alertes: [] };
    },
  };
  // =====================================================================================================
  // Ruche par radio LoRa : émetteur au rucher (programme 1) + récepteur à la maison (programme 2)
  LIB.ttgo = { w: 52, h: 26, nom: "Carte LilyGO TTGO LoRa32 / T3 868 MHz (ESP32 + radio SX1276) avec antenne", ref: "LilyGO T3 LoRa32 868 MHz V1.6", ou: "Gotronic, AZ-Delivery, Amazon", prix: 22, din: 0, ma5: 0 };
  KITS.e_ruche_lora = {
    params: [{ id: "niveau", label: "Niveau", type: "sel", def: "base", options: [["base", "Base — antennes fournies (1 à 2 km en terrain dégagé)"], ["pro", "Pro — antenne extérieure 868 MHz au récepteur (jusqu'à 5 km), réglage portée maxi"]] },
      { id: "nR", label: "Nombre de ruches équipées", type: "num", def: 2, min: 1, max: 8 },
      { id: "per", label: "Mesure toutes les", unit: "min", type: "num", def: 30, min: 10, max: 120, step: 5 },
      { id: "res", label: "Seuil « réserves basses »", unit: "kg", type: "num", def: 12, min: 5, max: 40 }],
    niveaux: [["base", "Base"], ["pro", "Pro"]],
    compare: [["Portée", "1 à 2 km avec les antennes fournies", "jusqu'à 5 km : antenne extérieure en hauteur au récepteur, facteur d'étalement 12"], ["Rucher", "une carte LoRa par ruche, sur batterie et panneau, sommeil profond", "idem"], ["Maison", "un récepteur sur USB qui envoie les alertes au téléphone (essaimage, réserves, batterie, ruche muette, bilan)", "idem"]],
    evolution: "Mêmes cartes : Pro ajoute l'antenne extérieure et change le réglage radio des deux programmes.",
    build(p) {
      const pro = p.niveau === "pro", n = Math.round(p.nR), blocs = [], fils = [], runs = [], extra = [];
      blocs.push({ id: "mcu", k: "ttgo", side: "M", titre: "Carte LoRa du rucher (émetteur)", pins: [["3V3 ← batterie (connecteur JST)", "3V3"], ["GND", "GND"]] });
      blocs.push({ id: "hx", k: "hx711", side: "L", titre: "HX711 (balance)", pins: [["E+ E− A+ A− ← demi-ponts", null], ["VCC", "3V3"], ["GND", "GND"], ["DT", null], ["SCK", null]] }); fils.push({ a: "hx.DT", b: "mcu.GPIO 13", t: "DATA" }, { a: "hx.SCK", b: "mcu.GPIO 12", t: "DATA" });
      blocs.push({ id: "ds", k: "ds18", side: "L", titre: "DS18B20 au-dessus du couvain", pins: [["rouge", "3V3"], ["noir", "GND"], ["jaune DATA (4,7 kΩ vers 3V3)", null]] }); fils.push({ a: "ds.jaune DATA (4,7 kΩ vers 3V3)", b: "mcu.GPIO 4", t: "DATA" });
      blocs.push({ id: "cel", k: "demipont" });
      extra.push(["Récepteur à la maison : carte LilyGO T3 868 MHz + bloc USB 5 V", 1, 30, "LilyGO T3 LoRa32 868 MHz", "Gotronic, AZ-Delivery"], ["Plateaux de balance en CTP marine + boîtier IP65 (par ruche)", 1, 29, "CTP marine 18 mm, boîtier ABS", "magasins de bricolage, RS"]);
      if (n > 1) extra.push(["Ruches supplémentaires : carte LoRa + balance + sonde + batterie et panneau (par ruche)", n - 1, 75, "même matériel que la première", "voir ci-dessus"]);
      if (pro) extra.push(["Antenne 868 MHz extérieure 5 dBi + câble coaxial basse perte 5 m + adaptateur SMA", 1, 35, "antenne fouet 868 MHz", "Gotronic, Amazon"]);
      runs.push({ a: "Demi-ponts → HX711", L: 1, ref: "fils des demi-ponts", note: "4 demi-ponts aux coins du double plateau." }, { a: "Sonde dans la ruche", L: 1.5, ref: "câble de la sonde dans un tube grillagé", note: "Passée par un trou de 6 mm du couvre-cadres." }, { a: "Antenne", L: 0.1, ref: "antenne vissée sur la carte AVANT toute mise sous tension", note: "Sans antenne, l'émetteur radio peut griller." });
      const sf = pro ? 12 : 10;
      let code = repl(codeDe("e_ruche_lora"), [["const int MINUTES = 30;", "const int MINUTES = " + Math.round(p.per) + ";"], ["LoRa.setSpreadingFactor(10);", "LoRa.setSpreadingFactor(" + sf + ");"]]);
      let code2 = ((G.ELEC || []).find((x) => x.id === "e_ruche_lora") || {}).code2 || "";
      code2 = repl(code2, [["const float ESSAIM_KG = 1.0, RESERVE_MIN = 12.0, BATT_MIN = 3.4;", "const float ESSAIM_KG = 1.0, RESERVE_MIN = " + Number(p.res).toFixed(1) + ", BATT_MIN = 3.4;"], ["LoRa.setSpreadingFactor(10);", "LoRa.setSpreadingFactor(" + sf + ");"]]);
      return { boitier: "meuble", lieu: "dans le boîtier sous la ruche", plaqueL: 110, autonome: ["Batterie 18650 3 000 mAh + panneau 2 W + chargeur CN3065 (par ruche)", 22, "18650 protégée ; DFRobot DFR0559 ou CN3065", "Gotronic, AZ-Delivery"], bilanAlim: ["Rucher : la carte dort entre deux mesures et n'émet qu'une trame de quelques dizaines d'octets (" + (pro ? "≈ 1,5 s d'émission en SF12" : "≈ 0,4 s en SF10") + ") ; la batterie 18650 tient plusieurs semaines sans soleil.", "Maison : le récepteur reste allumé sur un bloc USB 5 V (≈ 0,5 W)."], blocs, fils, runs, extra, w12: 0, code, biblio: ["LoRa (Sandeep Mistry)", "HX711 (Bogdan Necula)", "OneWire", "DallasTemperature (Miles Burton)"], code2, titre2: "Programme 2 : récepteur à la maison", biblio2: ["LoRa (Sandeep Mistry)"], horsTotal: "pour " + n + " ruche(s)",
        conception: ["Le rucher est trop loin du Wi-Fi : chaque ruche a une carte LoRa (radio 868 MHz, libre d'usage) qui pèse, mesure la température et la batterie, envoie une trame puis se rendort " + Math.round(p.per) + " min.", "À la maison, un récepteur sur USB reçoit les trames de toutes les ruches (numéro RUCHE différent dans chaque émetteur) et envoie les alertes sur le téléphone : essaimage, réserves basses (" + p.res + " kg), batterie faible, ruche muette depuis 2 h, bilan quotidien.", pro ? "Portée maxi : facteur d'étalement 12 dans les deux programmes (plus lent, plus loin) et antenne extérieure en hauteur au récepteur : jusqu'à 5 km en vue dégagée." : "Facteur d'étalement 10 : 1 à 2 km en terrain dégagé, moins à travers les bois et les murs.", "Respecter le temps d'émission autorisé (1 % du temps) : une trame toutes les " + Math.round(p.per) + " min en est très loin."],
        montage: ["Visser les antennes avant toute mise sous tension.", "Programme 1 dans chaque carte du rucher en changeant RUCHE (1, 2, 3…) ; programme 2 dans la carte de la maison avec le Wi-Fi et le sujet ntfy.", "Étalonner chaque balance (ZERO à vide, poids connu pour ECHELLE).", "Premier essai : les deux cartes côte à côte, puis éloigner l'émetteur en regardant le signal (dBm) au moniteur série du récepteur."].concat(pro ? ["Antenne extérieure du récepteur le plus haut possible (pignon, mât), câble coaxial court."] : []),
        essais: [["Émetteur à 10 m du récepteur", "trame reçue, signal autour de −40 à −70 dBm"], ["Émetteur au rucher", "signal au-dessus de −120 dBm (SF10) / −130 dBm (SF12)"], ["Retirer plus de 1 kg", "alerte « essaimage possible »"]],
        chaine: () => [[{ t: "Panneau 2 W", c: "#e9b400" }, { t: "Batterie 18650", c: "#d62828" }, { t: "Carte LoRa\n+ balance", c: "#1c7ed6" }, { t: "Radio 868 MHz\n" + (pro ? "jusqu'à 5 km" : "1–2 km"), c: "#7b2cbf" }, { t: "Récepteur USB\n→ Wi-Fi → téléphone", c: "#1c7ed6" }]],
        alertes: [] };
    },
  };
  // =====================================================================================================
  // Tableau de bord de la maison
  KITS.e_tableau_bord = {
    params: [{ id: "niveau", label: "Niveau", type: "sel", def: "base", options: [["base", "Base — tous les montages sur une page (http://maison.local)"], ["pro", "Pro — + alerte quand un montage ne répond plus depuis 10 min"]] }],
    niveaux: [["base", "Base"], ["pro", "Pro"]],
    compare: [["Affichage", "une page pour le téléphone : batterie, Linky, cuve, pluie, production solaire… (lecture de leur page /json toutes les 15 s)", "idem"], ["Surveillance", "« pas de réponse » affiché", "+ message sur le téléphone si un montage se tait 10 min (panne, Wi-Fi, disjoncteur)"]],
    evolution: "Même carte : Pro ne change que le programme.",
    build(p) {
      const pro = p.niveau === "pro", blocs = [{ id: "mcu", k: "esp32", side: "M", titre: "ESP32 DevKit", pins: [["5V ← USB", "+5V"], ["GND", "GND"]] }];
      let code = codeDe("e_tableau_bord");
      if (pro) code = repl(code, [["WebServer server(80);", "WebServer server(80);\n" + ntfyFn("tableau-maison-f8d2", 8)],
        ["    http.end();\n  }\n}", "    http.end();\n    if (vu[n] && millis() - vu[n] > 600000UL) ntfy(n, String(SOURCES[n].nom) + \" ne repond plus\", \"Depuis plus de 10 min : alimentation, Wi-Fi ou disjoncteur.\");\n  }\n}"]]);
      return { boitier: "meuble", lieu: "dans le boîtier", plaqueL: 90, autonome: USB5, bilanAlim: bilanUSB(0.8), blocs, fils: [], runs: [], extra: [["Petit boîtier ventilé", 1, 4, "boîtier ABS", "Conrad"]], w12: 0, code, biblio: [], horsTotal: "",
        conception: ["Aucun câblage : l'ESP32 interroge la page /json de chaque montage de la maison toutes les 15 s et réunit tout sur une seule page, à l'adresse http://maison.local.", "Les adresses des montages se mettent dans la liste SOURCES (elles s'affichent au démarrage de chaque montage, dans le moniteur série) ; réserver ces adresses dans la box pour qu'elles ne changent pas.", "Montages compatibles : batterie solaire, Linky, production solaire, pluviomètre, cuve, eau de pluie, météo, compteur d'énergie."].concat(pro ? ["Alerte si un montage se tait plus de 10 min : on sait tout de suite qu'un disjoncteur a sauté ou qu'une carte est plantée."] : []),
        montage: ["Relever l'adresse de chaque montage, la mettre dans SOURCES.", "Téléverser, ouvrir http://maison.local sur le téléphone (ou l'adresse affichée), l'ajouter à l'écran d'accueil."],
        essais: [["Débrancher un montage", "« pas de réponse » sur la page" + (pro ? ", message au bout de 10 min" : "")]],
        chaine: () => [[{ t: "Bloc USB 5 V", c: "#f08c00" }, { t: "ESP32\n(Wi-Fi)", c: "#1c7ed6" }, { t: "Pages /json\ndes montages", c: "#0c8599" }]],
        alertes: [] };
    },
  };

  // Rubans pilotables au téléphone (WLED) : pas de programme à écrire, mais l'alimentation se calcule
  KITS.e_wled = {
    params: [{ id: "niveau", label: "Niveau", type: "sel", def: "base", options: [["base", "Base — ESP32 + WLED, adaptateur de niveau, une alimentation"]] },
      { id: "type", label: "Ruban", type: "sel", def: "5", options: [["5", "WS2812B 5 V (60 LED/m)"], ["12", "WS2815 12 V (60 LED/m, moins de chute de tension)"]] },
      { id: "m", label: "Longueur de ruban", unit: "m", type: "num", def: 5, min: 0.5, max: 20, step: 0.5 },
      { id: "lum", label: "Luminosité maxi réglée dans WLED", unit: "%", type: "num", def: 50, min: 10, max: 100, step: 5 }],
    niveaux: [["base", "Base"]],
    compare: [["Fonction", "ruban commandé au téléphone (couleurs, effets, minuteries, scènes) par le logiciel libre WLED, sans écrire de programme"]],
    evolution: "",
    build(p) {
      const v12 = p.type === "12", n = Math.round(p.m * 60), Ipl = (v12 ? 0.015 : 0.05) * n, I = Ipl * p.lum / 100 + 0.3, Ia = Math.ceil(I * 1.25), seg = v12 ? 5 : 2, ninj = Math.max(1, Math.ceil(p.m / seg));
      const mw = (A) => (v12 ? [[2.1, 25], [3, 35], [4.2, 50], [6.25, 75], [8.5, 100], [12.5, 150]] : [[5, 25], [7, 35], [10, 50], [14, 75], [18, 100], [26, 150]]).find((x) => x[0] >= A) || [99, 200];
      const ps = mw(Ia), alimNom = "Mean Well LRS-" + ps[1] + "-" + (v12 ? 12 : 5) + " (" + (v12 ? 12 : 5) + " V " + ps[0] + " A) dans un boîtier fermé";
      const blocs = [], fils = [], runs = [], extra = [];
      blocs.push({ id: "mcu", k: "esp32", side: "M", titre: "ESP32 DevKit (WLED)", pins: [["5V ← " + (v12 ? "convertisseur 12 → 5 V" : "alimentation"), "+5V"], ["GND", "GND"]] });
      blocs.push({ id: "rb", k: "ws2812", side: "R", titre: "Ruban " + (v12 ? "WS2815 12 V" : "WS2812B 5 V") + " (" + n + " LED)", pins: [["DIN (74AHCT125 + 330 Ω)", null], [(v12 ? "12V" : "5V") + " ← alimentation (1 000 µF)", v12 ? "+12V" : "+5V"], ["GND", "GND"]] }); fils.push({ a: "rb.DIN (74AHCT125 + 330 Ω)", b: "mcu.GPIO 16", t: "DATA" });
      if (v12) blocs.push({ id: "buck", k: "buck", titre: "Convertisseur 12 V → 5 V (carte)" });
      extra.push(["Ruban " + (v12 ? "WS2815 12 V" : "WS2812B 5 V") + " 60 LED/m, " + p.m + " m + profilés alu", 1, Math.round(p.m * (v12 ? 14 : 10)), v12 ? "WS2815 IP30" : "WS2812B IP30", "AZ-Delivery, Amazon"], ["Adaptateur de niveau 74AHCT125 + résistance 330 Ω + condensateur 1 000 µF", 1, 3, "74AHCT125N", "RS, Gotronic"], ["Réinjections : " + ninj + " × (câble 2 × 1,5 mm² + fusible " + (v12 ? 3 : 5) + " A)", ninj, 4, "porte-fusible en ligne", "Conrad, centres auto"]);
      runs.push({ a: "Ruban", L: p.m, ref: "ruban en continu", note: "Alimentation réinjectée tous les " + seg + " m (" + ninj + " point" + (ninj > 1 ? "s" : "") + "), chaque point protégé par un fusible." }, { a: "Réinjections d'alimentation", L: p.m, ref: "câble 2 × 1,5 mm² parallèle au ruban", note: "GND commun partout (ruban, alimentation, ESP32)." });
      return { boitier: "meuble", lieu: "dans le boîtier d'alimentation", plaqueL: 120, autonome: [alimNom, ps[1] > 75 ? 35 : 22, "Mean Well série LRS", "RS, Farnell, Conrad"], bilanAlim: [n + " LED : " + fr(Ipl, 1) + " A en blanc à pleine puissance ; avec la limite de " + p.lum + " % réglée dans WLED (Réglages LED › limite de courant : " + Math.round(I * 1000) + " mA) ≈ " + fr(I, 1) + " A → alimentation " + ps[0] + " A.", "Ne jamais régler dans WLED une limite de courant supérieure à l'alimentation."], blocs, fils, runs, extra, w12: 0, code: "", biblio: [], horsTotal: "",
        conception: ["Aucun programme à écrire : WLED (logiciel libre) s'installe sur l'ESP32 depuis le navigateur (install.wled.me, Chrome, câble USB) et se règle au téléphone : couleurs, effets, minuteries, scènes, commande par Alexa / Home Assistant.", v12 ? "Ruban 12 V WS2815 : 3 fois moins de courant qu'en 5 V pour la même lumière, donc moins de chute de tension (réinjection tous les 5 m) ; un convertisseur 5 V alimente l'ESP32." : "Ruban 5 V WS2812B : beaucoup de courant, la tension chute vite le long du ruban (réinjection tous les 2 m sinon le bout jaunit).", "Signal de l'ESP32 (3,3 V) remis en 5 V par un 74AHCT125 : sans lui le ruban scintille ou reste éteint.", "Limite de courant réglée dans WLED (" + Math.round(I * 1000) + " mA) : l'alimentation n'est jamais surchargée, même en blanc plein."],
        montage: ["Installer WLED : ouvrir install.wled.me dans Chrome, brancher l'ESP32 en USB, « Install ».", "Se connecter au Wi-Fi « WLED-AP » (mot de passe wled1234), entrer celui de la maison.", "Réglages LED : " + n + " LED, broche 16, type " + (v12 ? "WS2815" : "WS2812B") + ", limite de courant " + Math.round(I * 1000) + " mA.", "Câbler l'alimentation, les réinjections avec fusibles, le 74AHCT125, puis brancher."],
        essais: [["Blanc à la luminosité maxi, multimètre en série", "courant ≤ " + fr(I, 1) + " A"], ["Regarder la dernière LED en blanc", "pas de teinte jaune (sinon ajouter une réinjection)"]],
        chaine: () => [[{ t: "Secteur 230 V", c: "#8b5a2b" }, { t: "Mean Well LRS\n" + (v12 ? 12 : 5) + " V " + ps[0] + " A", c: v12 ? "#d62828" : "#f08c00" }, { t: ninj + " réinjection(s)\navec fusibles", c: "#d62828" }, { t: "Ruban " + n + " LED", c: "#c2255c" }], [{ t: "Alimentation", c: v12 ? "#d62828" : "#f08c00" }, { t: (v12 ? "Convertisseur 5 V\n" : "") + "ESP32 (WLED)", c: "#1c7ed6" }, { t: "74AHCT125\n→ signal 5 V", c: "#e9b400" }]],
        alertes: ["L'alimentation Mean Well LRS est en 230 V à bornes à vis : dans un boîtier fermé, câble secteur avec serre-câble, terre raccordée."] };
    },
  };
  // =====================================================================================================
  // Aspiration automatique de l'atelier : l'aspirateur démarre quand un outil démarre (pince ampèremétrique)
  const CODE_ASPI_BASE = String.raw`// Aspiration automatique de l'atelier — NIVEAU BASE (Arduino Nano) — Atelier Créateur (Oodadou)
// Une pince ampèremétrique SCT-013 entoure la phase de la prise « outil » : dès que l'outil tire du courant,
// l'aspirateur démarre (léger décalage : les deux moteurs ne démarrent pas ensemble), puis tourne encore
// quelques secondes après l'arrêt de l'outil pour vider le tuyau. Bouton : marche forcée 30 min (balayage).
const int PIN_PINCE = A0, PIN_RELAIS = 7, PIN_BOUTON = 2, PIN_LED = 13;
const bool RELAIS_ACTIF_BAS = true;       // module relais à optocoupleur : actif à l'état bas
const float A_PAR_VOLT = 30.0;            // SCT-013-030 : 30 A donnent 1 V
float SEUIL_A = 0.8;                      // au-dessus : l'outil tourne (un outil à vide tire déjà 1 à 3 A)
const unsigned long RETARD_DEMARRAGE_MS = 700;   // l'aspirateur démarre 0,7 s après l'outil
unsigned long TEMPO_ARRET_MS = 6000;      // il tourne encore 6 s après l'arrêt de l'outil
const unsigned long FORCE_MS = 1800000UL; // marche forcée : 30 min

bool aspi = false, force = false; unsigned long tOutil = 0, tDetecte = 0, tForce = 0;
void relais(bool on) { digitalWrite(PIN_RELAIS, (on ^ RELAIS_ACTIF_BAS) ? HIGH : LOW); }
// courant efficace sur 200 ms (10 périodes du secteur) : moyenne retirée, racine de la moyenne des carrés
float mesureA() {
  long n = 0; double s = 0, s2 = 0; unsigned long t0 = millis();
  while (millis() - t0 < 200) { int v = analogRead(PIN_PINCE); s += v; s2 += (double)v * v; n++; }
  if (n < 10) return 0; double moy = s / n, var = s2 / n - moy * moy; if (var < 0) var = 0;
  return sqrt(var) * 5.0 / 1023.0 * A_PAR_VOLT;
}
void setup() {
  Serial.begin(115200);
  pinMode(PIN_RELAIS, OUTPUT); relais(false); pinMode(PIN_BOUTON, INPUT_PULLUP); pinMode(PIN_LED, OUTPUT);
  Serial.println("Aspiration automatique prete");
}
void loop() {
  float a = mesureA(); unsigned long t = millis();
  bool outil = a > (tDetecte ? SEUIL_A * 0.6 : SEUIL_A);      // hystérésis : pas de battement au ralenti
  if (outil) { if (!tDetecte) tDetecte = t; tOutil = t; if (!aspi && t - tDetecte >= RETARD_DEMARRAGE_MS) { aspi = true; relais(true); } }
  else { tDetecte = 0; if (aspi && !force && t - tOutil > TEMPO_ARRET_MS) { aspi = false; relais(false); } }
  static bool bAvant = HIGH; bool b = digitalRead(PIN_BOUTON);
  if (bAvant == HIGH && b == LOW) { delay(30); force = !force; if (force) { tForce = t; aspi = true; relais(true); } else if (!outil) { aspi = false; relais(false); } }
  bAvant = b;
  if (force && t - tForce > FORCE_MS) { force = false; if (!outil) { aspi = false; relais(false); } }
  digitalWrite(PIN_LED, force ? ((t / 300) % 2) : aspi);
  static unsigned long tLog = 0; if (t - tLog > 1000) { tLog = t; Serial.print("Outil : "); Serial.print(a, 2); Serial.print(" A  aspirateur : "); Serial.println(aspi ? "MARCHE" : "arret"); }
}
`;
  const CODE_ASPI_ESP = String.raw`// Aspiration automatique de l'atelier — NIVEAU CONFORT / PRO (ESP32) — Atelier Créateur (Oodadou)
// Une pince SCT-013 par prise d'outil (jusqu'à 4). L'aspirateur démarre quand un outil tourne,
// s'arrête quelques secondes après. Page web http://aspiration.local : état, courant de chaque outil,
// réglages (seuil, temporisation), compteur d'heures d'aspiration et rappel « vider / nettoyer le filtre ».
// Pro : une vanne motorisée (servomoteur) par outil : seule la vanne de l'outil qui tourne s'ouvre.
#include <WiFi.h>
#include <WebServer.h>
#include <ESPmDNS.h>
#include <Preferences.h>

const char* WIFI_SSID = "NOM_DE_TON_WIFI";
const char* WIFI_PASS = "MOT_DE_PASSE_WIFI";
const char* HOSTNAME = "aspiration";
#define VANNES 0                           // 1 = vannes motorisées (niveau Pro)
const int NB_OUTILS = 2;
const char* NOMS[4] = {"Scie sur table", "Raboteuse", "Ponceuse", "Toupie"};
const int PIN_PINCE[4] = {34, 35, 32, 33}; // entrées analogiques (ADC1 : marchent avec le Wi-Fi)
const int PIN_VANNE[4] = {13, 14, 27, 26}; // servomoteurs des vannes (Pro)
const int PIN_RELAIS = 25, PIN_BOUTON = 4, PIN_LED = 2;
const bool RELAIS_ACTIF_BAS = true;
const float A_PAR_VOLT = 30.0;             // SCT-013-030
float SEUIL_A = 0.8;
unsigned long TEMPO_ARRET_MS = 6000;
const unsigned long RETARD_DEMARRAGE_MS = 900;   // laisse aussi le temps à la vanne de s'ouvrir
const unsigned long FORCE_MS = 1800000UL;
float HEURES_FILTRE = 10;                  // rappel : vider le bac et nettoyer le filtre toutes les 10 h d'aspiration
const int VANNE_OUVERTE_US = 2000, VANNE_FERMEE_US = 1000;   // à ajuster selon la vanne (1000 à 2000 µs)
#if VANNES
const char* NTFY_SUJET = "aspiration-atelier-r7k2";
#include <HTTPClient.h>
#endif

WebServer web(80); Preferences pref;
float amp[4] = {0}; bool actif[4] = {false}; unsigned long tDetecte[4] = {0};
bool aspi = false, force = false; unsigned long tOutil = 0, tForce = 0, tDebutAspi = 0;
double secondes = 0; int vanneOuverte = -1; unsigned long tVanne = 0;

void relais(bool on) { digitalWrite(PIN_RELAIS, (on ^ RELAIS_ACTIF_BAS) ? HIGH : LOW); digitalWrite(PIN_LED, on); }
float mesureA(int pin) {   // courant efficace sur 100 ms (5 périodes)
  long n = 0; double s = 0, s2 = 0; unsigned long t0 = millis();
  while (millis() - t0 < 100) { int v = analogReadMilliVolts(pin); s += v; s2 += (double)v * v; n++; }
  if (n < 10) return 0; double moy = s / n, var = s2 / n - moy * moy; if (var < 0) var = 0;
  return sqrt(var) / 1000.0 * A_PAR_VOLT;
}
void sauver() { pref.putFloat("seuil", SEUIL_A); pref.putULong("tempo", TEMPO_ARRET_MS); pref.putFloat("hfil", HEURES_FILTRE); pref.putDouble("sec", secondes); }
#if VANNES
void servo(int i, int us) { ledcWrite(PIN_VANNE[i], (uint32_t)us * 16383UL / 20000UL); }
void vannes(int ouverte) {   // une seule vanne ouverte ; -1 : on garde la dernière (l'aspirateur ne force jamais tout fermé)
  if (ouverte < 0 || ouverte == vanneOuverte) return;
  for (int i = 0; i < NB_OUTILS; i++) servo(i, i == ouverte ? VANNE_OUVERTE_US : VANNE_FERMEE_US);
  vanneOuverte = ouverte; tVanne = millis();
}
void ntfy(const String& ti, const String& m) { if (WiFi.status() != WL_CONNECTED) return; HTTPClient h; h.begin((String("http://ntfy.sh/") + NTFY_SUJET).c_str()); h.addHeader("Title", ti); h.POST(m); h.end(); }
#endif
String page() {
  String s = "<!doctype html><meta charset=utf-8><meta name=viewport content='width=device-width'><meta http-equiv=refresh content=3><title>Aspiration</title><body style='font-family:sans-serif;max-width:520px;margin:auto;padding:10px'><h2>Aspiration de l'atelier</h2>";
  s += "<p style='font-size:22px'>Aspirateur : <b>" + String(aspi ? (force ? "MARCHE FORCÉE" : "MARCHE") : "arrêt") + "</b></p><table border=1 cellpadding=5 style=border-collapse:collapse><tr><th>Outil</th><th>Courant</th><th>État</th></tr>";
  for (int i = 0; i < NB_OUTILS; i++) s += "<tr><td>" + String(NOMS[i]) + "</td><td>" + String(amp[i], 1) + " A</td><td>" + String(actif[i] ? "tourne" : "—") + String(i == vanneOuverte ? " · vanne ouverte" : "") + "</td></tr>";
  float h = secondes / 3600.0;
  s += "</table><p>Aspiration depuis le dernier nettoyage : <b>" + String(h, 1) + " h</b> / " + String(HEURES_FILTRE, 0) + " h" + (h >= HEURES_FILTRE ? " <b style=color:#a00>→ vider le bac, nettoyer le filtre</b>" : "") + " <a href=/filtre>filtre nettoyé</a></p>";
  s += "<p><a href=/force>" + String(force ? "Arrêter la marche forcée" : "Marche forcée 30 min") + "</a></p>";
  s += "<form action=/reglages><p>Seuil de détection <input name=s type=number step=0.1 value=" + String(SEUIL_A, 1) + " style=width:60px> A</p><p>Temporisation d'arrêt <input name=t type=number value=" + String(TEMPO_ARRET_MS / 1000) + " style=width:60px> s</p><p>Rappel filtre toutes les <input name=f type=number value=" + String(HEURES_FILTRE, 0) + " style=width:60px> h</p><button>Enregistrer</button></form><p><a href=/api>données (JSON)</a></p></body>";
  return s;
}
void retour() { web.sendHeader("Location", "/"); web.send(303); }
void setup() {
  Serial.begin(115200);
  pinMode(PIN_RELAIS, OUTPUT); pinMode(PIN_LED, OUTPUT); relais(false); pinMode(PIN_BOUTON, INPUT_PULLUP);
  analogSetAttenuation(ADC_11db);
  pref.begin("aspi", false); SEUIL_A = pref.getFloat("seuil", SEUIL_A); TEMPO_ARRET_MS = pref.getULong("tempo", TEMPO_ARRET_MS); HEURES_FILTRE = pref.getFloat("hfil", HEURES_FILTRE); secondes = pref.getDouble("sec", 0);
#if VANNES
  for (int i = 0; i < NB_OUTILS; i++) ledcAttach(PIN_VANNE[i], 50, 14);
  vannes(0);
#endif
  WiFi.mode(WIFI_STA); WiFi.setHostname(HOSTNAME); WiFi.begin(WIFI_SSID, WIFI_PASS);
  for (int i = 0; i < 40 && WiFi.status() != WL_CONNECTED; i++) delay(250);
  if (WiFi.status() != WL_CONNECTED) { WiFi.mode(WIFI_AP_STA); WiFi.softAP("Aspiration-Atelier", "atelier1234"); WiFi.begin(WIFI_SSID, WIFI_PASS); }
  MDNS.begin(HOSTNAME);
  web.on("/", []() { web.send(200, "text/html; charset=utf-8", page()); });
  web.on("/force", []() { force = !force; tForce = millis(); if (force) { aspi = true; tDebutAspi = millis(); relais(true); } retour(); });
  web.on("/filtre", []() { secondes = 0; sauver(); retour(); });
  web.on("/reglages", []() { float s = web.arg("s").toFloat(); long t = web.arg("t").toInt(); float f = web.arg("f").toFloat();
    if (s >= 0.2 && s <= 10) SEUIL_A = s; if (t >= 1 && t <= 120) TEMPO_ARRET_MS = t * 1000UL; if (f >= 1 && f <= 200) HEURES_FILTRE = f; sauver(); retour(); });
  web.on("/api", []() { String j = "{\"aspirateur\":" + String(aspi ? "true" : "false") + ",\"heures\":" + String(secondes / 3600.0, 2) + ",\"outils\":["; for (int i = 0; i < NB_OUTILS; i++) j += String(i ? "," : "") + "{\"nom\":\"" + NOMS[i] + "\",\"A\":" + String(amp[i], 2) + "}"; web.send(200, "application/json", j + "]}"); });
  web.begin();
}
void loop() {
  web.handleClient();
  unsigned long t = millis(); int qui = -1; bool unOutil = false;
  for (int i = 0; i < NB_OUTILS; i++) {
    amp[i] = mesureA(PIN_PINCE[i]); bool a = amp[i] > (actif[i] ? SEUIL_A * 0.6 : SEUIL_A);
    if (a && !tDetecte[i]) tDetecte[i] = t; if (!a) tDetecte[i] = 0; actif[i] = a;
    if (a) { unOutil = true; tOutil = t; if (qui < 0) qui = i; }
  }
#if VANNES
  vannes(qui);                                         // la vanne de l'outil qui tourne s'ouvre avant le démarrage
  if (tVanne && t - tVanne > 1500) { for (int i = 0; i < NB_OUTILS; i++) ledcWrite(PIN_VANNE[i], 0); tVanne = 0; }   // servos au repos : pas de bourdonnement
#endif
  if (unOutil && !aspi && qui >= 0 && t - tDetecte[qui] >= RETARD_DEMARRAGE_MS) { aspi = true; tDebutAspi = t; relais(true); }
  if (!unOutil && aspi && !force && t - tOutil > TEMPO_ARRET_MS) { aspi = false; relais(false); }
  if (force && t - tForce > FORCE_MS) { force = false; }
  static bool bAvant = HIGH; bool b = digitalRead(PIN_BOUTON);
  if (bAvant == HIGH && b == LOW) { delay(30); force = !force; tForce = t; if (force) { aspi = true; tDebutAspi = t; relais(true); } }
  bAvant = b;
  static unsigned long tSec = 0; if (t - tSec >= 1000) { if (aspi) secondes += (t - tSec) / 1000.0; tSec = t;
    static unsigned long tSave = 0; if (t - tSave > 600000UL) { tSave = t; sauver(); }
#if VANNES
    static bool prevenu = false; if (secondes / 3600.0 >= HEURES_FILTRE && !prevenu) { prevenu = true; ntfy("Aspiration : filtre", "Vider le bac et nettoyer le filtre (" + String(secondes / 3600.0, 1) + " h d'aspiration)."); } if (secondes < 60) prevenu = false;
#endif
  }
}
`;
  KITS.e_aspiration = {
    params: [
      { id: "niveau", label: "Niveau", type: "sel", def: "base", options: [["base", "Base — Nano, 1 outil, temporisation"], ["confort", "Confort — ESP32, jusqu'à 4 outils, page web, compteur d'heures du filtre"], ["pro", "Pro — + une vanne motorisée par outil, rappel filtre sur le téléphone"]] },
      { id: "nOut", label: "Nombre de prises « outil »", type: "num", def: 2, min: 1, max: 4, si: (p) => p.niveau !== "base" },
      { id: "wOut", label: "Puissance du plus gros outil", unit: "W", type: "num", def: 1800, min: 300, max: 3000, step: 50 },
      { id: "wAsp", label: "Puissance de l'aspirateur", unit: "W", type: "num", def: 1400, min: 300, max: 2400, step: 50 },
      { id: "circ", label: "Alimentation", type: "sel", def: "un", options: [["un", "Un seul circuit 16 A (une fiche)"], ["deux", "Deux circuits : outils et aspirateur séparés (deux fiches)"]] },
      { id: "dVan", label: "Distance coffret → vanne la plus loin", unit: "m", type: "num", def: 4, min: 0.5, max: 15, step: 0.5, si: (p) => p.niveau === "pro" },
    ],
    niveaux: [["base", "Base"], ["confort", "Confort"], ["pro", "Pro"]],
    compare: [
      ["Carte", "Arduino Nano", "ESP32 (Wi-Fi)", "ESP32 (Wi-Fi)"],
      ["Outils surveillés", "1 prise (pince ampèremétrique)", "1 à 4 prises (une pince chacune)", "1 à 4 prises"],
      ["Aspirateur", "démarre 0,7 s après l'outil, s'arrête 6 s après", "idem, réglable sur la page web", "idem"],
      ["Vannes du réseau d'aspiration", "—", "—", "une vanne motorisée par outil : seule celle de l'outil qui tourne s'ouvre"],
      ["Suivi", "voyant, bouton marche forcée 30 min", "page web : courant de chaque outil, heures d'aspiration, rappel filtre", "+ notification sur le téléphone"],
    ],
    evolution: "Même coffret, même contacteur. Base → Confort : ESP32 à la place du Nano, une pince par prise. Confort → Pro : servomoteurs sur les vannes et leur alimentation 5 V.",
    build(p) {
      const esp = p.niveau !== "base", pro = p.niveau === "pro", n = esp ? Math.min(4, Math.max(1, Math.round(p.nOut))) : 1, deux = p.circ === "deux";
      const iO = p.wOut / 230, iA = p.wAsp / 230, tot = p.wOut + p.wAsp, trop = !deux && tot > 3500;
      const blocs = [], fils = [], runs = [], extra = [], V = esp ? "3V3" : "+5V", pin = (a, g) => esp ? "GPIO " + g : a;
      const NOMS = ["Scie sur table", "Raboteuse", "Ponceuse", "Toupie"], GP = [34, 35, 32, 33], GV = [13, 14, 27, 26];
      blocs.push({ id: "mcu", k: esp ? "esp32" : "nano", side: "M", titre: esp ? "ESP32 DevKit" : "Arduino Nano", pins: esp ? [["VIN (5 V)", "+5V"], ["GND", "GND"], ["3V3 (sortie)", "3V3"]] : [["5V", "+5V"], ["GND", "GND"]] });
      for (let i = 0; i < n; i++) { const id = "sct" + i; blocs.push({ id, k: "sct013", side: "L", titre: "Pince SCT-013-030 — prise « " + NOMS[i].toLowerCase() + " »", pins: [["jack → pont 2 × 10 kΩ + 10 µF (point milieu à " + (esp ? "1,65" : "2,5") + " V)", V], ["sortie", null], ["GND", "GND"]] }); fils.push({ a: id + ".sortie", b: "mcu." + pin("A" + i, GP[i]), t: "AN", lab: "milieu du pont" }); }
      blocs.push({ id: "rel", k: "relais1", side: "R", titre: "Relais 10 A → bobine du contacteur", pins: [["VCC", "+5V"], ["GND", "GND"], ["IN", null], ["contact NO → bobine A1 (230 V)", null]] }); fils.push({ a: "rel.IN", b: "mcu." + pin("D7", 25), t: "ON" });
      blocs.push({ id: "ct", k: "contacteur", titre: "Contacteur 25 A — prise de l'aspirateur" });
      blocs.push({ id: "bt", k: "bouton", side: "L", titre: "Bouton « marche forcée 30 min »", pins: [["contact 1", null], ["contact 2", "GND"]] }); fils.push({ a: "bt.contact 1", b: "mcu." + pin("D2", 4), t: "ON", lab: "pull-up interne" });
      if (!esp) { blocs.push({ id: "led", k: "led", side: "R", titre: "Voyant « aspirateur »", pins: [["anode (330 Ω)", null], ["cathode", "GND"]] }); fils.push({ a: "led.anode (330 Ω)", b: "mcu.D13", t: "ON" }); }
      if (pro) for (let i = 0; i < n; i++) { const id = "sv" + i; blocs.push({ id, titre: "Servo MG996R — vanne « " + NOMS[i].toLowerCase() + " »", side: "R", dehors: true, pins: [["signal (orange)", null], ["+ (rouge) ← 5 V servos", null], ["− (marron)", "GND"]] }); fils.push({ a: id + ".signal (orange)", b: "mcu.GPIO " + GV[i], t: "PWM" }); }
      blocs.push({ id: "buck", k: "buck", titre: "Convertisseur 12 V → 5 V" });
      runs.push({ a: deux ? "Entrée « outils » (fiche 16 A)" : "Entrée secteur (fiche 16 A, outils + aspirateur)", court: "entrée", t: "ac", L: 3, I: deux ? iO : Math.min(16, iO + iA), prot: "disjoncteur 16 A + différentiel 30 mA du circuit de l'atelier" });
      if (deux) runs.push({ a: "Entrée « aspirateur » (2e fiche 16 A, autre circuit)", court: "entrée 2", t: "ac", L: 3, I: iA, prot: "disjoncteur 16 A + différentiel 30 mA du 2e circuit" });
      for (let i = 0; i < n; i++) runs.push({ a: "Prise « " + NOMS[i].toLowerCase() + " » (passe dans la pince)", court: "outil " + (i + 1), t: "ac", L: 0.3, I: iO, prot: "celui de l'entrée" });
      runs.push({ a: "Prise de l'aspirateur (après le contacteur)", court: "aspirateur", t: "ac", L: 0.3, I: iA, prot: "celui de l'entrée" });
      if (pro) runs.push({ a: "Coffret → servos des vannes", court: "vannes", L: p.dVan, ref: "câble 3 × 0,75 mm² (servo : signal, +5 V, masse) ou rallonge servo", note: "Au-delà de 3 m : câble 3 × 0,75 mm² pour le +5 V et la masse, signal dans le même câble. Masse des servos reliée à celle de l'ESP32." });
      extra.push(["Prises de courant 16 A 2P+T en saillie (outils + aspirateur), fixées sur le coffret ou à côté", n + 1, 6, "prise saillie IP55 Legrand Plexo ou Schneider Mureva", "Würth, magasins de bricolage"],
        ["Fiche mâle 16 A 2P+T (au bout du câble d'entrée)", deux ? 2 : 1, 5, "fiche caoutchouc Legrand ou Hager", "Würth, magasins de bricolage"],
        ["Bornier Wago 221 (5 entrées) pour la répartition L / N / PE", 4, 1.2, "Wago 221-415 ✓ (RS 883-7557)", "Würth, RS"], ["Fil 2,5 mm² H07V-K (bleu, marron, vert-jaune) pour la puissance", 1, 8, "H07V-K 2,5 mm²", "Würth, magasins de bricolage"]);
      if (pro) extra.push(["Vannes d'aspiration (« blast gates ») Ø 100 ou Ø 58 selon le réseau, à fermeture coulissante", n, 12, "vanne à guillotine plastique ou alu (ou imprimée en 3D)", "magasins de bois, Amazon"], ["Servomoteurs métal MG996R (un par vanne) + palonnier et tringle Ø 2 mm", n, 6, "MG996R", "AZ-Delivery, Amazon"], ["Convertisseur 12 V → 5 V 5 A pour les servos (séparé de l'ESP32) + condensateur 1 000 µF", 1, 8, "module XL4015 5 A réglé à 5,2 V", "AZ-Delivery, Amazon"]);
      let code = esp ? CODE_ASPI_ESP : CODE_ASPI_BASE;
      if (esp) code = repl(code, [["#define VANNES 0", "#define VANNES " + (pro ? 1 : 0)], ["const int NB_OUTILS = 2;", "const int NB_OUTILS = " + n + ";"]]);
      const conception = [
        "Principe : une pince ampèremétrique (SCT-013) est refermée autour du fil de phase de chaque prise « outil », dans le coffret ; dès que l'outil tire plus de 0,8 A, " + (esp ? "l'ESP32" : "le Nano") + " fait coller le contacteur de la prise de l'aspirateur. Rien n'est coupé dans le circuit des outils : ils marchent même si l'électronique est en panne.",
        "Démarrage décalé de " + (esp ? "0,9" : "0,7") + " s : les deux moteurs ne démarrent pas ensemble (l'appel de courant cumulé ferait sauter le disjoncteur). Arrêt 6 s après l'outil pour vider le tuyau ; bouton « marche forcée 30 min » pour le balayage.",
        "Contacteur 25 A (bobine 230 V) plutôt qu'un relais : le moteur d'un aspirateur appelle 5 à 8 fois son courant au démarrage, un petit relais de module y soude ses contacts. Le relais du module ne commande que la bobine (quelques mA).",
        "Mesure : courant efficace calculé sur " + (esp ? "100" : "200") + " ms (moyenne retirée), seuil avec hystérésis pour ne pas battre au ralenti de l'outil."];
      if (esp) conception.push("Page web http://aspiration.local : courant de chaque outil, état de l'aspirateur, marche forcée, réglages (seuil, temporisation), heures d'aspiration depuis le dernier nettoyage et rappel « vider le bac / nettoyer le filtre ». Sans box : Wi-Fi « Aspiration-Atelier » (atelier1234).");
      if (pro) conception.push("Vannes motorisées : un servomoteur MG996R par vanne du réseau. Quand un outil démarre, sa vanne s'ouvre et les autres se ferment AVANT que l'aspirateur ne démarre : toute l'aspiration va à l'outil qui travaille. Les servos sont ensuite mis au repos (pas de bourdonnement). Alimentation 5 V séparée de 5 A (un servo bloqué tire 2 A). Notification sur le téléphone (appli ntfy) quand le filtre est à nettoyer.");
      conception.push(deux ? "Deux circuits : outils et aspirateur sur deux disjoncteurs différents, la meilleure solution pour les gros outils." : trop ? `Attention : outil ${p.wOut} W + aspirateur ${p.wAsp} W = ${tot} W, plus que les 3 680 W d'un circuit 16 A. Choisir « Deux circuits », ou un aspirateur moins puissant.` : `Un seul circuit 16 A : outil ${p.wOut} W + aspirateur ${p.wAsp} W = ${tot} W, sous les 3 680 W admis.`);
      return { blocs, fils, runs, extra, w12: pro ? 20 : 0, code, biblio: [], horsTotal: "électronique et prises ; l'aspirateur, le réseau de tuyaux et les outils ne sont pas comptés",
        conception,
        montage: ["TOUT HORS TENSION, fiches débranchées. Coffret fermé IP55, presse-étoupes en bas ; les prises de sortie vissées sur le coffret ou juste à côté.",
          "Puissance (fil 2,5 mm²) : entrée → borniers L / N / PE → prises « outil » en direct ; prise de l'aspirateur par les pôles du contacteur (L et N coupés). Terre (vert-jaune) reliée à toutes les prises.",
          "Pinces : chaque pince entoure le seul fil de PHASE (marron) de sa prise « outil », jamais le câble entier (les deux fils ensemble s'annulent : 0 A mesuré). Flèche de la pince dans le sens du courant (sans importance pour la mesure efficace).",
          "Pont de point milieu de chaque pince : 2 × 10 kΩ entre " + (esp ? "3V3" : "5V") + " et GND, condensateur 10 µF sur la résistance du bas ; la pince entre le point milieu et l'entrée analogique (le jack de la pince : pointe et manchon).",
          "Bobine du contacteur : phase → contact NO du relais → A1 ; A2 → neutre. Le module relais en 5 V, IN sur " + pin("D7", "25") + ".",
          "Régler le convertisseur à 5,1 V avant de brancher la carte, puis téléverser" + (esp ? " (nom et mot de passe du Wi-Fi en haut du programme)" : "") + "."].concat(pro ? ["Vannes : servo fixé sur le corps de la vanne, palonnier relié à la guillotine par une tringle Ø 2 mm ; régler VANNE_OUVERTE_US / VANNE_FERMEE_US (1 000 à 2 000 µs) pour que la course soit complète sans forcer en butée.", "Alimentation des servos : convertisseur 5 A réglé à 5,2 V, condensateur 1 000 µF sur sa sortie, sa masse reliée à celle de l'ESP32."] : []),
        essais: [["Sortie du convertisseur (carte débranchée)", "5,05 à 5,15 V"], ["Moniteur série" + (esp ? " ou page web" : "") + ", outil à l'arrêt", "moins de 0,2 A (bruit)"], ["Outil en marche à vide", "1 à 4 A affichés ; l'aspirateur démarre après " + (esp ? "0,9" : "0,7") + " s"], ["Outil arrêté", "l'aspirateur s'arrête 6 s plus tard"], ["Bouton marche forcée", "aspirateur en marche, voyant clignote ; second appui : arrêt"], ["Débrancher la carte (5 V coupé)", "l'outil marche toujours, l'aspirateur s'arrête (sécurité)"]].concat(pro ? [["Démarrer l'outil 2", "sa vanne s'ouvre, les autres se ferment, puis l'aspirateur démarre"]] : []),
        chaine: (r) => chaineSecteur(r, [[{ t: deux ? "Circuit 1 (16 A)\noutils" : "Circuit 16 A\n(une fiche)", c: "#8b5a2b" }, { t: "Prises outils\n(pinces sur la phase)", c: "#0c8599" }], [{ t: deux ? "Circuit 2 (16 A)\naspirateur" : "même circuit", c: "#8b5a2b" }, { t: "Contacteur 25 A\nbobine 230 V", c: "#8b5a2b" }, { t: "Prise aspirateur\n" + p.wAsp + " W", c: "#8b5a2b" }]]),
        alertes: ["Montage en 230 V : coffret fermé et relié à la terre, tout câblage hors tension ; en cas de doute, le faire vérifier par un électricien.", "La pince ne se referme que sur UN conducteur (la phase)."].concat(trop ? [`${tot} W sur un seul circuit 16 A : risque de disjonction, choisir deux circuits.`] : []).concat(pro ? ["Ne jamais laisser toutes les vannes fermées aspirateur en marche : le programme garde toujours une vanne ouverte."] : []) };
    },
  };
  if (G.ELEC && !G.ELEC.some((x) => x.id === "e_aspiration")) G.ELEC.push({ id: "e_aspiration", titre: "Aspiration automatique de l'atelier (l'aspirateur démarre avec l'outil)", carte: "Arduino Nano ou ESP32", niveau: "Intermédiaire (230 V)", liens: [],
    resume: "L'aspirateur ou le cyclone démarre tout seul quand la scie, la raboteuse ou la ponceuse se met en route (pince ampèremétrique sur la prise de l'outil), puis s'arrête quelques secondes après. Démarrage décalé (pas de disjonction), contacteur pour le moteur, marche forcée. Confort : jusqu'à 4 outils, page web, compteur d'heures du filtre ; Pro : une vanne motorisée par outil.",
    materiel: [["Voir la réalisation clé en main", 1, 0]], cablage: [], biblio: [], code: CODE_ASPI_BASE, etapes: [] });
  // =====================================================================================================
  // Régulateur de fermentation (moûts d'eau-de-vie, vin de fruits, bière) et compte-tours du tour à bois
  Object.assign(LIB, {
    hall: { nom: "Capteur à effet Hall A3144 (module KY-003) + aimant néodyme Ø 10 × 3 mm", ref: "module KY-003 / A3144 (sortie tout ou rien), aimant néodyme Ø 10 × 3 N42", ou: "AZ-Delivery, Gotronic, Amazon", prix: 4, din: 0, ma5: 5 },
    pot: { nom: "Potentiomètre 10 kΩ linéaire + bouton", ref: "potentiomètre 10 kΩ lin. axe 6 mm", ou: "RS, Conrad, Gotronic", prix: 3, din: 0 },
    fourche: { nom: "Compteur de bulles : capteur optique à fourche ou réflectif (TCRT5000) collé sur le barboteur", ref: "module TCRT5000 ou fourche optique 10 mm (sortie numérique)", ou: "AZ-Delivery, Gotronic, Amazon", prix: 3, din: 0, ma5: 20 },
  });
  const CODE_FERM_BASE = String.raw`// Régulateur de fermentation — NIVEAU BASE (Arduino Nano) — Atelier Créateur (Oodadou)
// Sonde DS18B20 dans un doigt de gant plongé dans le moût, chauffage (tapis ou ceinture) par relais,
// consigne réglée avec deux boutons et gardée en mémoire, écran : température, consigne, chauffe.
// Sécurité : sonde absente ou moût au-dessus de 32 °C → chauffage coupé, voyant clignotant.
#include <OneWire.h>
#include <DallasTemperature.h>
#include <Wire.h>
#include <Adafruit_SSD1306.h>
#include <EEPROM.h>
const int PIN_SONDE = 2, PIN_PLUS = 3, PIN_MOINS = 4, PIN_CHAUFFE = 7, PIN_LED = 13;
const bool RELAIS_ACTIF_BAS = true;
float CONSIGNE = 20.0;                    // °C
const float HYST = 0.3, T_SECU = 32.0;    // chauffe sous consigne - 0,3 ; arrêt à consigne
OneWire ow(PIN_SONDE); DallasTemperature sonde(&ow); Adafruit_SSD1306 ecran(128, 64, &Wire, -1);
bool chauffe = false, defaut = false; float tMin = 99, tMax = -99;
void relais(bool on) { digitalWrite(PIN_CHAUFFE, (on ^ RELAIS_ACTIF_BAS) ? HIGH : LOW); }
void setup() {
  pinMode(PIN_CHAUFFE, OUTPUT); relais(false); pinMode(PIN_LED, OUTPUT); pinMode(PIN_PLUS, INPUT_PULLUP); pinMode(PIN_MOINS, INPUT_PULLUP);
  float c; EEPROM.get(0, c); if (c >= 5 && c <= 35) CONSIGNE = c;
  sonde.begin(); ecran.begin(SSD1306_SWITCHCAPVCC, 0x3C); ecran.setTextColor(SSD1306_WHITE);
}
void loop() {
  static unsigned long tB = 0;
  if (millis() - tB > 250) { bool p = !digitalRead(PIN_PLUS), m = !digitalRead(PIN_MOINS);
    if (p || m) { CONSIGNE = constrain(CONSIGNE + (p ? 0.5 : -0.5), 5.0, 35.0); EEPROM.put(0, CONSIGNE); tB = millis(); } }
  static unsigned long tM = 0; if (millis() - tM < 2000) return; tM = millis();
  sonde.requestTemperatures(); float t = sonde.getTempCByIndex(0);
  defaut = (t < -50 || t == 85.0 || t > T_SECU);
  if (defaut) chauffe = false; else { if (t < CONSIGNE - HYST) chauffe = true; if (t >= CONSIGNE) chauffe = false; if (t < tMin) tMin = t; if (t > tMax) tMax = t; }
  relais(chauffe); digitalWrite(PIN_LED, defaut ? (millis() / 500) % 2 : chauffe);
  ecran.clearDisplay(); ecran.setTextSize(1); ecran.setCursor(0, 0); ecran.print("Fermentation");
  ecran.setTextSize(3); ecran.setCursor(0, 14); if (t < -50) ecran.print("--.-"); else ecran.print(t, 1);
  ecran.setTextSize(1); ecran.setCursor(0, 44); ecran.print("Consigne "); ecran.print(CONSIGNE, 1); ecran.print(chauffe ? "  CHAUFFE" : "");
  ecran.setCursor(0, 56); if (defaut) ecran.print(t < -50 ? "SONDE ABSENTE" : "TROP CHAUD"); else { ecran.print("min "); ecran.print(tMin, 1); ecran.print(" max "); ecran.print(tMax, 1); }
  ecran.display();
}
`;
  const CODE_FERM_ESP = String.raw`// Régulateur de fermentation — NIVEAU CONFORT / PRO (ESP32) — Atelier Créateur (Oodadou)
// Chauffage (tapis / ceinture) et froid (réfrigérateur ou congélateur détourné, compresseur protégé :
// 5 min d'arrêt minimum), consigne en deux phases (ex. 20 °C pendant 7 jours puis 16 °C),
// page web http://fermentation.local avec courbe des 7 derniers jours, alertes sur le téléphone (ntfy).
// Pro : compteur de bulles sur le barboteur → activité de la fermentation et alerte « fermentation terminée ? ».
#include <WiFi.h>
#include <WebServer.h>
#include <ESPmDNS.h>
#include <Preferences.h>
#include <HTTPClient.h>
#include <OneWire.h>
#include <DallasTemperature.h>

const char* WIFI_SSID = "NOM_DE_TON_WIFI";
const char* WIFI_PASS = "MOT_DE_PASSE_WIFI";
const char* HOSTNAME = "fermentation";
const char* NTFY_SUJET = "fermentation-cave-p4m8";
#define FROID 1                            // 1 = un réfrigérateur ou congélateur refroidit la cuve
#define BULLES 0                           // 1 = compteur de bulles (niveau Pro)
const int PIN_SONDE = 4, PIN_CHAUD = 25, PIN_FROID = 26, PIN_BULLE = 27, PIN_LED = 2;
const bool RELAIS_ACTIF_BAS = true;
float C1 = 20.0, C2 = 16.0; int JOURS1 = 7;   // consigne phase 1 pendant JOURS1 jours, puis phase 2
float HYST = 0.3, ECART_ALERTE = 2.0;
const float T_SECU = 32.0;
const unsigned long ANTI_COURT_CYCLE_MS = 300000UL;   // compresseur : 5 min entre arrêt et redémarrage

OneWire ow(PIN_SONDE); DallasTemperature sondes(&ow); WebServer web(80); Preferences pref;
float tCuve = NAN, tAir = NAN; bool chaud = false, froid = false; unsigned long tFroidOff = 0, tHorsPlage = 0, tAl[4] = {0};
uint32_t debutEpoch = 0; unsigned long debutMs = 0; int nSondes = 0;
float histo[168]; int nh = 0;               // une valeur par heure, 7 jours
volatile unsigned long nBulles = 0, tDerBulle = 0; float bpm = 0, bpmMax = 0; float bpmH[168]; bool finAnnoncee = false;

void rel(int pin, bool on) { digitalWrite(pin, (on ^ RELAIS_ACTIF_BAS) ? HIGH : LOW); }
void ntfy(int k, const String& ti, const String& m) { if (WiFi.status() != WL_CONNECTED || (tAl[k] && millis() - tAl[k] < 6UL * 3600000UL)) return; tAl[k] = millis(); HTTPClient h; h.begin((String("http://ntfy.sh/") + NTFY_SUJET).c_str()); h.addHeader("Title", ti); h.POST(m); h.end(); }
#if BULLES
void IRAM_ATTR bulle() { unsigned long t = millis(); if (t - tDerBulle > 150) { nBulles++; tDerBulle = t; } }   // anti-rebond 150 ms
#endif
float jours() { return (millis() - debutMs) / 86400000.0 + pref.getFloat("j0", 0); }
float consigne() { return jours() < JOURS1 ? C1 : C2; }
void sauver() { pref.putFloat("c1", C1); pref.putFloat("c2", C2); pref.putInt("j1", JOURS1); pref.putFloat("hy", HYST); }
String courbe(float* v, int n, float lo, float hi, const char* coul) {
  String s = "<svg viewBox='0 0 336 120' width=100% style='background:#f7f7f7'><polyline fill=none stroke=" + String(coul) + " stroke-width=2 points='";
  for (int i = 0; i < n; i++) { float y = 115 - (v[i] - lo) / (hi - lo) * 110; s += String(i * 2) + "," + String(constrain(y, 0.0f, 120.0f), 1) + " "; }
  return s + "'/></svg>";
}
String page() {
  String s = "<!doctype html><meta charset=utf-8><meta name=viewport content='width=device-width'><meta http-equiv=refresh content=30><title>Fermentation</title><body style='font-family:sans-serif;max-width:520px;margin:auto;padding:10px'><h2>Fermentation</h2>";
  s += "<p style='font-size:28px;margin:4px 0'>" + (isnan(tCuve) ? String("sonde ?") : String(tCuve, 1) + " °C") + "</p><p>Consigne <b>" + String(consigne(), 1) + " °C</b> (jour " + String(jours(), 1) + ", phase " + String(jours() < JOURS1 ? 1 : 2) + ") · " + String(chaud ? "CHAUFFE" : froid ? "REFROIDIT" : "repos") + (isnan(tAir) ? String("") : " · air " + String(tAir, 1) + " °C") + "</p>";
  float lo = 99, hi = -99; for (int i = 0; i < nh; i++) { lo = min(lo, histo[i]); hi = max(hi, histo[i]); } if (nh) { lo -= 1; hi += 1; s += "<p>7 derniers jours (" + String(lo + 1, 1) + " à " + String(hi - 1, 1) + " °C)</p>" + courbe(histo, nh, lo, hi, "#c00"); }
#if BULLES
  s += "<p>Activité : <b>" + String(bpm, 1) + " bulles/min</b> (maxi " + String(bpmMax, 0) + ")</p>"; if (nh) s += courbe(bpmH, nh, 0, max(bpmMax, 5.0f), "#06c");
#endif
  s += "<form action=/reglages><p>Phase 1 : <input name=c1 type=number step=0.5 value=" + String(C1, 1) + " style=width:60px> °C pendant <input name=j type=number value=" + String(JOURS1) + " style=width:50px> jours</p><p>Phase 2 : <input name=c2 type=number step=0.5 value=" + String(C2, 1) + " style=width:60px> °C</p><button>Enregistrer</button></form>";
  s += "<p><a href=/nouvelle onclick=\"return confirm('Nouvelle fermentation : jour 0 ?')\">Nouvelle fermentation (remet le jour à 0)</a> · <a href=/api>JSON</a></p></body>";
  return s;
}
void retour() { web.sendHeader("Location", "/"); web.send(303); }
void setup() {
  Serial.begin(115200);
  pinMode(PIN_CHAUD, OUTPUT); pinMode(PIN_FROID, OUTPUT); rel(PIN_CHAUD, false); rel(PIN_FROID, false); pinMode(PIN_LED, OUTPUT);
  pref.begin("ferm", false); C1 = pref.getFloat("c1", C1); C2 = pref.getFloat("c2", C2); JOURS1 = pref.getInt("j1", JOURS1); HYST = pref.getFloat("hy", HYST);
  debutMs = millis(); tFroidOff = millis();   // au démarrage le compresseur attend aussi 5 min
  sondes.begin(); nSondes = sondes.getDeviceCount();
#if BULLES
  pinMode(PIN_BULLE, INPUT_PULLUP); attachInterrupt(digitalPinToInterrupt(PIN_BULLE), bulle, FALLING);
#endif
  WiFi.mode(WIFI_STA); WiFi.setHostname(HOSTNAME); WiFi.begin(WIFI_SSID, WIFI_PASS);
  for (int i = 0; i < 40 && WiFi.status() != WL_CONNECTED; i++) delay(250);
  if (WiFi.status() != WL_CONNECTED) { WiFi.mode(WIFI_AP_STA); WiFi.softAP("Fermentation", "levure1234"); WiFi.begin(WIFI_SSID, WIFI_PASS); }
  MDNS.begin(HOSTNAME);
  web.on("/", []() { web.send(200, "text/html; charset=utf-8", page()); });
  web.on("/reglages", []() { float a = web.arg("c1").toFloat(), b = web.arg("c2").toFloat(); int j = web.arg("j").toInt();
    if (a >= 5 && a <= 35) C1 = a; if (b >= 5 && b <= 35) C2 = b; if (j >= 0 && j <= 60) JOURS1 = j; sauver(); retour(); });
  web.on("/nouvelle", []() { pref.putFloat("j0", 0); debutMs = millis(); nh = 0; bpmMax = 0; finAnnoncee = false; retour(); });
  web.on("/api", []() { web.send(200, "application/json", "{\"cuve\":" + (isnan(tCuve) ? String("null") : String(tCuve, 2)) + ",\"consigne\":" + String(consigne(), 1) + ",\"chauffe\":" + String(chaud ? "true" : "false") + ",\"froid\":" + String(froid ? "true" : "false") + ",\"jour\":" + String(jours(), 2) + ",\"bulles_min\":" + String(bpm, 1) + "}"); });
  web.begin();
}
void loop() {
  web.handleClient();
  static unsigned long tM = 0; if (millis() - tM < 5000) return; tM = millis();
  sondes.requestTemperatures(); float t = sondes.getTempCByIndex(0); tCuve = (t < -50 || t == 85.0) ? NAN : t;
  if (nSondes > 1) { float a = sondes.getTempCByIndex(1); tAir = a < -50 ? NAN : a; }
  float c = consigne(); unsigned long now = millis();
  if (isnan(tCuve) || tCuve > T_SECU) { chaud = false; ntfy(0, "Fermentation : sonde", isnan(tCuve) ? "Sonde absente : chauffage et froid coupes." : "Mout a " + String(tCuve, 1) + " C : chauffage coupe."); }
  else {
    if (tCuve < c - HYST) chaud = true; if (tCuve >= c) chaud = false;
#if FROID
    if (!froid && tCuve > c + HYST + 0.2 && now - tFroidOff > ANTI_COURT_CYCLE_MS) froid = true;
    if (froid && tCuve <= c) { froid = false; tFroidOff = now; }
#endif
    if (fabs(tCuve - c) > ECART_ALERTE) { if (!tHorsPlage) tHorsPlage = now; if (now - tHorsPlage > 3600000UL) ntfy(1, "Fermentation hors plage", String(tCuve, 1) + " C pour " + String(c, 1) + " C depuis 1 h."); } else tHorsPlage = 0;
  }
  if (isnan(tCuve) && froid) { froid = false; tFroidOff = now; }
  if (froid) chaud = false;
  rel(PIN_CHAUD, chaud); bool f0 = froid; rel(PIN_FROID, f0); digitalWrite(PIN_LED, chaud || froid);
#if BULLES
  static unsigned long tBpm = 0, n0 = 0; if (now - tBpm >= 600000UL) { unsigned long n = nBulles; bpm = (n - n0) / ((now - tBpm) / 60000.0); n0 = n; tBpm = now; if (bpm > bpmMax) bpmMax = bpm; }
#endif
  static unsigned long tH = 0; static double somme = 0; static int ns = 0; if (!isnan(tCuve)) { somme += tCuve; ns++; }
  if (now - tH >= 3600000UL && ns) { if (nh == 168) { for (int i = 1; i < 168; i++) { histo[i - 1] = histo[i]; bpmH[i - 1] = bpmH[i]; } nh = 167; } histo[nh] = somme / ns; bpmH[nh] = bpm; nh++; somme = 0; ns = 0; tH = now; pref.putFloat("j0", jours()); debutMs = now;
#if BULLES
    // fermentation terminée ? l'activité est tombée sous 1 bulle/min pendant 12 h après avoir dépassé 10 bulles/min
    if (bpmMax > 10 && nh >= 12 && !finAnnoncee) { bool calme = true; for (int i = nh - 12; i < nh; i++) if (bpmH[i] > 1.0) calme = false; if (calme) { finAnnoncee = true; ntfy(2, "Fermentation terminee ?", "Plus de bullage depuis 12 h : verifier au densimetre (2 mesures identiques a 2 jours d'intervalle)."); } }
#endif
  }
}
`;
  KITS.e_fermentation = {
    params: [
      { id: "niveau", label: "Niveau", type: "sel", def: "confort", options: [["base", "Base — Nano, chauffage seul, écran, 2 boutons"], ["confort", "Confort — ESP32, chauffage + froid, consigne en 2 phases, courbe 7 jours, alertes"], ["pro", "Pro — + compteur de bulles : activité et fin de fermentation"]] },
      { id: "vol", label: "Volume de moût", unit: "L", type: "num", def: 30, min: 5, max: 200, step: 5 },
      { id: "froid", label: "Refroidissement", type: "sel", def: "oui", si: (p) => p.niveau !== "base", options: [["oui", "Oui : la cuve dans un réfrigérateur ou congélateur détourné"], ["non", "Non : chauffage seul (local plus frais que la consigne)"]] },
      { id: "air", label: "Deuxième sonde (air du local)", type: "sel", def: "oui", si: (p) => p.niveau !== "base", options: [["oui", "Oui"], ["non", "Non"]] },
    ],
    niveaux: [["base", "Base"], ["confort", "Confort"], ["pro", "Pro"]],
    compare: [
      ["Carte", "Arduino Nano + écran", "ESP32 (Wi-Fi)", "ESP32 (Wi-Fi)"],
      ["Régulation", "chauffage seul, consigne aux boutons", "chauffage + froid (compresseur protégé 5 min)", "idem"],
      ["Consigne", "fixe", "2 phases : ex. 20 °C × 7 jours puis 16 °C", "idem"],
      ["Suivi", "écran : température, mini / maxi", "page web, courbe 7 jours, alertes téléphone (sonde, hors plage)", "+ bulles par minute, alerte « fermentation terminée ? »"],
    ],
    evolution: "Même coffret, mêmes prises. Base → Confort : ESP32 à la place du Nano, deuxième relais pour le froid. Confort → Pro : capteur de bulles collé sur le barboteur.",
    build(p) {
      const esp = p.niveau !== "base", pro = p.niveau === "pro", fr0 = esp && p.froid === "oui", air = esp && p.air === "oui";
      const wCh = p.vol <= 30 ? 25 : p.vol <= 60 ? 60 : 100, chNom = wCh === 25 ? "Tapis chauffant de fermentation 25 W" : wCh === 60 ? "Ceinture chauffante de fermentation 60 W (ou 2 tapis)" : "Thermoplongeur 100 W inox gainé pour cuve (ou 2 ceintures 60 W)";
      const blocs = [], fils = [], runs = [], extra = [], V = esp ? "3V3" : "+5V", pin = (a, g) => esp ? "GPIO " + g : a;
      blocs.push({ id: "mcu", k: esp ? "esp32" : "nano", side: "M", titre: esp ? "ESP32 DevKit" : "Arduino Nano", pins: esp ? [["VIN (5 V)", "+5V"], ["GND", "GND"], ["3V3 (sortie)", "3V3"]] : [["5V", "+5V"], ["GND", "GND"]] });
      blocs.push({ id: "ds", k: "ds18", q: air ? 2 : 1, side: "L", titre: "DS18B20 : doigt de gant dans le moût" + (air ? " + sonde d'air" : ""), pins: [["rouge", V], ["noir", "GND"], ["jaune DATA (4,7 kΩ vers " + (esp ? "3V3" : "5V") + ")", null]] }); fils.push({ a: "ds.jaune DATA (4,7 kΩ vers " + (esp ? "3V3" : "5V") + ")", b: "mcu." + pin("D2", 4), t: "DATA" });
      blocs.push({ id: "rel", k: fr0 ? "relais4" : "relais1", q: 1, side: "R", titre: "Relais 10 A : " + (fr0 ? "chauffage (IN1) et froid (IN2)" : "chauffage"), pins: [["VCC", "+5V"], ["GND", "GND"], ["IN1 → chauffage", null]].concat(fr0 ? [["IN2 → froid (réfrigérateur)", null]] : []) });
      fils.push({ a: "rel.IN1 → chauffage", b: "mcu." + pin("D7", 25), t: "ON" }); if (fr0) fils.push({ a: "rel.IN2 → froid (réfrigérateur)", b: "mcu.GPIO 26", t: "ON" });
      if (!esp) { blocs.push({ id: "ol", k: "oled", side: "R", titre: "Écran OLED", pins: [["VCC", "+5V"], ["GND", "GND"], ["SDA", null], ["SCL", null]] }); fils.push({ a: "ol.SDA", b: "mcu.A4", t: "I2C" }, { a: "ol.SCL", b: "mcu.A5", t: "I2C" });
        blocs.push({ id: "bp", k: "bouton", side: "L", titre: "Bouton consigne +", pins: [["contact 1", null], ["contact 2", "GND"]] }, { id: "bm", k: "bouton", side: "L", titre: "Bouton consigne −", pins: [["contact 1", null], ["contact 2", "GND"]] }); fils.push({ a: "bp.contact 1", b: "mcu.D3", t: "ON" }, { a: "bm.contact 1", b: "mcu.D4", t: "ON" });
        blocs.push({ id: "led", k: "led", side: "R", titre: "Voyant chauffe / défaut", pins: [["anode (330 Ω)", null], ["cathode", "GND"]] }); fils.push({ a: "led.anode (330 Ω)", b: "mcu.D13", t: "ON" }); }
      if (pro) { blocs.push({ id: "bu", k: "fourche", side: "L", titre: "Compteur de bulles (sur le barboteur)", pins: [["VCC", "3V3"], ["GND", "GND"], ["DO", null]] }); fils.push({ a: "bu.DO", b: "mcu.GPIO 27", t: "ON", lab: "interruption" }); }
      blocs.push({ id: "buck", k: "buck", titre: "Convertisseur 12 V → 5 V" });
      runs.push({ a: "Sonde du moût (doigt de gant)", L: 2, ref: "câble de la sonde DS18B20 (silicone ou PVC)", note: "Sonde au fond d'un doigt de gant inox plongé à mi-hauteur du moût : jamais la sonde nue dans le moût." });
      runs.push({ a: "Prise « chauffage » (" + wCh + " W)", court: "chauffage", t: "ac", L: 0.3, I: wCh / 230, prot: "disjoncteur 2 A du coffret" });
      if (fr0) runs.push({ a: "Prise « froid » (réfrigérateur, thermostat au maximum)", court: "froid", t: "ac", L: 0.3, I: 1.5, prot: "disjoncteur du circuit (le compresseur appelle 5 à 8 fois son courant au démarrage)" });
      extra.push([chNom, 1, wCh === 25 ? 25 : wCh === 60 ? 30 : 45, "matériel de brassage amateur", "boutiques de brassage (Brouwland, Rolling Beers…), Amazon"],
        ["Doigt de gant inox Ø 8 à 10 mm, 30 cm, passe-bouchon ou presse-étoupe pour le couvercle (+ pâte thermique)", 1, 12, "doigt de gant inox brassage", "boutiques de brassage, Amazon"],
        ["Prises 16 A 2P+T en saillie (chauffage" + (fr0 ? ", froid" : "") + ") + fiche d'entrée 16 A", fr0 ? 3 : 2, 6, "prise saillie IP55", "Würth, magasins de bricolage"]);
      if (fr0) extra.push(["Réfrigérateur ou petit congélateur coffre d'occasion (la cuve dedans), thermostat réglé au plus froid", 1, 0, "occasion (Leboncoin)", "occasion"]);
      let code = esp ? repl(CODE_FERM_ESP, [["#define FROID 1", "#define FROID " + (fr0 ? 1 : 0)], ["#define BULLES 0", "#define BULLES " + (pro ? 1 : 0)]]) : CODE_FERM_BASE;
      const conception = [
        "Sonde DS18B20 dans un doigt de gant inox plongé dans le moût : c'est la température du moût qui compte (une fermentation dégage de la chaleur, le moût peut avoir 3 à 5 °C de plus que l'air).",
        "Chauffage : " + chNom.toLowerCase() + " pour " + p.vol + " L, collé contre la cuve ; il chauffe sous consigne − 0,3 °C et s'arrête à la consigne. Sécurité : sonde absente ou moût au-dessus de 32 °C → tout coupé.",
        esp ? "Consigne en deux phases (réglables sur la page web) : par exemple 20 °C pendant 7 jours (fermentation tumultueuse), puis 16 °C pour finir et clarifier. Bouton « nouvelle fermentation » pour repartir du jour 0." : "Consigne réglée avec les boutons + / − (par pas de 0,5 °C), gardée en mémoire même après une coupure.",
        "Repères : moûts de fruits pour eau-de-vie 18 à 22 °C (au-dessus, plus de méthanol et de goûts de solvant), vins de fruits 18 à 20 °C, bière ale 18 à 20 °C, lager 10 à 12 °C (froid nécessaire). Toujours suivre la fiche de la levure."];
      if (fr0) conception.push("Froid : la cuve dans un réfrigérateur ou congélateur détourné, son propre thermostat au maximum ; c'est la prise « froid » qui le commande. Compresseur protégé : 5 minutes minimum entre un arrêt et un redémarrage (sinon il cale et chauffe). Chaud et froid ne marchent jamais ensemble.");
      if (esp) conception.push("Page web http://fermentation.local : température, consigne, jour et phase, courbe des 7 derniers jours (moyenne horaire), alertes sur le téléphone (appli ntfy, son nom : « Sujet des alertes » dans ⚙️ Réglages du programme) : sonde en défaut, température hors plage de plus de 2 °C pendant 1 h.");
      if (pro) conception.push("Compteur de bulles : un capteur optique collé sur le barboteur compte les bulles ; courbe d'activité sur 7 jours. Quand l'activité est retombée sous 1 bulle/min pendant 12 h après le pic, alerte « fermentation terminée ? » ; la confirmation reste le densimètre (deux mesures identiques à 2 jours d'intervalle).");
      return { blocs, fils, runs, extra, w12: 0, code, biblio: ["OneWire", "DallasTemperature (Miles Burton)"].concat(esp ? [] : ["Adafruit SSD1306 + Adafruit GFX"]), horsTotal: "électronique, chauffage et prises ; la cuve et le réfrigérateur ne sont pas comptés",
        conception,
        montage: ["TOUT HORS TENSION. Coffret fermé, presse-étoupes en bas ; prises de sortie sur le coffret ou à côté, loin des éclaboussures.", "Sonde : glisser la DS18B20 au fond du doigt de gant avec un peu de pâte thermique ; résistance 4,7 kΩ entre DATA et " + (esp ? "3V3" : "5V") + ".", "Relais : contact NO en série sur la phase de la prise « chauffage »" + (fr0 ? " et de la prise « froid »" : "") + " ; neutre et terre en direct.", "Chauffage collé contre la cuve (tapis dessous ou ceinture autour), jamais à vide hors de la cuve.", "Régler le convertisseur à 5,1 V avant de brancher la carte, puis téléverser" + (esp ? " (Wi-Fi en haut du programme)" : "") + "."].concat(pro ? ["Compteur de bulles : capteur collé contre le barboteur, à hauteur du ménisque ; régler le potentiomètre du module pour que sa LED s'allume à chaque bulle."] : []),
        essais: [["Sonde dans un verre d'eau tiède, comparée à un thermomètre", "± 0,5 °C"], ["Consigne 2 °C au-dessus de la température", "chauffage en marche (voyant / page)"], ["Débrancher la sonde", "tout coupé" + (esp ? ", alerte sur le téléphone" : ", « SONDE ABSENTE »")]].concat(fr0 ? [["Consigne 2 °C en dessous", "le froid démarre après au plus 5 min, jamais en même temps que le chauffage"]] : []).concat(pro ? [["Souffler doucement dans le barboteur", "bulles comptées (activité > 0 au bout de 10 min)"]] : []),
        chaine: (r) => chaineSecteur(r, [[{ t: "Prise « chauffage »\n" + wCh + " W", c: "#8b5a2b" }].concat(fr0 ? [{ t: "Prise « froid »\nréfrigérateur", c: "#8b5a2b" }] : [])]),
        alertes: ["Montage en 230 V près de liquides : coffret fermé, prises en hauteur, circuit protégé par un différentiel 30 mA.", "La distillation des moûts est réglementée en France : vérifier ses droits (bouilleur de cru) avant de distiller."] };
    },
  };
  const CODE_TOURS = String.raw`// Compte-tours du tour à bois — Atelier Créateur (Oodadou)
// Un aimant collé sur la poulie (ou le mandrin) passe devant un capteur à effet Hall : un passage par tour.
// Écran : vitesse réelle (tr/min), diamètre de la pièce (potentiomètre), vitesse périphérique (m/s) et la plage
// conseillée pour l'opération choisie (bouton) ; bip si la vitesse dépasse le repère pour ce diamètre.
#include <Wire.h>
#include <Adafruit_SSD1306.h>
#define WEB 0                              // 1 = ESP32 : page web, compteur d'heures, vitesse maxi
#if WEB
#include <WiFi.h>
#include <WebServer.h>
#include <ESPmDNS.h>
#include <Preferences.h>
const char* WIFI_SSID = "NOM_DE_TON_WIFI";
const char* WIFI_PASS = "MOT_DE_PASSE_WIFI";
const int PIN_HALL = 27, PIN_POT = 34, PIN_BOUTON = 4, PIN_BUZ = 25;
const float POT_MAX = 4095.0;
WebServer web(80); Preferences pref;
#else
const int PIN_HALL = 2, PIN_POT = A0, PIN_BOUTON = 3, PIN_BUZ = 8;
const float POT_MAX = 1023.0;
#endif
const float D_MIN = 20, D_MAX = 400;       // diamètre réglable au potentiomètre (mm)
const int VMAX_TOUR = 3200;                // vitesse maxi de TON tour (notice du fabricant)
// repères de vitesse périphérique (m/s) : règle d'atelier « tr/min × diamètre en pouces = 6 000 à 9 000 » (8 à 12 m/s)
const char* OPS[3] = {"Degrossir", "Tourner", "Poncer"};
const float V_BAS[3] = {3.0, 8.0, 4.0}, V_HAUT[3] = {5.0, 10.0, 6.0};
volatile unsigned long tPrec = 0, periode = 0;
int op = 0; float rpm = 0, rpmMax = 0; double secondes = 0;
Adafruit_SSD1306 ecran(128, 64, &Wire, -1);
#if WEB
void IRAM_ATTR impulsion() {
#else
void impulsion() {
#endif
  unsigned long t = micros(); if (t - tPrec > 4000) { periode = t - tPrec; tPrec = t; }   // anti-rebond (≤ 15 000 tr/min)
}
int rpmPour(float d, float v) { return (int)(v * 60000.0 / (3.1416 * d)); }   // d en mm, v en m/s
#if WEB
String page() { float d = D_MIN + analogRead(PIN_POT) / POT_MAX * (D_MAX - D_MIN);
  return "<!doctype html><meta charset=utf-8><meta name=viewport content='width=device-width'><meta http-equiv=refresh content=2><title>Tour</title><body style='font-family:sans-serif;max-width:480px;margin:auto;padding:10px'><h2>Tour à bois</h2><p style='font-size:40px;margin:0'>" + String((int)rpm) + " tr/min</p><p>Ø " + String((int)d) + " mm · " + String(3.1416 * d * rpm / 60000.0, 1) + " m/s · " + OPS[op] + " : " + String(min(rpmPour(d, V_BAS[op]), VMAX_TOUR)) + " à " + String(min(rpmPour(d, V_HAUT[op]), VMAX_TOUR)) + " tr/min</p><p>Vitesse maxi atteinte : " + String((int)rpmMax) + " tr/min · heures de rotation : " + String(secondes / 3600.0, 1) + " h</p></body>"; }
#endif
void setup() {
  pinMode(PIN_HALL, INPUT_PULLUP); pinMode(PIN_BOUTON, INPUT_PULLUP); pinMode(PIN_BUZ, OUTPUT);
  attachInterrupt(digitalPinToInterrupt(PIN_HALL), impulsion, FALLING);
  ecran.begin(SSD1306_SWITCHCAPVCC, 0x3C); ecran.setTextColor(SSD1306_WHITE);
#if WEB
  pref.begin("tour", false); secondes = pref.getDouble("sec", 0); rpmMax = pref.getFloat("max", 0);
  WiFi.mode(WIFI_STA); WiFi.setHostname("tour"); WiFi.begin(WIFI_SSID, WIFI_PASS); for (int i = 0; i < 40 && WiFi.status() != WL_CONNECTED; i++) delay(250);
  MDNS.begin("tour"); web.on("/", []() { web.send(200, "text/html; charset=utf-8", page()); }); web.begin();
#endif
}
void loop() {
#if WEB
  web.handleClient();
#endif
  static bool bAv = HIGH; bool b = digitalRead(PIN_BOUTON); if (bAv == HIGH && b == LOW) { op = (op + 1) % 3; delay(30); } bAv = b;
  static unsigned long tM = 0; if (millis() - tM < 250) return; unsigned long dt = millis() - tM; tM = millis();
  noInterrupts(); unsigned long per = periode, tp = tPrec; interrupts();
  rpm = (per && micros() - tp < 2000000UL) ? 60000000.0 / per : 0;   // plus d'impulsion depuis 2 s : arrêt
  if (rpm > rpmMax) rpmMax = rpm; if (rpm > 30) secondes += dt / 1000.0;
  float d = D_MIN + analogRead(PIN_POT) / POT_MAX * (D_MAX - D_MIN), v = 3.1416 * d * rpm / 60000.0;
  int lo = min(rpmPour(d, V_BAS[op]), VMAX_TOUR), hi = min(rpmPour(d, V_HAUT[op]), VMAX_TOUR);
  bool trop = rpm > hi * 1.1;
  digitalWrite(PIN_BUZ, trop && (millis() / 200) % 2);
  ecran.clearDisplay(); ecran.setTextSize(3); ecran.setCursor(0, 0); ecran.print((int)rpm);
  ecran.setTextSize(1); ecran.setCursor(100, 14); ecran.print("tr/m");
  ecran.setCursor(0, 28); ecran.print("D "); ecran.print((int)d); ecran.print(" mm  "); ecran.print(v, 1); ecran.print(" m/s");
  ecran.setCursor(0, 40); ecran.print(OPS[op]); ecran.print(": "); ecran.print(lo); ecran.print("-"); ecran.print(hi);
  ecran.setCursor(0, 54); ecran.print(trop ? "TROP VITE : RALENTIR" : (rpm < lo && rpm > 30 ? "peut aller plus vite" : "ok"));
  ecran.display();
#if WEB
  static unsigned long tS = 0; if (millis() - tS > 300000UL) { tS = millis(); pref.putDouble("sec", secondes); pref.putFloat("max", rpmMax); }
#endif
}
`;
  KITS.e_compte_tours = {
    params: [
      { id: "niveau", label: "Niveau", type: "sel", def: "base", options: [["base", "Base — Nano, écran, vitesse conseillée selon le diamètre, bip"], ["confort", "Confort — ESP32 : + page web, heures de rotation, vitesse maxi atteinte"]] },
      { id: "vmax", label: "Vitesse maxi de ton tour (notice)", unit: "tr/min", type: "num", def: 3200, min: 500, max: 6000, step: 50 },
    ],
    niveaux: [["base", "Base"], ["confort", "Confort"]],
    compare: [["Carte", "Arduino Nano", "ESP32 (Wi-Fi)"], ["Affichage", "écran : tr/min, Ø, m/s, plage conseillée", "idem + page web sur le téléphone"], ["Mémoire", "—", "heures de rotation (entretien), vitesse maxi atteinte"]],
    evolution: "Même boîtier, même capteur : l'ESP32 remplace le Nano.",
    build(p) {
      const esp = p.niveau === "confort", blocs = [], fils = [], runs = [], extra = [], pin = (a, g) => esp ? "GPIO " + g : a, V = esp ? "3V3" : "+5V";
      blocs.push({ id: "mcu", k: esp ? "esp32" : "nano", side: "M", titre: esp ? "ESP32 DevKit" : "Arduino Nano", pins: [[esp ? "VIN ← USB 5 V" : "5V ← USB", "+5V"], ["GND", "GND"]].concat(esp ? [["3V3 (sortie)", "3V3"]] : []) });
      blocs.push({ id: "ha", k: "hall", side: "L", titre: "Capteur Hall face à l'aimant de la poulie", pins: [["VCC", V], ["GND", "GND"], ["S (signal)", null]] }); fils.push({ a: "ha.S (signal)", b: "mcu." + pin("D2", 27), t: "ON", lab: "interruption" });
      blocs.push({ id: "po", k: "pot", side: "L", titre: "Potentiomètre « diamètre de la pièce »", pins: [["extrémité 1", V], ["curseur", null], ["extrémité 2", "GND"]] }); fils.push({ a: "po.curseur", b: "mcu." + pin("A0", 34), t: "AN" });
      blocs.push({ id: "bt", k: "bouton", side: "L", titre: "Bouton « opération » (dégrossir / tourner / poncer)", pins: [["contact 1", null], ["contact 2", "GND"]] }); fils.push({ a: "bt.contact 1", b: "mcu." + pin("D3", 4), t: "ON" });
      blocs.push({ id: "ol", k: "oled", side: "R", titre: "Écran OLED", pins: [["VCC", V], ["GND", "GND"], ["SDA", null], ["SCL", null]] }); fils.push({ a: "ol.SDA", b: "mcu." + pin("A4", 21), t: "I2C" }, { a: "ol.SCL", b: "mcu." + pin("A5", 22), t: "I2C" });
      blocs.push({ id: "bz", k: "buzzer", side: "R", titre: "Buzzer « trop vite »", pins: [["+", null], ["−", "GND"]] }); fils.push({ a: "bz.+", b: "mcu." + pin("D8", 25), t: "ON" });
      runs.push({ a: "Capteur Hall (près de la poulie)", L: 1, ref: "câble 3 fils blindé 0,22 mm²", note: "Câble éloigné du câble du moteur ; aimant collé à l'époxy sur la poulie, capteur à 2 à 5 mm, fixé sur une équerre." });
      extra.push(["Boîtier plastique avec fenêtre pour l'écran + aimant de fixation (sur le banc du tour)", 1, 8, "boîtier ABS 100 × 60 × 25", "RS, Conrad"]);
      const code = repl(CODE_TOURS, [["#define WEB 0", "#define WEB " + (esp ? 1 : 0)], ["const int VMAX_TOUR = 3200;", "const int VMAX_TOUR = " + Math.round(p.vmax) + ";"]]);
      return { boitier: "meuble", lieu: "dans le boîtier", plaqueL: 100, autonome: USB5, bilanAlim: bilanUSB(esp ? 0.8 : 0.4), blocs, fils, runs, extra, w12: 0, code, biblio: ["Adafruit SSD1306 + Adafruit GFX"], horsTotal: "",
        conception: ["Mesure : un aimant néodyme collé sur la poulie du moteur ou de la broche passe devant un capteur à effet Hall à chaque tour ; la carte mesure le temps entre deux passages (précis même à basse vitesse). Mesurer sur la poulie de la BROCHE (côté pièce) : sur la poulie moteur il faudrait tenir compte du rapport des poulies.",
          "Le potentiomètre donne le diamètre de la pièce (20 à 400 mm) : l'écran affiche la vitesse périphérique (m/s) et la plage conseillée pour l'opération choisie au bouton, plafonnée à la vitesse maxi de ton tour (" + Math.round(p.vmax) + " tr/min). Bip si la vitesse dépasse la plage de plus de 10 %.",
          "Repères (règle d'atelier « tr/min × diamètre en pouces ≈ 6 000 à 9 000 ») : dégrossir une pièce brute, déséquilibrée : 3 à 5 m/s ; tourner une pièce ronde et équilibrée : 8 à 10 m/s ; poncer : 4 à 6 m/s (moins d'échauffement). Ce sont des repères : une pièce fendue, voilée ou mal fixée se tourne plus lentement, toujours démarrer au plus bas.",
          esp ? "Confort : page web http://tour.local (vitesse en grand sur le téléphone posé à côté), heures de rotation cumulées (graissage, courroie) et vitesse maxi atteinte, gardées en mémoire." : "Alimentation par un bloc USB 5 V : aucun 230 V dans le boîtier, rien n'est branché sur le moteur du tour."],
        montage: ["Coller l'aimant (époxy) sur la face de la poulie de la broche, à 2 cm du centre au moins ; équilibré, il ne fait pas vibrer.", "Fixer le capteur Hall sur une petite équerre à 2 à 5 mm de l'aimant ; si rien n'est détecté, retourner l'aimant (le A3144 ne réagit qu'à un pôle).", "Câbler selon le schéma, téléverser, régler la vitesse maxi du tour en haut du programme si besoin.", "Étalonner le potentiomètre : mettre un repère gradué (20, 50, 100, 200, 400 mm) autour du bouton."],
        essais: [["Tourner la broche à la main, lentement", "la LED du module s'allume une fois par tour"], ["Tour à vitesse connue (ou comparé à un tachymètre de téléphone / laser)", "± 1 %"], ["Ø 300 mm, opération « tourner », vitesse haute", "bip « TROP VITE »"]],
        chaine: () => [[{ t: "Bloc USB 5 V", c: "#f08c00" }, { t: esp ? "ESP32" : "Nano", c: "#1c7ed6" }, { t: "Capteur, écran,\nbuzzer", c: "#1c7ed6" }]],
        alertes: ["Le compte-tours n'arrête pas le tour : il prévient. Lunettes ou visière, pièce bien fixée, et la vitesse maxi de la notice du tour n'est jamais dépassée."] };
    },
  };
  if (G.ELEC) [["e_fermentation", "Régulateur de fermentation (moûts, vins de fruits, bière)", "Arduino Nano ou ESP32", "Intermédiaire (230 V)", "Garde le moût à la bonne température : sonde dans le moût, chauffage par tapis ou ceinture, froid par un réfrigérateur détourné (compresseur protégé). Confort : consigne en deux phases, courbe sur 7 jours, alertes sur le téléphone ; Pro : compteur de bulles et alerte « fermentation terminée ? ».", CODE_FERM_BASE],
    ["e_compte_tours", "Compte-tours du tour à bois (vitesse conseillée selon le diamètre)", "Arduino Nano ou ESP32", "Débutant", "Affiche la vitesse réelle du tour (aimant + capteur Hall sur la poulie), la vitesse périphérique de la pièce et la plage conseillée selon son diamètre et l'opération (dégrossir, tourner, poncer) ; bip si c'est trop vite. Confort : page web, heures de rotation, vitesse maxi.", CODE_TOURS]].forEach(([id, titre, carte, niveau, resume, code]) => {
    if (!G.ELEC.some((x) => x.id === id)) G.ELEC.push({ id, titre, carte, niveau, liens: [], resume, materiel: [["Voir la réalisation clé en main", 1, 0]], cablage: [], biblio: [], code, etapes: [] }); });
  // =====================================================================================================
  // Vague « forums » : chatière programmable, lampe solaire à détection, radar pédagogique, boîte aux lettres
  Object.assign(LIB, {
    servo: { nom: "Micro-servomoteur à pignons métal MG90S (verrou)", ref: "MG90S (pignons métal, 2,2 kg·cm)", ou: "AZ-Delivery, Gotronic, Amazon", prix: 4, din: 0, ma5: 10 },
    cdm324: { nom: "Radar Doppler 24 GHz CDM324 + carte amplificatrice (sortie créneaux)", ref: "module CDM324 (IPM-165) + ampli IF « CDM324 amplifier » ou double LM358 + comparateur LM393", ou: "AliExpress, eBay, Amazon", prix: 14, din: 0, ma5: 40 },
    espcam: { nom: "ESP32-CAM (AI-Thinker, OV2640, PSRAM 4 Mo) + programmateur USB ESP32-CAM-MB ou -NB", ref: "ESP32-CAM : Gotronic 37030 (14,30 € TTC) ; programmateur ESP32-CAM-NB USB-C : Gotronic 38651 (2,90 € TTC, câble USB-C non fourni) ou HK-ESP32-CAM-MB (Berrybase, 1,90 €)", ou: "Gotronic, Berrybase, AZ-Delivery", prix: 17.2, din: 0, ma5: 250 },
    // 9.57 : carte d'ampli CMS du radar, fabriquée et montée par JLCPCB d'après les fichiers de l'appli ; le radar s'enfiche dessus
    cdm324cms: { w: 28, h: 38, nom: "Carte d'ampli CMS du radar, montée en usine (circuit « radar_vitesse_ampli_cms » de l'appli)", ref: "commande JLCPCB : 5 circuits imprimés dont 2 montés (assemblage « Economic » : MCP6022, LM393, résistances et condensateurs CMS posés et soudés en usine) ; fichiers prêts dans l'appli", ou: "JLCPCB (livraison 1 à 3 semaines)", prix: 30, din: 0, ma5: 45 },
    cdm324if: { nom: "Module radar Doppler 24 GHz CDM324 (sortie IF, sans ampli)", ref: "CDM324 (24,125 GHz, 5 V, 30 à 40 mA) : Funduinoshop F23108054 (8,90 € TTC, port 4,90 € pour l'Europe) ; eBay ≈ 9,60 $ + port", ou: "Funduinoshop (Allemagne), eBay", prix: 8.9, din: 0, ma5: 40 },
    li18650: { nom: "Accu Li-ion 18650 3 000 mAh protégé + support + chargeur TP4056 USB-C (avec protection)", ref: "18650 protégé (Samsung 30Q, LG MJ1) ; module TP4056 USB-C avec DW01", ou: "Gotronic, AZ-Delivery, magasins", prix: 12, din: 0 },
    ledProj: { nom: "Projecteur LED 12 V étanche IP65 (blanc chaud)", ref: "projecteur LED 12 V CC 10 W IP65", ou: "magasins solaire, Amazon", prix: 12, din: 0 },
  });

  const CODE_CHAT_BASE = String.raw`// Chatière programmable — NIVEAU BASE (Arduino Nano) — Atelier Créateur (Oodadou)
// Une chatière du commerce (battant libre) + deux petits verrous motorisés : l'un empêche d'ENTRER (pion côté
// intérieur, bloque le battant qui s'ouvre vers l'intérieur), l'autre empêche de SORTIR (pion côté extérieur).
// Horloge DS3231 : couvre-feu (sortie interdite la nuit, rentrer reste toujours possible).
// Bouton : change de mode (Auto, Libre, Fermée, Entrée seule, Sortie seule) ; la LED clignote le numéro du mode.
#include <Wire.h>
#include <RTClib.h>
#include <Servo.h>
#include <EEPROM.h>
const int PIN_SERVO_ENTREE = 9, PIN_SERVO_SORTIE = 10, PIN_BOUTON = 2, PIN_LED = 13;
const int ANGLE_OUVERT = 0, ANGLE_FERME = 90;         // à ajuster pour que le pion bloque franchement le battant
int H_SOIR = 20, M_SOIR = 0, H_MATIN = 7, M_MATIN = 30;   // couvre-feu : sortie interdite de 20 h 00 à 7 h 30
enum Mode { AUTO, LIBRE, FERMEE, ENTREE_SEULE, SORTIE_SEULE };
const char* NOMS[5] = {"Auto (couvre-feu)", "Libre", "Fermee", "Entree seule", "Sortie seule"};
RTC_DS3231 rtc; Servo sE, sS; int mode = AUTO; bool entreeOK = true, sortieOK = true, init0 = false; unsigned long tBouge = 0;
void verrou(Servo& s, int pin, bool ouvert) { s.attach(pin); s.write(ouvert ? ANGLE_OUVERT : ANGLE_FERME); tBouge = millis(); }
void applique(bool e, bool s) { if (!init0 || e != entreeOK) verrou(sE, PIN_SERVO_ENTREE, e); if (!init0 || s != sortieOK) verrou(sS, PIN_SERVO_SORTIE, s); entreeOK = e; sortieOK = s; init0 = true; }
bool couvreFeu(const DateTime& t) { int m = t.hour() * 60 + t.minute(), a = H_SOIR * 60 + M_SOIR, b = H_MATIN * 60 + M_MATIN; return a > b ? (m >= a || m < b) : (m >= a && m < b); }
void setup() {
  Serial.begin(115200); pinMode(PIN_BOUTON, INPUT_PULLUP); pinMode(PIN_LED, OUTPUT);
  int m = EEPROM.read(0); if (m >= 0 && m <= 4) mode = m;
  if (!rtc.begin()) Serial.println("Horloge DS3231 absente : mode Libre conseille");
  if (rtc.lostPower()) rtc.adjust(DateTime(F(__DATE__), F(__TIME__)));   // pile changée : heure du téléversement
}
void loop() {
  static bool bAv = HIGH; bool b = digitalRead(PIN_BOUTON);
  if (bAv == HIGH && b == LOW) { delay(40); mode = (mode + 1) % 5; EEPROM.write(0, mode); Serial.print("Mode : "); Serial.println(NOMS[mode]);
    for (int i = 0; i <= mode; i++) { digitalWrite(PIN_LED, HIGH); delay(200); digitalWrite(PIN_LED, LOW); delay(200); } }
  bAv = b;
  static unsigned long tM = 0; if (millis() - tM > 1000) { tM = millis(); DateTime t = rtc.now(); bool cf = couvreFeu(t);
    bool e = mode == LIBRE || mode == ENTREE_SEULE || mode == AUTO, s = mode == LIBRE || mode == SORTIE_SEULE || (mode == AUTO && !cf);
    applique(e, s); digitalWrite(PIN_LED, (mode == AUTO && cf) || mode == FERMEE); }
  if (tBouge && millis() - tBouge > 800) { sE.detach(); sS.detach(); tBouge = 0; }   // servos au repos : silence, pas de chauffe
}
`;
  const CODE_CHAT_ESP = String.raw`// Chatière programmable — NIVEAU CONFORT / PRO (ESP32) — Atelier Créateur (Oodadou)
// Deux verrous motorisés (entrée / sortie), page web http://chatiere.local : mode, couvre-feu, journal des passages,
// « le chat est dedans / dehors » (deux capteurs optiques voient de quel côté le battant s'ouvre).
// Pro : lecteur de puce 134,2 kHz (FDX-B) côté extérieur : seuls les chats enregistrés peuvent entrer,
// notification sur le téléphone à chaque passage. La puce FDX-B (norme ISO 11784/11785) est la puce
// d'identification posée par le vétérinaire ; son numéro à 15 chiffres est celui de la carte I-CAD du chat.
// Enregistrer un chat : page web « Enregistrer sa puce » puis le présenter au lecteur, ou taper son numéro,
// ou appui long (4 s) sur le bouton puis le présenter (le voyant clignote vite pendant 60 s).
#include <WiFi.h>
#include <WebServer.h>
#include <ESPmDNS.h>
#include <Preferences.h>
#include <HTTPClient.h>
#include <time.h>
#define PUCE 0                                     // 1 = lecteur de puce (niveau Pro)
const char* WIFI_SSID = "NOM_DE_TON_WIFI";
const char* WIFI_PASS = "MOT_DE_PASSE_WIFI";
const char* NTFY_SUJET = "chatiere-maison-w5c3";
const char* TZ_INFO = "CET-1CEST,M3.5.0,M10.5.0/3";
const int PIN_SERVO_ENTREE = 25, PIN_SERVO_SORTIE = 26, PIN_IN = 32, PIN_OUT = 33, PIN_BOUTON = 4, PIN_LED = 2, PIN_RFID_RX = 16;
const int US_OUVERT = 1000, US_FERME = 1900;      // impulsions des servos (µs) : à ajuster
int cfSoir = 20 * 60, cfMatin = 7 * 60 + 30;       // couvre-feu en minutes depuis minuit
enum Mode { AUTO, LIBRE, FERMEE, ENTREE_SEULE, SORTIE_SEULE };
const char* NOMS[5] = {"Auto (couvre-feu)", "Libre", "Fermée", "Entrée seule", "Sortie seule"};
int mode = AUTO; bool entreeOK = true, sortieOK = true, init0 = false, dedans = true; unsigned long tBouge = 0, tIn = 0, tOut = 0;
String journal[30]; int nj = 0;
WebServer web(80); Preferences pref;
#if PUCE
String puces[4], nomsChats[4]; int nChats = 0; bool apprendre = false; unsigned long tAutorise = 0, tApprend = 0, tLue = 0; String dernierChat = "", nomApprend = "", derniereLue = "";
#endif
void servo(int pin, int us) { ledcWrite(pin, (uint32_t)us * 16383UL / 20000UL); tBouge = millis(); }
void applique(bool e, bool s) { if (!init0 || e != entreeOK) servo(PIN_SERVO_ENTREE, e ? US_OUVERT : US_FERME); if (!init0 || s != sortieOK) servo(PIN_SERVO_SORTIE, s ? US_OUVERT : US_FERME); entreeOK = e; sortieOK = s; init0 = true; }
String heure() { struct tm t; if (!getLocalTime(&t, 10)) return "--:--"; char b[16]; snprintf(b, sizeof(b), "%02d/%02d %02d:%02d", t.tm_mday, t.tm_mon + 1, t.tm_hour, t.tm_min); return String(b); }
void ntfy(const String& ti, const String& m) { if (WiFi.status() != WL_CONNECTED) return; HTTPClient h; h.begin((String("http://ntfy.sh/") + NTFY_SUJET).c_str()); h.addHeader("Title", ti); h.POST(m); h.end(); }
void note(const String& s) { for (int i = 29; i > 0; i--) journal[i] = journal[i - 1]; journal[0] = heure() + " — " + s; if (nj < 30) nj++; }
bool couvreFeu() { struct tm t; if (!getLocalTime(&t, 10)) return false; int m = t.tm_hour * 60 + t.tm_min; return cfSoir > cfMatin ? (m >= cfSoir || m < cfMatin) : (m >= cfSoir && m < cfMatin); }
#if PUCE
// Lecteur WL-134 : trame de 30 octets à 9600 bauds : 0x02, numéro (10 caractères hexadécimaux, poids faible en tête),
// pays (4), drapeaux et réserve (12), somme XOR des octets 1 à 26, son inverse, 0x03. Une trame abîmée est ignorée.
uint64_t hexInverse(const uint8_t* t, int n) { uint64_t v = 0; for (int i = n - 1; i >= 0; i--) { uint8_t c = t[i]; v = (v << 4) | (uint64_t)(c <= '9' ? c - '0' : (c & 0xDF) - 'A' + 10); } return v; }
String numeroPuce(const uint8_t* id10, const uint8_t* pays4) { char b[20]; snprintf(b, sizeof(b), "%03u%012llu", (unsigned)(hexInverse(pays4, 4) % 1000), (unsigned long long)(hexInverse(id10, 10) % 1000000000000ULL)); return String(b); }
String lirePuce() {   // numéro à 15 chiffres (250 = France), comme sur la carte I-CAD
  static uint8_t b[30]; static int n = 0;
  while (Serial2.available()) {
    uint8_t c = Serial2.read();
    if (n == 0 && c != 0x02) continue;
    b[n++] = c; if (n < 30) continue;
    uint8_t x = 0; for (int i = 1; i <= 26; i++) x ^= b[i];
    if (b[29] == 0x03 && b[27] == x && b[28] == (uint8_t)(x ^ 0xFF)) { n = 0; return numeroPuce(b + 1, b + 11); }
    int j = 1; while (j < 30 && b[j] != 0x02) j++;           // trame abîmée : on repart du prochain 0x02 déjà reçu
    for (int k = j; k < 30; k++) b[k - j] = b[k]; n = 30 - j;
  }
  return "";
}
// numéro tapé à la main (espaces, points acceptés) ; ancien : gardé par une version d'avant la 9.53 (14 caractères hexadécimaux)
String normalisePuce(String p, bool ancien) {
  p.trim(); bool hx = ancien && p.length() == 14;
  for (unsigned i = 0; i < p.length() && hx; i++) { char c = p[i] | 0x20; hx = (c >= '0' && c <= '9') || (c >= 'a' && c <= 'f'); }
  if (hx) { uint8_t t[14]; for (int i = 0; i < 14; i++) t[i] = (uint8_t)p[i]; return numeroPuce(t, t + 10); }
  String d = ""; for (unsigned i = 0; i < p.length(); i++) { char c = p[i]; if (c >= '0' && c <= '9') d += c; else if (c != ' ' && c != '.' && c != '-') return ""; }
  return d.length() == 15 ? d : "";
}
String joliPuce(const String& p) { return p.length() == 15 ? p.substring(0, 3) + " " + p.substring(3) : p; }
String nomPropre(String n) { n.trim(); n.replace("<", ""); n.replace(">", ""); n.replace("&", "et"); n.replace("\"", ""); return n.length() ? n.substring(0, 24) : "chat"; }
void garderChats() { pref.putInt("n", nChats); for (int k = 0; k < nChats; k++) { pref.putString(("p" + String(k)).c_str(), puces[k]); pref.putString(("c" + String(k)).c_str(), nomsChats[k]); } }
bool ajouterChat(const String& p, const String& nom) {
  for (int i = 0; i < nChats; i++) if (puces[i] == p) { note("puce déjà enregistrée : " + nomsChats[i]); return false; }
  if (nChats >= 4 || p.length() != 15) { note(nChats >= 4 ? "déjà 4 chats : en retirer un d'abord" : "numéro de puce refusé"); return false; }
  puces[nChats] = p; nomsChats[nChats] = nom; nChats++; garderChats(); note("puce enregistrée : " + nom + " (" + joliPuce(p) + ")"); return true;
}
#endif
String page() {
  String s = "<!doctype html><meta charset=utf-8><meta name=viewport content='width=device-width'><title>Chatière</title><body style='font-family:sans-serif;max-width:520px;margin:auto;padding:10px'><h2>Chatière</h2>";
  s += "<p style='font-size:20px'>Le chat est <b>" + String(dedans ? "DEDANS" : "DEHORS") + "</b></p><p>Entrée : <b>" + String(entreeOK ? "ouverte" : "fermée") + "</b> · Sortie : <b>" + String(sortieOK ? "ouverte" : "fermée") + "</b>" + (mode == AUTO && couvreFeu() ? " (couvre-feu)" : "") + "</p><p>";
  for (int i = 0; i < 5; i++) s += "<a href=/mode?m=" + String(i) + " style='display:inline-block;margin:3px;padding:8px;border:1px solid #888;border-radius:6px;" + (i == mode ? "background:#cde" : "") + "'>" + NOMS[i] + "</a>";
  s += "</p><form action=/cf><p>Couvre-feu : sortie interdite de <input name=s type=time value=" + String(cfSoir / 600) + String((cfSoir / 60) % 10) + ":" + String((cfSoir % 60) / 10) + String(cfSoir % 10) + "> à <input name=m type=time value=" + String(cfMatin / 600) + String((cfMatin / 60) % 10) + ":" + String((cfMatin % 60) / 10) + String(cfMatin % 10) + "> <button>OK</button></p></form>";
#if PUCE
  s += "<h3>Chats autorisés à entrer (" + String(nChats) + " / 4)</h3><ul>"; for (int i = 0; i < nChats; i++) s += "<li><b>" + nomsChats[i] + "</b> : puce " + joliPuce(puces[i]) + " <a href=/oublier?i=" + String(i) + ">retirer</a></li>"; if (!nChats) s += "<li>aucun : enregistre ton chat ci-dessous (en attendant, l'entrée reste fermée)</li>"; s += "</ul>";
  s += apprendre ? "<p style='background:#ffe8a3;padding:8px'><b>Présente " + nomApprend + " au lecteur</b> : sa nuque (la puce est entre les omoplates) à 2 à 5 cm de la bobine. Encore " + String((60000 - (millis() - tApprend)) / 1000) + " s. <a href=/>actualiser</a> · <a href=/annuler>annuler</a></p>"
    : "<form action=/apprendre><p>1. Enregistrer en présentant le chat :<br><input name=n placeholder='nom du chat' maxlength=24> <button>Enregistrer sa puce</button></p></form><form action=/ajouter><p>2. Ou taper le numéro de sa puce (15 chiffres, sur sa carte I-CAD ou son carnet de santé) :<br><input name=n placeholder='nom' maxlength=24 size=8> <input name=p placeholder='250 269 6...' inputmode=numeric size=18> <button>Ajouter</button></p></form>";
  if (derniereLue.length()) { int k = -1; for (int i = 0; i < nChats; i++) if (puces[i] == derniereLue) k = i; s += "<p>Dernière puce lue : <b>" + joliPuce(derniereLue) + "</b> (" + (k >= 0 ? nomsChats[k] : String("inconnue")) + ", il y a " + String((millis() - tLue) / 1000) + " s)</p>"; }
#endif
  s += "<h3>Passages</h3><ul>"; for (int i = 0; i < nj; i++) s += "<li>" + journal[i] + "</li>"; return s + "</ul></body>";
}
void retour() { web.sendHeader("Location", "/"); web.send(303); }
int hm(const String& v) { return v.length() >= 5 ? v.substring(0, 2).toInt() * 60 + v.substring(3, 5).toInt() : -1; }
void setup() {
  Serial.begin(115200); pinMode(PIN_IN, INPUT_PULLUP); pinMode(PIN_OUT, INPUT_PULLUP); pinMode(PIN_BOUTON, INPUT_PULLUP); pinMode(PIN_LED, OUTPUT);
  ledcAttach(PIN_SERVO_ENTREE, 50, 14); ledcAttach(PIN_SERVO_SORTIE, 50, 14);
  pref.begin("chat", false); mode = pref.getInt("mode", AUTO); cfSoir = pref.getInt("cfs", cfSoir); cfMatin = pref.getInt("cfm", cfMatin); dedans = pref.getBool("dedans", true);
#if PUCE
  Serial2.begin(9600, SERIAL_8N1, PIN_RFID_RX, -1); nChats = constrain(pref.getInt("n", 0), 0, 4); int ok = 0;
  for (int i = 0; i < nChats; i++) { String p = normalisePuce(pref.getString(("p" + String(i)).c_str(), ""), true); if (p.length()) { puces[ok] = p; nomsChats[ok] = pref.getString(("c" + String(i)).c_str(), "chat"); ok++; } }
  if (ok != nChats || ok) { nChats = ok; garderChats(); }
#endif
  WiFi.mode(WIFI_STA); WiFi.setHostname("chatiere"); WiFi.begin(WIFI_SSID, WIFI_PASS); for (int i = 0; i < 40 && WiFi.status() != WL_CONNECTED; i++) delay(250);
  if (WiFi.status() != WL_CONNECTED) { WiFi.mode(WIFI_AP_STA); WiFi.softAP("Chatiere", "minou1234"); WiFi.begin(WIFI_SSID, WIFI_PASS); }
  MDNS.begin("chatiere"); configTzTime(TZ_INFO, "pool.ntp.org");
  web.on("/", []() { web.send(200, "text/html; charset=utf-8", page()); });
  web.on("/mode", []() { int m = web.arg("m").toInt(); if (m >= 0 && m <= 4) { mode = m; pref.putInt("mode", mode); note("mode : " + String(NOMS[mode])); } retour(); });
  web.on("/cf", []() { int a = hm(web.arg("s")), b = hm(web.arg("m")); if (a >= 0 && b >= 0) { cfSoir = a; cfMatin = b; pref.putInt("cfs", a); pref.putInt("cfm", b); } retour(); });
#if PUCE
  web.on("/apprendre", []() { apprendre = true; tApprend = millis(); nomApprend = nomPropre(web.arg("n")); note("enregistrement : présente " + nomApprend + " au lecteur"); retour(); });
  web.on("/annuler", []() { apprendre = false; retour(); });
  web.on("/ajouter", []() { String p = normalisePuce(web.arg("p"), false); if (p.length()) ajouterChat(p, nomPropre(web.arg("n"))); else note("numéro de puce refusé : il faut 15 chiffres"); retour(); });
  web.on("/oublier", []() { int i = web.arg("i").toInt(); if (i >= 0 && i < nChats) { note(nomsChats[i] + " retiré"); for (int k = i; k < nChats - 1; k++) { puces[k] = puces[k + 1]; nomsChats[k] = nomsChats[k + 1]; } nChats--; garderChats(); } retour(); });
#endif
  web.begin();
}
void loop() {
  web.handleClient(); unsigned long t = millis();
#if PUCE
  static unsigned long tAppui = 0; static bool long0 = false; bool b = digitalRead(PIN_BOUTON);
  if (b == LOW && !tAppui) { tAppui = t; long0 = false; }
  if (b == LOW && tAppui && !long0 && t - tAppui > 4000) { long0 = true; apprendre = true; tApprend = t; nomApprend = "chat " + String(nChats + 1); note("enregistrement au bouton : présente le chat au lecteur"); }
  if (b == HIGH && tAppui) { if (!long0 && t - tAppui > 40) { mode = (mode + 1) % 5; pref.putInt("mode", mode); note("mode : " + String(NOMS[mode])); } tAppui = 0; }
#else
  static bool bAv = HIGH; bool b = digitalRead(PIN_BOUTON); if (bAv == HIGH && b == LOW) { delay(40); mode = (mode + 1) % 5; pref.putInt("mode", mode); note("mode : " + String(NOMS[mode])); } bAv = b;
#endif
  bool cf = mode == AUTO && couvreFeu();
  bool e = mode == LIBRE || mode == ENTREE_SEULE || mode == AUTO, s = mode == LIBRE || mode == SORTIE_SEULE || (mode == AUTO && !cf);
#if PUCE
  if (apprendre && t - tApprend > 60000) { apprendre = false; note("enregistrement annulé : aucune puce lue en 60 s"); }
  String p = lirePuce();
  if (p.length()) {
    bool redite = p == derniereLue && t - tLue < 10000; derniereLue = p; tLue = t;     // le lecteur répète la puce tant qu'elle est là
    if (apprendre) { ajouterChat(p, nomApprend); apprendre = false; }
    else { int k = -1; for (int i = 0; i < nChats; i++) if (puces[i] == p) k = i; if (k >= 0) { tAutorise = t; dernierChat = nomsChats[k]; } else if (!redite) note("chat inconnu refusé (puce " + joliPuce(p) + ")"); }
  }
  e = e && tAutorise && t - tAutorise < 8000;           // entrée ouverte 8 s pour un chat reconnu
#endif
  applique(e, s);
  if (tBouge && t - tBouge > 800) { ledcWrite(PIN_SERVO_ENTREE, 0); ledcWrite(PIN_SERVO_SORTIE, 0); tBouge = 0; }
  // sens du passage : le capteur intérieur voit le battant s'ouvrir vers l'intérieur (entrée), l'extérieur l'inverse
  if (digitalRead(PIN_IN) == LOW && t - tIn > 3000) { tIn = t; dedans = true; pref.putBool("dedans", true);
#if PUCE
    note(dernierChat + " est rentré"); ntfy("Chatiere", dernierChat + " est rentre.");
#else
    note("entrée");
#endif
  }
  if (digitalRead(PIN_OUT) == LOW && t - tOut > 3000) { tOut = t; dedans = false; pref.putBool("dedans", false); note("sortie");
#if PUCE
    ntfy("Chatiere", "Un chat est sorti.");
#endif
  }
#if PUCE
  if (apprendre) { digitalWrite(PIN_LED, (t / 150) % 2); return; }      // clignote vite : présenter le chat
#endif
  digitalWrite(PIN_LED, cf || mode == FERMEE);
}
`;
  KITS.e_chatiere = {
    params: [
      { id: "niveau", label: "Niveau", type: "sel", def: "confort", options: [["base", "Base — Nano + horloge : couvre-feu, 5 modes au bouton"], ["confort", "Confort — ESP32 : page web, journal, chat dedans / dehors"], ["pro", "Pro — + lecteur de puce : seuls tes chats entrent, notification"]] },
      { id: "pose", label: "Pose", type: "sel", def: "porte", options: [["porte", "Dans une porte (bois ou PVC, 35 à 50 mm)"], ["mur", "Dans un mur (tunnel)"], ["vitre", "Dans une vitre (chatière pour verre, par un vitrier)"]] },
    ],
    niveaux: [["base", "Base"], ["confort", "Confort"], ["pro", "Pro"]],
    compare: [
      ["Carte", "Arduino Nano + horloge DS3231", "ESP32 (Wi-Fi, heure Internet)", "ESP32"],
      ["Modes", "Auto (couvre-feu), Libre, Fermée, Entrée seule, Sortie seule — au bouton", "idem, sur le téléphone ; horaires du couvre-feu réglables", "idem"],
      ["Qui entre", "tous les chats (et le voisin)", "tous les chats", "seulement tes chats : leur puce d'identification (celle du vétérinaire) est enregistrée dans la chatière (4 maxi)"],
      ["Suivi", "voyant", "journal des passages, « dedans / dehors »", "+ nom du chat, notification sur le téléphone"],
    ],
    evolution: "Même chatière, mêmes verrous. Base → Confort : ESP32 à la place du Nano + deux capteurs de battant. Confort → Pro : lecteur de puce et sa bobine autour du tunnel extérieur.",
    build(p) {
      const esp = p.niveau !== "base", pro = p.niveau === "pro", blocs = [], fils = [], runs = [], extra = [], pin = (a, g) => esp ? "GPIO " + g : a, V = esp ? "3V3" : "+5V";
      blocs.push({ id: "mcu", k: esp ? "esp32" : "nano", side: "M", titre: esp ? "ESP32 DevKit" : "Arduino Nano", pins: [[esp ? "VIN (5 V)" : "5V", "+5V"], ["GND", "GND"]].concat(esp ? [["3V3 (sortie)", "3V3"]] : []) });
      blocs.push({ id: "se", k: "servo", side: "R", titre: "Verrou « entrée » (pion côté intérieur)", pins: [["signal", null], ["+5V", "+5V"], ["GND", "GND"]] }, { id: "ss", k: "servo", side: "R", titre: "Verrou « sortie » (pion côté extérieur)", pins: [["signal", null], ["+5V", "+5V"], ["GND", "GND"]] });
      fils.push({ a: "se.signal", b: "mcu." + pin("D9", 25), t: "PWM" }, { a: "ss.signal", b: "mcu." + pin("D10", 26), t: "PWM" });
      if (!esp) { blocs.push({ id: "rtc", k: "rtc", side: "L", titre: "Horloge DS3231", pins: [["VCC", "+5V"], ["GND", "GND"], ["SDA", null], ["SCL", null]] }); fils.push({ a: "rtc.SDA", b: "mcu.A4", t: "I2C" }, { a: "rtc.SCL", b: "mcu.A5", t: "I2C" }); }
      else { blocs.push({ id: "ci", k: "fourche", side: "L", titre: "Capteur de battant intérieur (entrée)", pins: [["VCC", "3V3"], ["GND", "GND"], ["DO", null]] }, { id: "co", k: "fourche", side: "L", titre: "Capteur de battant extérieur (sortie)", pins: [["VCC", "3V3"], ["GND", "GND"], ["DO", null]] }); fils.push({ a: "ci.DO", b: "mcu.GPIO 32", t: "ON" }, { a: "co.DO", b: "mcu.GPIO 33", t: "ON" }); }
      if (pro) { blocs.push({ id: "rf", k: "fdxb", side: "L", titre: "Lecteur de puce FDX-B (bobine autour du tunnel extérieur)", pins: [["+5V", "+5V"], ["GND", "GND"], ["TX → RX2", null]] }); fils.push({ a: "rf.TX → RX2", b: "mcu.GPIO 16", t: "DATA", lab: "9600 bauds (pont 10 k / 20 k si TX sort en 5 V)" }); }
      blocs.push({ id: "bt", k: "bouton", side: "L", titre: "Bouton « mode »", pins: [["contact 1", null], ["contact 2", "GND"]] }); fils.push({ a: "bt.contact 1", b: "mcu." + pin("D2", 4), t: "ON" });
      if (!esp) { blocs.push({ id: "led", k: "led", side: "R", titre: "Voyant (couvre-feu / fermée)", pins: [["anode (330 Ω)", null], ["cathode", "GND"]] }); fils.push({ a: "led.anode (330 Ω)", b: "mcu.D13", t: "ON" }); }
      runs.push({ a: "Boîtier → verrous et capteurs (sur la chatière)", L: 0.8, ref: "câble 6 × 0,22 mm² (servos + capteurs)", note: "Le boîtier se fixe sur le mur à côté, à l'intérieur ; câble plaqué et protégé des griffes (goulotte)." });
      extra.push(["Chatière du commerce à battant libre (4 positions manuelles), adaptée à l'épaisseur", 1, 25, p.pose === "vitre" ? "chatière pour vitre (PetSafe, Cat Mate) posée par un vitrier" : p.pose === "mur" ? "chatière + tunnel d'extension pour mur" : "chatière 4 positions (Staywell / PetSafe 300 ou Cat Mate 309)", "animaleries, magasins de bricolage, Amazon"],
        ["Pions de verrou : 2 tiges inox Ø 3 mm + 2 guides (fiche impression 3D « Guide de verrou pour chatière », ou tube laiton), colle époxy", 1, 4, "tige inox 3 mm, tube laiton 4 × 0,5", "magasins de bricolage, modélisme"],
        ["Boîtier intérieur 100 × 70 × 40 mm + presse-étoupe", 1, 7, "boîtier ABS", "RS, Conrad"]);
      const code = esp ? repl(CODE_CHAT_ESP, [["#define PUCE 0", "#define PUCE " + (pro ? 1 : 0)]]) : CODE_CHAT_BASE;
      return { boitier: "meuble", lieu: "dans le boîtier", plaqueL: 110, autonome: ["Bloc secteur USB 5 V 2 A (servos compris)", 10, "chargeur 5 V 2 A", "magasins"], bilanAlim: ["Alimentation 5 V 2 A : la carte (" + (esp ? "≈ 0,5 W" : "≈ 0,2 W") + ") et les servos (pointe de 1 A pendant le mouvement, coupés au repos).", "Pas de pile : une chatière qui reste bloquée faute de courant serait un piège. Coupure de courant = verrous dans leur dernière position : laisser le mode « Libre » si on part longtemps."], blocs, fils, runs, extra, w12: 0, code, biblio: esp ? [] : ["RTClib (Adafruit)", "Servo (Arduino)"], horsTotal: "",
        conception: ["Principe : une chatière du commerce à battant libre, et deux petits servomoteurs qui poussent chacun un pion devant le bas du battant. Pion côté intérieur : le battant ne peut plus s'ouvrir vers l'intérieur → ENTRÉE bloquée. Pion côté extérieur : SORTIE bloquée. Les quatre combinaisons donnent les modes Libre, Fermée, Entrée seule, Sortie seule.",
          "Mode Auto : couvre-feu (par défaut sortie interdite de 20 h 00 à 7 h 30), l'entrée reste toujours possible : un chat dehors à la tombée de la nuit peut rentrer, il ne ressortira que le matin.",
          esp ? "Deux capteurs optiques (TCRT5000) collés de chaque côté du cadre voient de quel côté le battant s'ouvre : l'ESP32 sait si le chat est entré ou sorti, tient un journal des 30 derniers passages et affiche « dedans / dehors » sur la page web http://chatiere.local." : "L'horloge DS3231 à pile garde l'heure même sans courant ; le mode choisi au bouton est gardé en mémoire.",
          pro ? "Puce FDX-B : c'est la puce d'identification que le vétérinaire a implantée sous la peau du chat, entre les omoplates (norme ISO 11784/11785, obligatoire pour les chats en France). Elle n'a pas de pile : le lecteur l'alimente par sa bobine à 134,2 kHz et lit son numéro à 15 chiffres, le même que sur la carte I-CAD du chat (les 3 premiers chiffres donnent le pays : 250 pour la France). Portée : 5 à 10 cm." : "",
          pro ? "Lecteur WL-134 : sa bobine entoure le tunnel côté extérieur. Entrée verrouillée par défaut ; elle s'ouvre 8 s quand une puce enregistrée passe (4 chats maxi). Le chat du voisin reste dehors. Le programme vérifie chaque trame du lecteur (somme de contrôle) : une lecture abîmée n'ouvre jamais. Notification sur le téléphone (appli ntfy) à chaque passage." : "",
          pro ? "Enregistrer un chat (une fois) : sur la page de la chatière, « Enregistrer sa puce » puis présenter le chat au lecteur dans les 60 s ; ou taper le numéro à 15 chiffres de sa carte I-CAD ; ou, sans téléphone, appui long (4 s) sur le bouton, le voyant clignote vite, présenter le chat. La page montre la dernière puce lue, même inconnue : pratique pour vérifier que le lecteur voit bien la puce." : "",
          "Servos mis au repos après chaque mouvement : pas de bourdonnement qui effraie le chat, pas de chauffe."].filter(Boolean),
        montage: ["Poser la chatière selon sa notice (gabarit de découpe), battant libre.", "Coller (époxy) un guide de chaque côté du cadre, sous le battant ; y glisser les pions inox. Le palonnier du servo pousse le pion par une biellette (corde à piano 1 mm).", "Régler ANGLE_OUVERT / ANGLE_FERME (ou US_OUVERT / US_FERME) : pion bien sorti devant le battant en « fermé », complètement rentré en « ouvert ».", esp ? "Capteurs de battant : TCRT5000 collés en haut du cadre, de chaque côté, face au battant ; régler leur potentiomètre pour que la LED s'allume quand le battant s'écarte de 2 cm." : "Régler l'heure : elle est prise au téléversement si la pile de l'horloge est neuve.", "Câbler, téléverser" + (esp ? " (Wi-Fi en haut du programme)" : "") + ", essayer chaque mode à la main avant de laisser le chat."].concat(pro ? ["Lecteur de puce : avant de le relier à la carte, l'alimenter seul (5 V) et mesurer au multimètre sa sortie TX par rapport au GND : 3,3 V ou moins, la relier directement à GPIO 16 ; 5 V, passer par un pont diviseur (10 kΩ de TX vers GPIO 16, 20 kΩ de GPIO 16 vers GND), sinon l'entrée de l'ESP32 s'abîme.",
          "Bobine du lecteur : enroulée autour du tunnel extérieur (ou collée sur le cadre), à 10 cm au plus du passage du cou du chat, loin des pièces métalliques (servos, vis) qui réduisent la portée.",
          "Enregistrer la puce de chaque chat (une fois par chat, 4 au plus) : sur le téléphone, page http://chatiere.local › « Chats autorisés à entrer » › taper son nom › « Enregistrer sa puce » ; dans les 60 s, approcher sa nuque (la puce est entre les omoplates) à 2 à 5 cm de la bobine : « puce enregistrée » s'affiche avec son numéro à 15 chiffres, à comparer avec sa carte I-CAD. Autres façons : taper ce numéro dans « Ou taper le numéro de sa puce », ou appui long (4 s) sur le bouton, puis présenter le chat (le voyant clignote vite)."] : []),
        essais: [["Mode Fermée", "le battant ne s'ouvre dans aucun sens"], ["Mode Entrée seule", "on pousse de l'extérieur : ça s'ouvre ; de l'intérieur : bloqué"], ["Couvre-feu (régler l'heure de début 2 min plus tard)", "la sortie se verrouille à l'heure"]].concat(esp ? [["Pousser le battant de l'extérieur", "« entrée » dans le journal, « DEDANS »"]] : []).concat(pro ? [["Approcher la nuque du chat de la bobine, sans rien enregistrer", "« Dernière puce lue : 250 … » sur la page : le lecteur voit la puce"], ["Chat enregistré qui pousse le battant de l'extérieur", "l'entrée s'ouvre 8 s, « … est rentré » dans le journal, notification"], ["Faire passer un chat non enregistré (ou une puce inconnue)", "entrée refusée, « chat inconnu refusé (puce 250 …) » dans le journal"]] : []),
        chaine: () => [[{ t: "Bloc USB 5 V 2 A", c: "#f08c00" }, { t: esp ? "ESP32" : "Nano + horloge", c: "#1c7ed6" }, { t: "2 servos (verrous)\n" + (esp ? "+ capteurs" : ""), c: "#1c7ed6" }]],
        alertes: ["Toujours vérifier que le chat peut rentrer : le mode Auto laisse l'entrée ouverte ; ne laisser « Fermée » ou « Sortie seule » que quand le chat est à l'intérieur.", "En cas de départ, de panne ou de coupure prolongée : mode « Libre » (ou chatière en position manuelle ouverte)."] };
    },
  };

  const CODE_LAMPE = String.raw`// Lampe d'extérieur solaire à détection — Atelier Créateur (Oodadou)
// Panneau + régulateur + batterie 12 V. La nuit (photorésistance), veilleuse faible pendant quelques heures,
// pleine puissance au passage (détecteur PIR), puis retour en douceur. Économie quand la batterie baisse.
#define WEB 0                                      // 1 = ESP32 : page web, passages de la nuit, notification
#if WEB
#include <WiFi.h>
#include <WebServer.h>
#include <ESPmDNS.h>
#include <HTTPClient.h>
const char* WIFI_SSID = "NOM_DE_TON_WIFI";
const char* WIFI_PASS = "MOT_DE_PASSE_WIFI";
const char* NTFY_SUJET = "lampe-jardin-b2n6";
bool NOTIF_PASSAGE = false;                        // true : notification à chaque passage la nuit
const int PIN_PIR = 27, PIN_LDR = 34, PIN_VBAT = 35, PIN_LED = 25;
const float VBAT_K = (100.0 + 22.0) / 22.0;        // pont 100 k / 22 k
WebServer web(80);
#else
const int PIN_PIR = 2, PIN_LDR = A1, PIN_VBAT = A0, PIN_LED = 9;
const float VBAT_K = (100.0 + 6.8) / 6.8;          // pont 100 k / 6,8 k, référence interne 1,1 V
#endif
float CAL = 1.000;                                 // à ajuster : tension multimètre / tension affichée
int SEUIL_NUIT = 300, SEUIL_JOUR = 450;            // lecture de la photorésistance (0 à 1023 ; ESP32 : divisé par 4)
unsigned long DUREE_MS = 60000;                    // pleine puissance 1 min après le dernier mouvement
int VEILLE_PC = 10, VEILLE_H = 4;                  // veilleuse à 10 % pendant 4 h après la tombée de la nuit (0 = pas de veilleuse)
float V_ECO = 12.2, V_COUPE = 11.8, V_REPRISE = 12.6;   // batterie plomb AGM (LiFePO4 : 12,8 / 12,0 / 13,0)
bool nuit = false, coupe = false; unsigned long tNuit = 0, tMouv = 0; int niveau = 0, passages = 0; float vbat = 12.6;
void sortie(int pc) {   // 0 à 100 %
#if WEB
  ledcWrite(PIN_LED, pc * 255 / 100);
#else
  analogWrite(PIN_LED, pc * 255 / 100);
#endif
}
float lireV() { long s = 0; for (int i = 0; i < 16; i++) s += analogRead(PIN_VBAT);
#if WEB
  return analogReadMilliVolts(PIN_VBAT) / 1000.0 * VBAT_K * CAL;
#else
  return s / 16.0 * 1.1 / 1023.0 * VBAT_K * CAL;
#endif
}
#if WEB
void ntfy(const String& ti, const String& m) { if (WiFi.status() != WL_CONNECTED) return; HTTPClient h; h.begin((String("http://ntfy.sh/") + NTFY_SUJET).c_str()); h.addHeader("Title", ti); h.POST(m); h.end(); }
#endif
void setup() {
  Serial.begin(115200); pinMode(PIN_PIR, INPUT);
#if WEB
  ledcAttach(PIN_LED, 1000, 8); analogSetAttenuation(ADC_11db);
  WiFi.mode(WIFI_STA); WiFi.setHostname("lampe"); WiFi.begin(WIFI_SSID, WIFI_PASS); for (int i = 0; i < 40 && WiFi.status() != WL_CONNECTED; i++) delay(250);
  WiFi.setSleep(true); MDNS.begin("lampe");
  web.on("/", []() { web.send(200, "text/html; charset=utf-8", "<!doctype html><meta charset=utf-8><meta name=viewport content='width=device-width'><meta http-equiv=refresh content=10><body style='font-family:sans-serif;padding:10px'><h2>Lampe du jardin</h2><p>" + String(nuit ? "Nuit" : "Jour") + " · lumière " + String(niveau) + " %</p><p>Batterie : <b>" + String(vbat, 2) + " V</b>" + String(coupe ? " (coupée : batterie faible)" : vbat < V_ECO ? " (économie)" : "") + "</p><p>Passages cette nuit : <b>" + String(passages) + "</b></p><p><a href=/notif>" + String(NOTIF_PASSAGE ? "Couper" : "Activer") + " la notification de passage</a></p></body>"); });
  web.on("/notif", []() { NOTIF_PASSAGE = !NOTIF_PASSAGE; web.sendHeader("Location", "/"); web.send(303); });
  web.begin();
#else
  pinMode(PIN_LED, OUTPUT); analogReference(INTERNAL);
#endif
}
void loop() {
#if WEB
  web.handleClient(); int ldr = analogRead(PIN_LDR) / 4;
#else
  int ldr = analogRead(PIN_LDR);
#endif
  unsigned long t = millis();
  static unsigned long tC = 0, tSombre = 0, tClair = 0;
  if (t - tC > 2000) { tC = t; vbat = lireV();
    if (!coupe && vbat < V_COUPE) coupe = true; if (coupe && vbat > V_REPRISE) coupe = false;
    if (ldr < SEUIL_NUIT) { tClair = 0; if (!tSombre) tSombre = t; if (!nuit && t - tSombre > 120000UL) { nuit = true; tNuit = t; passages = 0; } }      // 2 min de nuit confirmée
    else if (ldr > SEUIL_JOUR) { tSombre = 0; if (!tClair) tClair = t; if (nuit && t - tClair > 120000UL) nuit = false; } }
  if (digitalRead(PIN_PIR) == HIGH) { if (nuit && t - tMouv > DUREE_MS) { passages++;
#if WEB
      if (NOTIF_PASSAGE) ntfy("Passage dans le jardin", "Mouvement detecte a la lampe.");
#endif
    } tMouv = t; }
  int cible = 0;
  if (nuit && !coupe) { bool mouv = tMouv && t - tMouv < DUREE_MS; int maxi = vbat < V_ECO ? 50 : 100;
    cible = mouv ? maxi : (vbat >= V_ECO && t - tNuit < (unsigned long)VEILLE_H * 3600000UL ? VEILLE_PC : 0); }
  static unsigned long tF = 0; if (t - tF > 15) { tF = t; if (niveau < cible) niveau = min(cible, niveau + (cible - niveau > 20 ? 5 : 1)); else if (niveau > cible) niveau--; sortie(niveau); }   // allumage rapide, extinction douce
}
`;
  KITS.e_lampe_solaire = {
    params: [
      { id: "niveau", label: "Niveau", type: "sel", def: "base", options: [["base", "Base — Nano : crépusculaire, détection, veilleuse, protection batterie"], ["confort", "Confort — ESP32 : + page web, passages de la nuit, notification"]] },
      { id: "wLed", label: "Puissance du projecteur", unit: "W", type: "num", def: 10, min: 3, max: 30 },
      { id: "pass", label: "Passages par nuit (estimation)", type: "num", def: 10, min: 1, max: 60 },
      { id: "veille", label: "Veilleuse en début de nuit", unit: "%", type: "num", def: 10, min: 0, max: 30 },
      { id: "auto", label: "Jours d'autonomie sans soleil", type: "num", def: 3, min: 1, max: 7 },
      { id: "bat", label: "Batterie", type: "sel", def: "agm", options: [["agm", "Plomb AGM 12 V (supporte le gel)"], ["lfp", "LiFePO4 12 V (plus légère, ne pas charger sous 0 °C)"]] },
      { id: "dL", label: "Câble boîtier → projecteur et détecteur", unit: "m", type: "num", def: 3, min: 0.5, max: 15, step: 0.5 },
    ],
    niveaux: [["base", "Base"], ["confort", "Confort"]],
    compare: [["Carte", "Arduino Nano", "ESP32 basse consommation"], ["Lumière", "veilleuse en début de nuit, pleine puissance au passage, extinction douce", "idem"], ["Batterie", "économie (50 %) puis coupure si elle faiblit", "idem + tension sur la page web"], ["Suivi", "—", "page web, nombre de passages, notification de passage (option)"]],
    evolution: "Même boîtier, mêmes capteurs : l'ESP32 remplace le Nano (consommation un peu plus forte, batterie calculée en conséquence).",
    build(p) {
      const esp = p.niveau === "confort", lfp = p.bat === "lfp", blocs = [], fils = [], runs = [], extra = [];
      const whLed = p.wLed * (p.pass * 1 / 60) + p.wLed * p.veille / 100 * 4, whElec = (esp ? 0.35 : 0.15) * 24, wh = whLed + whElec;
      const ah = wh * p.auto / 12 / (lfp ? 0.8 : 0.5), ahStd = [7, 9, 12, 18, 26, 40, 55].find((x) => x >= ah) || 70, wc = wh / (1.0 * 0.65), wcStd = [10, 20, 30, 50, 80, 100].find((x) => x >= wc) || 120;
      blocs.push({ id: "mcu", k: esp ? "esp32lp" : "nano", side: "M", titre: esp ? "ESP32 basse consommation" : "Arduino Nano", pins: [["5V / VIN", "+5V"], ["GND", "GND"]].concat(esp ? [["3V3 (sortie)", "3V3"]] : []) });
      blocs.push({ id: "pir", k: "pir", side: "L", titre: "Détecteur PIR (sous le projecteur)", pins: [["VCC", "+5V"], ["GND", "GND"], ["OUT", null]] }); fils.push({ a: "pir.OUT", b: "mcu." + (esp ? "GPIO 27" : "D2"), t: "ON", lab: esp ? "sortie 3,3 V" : "" });
      blocs.push({ id: "ldr", k: "ldr", side: "L", titre: "Photorésistance (crépusculaire, 10 kΩ vers GND)", pins: [["patte 1", esp ? "3V3" : "+5V"], ["patte 2", null]] }); fils.push({ a: "ldr.patte 2", b: "mcu." + (esp ? "GPIO 34" : "A1"), t: "AN" });
      blocs.push({ id: "vb", titre: "Pont 100 kΩ / " + (esp ? "22" : "6,8") + " kΩ + 100 nF (tension batterie)", side: "L", pins: [["haut ← + batterie (fusible 1 A)", null], ["bas", "GND"]] }); fils.push({ a: "vb.haut ← + batterie (fusible 1 A)", b: "mcu." + (esp ? "GPIO 35" : "A0"), t: "AN" });
      blocs.push({ id: "mos", k: "mosfet", side: "R", titre: "MOSFET → projecteur (variation PWM)", pins: [["SIG", null], ["GND (commande)", "GND"], ["V+ ← sortie charge du régulateur", "+12V"], ["OUT → projecteur", null]] }); fils.push({ a: "mos.SIG", b: "mcu." + (esp ? "GPIO 25" : "D9"), t: "PWM" });
      blocs.push({ id: "prj", k: "ledProj", titre: "Projecteur LED 12 V " + p.wLed + " W" });
      blocs.push({ id: "buck", k: "buck", titre: "Convertisseur 12 V → 5 V" });
      extra.push(["Panneau solaire " + wcStd + " Wc 12 V + support incliné (60° l'hiver)", 1, Math.round(15 + wcStd * 0.9), "panneau monocristallin " + wcStd + " W", "magasins solaire, Amazon"], [lfp ? "Batterie LiFePO4 12 V " + ahStd + " Ah avec BMS" : "Batterie AGM 12 V " + ahStd + " Ah", 1, Math.round((lfp ? 6 : 3) * ahStd + 10), lfp ? "LiFePO4 12,8 V " + ahStd + " Ah" : "AGM 12 V " + ahStd + " Ah", "magasins solaire, centres auto"], ["Boîtier étanche IP65 pour batterie + électronique (aéré en bas), presse-étoupes, porte-fusibles", 1, 25, "coffret IP65 250 × 200 × 120", "Würth, magasins de bricolage"], ["Câble extérieur 2 × 1,5 mm² (projecteur) + câble 3 × 0,5 mm² (détecteur, photorésistance), " + p.dL + " m chacun, + fusible 2 A en ligne", 1, Math.round(4 + p.dL * 1.5), "H07RN-F 2 × 1,5 ; câble souple 3 × 0,5", "magasins de bricolage"]);
      runs.push({ a: "Projecteur", court: "projecteur", t: "dc", L: p.dL, I: p.wLed / 12, U: 12, ext: true }, { a: "Détecteur et photorésistance", court: "capteurs", t: "sig", L: p.dL });
      let code = repl(CODE_LAMPE, [["#define WEB 0", "#define WEB " + (esp ? 1 : 0)], ["int VEILLE_PC = 10, VEILLE_H = 4;", "int VEILLE_PC = " + Math.round(p.veille) + ", VEILLE_H = 4;"]]);
      if (lfp) code = repl(code, [["float V_ECO = 12.2, V_COUPE = 11.8, V_REPRISE = 12.6;", "float V_ECO = 12.8, V_COUPE = 12.0, V_REPRISE = 13.0;"]]);
      return { boitier: "meuble", lieu: "dans le boîtier étanche, avec la batterie", plaqueL: 110, autonome: ["Régulateur solaire PWM 10 A avec sortie « charge » et coupure basse tension", 15, "régulateur PWM 10 A 12 V (Victron BlueSolar PWM 12/10 ou équivalent)", "magasins solaire"], bilanAlim: ["Tout en 12 V depuis la sortie « charge » du régulateur ; convertisseur 12 V → 5 V pour la carte. Aucun 230 V."], blocs, fils, runs, extra, w12: 0, code, biblio: [], horsTotal: "",
        conception: ["Énergie par nuit : projecteur " + p.wLed + " W × " + p.pass + " passages d'1 min" + (p.veille ? " + veilleuse " + p.veille + " % pendant 4 h" : "") + " ≈ " + fr(whLed, 1) + " Wh, électronique ≈ " + fr(whElec, 1) + " Wh (" + (esp ? "ESP32 en veille Wi-Fi" : "Nano") + ") → " + fr(wh, 1) + " Wh par jour.",
          "Batterie " + (lfp ? "LiFePO4" : "AGM") + " " + ahStd + " Ah pour " + p.auto + " jours sans soleil (décharge limitée à " + (lfp ? "80" : "50") + " %) ; panneau " + wcStd + " Wc calculé pour décembre (≈ 1 h de plein soleil équivalent par jour), incliné à 60° plein sud.",
          "Nuit détectée par la photorésistance (confirmée 2 min, pas de clignotement au passage d'une voiture) ; au mouvement : pleine puissance en 0,2 s, 1 min après le dernier mouvement, puis extinction douce. Veilleuse " + (p.veille ? p.veille + " % les 4 premières heures" : "désactivée") + ".",
          "Batterie protégée deux fois : le programme passe à 50 % puis coupe (" + (lfp ? "12,8 / 12,0" : "12,2 / 11,8") + " V), et la sortie « charge » du régulateur coupe aussi tout sous sa propre tension basse.",
          esp ? "Page web http://lampe.local : jour / nuit, lumière, tension batterie, passages de la nuit ; notification de passage sur le téléphone (appli ntfy) activable. Le Wi-Fi doit porter jusqu'au jardin." : "Rien à régler sur le téléphone : tout est dans le programme (seuils, durée, veilleuse)."],
        montage: ["Panneau plein sud, incliné à 60°, sans ombre de 10 h à 14 h en hiver.", "Régulateur : TOUJOURS brancher la batterie avant le panneau ; l'électronique et le projecteur sur la sortie « charge » du régulateur.", "Photorésistance à l'abri de la lumière du projecteur (sinon il s'éteint lui-même) : dans un petit tube orienté vers le ciel nord.", "Détecteur PIR sous le projecteur, orienté vers le passage, à 2 m de haut ; régler son potentiomètre de temps au minimum (le programme gère la durée).", "Régler le convertisseur à 5,1 V, téléverser, ajuster CAL (tension au multimètre) puis SEUIL_NUIT à la tombée du jour."],
        essais: [["Tension affichée / multimètre", "écart < 0,05 V après CAL"], ["Couvrir la photorésistance 2 min", "veilleuse allumée (si activée)"], ["Passer devant le détecteur (photorésistance couverte)", "pleine puissance, retour en douceur après 1 min"], ["Alimentation de labo à " + (lfp ? "11,9" : "11,7") + " V à la place de la batterie", "lumière coupée"]],
        chaine: () => [[{ t: "Panneau " + wcStd + " Wc", c: "#e9b400" }, { t: "Régulateur PWM\n10 A", c: "#495057" }, { t: "Batterie 12 V\n" + ahStd + " Ah", c: "#d62828" }, { t: "Sortie charge\nfusible 2 A", c: "#d62828" }, { t: (esp ? "ESP32" : "Nano") + " → MOSFET\nprojecteur", c: "#c2255c" }]],
        alertes: lfp ? ["LiFePO4 : ne se charge pas sous 0 °C ; dehors l'hiver, préférer l'AGM ou une batterie LiFePO4 avec chauffage / coupure de charge au froid."] : [] };
    },
  };

  // 9.53 : réglage et visée du radar (page http://radar.local/reglage) : vitesse et fréquence en direct, courbe des
  // 20 dernières secondes, réglages gardés dans la carte, étalonnage avec une voiture à vitesse connue ; caméra en direct.
  // cam : "pro" (programme Base / Pro : caméra sur la 2e carte si PHOTO), "ici" (Compact : caméra sur la même carte)
  const RADAR_REGLAGE = (cam) => String.raw`// ---------- Réglage et visée : page http://radar.local/reglage ----------
// Vitesse et fréquence en direct, courbe des 20 dernières secondes, réglages gardés dans la carte. Ils l'emportent sur
// ceux du programme, jusqu'au prochain téléversement d'un programme aux valeurs différentes (alors celles du programme gagnent).
float hzKmh = HZ_PAR_KMH, fLive = 0, vLive = 0;
float angleProg, hzProg, vminProg, limProg, photoProg;   // valeurs écrites dans le programme
String baseProg() { return String(angleProg, 1) + ";" + String(hzProg, 2) + ";" + String(vminProg, 1) + ";" + String(limProg, 1) + ";" + String(photoProg, 1); }
void chargeReglages() {
  angleProg = ANGLE_DEG; hzProg = hzKmh; vminProg = V_MIN; limProg = LIMITE; photoProg = SEUIL_PHOTO;
  if (pref.getString("rgbase", "") != baseProg()) return;
  ANGLE_DEG = pref.getFloat("rga", angleProg); hzKmh = pref.getFloat("rgh", hzProg); V_MIN = pref.getFloat("rgm", vminProg); LIMITE = pref.getFloat("rgl", limProg); SEUIL_PHOTO = pref.getFloat("rgs", photoProg);
}
void gardeReglages() { pref.putString("rgbase", baseProg()); pref.putFloat("rga", ANGLE_DEG); pref.putFloat("rgh", hzKmh); pref.putFloat("rgm", V_MIN); pref.putFloat("rgl", LIMITE); pref.putFloat("rgs", SEUIL_PHOTO); }
float argBorne(const char* n, float v, float a, float b) {   // valeur tapée sur la page, gardée seulement si c'est un nombre dans les limites
  if (!web.hasArg(n)) return v; String x = web.arg(n); x.trim(); x.replace(",", "."); if (!x.length() || x[0] < '0' || x[0] > '9') return v; float f = x.toFloat(); return f >= a && f <= b ? f : v;
}
${cam === "pro" ? `#if PHOTO
String camFlux() {   // adresse de la caméra en direct de l'ESP32-CAM (2e carte), cherchée sur le réseau toutes les minutes
  static String u = ""; static unsigned long t = 0; if (t && millis() - t < 60000) return u; t = millis();
  IPAddress ip = MDNS.queryHost("radar-cam", 1500); u = ip == IPAddress(0, 0, 0, 0) ? String("") : "http://" + ip.toString() + ":81/flux"; return u;
}
#endif
` : ""}String pageReglage() {
  String s = "<!doctype html><meta charset=utf-8><meta name=viewport content='width=device-width'><title>Réglage du radar</title><body style='font-family:sans-serif;max-width:660px;margin:auto;padding:10px'><h2>Réglage et visée</h2>";
${cam === "ici" ? `  s += camOk ? "<p>Caméra en direct (3 min, puis <a href=/reglage>relancer</a>) : elle doit voir l'endroit où les véhicules sont les plus rapides.</p><img id=cam alt='caméra en direct' style='width:100%;min-height:120px;background:#222'><script>document.getElementById('cam').src='http://'+location.hostname+':81/flux'</script>" : "<p>Caméra absente (voir le moniteur série).</p>";
` : `#if PHOTO
  { String u = camFlux(); s += u.length() ? "<p>Caméra en direct (carte radar-cam, 3 min, puis <a href=/reglage>relancer</a>) : elle doit voir l'endroit où les véhicules sont les plus rapides.</p><img alt='caméra en direct' src='" + u + "' style='width:100%;min-height:120px;background:#222'>" : "<p>Caméra introuvable sur le réseau : l'ESP32-CAM est-elle allumée et sur le même Wi-Fi (http://radar-cam.local) ?</p>"; }
#endif
`}  s += "<p style='font-size:52px;margin:6px 0'><b id=v>--</b> km/h <span id=f style='font-size:16px;color:#555'></span></p><canvas id=g width=640 height=170 style='width:100%;border:1px solid #ccc'></canvas><p id=e style='font-size:18px'></p>";
  s += "<h3>Viser</h3><ol><li>Agite la main à 1 m devant le radar : la courbe doit bouger (sinon : câblage, ampli, essais de tension).</li><li>Une voiture arrive : la vitesse monte puis retombe. Oriente le boîtier pour que la mesure commence le plus tôt possible (10 à 20 m) et que la courbe soit nette.</li><li>Pointillé gris : en dessous, ignoré ; pointillé rouge : la limite.</li></ol>";
  s += "<h3>Réglages, gardés dans la carte</h3><form action=/regle><p>Angle entre le radar et la route <input name=a size=4 value=" + String(ANGLE_DEG, 0) + "> ° (10 à 20 conseillé)<br>Hertz par km/h <input name=h size=5 value=" + String(hzKmh, 2) + "> (44,7 au départ)<br>Ignorer en dessous de <input name=m size=4 value=" + String(V_MIN, 0) + "> km/h<br>Limite (« RALENTISSEZ ») <input name=l size=4 value=" + String(LIMITE, 0) + "> km/h";
${cam === "ici" ? `  s += "<br>Photo au-delà de <input name=s size=4 value=" + String(SEUIL_PHOTO, 0) + "> km/h";
` : `#if PHOTO
  s += "<br>Photo au-delà de <input name=s size=4 value=" + String(SEUIL_PHOTO, 0) + "> km/h";
#endif
`}  s += "</p><p><button>Enregistrer</button></p></form>";
  s += "<h3>Étalonner avec une voiture</h3><form action=/etalonne><p>Le dernier passage a été mesuré à <b>" + String((int)vAff) + " km/h</b>. Il roulait en vrai (compteur, passager qui regarde) à <input name=r size=4> km/h <button>Corriger</button></p></form>";
  s += "<p><a href=/regle?raz=1>Revenir aux valeurs du programme</a> · <a href=/>Page du radar</a></p>";
  s += "<script>var H=[],c=document.getElementById('g'),x=c.getContext('2d');function d(j){var W=c.width,K=c.height,m=Math.max(j.lim*1.4,20);H.forEach(function(v){if(v>m)m=v});x.clearRect(0,0,W,K);x.lineWidth=1;[[j.vmin,'#888'],[j.lim,'#c33']].forEach(function(l){var y=K-l[0]/m*K;x.strokeStyle=l[1];x.setLineDash([5,4]);x.beginPath();x.moveTo(0,y);x.lineTo(W,y);x.stroke()});x.setLineDash([]);x.strokeStyle='#257de0';x.lineWidth=2;x.beginPath();H.forEach(function(v,i){var X=i*W/99,Y=K-v/m*K;if(i)x.lineTo(X,Y);else x.moveTo(X,Y)});x.stroke()}";
  s += "function t(){fetch('/mesure').then(function(r){return r.json()}).then(function(j){document.getElementById('v').textContent=j.v>=1?Math.round(j.v):'--';document.getElementById('f').textContent=j.f+' Hz';document.getElementById('e').textContent=j.c?'Passage en cours : maxi '+j.m+' km/h':(j.d?'Dernier passage : '+j.d+' km/h':'Rien ne bouge devant le radar');H.push(j.v);if(H.length>100)H.shift();d(j)}).catch(function(){}).then(function(){setTimeout(t,200)})}t()</script></body>";
  return s;
}
`;
  const RADAR_ROUTES = String.raw`  web.on("/reglage", []() { web.send(200, "text/html; charset=utf-8", pageReglage()); });
  web.on("/mesure", []() { int d = millis() - tAff < 60000 ? (int)vAff : 0; web.sendHeader("Cache-Control", "no-store");
    web.send(200, "application/json", "{\"v\":" + String(vLive, 1) + ",\"f\":" + String((int)fLive) + ",\"c\":" + String(enCours ? 1 : 0) + ",\"m\":" + String((int)vMax) + ",\"d\":" + String(d) + ",\"vmin\":" + String(V_MIN, 0) + ",\"lim\":" + String(LIMITE, 0) + "}"); });
  web.on("/regle", []() {
    if (web.hasArg("raz")) { ANGLE_DEG = angleProg; hzKmh = hzProg; V_MIN = vminProg; LIMITE = limProg; SEUIL_PHOTO = photoProg; pref.remove("rgbase"); }
    else { ANGLE_DEG = argBorne("a", ANGLE_DEG, 0, 45); hzKmh = argBorne("h", hzKmh, 10, 100); V_MIN = argBorne("m", V_MIN, 1, 30); LIMITE = argBorne("l", LIMITE, 5, 130); SEUIL_PHOTO = argBorne("s", SEUIL_PHOTO, 5, 200); gardeReglages(); }
    web.sendHeader("Location", "/reglage"); web.send(303); });
  web.on("/etalonne", []() { float r = argBorne("r", 0, 5, 200); if (r > 0 && vAff >= 5) { hzKmh = constrain(hzKmh * vAff / r, 10.0f, 100.0f); gardeReglages(); } web.sendHeader("Location", "/reglage"); web.send(303); });
`;
  // caméra en direct (ESP32-CAM) : images JPEG à la suite sur le port 81 (http://…:81/flux), pour viser
  const CAM_FLUX = String.raw`// ---------- caméra en direct (port 81), pour viser ----------
// Images JPEG à la suite (MJPEG) en 640 × 480, 3 minutes au plus et un seul téléphone à la fois : la carte continue de mesurer.
httpd_handle_t fluxSrv = NULL; volatile bool fluxEnCours = false;
#define FLUX_LIMITE "123456789000000000000987654321"
esp_err_t fluxEnvoie(httpd_req_t* req) {
  if (!camOk || fluxEnCours) { httpd_resp_send_404(req); return ESP_FAIL; }
  fluxEnCours = true; sensor_t* cs = esp_camera_sensor_get(); if (cs) cs->set_framesize(cs, FRAMESIZE_VGA);
  httpd_resp_set_type(req, "multipart/x-mixed-replace;boundary=" FLUX_LIMITE); httpd_resp_set_hdr(req, "Access-Control-Allow-Origin", "*");
  esp_err_t r = ESP_OK; char tete[96]; unsigned long t0 = millis();
  while (r == ESP_OK && millis() - t0 < 180000UL) {
    camera_fb_t* fb = esp_camera_fb_get(); if (!fb) break;
    int n = snprintf(tete, sizeof(tete), "\r\n--" FLUX_LIMITE "\r\nContent-Type: image/jpeg\r\nContent-Length: %u\r\n\r\n", (unsigned)fb->len);
    r = httpd_resp_send_chunk(req, tete, n); if (r == ESP_OK) r = httpd_resp_send_chunk(req, (const char*)fb->buf, fb->len);
    esp_camera_fb_return(fb); delay(30);
  }
  if (cs) cs->set_framesize(cs, FRAMESIZE_UXGA); fluxEnCours = false; return r;
}
void fluxDemarre() {
  httpd_config_t c = HTTPD_DEFAULT_CONFIG(); c.server_port = 81; c.ctrl_port = 32769;
  httpd_uri_t u = { "/flux", HTTP_GET, fluxEnvoie, NULL };
  if (httpd_start(&fluxSrv, &c) == ESP_OK) httpd_register_uri_handler(fluxSrv, &u);
}
`;
  const CODE_RADAR = String.raw`// Radar pédagogique (mesure de vitesse) — Atelier Créateur (Oodadou)
// Radar Doppler 24 GHz CDM324 + ampli : la fréquence du signal est proportionnelle à la vitesse
// (≈ 44,7 Hz par km/h à 24,125 GHz). Écran : vitesse de chaque passage ; page web http://radar.local :
// journal des passages, répartition par tranche de vitesse, export CSV. Option : photo par une ESP32-CAM
// au-delà d'une vitesse (voie privée uniquement, voir la fiche).
#include <WiFi.h>
#include <WebServer.h>
#include <ESPmDNS.h>
#include <HTTPClient.h>
#include <Preferences.h>
#include <Wire.h>
#include <Adafruit_SSD1306.h>
#include <time.h>
#define PHOTO 0                                    // 1 = demande une photo à l'ESP32-CAM au-delà de SEUIL_PHOTO
const char* WIFI_SSID = "NOM_DE_TON_WIFI";
const char* WIFI_PASS = "MOT_DE_PASSE_WIFI";
const char* TZ_INFO = "CET-1CEST,M3.5.0,M10.5.0/3";
const char* CAMERA = "http://radar-cam.local";
const int PIN_RADAR = 27;
const float HZ_PAR_KMH = 44.7;                     // CDM324 à 24,125 GHz
float ANGLE_DEG = 15;                              // angle entre l'axe du radar et la route : la vitesse est corrigée (1 / cos)
float V_MIN = 7, SEUIL_PHOTO = 50, LIMITE = 30;    // km/h : en dessous de V_MIN on ignore (piétons, feuillage)
const int NMAX = 300;
struct Passage { uint32_t quand; uint16_t v; };
Passage P[NMAX]; int nP = 0; volatile unsigned long fronts = 0;
float vMax = 0, vAff = 0; unsigned long tDernier = 0, tAff = 0; bool enCours = false;
uint32_t tranches[8] = {0};                        // 0-10, 10-20 … 70+ (cumul depuis la mise à zéro)
WebServer web(80); Preferences pref; Adafruit_SSD1306 ecran(128, 64, &Wire, -1);
void IRAM_ATTR front() { fronts++; }
float corr() { return 1.0 / cos(ANGLE_DEG * 3.14159 / 180.0); }
String date(uint32_t e) { time_t t = e; struct tm m; localtime_r(&t, &m); char b[20]; snprintf(b, sizeof(b), "%02d/%02d %02d:%02d:%02d", m.tm_mday, m.tm_mon + 1, m.tm_hour, m.tm_min, m.tm_sec); return String(b); }
${RADAR_REGLAGE("pro")}void fin() {   // fin d'un passage : on garde la vitesse maxi mesurée
  int v = (int)(vMax + 0.5); enCours = false; vMax = 0; if (v < V_MIN) return;
  if (nP == NMAX) { memmove(P, P + 1, sizeof(Passage) * (NMAX - 1)); nP--; } P[nP++] = { (uint32_t)time(nullptr), (uint16_t)v };
  tranches[min(7, v / 10)]++; pref.putBytes("tr", tranches, sizeof(tranches)); vAff = v; tAff = millis();
#if PHOTO
  if (v >= SEUIL_PHOTO && WiFi.status() == WL_CONNECTED) { HTTPClient h; h.setTimeout(3000); h.begin(String(CAMERA) + "/photo?v=" + String(v)); h.GET(); h.end(); }
#endif
}
String page() {
  String s = "<!doctype html><meta charset=utf-8><meta name=viewport content='width=device-width'><meta http-equiv=refresh content=10><title>Radar</title><body style='font-family:sans-serif;max-width:560px;margin:auto;padding:10px'><h2>Radar pédagogique</h2>";
  uint32_t tot = 0, trop = 0; for (int i = 0; i < 8; i++) tot += tranches[i]; for (int i = 0; i < nP; i++) if (P[i].v > LIMITE) trop++;
  s += "<p>" + String(tot) + " passages comptés · " + String(nP) + " en mémoire, dont " + String(trop) + " au-dessus de " + String((int)LIMITE) + " km/h</p><table>";
  for (int i = 0; i < 8; i++) { int w = tot ? tranches[i] * 300 / tot : 0; s += "<tr><td>" + String(i * 10) + (i < 7 ? "–" + String(i * 10 + 10) : "+") + " km/h</td><td><div style='background:" + String(i * 10 >= LIMITE ? "#c33" : "#3a7") + ";height:14px;width:" + String(w) + "px'></div></td><td>" + String(tranches[i]) + "</td></tr>"; }
  s += "</table><p><a href=/reglage><b>Réglage et visée</b></a> (vitesse en direct" + String(PHOTO ? ", caméra" : "") + ") · <a href=/csv>Télécharger le journal (CSV)</a> · <a href=/raz onclick=\"return confirm('Remettre les compteurs à zéro ?')\">remise à zéro</a></p><h3>Derniers passages</h3><ul>";
  for (int i = nP - 1; i >= 0 && i >= nP - 30; i--) s += "<li>" + date(P[i].quand) + " — <b>" + String(P[i].v) + " km/h</b></li>";
  return s + "</ul></body>";
}
void setup() {
  Serial.begin(115200); pinMode(PIN_RADAR, INPUT); attachInterrupt(digitalPinToInterrupt(PIN_RADAR), front, RISING);
  ecran.begin(SSD1306_SWITCHCAPVCC, 0x3C); ecran.setTextColor(SSD1306_WHITE);
  pref.begin("radar", false); if (pref.getBytesLength("tr") == sizeof(tranches)) pref.getBytes("tr", tranches, sizeof(tranches)); chargeReglages();
  WiFi.mode(WIFI_STA); WiFi.setHostname("radar"); WiFi.begin(WIFI_SSID, WIFI_PASS); for (int i = 0; i < 40 && WiFi.status() != WL_CONNECTED; i++) delay(250);
  if (WiFi.status() != WL_CONNECTED) { WiFi.mode(WIFI_AP_STA); WiFi.softAP("Radar", "vitesse1234"); WiFi.begin(WIFI_SSID, WIFI_PASS); }
  MDNS.begin("radar"); configTzTime(TZ_INFO, "pool.ntp.org");
  web.on("/", []() { web.send(200, "text/html; charset=utf-8", page()); });
  web.on("/csv", []() { String c = "date;vitesse_kmh\n"; for (int i = 0; i < nP; i++) c += date(P[i].quand) + ";" + String(P[i].v) + "\n"; web.sendHeader("Content-Disposition", "attachment; filename=radar.csv"); web.send(200, "text/csv", c); });
  web.on("/raz", []() { memset(tranches, 0, sizeof(tranches)); nP = 0; pref.putBytes("tr", tranches, sizeof(tranches)); web.sendHeader("Location", "/"); web.send(303); });
${RADAR_ROUTES}  web.begin();
}
void loop() {
  web.handleClient();
  static unsigned long tF = 0; unsigned long t = millis();
  if (t - tF >= 100) {   // fenêtre de 100 ms : fréquence = fronts × 10
    noInterrupts(); unsigned long n = fronts; fronts = 0; interrupts(); tF = t;
    float v = n * 10.0 / hzKmh * corr(); fLive = n * 10.0; vLive = v < 250 ? v : 0;
    if (v >= V_MIN && v < 250) { enCours = true; tDernier = t; if (v > vMax) vMax = v; }
    else if (enCours && t - tDernier > 1000) fin();                // plus rien depuis 1 s : le véhicule est passé
    ecran.clearDisplay(); ecran.setTextSize(4); ecran.setCursor(4, 8);
    int a = enCours ? (int)vMax : (t - tAff < 5000 ? (int)vAff : 0); if (a) ecran.print(a); else ecran.print("--");
    ecran.setTextSize(1); ecran.setCursor(90, 40); ecran.print("km/h"); ecran.setCursor(0, 56); if (a > LIMITE) ecran.print("RALENTISSEZ"); ecran.display();
  }
}
`;
  const CODE_RADAR_CAM = String.raw`// Radar pédagogique — appareil photo ESP32-CAM (niveau Pro) — Atelier Créateur (Oodadou)
// Reçoit http://radar-cam.local/photo?v=57 du radar et enregistre une photo horodatée sur la carte microSD
// (fichier AAAAMMJJ_HHMMSS_57kmh.jpg). Page / : nombre de photos et place libre.
// À n'utiliser que sur une voie privée (chemin, cour, parking privé) : voir la fiche.
#include <WiFi.h>
#include <WebServer.h>
#include <ESPmDNS.h>
#include <time.h>
#include "esp_camera.h"
#include "esp_http_server.h"
#include "FS.h"
#include "SD_MMC.h"
const char* WIFI_SSID = "NOM_DE_TON_WIFI";
const char* WIFI_PASS = "MOT_DE_PASSE_WIFI";
const char* TZ_INFO = "CET-1CEST,M3.5.0,M10.5.0/3";
WebServer web(80); int nPhotos = 0; bool camOk = false;
bool camera() {   // brochage de l'ESP32-CAM AI-Thinker
  camera_config_t c = {}; c.ledc_channel = LEDC_CHANNEL_0; c.ledc_timer = LEDC_TIMER_0;
  c.pin_d0 = 5; c.pin_d1 = 18; c.pin_d2 = 19; c.pin_d3 = 21; c.pin_d4 = 36; c.pin_d5 = 39; c.pin_d6 = 34; c.pin_d7 = 35;
  c.pin_xclk = 0; c.pin_pclk = 22; c.pin_vsync = 25; c.pin_href = 23; c.pin_sccb_sda = 26; c.pin_sccb_scl = 27; c.pin_pwdn = 32; c.pin_reset = -1;
  c.xclk_freq_hz = 20000000; c.pixel_format = PIXFORMAT_JPEG; c.frame_size = FRAMESIZE_UXGA; c.jpeg_quality = 12; c.fb_count = 1;
  if (psramFound()) { c.fb_location = CAMERA_FB_IN_PSRAM; c.fb_count = 2; c.grab_mode = CAMERA_GRAB_LATEST; }   // 2 images d'avance : photo et vidéo plus fraîches
  else { c.fb_location = CAMERA_FB_IN_DRAM; c.frame_size = FRAMESIZE_SVGA; c.grab_mode = CAMERA_GRAB_WHEN_EMPTY; }
  return esp_camera_init(&c) == ESP_OK;
}
void photo() {
  int v = web.arg("v").toInt(); camera_fb_t* fb = esp_camera_fb_get(); if (!fb) { web.send(500, "text/plain", "camera"); return; }
  struct tm m; char nom[48]; if (getLocalTime(&m, 50)) snprintf(nom, sizeof(nom), "/%04d%02d%02d_%02d%02d%02d_%dkmh.jpg", m.tm_year + 1900, m.tm_mon + 1, m.tm_mday, m.tm_hour, m.tm_min, m.tm_sec, v); else snprintf(nom, sizeof(nom), "/photo_%lu_%dkmh.jpg", millis(), v);
  File f = SD_MMC.open(nom, FILE_WRITE); if (f) { f.write(fb->buf, fb->len); f.close(); nPhotos++; }
  esp_camera_fb_return(fb); web.send(200, "text/plain", nom);
}
${CAM_FLUX}void setup() {
  Serial.begin(115200);
  camOk = camera(); if (!camOk) Serial.println("Camera absente"); if (!SD_MMC.begin("/sdcard", true)) Serial.println("Carte microSD absente");
  WiFi.mode(WIFI_STA); WiFi.setHostname("radar-cam"); WiFi.begin(WIFI_SSID, WIFI_PASS); for (int i = 0; i < 40 && WiFi.status() != WL_CONNECTED; i++) delay(250);
  MDNS.begin("radar-cam"); configTzTime(TZ_INFO, "pool.ntp.org");
  web.on("/photo", photo);
  web.on("/", []() { web.send(200, "text/html; charset=utf-8", "<meta charset=utf-8><meta name=viewport content='width=device-width'><p>Appareil photo du radar : " + String(nPhotos) + " photo(s) depuis le démarrage, " + String((uint32_t)((SD_MMC.totalBytes() - SD_MMC.usedBytes()) / 1048576)) + " Mo libres. Les photos se lisent en retirant la carte microSD.</p><p><a href=/reglage>Caméra en direct</a> (pour viser ; aussi sur la page « Réglage et visée » du radar)</p>"); });
  web.on("/reglage", []() { web.send(200, "text/html; charset=utf-8", "<!doctype html><meta charset=utf-8><meta name=viewport content='width=device-width'><title>Caméra du radar</title><body style='font-family:sans-serif;max-width:660px;margin:auto;padding:10px'><h2>Caméra en direct</h2><p>3 min, puis <a href=/reglage>relancer</a>. Elle doit voir l'endroit où les véhicules sont les plus rapides.</p><img id=cam alt='caméra en direct' style='width:100%;min-height:120px;background:#222'><script>document.getElementById('cam').src='http://'+location.hostname+':81/flux'</script></body>"); });
  web.begin();
  if (camOk) fluxDemarre();                        // caméra en direct : http://radar-cam.local:81/flux
}
void loop() { web.handleClient(); }
`;
  // ---------- ampli du radar à câbler soi-même : schéma « CDM324 Amplification Backpack » de limpkin (Mathieu Stephan,
  // rév. A du 09/03/2017, licence CERN OHL v1.2, github.com/limpkin/cdm324_backpack), adapté en traversant pour plaque d'essai :
  // MCP6022 (DIP-8, 10 MHz) au lieu de l'OPA2365, LM393 (collecteur ouvert) + tirage 10 kΩ au 3,3 V au lieu du MAX9031,
  // hystérésis 1 MΩ ajoutée. Deux étages inverseurs de gain 590 k / 4,7 k = 125,5 (84 dB), seuil du comparateur 2,75 V.
  // Implantation imposée sur la plaque (colonnes relatives) : U1 colonnes 4 à 7, U2 colonnes 10 à 13, encoches à droite.
  const AMPLI_HZ_KMH = 2 * 24.125e9 / 299792458 / 3.6;   // 44,71 Hz par km/h
  function ampliRadar(p, sortie) {
    const veh = p.usage !== "pietons", cLP = veh ? "39pF" : "270pF", fLP = 1 / (2 * Math.PI * 590e3 * (veh ? 39e-12 : 270e-12)), vLP = fLP / AMPLI_HZ_KMH;
    const C = (ref, kind, val, a, b, role) => ({ ref, kind, val, a, b, role, circ: true });
    return {
      ics: [{ ref: "U1", nom: "MCP6022", col: 4, pins: ["OUTA", "INA", "INP", "GND", "INP", "INB", "OUTB", "+5V"],
        noms: ["sortie de l'étage 1", "entrée − de l'étage 1", "entrée + de l'étage 1", "masse", "entrée + de l'étage 2", "entrée − de l'étage 2", "sortie de l'étage 2", "alimentation + 5 V"] },
      { ref: "U2", nom: "LM393", col: 10, pins: [sortie, "OUTB", "SEUIL", "GND", "GND", "GND", null, "+5V"],
        noms: ["sortie du comparateur (vers la carte)", "entrée − : signal amplifié", "entrée + : seuil 2,75 V", "masse", "2e comparateur inutilisé : à la masse", "2e comparateur inutilisé : à la masse", "sortie du 2e comparateur : rien", "alimentation + 5 V"] }],
      jonctions: { IF: { col: 0, demi: "h" }, X1: { col: 2, demi: "h" }, VBIAS: { col: 2, demi: "b" }, X2: { col: 8, demi: "b" }, "3V3": { col: 15, demi: "h" } },
      nets: { IF: "point IF (signal du radar)", X1: "point entre C3 et R4", X2: "point entre C8 et R6", VBIAS: "point VBIAS (référence 2,5 V)", INP: "entrées + de l'ampli", INA: "entrée − de l'étage 1", OUTA: "sortie de l'étage 1", INB: "entrée − de l'étage 2", OUTB: "sortie de l'étage 2 (signal amplifié)", SEUIL: "seuil du comparateur (2,75 V)" },
      parts: [
        C("R2", "R", "10k", "+5V", "VBIAS", "Avec R3, fabrique la référence VBIAS = 2,5 V (la moitié du 5 V) : le signal du radar oscille autour de cette tension."),
        C("R3", "R", "10k", "VBIAS", "GND", "Avec R2, fabrique la référence VBIAS = 2,5 V."),
        C("C4", "C", "10uF", "VBIAS", "GND", "Stabilise la référence 2,5 V (VBIAS)."),
        C("R5", "R", "4.7k", "VBIAS", "@U1.5", "Relie les entrées + des deux étages à la référence 2,5 V."),
        C("C3", "C", "10uF", "IF", "X1", "Laisse passer le signal du radar et bloque sa tension continue ; avec R4, coupe en dessous de 3,4 Hz."),
        C("R4", "R", "4.7k", "X1", "@U1.2", "Résistance d'entrée de l'étage 1 : avec R7, fixe son gain (590 k ÷ 4,7 k = 125)."),
        C("R7", "R", "590k", "@U1.2", "@U1.1", "Contre-réaction de l'étage 1 : gain de 125."),
        C("C6", "C", cLP, "@U1.2", "@U1.1", "Filtre passe-bas de l'étage 1 : coupe au-dessus de " + Math.round(fLP) + " Hz, soit environ " + Math.round(vLP) + " km/h."),
        C("C8", "C", "10uF", "@U1.1", "X2", "Liaison vers l'étage 2 (bloque la tension continue)."),
        C("R6", "R", "4.7k", "X2", "@U1.6", "Résistance d'entrée de l'étage 2."),
        C("R8", "R", "590k", "@U1.6", "@U1.7", "Contre-réaction de l'étage 2 : gain de 125, soit 15 760 avec l'étage 1 (84 dB)."),
        C("C7", "C", cLP, "@U1.6", "@U1.7", "Filtre passe-bas de l'étage 2 (même coupure que C6)."),
        C("R9", "R", "8.2k", "+5V", "@U2.3", "Avec R10, fixe le seuil du comparateur à 2,75 V, 0,25 V au-dessus du repos."),
        C("R10", "R", "10k", "@U2.3", "GND", "Avec R9, fixe le seuil du comparateur."),
        C("R13", "R", "1M", "@U2.1", "@U2.3", "Hystérésis (environ 14 mV) : évite que la sortie tremble au passage du seuil."),
        C("R12", "R", "10k", "@U2.1", "3V3", "Tire la sortie du comparateur au 3,3 V de la carte, jamais au 5 V : les broches de l'ESP32 n'acceptent pas plus de 3,3 V."),
        C("C5", "C", "10uF", "@U1.8", "GND", "Découplage de l'alimentation du MCP6022, au plus près de sa patte 8."),
        C("C9", "C", "10uF", "@U1.8", "GND", "Deuxième découplage du MCP6022."),
        C("C11", "C", "10uF", "@U2.8", "GND", "Découplage du comparateur LM393."),
        C("C1", "C", "10uF", "+5V", "GND", "Réserve d'énergie à l'arrivée du 5 V."),
        C("C2", "C", "10uF", "+5V", "GND", "Découplage du radar CDM324."),
      ] };
  }
  // composants de l'ampli : [désignation, qté, prix u. Mouser € HT, référence, réf. Mouser, qté Mouser, code Farnell, qté Farnell] (relevé du 14/12/2026)
  function ampliNomenclature(veh) {
    return [["Ampli-op double MCP6022-I/P, DIP-8, 10 MHz (U1)", 1, 1.67, "Microchip MCP6022-I/P · Mouser 579-MCP6022IP · Farnell 9758640", "579-MCP6022IP", 1, "9758640", 1],
      ["Comparateur double LM393P, DIP-8 (U2)", 1, 0.471, "Texas Instruments LM393P · Mouser 595-LM393P · Farnell 3118474 (par 5)", "595-LM393P", 1, "3118474", 5],
      ["Résistances 4,7 kΩ 1 % axiales (R4, R5, R6)", 3, 0.206, "Vishay MRS25000C4701FCT00 · Mouser 594-MRS25000C4701FCT · Farnell 9468692 (par 10)", "594-MRS25000C4701FCT", 3, "9468692", 10],
      ["Résistances 590 kΩ 1 % axiales (R7, R8)", 2, 0.101, "KOA MF1/4DCT52R5903F · Mouser 660-MF1/4DCT52R5903F · Farnell 3541449 (par 10)", "660-MF1/4DCT52R5903F", 2, "3541449", 10],
      ["Résistances 10 kΩ 1 % axiales (R2, R3, R10, R12)", 4, 0.251, "Vishay MRS25000C1002FCT00 · Mouser 594-MRS25000C1002FCT · Farnell 9463976 (par 10)", "594-MRS25000C1002FCT", 4, "9463976", 10],
      ["Résistance 8,2 kΩ 1 % axiale (R9)", 1, 0.213, "Vishay MRS25000C8201FCT00 · Mouser 594-MRS25000C8201FCT · Farnell 9470441 (par 10)", "594-MRS25000C8201FCT", 1, "9470441", 10],
      ["Résistance 1 MΩ 1 % axiale (R13)", 1, 0.249, "Vishay MRS25000C1004FCT00 · Mouser 594-MRS25000C1004FCT · Farnell 9465499 (par 10)", "594-MRS25000C1004FCT", 1, "9465499", 10],
      veh ? ["Condensateurs 39 pF C0G 50 V, radial 2,5 mm (C6, C7)", 2, 0.25, "TDK FG18C0G1H390JNT06 · Mouser 810-FG18C0G1H390JNT6", "810-FG18C0G1H390JNT6", 2, null, 0]
        : ["Condensateurs 270 pF C0G 50 V, radial 2,5 mm (C6, C7)", 2, 0.204, "TDK FG18C0G1H271JNT00 · Mouser 810-FG18C0G1H271JNT0 · Farnell 3618999", "810-FG18C0G1H271JNT0", 2, "3618999", 2],
      ["Condensateurs céramique 10 µF X7R 25 V, radial 2,5 mm (C1 à C5, C8, C9, C11)", 8, 0.346, "TDK FG16X7R1E106KRT06 · Mouser 810-FG16X7R1E106KRT6 (par 10 : moins cher que 8) · Farnell 3416640 (par 5)", "810-FG16X7R1E106KRT6", 10, "3416640", 10]];
  }
  // 9.57 : carte d'ampli CMS (montée par JLCPCB) : même schéma que ampliRadar, sortie « SORTIE » vers la barrette J2.
  // J1 : le radar s'y enfiche, dans l'ordre de ses pattes (CDM324 = IPM-165 : 1 VCC, 2 IF, 3 GND, pas de 2,54 mm).
  const CDM324_BROCHES = [["VCC", "+5V"], ["IF", "IF"], ["GND", "GND"]];
  const AMPLI_CMS_J2 = [["5V", "+5V"], ["GND", "GND"], ["3V3", "3V3"], ["SORTIE", "SORTIE"]];
  function ampliRadarCms(usage) { return { circuit: ampliRadar({ usage: usage || "vehicules" }, "SORTIE"), j1: CDM324_BROCHES, j2: AMPLI_CMS_J2 }; }
  const CODE_RADAR_CAM1 = String.raw`// Radar pédagogique, une seule carte : ESP32-CAM (mesure + photo) — Atelier Créateur (Oodadou)
// Radar Doppler 24 GHz CDM324 + ampli MCP6022 et comparateur LM393 (schéma limpkin) : la sortie du comparateur arrive sur
// GPIO 13 (tirage 10 kΩ au 3,3 V). La fréquence des impulsions donne la vitesse : ≈ 44,7 Hz par km/h à 24,125 GHz.
// Page web http://radar.local : passages, répartition par tranche de vitesse, export CSV, dernière photo.
// Photo sur la carte microSD au-delà d'une vitesse (carte en mode 1 bit : GPIO 13 reste libre). Voie privée uniquement.
#include <WiFi.h>
#include <WebServer.h>
#include <ESPmDNS.h>
#include <Preferences.h>
#include <time.h>
#include "esp_camera.h"
#include "esp_http_server.h"
#include "FS.h"
#include "SD_MMC.h"
const char* WIFI_SSID = "NOM_DE_TON_WIFI";
const char* WIFI_PASS = "MOT_DE_PASSE_WIFI";
const char* TZ_INFO = "CET-1CEST,M3.5.0,M10.5.0/3";
const int PIN_RADAR = 13;                          // sortie du LM393 ; jamais GPIO 12 (lue au démarrage)
const float HZ_PAR_KMH = 44.7;                     // CDM324 à 24,125 GHz
float ANGLE_DEG = 15;                              // angle entre l'axe du radar et la route : la vitesse est corrigée (1 / cos)
float V_MIN = 7, SEUIL_PHOTO = 50, LIMITE = 30;    // km/h : en dessous de V_MIN on ignore (feuillage, chats)
const float V_MAX_AMPLI = 155;                     // au-delà, l'ampli coupe (condensateurs C6 et C7)
const int NMAX = 300;
struct Passage { uint32_t quand; uint16_t v; };
Passage P[NMAX]; int nP = 0; volatile unsigned long fronts = 0;
float vMax = 0, vAff = 0; unsigned long tDernier = 0, tAff = 0; bool enCours = false;
bool camOk = false, sdOk = false; int nPhotos = 0; String dernierePhoto = "";
uint32_t tranches[8] = {0};                        // 0-10, 10-20 … 70+ (cumul depuis la mise à zéro)
WebServer web(80); Preferences pref;
void IRAM_ATTR front() { fronts++; }
float corr() { return 1.0 / cos(ANGLE_DEG * 3.14159 / 180.0); }
String date(uint32_t e) { time_t t = e; struct tm m; localtime_r(&t, &m); char b[20]; snprintf(b, sizeof(b), "%02d/%02d %02d:%02d:%02d", m.tm_mday, m.tm_mon + 1, m.tm_hour, m.tm_min, m.tm_sec); return String(b); }
bool camera() {   // brochage de l'ESP32-CAM AI-Thinker
  camera_config_t c = {}; c.ledc_channel = LEDC_CHANNEL_0; c.ledc_timer = LEDC_TIMER_0;
  c.pin_d0 = 5; c.pin_d1 = 18; c.pin_d2 = 19; c.pin_d3 = 21; c.pin_d4 = 36; c.pin_d5 = 39; c.pin_d6 = 34; c.pin_d7 = 35;
  c.pin_xclk = 0; c.pin_pclk = 22; c.pin_vsync = 25; c.pin_href = 23; c.pin_sccb_sda = 26; c.pin_sccb_scl = 27; c.pin_pwdn = 32; c.pin_reset = -1;
  c.xclk_freq_hz = 20000000; c.pixel_format = PIXFORMAT_JPEG; c.frame_size = FRAMESIZE_UXGA; c.jpeg_quality = 12; c.fb_count = 1;
  if (psramFound()) { c.fb_location = CAMERA_FB_IN_PSRAM; c.fb_count = 2; c.grab_mode = CAMERA_GRAB_LATEST; }   // 2 images d'avance : photo et vidéo plus fraîches
  else { c.fb_location = CAMERA_FB_IN_DRAM; c.frame_size = FRAMESIZE_SVGA; c.grab_mode = CAMERA_GRAB_WHEN_EMPTY; }
  return esp_camera_init(&c) == ESP_OK;
}
void photo(int v) {   // photo horodatée, vitesse dans le nom du fichier
  if (!camOk || !sdOk) return;
  camera_fb_t* fb = esp_camera_fb_get(); if (!fb) return;
  struct tm m; char nom[48]; if (getLocalTime(&m, 50)) snprintf(nom, sizeof(nom), "/%04d%02d%02d_%02d%02d%02d_%dkmh.jpg", m.tm_year + 1900, m.tm_mon + 1, m.tm_mday, m.tm_hour, m.tm_min, m.tm_sec, v); else snprintf(nom, sizeof(nom), "/photo_%lu_%dkmh.jpg", millis(), v);
  File f = SD_MMC.open(nom, FILE_WRITE); if (f) { f.write(fb->buf, fb->len); f.close(); nPhotos++; dernierePhoto = nom; }
  esp_camera_fb_return(fb);
}
${CAM_FLUX}${RADAR_REGLAGE("ici")}void fin() {   // fin d'un passage : on garde la vitesse maxi mesurée
  int v = (int)(vMax + 0.5); enCours = false; vMax = 0; if (v < V_MIN) return;
  if (nP == NMAX) { memmove(P, P + 1, sizeof(Passage) * (NMAX - 1)); nP--; } P[nP++] = { (uint32_t)time(nullptr), (uint16_t)v };
  tranches[min(7, v / 10)]++; pref.putBytes("tr", tranches, sizeof(tranches)); vAff = v; tAff = millis();
  Serial.print("Passage : "); Serial.print(v); Serial.println(" km/h");
  if (v >= SEUIL_PHOTO) photo(v);
}
String page() {
  String s = "<!doctype html><meta charset=utf-8><meta name=viewport content='width=device-width'><meta http-equiv=refresh content=10><title>Radar</title><body style='font-family:sans-serif;max-width:560px;margin:auto;padding:10px'><h2>Radar pédagogique</h2>";
  uint32_t tot = 0, trop = 0; for (int i = 0; i < 8; i++) tot += tranches[i]; for (int i = 0; i < nP; i++) if (P[i].v > LIMITE) trop++;
  int a = enCours ? (int)vMax : (millis() - tAff < 5000 ? (int)vAff : 0);
  s += "<p style='font-size:40px;margin:6px 0'><b>" + String(a ? String(a) : String("--")) + "</b> km/h" + String(a > LIMITE ? " <span style='color:#c33'>RALENTISSEZ</span>" : "") + "</p>";
  s += "<p>" + String(tot) + " passages comptés · " + String(nP) + " en mémoire, dont " + String(trop) + " au-dessus de " + String((int)LIMITE) + " km/h</p><table>";
  for (int i = 0; i < 8; i++) { int w = tot ? tranches[i] * 300 / tot : 0; s += "<tr><td>" + String(i * 10) + (i < 7 ? "–" + String(i * 10 + 10) : "+") + " km/h</td><td><div style='background:" + String(i * 10 >= LIMITE ? "#c33" : "#3a7") + ";height:14px;width:" + String(w) + "px'></div></td><td>" + String(tranches[i]) + "</td></tr>"; }
  s += "</table><p>Photos : " + String(nPhotos) + String(sdOk ? "" : " (carte microSD absente)") + String(dernierePhoto.length() ? " · <a href=/derniere>dernière photo</a>" : "") + "</p>";
  s += "<p><a href=/reglage><b>Réglage et visée</b></a> (caméra et vitesse en direct) · <a href=/csv>Télécharger le journal (CSV)</a> · <a href=/raz onclick=\"return confirm('Remettre les compteurs à zéro ?')\">remise à zéro</a></p><h3>Derniers passages</h3><ul>";
  for (int i = nP - 1; i >= 0 && i >= nP - 30; i--) s += "<li>" + date(P[i].quand) + " — <b>" + String(P[i].v) + " km/h</b></li>";
  return s + "</ul></body>";
}
void setup() {
  Serial.begin(115200); pinMode(PIN_RADAR, INPUT); attachInterrupt(digitalPinToInterrupt(PIN_RADAR), front, RISING);
  camOk = camera(); if (!camOk) Serial.println("Camera absente");
  sdOk = SD_MMC.begin("/sdcard", true); if (!sdOk) Serial.println("Carte microSD absente");   // mode 1 bit : GPIO 4, 12 et 13 restent libres
  pref.begin("radar", false); if (pref.getBytesLength("tr") == sizeof(tranches)) pref.getBytes("tr", tranches, sizeof(tranches)); chargeReglages();
  WiFi.mode(WIFI_STA); WiFi.setHostname("radar"); WiFi.begin(WIFI_SSID, WIFI_PASS); for (int i = 0; i < 40 && WiFi.status() != WL_CONNECTED; i++) delay(250);
  if (WiFi.status() != WL_CONNECTED) { WiFi.mode(WIFI_AP_STA); WiFi.softAP("Radar", "vitesse1234"); WiFi.begin(WIFI_SSID, WIFI_PASS); Serial.println("Box introuvable : reseau Wi-Fi \"Radar\" (mot de passe vitesse1234), page http://192.168.4.1"); }
  else { Serial.print("Wi-Fi OK, page web : http://"); Serial.println(WiFi.localIP()); }
  MDNS.begin("radar"); configTzTime(TZ_INFO, "pool.ntp.org");
  web.on("/", []() { web.send(200, "text/html; charset=utf-8", page()); });
  web.on("/csv", []() { String c = "date;vitesse_kmh\n"; for (int i = 0; i < nP; i++) c += date(P[i].quand) + ";" + String(P[i].v) + "\n"; web.sendHeader("Content-Disposition", "attachment; filename=radar.csv"); web.send(200, "text/csv", c); });
  web.on("/raz", []() { memset(tranches, 0, sizeof(tranches)); nP = 0; pref.putBytes("tr", tranches, sizeof(tranches)); web.sendHeader("Location", "/"); web.send(303); });
  web.on("/derniere", []() { File f = dernierePhoto.length() ? SD_MMC.open(dernierePhoto) : File(); if (!f) { web.send(404, "text/plain", "pas de photo"); return; } web.streamFile(f, "image/jpeg"); f.close(); });
${RADAR_ROUTES}  web.begin();
  if (camOk) fluxDemarre();                        // caméra en direct : http://radar.local:81/flux (page /reglage)
}
void loop() {
  web.handleClient();
  static unsigned long tF = 0; unsigned long t = millis();
  if (t - tF >= 100) {   // fenêtre de 100 ms : fréquence = fronts × 10
    noInterrupts(); unsigned long n = fronts; fronts = 0; interrupts(); tF = t;
    float v = n * 10.0 / hzKmh * corr(); fLive = n * 10.0; vLive = v < V_MAX_AMPLI * 1.2 ? v : 0;
    if (v >= V_MIN && v < V_MAX_AMPLI * 1.2) { enCours = true; tDernier = t; if (v > vMax) vMax = v; }
    else if (enCours && t - tDernier > 1000) fin();                // plus rien depuis 1 s : le passage est fini
  }
}
`;
  KITS.e_radar_vitesse = {
    params: [
      { id: "niveau", label: "Niveau", type: "sel", def: "base", options: [["base", "Base — ESP32 + radar 24 GHz : écran, journal, statistiques, CSV"], ["pro", "Pro — + photo par une 2e carte ESP32-CAM au-delà d'une vitesse (voie privée)"], ["cam", "Compact — une seule carte ESP32-CAM : mesure + photo sur carte microSD, page web (sans écran)"]] },
      { id: "ampli", label: "Ampli du radar", type: "sel", def: "maison", options: [["maison", "À câbler soi-même : MCP6022 + LM393 (schéma limpkin), ≈ 9 € de composants"], ["cms", "Carte d'ampli CMS montée en usine (JLCPCB), le radar s'enfiche dessus : ≈ 30 € les 2 cartes montées"], ["fait", "Carte ampli toute faite (vendue avec certains radars)"]] },
      { id: "usage", label: "Ce que le radar mesure", type: "sel", def: "vehicules", options: [["vehicules", "Véhicules : jusqu'à ≈ 155 km/h (condensateurs de 39 pF)"], ["pietons", "Piétons, vélos lents : jusqu'à ≈ 22 km/h (270 pF, valeur d'origine)"]] },
      { id: "limite", label: "Limitation affichée", unit: "km/h", type: "num", def: 30, min: 5, max: 90, step: 5 },
      { id: "photo", label: "Photo au-delà de", unit: "km/h", type: "num", def: 50, min: 5, max: 130, step: 5, si: (p) => p.niveau !== "base" },
      { id: "angle", label: "Angle entre le radar et la route", unit: "°", type: "num", def: 15, min: 0, max: 40 },
      { id: "alim", label: "Alimentation", type: "sel", def: "secteur", options: [["secteur", "Bloc USB 5 V (prise extérieure)"], ["batterie", "Batterie USB 20 000 mAh (≈ 1 à 2 jours)"]] },
    ],
    niveaux: [["base", "Base"], ["pro", "Pro"], ["cam", "Compact"]],
    compare: [["Mesure", "radar Doppler 24 GHz, correction de l'angle", "idem", "idem (sortie de l'ampli sur GPIO 13 de l'ESP32-CAM)"], ["Affichage", "écran (vitesse, « RALENTISSEZ »)", "idem", "page web seulement (téléphone)"], ["Journal", "300 derniers passages, répartition par tranche, CSV", "idem", "idem"], ["Photo", "—", "2e carte ESP32-CAM : photo horodatée sur carte microSD au-delà du seuil", "même carte : photo horodatée sur carte microSD au-delà du seuil"]],
    evolution: "Même radar et même ampli pour les trois niveaux (à câbler soi-même ou en carte CMS montée en usine). Compact : une seule carte (ESP32-CAM), moins chère, mais sans écran.",
    build(p) {
      // 9.57 : ampliOod = schéma de l'appli (à câbler « maison » ou carte CMS montée en usine « cms ») ; « fait » = carte achetée toute faite
      const pro = p.niveau === "pro", cam = p.niveau === "cam", fait = p.ampli === "fait", cms = p.ampli === "cms", maison = !fait && !cms, ampliOod = !fait, veh = p.usage !== "pietons", blocs = [], fils = [], runs = [], extra = [];
      const sortie = cam ? "GPIO 13" : "GPIO 27", fLP = 1 / (2 * Math.PI * 590e3 * (veh ? 39e-12 : 270e-12)), vLP = fLP / AMPLI_HZ_KMH;
      if (cam) blocs.push({ id: "mcu", k: "espcam", side: "M", titre: "ESP32-CAM (mesure + photo)", pins: [["5V ← rail 5 V", "+5V"], ["GND", "GND"], ["3V3 (sortie)", "3V3"]] });
      else blocs.push({ id: "mcu", k: "esp32", side: "M", titre: "ESP32 DevKit", pins: [["VIN ← USB 5 V", "+5V"], ["GND", "GND"], ["3V3 (sortie)", "3V3"]] });
      if (maison) {
        blocs.push({ id: "rad", k: "cdm324if", side: "L", titre: "Radar CDM324 (sortie IF)", pins: [["VCC (5 V)", "+5V"], ["GND", "GND"], ["IF (signal vers C3)", null]], nets: { "IF (signal vers C3)": "IF" } });
        blocs.push({ id: "amp", side: "L", titre: "Ampli + comparateur (MCP6022 + LM393)", pins: [["+5V (U1, U2)", "+5V"], ["GND", "GND"], ["IF ← radar", null], ["sortie FOUT (LM393)", null], ["3V3 (tirage R12)", "3V3"]], circuit: ampliRadar(p, "GPIO" + sortie.split(" ")[1]) });
        fils.push({ a: "amp.sortie FOUT (LM393)", b: "mcu." + sortie, t: "ON", lab: "impulsions" });
      } else if (cms) {
        blocs.push({ id: "rad", k: "cdm324cms", side: "L", titre: "Radar CDM324 sur sa carte d'ampli CMS (barrette J2)", pins: [["5V", "+5V"], ["GND", "GND"], ["3V3 (tirage R12)", "3V3"], ["SORTIE (impulsions)", null]] });
        fils.push({ a: "rad.SORTIE (impulsions)", b: "mcu." + sortie, t: "ON", lab: "impulsions" });
      } else { blocs.push({ id: "rad", k: "cdm324", side: "L", titre: "Radar CDM324 + ampli (sortie créneaux 3,3 V)", pins: [["+5V (radar et ampli)", "+5V"], ["GND", "GND"], ["sortie (comparateur, pull-up vers 3V3)", null]] }); fils.push({ a: "rad.sortie (comparateur, pull-up vers 3V3)", b: "mcu." + sortie, t: "ON", lab: "interruption" }); }
      if (!cam) { blocs.push({ id: "ol", k: "oled", side: "R", titre: "Écran OLED (vitesse)", pins: [["VCC", "3V3"], ["GND", "GND"], ["SDA", null], ["SCL", null]] }); fils.push({ a: "ol.SDA", b: "mcu.GPIO 21", t: "I2C" }, { a: "ol.SCL", b: "mcu.GPIO 22", t: "I2C" }); }
      else blocs.push({ id: "usb", side: "R", titre: "Carte MB (sans l'ESP32-CAM) en USB : alimentation 5 V", pins: [["5V", "+5V"], ["GND", "GND"]], prise: true });
      if (pro) blocs.push({ id: "cam", k: "espcam", side: "R", titre: "ESP32-CAM (photo, Wi-Fi, carte microSD)", dehors: true, pins: [["5V", "+5V"], ["GND", "GND"]] });
      extra.push(["Boîtier étanche avec fenêtre plastique (le radar traverse le plastique, PAS le métal ni le verre teinté) + support orientable", 1, 15, "boîtier ABS IP65 150 × 110 × 70, fenêtre polycarbonate", "RS, Conrad"]);
      let commande = null;
      if (maison) {
        const AB = ampliNomenclature(veh);
        AB.forEach((x) => extra.push([x[0], x[1], x[2], x[3], "Mouser (ou Farnell)"]));
        extra.push(["Plaque d'essai sans soudure 830 points + fils Dupont (l'ampli reste monté dessus)", 1, 8, "plaque « MB-102 » + lot de fils mâle-mâle et mâle-femelle", "Gotronic, AZ-Delivery"]);
        commande = { mouser: AB.map((x) => x[4] + "|" + x[5]).join("\n"), farnell: AB.filter((x) => x[6]).map((x) => x[6] + "," + x[7]).join("\n"),
          note: (veh ? "Condensateurs 39 pF : pas de code Farnell relevé, les prendre chez Mouser (810-FG18C0G1H390JNT6). " : "") + "Mouser : environ " + fr(AB.reduce((a, x) => a + x[5] * (x[4] === "810-FG16X7R1E106KRT6" ? 0.346 : x[2]), 0), 2) + " € HT sans le port ; Farnell est plus cher (minimums de 5 ou 10 pièces). Prix relevés le 14/12/2026 : à vérifier au panier." };
      }
      if (cms) {
        extra.push(["Module radar Doppler 24 GHz CDM324 (sortie IF) : s'enfiche sur la barrette J1 de la carte d'ampli", 1, 8.9, "CDM324 (24,125 GHz, 5 V, 30 à 40 mA) : Funduinoshop F23108054 (8,90 € TTC, port 4,90 € pour l'Europe) ; eBay ≈ 9,60 $ + port", "Funduinoshop (Allemagne), eBay"]);
        extra.push(["4 fils Dupont femelle-femelle de 20 à 30 cm (barrette J2 de la carte d'ampli → carte)", 1, 2, "lot de fils Dupont femelle-femelle", "Gotronic, AZ-Delivery"]);
      }
      if (pro || cam) extra.push(["Carte microSD 16 à 32 Go (classe 10), formatée en FAT32", 1, 6, "microSD 32 Go", "magasins"]);
      if (cam) extra.push(["Câble USB-C de données (pour la carte NB ; non fourni par Gotronic)", 1, 4, "câble USB-C 1 m", "magasins"]);
      if (cms) runs.push({ a: "Carte d'ampli → carte (même boîtier)", L: 0.3, ref: "4 fils Dupont femelle-femelle", note: "Le radar est enfiché sur la carte d'ampli : seules les impulsions (0 à 3,3 V) et l'alimentation passent dans les fils, 30 cm ne posent aucun problème." });
      else runs.push({ a: "Radar → ampli (même boîtier)", L: 0.2, ref: "fils 0,22 mm², le plus courts possible", note: "Fils courts et torsadés entre le radar et l'ampli : le signal du radar ne fait que quelques millivolts." });
      const remp = [["float ANGLE_DEG = 15;", "float ANGLE_DEG = " + Math.round(p.angle) + ";"], ["float V_MIN = 7, SEUIL_PHOTO = 50, LIMITE = 30;", "float V_MIN = " + (veh ? 7 : 2) + ", SEUIL_PHOTO = " + Math.round(p.photo) + ", LIMITE = " + Math.round(p.limite) + ";"]];
      const code = cam ? repl(CODE_RADAR_CAM1, remp.concat([["const float V_MAX_AMPLI = 155;", "const float V_MAX_AMPLI = " + (ampliOod ? Math.round(vLP) : 200) + ";"]])) : repl(CODE_RADAR, [["#define PHOTO 0", "#define PHOTO " + (pro ? 1 : 0)]].concat(remp));
      const cosA = Math.cos(p.angle * Math.PI / 180), W = cam ? 1.3 : pro ? 1.6 : 0.9;
      const conc = ["Radar Doppler 24 GHz (CDM324) : l'onde renvoyée par ce qui bouge revient décalée en fréquence, de 44,7 Hz par km/h. L'ampli transforme ce signal en impulsions, " + (cam ? "l'ESP32-CAM" : "l'ESP32") + " les compte sur des fenêtres de 100 ms et garde la vitesse maxi de chaque passage (fin du passage : 1 s sans signal)."];
      if (ampliOod) conc.push("Chaîne du signal : radar (quelques millivolts) → ampli à deux étages MCP6022 (× 15 760, soit 84 dB) → comparateur LM393 (seuil 2,75 V) → impulsions de 0 à 3,3 V sur " + sortie + " → comptage → vitesse = fréquence ÷ 44,7.",
        maison ? "Ampli : schéma libre « CDM324 Amplification Backpack » de limpkin (rév. A 2017, licence CERN OHL v1.2), adapté en composants traversants pour la plaque d'essai : MCP6022 (DIP-8, 10 MHz) à la place de l'OPA2365, LM393 à collecteur ouvert avec tirage de 10 kΩ au 3,3 V (R12) à la place du MAX9031, dont la sortie 5 V est trop haute pour l'ESP32, et 1 MΩ d'hystérésis ajouté (R13)."
          : "Carte d'ampli CMS : schéma libre « CDM324 Amplification Backpack » de limpkin (rév. A 2017, licence CERN OHL v1.2), avec les mêmes adaptations pour l'ESP32 que l'ampli à câbler (MCP6022 à la place de l'OPA2365, LM393 à collecteur ouvert tiré au 3,3 V par R12, hystérésis de 1 MΩ par R13), en composants CMS posés et soudés par JLCPCB : MCP6022 et LM393 en boîtier SOIC-8, résistances et condensateurs 0805. Le radar s'enfiche directement sur la carte (barrette J1) : son signal de quelques millivolts ne parcourt que quelques millimètres avant d'être amplifié, et capte bien moins de parasites que sur une plaque d'essai. Il reste à souder les barrettes J1 et J2 (7 points). Fichiers de commande (Gerber, nomenclature et positions au format JLCPCB, commande pas à pas) : « Câblage d'essai, carte maison, circuit imprimé › Circuit imprimé ».",
        "Calculs : gain de 590 k ÷ 4,7 k = 125,5 par étage ; coupure basse 3,4 Hz (4,7 kΩ et 10 µF) ; coupure haute " + fr(fLP, 0) + " Hz avec " + (veh ? "39" : "270") + " pF (R7, C6), soit environ " + fr(vLP, 0) + " km/h" + (veh ? " : bien pour des véhicules." : " : bien pour des piétons ; pour des véhicules, choisir « Véhicules » (39 pF, ≈ 155 km/h).") + " Seuil : 5 V × 10 ÷ (8,2 + 10) = 2,75 V, 0,25 V au-dessus du repos (VBIAS = 2,5 V, fabriqué par R2 et R3).",
        "Ampli-op : le MCP6022 (10 MHz) garde de la marge jusqu'à 150 km/h ; un LM358 (0,7 MHz) ne suffit que sous 1 kHz (piétons). Les cartes d'ampli vendues avec le radar reprennent souvent le schéma de la fiche technique (LM358 avec un gain de 510 : environ 2 kHz de bande seulement)." + (cms ? " Condensateurs C6 et C7 de la carte CMS : " + (veh ? "39" : "270") + " pF, choisis par la nomenclature déposée chez JLCPCB (une par réglage « Ce que le radar mesure »)." : ""));
      if (maison) conc.push("Options du schéma d'origine laissées de côté sur la plaque d'essai (détail et références dans le classeur Excel, onglet « Nomenclature ampli ») : connecteurs P1 et P2 (utiles sur une carte à pastilles), mesure d'amplitude D1, R11, C10 (" + (cam ? "peu utile ici : les broches libres de l'ESP32-CAM sont sur l'ADC2, qui ne fonctionne pas quand le Wi-Fi marche" : "sortie VOUT, à lire au besoin sur une entrée analogique de l'ADC1, GPIO 32 à 39") + "), coupure du radar Q1 et R1 (MOSFET CMS ; piloté par la carte en 3,3 V, il faut en plus un transistor de commande), perle de ferrite FB1 (sur plaque d'essai, un fil suffit).");
      if (cam) conc.push("Sortie de l'ampli sur GPIO 13 : la carte microSD fonctionne en mode 1 bit, ce qui libère GPIO 4, 12 et 13. Jamais GPIO 12 : elle est lue au démarrage, et à l'état haut l'ESP32 ne démarre pas. Les autres broches libres sont sur l'ADC2, illisible quand le Wi-Fi marche : d'où le comparateur plutôt qu'une mesure analogique.");
      conc.push("Angle : le radar ne mesure que la vitesse dans son axe. Posé à " + Math.round(p.angle) + "° de la route, il lit " + Math.round(cosA * 100) + " % de la vitesse : le programme corrige (× " + fr(1 / cosA, 2) + "). Au-delà de 25°, l'erreur augmente vite : viser 10 à 20°.",
        "Portée utile : 10 à 20 m pour une voiture. Il ne distingue pas le sens de circulation (le CDM324 n'a qu'une voie), et deux véhicules en même temps donnent la vitesse du plus rapide. Le CDM324 (24,125 GHz) respecte la norme ETSI EN 300 440 (bande utilisable en Europe).",
        cam ? "Page web http://radar.local (téléphone sur le même Wi-Fi) : vitesse en direct, « RALENTISSEZ » au-dessus de " + Math.round(p.limite) + " km/h, passages, répartition par tranches de 10 km/h, export CSV, dernière photo." : "Écran : vitesse du passage 5 s, « RALENTISSEZ » au-dessus de " + Math.round(p.limite) + " km/h (radar pédagogique). Page web http://radar.local : nombre de passages, répartition par tranches de 10 km/h, 30 derniers passages, export CSV des 300 derniers (ouvrable dans Excel).",
        pro || cam ? "Photo : au-delà de " + Math.round(p.photo) + " km/h, " + (cam ? "l'ESP32-CAM prend une photo" : "le radar demande une photo à l'ESP32-CAM (Wi-Fi), qui la prend") + " et l'enregistre sur sa carte microSD avec la date, l'heure et la vitesse dans le nom du fichier." : "",
        "Réglage et visée, page http://radar.local/reglage : " + (cam || pro ? "caméra en direct (640 × 480, 3 minutes, un téléphone à la fois) pour cadrer la zone de mesure, " : "") + "vitesse et fréquence du signal en direct, courbe des 20 dernières secondes avec le seuil bas et la limite. Les réglages (angle, hertz par km/h, seuils" + (cam || pro ? ", photo" : "") + ") se changent sur place et restent dans la carte ; « Étalonner avec une voiture » corrige les hertz par km/h d'après une voiture roulant à vitesse connue. Un nouveau téléversement avec d'autres valeurs les remplace.");
      const mont = ["Radar dans le boîtier, derrière la fenêtre en plastique, antennes (face plate dorée) vers la route ; rien de métallique devant.", "Support à 1 m de haut environ, en bord de voie, orienté à 10 à 20° vers ce qui arrive ; régler l'angle dans les réglages du montage (ou plus tard sur la page /reglage, sans retéléverser)."];
      if (maison) mont.push("Ampli : le câbler sur la plaque d'essai avec « 🔌 Câblage pas à pas » (circuits intégrés encoche à droite, résistances et condensateurs repérés R2 à R13 et C1 à C11), puis faire les essais de tension ci-dessous AVANT de brancher la carte.", "Radar : ses trois fils (VCC, IF, GND) au plus court, torsadés : le signal IF ne fait que quelques millivolts.");
      else if (cms) mont.push("Carte d'ampli CMS : la commander chez JLCPCB avec les fichiers de l'appli (« Câblage d'essai, carte maison, circuit imprimé › Circuit imprimé », commande expliquée pas à pas), avec la nomenclature « " + (veh ? "véhicules (39 pF)" : "piétons (270 pF)") + " ». À réception, souder la barrette femelle J1 (3 contacts, pour le radar) et la barrette mâle J2 (4 contacts), côté composants : 7 points de soudure.", "Radar : l'enficher sur J1, antennes (face plate dorée) vers l'extérieur, sa patte VCC sur « VCC » (les pattes du CDM324 sont dans l'ordre VCC, IF, GND, comme J1 ; jamais à l'envers : le 5 V sur IF détruit le radar). Puis faire les essais de tension ci-dessous AVANT de relier la sortie à la carte.");
      else mont.push("Ampli tout fait : régler le gain (potentiomètre) au plus bas qui détecte encore une voiture à 20 m (sinon les arbres qui bougent comptent).");
      if (cam) mont.push("ESP32-CAM : carte microSD formatée en FAT32 dedans ; la programmer sur sa carte MB (ou NB) branchée au PC, puis la retirer de la carte MB et la relier à la plaque par 4 fils Dupont (5V, GND, 3V3, GPIO 13). La carte MB seule, branchée en USB, alimente alors la plaque par ses prises 5V et GND. Pour reprogrammer : remettre l'ESP32-CAM sur sa carte MB.");
      mont.push("Téléverser (Wi-Fi en haut du programme), vérifier l'heure sur la page web.");
      if (pro) mont.push("ESP32-CAM : carte microSD formatée en FAT32, programmée avec son adaptateur USB (ESP32-CAM-MB), même Wi-Fi ; la fixer pour cadrer la zone de mesure.");
      mont.push("Viser et régler sur place : téléphone sur le même Wi-Fi, page http://radar.local/reglage (ou l'adresse affichée au démarrage dans le moniteur série). " + (cam || pro ? "Tourner " + (cam ? "le boîtier" : "la caméra") + " jusqu'à voir, sur la caméra en direct, l'endroit où les véhicules sont les plus rapides. " : "") + "Agiter la main à 1 m du radar : la courbe doit bouger. Puis, une voiture qui arrive : orienter le boîtier pour que la vitesse monte le plus tôt possible (10 à 20 m) et que la courbe soit nette. Enfin « Étalonner avec une voiture » (voir les essais).");
      const ess = [];
      if (maison) ess.push(["Sans le radar ni la carte : multimètre entre le point VBIAS (R2, R3) et GND", "≈ 2,5 V"], ["Patte 3 du LM393 (seuil)", "≈ 2,75 V"], ["Patte 1 du LM393 au repos (sortie)", "3,3 V, jamais 5 V (sinon R12 est au mauvais endroit : à corriger avant de brancher la carte)"]);
      if (cms) ess.push(["Carte d'ampli branchée (5V, GND et 3V3 de J2 reliés, SORTIE pas encore reliée) : multimètre entre TP1 (VBIAS) et GND", "≈ 2,5 V"], ["SORTIE de J2 au repos", "3,3 V, jamais 5 V"], ["TP2 (sortie de l'ampli) en agitant la main à 1 m du radar", "≈ 2,5 V qui bouge (le multimètre hésite) ; immobile : ≈ 2,5 V stable"]);
      ess.push(["Page /reglage, agiter la main devant le radar", "la courbe bouge, quelques km/h et quelques centaines de Hz (ignorés sous " + (veh ? 7 : 2) + " km/h)"]);
      if (cam || pro) ess.push(["Page /reglage, caméra en direct", "image de la route en moins de 5 s ; sinon : Wi-Fi faible (rapprocher la box) ou caméra déjà regardée par un autre téléphone"]);
      if (veh) ess.push(["Voiture à vitesse stable (compteur à 30 km/h, un passager regarde la vitesse)", "28 à 32 km/h ; sinon, page /reglage › « Étalonner avec une voiture » : taper la vitesse du compteur, les hertz par km/h sont corrigés"]); else ess.push(["Marche à pas normal vers le radar", "4 à 6 km/h"]);
      ess.push(["Page web après quelques passages", "journal, tranches, CSV téléchargeable"]);
      if (pro || cam) ess.push(["Passage au-dessus du seuil photo", "photo nommée …_XXkmh.jpg sur la carte microSD"]);
      return { boitier: "meuble", lieu: "dans le boîtier", plaqueL: 120, railsEssai: maison ? "5V" : undefined, commande, classeur: maison, cartesAnnexes: cms ? ["radar_vitesse_ampli_cms"] : undefined,
        autonome: [p.alim === "batterie" ? "Batterie USB 20 000 mAh + câble" : "Bloc USB 5 V 2 A certifié CE + câble USB 3 m (prise extérieure protégée)", p.alim === "batterie" ? 25 : 12, p.alim === "batterie" ? "batterie USB 20 000 mAh" : "chargeur 5 V 2 A", "magasins"],
        bilanAlim: [(cam ? "ESP32-CAM + radar + ampli" : "ESP32 + radar + écran") + " ≈ " + fr(W, 1) + " W" + (pro ? " (ESP32-CAM comprise)" : "") + (p.alim === "batterie" ? " : une batterie USB de 20 000 mAh tient environ " + Math.round(74 / W) + " h." : " : bloc USB sur une prise extérieure protégée.")],
        blocs, fils, runs, extra, w12: 0, code, code2: pro ? CODE_RADAR_CAM : undefined, titre2: pro ? "Programme de l'ESP32-CAM (photo)" : undefined, biblio: cam ? ["carte « AI Thinker ESP32-CAM » (paquet ESP32 d'Espressif), aucune bibliothèque à ajouter"] : ["Adafruit SSD1306 + Adafruit GFX"], biblio2: pro ? ["carte « AI Thinker ESP32-CAM » (paquet ESP32 d'Espressif), aucune bibliothèque à ajouter"] : undefined,
        conception: conc.filter(Boolean), montage: mont, essais: ess,
        chaine: () => [[{ t: p.alim === "batterie" ? "Batterie USB" : "Bloc USB 5 V", c: "#f08c00" }, { t: cam ? "ESP32-CAM\n+ radar + ampli" : "ESP32 + radar\n+ écran", c: "#1c7ed6" }].concat(pro ? [{ t: "ESP32-CAM\n(Wi-Fi)", c: "#1c7ed6" }] : [])],
        alertes: ["Appareil pédagogique, non homologué : ses mesures n'ont aucune valeur pour verbaliser ou prouver un excès de vitesse.", "Voie publique : en France, un particulier n'a pas le droit de filmer ou photographier la voie publique (CNIL), ni d'enregistrer des plaques d'immatriculation. La mesure et l'affichage de la vitesse sans photo sont possibles ; la photo est réservée à une voie privée (chemin, cour, parking privé), avec un panneau d'information. Un radar pédagogique sur la voie publique se pose avec l'accord de la mairie.", "Ne pas placer l'appareil de façon à gêner ou distraire les conducteurs (pas d'éblouissement, pas sur la chaussée)."] };
    },
  };

  const CODE_BAL = String.raw`// Boîte aux lettres connectée — Atelier Créateur (Oodadou)
// L'ESP32 dort (quelques µA) ; il se réveille quand la trappe s'ouvre (courrier déposé) ou quand la porte s'ouvre
// (courrier relevé), envoie une notification sur le téléphone et se rendort. Un accu 18650 tient des mois.
// Tous les jours : niveau de l'accu ; alerte quand il faut le recharger.
#include <WiFi.h>
#include <HTTPClient.h>
const char* WIFI_SSID = "NOM_DE_TON_WIFI";
const char* WIFI_PASS = "MOT_DE_PASSE_WIFI";
const char* NTFY_SUJET = "boite-lettres-k3d9";
const int PIN_TRAPPE = 33, PIN_PORTE = 32, PIN_VBAT = 35;   // contacts vers 3V3, résistance 100 kΩ vers la masse
const float VBAT_K = 2.0;                                   // pont 100 k / 100 k sur l'accu
const float V_RECHARGE = 3.45;
RTC_DATA_ATTR int courrier = 0; RTC_DATA_ATTR int jours = 0;
float vbat() { long s = 0; for (int i = 0; i < 8; i++) s += analogReadMilliVolts(PIN_VBAT); return s / 8.0 / 1000.0 * VBAT_K; }
bool envoie(const String& titre, const String& msg) {
  WiFi.mode(WIFI_STA); WiFi.begin(WIFI_SSID, WIFI_PASS); for (int i = 0; i < 40 && WiFi.status() != WL_CONNECTED; i++) delay(250);
  if (WiFi.status() != WL_CONNECTED) return false;
  HTTPClient h; h.begin((String("http://ntfy.sh/") + NTFY_SUJET).c_str()); h.addHeader("Title", titre); int r = h.POST(msg); h.end(); return r > 0;
}
void setup() {
  esp_sleep_wakeup_cause_t c = esp_sleep_get_wakeup_cause(); float v = vbat(); String pile = " (accu " + String(v, 2) + " V" + String(v < V_RECHARGE ? " : A RECHARGER" : "") + ")";
  if (c == ESP_SLEEP_WAKEUP_EXT1) {
    uint64_t q = esp_sleep_get_ext1_wakeup_status();
    if (q & (1ULL << PIN_TRAPPE)) { courrier++; envoie("Courrier !", "Du courrier vient d'arriver" + String(courrier > 1 ? " (" + String(courrier) + " passages depuis le dernier releve)" : "") + "." + pile); }
    else if (q & (1ULL << PIN_PORTE)) { if (courrier) envoie("Courrier releve", "La boite a ete videe." + pile); courrier = 0; }
    delay(3000);   // attendre que la trappe se referme (pas de rafale de notifications)
  } else if (c == ESP_SLEEP_WAKEUP_TIMER) { jours++; if (v < V_RECHARGE) envoie("Boite aux lettres", "Accu a recharger" + pile); }
  else envoie("Boite aux lettres", "Demarrage" + pile);
  esp_sleep_enable_ext1_wakeup((1ULL << PIN_TRAPPE) | (1ULL << PIN_PORTE), ESP_EXT1_WAKEUP_ANY_HIGH);
  esp_sleep_enable_timer_wakeup(24ULL * 3600ULL * 1000000ULL);
  esp_deep_sleep_start();
}
void loop() {}
`;
  KITS.e_boite_lettres = {
    params: [{ id: "niveau", label: "Niveau", type: "sel", def: "base", options: [["base", "Base — ESP32 en veille profonde, Wi-Fi, notification courrier / relevé"]] },
      { id: "porte", label: "Contact sur la porte de relève", type: "sel", def: "oui", options: [["oui", "Oui : « courrier relevé » remet à zéro"], ["non", "Non : seulement la trappe"]] }],
    niveaux: [["base", "Base"]],
    compare: [["Fonction", "notification « courrier ! » à l'ouverture de la trappe, « relevé » à l'ouverture de la porte, niveau de l'accu chaque jour ; plusieurs mois sur un accu 18650"]],
    evolution: "Si le Wi-Fi n'arrive pas jusqu'à la boîte : même montage avec une carte LoRa (voir « Ruche connectée en LoRa ») et un récepteur dans la maison.",
    build(p) {
      const po = p.porte === "oui", blocs = [], fils = [], runs = [], extra = [];
      blocs.push({ id: "mcu", k: "esp32lp", side: "M", titre: "ESP32 basse consommation (FireBeetle)", pins: [["BAT ← accu 18650", null], ["GND", "GND"], ["3V3 (sortie)", "3V3"]] });
      blocs.push({ id: "ils", k: "ilsPorte", side: "L", titre: "Contact de la trappe (100 kΩ vers GND)", pins: [["fil 1", "3V3"], ["fil 2", null]] }); fils.push({ a: "ils.fil 2", b: "mcu.GPIO 33", t: "ON", lab: "réveil" });
      if (po) { blocs.push({ id: "ilp", k: "ilsPorte", side: "L", titre: "Contact de la porte de relève (100 kΩ vers GND)", pins: [["fil 1", "3V3"], ["fil 2", null]] }); fils.push({ a: "ilp.fil 2", b: "mcu.GPIO 32", t: "ON", lab: "réveil" }); }
      blocs.push({ id: "vb", titre: "Pont 100 kΩ / 100 kΩ (tension de l'accu)", side: "L", pins: [["haut ← + accu", null], ["bas", "GND"]] }); fils.push({ a: "vb.haut ← + accu", b: "mcu.GPIO 35", t: "AN" });
      blocs.push({ id: "acc", k: "li18650", titre: "Accu 18650 + chargeur USB-C" });
      extra.push(["Boîtier étanche 80 × 60 × 35 mm + adhésif double face extérieur, aimants néodyme Ø 8 mm pour les contacts", 1, 8, "boîtier ABS IP65", "RS, Conrad, magasins"]);
      runs.push({ a: "Contacts (trappe" + (po ? ", porte" : "") + ")", L: 0.5, ref: "câble 2 × 0,22 mm² par contact", note: "Contacts collés dans la boîte, à l'abri de la pluie ; aimant sur la trappe, le contact se FERME quand elle s'ouvre (ou contact normalement fermé + inverser la logique)." });
      return { boitier: "meuble", lieu: "dans la boîte aux lettres", plaqueL: 80, autonome: ["Accu 18650 (recharge USB-C tous les quelques mois)", 0, "accu 18650", "magasins"], bilanAlim: ["Veille profonde ≈ 0,02 mA (FireBeetle) ; chaque notification ≈ 3 s à 120 mA. Avec 3 ouvertures par jour, un accu de 3 000 mAh tient 6 mois et plus.", "Le Wi-Fi doit arriver jusqu'à la boîte (tester avec le téléphone posé dedans, boîte fermée : une boîte en métal arrête le Wi-Fi, sortir l'antenne ou percer une fenêtre en plastique)."], blocs, fils, runs, extra, w12: 0, code: CODE_BAL, biblio: [], horsTotal: "",
        conception: ["L'ESP32 passe sa vie en veille profonde (quelques µA). Le contact de la trappe le réveille : il se connecte au Wi-Fi, envoie « Courrier ! » sur le téléphone (appli ntfy, son nom : « Sujet des alertes » dans ⚙️ Réglages du programme) et se rendort en 5 s environ." + (po ? " Le contact de la porte de relève envoie « courrier relevé » et remet le compteur à zéro." : ""), "Une fois par jour, il mesure l'accu et prévient quand il faut le recharger (sous 3,45 V).", "Carte FireBeetle ou LOLIN D32 : faible consommation en veille et chargeur d'accu intégré ; une carte ESP32 ordinaire consomme 100 fois plus en veille (régulateur et puce USB)."],
        montage: ["Contacts : aimant collé sur la trappe, contact sur le cadre, réglés pour se fermer à l'ouverture ; 100 kΩ entre l'entrée et la masse.", "Boîtier collé en haut de la boîte, à l'abri du courrier ; accu chargé.", "Téléverser (Wi-Fi et sujet ntfy en haut du programme) ; au démarrage, une notification « Démarrage » arrive."],
        essais: [["Ouvrir la trappe", "« Courrier ! » sur le téléphone en moins de 10 s"]].concat(po ? [["Ouvrir la porte de relève", "« Courrier relevé »"]] : []).concat([["Courant en veille (multimètre en série sur l'accu)", "moins de 0,1 mA"]]),
        chaine: () => [[{ t: "Accu 18650\n(USB-C)", c: "#f08c00" }, { t: "ESP32 FireBeetle\nveille profonde", c: "#1c7ed6" }, { t: "Contacts trappe" + (po ? "\n+ porte" : ""), c: "#1c7ed6" }]],
        alertes: [] };
    },
  };
  if (G.ELEC) [["e_chatiere", "Chatière programmable (entrée / sortie, couvre-feu, puce)", "Arduino Nano ou ESP32", "Intermédiaire", "Une chatière du commerce et deux petits verrous motorisés : modes Libre, Fermée, Entrée seule, Sortie seule, et couvre-feu (le chat peut rentrer le soir mais ne ressort que le matin). Confort : sur le téléphone, journal des passages, « dedans / dehors » ; Pro : seuls tes chats entrent (lecture de leur puce), notification à chaque passage.", CODE_CHAT_BASE],
    ["e_lampe_solaire", "Lampe d'extérieur solaire à détection (crépusculaire + mouvement)", "Arduino Nano ou ESP32", "Débutant", "Projecteur LED alimenté par un panneau solaire et une batterie : la nuit seulement, veilleuse douce en début de soirée, pleine lumière quand quelqu'un passe, extinction en douceur ; batterie protégée. Panneau et batterie calculés pour décembre. Confort : page web, passages de la nuit, notification.", CODE_LAMPE],
    ["e_radar_vitesse", "Radar pédagogique : vitesse des véhicules, journal, photo (voie privée)", "ESP32 (+ ESP32-CAM)", "Intermédiaire", "Mesure la vitesse des véhicules avec un radar Doppler 24 GHz, l'affiche (« RALENTISSEZ »), garde un journal des passages avec statistiques et export Excel ; option photo horodatée au-delà d'une vitesse, réservée à une voie privée.", CODE_RADAR],
    ["e_boite_lettres", "Boîte aux lettres connectée (notification « courrier ! »)", "ESP32 basse consommation", "Débutant", "Un contact sur la trappe réveille l'ESP32 qui envoie « Courrier ! » sur le téléphone ; « relevé » quand on vide la boîte. Des mois sur un accu 18650.", CODE_BAL]].forEach(([id, titre, carte, niveau, resume, code]) => {
    if (!G.ELEC.some((x) => x.id === id)) G.ELEC.push({ id, titre, carte, niveau, liens: [], resume, materiel: [["Voir la réalisation clé en main", 1, 0]], cablage: [], biblio: [], code, etapes: [] }); });
  // =====================================================================================================
  // Vague 35 (idées des forums : r/woodworking, r/esp32, Hackaday, forum Arduino) : qualité de l'air de l'atelier, porte de garage
  Object.assign(LIB, {
    pms5003: { w: 50, h: 38, nom: "Capteur de particules fines PMS5003 (PM1 / PM2,5 / PM10) + adaptateur", ref: "Plantower PMS5003 — Adafruit 3686 ✓ (Mouser 485-3686, avec adaptateur pas de 2,54 mm)", ou: "Mouser, Gotronic, AliExpress", prix: 35, din: 0, ma5: 100 },
    scd41: { w: 26, h: 23, nom: "Capteur de CO2 « vrai » SCD41 (Sensirion) + température / humidité, I2C", ref: "Adafruit 5190 ✓ (Mouser 485-5190) ; SCD40 (Adafruit 5187) moins cher, suffit jusqu'à 2 000 ppm", ou: "Mouser, Gotronic", prix: 45, din: 0, ma5: 20 },
  });
  const CODE_AIR_BASE = String.raw`// Qualité de l'air de l'atelier — NIVEAU BASE (Arduino Nano) — Atelier Créateur (Oodadou)
// Un capteur laser PMS5003 mesure les poussières fines (PM2,5 et PM10 : celles du ponçage et de la scie, qui restent
// en l'air des heures et vont au fond des poumons). Au-dessus du seuil, le purificateur (ou l'extracteur) démarre ;
// il s'arrête quand l'air est redevenu propre depuis quelques minutes. Bouton : marche forcée 30 min (ou arrêt).
#include <SoftwareSerial.h>
#include <Wire.h>
#include <Adafruit_SSD1306.h>
const int PIN_PMS_RX = 8, PIN_PMS_TX = 9, PIN_RELAIS = 7, PIN_BOUTON = 2, PIN_LED = 13;
const int SEUIL_ON = 35;                    // µg/m³ de PM2,5 : démarrage (repère OMS : 15 en moyenne sur 24 h)
const int SEUIL_OFF = 12;                   // µg/m³ : air redevenu propre
const unsigned long APRES_MS = 10UL * 60000UL;   // marche encore 10 min après être repassé sous SEUIL_OFF
const unsigned long FORCE_MS = 30UL * 60000UL;
SoftwareSerial pms(PIN_PMS_RX, PIN_PMS_TX);
Adafruit_SSD1306 ecran(128, 64, &Wire, -1);
uint8_t buf[32]; int nb = 0; int pm1 = -1, pm25 = -1, pm10 = -1;
unsigned long tMesure = 0, tPropre = 0, tForce = 0; bool marche = false, force = false;
bool lirePMS() {
  while (pms.available()) { uint8_t c = pms.read();
    if (nb == 0 && c != 0x42) continue; if (nb == 1 && c != 0x4D) { nb = 0; continue; }
    buf[nb++] = c;
    if (nb == 32) { nb = 0; uint16_t s = 0; for (int i = 0; i < 30; i++) s += buf[i];
      if (s != (uint16_t)((buf[30] << 8) | buf[31])) return false;
      pm1 = (buf[10] << 8) | buf[11]; pm25 = (buf[12] << 8) | buf[13]; pm10 = (buf[14] << 8) | buf[15]; tMesure = millis(); return true; } }
  return false;
}
void setup() {
  pinMode(PIN_RELAIS, OUTPUT); digitalWrite(PIN_RELAIS, LOW); pinMode(PIN_LED, OUTPUT); pinMode(PIN_BOUTON, INPUT_PULLUP);
  pms.begin(9600); ecran.begin(SSD1306_SWITCHCAPVCC, 0x3C); ecran.setTextColor(SSD1306_WHITE);
}
void loop() {
  unsigned long t = millis();
  if (lirePMS()) {
    if (pm25 >= SEUIL_ON) { marche = true; tPropre = 0; }
    else if (marche && pm25 <= SEUIL_OFF) { if (!tPropre) tPropre = t; if (t - tPropre > APRES_MS) marche = false; }
    else tPropre = 0;
  }
  bool panne = (t - tMesure > 30000UL);                        // plus de mesure depuis 30 s : capteur débranché ou en panne
  if (digitalRead(PIN_BOUTON) == LOW) { delay(40); force = !force; tForce = t; while (digitalRead(PIN_BOUTON) == LOW) delay(10); }
  if (force && t - tForce > FORCE_MS) force = false;
  bool on = force || marche || panne;                          // capteur en panne : on ventile (sécurité)
  digitalWrite(PIN_RELAIS, on ? HIGH : LOW);
  digitalWrite(PIN_LED, panne ? ((t / 300) % 2) : on);
  ecran.clearDisplay(); ecran.setTextSize(1); ecran.setCursor(0, 0); ecran.print("Air de l'atelier");
  ecran.setTextSize(2); ecran.setCursor(0, 14);
  if (panne) ecran.print("CAPTEUR ?"); else { ecran.print(pm25); ecran.setTextSize(1); ecran.print(" ug/m3 PM2.5"); }
  ecran.setTextSize(1); ecran.setCursor(0, 36); ecran.print("PM10 "); ecran.print(pm10); ecran.print("  PM1 "); ecran.print(pm1);
  ecran.setCursor(0, 50); ecran.print(force ? "MARCHE FORCEE" : on ? "PURIFICATEUR EN MARCHE" : "air propre");
  ecran.display();
  delay(200);
}
`;
  const CODE_AIR_ESP = String.raw`// Qualité de l'air de l'atelier — NIVEAU CONFORT (ESP32) — Atelier Créateur (Oodadou)
// Poussières fines (PMS5003) + CO2 « vrai » (SCD41, lu directement en I2C) + température / humidité.
// Le purificateur / extracteur démarre sur les poussières OU sur le CO2 (atelier fermé, poêle, soudure, vernis),
// page web http://air-atelier.local (mesures, courbe 24 h, réglage des seuils), alertes sur le téléphone (ntfy).
#include <WiFi.h>
#include <WebServer.h>
#include <ESPmDNS.h>
#include <HTTPClient.h>
#include <Preferences.h>
#include <Wire.h>
#include <Adafruit_SSD1306.h>
const char* WIFI_NOM = "MaBox";
const char* WIFI_MDP = "motdepasse";
const char* NTFY_SUJET = "air-atelier-r7k2";      // sujet secret de l'appli ntfy : à changer
const int PIN_PMS_RX = 16, PIN_RELAIS = 25, PIN_BOUTON = 4;
const uint8_t SCD_ADR = 0x62;
WebServer web(80); Preferences pref; Adafruit_SSD1306 ecran(128, 64, &Wire, -1);
int seuilPM = 35, seuilCO2 = 1200;
const int SEUIL_PM_OFF = 12, SEUIL_CO2_OFF = 800; const unsigned long APRES_MS = 10UL * 60000UL, FORCE_MS = 30UL * 60000UL;
uint8_t buf[32]; int nb = 0; int pm1 = -1, pm25 = -1, pm10 = -1, co2 = -1; float tAir = 0, hAir = 0;
unsigned long tPMS = 0, tSCD = 0, tLu = 0, tPropre = 0, tForce = 0, tAl[3] = {0}; bool marche = false, force = false;
int h25[96], hco2[96]; int nh = 0; unsigned long tHist = 0; long cumPM = 0, cumCO2 = 0; int nCum = 0;   // 24 h, un point par quart d'heure
bool lirePMS() {
  while (Serial2.available()) { uint8_t c = Serial2.read();
    if (nb == 0 && c != 0x42) continue; if (nb == 1 && c != 0x4D) { nb = 0; continue; }
    buf[nb++] = c;
    if (nb == 32) { nb = 0; uint16_t s = 0; for (int i = 0; i < 30; i++) s += buf[i];
      if (s != (uint16_t)((buf[30] << 8) | buf[31])) return false;
      pm1 = (buf[10] << 8) | buf[11]; pm25 = (buf[12] << 8) | buf[13]; pm10 = (buf[14] << 8) | buf[15]; tPMS = millis(); return true; } }
  return false;
}
void scdCmd(uint16_t c) { Wire.beginTransmission(SCD_ADR); Wire.write((uint8_t)(c >> 8)); Wire.write((uint8_t)(c & 0xFF)); Wire.endTransmission(); }
uint8_t crc8(uint8_t a, uint8_t b) { uint8_t c = 0xFF; uint8_t d[2] = {a, b}; for (int i = 0; i < 2; i++) { c ^= d[i]; for (int k = 0; k < 8; k++) c = (c & 0x80) ? (uint8_t)((c << 1) ^ 0x31) : (uint8_t)(c << 1); } return c; }
bool lireSCD() {                                   // toutes les 5 s (mesure périodique du SCD41)
  scdCmd(0xEC05); delay(2);
  if (Wire.requestFrom((int)SCD_ADR, 9) != 9) return false;
  uint16_t v[3];
  for (int i = 0; i < 3; i++) { uint8_t a = Wire.read(), b = Wire.read(), c = Wire.read(); if (crc8(a, b) != c) return false; v[i] = (a << 8) | b; }
  if (v[0] == 0) return false;
  co2 = v[0]; tAir = -45.0 + 175.0 * v[1] / 65535.0; hAir = 100.0 * v[2] / 65535.0; tSCD = millis(); return true;
}
void ntfy(int k, const String& ti, const String& m) {
  if (WiFi.status() != WL_CONNECTED || (tAl[k] && millis() - tAl[k] < 2UL * 3600000UL)) return; tAl[k] = millis();
  HTTPClient h; h.begin((String("http://ntfy.sh/") + NTFY_SUJET).c_str()); h.addHeader("Title", ti); h.POST(m); h.end();
}
String courbe(int* a, int mx, const char* coul) {
  String s = "<svg viewBox='0 0 96 40' style='width:100%;height:80px;background:#f6f6f6'><polyline fill='none' stroke='" + String(coul) + "' stroke-width='1' points='";
  for (int i = 0; i < nh; i++) s += String(i) + "," + String(40 - min(40, a[i] * 40 / mx)) + " ";
  return s + "'/></svg>";
}
void pageWeb() {
  if (web.hasArg("pm")) { seuilPM = constrain(web.arg("pm").toInt(), 10, 200); seuilCO2 = constrain(web.arg("co2").toInt(), 600, 3000); pref.putInt("pm", seuilPM); pref.putInt("co2", seuilCO2); }
  if (web.hasArg("force")) { force = !force; tForce = millis(); }
  String s = "<!doctype html><meta name=viewport content='width=device-width'><meta http-equiv=refresh content=20><title>Air de l'atelier</title><body style='font-family:sans-serif;max-width:480px;margin:auto;padding:10px'><h2>Air de l'atelier</h2>";
  s += "<p style='font-size:20px'>PM2,5 <b>" + String(pm25) + "</b> µg/m³ · PM10 " + String(pm10) + "<br>CO2 <b>" + String(co2) + "</b> ppm · " + String(tAir, 1) + " °C · " + String(hAir, 0) + " %</p>";
  s += "<p>Purificateur : <b>" + String(force ? "marche forcée" : marche ? "en marche" : "arrêté") + "</b> <a href='/?force=1'>[marche / arrêt forcé]</a></p>";
  s += "<h3>24 h : poussières</h3>" + courbe(h25, 100, "#c92a2a") + "<h3>24 h : CO2</h3>" + courbe(hco2, 3000, "#1c7ed6");
  s += "<form><h3>Seuils de démarrage</h3>PM2,5 <input name=pm size=4 value=" + String(seuilPM) + "> µg/m³ · CO2 <input name=co2 size=5 value=" + String(seuilCO2) + "> ppm <button>OK</button></form>";
  s += "<p style='color:#666;font-size:13px'>Repères : PM2,5 sous 15 µg/m³ = bon ; au-delà de 35 = ventiler. CO2 extérieur ≈ 420 ppm ; au-delà de 1 200 = aérer.</p></body>";
  web.send(200, "text/html; charset=utf-8", s);
}
void setup() {
  pinMode(PIN_RELAIS, OUTPUT); digitalWrite(PIN_RELAIS, LOW); pinMode(PIN_BOUTON, INPUT_PULLUP);
  Serial2.begin(9600, SERIAL_8N1, PIN_PMS_RX, -1);
  Wire.begin(21, 22); ecran.begin(SSD1306_SWITCHCAPVCC, 0x3C); ecran.setTextColor(SSD1306_WHITE);
  scdCmd(0x21B1);                                   // start_periodic_measurement : une mesure toutes les 5 s
  pref.begin("air", false); seuilPM = pref.getInt("pm", 35); seuilCO2 = pref.getInt("co2", 1200);
  WiFi.mode(WIFI_STA); WiFi.setAutoReconnect(true); WiFi.begin(WIFI_NOM, WIFI_MDP); for (int i = 0; i < 40 && WiFi.status() != WL_CONNECTED; i++) delay(250);
  if (WiFi.status() != WL_CONNECTED) { WiFi.mode(WIFI_AP); WiFi.softAP("AirAtelier", "atelier2024"); }
  MDNS.begin("air-atelier"); web.on("/", pageWeb);
  web.on("/json", []() { web.send(200, "application/json", "{\"pm25\":" + String(pm25) + ",\"pm10\":" + String(pm10) + ",\"co2\":" + String(co2) + ",\"t\":" + String(tAir, 1) + ",\"h\":" + String(hAir, 0) + ",\"marche\":" + String(marche || force ? 1 : 0) + "}"); });
  web.begin();
}
void loop() {
  web.handleClient(); unsigned long t = millis();
  lirePMS();
  if (t - tLu > 5200UL) { tLu = t; lireSCD(); }
  bool pannePM = t - tPMS > 30000UL, panneCO2 = t - tSCD > 60000UL;
  bool sale = (!pannePM && pm25 >= seuilPM) || (!panneCO2 && co2 >= seuilCO2);
  bool propre = (pannePM || pm25 <= SEUIL_PM_OFF) && (panneCO2 || co2 <= SEUIL_CO2_OFF);
  if (sale) { marche = true; tPropre = 0; }
  else if (marche && propre) { if (!tPropre) tPropre = t; if (t - tPropre > APRES_MS) marche = false; }
  else tPropre = 0;
  if (digitalRead(PIN_BOUTON) == LOW) { delay(40); force = !force; tForce = t; while (digitalRead(PIN_BOUTON) == LOW) delay(10); }
  if (force && t - tForce > FORCE_MS) force = false;
  bool on = force || marche || (pannePM && panneCO2);
  digitalWrite(PIN_RELAIS, on ? HIGH : LOW);
  if (!pannePM && pm25 > 3 * seuilPM) ntfy(0, "Atelier : air très chargé", "PM2,5 = " + String(pm25) + " µg/m3. Porte le masque FFP2, vérifie l'aspiration.");
  if (!panneCO2 && co2 > 2000) ntfy(1, "Atelier : CO2 élevé", "CO2 = " + String(co2) + " ppm. Aère l'atelier.");
  if (pannePM || panneCO2) ntfy(2, "Atelier : capteur muet", String(pannePM ? "Capteur de poussières" : "Capteur de CO2") + " sans mesure : vérifie les fils.");
  if (!pannePM) { cumPM += pm25; cumCO2 += max(0, co2); nCum++; }
  if (t - tHist > 900000UL && nCum) { tHist = t; if (nh == 96) { for (int i = 1; i < 96; i++) { h25[i - 1] = h25[i]; hco2[i - 1] = hco2[i]; } nh--; } h25[nh] = cumPM / nCum; hco2[nh] = cumCO2 / nCum; nh++; cumPM = cumCO2 = 0; nCum = 0; }
  ecran.clearDisplay(); ecran.setTextSize(1); ecran.setCursor(0, 0); ecran.print("PM2.5 "); ecran.print(pm25); ecran.print(" ug/m3");
  ecran.setCursor(0, 14); ecran.print("CO2   "); ecran.print(co2); ecran.print(" ppm");
  ecran.setCursor(0, 28); ecran.print(tAir, 1); ecran.print(" C  "); ecran.print(hAir, 0); ecran.print(" %");
  ecran.setCursor(0, 50); ecran.print(force ? "MARCHE FORCEE" : on ? "PURIFICATEUR EN MARCHE" : "air propre"); ecran.display();
  delay(50);
}
`;
  KITS.e_air_atelier = {
    params: [
      { id: "niveau", label: "Niveau", type: "sel", def: "base", options: [["base", "Base — Nano, poussières fines, écran, purificateur automatique"], ["confort", "Confort — ESP32, + CO2, page web, courbes 24 h, alertes téléphone"]] },
      { id: "app", label: "Appareil commandé", type: "sel", def: "purif", options: [["purif", "Purificateur / caisson filtrant (ventilateur + filtres F7–F9)"], ["extr", "Extracteur d'air (vers l'extérieur)"]] },
      { id: "wV", label: "Puissance de l'appareil", unit: "W", type: "num", def: 120, min: 10, max: 1000, step: 10 },
    ],
    niveaux: [["base", "Base"], ["confort", "Confort"]],
    compare: [["Carte", "Arduino Nano", "ESP32 (Wi-Fi)"], ["Mesures", "poussières PM1 / PM2,5 / PM10", "+ CO2, température, humidité"], ["Commande", "démarre au-dessus du seuil, s'arrête 10 min après le retour à l'air propre", "idem sur poussières OU CO2, seuils réglables sur la page web"], ["Suivi", "écran, bouton marche forcée 30 min", "+ page web, courbes 24 h, alertes téléphone"]],
    evolution: "Même coffret, même prise commandée : Confort remplace le Nano par un ESP32 et ajoute le capteur de CO2 sur le bus de l'écran.",
    build(p) {
      const esp = p.niveau === "confort", blocs = [], fils = [], runs = [], extra = [], V = esp ? "3V3" : "+5V", pin = (a, g) => esp ? "GPIO " + g : a, ext = p.app === "extr";
      blocs.push({ id: "mcu", k: esp ? "esp32" : "nano", side: "M", titre: esp ? "ESP32 DevKit" : "Arduino Nano", pins: esp ? [["VIN (5 V)", "+5V"], ["GND", "GND"], ["3V3 (sortie)", "3V3"]] : [["5V", "+5V"], ["GND", "GND"]] });
      blocs.push({ id: "pms", k: "pms5003", dehors: true, side: "L", titre: "Capteur de poussières PMS5003 (dans le flux d'air, hors du coffret)", pins: [["VCC (5 V)", "+5V"], ["GND", "GND"], ["TX → carte", null]] }); fils.push({ a: "pms.TX → carte", b: "mcu." + pin("D8", 16), t: "UART" });
      blocs.push({ id: "ol", k: "oled", side: "R", titre: "Écran OLED (bus I2C)", pins: [["VCC", V], ["GND", "GND"], ["SDA", null], ["SCL", null]] }); fils.push({ a: "ol.SDA", b: "mcu." + pin("A4", 21), t: "I2C" }, { a: "ol.SCL", b: "mcu." + pin("A5", 22), t: "I2C" });
      if (esp) { blocs.push({ id: "co", k: "scd41", dehors: true, side: "L", titre: "Capteur de CO2 SCD41 (même bus I2C, adresse 0x62)", pins: [["VIN", "3V3"], ["GND", "GND"], ["SDA", null], ["SCL", null]] }); fils.push({ a: "co.SDA", b: "mcu.GPIO 21", t: "I2C" }, { a: "co.SCL", b: "mcu.GPIO 22", t: "I2C" }); }
      blocs.push({ id: "rel", k: "relais1", side: "R", titre: "Relais 10 A → prise du " + (ext ? "extracteur" : "purificateur"), pins: [["VCC", "+5V"], ["GND", "GND"], ["IN", null]] }); fils.push({ a: "rel.IN", b: "mcu." + pin("D7", 25), t: "ON" });
      blocs.push({ id: "bt", k: "bouton", side: "L", titre: "Bouton « marche forcée 30 min / arrêt »", pins: [["contact 1", null], ["contact 2", "GND"]] }); fils.push({ a: "bt.contact 1", b: "mcu." + pin("D2", 4), t: "ON", lab: "pull-up interne" });
      if (!esp) { blocs.push({ id: "led", k: "led", side: "R", titre: "Voyant « en marche » (clignote : capteur en panne)", pins: [["anode (330 Ω)", null], ["cathode", "GND"]] }); fils.push({ a: "led.anode (330 Ω)", b: "mcu.D13", t: "ON" }); }
      blocs.push({ id: "buck", k: "buck", titre: "Convertisseur 12 V → 5 V" });
      runs.push({ a: "Capteur(s) dans le flux d'air", L: 1.5, ref: "câble 4 × 0,25 mm² blindé (rallonge du capteur)", note: "Capteur à 1,2–1,5 m de haut, au milieu de l'atelier, loin de la sortie d'air du purificateur et de l'aspirateur ; PMS5003 ouverture vers le bas (la poussière ne s'y dépose pas). Au-delà de 2 m pour l'I2C : rester sous 1 m pour le SCD41 ou placer tout le coffret près des capteurs." });
      runs.push({ a: "Prise « " + (ext ? "extracteur" : "purificateur") + " » (" + p.wV + " W)", court: ext ? "extracteur" : "purificateur", t: "ac", L: 0.3, I: p.wV / 230, prot: "disjoncteur 2 A du coffret" });
      extra.push(["Prise 16 A 2P+T en saillie (appareil commandé) + fiche d'entrée 16 A", 2, 6, "prise saillie IP55", "Würth, magasins de bricolage"]);
      if (!ext) extra.push(["Caisson filtrant « Corsi-Rosenthal » : ventilateur + 4 filtres plissés F7 à F9 (ou MERV 13) en cube, scotchés ; ou purificateur du commerce à filtre HEPA", 1, 60, "filtres plissés 500 × 500 × 50 F7/F9", "magasins de bricolage, Amazon"]);
      else extra.push(["Extracteur d'air (ventilateur hélicoïde ou tubulaire) + grille + entrée d'air neuf de l'autre côté de l'atelier", 1, 80, "extracteur mural Ø 150–250", "magasins de bricolage"]);
      const code = esp ? CODE_AIR_ESP : CODE_AIR_BASE;
      const conception = [
        "Capteur laser PMS5003 : il compte les particules fines toutes les secondes. PM2,5 = poussières de moins de 2,5 µm (ponçage, fumée, scie) : invisibles, elles restent en suspension des heures et vont au fond des poumons. Repères : moins de 15 µg/m³ bon, plus de 35 il faut filtrer, plus de 100 : masque FFP2 obligatoire.",
        (ext ? "L'extracteur" : "Le purificateur") + " démarre au-dessus de 35 µg/m³ et s'arrête 10 min après être redescendu sous 12 µg/m³ : il ne fait pas du « marche-arrêt » à chaque coup de ponceuse.",
        "Capteur muet plus de 30 s (débranché, en panne) : l'appareil tourne par sécurité et le voyant clignote.",
        ext ? "Extracteur : prévoir une entrée d'air neuf de l'autre côté de l'atelier, sinon il tire l'air par les portes (et l'hiver, la chaleur du poêle)." : "Caisson filtrant « Corsi-Rosenthal » (idée très partagée sur les forums) : un ventilateur posé sur 4 filtres plissés F7 à F9 assemblés en cube ; filtre 5 à 10 fois le volume de l'atelier par heure pour quelques dizaines d'euros. Changer les filtres quand ils sont gris foncé.",
        "Ce montage ne remplace PAS l'aspiration à la source (aspirateur sur l'outil) ni le masque : il nettoie l'air qui reste après."];
      if (esp) conception.push("CO2 « vrai » (capteur photoacoustique SCD41, pas une estimation) : plus de 1 200 ppm = air confiné (atelier fermé, poêle, colle, vernis), l'appareil démarre aussi ; alerte au-dessus de 2 000 ppm. Page web http://air-atelier.local : mesures, courbes des 24 dernières heures, seuils réglables, marche forcée ; /json pour le tableau de bord de la maison ; alertes sur le téléphone (appli ntfy, son nom : « Sujet des alertes » dans ⚙️ Réglages du programme).");
      return { blocs, fils, runs, extra, w12: 0, code, biblio: ["Adafruit SSD1306", "Adafruit GFX Library"], horsTotal: "électronique et prises ; le " + (ext ? "extracteur" : "caisson filtrant") + " est compté à part",
        conception,
        montage: ["TOUT HORS TENSION. Coffret fermé ; la prise commandée sur le coffret ou à côté.", "PMS5003 : utiliser l'adaptateur fourni (pas de 2,54 mm) ; 5 V pour le ventilateur du capteur, mais sa sortie TX est en 3,3 V : branchée directement sur la carte.", esp ? "SCD41 sur le même bus I2C que l'écran (SDA 21, SCL 22) ; le capteur hors du coffret, à l'air libre (pas dans le flux chaud du convertisseur)." : "Nano : le PMS5003 est lu par un port série logiciel sur D8 (D9 non utilisé).", "Relais : contact NO en série sur la phase de la prise commandée ; neutre et terre en direct.", "Régler le convertisseur à 5,1 V avant de brancher la carte, puis téléverser" + (esp ? " (Wi-Fi et sujet ntfy en haut du programme)." : ".")],
        essais: [["Taper deux chiffons poussiéreux (ou passer la ponceuse) près du capteur", "PM2,5 grimpe au-dessus de 35 µg/m³, l'appareil démarre en moins de 5 s"], ["Laisser retomber", "arrêt 10 min après le retour sous 12 µg/m³"], ["Débrancher le capteur", "marche par sécurité, voyant clignotant" + (esp ? ", alerte sur le téléphone" : "")]].concat(esp ? [["Souffler doucement vers le SCD41 (à 30 cm)", "CO2 qui monte au-dessus de 1 500 ppm en 10 à 20 s"]] : []),
        chaine: (r) => chaineSecteur(r, [[{ t: "Prise « " + (ext ? "extracteur" : "purificateur") + " »\n" + p.wV + " W", c: "#8b5a2b" }]]),
        alertes: ["Un capteur de poussières n'est pas un détecteur d'incendie : garder un détecteur de fumée dans l'atelier.", "Ponçage de bois exotiques, MDF, peintures anciennes (plomb) : masque FFP2/FFP3 en plus, quoi que dise le capteur."] };
    },
  };

  const CODE_GARAGE = String.raw`// Porte de garage / portail pilotable au téléphone — Atelier Créateur (Oodadou)
// L'ESP32 ne remplace rien : un relais met un contact sec en parallèle du bouton poussoir de la motorisation
// (bornes « bouton », « PP », « START » ou « pas à pas » de la carte de la motorisation). Un contact magnétique
// dit si la porte est fermée. Page web http://garage.local (sur le Wi-Fi de la maison) : état, bouton protégé par
// un code ; notification sur le téléphone si la porte reste ouverte, et à chaque ouverture / fermeture.
#include <WiFi.h>
#include <WebServer.h>
#include <ESPmDNS.h>
#include <HTTPClient.h>
const char* WIFI_NOM = "MaBox";
const char* WIFI_MDP = "motdepasse";
const char* NTFY_SUJET = "garage-maison-q8w3";   // sujet secret de l'appli ntfy : à changer
const char* CODE = "4729";                        // code à taper sur la page pour actionner : à changer
#define NB_PORTES 1
#define COMMANDE 2                                 // 2 = ouvrir et fermer, 1 = ouvrir seulement, 0 = état seulement
const int OUVERTE_MIN = 15;                        // alerte si ouverte plus de 15 min
const char* NOMS[2] = {"Porte de garage", "Portail"};
const int PIN_REL[2] = {25, 26}, PIN_FERME[2] = {32, 33};   // contact « fermée » vers GND, pull-up interne
WebServer web(80);
bool ferme[2] = {true, true}; unsigned long tChange[2] = {0, 0}, tAlerte[2] = {0, 0}, tPulse[2] = {0, 0};
int essais = 0; unsigned long tBlocage = 0;
void ntfy(const String& ti, const String& m) { if (WiFi.status() != WL_CONNECTED) return; HTTPClient h; h.begin((String("http://ntfy.sh/") + NTFY_SUJET).c_str()); h.addHeader("Title", ti); h.POST(m); h.end(); }
String duree(unsigned long ms) { unsigned long m = ms / 60000UL; return m < 60 ? String(m) + " min" : String(m / 60) + " h " + String(m % 60) + " min"; }
void impulsion(int i) { digitalWrite(PIN_REL[i], HIGH); tPulse[i] = millis(); }
void pageWeb() {
  String msg = "";
  if (web.hasArg("p") && COMMANDE > 0) {
    int i = constrain(web.arg("p").toInt(), 0, NB_PORTES - 1);
    if (tBlocage && millis() - tBlocage < 600000UL) msg = "Trop d'essais : attends 10 minutes.";
    else if (web.arg("code") != CODE) { essais++; msg = "Code faux."; if (essais >= 5) { tBlocage = millis(); essais = 0; ntfy("Garage : codes faux", "5 codes faux de suite sur la page du garage."); } }
    else if (COMMANDE == 1 && !ferme[i]) msg = "Commande à distance : ouverture seulement (la porte est déjà ouverte).";
    else { essais = 0; impulsion(i); msg = String(ferme[i] ? "Ouverture" : "Fermeture") + " de : " + NOMS[i]; }
  }
  String s = "<!doctype html><meta name=viewport content='width=device-width'><meta http-equiv=refresh content=10;url=/><title>Garage</title><body style='font-family:sans-serif;max-width:480px;margin:auto;padding:10px'><h2>Garage</h2>";
  if (msg.length()) s += "<p style='background:#fff3bf;padding:8px'>" + msg + "</p>";
  for (int i = 0; i < NB_PORTES; i++) {
    s += "<h3>" + String(NOMS[i]) + " : <span style='color:" + String(ferme[i] ? "#2b8a3e" : "#c92a2a") + "'>" + String(ferme[i] ? "FERMÉE" : "OUVERTE") + "</span></h3><p>depuis " + duree(millis() - tChange[i]) + "</p>";
    if (COMMANDE == 2 || (COMMANDE == 1 && ferme[i])) s += "<form method=post><input type=hidden name=p value=" + String(i) + "><input name=code type=password inputmode=numeric placeholder=code size=6> <button style='font-size:18px'>" + String(ferme[i] ? "Ouvrir" : "Fermer") + "</button></form>";
  }
  s += "<p style='color:#666;font-size:13px'>Page accessible seulement sur le Wi-Fi de la maison. À distance : VPN de la box, jamais de port ouvert sur Internet.</p></body>";
  web.send(200, "text/html; charset=utf-8", s);
}
void setup() {
  for (int i = 0; i < NB_PORTES; i++) { pinMode(PIN_REL[i], OUTPUT); digitalWrite(PIN_REL[i], LOW); pinMode(PIN_FERME[i], INPUT_PULLUP); ferme[i] = digitalRead(PIN_FERME[i]) == LOW; tChange[i] = millis(); }
  WiFi.mode(WIFI_STA); WiFi.setAutoReconnect(true); WiFi.begin(WIFI_NOM, WIFI_MDP); for (int i = 0; i < 40 && WiFi.status() != WL_CONNECTED; i++) delay(250);
  MDNS.begin("garage"); web.on("/", pageWeb); web.begin();
  ntfy("Garage", String("Démarrage : ") + NOMS[0] + (ferme[0] ? " fermée" : " OUVERTE"));
}
void loop() {
  web.handleClient(); unsigned long t = millis();
  for (int i = 0; i < NB_PORTES; i++) {
    if (tPulse[i] && t - tPulse[i] > 500) { digitalWrite(PIN_REL[i], LOW); tPulse[i] = 0; }   // impulsion de 0,5 s, comme un appui
    bool f = digitalRead(PIN_FERME[i]) == LOW;
    if (f != ferme[i]) { delay(50); if ((digitalRead(PIN_FERME[i]) == LOW) == f) { ferme[i] = f; tChange[i] = t; tAlerte[i] = 0; ntfy(NOMS[i], f ? "Fermée." : "Ouverte."); } }
    if (!ferme[i] && t - tChange[i] > (unsigned long)OUVERTE_MIN * 60000UL && (!tAlerte[i] || t - tAlerte[i] > 3600000UL)) { tAlerte[i] = t; ntfy(String(NOMS[i]) + " restée ouverte", "Ouverte depuis " + duree(t - tChange[i]) + "."); }
  }
  delay(5);
}
`;
  KITS.e_garage = {
    params: [
      { id: "niveau", label: "Niveau", type: "sel", def: "base", options: [["base", "Base — ESP32 : état de la porte, commande au téléphone (Wi-Fi de la maison), alerte « restée ouverte »"]] },
      { id: "portes", label: "Nombre de motorisations", type: "sel", def: "1", options: [["1", "Une (porte de garage ou portail)"], ["2", "Deux (porte de garage + portail)"]] },
      { id: "cmd", label: "Commande depuis le téléphone", type: "sel", def: "2", options: [["2", "Ouvrir et fermer (motorisation avec cellules photo / détection d'obstacle)"], ["1", "Ouvrir seulement"], ["0", "Aucune : état et alertes seulement"]] },
      { id: "dM", label: "Distance boîtier → carte de la motorisation", unit: "m", type: "num", def: 2, min: 0.3, max: 30, step: 0.5 },
      { id: "dC", label: "Distance boîtier → contact de la porte", unit: "m", type: "num", def: 4, min: 0.5, max: 30, step: 0.5 },
    ],
    niveaux: [["base", "Base"]],
    compare: [["Fonction", "état ouverte / fermée, ouvrir / fermer depuis le téléphone (code), notification à chaque mouvement et si la porte reste ouverte"]],
    evolution: "Ajouter une seconde motorisation (portail) : un relais et un contact de plus, même boîtier.",
    build(p) {
      const n = Number(p.portes) || 1, cmd = Number(p.cmd), blocs = [], fils = [], runs = [], extra = [], NOMS = ["porte de garage", "portail"];
      blocs.push({ id: "mcu", k: "esp32", side: "M", titre: "ESP32 DevKit", pins: [["5V ← USB", "+5V"], ["GND", "GND"], ["3V3 (sortie)", "3V3"]] });
      for (let i = 0; i < n; i++) {
        if (cmd > 0) { blocs.push({ id: "r" + i, k: "relais1", side: "R", titre: "Relais : contact sec → bouton de la motorisation (" + NOMS[i] + ")", pins: [["VCC", "+5V"], ["GND", "GND"], ["IN", null]] }); fils.push({ a: "r" + i + ".IN", b: "mcu.GPIO " + [25, 26][i], t: "ON", lab: "impulsion 0,5 s" }); }
        blocs.push({ id: "c" + i, k: "ilsPorte", side: "L", titre: "Contact « fermée » (" + NOMS[i] + ")", pins: [["fil 1", null], ["fil 2", "GND"]] }); fils.push({ a: "c" + i + ".fil 1", b: "mcu.GPIO " + [32, 33][i], t: "ON", lab: "pull-up interne" });
        if (cmd > 0) runs.push({ a: "Boîtier → bornes « bouton » de la motorisation (" + NOMS[i] + ")", L: p.dM, ref: "câble 2 × 0,5 mm²", note: "Sur les bornes prévues pour un bouton poussoir extérieur (« PP », « START », « pas à pas », « K », selon la notice), en parallèle du bouton existant. Jamais sur le 230 V ou le moteur." });
        runs.push({ a: "Boîtier → contact de la " + NOMS[i], L: p.dC, ref: "câble 2 × 0,22 mm² (alarme)", note: "Contact ILS à visser (modèle « garage » en aluminium pour porte métallique), aimant sur la porte : contact fermé quand la porte est fermée." });
      }
      extra.push(["Contact ILS de sol ou à visser pour porte de garage (boîtier alu, câble 1 m) si la porte est métallique", n, 12, "contact magnétique de garage NF à visser", "magasins d'alarme, Conrad"], ["Boîtier plastique (ESP32 + relais) près de la motorisation, à l'abri", 1, 8, "boîtier ABS IP54", "Conrad, RS"]);
      const code = repl(CODE_GARAGE, [["#define NB_PORTES 1", "#define NB_PORTES " + n], ["#define COMMANDE 2", "#define COMMANDE " + cmd]]);
      return { boitier: "meuble", lieu: "dans le boîtier, près de la motorisation", plaqueL: 110, autonome: USB5, bilanAlim: bilanUSB(1.5), blocs, fils, runs, extra, w12: 0, code, biblio: [], horsTotal: "",
        conception: ["Rien n'est modifié dans la motorisation : le relais ferme un contact sec 0,5 s, exactement comme un appui sur le bouton mural (la plupart des motorisations ont des bornes pour un bouton extérieur ou une commande « pas à pas »).", "Un contact magnétique dit si la porte est fermée ; la page affiche l'état réel (pas seulement « j'ai appuyé »).", cmd === 2 ? "Fermeture à distance : uniquement si la motorisation a des cellules photo / une détection d'obstacle en état de marche (obligatoire sur les portes motorisées, norme EN 12453) ; personne ne doit pouvoir être pris sous la porte." : cmd === 1 ? "Commande limitée à l'ouverture : la fermeture se fait sur place (on voit qu'il n'y a personne dessous)." : "Pas de commande : le boîtier surveille seulement.", "Notifications sur le téléphone (appli ntfy, son nom : « Sujet des alertes » dans ⚙️ Réglages du programme) : à chaque ouverture et fermeture, et si la porte reste ouverte plus de 15 min (rappel toutes les heures).", "Sécurité : la page n'est visible que sur le Wi-Fi de la maison, et chaque commande demande un code (5 codes faux → blocage 10 min + alerte). Pour l'utiliser de loin : le VPN de la box (Freebox, Livebox, Bbox le proposent), jamais une redirection de port vers le boîtier."],
        montage: ["MOTORISATION HORS TENSION (disjoncteur) avant d'ouvrir son capot.", "Repérer dans la notice les bornes du bouton poussoir extérieur ; y raccorder le contact NO (commun + travail) du relais, en parallèle de ce qui y est déjà.", "Contact magnétique sur le cadre, aimant sur la porte, réglés pour se fermer porte fermée (moins de 10 mm d'écart).", "Changer le code, le Wi-Fi et le sujet ntfy en haut du programme, téléverser."],
        essais: [["Porte fermée puis ouverte à la main / avec la télécommande", "la page passe de FERMÉE à OUVERTE, notification"], ["« Ouvrir » sur la page avec le bon code", "la porte s'ouvre comme avec le bouton mural"], ["Code faux 5 fois", "blocage 10 min + alerte"], ["Laisser la porte ouverte 15 min", "notification « restée ouverte »"]].concat(cmd === 2 ? [["Fermer avec un carton sous la porte, devant les cellules", "la motorisation refuse ou remonte (si non : ne pas utiliser la fermeture à distance)"]] : []),
        chaine: () => [[{ t: "Bloc USB 5 V", c: "#f08c00" }, { t: "ESP32\nWi-Fi", c: "#1c7ed6" }, { t: "Relais → bornes\n« bouton »", c: "#1c7ed6" }, { t: "Motorisation\n(inchangée)", c: "#8b5a2b" }]],
        alertes: ["Fermeture à distance seulement avec une motorisation munie de cellules photo / détection d'obstacle qui fonctionnent.", "Ne jamais ouvrir de port de la box vers ce boîtier : utiliser le VPN de la box pour un accès à distance."] };
    },
  };
  if (G.ELEC) [["e_air_atelier", "Qualité de l'air de l'atelier (poussières fines, CO2) : purificateur automatique", "Arduino Nano ou ESP32", "Débutant", "Un capteur laser mesure les poussières fines du ponçage et de la scie ; au-dessus du seuil, le purificateur (caisson filtrant « Corsi-Rosenthal ») ou l'extracteur démarre, puis s'arrête quand l'air est redevenu propre. Confort : + CO2, page web, courbes 24 h, alertes téléphone.", CODE_AIR_BASE],
    ["e_garage", "Porte de garage / portail pilotable au téléphone (état, alerte « restée ouverte »)", "ESP32", "Débutant", "Un relais en parallèle du bouton de la motorisation (rien n'est modifié dedans) et un contact magnétique : état ouverte / fermée, ouvrir / fermer depuis le téléphone avec un code, notification si la porte reste ouverte.", CODE_GARAGE]].forEach(([id, titre, carte, niveau, resume, code]) => {
    if (!G.ELEC.some((x) => x.id === id)) G.ELEC.push({ id, titre, carte, niveau, liens: [], resume, materiel: [["Voir la réalisation clé en main", 1, 0]], cablage: [], biblio: [], code, etapes: [] }); });
  // =====================================================================================================
  // 9.42 : Bluetooth (BLE, service « UART Nordic »), pH-mètre (de poche / piscine en continu), humidimètre à bois Atelier et Pro
  // Une ligne de texte « cle=valeur … » par mesure : l'appli (écran « Appareil Bluetooth ») ou une appli gratuite la lit.
  const BLE_CODE = (nom) => String.raw`// ---------- Bluetooth (BLE, service « UART Nordic ») ----------
// L'appli Atelier Créateur (Mes appareils › 📶 Appareil Bluetooth) lit les mesures ; sans elle : nRF Connect, Serial Bluetooth Terminal (Android)
// ou Bluefruit Connect (iPhone), rubrique « UART ». Écrit pour le paquet esp32 3.3.x (Arduino IDE).
const char* BLE_NOM = "${nom}";
#define NUS_SERVICE "6E400001-B5A3-F393-E0A9-E50E24DCCA9E"
#define NUS_RX      "6E400002-B5A3-F393-E0A9-E50E24DCCA9E"
#define NUS_TX      "6E400003-B5A3-F393-E0A9-E50E24DCCA9E"
BLECharacteristic* bleTx = nullptr;
volatile bool bleCo = false, bleNouveau = false;
char bleBuf[24];
class BleServeur : public BLEServerCallbacks {
  void onConnect(BLEServer* s) { bleCo = true; }
  void onDisconnect(BLEServer* s) { bleCo = false; BLEDevice::startAdvertising(); }   // de nouveau visible pour le téléphone
};
class BleRecoit : public BLECharacteristicCallbacks {
  void onWrite(BLECharacteristic* c) { String v = c->getValue(); v.trim(); v.toCharArray(bleBuf, sizeof(bleBuf)); bleNouveau = true; }
};
void bleDebut() {
  BLEDevice::init(BLE_NOM);
  BLEServer* s = BLEDevice::createServer(); s->setCallbacks(new BleServeur());
  BLEService* sv = s->createService(NUS_SERVICE);
  bleTx = sv->createCharacteristic(NUS_TX, BLECharacteristic::PROPERTY_NOTIFY);
  bleTx->addDescriptor(new BLE2902());
  BLECharacteristic* rx = sv->createCharacteristic(NUS_RX, BLECharacteristic::PROPERTY_WRITE | BLECharacteristic::PROPERTY_WRITE_NR);
  rx->setCallbacks(new BleRecoit());
  sv->start();
  BLEAdvertising* a = BLEDevice::getAdvertising(); a->addServiceUUID(NUS_SERVICE); a->setScanResponse(true);
  BLEDevice::startAdvertising();
}
// une ligne de texte, envoyée par morceaux de 20 octets : toutes les applis la reçoivent en entier
void bleLigne(String l) {
  if (!bleCo || !bleTx) return;
  l += "\n";
  for (unsigned int i = 0; i < l.length(); i += 20) { String m = l.substring(i, i + 20); bleTx->setValue((uint8_t*)m.c_str(), m.length()); bleTx->notify(); delay(10); }
}
// commande reçue du téléphone (texte court), ou "" s'il n'y en a pas
String bleCommande() { if (!bleNouveau) return ""; bleNouveau = false; String c = String(bleBuf); c.toUpperCase(); return c; }
`;
  const G_ETAL942 = "Étalonnage";
  const BLE_INC = "#include <BLEDevice.h>\n#include <BLEServer.h>\n#include <BLEUtils.h>\n#include <BLE2902.h>\n";
  const marques = (c, pro) => c.split("\n").filter((l) => pro ? !/ \/\/@B$/.test(l) : !/ \/\/@P$/.test(l)).map((l) => l.replace(/ \/\/@[PB]$/, "")).join("\n");

  // ---------- pH-mètre ----------
  Object.assign(LIB, {
    phv2: { w: 42, h: 32, nom: "Sonde pH de laboratoire + carte DFRobot Gravity V2 (SEN0161-V2), sortie 0 à 3 V", ref: "DFRobot SEN0161-V2 : Gotronic 36126 (49,50 € TTC) ; livrée avec des flacons de tampon pH 4,0 et 7,0", ou: "Gotronic, RS, Mouser", prix: 50, din: 0, ma5: 5 },
    phpro: { w: 42, h: 32, nom: "Kit pH industriel DFRobot Gravity V2 Pro (SEN0169-V2) : sonde pour immersion continue, câble 5 m, carte 0 à 3 V", ref: "DFRobot SEN0169-V2 : RS 216-3779 (≈ 70 € TTC)", ou: "RS, Gotronic, Mouser", prix: 70, din: 0, ma5: 5 },
    isoph: { w: 40, h: 32, nom: "Isolateur de signal analogique DFRobot Gravity DFR0504 (isole et alimente la carte pH)", ref: "DFRobot DFR0504 : Gotronic 35793 (21,90 € TTC)", ou: "Gotronic, Farnell, RS", prix: 22, din: 0, ma5: 75 },
  });
  const CODE_PH = String.raw`// pH-mètre — NIVEAU {{NIV}} (ESP32) — Atelier Créateur (Oodadou)
// De poche : liquides (eau, piscine, moût de fruits…) et terre du jardin (1 volume de terre + 5 volumes d'eau déminéralisée). Mesures sur le téléphone en Bluetooth. //@B
// Piscine / bassin : sonde industrielle plongée en continu ; page web, alertes et relevé sur le téléphone (appli ntfy), écran « Mes appareils » de l'appli. //@P
// Carte pH DFRobot Gravity V2 (sortie 0 à 3 V) sur GPIO 34 ; sonde de température DS18B20 sur GPIO 4 (4,7 kΩ vers 3V3) ; écran OLED (SDA 21, SCL 22) ;
// bouton sur GPIO 27 : appui court = usage suivant (pendant l'étalonnage : valider) ; appui long (3 s) = étalonner avec les solutions tampon. //@B
// bouton sur GPIO 27 : appui court = allumer l'écran (pendant l'étalonnage : valider) ; appui long (3 s) = étalonner avec les solutions tampon. //@P
#include <Wire.h>
#include <Adafruit_SSD1306.h>
#include <OneWire.h>
#include <DallasTemperature.h>
#include <Preferences.h>
#include <time.h> //@P
//@BLEINC

// ===================== RÉGLAGES =====================
const char* WIFI_NOM = "MaBox";                // nom de ton Wi-Fi (box) //@P
const char* WIFI_MDP = "motdepasse";           // son mot de passe //@P
const char* NTFY_SUJET = "{{SUJET}}";   // sujet des alertes : le même dans l'appli ntfy du téléphone //@P
const int USAGE_DEPART = {{USAGE}};            // usage au démarrage : 0 général, 1 piscine, 2 terre, 3 moût de fruits, 4 eau / aquarium, 5 hydroponie
const float TAMPON_NEUTRE = {{TN}};            // solutions d'étalonnage : neutre ({{TN}})
const float TAMPON_ACIDE = 4.00;               //   acide
const float TAMPON_BASIQUE = {{TB}};           //   basique
const float SEUIL_STABLE = {{STAB}};           // « stable » : la mesure bouge de moins de {{STAB}} pH en 10 s
const float CORR_T = {{CT}};                   // étalonnage de la sonde de température (°C), ajouté à la mesure
const float PH_BAS = {{BAS}};                  // alerte « pH trop bas » sous cette valeur //@P
const float PH_HAUT = {{HAUT}};                // alerte « pH trop haut » au-dessus //@P
const float HORS_LIMITES_MIN = {{HL}};         // alerte seulement après … min hors limites (pas juste après un ajout de produit) //@P
const float PAUSE_ALERTE_H = {{PAUSE}};        // une même alerte au plus toutes les … h //@P
const float RELEVE_H = {{RELEVE}};             // relevé sur le téléphone toutes les … h (0 = jamais) //@P
const int RAPPEL_ETAL_J = {{RAPPEL}};          // rappel « étalonnage à refaire » après … jours //@P
const int ECRAN_MIN = {{ECRAN}};               // l'écran s'éteint après … min (0 = toujours allumé) ; le bouton le rallume //@P
// ====================================================
//@WEBESP
//@BLE
Adafruit_SSD1306 ecran(128, 64, &Wire, -1, 100000UL, 100000UL);   // I2C à 100 kHz : fiable même avec des fils
OneWire ow(4);
DallasTemperature ds(&ow);
Preferences prefs;
const int PIN_PH = 34, PIN_BOUTON = 27;
const char* USAGES[] = {"General", "Piscine", "Terre (1:5)", "Mout de fruits", "Eau, aquarium", "Hydroponie"};
const int NB_USAGES = 6;
int usage = USAGE_DEPART;
float v7 = 1500.0, vA = 2032.4, pHA = 4.0, tCal = 25.0;   // étalonnage : mV au tampon neutre, mV au 2e tampon, sa valeur, température
float v7n = 1500.0, t7n = 25.0;                            // 1re étape d'un étalonnage en cours
float mv = 1500.0, ph = 7.0, tEau = 25.0; bool tOk = false;
float hist[10]; int nh = 0; bool stable = false;
int etape = 0;                                             // étalonnage : 0 non, 1 tampon neutre, 2 deuxième tampon
String message = ""; unsigned long tMessage = 0, tAppui = 0, tMesure = 0; bool appuye = false, longFait = false;
unsigned long tHors = 0, tReleve = 0, tJour = 0, tActif = 0; float phMin = 14, phMax = 0; long jourEtal = 0; bool ecranAllume = true; //@P

// tension de la carte pH (mV) : moyenne de 40 lectures, ≈ 0,2 s
float lireMv() {
  long s = 0;
  for (int i = 0; i < 40; i++) { s += analogReadMilliVolts(PIN_PH); delay(5); }
  return s / 40.0;
}
// droite des deux tampons, puis pente de la sonde corrigée de la température (loi de Nernst : la pente suit la température absolue)
float versPh(float m, float t) {
  float p = TAMPON_NEUTRE + (m - v7) * (pHA - TAMPON_NEUTRE) / (vA - v7);
  return 7.0 + (p - 7.0) * (tCal + 273.15) / (t + 273.15);
}
String verdict(float p) {
  switch (usage) {
    case 1: return p < 6.9 ? "Trop acide : pH+" : p < 7.1 ? "Bon, un peu bas" : p <= 7.4 ? "Ideal (7,1 a 7,4)" : p <= 7.7 ? "Bon, un peu haut" : "Trop haut : pH-";
    case 2: return p < 5.5 ? "Terre tres acide" : p < 6.5 ? "Terre acide" : p <= 7.5 ? "Terre neutre" : "Terre calcaire";
    case 3: return p < 3.0 ? "Tres acide" : p <= 3.5 ? "Bon pour fermenter" : p <= 4.0 ? "Un peu haut" : "Trop haut: acidifier";
    case 4: return p < 6.5 ? "Eau acide" : p <= 7.5 ? "Eau neutre : bien" : p <= 8.3 ? "Eau calcaire" : "Eau tres basique";
    case 5: return p < 5.5 ? "Trop acide" : p <= 6.5 ? "Ideal (5,5 a 6,5)" : "Trop haut";
    default: return p < 6.5 ? "Acide" : p <= 7.5 ? "Neutre" : "Basique";
  }
}
float pente() { return fabs((vA - v7) / (pHA - TAMPON_NEUTRE)) / 1.775; }   // en % de la pente type de la carte DFRobot V2 (177,5 mV par unité de pH)
void chargeEtal() {
  prefs.begin("ph", true);
  v7 = prefs.getFloat("v7", 1500.0); vA = prefs.getFloat("vA", 2032.4); pHA = prefs.getFloat("pHA", 4.0); tCal = prefs.getFloat("tCal", 25.0);
  jourEtal = prefs.getLong("jour", 0); //@P
  prefs.end();
}
void dit(const String& m) { message = m; tMessage = millis(); Serial.println(m); }
// appui court pendant l'étalonnage : la mesure du moment est prise pour la solution tampon
void valideEtape() {
  if (etape == 1) {
    if (mv < 1000 || mv > 2000) { dit("pH neutre ? " + String(mv, 0) + " mV"); etape = 0; return; }
    v7n = mv; t7n = tEau; etape = 2; return;
  }
  float d = mv - v7n;
  if (fabs(d) < 300) { dit("Trop proche du neutre"); return; }
  float pA = d > 0 ? TAMPON_ACIDE : TAMPON_BASIQUE, p = fabs(d / (pA - TAMPON_NEUTRE)) / 1.775;
  etape = 0;
  if (p < 70 || p > 130) { dit("Refuse : pente " + String(p, 0) + " %"); return; }   // sonde usée, bulle d'air ou mauvaise solution
  v7 = v7n; vA = mv; pHA = pA; tCal = t7n;
  prefs.begin("ph", false); prefs.putFloat("v7", v7); prefs.putFloat("vA", vA); prefs.putFloat("pHA", pHA); prefs.putFloat("tCal", tCal);
  { time_t n = time(nullptr); if (n > 1700000000) { jourEtal = n / 86400; prefs.putLong("jour", jourEtal); } } //@P
  prefs.end();
  dit("Etalonne : pente " + String(p, 0) + " %");
}
// bouton : appui court / appui long (3 s)
void bouton() {
  bool bas = digitalRead(PIN_BOUTON) == LOW;
  if (bas && !appuye) { appuye = true; longFait = false; tAppui = millis(); }
  if (bas && appuye && !longFait && millis() - tAppui > 3000) { longFait = true; etape = etape ? 0 : 1; if (!etape) dit("Etalonnage annule"); }
  if (!bas && appuye) {
    appuye = false;
    if (!longFait && millis() - tAppui > 40) {
      tActif = millis(); //@P
      if (etape) valideEtape();
      else usage = (usage + 1) % NB_USAGES; //@B
    }
  }
}
void afficher() {
  ecran.clearDisplay(); ecran.setTextColor(SSD1306_WHITE); ecran.setTextSize(1);
  if (etape) {
    ecran.setCursor(0, 0); ecran.print("ETALONNAGE "); ecran.print(etape); ecran.print("/2");
    ecran.setCursor(0, 12); ecran.print("Rincer la sonde, puis");
    ecran.setCursor(0, 22); if (etape == 1) { ecran.print("tampon pH "); ecran.print(TAMPON_NEUTRE, 2); } else { ecran.print("pH "); ecran.print(TAMPON_ACIDE, 2); ecran.print(" ou "); ecran.print(TAMPON_BASIQUE, 2); }
    ecran.setCursor(0, 34); ecran.print(mv, 0); ecran.print(" mV  "); ecran.print(stable ? "stable" : "attendre");
    ecran.setCursor(0, 46); ecran.print(stable ? "Appui court : valider" : "...");
    ecran.setCursor(0, 56); ecran.print("Appui long : annuler");
  } else {
    ecran.setCursor(0, 0); ecran.print(USAGES[usage]);
    ecran.setCursor(86, 0); if (tOk) { ecran.print(tEau, 1); ecran.print(" C"); } else ecran.print("T ?");
    ecran.setTextSize(3); ecran.setCursor(0, 14); ecran.print(ph, 2);
    ecran.setTextSize(1); ecran.setCursor(0, 42);
    if (message.length() && millis() - tMessage < 5000) ecran.print(message); else ecran.print(verdict(ph));
    ecran.setCursor(0, 54); ecran.print(stable ? "stable" : "mesure...");
    if (bleCo) { ecran.setCursor(110, 54); ecran.print("BT"); } //@B
  }
  ecran.display();
}
String infoTexte() { return "app=ph pente=" + String(pente(), 0) + " v7=" + String(v7, 0) + " vA=" + String(vA, 0) + " pHA=" + String(pHA, 2) + " tcal=" + String(tCal, 1); }
String dateEtal() { if (!jourEtal) return String(""); time_t n = (time_t)jourEtal * 86400; struct tm* t = localtime(&n); char b[20]; strftime(b, sizeof(b), "%d/%m/%Y", t); return String(", le ") + b; } //@P
// page web : mesures, étalonnage à distance (la sonde reste dans le local technique) //@P
void majWeb() { //@P
  etatWeb = "pH <b style='font-size:28px'>" + String(ph, 2) + "</b> · " + verdict(ph) + (stable ? "" : " (mesure en cours)") + "<br>Eau <b>" + (tOk ? String(tEau, 1) + " °C" : String("sonde de température absente")) + "</b>"; //@P
  if (phMax > 0) etatWeb += "<br>Depuis 24 h : de " + String(phMin, 2) + " à " + String(phMax, 2); //@P
  etatWeb += "<p style='font-size:14px'>Étalonnage : pente " + String(pente(), 0) + " %" + dateEtal() + " · alertes sous " + String(PH_BAS, 1) + " et au-dessus de " + String(PH_HAUT, 1) + "</p>"; //@P
  etatWeb += "<details><summary>Étalonner (sonde sortie, rincée, dans le flacon)</summary><p>1. Flacon pH " + String(TAMPON_NEUTRE, 2) + ", attendre « stable », puis <a href='/etal?b=n'>valider le tampon neutre</a>.<br>2. Rincer, flacon pH 4 (ou basique), attendre, puis <a href='/etal?b=a'>valider le 2e tampon</a>.<br>Tension : " + String(mv, 0) + " mV " + (stable ? "(stable)" : "(attendre)") + "</p></details>"; //@P
  if (message.length() && millis() - tMessage < 60000UL) etatWeb += "<p><b>" + message + "</b></p>"; //@P
} //@P

void setup() {
  Serial.begin(115200);
  pinMode(PIN_BOUTON, INPUT_PULLUP);
  Wire.begin();
  delay(500);   // l'écran doit être prêt avant d'être réglé (mise sous tension)
  ecran.begin(SSD1306_SWITCHCAPVCC, 0x3C);
  ds.begin(); ds.setWaitForConversion(false); ds.requestTemperatures();
  chargeEtal();
  Serial.println(infoTexte());
  bleDebut(); //@B
  wifiDemarre(); //@P
  configTzTime("CET-1CEST,M3.5.0,M10.5.0/3", "pool.ntp.org"); //@P
  web.on("/etal", []() { String b = web.arg("b"); if (b == "n") etape = 1; if (b == "n" || (b == "a" && etape == 2)) valideEtape(); else if (b == "a") dit("Valider d'abord le tampon neutre"); majWeb(); web.sendHeader("Location", "/"); web.send(303); }); //@P
  web.on("/json", []() { web.send(200, "application/json", "{\"ph\":" + String(ph, 2) + ",\"t\":" + String(tEau, 1) + ",\"stable\":" + String(stable ? "true" : "false") + "}"); }); //@P
  tActif = millis(); //@P
}

void loop() {
  bouton();
  if (millis() - tMesure < 1000) { delay(10); return; } //@B
  if (millis() - tMesure < 1000) { web.handleClient(); delay(10); return; } //@P
  tMesure = millis();
  { float t = ds.getTempCByIndex(0); tOk = t > -50 && t < 84.5; if (tOk) tEau = t + CORR_T; ds.requestTemperatures(); }   // -127 : sonde absente ; 85 : valeur de démarrage
  mv = lireMv(); ph = versPh(mv, tEau);
  if (nh < 10) hist[nh++] = ph; else { for (int i = 1; i < 10; i++) hist[i - 1] = hist[i]; hist[9] = ph; }
  { float a = 14, b = 0; for (int i = 0; i < nh; i++) { a = min(a, hist[i]); b = max(b, hist[i]); } stable = nh >= 10 && b - a < SEUIL_STABLE; }
  String c = bleCommande(); //@B
  if (c == "?") bleLigne(infoTexte()); //@B
  else if (c.startsWith("U")) { int u = c.substring(1).toInt(); if (u >= 0 && u < NB_USAGES) usage = u; } //@B
  bleLigne("app=ph ph=" + String(ph, 2) + " t=" + (tOk ? String(tEau, 1) : String("?")) + " mv=" + String(mv, 0) + " st=" + String(stable ? 1 : 0) + " u=" + String(usage)); //@B
  if (stable) { phMin = min(phMin, ph); phMax = max(phMax, ph); } //@P
  if (millis() - tJour > 86400000UL) { tJour = millis(); phMin = 14; phMax = 0; } //@P
  if (!etape && stable && (ph < PH_BAS || ph > PH_HAUT)) { if (!tHors) tHors = millis(); } else tHors = 0; //@P
  if (tHors && millis() - tHors > (unsigned long)(HORS_LIMITES_MIN * 60000.0)) ntfy(ph < PH_BAS ? 0 : 1, ph < PH_BAS ? "pH trop bas" : "pH trop haut", "pH " + String(ph, 2) + " (" + verdict(ph) + "), eau " + String(tEau, 1) + " C. Verifier aussi le chlore."); //@P
  { time_t n = time(nullptr); if (n > 1700000000 && jourEtal && n / 86400 - jourEtal > RAPPEL_ETAL_J) ntfy(2, "Sonde pH", "Etalonnage a refaire (le dernier date de plus de " + String(RAPPEL_ETAL_J) + " jours)."); } //@P
  if (RELEVE_H > 0 && WiFi.status() == WL_CONNECTED && millis() > 60000UL && (tReleve == 0 || millis() - tReleve > (unsigned long)(RELEVE_H * 3600000.0))) { tReleve = millis(); envoiNtfy("Releve pH", "pH " + String(ph, 2) + " (" + verdict(ph) + ")\nEau " + String(tEau, 1) + " C\nPage : http://" + WiFi.localIP().toString()); } //@P
  majWeb(); //@P
  { bool allume = ECRAN_MIN == 0 || etape || millis() - tActif < (unsigned long)ECRAN_MIN * 60000UL; if (allume != ecranAllume) { ecranAllume = allume; ecran.ssd1306_command(allume ? SSD1306_DISPLAYON : SSD1306_DISPLAYOFF); } } //@P
  afficher();
}
`;
  function codePh(p) {
    const pro = p.niveau === "pro", f2 = (x) => Number(x).toFixed(2), f1 = (x) => Number(x).toFixed(1), n0 = (x) => String(Math.round(Number(x)));
    const nbs = p.tampons === "nbs";
    const V = { NIV: pro ? "PISCINE / BASSIN" : "DE POCHE", SUJET: "piscine-ph-q7m2", USAGE: n0(pro ? p.usageP : p.usage), TN: nbs ? "6.86" : "7.00", TB: nbs ? "9.18" : "10.01", STAB: f2(p.stab), CT: f1(p.cT),
      BAS: f1(p.bas), HAUT: f1(p.haut), HL: n0(p.hl), PAUSE: f1(p.pause), RELEVE: f1(p.releve), RAPPEL: n0(p.rappel), ECRAN: n0(p.ecran) };
    let c = CODE_PH.replace(/\{\{(\w+)\}\}/g, (m, k) => V[k]).replace(/^(const [^=\n]+= [^;\n]+;) +(\/\/.*)$/gm, (m, d, com) => d.padEnd(46) + " " + com);
    c = marques(c, pro);
    return c.replace("//@BLEINC\n", pro ? "" : BLE_INC).replace("//@BLE\n", pro ? "" : BLE_CODE("Oodadou pH") + "\n")
      .replace("//@WEBESP\n", pro ? webESP("Piscine pH", "piscine-ph-q7m2", { reglages: true, pause: "(unsigned long)(PAUSE_ALERTE_H * 3600000.0)" }) : "");
  }
  const PH_PRO = (p) => p.niveau === "pro", PH_BASE = (p) => p.niveau !== "pro";
  KITS.e_ph = {
    params: [
      { id: "niveau", label: "Niveau", type: "sel", def: "base", options: [["base", "De poche — liquides (eau, piscine, moût de fruits) et terre du jardin ; mesures sur le téléphone en Bluetooth"], ["pro", "Piscine / bassin — sonde plongée en continu, alertes sur le téléphone, page web, « Mes appareils »"]] },
      { id: "alim", label: "Alimentation", type: "sel", def: "batterie", si: PH_BASE, options: [["batterie", "Petite batterie USB (pH-mètre qu'on emporte)"], ["secteur", "Bloc USB 5 V (sur l'établi)"]] },
      { id: "dS", label: "Câble boîtier → piscine (sonde, fourni 5 m)", unit: "m", type: "num", def: 5, min: 1, max: 5, si: PH_PRO },
      // réglages du programme
      { id: "usageP", prog: true, grp: GRP_MES, si: PH_PRO, label: "Eau surveillée", type: "sel", def: 1, options: [[1, "Piscine (idéal 7,1 à 7,4)"], [4, "Bassin, aquarium (6,5 à 7,5)"], [5, "Hydroponie (5,5 à 6,5)"]], aide: "Ce que disent l'écran et la page web sous la mesure. Les seuils d'alerte se règlent plus bas." },
      { id: "usage", prog: true, grp: GRP_MES, si: PH_BASE, label: "Usage au démarrage", type: "sel", def: 0, options: [[0, "Général (acide, neutre, basique)"], [1, "Piscine (idéal 7,1 à 7,4)"], [2, "Terre du jardin (suspension 1:5 dans l'eau)"], [3, "Moût de fruits à fermenter (3,0 à 3,5)"], [4, "Eau d'arrosage, aquarium (6,5 à 7,5)"], [5, "Hydroponie (5,5 à 6,5)"]], aide: "Ce que dit l'écran sous la mesure. De poche : un appui court sur le bouton passe à l'usage suivant." },
      { id: "tampons", prog: true, grp: G_ETAL942, label: "Solutions d'étalonnage", type: "sel", def: "dfr", options: [["dfr", "pH 4,00 / 7,00 / 10,01 (flacons, livrés avec la carte de poche)"], ["nbs", "pH 4,00 / 6,86 / 9,18 (sachets de poudre)"]], aide: "Étalonnage : bouton appuyé 3 s, sonde rincée à l'eau déminéralisée, d'abord dans le tampon neutre (7,00 ou 6,86), puis dans le pH 4 (ou le basique)." },
      { id: "stab", prog: true, grp: G_ETAL942, label: "« Stable » quand la mesure bouge de moins de", unit: "pH en 10 s", type: "num", def: 0.02, min: 0.01, max: 0.1, step: 0.01, aide: "Plus petit : mesure plus sûre mais plus longue à venir (une sonde froide ou vieille met parfois 1 à 2 min)." },
      { id: "cT", prog: true, grp: G_ETAL942, label: "Correction de la sonde de température", unit: "°C", type: "num", def: 0, min: -3, max: 3, step: 0.1, aide: "La température corrige la pente de la sonde pH. Comparer une fois avec un thermomètre de confiance : correction = thermomètre − affichage." },
      { id: "bas", prog: true, grp: GRP_TEL, si: PH_PRO, label: "Alerte « pH trop bas » sous", type: "num", def: 6.9, min: 4, max: 8, step: 0.1, aide: "Piscine : 6,9 à 7,7 (limites des piscines publiques), idéal 7,1 à 7,4 pour que le chlore agisse. Bassin, aquarium : 6,5 à 8 selon les espèces ; hydroponie : 5,5 à 6,5." },
      { id: "haut", prog: true, grp: GRP_TEL, si: PH_PRO, label: "Alerte « pH trop haut » au-dessus de", type: "num", def: 7.7, min: 5, max: 9.5, step: 0.1, aide: "Au-dessus de 7,7, le chlore perd beaucoup de son efficacité (eau trouble, algues) ; l'électrolyse au sel fait monter le pH." },
      { id: "hl", prog: true, grp: GRP_TEL, si: PH_PRO, label: "Alerte après", unit: "min hors limites", type: "num", def: 15, min: 1, max: 240, aide: "Juste après un ajout de pH+ ou pH−, la mesure bouge : l'alerte attend que l'écart dure." },
      { id: "pause", prog: true, grp: GRP_TEL, si: PH_PRO, label: "Une même alerte au plus toutes les", unit: "h", type: "num", def: 6, min: 0.5, max: 48, step: 0.5 },
      { id: "releve", prog: true, grp: GRP_TEL, si: PH_PRO, label: "Relevé sur le téléphone toutes les", unit: "h, 0 = jamais", type: "num", def: 24, min: 0, max: 168, aide: "Un message avec le pH et la température de l'eau. Ils se voient aussi à tout moment dans « Mes appareils »." },
      { id: "rappel", prog: true, grp: GRP_TEL, si: PH_PRO, label: "Rappel « étalonnage à refaire » après", unit: "jours", type: "num", def: 30, min: 7, max: 180, aide: "Une sonde plongée en continu dérive : un étalonnage par mois en saison." },
      { id: "ecran", prog: true, grp: GRP_MES, si: PH_PRO, label: "L'écran s'éteint après", unit: "min, 0 = jamais", type: "num", def: 10, min: 0, max: 240, aide: "Un écran OLED allumé jour et nuit s'use (il pâlit en 1 à 2 ans) ; le bouton le rallume." },
    ],
    niveaux: [["base", "De poche"], ["pro", "Piscine"]],
    compare: [["Usage", "mesure ponctuelle : liquides, piscine (prélèvement), terre (1 + 5 d'eau), moût de fruits", "mesure en continu : piscine, bassin, aquarium, hydroponie"], ["Sonde", "sonde de laboratoire (≈ 6 mois à 1 an), rangée dans son capuchon", "sonde industrielle pour immersion permanente, câble 5 m, isolateur"], ["Sur le téléphone", "Bluetooth : mesures en direct, carnet de relevés", "Wi-Fi : page web, alertes pH bas / haut, relevé, « Mes appareils »"], ["Étalonnage", "2 points (neutre + acide ou basique), gardé dans la carte", "idem, aussi depuis la page web ; rappel mensuel"]],
    evolution: "Même carte, même programme de mesure : Piscine change la sonde (immersion permanente), ajoute l'isolateur et le Wi-Fi.",
    build(p) {
      const pro = p.niveau === "pro", blocs = [], fils = [], runs = [], extra = [];
      blocs.push({ id: "mcu", k: "esp32", side: "M", titre: "ESP32 DevKit", pins: [["VIN ← USB 5 V", "+5V"], ["GND", "GND"], ["3V3 (sortie)", "3V3"]] });
      if (pro) {
        blocs.push({ id: "iso", k: "isoph", dehors: true, side: "L", titre: "Isolateur DFR0504 (côté carte ESP32 ; relié par son cordon Gravity)", pins: [["+ (5 V)", "+5V"], ["−", "GND"], ["A (sortie 0 à 3 V)", null]] });
        fils.push({ a: "iso.A (sortie 0 à 3 V)", b: "mcu.GPIO 34", t: "AN", lab: "pH" });
        blocs.push({ id: "ph", k: "phpro", dehors: true, side: "L", titre: "Carte pH V2 + sonde industrielle (côté isolé : branchée sur l'isolateur avec son cordon)", pins: [] });
      } else {
        blocs.push({ id: "ph", k: "phv2", dehors: true, side: "L", titre: "Carte pH DFRobot V2 (reliée par son cordon Gravity ; sonde sur la prise BNC)", pins: [["+ (VCC)", "3V3"], ["− (GND)", "GND"], ["A (signal 0 à 3 V)", null]] });
        fils.push({ a: "ph.A (signal 0 à 3 V)", b: "mcu.GPIO 34", t: "AN", lab: "pH" });
      }
      blocs.push({ id: "ds", k: "ds18", side: "L", titre: pro ? "DS18B20 étanche dans l'eau (température de l'eau, à côté de la sonde pH)" : "DS18B20 étanche (plongée avec la sonde pH)", pins: [["rouge", "3V3"], ["noir", "GND"], ["jaune DATA (4,7 kΩ vers 3V3)", null]] });
      fils.push({ a: "ds.jaune DATA (4,7 kΩ vers 3V3)", b: "mcu.GPIO 4", t: "DATA" });
      blocs.push({ id: "ol", k: "oled", side: "R", titre: "Écran OLED", pins: [["VCC", "3V3"], ["GND", "GND"], ["SDA", null], ["SCL", null]] }); fils.push({ a: "ol.SDA", b: "mcu.GPIO 21", t: "I2C" }, { a: "ol.SCL", b: "mcu.GPIO 22", t: "I2C" });
      blocs.push({ id: "bt", k: "bouton", side: "R", titre: pro ? "Bouton (écran / étalonnage)" : "Bouton (usage / étalonnage)", pins: [["contact 1", null], ["contact 2", "GND"]] }); fils.push({ a: "bt.contact 1", b: "mcu.GPIO 27", t: "ON" });
      extra.push(["Solutions tampon pH 4,00 / 6,86 / 9,18 en sachets de poudre (à dissoudre dans 250 ml d'eau déminéralisée) — ou flacons pH 4,00 / 7,00 / 10,01", 1, 8, "lot de sachets tampon pH (10 à 15 sachets)", "Amazon, magasins d'aquariophilie"],
        ["Solution de conservation de la sonde (KCl 3 mol/L), 250 ml : jamais d'eau distillée pour la ranger", 1, 12, "solution de stockage électrode pH KCl 3M", "Amazon, labo, aquariophilie"],
        ["Eau déminéralisée (rinçage de la sonde" + (pro ? ")" : ", suspensions de terre)") + ", bidon 5 L", 1, 3, "eau déminéralisée (fer à repasser)", "supermarché"]);
      if (!pro) extra.push(["Gobelets en plastique, cuillère, petite passoire ; terre : tamis 2 mm (ou passoire fine)", 1, 4, "", "magasins"]);
      else { extra.push(["Tube PVC Ø 40 percé (protège la sonde, fixé au bord ou dans le skimmer) + presse-étoupe pour les 2 câbles", 1, 10, "tube PVC évacuation Ø 40 + presse-étoupe PG9", "magasins de bricolage"]);
        runs.push({ a: "Sonde pH + sonde de température → boîtier (local technique)", L: p.dS, ref: "câbles des sondes (5 m pour la sonde pH, ne pas rallonger)", note: "Câble de la sonde pH : ne JAMAIS le rallonger ni le couper (signal de quelques millivolts, très sensible) ; le boîtier va près du bassin." }); }
      extra.push(["Boîtier plastique (ESP32 + écran derrière une fenêtre, bouton sur le côté)" + (pro ? ", étanche IP65, à l'abri" : ", poignée"), 1, pro ? 12 : 6, "boîtier ABS", "Conrad, RS"],
        ["Fils de liaison femelle / femelle pour les essais sur table (sachet de 10)", 1, 4, "MikroE MIKROE-511 ✓ (RS 791-6450)", "RS, Gotronic"]);
      const code = codePh(p);
      const W = pro ? 1.2 : 0.8, conc = [];
      conc.push("Mesure : la sonde de verre produit environ 59 mV par unité de pH à 25 °C ; la carte DFRobot V2 l'amplifie (≈ 177 mV par unité, pH 7 vers 1,5 V) et la lit l'entrée analogique GPIO 34 de l'ESP32 (moyenne de 40 lectures). Étalonnage en 2 points (tampon neutre + acide ou basique), gardé dans la mémoire de la carte : il corrige les écarts de la sonde, de la carte et de l'ESP32 d'un seul coup.",
        "Température : la pente de la sonde change avec la température (loi de Nernst) ; la sonde DS18B20 plongée à côté la corrige automatiquement. La pente mesurée à l'étalonnage dit l'état de la sonde : 95 à 105 % neuve, sous 85 % à remplacer (l'étalonnage est refusé sous 70 %).",
        "Bouton : appui long (3 s) = étalonnage guidé à l'écran ; « stable » quand la mesure bouge de moins de " + String(p.stab).replace(".", ",") + " pH en 10 s.");
      if (!pro) conc.push("Terre du jardin (méthode de la norme ISO 10390, simplifiée) : terre sèche passée au tamis de 2 mm, 1 volume de terre + 5 volumes d'eau déminéralisée, agiter 5 min, laisser reposer 1 h, agiter encore, mesurer dans le liquide. On obtient le « pH eau » des analyses de terre.",
        "Bluetooth : le pH, la température et « stable » partent chaque seconde vers le téléphone (écran « 📶 Appareil Bluetooth » de l'appli, carnet de relevés) ; une appli gratuite (nRF Connect, Serial Bluetooth Terminal, Bluefruit Connect sur iPhone, rubrique UART) les affiche aussi.");
      else conc.push("Piscine : la sonde industrielle (membrane PTFE, gel) supporte l'immersion permanente ; l'isolateur DFR0504 coupe tout courant parasite entre l'eau (électrolyse au sel, pompe) et l'électronique, sinon la mesure dérive de plusieurs dixièmes.",
        "Alertes (appli ntfy) : pH sous " + String(p.bas).replace(".", ",") + " ou au-dessus de " + String(p.haut).replace(".", ",") + " pendant " + Math.round(p.hl) + " min, rappel d'étalonnage, relevé. Page web : pH, température de l'eau, mini / maxi sur 24 h, étalonnage à distance.",
        "Le montage MESURE et prévient, il ne dose pas : pas de pompe doseuse pilotée (un excès d'acide est dangereux pour les baigneurs) ; le réglage du pH reste fait à la main ou par l'automate de la piscine.");
      const mont = pro ? ["Boîtier étanche à l'abri (local technique ou coffret), au plus près du bassin : le câble de la sonde pH (5 m) ne se rallonge pas.", "Sonde pH et sonde de température dans le tube PVC percé, fixé au bord (ou dans le panier du skimmer), toujours sous l'eau ; jamais au soleil hors de l'eau : une sonde qui sèche est perdue.", "Étalonner avant la mise à l'eau (bouton appuyé 3 s, ou depuis la page web), puis une fois par mois.", "Hivernage : sortir la sonde, la rincer, la ranger dans son capuchon rempli de solution KCl 3 mol/L."]
        : ["Boîtier avec l'écran et le bouton ; la carte pH dedans, la sonde sur sa prise BNC, la sonde de température à côté de la sonde pH (attachées ensemble avec un élastique, pointes au même niveau).", "Avant chaque séance : étalonner (bouton 3 s) avec les tampons, sonde rincée à l'eau déminéralisée entre deux solutions.", "Mesurer : plonger les deux sondes, remuer doucement, attendre « stable ». Rincer après, remettre le capuchon de conservation (KCl 3 mol/L).", "Jamais d'eau distillée dans le capuchon, jamais la sonde à sec : la membrane de verre meurt."];
      mont.push("Téléverser le programme (réglages dans « ⚙️ Réglages du programme »)" + (pro ? ", Wi-Fi compris" : "") + ".");
      const ess = [["Tampon pH 7,00 (ou 6,86) après étalonnage", "7,00 ± 0,05"], ["Tampon pH 4,00", "4,00 ± 0,1"], ["Eau du robinet", "7 à 8,3 selon la région"]];
      if (!pro) ess.push(["Vinaigre blanc / jus de citron", "≈ 2,5 / ≈ 2,3"], ["Appli › Mes appareils › 📶 Appareil Bluetooth", "le pH arrive chaque seconde"]);
      else ess.push(["Comparer avec la trousse d'analyse de la piscine (rouge de phénol)", "écart < 0,2"], ["Appli › Mes appareils", "pH et température de l'eau au plus tard 2 min après le démarrage"]);
      return { boitier: "meuble", lieu: "dans le boîtier", plaqueL: 100, autonome: pro || p.alim === "secteur" ? USB5 : ["Petite batterie USB 5 000 mAh + câble court", 12, "batterie USB 5 000 mAh", "magasins"], bilanAlim: [(pro ? "ESP32 (Wi-Fi) + isolateur + carte pH + écran" : "ESP32 (Bluetooth) + carte pH + écran") + " ≈ " + fr(W, 1) + " W" + (pro ? " : bloc USB sur une prise protégée (différentiel 30 mA), loin de l'eau." : " : une batterie USB de 5 000 mAh tient environ " + Math.round(18.5 / W) + " h de mesure.")],
        blocs, fils, runs, extra, w12: 0, code, biblio: ["Adafruit SSD1306", "Adafruit GFX Library", "OneWire", "DallasTemperature (Miles Burton)"], horsTotal: "", ble: !pro,
        conception: conc, montage: mont, essais: ess,
        chaine: () => [[{ t: pro ? "Bloc USB 5 V" : "Batterie USB", c: "#f08c00" }, { t: pro ? "ESP32 Wi-Fi\n+ écran" : "ESP32 Bluetooth\n+ écran", c: "#1c7ed6" }].concat(pro ? [{ t: "Isolateur\nDFR0504", c: "#7048e8" }] : []).concat([{ t: "Carte pH V2\n+ sonde", c: "#2b8a3e" }])],
        alertes: ["Solutions tampon, pH+ et pH− : gants et lunettes ; ne jamais mélanger les produits de piscine entre eux (chlore + acide = gaz toxique).", "La mesure ne remplace pas la trousse d'analyse de la piscine pour le chlore : elle ne mesure que le pH."].concat(pro ? ["230 V : le bloc USB sur une prise protégée par un différentiel 30 mA, hors de portée des éclaboussures."] : []) };
    },
  };

  // ---------- humidimètre à bois : niveaux Atelier et Pro (ESP32, toutes essences, Bluetooth, balance de séchage) ----------
  Object.assign(LIB, {
    ads1115: { w: 28, h: 18, nom: "Convertisseur 16 bits ADS1115 en carte (I2C, adresse 0x48)", ref: "Adafruit 1085 ✓ (Mouser 485-1085) ou module ADS1115 bleu générique", ou: "Mouser, Gotronic, AZ-Delivery", prix: 6, din: 0, ma5: 1 },
  });
  // circuit de mesure sur la plaque d'essai : MCP6002 en suiveur (1 pA d'entrée), 100 MΩ de référence posée sur 48 mV (BIAS)
  function circuitBois() {
    const C = (ref, kind, val, a, b, role) => ({ ref, kind, val, a, b, role, circ: true });
    return {
      ics: [{ ref: "U1", nom: "MCP6002", pins: ["SORTIE", "SORTIE", "ENTREE", "GND", "GND", "OUTB", "OUTB", "+5V"],
        noms: ["sortie du suiveur (vers A0 de l'ADS1115)", "entrée − reliée à la sortie (suiveur)", "entrée + : tension du bois (par R4)", "masse", "2e ampli inutilisé : entrée + à la masse", "2e ampli inutilisé : entrée − sur sa sortie", "sortie du 2e ampli : rien d'autre", "alimentation + 5 V"] }],
      nets: { SONDE: "point SONDE (pointe 2)", BIAS: "point BIAS (≈ 48 mV)", SORTIE: "sortie du suiveur", ENTREE: "entrée + du suiveur", OUTB: "2e ampli (inutilisé)" },
      parts: [
        C("R1", "R", "100M", "SONDE", "BIAS", "Résistance de référence de 100 MΩ : le courant qui traverse le bois la traverse aussi ; la tension à ses bornes donne la résistance du bois (de 0,3 MΩ, bois trempé, à 50 000 MΩ, bois très sec)."),
        C("R4", "R", "1M", "SONDE", "@U1.3", "Protège l'entrée du MCP6002 (électricité statique des pointes) ; aucun courant ne la traverse, elle ne fausse rien."),
        C("C1", "C", "1nF", "@U1.3", "GND", "Avec R4, filtre les parasites captés par les pointes (secteur 50 Hz)."),
        C("R2", "R", "6.8k", "3V3", "BIAS", "Avec R3, fabrique la tension BIAS de 48 mV : la sortie du MCP6002 ne descend jamais à 0 V, où elle serait imprécise."),
        C("R3", "R", "100", "BIAS", "GND", "Avec R2, fabrique BIAS."),
        C("C2", "C", "100nF", "@U1.8", "GND", "Découplage de l'alimentation du MCP6002, au plus près de sa patte 8."),
      ] };
  }
  const CODE_BOIS = String.raw`// Humidimètre à bois — NIVEAU {{NIV}} (ESP32) — Atelier Créateur (Oodadou)
// Pointes isolées (pointe nue sur 3 à 4 mm) plantées dans le bois ; 16 essences, correction de température, verdict selon l'usage,
// moyenne de plusieurs mesures, mesures sur le téléphone en Bluetooth (appli Atelier Créateur, ou nRF Connect / Serial Bluetooth Terminal).
// Pro : balance de séchage (cellule de charge + HX711) : le poids part aussi vers l'appli, qui suit le séchage de chaque pièce. //@P
// Mesure : pointe 1 sur GPIO 25 (3,3 V pendant la mesure), pointe 2 → 100 MΩ de référence ; ADS1115 (I2C 21/22) : A0 = suiveur MCP6002,
// A1 = pointe 1, A3 = BIAS. Boutons : GPIO 26 = essence (appui long : précédente) ; GPIO 27 = garder la mesure (appui long : usage suivant).
#include <Wire.h>
#include <Adafruit_SSD1306.h>
#include <Adafruit_ADS1X15.h>
#include <OneWire.h>
#include <DallasTemperature.h>
#include <Preferences.h>
#include <HX711.h> //@P
//@BLEINC

// ===================== RÉGLAGES =====================
const float R_REF = 100.0;                     // résistance de référence (MΩ)
const float CORR = {{CORR}};                    // correction (points d'humidité) après comparaison avec un humidimètre du commerce ou la pesée au four
const float T_DEFAUT = {{TDEF}};               // température du bois (°C) si la sonde DS18B20 est absente
const int ESSENCE_DEPART = {{ESS}};            // essence au démarrage (voir la liste ESS ci-dessous ; la dernière choisie est retenue)
const int USAGE_DEPART = {{USAGE}};            // usage au démarrage : 0 bois de chauffage, 1 meuble / intérieur, 2 extérieur / charpente, 3 tournage
const float FACTEUR_BALANCE = {{FB}};       // balance : lecture brute par gramme (« étalonner » avec un poids connu depuis l'appli) //@P
// ====================================================
//@BLE
// essences : courbe résistance → humidité log10(log10(R) + 1) = A × u + B (R en MΩ, u en %, à 20 °C),
// d'après Forsén et Tarvainen (VTT, 2000) ; « ~ » : courbe d'une essence voisine
struct Essence { const char* nom; float a, b; };
const Essence ESS[] = {
  {"Chene", -0.047, 1.079}, {"Hetre", -0.046, 1.119}, {"Frene ~chene", -0.047, 1.079}, {"Chataignier ~chene", -0.047, 1.079},
  {"Charme ~hetre", -0.046, 1.119}, {"Erable ~hetre", -0.046, 1.119}, {"Merisier ~hetre", -0.046, 1.119}, {"Noyer ~hetre", -0.046, 1.119},
  {"Bouleau", -0.039, 1.032}, {"Aulne", -0.044, 1.131}, {"Peuplier ~aulne", -0.044, 1.131}, {"Pin sylvestre", -0.039, 1.061},
  {"Pin maritime", -0.045, 1.147}, {"Epicea, sapin", -0.034, 1.014}, {"Meleze, douglas", -0.042, 1.112}, {"Palette ~epicea", -0.034, 1.014} };
const int NB_ESS = 16;
const char* USAGES[] = {"Chauffage", "Meuble, interieur", "Exterieur", "Tournage"};
const int NB_USAGES = 4;
const int PIN_EXC = 25, PIN_ESS = 26, PIN_MES = 27;
Adafruit_SSD1306 ecran(128, 64, &Wire, -1, 100000UL, 100000UL);
Adafruit_ADS1115 ads;
OneWire ow(4);
DallasTemperature ds(&ow);
Preferences prefs;
HX711 balance; //@P
int ess = ESSENCE_DEPART, usage = USAGE_DEPART;
bool adsOk = false, tOk = false, stable = false;
float offset = 0, rBois = -1, hum = -1, tBois = 20, hist[5]; int nh = 0;
float garde[10]; int ng = 0;
float poids = 0, facteur = FACTEUR_BALANCE; //@P
unsigned long tMesure = 0, tA[2] = {0, 0}; bool appui[2] = {false, false}, longFait[2] = {false, false};

// tension différentielle (V) en choisissant le bon calibre de l'ADS1115 : 4 V, 1 V puis 0,25 V
float diff(bool zeroTrois) {
  const adsGain_t G[] = {GAIN_ONE, GAIN_FOUR, GAIN_SIXTEEN}; const float lim[] = {0.9, 0.22, 10};
  float v = 0;
  for (int i = 0; i < 3; i++) {
    ads.setGain(G[i]);
    int16_t r = zeroTrois ? ads.readADC_Differential_0_3() : ads.readADC_Differential_0_1();
    v = ads.computeVolts(r);
    if (fabs(v) > lim[i]) break;
  }
  return v;
}
// résistance du bois (MΩ) : R_REF × (tension aux bornes du bois) ÷ (tension aux bornes de R_REF) ; -1 = pointes en l'air
float lireR() {
  float vRef = 0, vBois = 0;
  for (int i = 0; i < 4; i++) { vRef += diff(true); vBois -= diff(false); }
  vRef = vRef / 4 - offset; vBois /= 4;
  if (vRef < 0.00002) return -1;
  return R_REF * vBois / vRef;
}
// humidité (%) : courbe de l'essence à 20 °C, puis correction de température (VTT : le bois chaud conduit mieux, il paraît plus humide)
float humidite(float r, float t) {
  float x = log10(r) + 1.0; if (x <= 0.05) return 99;
  float u = (log10(x) - ESS[ess].b) / ESS[ess].a;
  float y = log10(log10(r) + 2.0);
  float uT = (1.075 - 0.00147 * t - y) / (0.0262 + 0.000158 * t), u20 = (1.075 - 0.00147 * 20.0 - y) / (0.0262 + 0.000158 * 20.0);
  return u + (uT - u20) + CORR;
}
String verdict(float u) {
  switch (usage) {
    case 1: return u < 8 ? "Tres sec" : u <= 12 ? "Bon pour l'interieur" : u <= 15 ? "Encore un peu humide" : "Trop humide : secher";
    case 2: return u < 12 ? "Sec" : u <= 18 ? "Bon pour l'exterieur" : u <= 22 ? "Limite" : "Trop humide";
    case 3: return u > 25 ? "Vert : ebaucher" : u > 15 ? "Mi-sec : ebaucher" : u >= 10 ? "Sec : finir" : "Tres sec";
    default: return u < 20 ? "SEC : bon a bruler" : u <= 25 ? "Presque : 2-6 mois" : "VERT : laisser secher";
  }
}
// au démarrage, pointes en l'air : décalage du MCP6002 (quelques mV) mesuré puis retiré de chaque mesure
void zero() {
  ecran.clearDisplay(); ecran.setTextSize(1); ecran.setCursor(0, 0); ecran.print("Zero : ne pas toucher"); ecran.setCursor(0, 12); ecran.print("les pointes (en l'air)"); ecran.display();
  delay(1500);
  float s = 0; for (int i = 0; i < 8; i++) s += diff(true);
  offset = s / 8;
  if (fabs(offset) > 0.02) { Serial.println("Decalage anormal : " + String(offset * 1000, 1) + " mV (pointes touchees ? fils ?)"); offset = 0; }
}
void enregistre() { prefs.begin("bois", false); prefs.putInt("ess", ess); prefs.putInt("usage", usage); prefs.end(); }
float moyenne() { float s = 0; for (int i = 0; i < ng; i++) s += garde[i]; return ng ? s / ng : 0; }
void action(int b, bool lng) {
  if (b == 0) { ess = lng ? (ess + NB_ESS - 1) % NB_ESS : (ess + 1) % NB_ESS; enregistre(); }
  else if (lng) { usage = (usage + 1) % NB_USAGES; enregistre(); }
  else if (hum > 0 && hum < 90) { if (ng < 10) garde[ng++] = hum; else { for (int i = 1; i < 10; i++) garde[i - 1] = garde[i]; garde[9] = hum; } }
}
// boutons : appui court / appui long (1 s) ; les deux ensemble 3 s : moyenne remise à zéro
void boutons() {
  const int P[2] = {PIN_ESS, PIN_MES};
  if (digitalRead(PIN_ESS) == LOW && digitalRead(PIN_MES) == LOW && millis() - tA[1] > 3000 && appui[1]) { ng = 0; longFait[0] = longFait[1] = true; }
  for (int b = 0; b < 2; b++) {
    bool bas = digitalRead(P[b]) == LOW;
    if (bas && !appui[b]) { appui[b] = true; longFait[b] = false; tA[b] = millis(); }
    if (bas && appui[b] && !longFait[b] && millis() - tA[b] > 1000) { longFait[b] = true; action(b, true); }
    if (!bas && appui[b]) { appui[b] = false; if (!longFait[b] && millis() - tA[b] > 40) action(b, false); }
  }
}
String humTexte() { return rBois < 0 ? String("--") : hum < 7 ? String("<7%") : hum > 30 ? String(">30%") : String(hum, 1) + "%"; }
void afficher() {
  ecran.clearDisplay(); ecran.setTextColor(SSD1306_WHITE); ecran.setTextSize(1);
  ecran.setCursor(0, 0); ecran.print(ESS[ess].nom);
  ecran.setCursor(0, 10); ecran.print(USAGES[usage]); ecran.setCursor(92, 10); ecran.print(tBois, 0); ecran.print(tOk ? " C" : " C?");
  ecran.setTextSize(3); ecran.setCursor(0, 22); ecran.print(humTexte());
  ecran.setTextSize(1); ecran.setCursor(0, 46);
  if (!adsOk) ecran.print("ADS1115 absent (fils)"); else if (rBois < 0) ecran.print("Planter les pointes"); else ecran.print(verdict(hum));
  ecran.setCursor(0, 56);
  if (ng) { ecran.print("moy "); ecran.print(moyenne(), 1); ecran.print("% n="); ecran.print(ng); } else ecran.print(stable ? "stable" : rBois < 0 ? "" : "mesure...");
  ecran.setCursor(104, 56); ecran.print(poids, 0); ecran.print("g"); //@P
  if (bleCo) { ecran.setCursor(116, 0); ecran.print("BT"); }
  ecran.display();
}

void setup() {
  Serial.begin(115200);
  pinMode(PIN_EXC, OUTPUT); digitalWrite(PIN_EXC, HIGH);   // 3,3 V sur la pointe 1 (quelques nanoampères dans le bois)
  pinMode(PIN_ESS, INPUT_PULLUP); pinMode(PIN_MES, INPUT_PULLUP);
  Wire.begin();
  delay(500);   // l'écran doit être prêt avant d'être réglé (mise sous tension)
  ecran.begin(SSD1306_SWITCHCAPVCC, 0x3C); ecran.setTextColor(SSD1306_WHITE);
  adsOk = ads.begin(0x48);
  if (!adsOk) Serial.println("ADS1115 introuvable : verifier SDA = GPIO 21, SCL = GPIO 22, ADDR a GND");
  ds.begin(); ds.setWaitForConversion(false); ds.requestTemperatures();
  prefs.begin("bois", true); ess = prefs.getInt("ess", ESSENCE_DEPART) % NB_ESS; usage = prefs.getInt("usage", USAGE_DEPART) % NB_USAGES; prefs.end();
  balance.begin(16, 17); prefs.begin("bois", true); facteur = prefs.getFloat("fb", FACTEUR_BALANCE); prefs.end(); balance.set_scale(facteur); balance.tare(); //@P
  if (adsOk) zero();
  bleDebut();
}

void loop() {
  boutons();
  if (millis() - tMesure < 1000) { delay(10); return; }
  tMesure = millis();
  { float t = ds.getTempCByIndex(0); tOk = t > -30 && t < 84.5; tBois = tOk ? t : T_DEFAUT; ds.requestTemperatures(); }
  if (adsOk) { rBois = lireR(); hum = rBois < 0 ? -1 : humidite(rBois, tBois); }
  if (rBois > 0) { if (nh < 5) hist[nh++] = hum; else { for (int i = 1; i < 5; i++) hist[i - 1] = hist[i]; hist[4] = hum; } } else nh = 0;
  { float a = 99, b = -99; for (int i = 0; i < nh; i++) { a = min(a, hist[i]); b = max(b, hist[i]); } stable = nh >= 5 && b - a < 0.3; }
  if (balance.is_ready()) poids = balance.get_units(3); //@P
  String c = bleCommande();
  if (c == "?") bleLigne("app=bois ess=" + String(ESS[ess].nom) + " usage=" + String(USAGES[usage]) + " offset_mv=" + String(offset * 1000, 2));
  else if (c.startsWith("E")) { int e = c.substring(1).toInt(); if (e >= 0 && e < NB_ESS) { ess = e; enregistre(); } }
  else if (c.startsWith("U")) { int u = c.substring(1).toInt(); if (u >= 0 && u < NB_USAGES) { usage = u; enregistre(); } }
  else if (c == "G") action(1, false);
  else if (c == "Z") ng = 0;
  else if (c == "T") balance.tare(); //@P
  else if (c.startsWith("C") && c.length() > 1) { float g = c.substring(1).toFloat(); long brut = balance.get_value(10); if (g > 10 && brut != 0) { facteur = brut / g; balance.set_scale(facteur); prefs.begin("bois", false); prefs.putFloat("fb", facteur); prefs.end(); bleLigne("balance=etalonnee facteur=" + String(facteur, 2)); } } //@P
  String l = "app=bois mc=" + (rBois < 0 ? String("?") : String(hum, 1)) + " r=" + (rBois < 0 ? String("?") : String(rBois, 2)) + " t=" + String(tBois, 1) + " e=" + String(ess) + " u=" + String(usage) + " st=" + String(stable ? 1 : 0) + " n=" + String(ng) + (ng ? " moy=" + String(moyenne(), 1) : String(""));
  l += " m=" + String(poids, 1); //@P
  bleLigne(l);
  afficher();
}
`;
  function codeBois(p) {
    const pro = p.niveau === "pro", f1 = (x) => Number(x).toFixed(1), n0 = (x) => String(Math.round(Number(x)));
    const V = { NIV: pro ? "PRO" : "ATELIER", CORR: f1(p.corr), TDEF: f1(p.tdef), ESS: n0(p.ess), USAGE: n0(p.usageB), FB: f1(p.fb) };
    let c = CODE_BOIS.replace(/\{\{(\w+)\}\}/g, (m, k) => V[k]).replace(/^(const [^=\n]+= [^;\n]+;) +(\/\/.*)$/gm, (m, d, com) => d.padEnd(46) + " " + com);
    c = marques(c, pro);
    return c.replace("//@BLEINC\n", BLE_INC).replace("//@BLE\n", BLE_CODE(pro ? "Oodadou Bois Pro" : "Oodadou Bois") + "\n");
  }
  {
    const K0 = KITS.e_humidite_bois, base0 = K0.build, BASE_B = (p) => (p.niveau || "base") === "base", ESP_B = (p) => (p.niveau || "base") !== "base", PRO_B = (p) => p.niveau === "pro";
    const ESSENCES = ["Chêne", "Hêtre", "Frêne (≈ chêne)", "Châtaignier (≈ chêne)", "Charme (≈ hêtre)", "Érable (≈ hêtre)", "Merisier (≈ hêtre)", "Noyer (≈ hêtre)", "Bouleau", "Aulne", "Peuplier (≈ aulne)", "Pin sylvestre", "Pin maritime", "Épicéa, sapin", "Mélèze, douglas", "Bois de palette (≈ épicéa)"];
    K0.params = [{ id: "niveau", label: "Niveau", type: "sel", def: "base", options: [["base", "Base — Arduino Nano, pointes, bois de chauffage (10 à 28 %), 4 essences"], ["atelier", "Atelier — ESP32, bois d'œuvre et de chauffage (7 à 30 %), 16 essences, température, Bluetooth"], ["pro", "Pro — Atelier + balance de séchage : l'appli suit le séchage de chaque pièce (ébauches de tournage, planches)"]] },
      { id: "ess", prog: true, grp: GRP_MES, si: ESP_B, label: "Essence au démarrage", type: "sel", def: 0, options: ESSENCES.map((n, i) => [i, n]), aide: "Le bouton « essence » change l'essence (appui long : la précédente) ; la dernière choisie est retenue. « ≈ » : courbe d'une essence voisine, à vérifier une fois par la pesée au four." },
      { id: "usageB", prog: true, grp: GRP_MES, si: ESP_B, label: "Usage au démarrage", type: "sel", def: 0, options: [[0, "Bois de chauffage (sec sous 20 %)"], [1, "Meuble, intérieur chauffé (8 à 12 %)"], [2, "Extérieur, charpente (12 à 18 %)"], [3, "Tournage (ébauche verte, finition sous 15 %)"]], aide: "Ce que dit l'écran sous la mesure. Appui long sur le bouton « garder » : usage suivant." },
      { id: "corr", prog: true, grp: G_ETAL942, si: ESP_B, label: "Correction de l'humidité", unit: "points", type: "num", def: 0, min: -5, max: 5, step: 0.1, aide: "Après comparaison avec un humidimètre du commerce ou, mieux, la pesée au four (voir la fiche) : correction = vraie humidité − affichage." },
      { id: "tdef", prog: true, grp: G_ETAL942, si: ESP_B, label: "Température du bois sans sonde", unit: "°C", type: "num", def: 20, min: -10, max: 40, aide: "Utilisée seulement si la sonde DS18B20 est absente. Un bois à 5 °C mesuré comme s'il était à 20 °C paraît plus sec de 2 à 3 points." },
      { id: "fb", prog: true, grp: G_ETAL942, si: PRO_B, label: "Balance : lecture brute par gramme", type: "num", def: 420, min: 1, max: 100000, step: 0.1, aide: "Mieux : étalonner depuis l'appli (📶 Appareil Bluetooth › Balance › « Étalonner » avec un poids connu, par exemple 1 kg de sucre) ; la valeur est gardée dans la carte." }];
    K0.niveaux = [["base", "Base"], ["atelier", "Atelier"], ["pro", "Pro"]];
    K0.compare = [["Fonction", "taux d'humidité de 10 à 28 %, essence au choix, verdict « sec / presque / vert »", "7 à 30 % : bois d'œuvre, palettes, tournage et chauffage", "idem + suivi du séchage par pesée"], ["Mesure", "pont 10 MΩ sur l'entrée de la Nano", "suiveur MCP6002 + convertisseur 16 bits ADS1115, référence 100 MΩ, pointes isolées", "idem + balance (cellule 5 kg + HX711)"], ["Essences", "4 (corrections simples)", "16, courbes européennes (VTT 2000) + correction de température", "idem"], ["Téléphone", "—", "Bluetooth : mesures et carnet dans l'appli", "idem + suivi du séchage de chaque pièce (poids, humidité estimée, « sec »)"]];
    K0.evolution = "Atelier et Pro : même carte et même circuit de mesure ; Pro ajoute la balance.";
    K0.build = function (p) {
      if (BASE_B(p)) return base0.call(this, p);
      const pro = p.niveau === "pro", blocs = [], fils = [], runs = [], extra = [];
      blocs.push({ id: "mcu", k: "esp32", side: "M", titre: "ESP32 DevKit", pins: [["VIN ← USB 5 V", "+5V"], ["GND", "GND"], ["3V3 (sortie)", "3V3"]] });
      blocs.push({ id: "mes", side: "L", titre: "Circuit de mesure (MCP6002 + 100 MΩ)", pins: [["+5V (U1)", "+5V"], ["GND", "GND"], ["3V3 (pont BIAS)", "3V3"]], circuit: circuitBois() });
      blocs.push({ id: "pt", titre: "Pointes isolées (inox, pointe nue 3 à 4 mm, 30 mm d'écart)", side: "L", pins: [["pointe 1 (excitation)", null], ["pointe 2 (vers R1)", null]], nets: { "pointe 2 (vers R1)": "SONDE" } });
      fils.push({ a: "pt.pointe 1 (excitation)", b: "mcu.GPIO 25", t: "ON", lab: "3,3 V" });
      blocs.push({ id: "ads", k: "ads1115", side: "R", titre: "ADS1115 (I2C 0x48)", pins: [["VDD", "3V3"], ["GND", "GND"], ["SCL", null], ["SDA", null], ["ADDR", "GND"], ["ALRT (inutilisée, à la masse)", "GND"], ["A0 (sortie du suiveur)", null], ["A1 (pointe 1)", null], ["A2 (inutilisée, à la masse)", "GND"], ["A3 (point BIAS)", null]], nets: { "A0 (sortie du suiveur)": "SORTIE", "A3 (point BIAS)": "BIAS" } });
      fils.push({ a: "ads.SCL", b: "mcu.GPIO 22", t: "I2C" }, { a: "ads.SDA", b: "mcu.GPIO 21", t: "I2C" }, { a: "ads.A1 (pointe 1)", b: "mcu.GPIO 25", t: "AN" });
      blocs.push({ id: "ol", k: "oled", side: "R", titre: "Écran OLED (même bus I2C, 0x3C)", pins: [["VCC", "3V3"], ["GND", "GND"], ["SDA", null], ["SCL", null]] }); fils.push({ a: "ol.SDA", b: "mcu.GPIO 21", t: "I2C" }, { a: "ol.SCL", b: "mcu.GPIO 22", t: "I2C" });
      blocs.push({ id: "ds", k: "ds18", side: "L", titre: "DS18B20 étanche (contre le bois, ou dans un trou de 6 mm)", pins: [["rouge", "3V3"], ["noir", "GND"], ["jaune DATA (4,7 kΩ vers 3V3)", null]] }); fils.push({ a: "ds.jaune DATA (4,7 kΩ vers 3V3)", b: "mcu.GPIO 4", t: "DATA" });
      blocs.push({ id: "b1", k: "bouton", side: "R", titre: "Bouton « essence »", pins: [["contact 1", null], ["contact 2", "GND"]] }); fils.push({ a: "b1.contact 1", b: "mcu.GPIO 26", t: "ON" });
      blocs.push({ id: "b2", k: "bouton", side: "R", titre: "Bouton « garder la mesure » (appui long : usage)", pins: [["contact 1", null], ["contact 2", "GND"]] }); fils.push({ a: "b2.contact 1", b: "mcu.GPIO 27", t: "ON" });
      if (pro) { blocs.push({ id: "hx", k: "hx711", side: "L", titre: "HX711 (balance de séchage)", pins: [["E+ E− A+ A− ← cellule (rouge E+, noir E−, blanc A−, vert A+)", null], ["VCC", "3V3"], ["GND", "GND"], ["DT", null], ["SCK", null]] }); fils.push({ a: "hx.DT", b: "mcu.GPIO 16", t: "DATA" }, { a: "hx.SCK", b: "mcu.GPIO 17", t: "ON" });
        blocs.push({ id: "ce", k: "cellule", dehors: true, side: "L", titre: "Cellule de charge en barre 5 kg (sous le plateau)", pins: [] });
        extra.push(["Plateau de balance (contreplaqué 20 × 20 cm) + socle, entretoises : la cellule en porte-à-faux, fixée par 2 vis de chaque côté", 1, 6, "contreplaqué 10 mm + vis M4 / M5", "magasins de bricolage"]); }
      extra.push(["Ampli-op double MCP6002-I/P, DIP-8 (U1)", 1, 0.5, "Microchip MCP6002-I/P (Mouser 579-MCP6002-I/P)", "Mouser, Farnell"],
        ["Résistance 100 MΩ 1 % haute tension (R1) — référence de la mesure", 1, 9, "Ohmite MOX-400231006FE (DigiKey / Mouser)", "DigiKey, Mouser"],
        ["Résistances 1 MΩ, 6,8 kΩ, 100 Ω (R4, R2, R3) + condensateurs 1 nF film et 100 nF (C1, C2)", 1, 1.5, "1/4 W 1 % ; condensateurs céramique / film 2,54 mm", "Mouser, Gotronic"],
        ["2 pointes inox (vis Ø 3 × 30 ou clous) isolées par de la gaine thermo sauf les 3 à 4 derniers mm, dans un manche isolant (bois dur sec ou impression 3D), 30 mm d'écart", 1, 3, "vis inox A2 Ø 3 + gaine thermo 3,2 mm", "Würth, magasins"],
        ["Fil souple isolé 2 conducteurs court (pointes → boîtier), isolant PTFE (téflon) si possible", 1, 3, "câble 2 × 0,25 mm²", "RS, Conrad"],
        ["Plaque d'essai sans soudure 830 points + fils Dupont (le circuit de mesure reste monté dessus, propre et sec)", 1, 8, "plaque « MB-102 » + lot de fils mâle-mâle et mâle-femelle", "Gotronic, AZ-Delivery"],
        ["Boîtier (écran derrière une fenêtre, 2 boutons) + interrupteur", 1, 6, "boîtier ABS", "Conrad, RS"]);
      runs.push({ a: "Pointes → boîtier", L: 0.5, ref: "fil 2 conducteurs isolé, le plus court possible", note: "À 100 MΩ, l'humidité, la poussière et les doigts sur les pointes faussent la mesure : manche sec et propre, ne pas toucher les pointes pendant la mesure." });
      const code = codeBois(p), W = pro ? 0.9 : 0.8;
      const conc = ["Mesure : 3,3 V sur la pointe 1 ; le courant qui traverse le bois traverse aussi la résistance de référence de 100 MΩ (R1). Le convertisseur 16 bits ADS1115 lit les tensions aux bornes du bois et de R1 (en différentiel, calibre choisi tout seul jusqu'à ±0,256 V) : R du bois = 100 MΩ × V bois ÷ V R1, de 0,3 MΩ (bois trempé) à 50 000 MΩ (bois très sec).",
        "Le suiveur MCP6002 (courant d'entrée 1 pA) copie la tension de la pointe sans rien prélever ; sa sortie est posée sur 48 mV (BIAS) pour ne jamais toucher 0 V. Au démarrage, pointes en l'air, son petit décalage est mesuré puis retiré.",
        "Humidité : courbes résistance → humidité de 7 essences européennes (Forsén et Tarvainen, VTT, 2000 : pin, épicéa, bouleau, chêne, hêtre, aulne, mélèze), étendues à 9 autres par essence voisine (« ≈ »), puis correction de la température du bois (sonde DS18B20). Pointes isolées sauf au bout : on mesure à la profondeur de la pointe (le tiers de l'épaisseur donne l'humidité moyenne d'une planche).",
        "Précision : ± 1 à 2 points entre 8 et 25 % après la « correction » réglée une fois (pesée au four) ; au-delà de 30 % (bois vert, au-dessus du point de saturation des fibres) la mesure électrique n'est plus fiable : l'écran affiche « >30% ».",
        "Bluetooth : humidité, résistance, température, essence et moyenne partent chaque seconde vers l'appli (📶 Appareil Bluetooth : carnet de mesures" + (pro ? ", suivi du séchage" : "") + ") ; l'appli peut aussi changer l'essence et l'usage."];
      if (pro) conc.push("Balance de séchage : la méthode des tourneurs (peser l'ébauche jusqu'à poids stable). L'appli garde chaque pièce : poids de départ et humidité de départ (mesurée aux pointes), puis chaque pesée ; elle calcule l'humidité du moment (poids ÷ poids sec − 1) et dit « sèche » quand le poids ne baisse presque plus.");
      const mont = ["Câbler le circuit de mesure sur la plaque d'essai avec « 🔌 Câblage pas à pas » (MCP6002 encoche à droite ; R1 de 100 MΩ courte, en l'air, sans toucher les autres fils).", "Pointes : 2 vis ou clous inox à 30 mm d'écart dans un manche ; gaine thermo sur toute la longueur sauf les 3 à 4 derniers mm (seule la pointe mesure).", "Sonde DS18B20 : la poser contre le bois (ou dans un trou de 6 mm) quelques minutes ; sinon elle donne l'air ambiant, bien si le bois est stocké au même endroit.", "Mesurer : planter les pointes dans le sens du fil, à 1/3 de l'épaisseur, loin des bouts (30 cm) ; attendre « stable ». Bois de chauffage : sur une face fraîchement fendue.", "Étalonner une fois : couper un échantillon, le mesurer, le peser, le sécher au four à 103 °C jusqu'à poids constant (24 h), le repeser : vraie humidité = (poids avant − poids sec) ÷ poids sec ; régler « Correction »."];
      if (pro) mont.push("Balance : la cellule de charge en porte-à-faux entre le socle et le plateau (flèche dans le sens de la charge) ; tare à vide au démarrage, puis étalonnage depuis l'appli avec un poids connu (1 kg de sucre).");
      const ess2 = [["Pointes en l'air", "« Planter les pointes » (aucun courant)"], ["Pointes reliées par une résistance de 10 MΩ", "R ≈ 10 MΩ (« r=10.0 » dans l'appli)"], ["Planche sèche du commerce (intérieur)", "8 à 12 %"], ["Bûche de l'année / bûche de 2 ans", "plus de 25 % / moins de 20 %"], ["Appli › Mes appareils › 📶 Appareil Bluetooth", "l'humidité arrive chaque seconde"]];
      if (pro) ess2.push(["Balance : 1 kg de sucre après étalonnage", "1 000 g ± 5 g"]);
      return { boitier: "meuble", lieu: "dans le boîtier", plaqueL: 110, railsEssai: undefined, autonome: ["Petite batterie USB 5 000 mAh + câble court (ou bloc USB 5 V à l'établi)", 12, "batterie USB 5 000 mAh", "magasins"], bilanAlim: ["ESP32 (Bluetooth) + écran" + (pro ? " + balance" : "") + " ≈ " + fr(W, 1) + " W : une batterie USB de 5 000 mAh tient environ " + Math.round(18.5 / W) + " h."],
        blocs, fils, runs, extra, w12: 0, code, biblio: ["Adafruit SSD1306", "Adafruit GFX Library", "Adafruit ADS1X15", "OneWire", "DallasTemperature (Miles Burton)"].concat(pro ? ["HX711 (Bogdan Necula)"] : []), horsTotal: "", ble: true, classeur: false,
        conception: conc, montage: mont, essais: ess2,
        chaine: () => [[{ t: "Batterie USB", c: "#f08c00" }, { t: "ESP32 Bluetooth\n+ écran", c: "#1c7ed6" }, { t: "MCP6002 + ADS1115\n(mesure)", c: "#7048e8" }, { t: "Pointes isolées", c: "#2b8a3e" }].concat(pro ? [{ t: "Balance\nHX711", c: "#2b8a3e" }] : [])],
        alertes: ["Bois traité (autoclave, ignifugé), bois gelé, bois mouillé en surface : la mesure électrique est faussée.", "Four à 103 °C pour la pesée de contrôle : échantillon petit, four surveillé, jamais de bois résineux qui suinte."] };
    };
  }
  if (G.ELEC && !G.ELEC.some((x) => x.id === "e_ph")) G.ELEC.push({ id: "e_ph", titre: "pH-mètre : piscine, eau, terre du jardin, moût de fruits (Bluetooth ou Wi-Fi)", carte: "ESP32", niveau: "Débutant", liens: [], resume: "Une sonde pH et une sonde de température : de poche, il mesure les liquides (piscine, eau d'arrosage, aquarium, moût de fruits à fermenter) et la terre du jardin (1 volume de terre + 5 volumes d'eau), et envoie les mesures sur le téléphone en Bluetooth ; version piscine, la sonde reste dans l'eau : alertes pH trop bas / trop haut, page web, « Mes appareils ». Étalonnage guidé avec les solutions tampon.", materiel: [["Voir la réalisation clé en main", 1, 0]], cablage: [], biblio: [], code: CODE_PH, etapes: [] });
  // =====================================================================================================
  // 9.53 : journal des portes — base Bluetooth SANS Wi-Fi (ouvertures et fermetures horodatées, relevées par le téléphone)
  // Jusqu'à 4 portes, chacune avec un contact magnétique filaire OU un capteur sans fil Shelly BLU Door/Window (BTHome).
  // Journal de 12 octets par événement dans la mémoire de la carte (LittleFS, 2 fichiers qui se relaient), heure de la
  // DS3231 à pile. Le téléphone (écran « 📶 Appareil Bluetooth ») donne le code d'accès, remet l'heure, télécharge.
  const CODE_PORTES = String.raw`// =====================================================================================================
// JOURNAL DES PORTES — base Bluetooth, sans Wi-Fi (appli Atelier Créateur, montage « Journal des portes »)
// Chaque ouverture et chaque fermeture est notée (porte, date, heure) dans la mémoire de la carte, gardée sans courant.
// Portes : contact magnétique filaire (2 fils jusqu'à la base) ou capteur sans fil Shelly BLU Door/Window (format BTHome).
// Heure : horloge DS3231 à pile CR2032, remise à l'heure par le téléphone à chaque relevé.
// Relevé : appli Atelier Créateur › 📶 Appareil Bluetooth, à moins de 10 m, avec le code d'accès ci-dessous.
// Sans l'appli : nRF Connect ou Serial Bluetooth Terminal, rubrique UART : « P=code », puis « ? » et « L=0 ».
// Écrit pour le paquet esp32 3.3.x (Arduino IDE), carte « ESP32 Dev Module ». Aucune bibliothèque à installer.
#include <Wire.h>
#include <LittleFS.h>
#include <Preferences.h>
#include <BLEDevice.h>
#include <BLEServer.h>
#include <BLEUtils.h>
#include <BLE2902.h>
#include <BLEScan.h>
#include <BLEAdvertisedDevice.h>

#define NB_PORTES 1                                   // portes surveillées (1 à 4)
const bool SANS_FIL[4] = { false, false, false, false };   // true : capteur sans fil Shelly BLU ; false : contact filaire
const uint8_t BROCHE[4] = { 25, 26, 27, 32 };          // contact filaire : entre cette broche et GND
const bool CONTACT_NF = true;                          // true : contact fermé quand la porte est fermée (le plus courant)
const int ANTI_REBOND_MS = 80;                         // un changement doit durer 80 ms pour compter
const int OUVERTE_LONGUE_MIN = 15;                     // « restée ouverte » noté au bout de 15 min (0 = jamais)
const int CAPACITE = 5000;                             // événements gardés ; au-delà, les plus anciens sont remplacés
const char* CODE_ACCES = "";                           // code demandé par l'appli avant de lire ou d'effacer le journal
const char* NOM_BLE = "Oodadou Portes";
const int LED = 2;                                     // voyant bleu de la carte

// types (déclarés avant toute fonction : Arduino IDE ajoute les prototypes des fonctions en tête du programme)
struct Ev { uint32_t i, t; uint8_t p, e, f, b; };      // journal : n°, heure, porte (0 = la base), événement, drapeaux, pile (255 : sans)
struct Porte { int etat = -1; bool brut = false; unsigned long tBrut = 0, tOuv = 0; uint32_t depuis = 0; bool longue = false; String nom; };
struct Capteur { String mac; int rssi = 0, pile = -1; unsigned long vu = 0; bool faible = false, chiffre = false; };   // capteur sans fil appris
struct Annonce { char mac[18]; int8_t etat, rssi; int16_t pile, pid; bool chiffre; };   // annonce reçue par la tâche Bluetooth
struct Candidat { char mac[18]; int8_t etat; };       // capteur vu pendant l'apprentissage

Preferences pref;
portMUX_TYPE verrou = portMUX_INITIALIZER_UNLOCKED;   // échanges avec la tâche Bluetooth
volatile bool bleCo = false;
bool autorise = false;
unsigned long tEclair = 0;
void bleLigne(String l);

// ---------- heure : horloge DS3231 (heure UTC), lue au démarrage puis toutes les heures ----------
const uint8_t DS3231 = 0x68;
int horloge = 0;                         // 0 : horloge absente ; 1 : présente mais heure perdue (pile) ; 2 : à l'heure
bool heureOk = false;                    // false : heures notées en secondes depuis le démarrage (« heure inconnue »)
uint32_t epochRef = 0; unsigned long msRef = 0;
uint32_t maintenant() { return heureOk ? epochRef + (millis() - msRef) / 1000 : millis() / 1000; }
void recale(uint32_t e) { epochRef = e; msRef = millis(); heureOk = true; }
uint8_t deBcd(uint8_t b) { return (b >> 4) * 10 + (b & 0x0F); }
uint8_t enBcd(uint8_t v) { return ((v / 10) << 4) | (v % 10); }
// jours depuis le 1er janvier 1970 ↔ date du calendrier
int32_t jours1970(int a, int m, int j) {
  a -= m <= 2; int32_t era = a / 400, yoe = a - era * 400, doy = (153 * (m > 2 ? m - 3 : m + 9) + 2) / 5 + j - 1;
  return era * 146097 + yoe * 365 + yoe / 4 - yoe / 100 + doy - 719468;
}
void dateDe(int32_t z, int& a, int& m, int& j) {
  z += 719468; int32_t era = z / 146097, doe = z - era * 146097, yoe = (doe - doe / 1460 + doe / 36524 - doe / 146096) / 365;
  int32_t doy = doe - (365 * yoe + yoe / 4 - yoe / 100), mp = (5 * doy + 2) / 153;
  j = doy - (153 * mp + 2) / 5 + 1; m = mp < 10 ? mp + 3 : mp - 9; a = yoe + era * 400 + (m <= 2);
}
int lireHorloge(uint32_t& e) {
  uint8_t r[7];
  Wire.beginTransmission(DS3231); Wire.write((uint8_t)0x00); if (Wire.endTransmission() != 0) return 0;
  if (Wire.requestFrom((int)DS3231, 7) != 7) return 0;
  for (int i = 0; i < 7; i++) r[i] = Wire.read();
  Wire.beginTransmission(DS3231); Wire.write((uint8_t)0x0F); if (Wire.endTransmission() != 0) return 0;
  if (Wire.requestFrom((int)DS3231, 1) != 1) return 0;
  if (Wire.read() & 0x80) return 1;      // drapeau OSF : l'horloge s'est arrêtée (pile vide ou retirée), son heure est fausse
  int h = r[2] & 0x40 ? deBcd(r[2] & 0x1F) % 12 + (r[2] & 0x20 ? 12 : 0) : deBcd(r[2] & 0x3F);
  int s = deBcd(r[0] & 0x7F), mi = deBcd(r[1] & 0x7F), j = deBcd(r[4] & 0x3F), mo = deBcd(r[5] & 0x1F), a = 2000 + deBcd(r[6]);
  if (s > 59 || mi > 59 || h > 23 || j < 1 || j > 31 || mo < 1 || mo > 12 || a < 2024) return 1;
  e = (uint32_t)jours1970(a, mo, j) * 86400UL + h * 3600UL + mi * 60UL + s;
  return 2;
}
bool ecrireHorloge(uint32_t e) {
  int a, m, j; dateDe(e / 86400, a, m, j); uint32_t s = e % 86400;
  Wire.beginTransmission(DS3231); Wire.write((uint8_t)0x00);
  Wire.write(enBcd(s % 60)); Wire.write(enBcd(s / 60 % 60)); Wire.write(enBcd(s / 3600)); Wire.write(enBcd((e / 86400 + 3) % 7 + 1));
  Wire.write(enBcd(j)); Wire.write(enBcd(m)); Wire.write(enBcd(a % 100));
  if (Wire.endTransmission() != 0) return false;
  Wire.beginTransmission(DS3231); Wire.write((uint8_t)0x0F); Wire.write((uint8_t)0x00);   // efface OSF : l'heure est bonne
  return Wire.endTransmission() == 0;
}

// ---------- journal : 12 octets par événement, dans 2 fichiers qui se relaient (mémoire LittleFS de la carte) ----------
// événements : 0 fermée, 1 ouverte, 2 démarrage de la base, 3 heure réglée, 4 journal vidé, 5 pile faible,
//              6 restée ouverte, 7 capteur sans fil appris, 8 capteur sans fil oublié
// drapeaux : 1 = heure inconnue (t en secondes depuis le démarrage), 2 = état trouvé au démarrage
const uint32_t MOITIE = CAPACITE / 2;
const char* FJ[2] = { "/portes0.bin", "/portes1.bin" };
bool fsOk = false, vieux = false;
int courant = 0;
uint32_t prochain = 0, nCourant = 0, debutCourant = 0, debutVieux = 0;
uint32_t nbDans(int k) { if (!LittleFS.exists(FJ[k])) return 0; File f = LittleFS.open(FJ[k], "r"); if (!f) return 0; uint32_t n = f.size() / sizeof(Ev); f.close(); return n; }
bool lireEv(int k, uint32_t pos, Ev& v) {
  if (!LittleFS.exists(FJ[k])) return false; File f = LittleFS.open(FJ[k], "r"); if (!f) return false;
  bool ok = f.seek(pos * sizeof(Ev)) && f.read((uint8_t*)&v, sizeof(Ev)) == sizeof(Ev); f.close(); return ok;
}
void repare(int k) {   // courant coupé pendant une écriture : on ne garde que les événements entiers
  if (!LittleFS.exists(FJ[k])) return; File f = LittleFS.open(FJ[k], "r"); if (!f) return;
  size_t t = f.size(); if (t % sizeof(Ev) == 0) { f.close(); return; }
  File g = LittleFS.open("/portes.tmp", "w"); uint8_t b[sizeof(Ev)];
  for (size_t n = t / sizeof(Ev); n && g; n--) { if (f.read(b, sizeof(Ev)) != sizeof(Ev)) break; g.write(b, sizeof(Ev)); }
  f.close(); if (g) g.close(); LittleFS.remove(FJ[k]); LittleFS.rename("/portes.tmp", FJ[k]);
}
void journalDebut() {
  fsOk = LittleFS.begin(true);   // tout premier démarrage : la mémoire est préparée (quelques secondes)
  if (!fsOk) { Serial.println("Mémoire de la carte (LittleFS) impossible à préparer : le journal ne sera pas gardé"); return; }
  repare(0); repare(1);
  uint32_t n0 = nbDans(0), n1 = nbDans(1); Ev a, b, x;
  bool ok0 = n0 && lireEv(0, n0 - 1, a), ok1 = n1 && lireEv(1, n1 - 1, b);
  courant = ok1 && (!ok0 || b.i > a.i) ? 1 : 0;
  nCourant = courant ? n1 : n0;
  prochain = courant ? (ok1 ? b.i + 1 : 0) : (ok0 ? a.i + 1 : 0);
  debutCourant = nCourant && lireEv(courant, 0, x) ? x.i : prochain;
  vieux = (courant ? n0 : n1) > 0 && lireEv(courant ^ 1, 0, x) && x.i < debutCourant; debutVieux = vieux ? x.i : debutCourant;
}
uint32_t premier() { return vieux ? debutVieux : debutCourant; }
bool evNumero(uint32_t k, Ev& v) {
  if (vieux && k >= debutVieux && k < debutCourant) return lireEv(courant ^ 1, k - debutVieux, v);
  if (k >= debutCourant && k < prochain) return lireEv(courant, k - debutCourant, v);
  return false;
}
void envoieEv(const Ev& v) {
  String l = "j=" + String(v.i) + " t=" + String(v.t) + " p=" + String((int)v.p) + " e=" + String((int)v.e);
  if (v.f) l += " f=" + String((int)v.f);
  if (v.b != 255) l += " b=" + String((int)v.b);
  bleLigne(l);
}
const char* NOM_EV[9] = { "fermée", "ouverte", "démarrage de la base", "heure réglée", "journal vidé", "pile faible", "restée ouverte", "capteur appris", "capteur oublié" };
void noter(uint8_t p, uint8_t e, uint8_t pile, uint8_t f) {   // pile : 255 si sans objet ; f : drapeaux
  Ev v = { prochain, maintenant(), p, e, (uint8_t)(f | (heureOk ? 0 : 1)), pile };
  if (fsOk) {
    if (nCourant >= MOITIE) { courant ^= 1; LittleFS.remove(FJ[courant]); debutVieux = debutCourant; vieux = true; nCourant = 0; }
    if (nCourant == 0) debutCourant = prochain;
    File fi = LittleFS.open(FJ[courant], "a");
    if (fi && fi.write((uint8_t*)&v, sizeof(Ev)) == sizeof(Ev)) nCourant++; else { fsOk = false; Serial.println("Écriture du journal impossible : mémoire de la carte en panne"); }
    if (fi) fi.close();
  }
  prochain++;
  Serial.println("Événement n°" + String(v.i) + " : " + (p ? "porte " + String((int)p) + " " : String("")) + NOM_EV[e < 9 ? e : 0] + (heureOk ? String("") : String(" (heure inconnue)")));
  if (bleCo && autorise) envoieEv(v);   // en direct dans l'appli
  tEclair = millis();
}
void effacer() {
  if (fsOk) { LittleFS.remove(FJ[0]); LittleFS.remove(FJ[1]); }
  courant = 0; nCourant = 0; vieux = false; debutCourant = debutVieux = prochain;
  noter(0, 4, 255, 0);   // le numéro des événements continue : l'appli sait ce qu'elle a déjà
}

// ---------- portes ----------
Porte P[4];
bool ouverteFil(int k) { bool haut = digitalRead(BROCHE[k]) == HIGH; return CONTACT_NF ? haut : !haut; }   // fil coupé = vue ouverte
void changeEtat(int k, int o, uint8_t pile, uint8_t f) {
  P[k].etat = o; P[k].depuis = maintenant();
  if (o == 1) { P[k].tOuv = millis(); P[k].longue = false; }
  noter(k + 1, o, pile, f);
}
String nomPropre(String s, int k) {   // 16 octets au plus, sans caractère de commande ni = < > " & ; vide : « Porte n »
  String r = "";
  for (unsigned int i = 0; i < s.length() && r.length() < 16; i++) { char c = s[i]; if ((uint8_t)c >= 0x20 && c != '=' && c != '<' && c != '>' && c != '"' && c != '&') r += c; }
  r.trim(); return r.length() ? r : "Porte " + String(k + 1);
}

// ---------- capteurs sans fil : Shelly BLU Door/Window (annonces Bluetooth au format BTHome v2, non chiffrées) ----------
Capteur C[4];
Annonce fileA[16]; volatile uint8_t aTete = 0, aQueue = 0;
BLEScan* scan = nullptr; volatile bool scanArrete = false;
int apprend = 0; unsigned long tApprend = 0; bool vuChiffre = false;
Candidat cand[8]; int nCand = 0;
int tailleBTHome(uint8_t id) {   // octets de chaque mesure BTHome, jusqu'à 0x2D (fenêtre) : de quoi sauter celles d'avant
  static const int8_t T[0x2E] = { 1, 1, 2, 2, 3, 3, 2, 2, 2, 1, 3, 3, 2, 2, 2, 1, 1, 1, 2, 2, 2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1,
                                  1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1 };
  return id < 0x2E ? T[id] : -1;
}
// annonce reçue → état (1 ouvert, 0 fermé, -1 absent), pile (%), n° de paquet ; false si ce n'est pas du BTHome v2 lisible
bool lireBTHome(const uint8_t* a, size_t n, int& etat, int& pile, int& pid, bool& chiffre) {
  etat = -1; pile = -1; pid = -1; chiffre = false;
  for (size_t i = 0; i + 1 < n;) {
    uint8_t L = a[i]; if (L == 0 || i + 1 + L > n) return false;
    const uint8_t* d = a + i + 1;   // d[0] : type ; données de service 0x16, UUID 0xFCD2 (BTHome) écrit à l'envers
    if (d[0] == 0x16 && L >= 4 && d[1] == 0xD2 && d[2] == 0xFC) {
      uint8_t info = d[3];
      if ((info >> 5) != 2) return false;            // BTHome version 2 seulement
      if (info & 0x01) { chiffre = true; return false; }   // chiffré : illisible sans la clé du capteur
      for (size_t j = 4; j < L;) {
        int t = tailleBTHome(d[j]); if (t < 0 || j + 1 + t > L) break;
        uint8_t id = d[j], v = d[j + 1];
        if (id == 0x00) pid = v; else if (id == 0x01) pile = v;
        else if (id == 0x2D || id == 0x1A || id == 0x11) { etat = v ? 1 : 0; break; }   // fenêtre, porte, ouverture
        j += 1 + t;
      }
      return true;
    }
    i += 1 + L;
  }
  return false;
}
class Ecoute : public BLEAdvertisedDeviceCallbacks {   // tâche Bluetooth : on recopie, la boucle traite
  void onResult(BLEAdvertisedDevice d) {
    int etat, pile, pid; bool chiffre;
    if (!lireBTHome(d.getPayload(), d.getPayloadLength(), etat, pile, pid, chiffre) && !chiffre) return;
    Annonce x; String m = d.getAddress().toString(); m.toLowerCase(); strncpy(x.mac, m.c_str(), 17); x.mac[17] = 0;
    x.etat = etat; x.rssi = d.getRSSI(); x.pile = pile; x.pid = pid; x.chiffre = chiffre;
    portENTER_CRITICAL(&verrou);
    uint8_t s = (aTete + 1) % 16; if (s != aQueue) { fileA[aTete] = x; aTete = s; }
    portEXIT_CRITICAL(&verrou);
  }
};
void scanFini(BLEScanResults r) { scanArrete = true; }
void scanRelance() { scanArrete = false; scan->clearResults(); scan->start(0, scanFini, false); }   // 0 : sans fin
void envoiePorte(int k);
void traiteAnnonce(const Annonce& x) {
  for (int k = 0; k < NB_PORTES; k++) if (SANS_FIL[k] && C[k].mac.length() && C[k].mac == x.mac) {
    C[k].vu = millis(); C[k].rssi = x.rssi; C[k].chiffre = x.chiffre; if (x.chiffre) return;
    if (x.pile >= 0) { C[k].pile = x.pile; if (x.pile < 20 && !C[k].faible) { C[k].faible = true; noter(k + 1, 5, x.pile, 0); } else if (x.pile >= 30) C[k].faible = false; }
    if (x.etat >= 0 && x.etat != P[k].etat) changeEtat(k, x.etat, x.pile >= 0 ? x.pile : 255, P[k].etat < 0 ? 2 : 0);
    return;
  }
  if (!apprend) return;
  if (x.chiffre) { vuChiffre = true; return; }
  if (x.etat < 0) return;
  int i = 0; while (i < nCand && strcmp(cand[i].mac, x.mac)) i++;
  if (i == nCand) { if (nCand < 8) { strcpy(cand[nCand].mac, x.mac); cand[nCand].etat = x.etat; nCand++; } return; }
  if (cand[i].etat == x.etat) return;
  // le capteur qui change d'état pendant l'apprentissage est celui de la porte qu'on ouvre et ferme
  int k = apprend - 1; apprend = 0; nCand = 0;
  C[k].mac = x.mac; C[k].vu = millis(); C[k].rssi = x.rssi; C[k].pile = x.pile; C[k].faible = false; C[k].chiffre = false;
  pref.putString(("m" + String(k + 1)).c_str(), C[k].mac);
  noter(k + 1, 7, x.pile >= 0 ? x.pile : 255, 0);
  P[k].etat = x.etat; P[k].depuis = maintenant(); if (x.etat == 1) { P[k].tOuv = millis(); P[k].longue = false; }
  bleLigne("appris=" + String(k + 1) + " mac=" + C[k].mac); envoiePorte(k);
}

// ---------- Bluetooth : service « UART Nordic », lignes de texte « cle=valeur » ----------
#define NUS_SERVICE "6E400001-B5A3-F393-E0A9-E50E24DCCA9E"
#define NUS_RX      "6E400002-B5A3-F393-E0A9-E50E24DCCA9E"
#define NUS_TX      "6E400003-B5A3-F393-E0A9-E50E24DCCA9E"
BLECharacteristic* bleTx = nullptr;
char cmds[4][24]; volatile uint8_t cTete = 0, cQueue = 0;
int essais = 0; unsigned long tBloque = 0; bool bloque = false;
bool enEnvoi = false; uint32_t envoiDe = 0, envoiA = 0;
String idBase;
class BleServeur : public BLEServerCallbacks {
  void onConnect(BLEServer* s) { bleCo = true; }
  void onDisconnect(BLEServer* s) { bleCo = false; BLEDevice::startAdvertising(); }   // de nouveau visible
};
class BleRecoit : public BLECharacteristicCallbacks {
  void onWrite(BLECharacteristic* c) {
    String v = c->getValue(); v.trim(); char b[24]; v.toCharArray(b, sizeof(b));
    portENTER_CRITICAL(&verrou);
    uint8_t s = (cTete + 1) % 4; if (s != cQueue) { memcpy(cmds[cTete], b, sizeof(b)); cTete = s; }
    portEXIT_CRITICAL(&verrou);
  }
};
void bleLigne(String l) {   // une ligne, par morceaux de 20 octets : toutes les applis la reçoivent en entier
  if (!bleCo || !bleTx) return;
  l += "\n";
  for (unsigned int i = 0; i < l.length(); i += 20) { String m = l.substring(i, i + 20); bleTx->setValue((uint8_t*)m.c_str(), m.length()); bleTx->notify(); delay(10); }
}
void envoiePorte(int k) {
  String l = "porte=" + String(k + 1) + " fil=" + String(SANS_FIL[k] ? 0 : 1);
  if (SANS_FIL[k] && !C[k].mac.length()) l += " appris=0";
  else {
    if (SANS_FIL[k]) l += " appris=1";
    l += " etat=" + String(P[k].etat < 0 ? 9 : P[k].etat) + " depuis=" + String(P[k].depuis);
    if (SANS_FIL[k] && C[k].pile >= 0) l += " pile=" + String(C[k].pile);
    if (SANS_FIL[k] && C[k].vu) l += " signal=" + String(C[k].rssi) + " vu=" + String((millis() - C[k].vu) / 1000);
    if (SANS_FIL[k] && C[k].chiffre) l += " chiffre=1";
  }
  String n = P[k].nom; n.replace(" ", "_");
  bleLigne(l + " nom=" + n);
}
void envoieInfo() {
  String l = "app=portes v=1 id=" + idBase + " auth=" + String(autorise ? 1 : 0);
  if (autorise) l += " n=" + String(NB_PORTES) + " cap=" + String(CAPACITE) + " d=" + String(premier()) + " f=" + String(prochain) + " h=" + String(maintenant()) +
    " heure=" + String(heureOk ? 1 : 0) + " horloge=" + String(horloge) + " mem=" + String(fsOk ? 1 : 0);
  bleLigne(l);
  if (autorise) for (int k = 0; k < NB_PORTES; k++) envoiePorte(k);
}
void commande(String c) {
  Serial.println("Commande reçue : " + (c.startsWith("P=") ? String("P=******") : c));
  if (c == "?") { envoieInfo(); return; }
  if (c.startsWith("P=")) {   // code d'accès : 5 essais, puis 10 min de blocage
    if (bloque && millis() - tBloque < 600000UL) { bleLigne("auth=bloque reste=" + String((600000UL - (millis() - tBloque)) / 1000)); return; }
    bloque = false;
    if (c.substring(2) == CODE_ACCES) { autorise = true; essais = 0; bleLigne("auth=1"); return; }
    if (++essais >= 5) { essais = 0; bloque = true; tBloque = millis(); bleLigne("auth=bloque reste=600"); }
    else bleLigne("auth=0 essais=" + String(5 - essais));
    return;
  }
  if (!autorise) { bleLigne("auth=0"); return; }
  if (c.startsWith("T=")) {   // heure du téléphone (UTC, secondes depuis 1970)
    uint32_t e = strtoul(c.c_str() + 2, nullptr, 10);
    if (e < 1700000000UL) { bleLigne("err=heure"); return; }
    long ecart = (long)e - (long)maintenant(); bool avant = heureOk;
    if (horloge) horloge = ecrireHorloge(e) ? 2 : 0;
    recale(e);
    if (!avant || ecart > 60 || ecart < -60) noter(0, 3, 255, 0);
    bleLigne("heure=" + String(maintenant()));
    return;
  }
  if (c == "L" || c.startsWith("L=")) {   // journal à partir du n° donné : un événement par tour de boucle
    uint32_t de = c.length() > 2 ? strtoul(c.c_str() + 2, nullptr, 10) : 0;
    envoiDe = de > premier() ? de : premier(); envoiA = prochain; enEnvoi = true; return;
  }
  if (c == "EFFACE") { effacer(); bleLigne("efface=1"); return; }
  int k = c.length() >= 2 ? c[1] - '1' : -1;
  if (c.length() >= 3 && c[0] == 'N' && c[2] == '=' && k >= 0 && k < NB_PORTES) {   // nom de la porte
    P[k].nom = nomPropre(c.substring(3), k); pref.putString(("n" + String(k + 1)).c_str(), P[k].nom); envoiePorte(k); return;
  }
  if (c.length() == 2 && (c[0] == 'A' || c[0] == 'O') && k >= 0 && k < NB_PORTES && SANS_FIL[k]) {
    if (c[0] == 'A') { apprend = k + 1; tApprend = millis(); nCand = 0; vuChiffre = false; bleLigne("apprend=" + String(k + 1) + " reste=60"); }
    else { C[k].mac = ""; C[k].pile = -1; C[k].vu = 0; pref.remove(("m" + String(k + 1)).c_str()); P[k].etat = -1; noter(k + 1, 8, 255, 0); bleLigne("oublie=" + String(k + 1)); envoiePorte(k); }
    return;
  }
  bleLigne("err=commande");
}
void bleDebut() {
  BLEDevice::init(NOM_BLE);
  BLEServer* s = BLEDevice::createServer(); s->setCallbacks(new BleServeur());
  BLEService* sv = s->createService(NUS_SERVICE);
  bleTx = sv->createCharacteristic(NUS_TX, BLECharacteristic::PROPERTY_NOTIFY);
  bleTx->addDescriptor(new BLE2902());
  BLECharacteristic* rx = sv->createCharacteristic(NUS_RX, BLECharacteristic::PROPERTY_WRITE | BLECharacteristic::PROPERTY_WRITE_NR);
  rx->setCallbacks(new BleRecoit());
  sv->start();
  BLEAdvertising* a = BLEDevice::getAdvertising(); a->addServiceUUID(NUS_SERVICE); a->setScanResponse(true);
  BLEDevice::startAdvertising();
  bool radio = false; for (int k = 0; k < NB_PORTES; k++) radio = radio || SANS_FIL[k];
  if (radio) {   // écoute des capteurs sans fil, en continu (annonces répétées comprises : elles portent l'état)
    scan = BLEDevice::getScan(); scan->setAdvertisedDeviceCallbacks(new Ecoute(), true);
    scan->setActiveScan(false); scan->setInterval(100); scan->setWindow(60); scanRelance();
  }
}

void setup() {
  Serial.begin(115200); delay(200);
  pinMode(LED, OUTPUT);
  for (int k = 0; k < NB_PORTES; k++) if (!SANS_FIL[k]) pinMode(BROCHE[k], INPUT_PULLUP);
  Wire.begin(21, 22);
  uint32_t e; horloge = lireHorloge(e); if (horloge == 2) recale(e);
  Serial.println(horloge == 2 ? "Horloge DS3231 : à l'heure" : horloge ? "Horloge DS3231 : heure perdue (pile ?), le téléphone la remettra à l'heure" : "Horloge DS3231 introuvable (câblage SDA → 21, SCL → 22 ?)");
  char b[8]; snprintf(b, sizeof(b), "%06x", (unsigned int)((ESP.getEfuseMac() >> 24) & 0xFFFFFF)); idBase = String(b);
  pref.begin("portes", false);
  for (int k = 0; k < NB_PORTES; k++) { P[k].nom = pref.getString(("n" + String(k + 1)).c_str(), "Porte " + String(k + 1)); C[k].mac = pref.getString(("m" + String(k + 1)).c_str(), ""); }
  journalDebut();
  noter(0, 2, 255, 0);   // démarrage (après une coupure de courant, par exemple)
  for (int k = 0; k < NB_PORTES; k++) if (!SANS_FIL[k]) { P[k].brut = ouverteFil(k); P[k].tBrut = millis(); changeEtat(k, P[k].brut ? 1 : 0, 255, 2); }
  bleDebut();
  Serial.println("Base « " + String(NOM_BLE) + " » prête : " + String(NB_PORTES) + " porte(s), " + String(prochain - premier()) + " événement(s) en mémoire");
}

void loop() {
  static bool co = false;
  if (bleCo != co) { co = bleCo; autorise = co && !CODE_ACCES[0]; enEnvoi = false; Serial.println(co ? "Téléphone connecté" : "Téléphone déconnecté"); }
  while (cQueue != cTete) {   // commandes du téléphone
    char b[24]; portENTER_CRITICAL(&verrou); memcpy(b, cmds[cQueue], sizeof(b)); cQueue = (cQueue + 1) % 4; portEXIT_CRITICAL(&verrou);
    commande(String(b));
  }
  while (aQueue != aTete) {   // annonces des capteurs sans fil
    Annonce x; portENTER_CRITICAL(&verrou); x = fileA[aQueue]; aQueue = (aQueue + 1) % 16; portEXIT_CRITICAL(&verrou);
    traiteAnnonce(x);
  }
  unsigned long t = millis();
  for (int k = 0; k < NB_PORTES; k++) {
    if (!SANS_FIL[k]) {   // contact filaire, avec anti-rebond
      bool o = ouverteFil(k);
      if (o != P[k].brut) { P[k].brut = o; P[k].tBrut = t; }
      else if (P[k].etat != (o ? 1 : 0) && t - P[k].tBrut >= (unsigned long)ANTI_REBOND_MS) changeEtat(k, o ? 1 : 0, 255, 0);
    }
    if (OUVERTE_LONGUE_MIN > 0 && P[k].etat == 1 && !P[k].longue && t - P[k].tOuv >= OUVERTE_LONGUE_MIN * 60000UL) { P[k].longue = true; noter(k + 1, 6, 255, 0); }
  }
  if (enEnvoi) {   // journal vers le téléphone, un événement par tour : les portes restent surveillées pendant l'envoi
    if (!bleCo) enEnvoi = false;
    else if (envoiDe < envoiA) { Ev v; if (evNumero(envoiDe, v)) envoieEv(v); envoiDe++; }
    else { enEnvoi = false; bleLigne("fin=" + String(prochain)); }
  }
  if (apprend && t - tApprend > 60000UL) { apprend = 0; nCand = 0; bleLigne(String("apprend=0") + (vuChiffre ? " chiffre=1" : "")); }
  static unsigned long tH = 0;
  if (t - tH >= 3600000UL) {   // toutes les heures : heure relue dans la DS3231 (l'ESP32 seul dérive de quelques secondes par jour)
    tH = t; uint32_t e; int h = lireHorloge(e);
    if (h == 2) recale(e); else if (heureOk) { uint32_t s = (millis() - msRef) / 1000; epochRef += s; msRef += s * 1000; }
    if (horloge == 2 && h != 2) horloge = h;
  }
  if (scan && scanArrete) scanRelance();
  // voyant : clignote vite pendant l'apprentissage ; allumé avec le téléphone ; éclair à chaque événement ; sinon un battement toutes les 3 s
  digitalWrite(LED, apprend ? (t / 150) % 2 : (bleCo || t - tEclair < 300 || t % 3000 < 30) ? HIGH : LOW);
  delay(2);
}
`;
  const CAPT_PORTE = [["fil", "Contact magnétique filaire : 2 fils jusqu'à la base (le plus sûr, rien à recharger)"], ["radio", "Sans fil : capteur Shelly BLU Door/Window (pile CR2032, 10 à 30 m de la base)"]];
  const nPortes = (p) => Math.min(4, Math.max(1, Math.round(Number(p.portes) || 1)));
  const typesPortes = (p) => Array.from({ length: nPortes(p) }, (_, k) => p["c" + (k + 1)] === "radio" ? "radio" : "fil");
  const G_BLE953 = "Bluetooth";
  // =====================================================================================================
  // 9.54 : journal des portes, niveau Wi-Fi (demande de JJ). Même base, même câblage : l'horloge, le journal, les portes et les
  // capteurs sans fil sont repris TELS QUELS du programme Bluetooth ci-dessus ; seul le téléphone en Bluetooth est remplacé
  // par une page web (code d'accès), des notifications (ntfy) et l'heure d'Internet. Le reste du Wi-Fi (page /wifi, /maj,
  // « Mes appareils », nom sur le réseau) est ajouté comme à tous les montages connectés.
  const partiePortes = (a, b) => { const i = CODE_PORTES.indexOf(a), j = b ? CODE_PORTES.indexOf(b, i + 1) : CODE_PORTES.length; if (i < 0 || j < 0) throw new Error("journal des portes : partie absente " + (i < 0 ? a : b).slice(0, 40)); return CODE_PORTES.slice(i, j); };
  function codePortesWifi(radio) {
    const R_ = (txt) => radio ? txt : "";
    const haut = String.raw`// =====================================================================================================
// JOURNAL DES PORTES — niveau Wi-Fi (appli Atelier Créateur, montage « Journal des portes »)
// Chaque ouverture et chaque fermeture est notée (porte, date, heure) dans la mémoire de la carte, gardée sans courant.
// Portes : contact magnétique filaire (2 fils jusqu'à la base)${R_(" ou capteur sans fil Shelly BLU Door/Window (format BTHome)")}.
// Heure : par Internet dès que la box répond, gardée par l'horloge DS3231 à pile quand la box ou Internet manque.
// Page web http://portes.local sur le Wi-Fi de la maison, avec le code d'accès (identifiant : portes) : état des portes,
// journal, export pour Excel, noms des portes${R_(", apprentissage des capteurs sans fil")}, mémoire à vider.
// Notifications sur le téléphone (appli ntfy) : ouverture, porte restée ouverte${R_(", pile faible")}, redémarrage de la base.
// Écrit pour le paquet esp32 3.3.x (Arduino IDE), carte « ESP32 Dev Module ». Aucune bibliothèque à installer.
#include <WiFi.h>
#include <WebServer.h>
#include <HTTPClient.h>
#include <time.h>
#include <Wire.h>
#include <LittleFS.h>
#include <Preferences.h>
${R_("#include <BLEDevice.h>\n#include <BLEScan.h>\n#include <BLEAdvertisedDevice.h>\n")}
const char* WIFI_NOM = "MaBox";                        // nom de ton Wi-Fi (box)
const char* WIFI_MDP = "motdepasse";                   // son mot de passe
const char* NTFY_SUJET = "portes-maison-k4t8";         // sujet des notifications : le même dans l'appli ntfy du téléphone
`;
    const reg = repl(partiePortes("#define NB_PORTES 1 ", "// types (déclarés"), [
      ['const char* CODE_ACCES = "";                           // code demandé par l\'appli avant de lire ou d\'effacer le journal', 'const char* CODE_ACCES = "";                           // mot de passe de la page web (identifiant : portes) ; vide : page ouverte'],
      ['const char* NOM_BLE = "Oodadou Portes";\n', ""],
      ["const int LED = 2;", String.raw`const bool NOTIF_OUVERTURE = true;                     // notification à chaque ouverture d'une porte
const bool NOTIF_FERMETURE = false;                    // notification à chaque fermeture
const int NOTIF_PAUSE_S = 60;                          // par porte, une notification d'ouverture (et de fermeture) au plus toutes les 60 s
const bool NOTIF_DEMARRAGE = true;                     // notification quand la base redémarre (coupure de courant)
const char* FUSEAU = "CET-1CEST,M3.5.0,M10.5.0/3";    // heure de Paris : heure d'été et d'hiver automatiques
const int LED = 2;`]]);
    const types = repl(partiePortes("// types (déclarés", "// ---------- heure : horloge DS3231"), [
      ["struct Candidat { char mac[18]; int8_t etat; };       // capteur vu pendant l'apprentissage\n", "struct Candidat { char mac[18]; int8_t etat; };       // capteur vu pendant l'apprentissage\nstruct Notif { String titre, texte, tag; };            // notification en attente (box absente, ou envoi en cours)\n"],
      ["volatile bool bleCo = false;\nbool autorise = false;\nunsigned long tEclair = 0;\nvoid bleLigne(String l);\n", String.raw`unsigned long tEclair = 0;
WebServer web(80);
String messageWeb = "";                                // résultat de la dernière action, affiché en haut de la page
uint32_t jeton = 0;                                    // jeton des formulaires : une autre page web ne peut pas agir à ta place
`]]);
    const journal = repl(partiePortes("// ---------- journal : 12 octets", "// ---------- portes ----------"), [
      [String.raw`void envoieEv(const Ev& v) {
  String l = "j=" + String(v.i) + " t=" + String(v.t) + " p=" + String((int)v.p) + " e=" + String((int)v.e);
  if (v.f) l += " f=" + String((int)v.f);
  if (v.b != 255) l += " b=" + String((int)v.b);
  bleLigne(l);
}
`, ""],
      ["  if (bleCo && autorise) envoieEv(v);   // en direct dans l'appli", "  notifie(v);   // notification sur le téléphone (appli ntfy), selon les réglages"]]);
    const portes = partiePortes("// ---------- portes ----------", "// ---------- capteurs sans fil");
    const capteurs = radio ? repl(partiePortes("// ---------- capteurs sans fil", "// ---------- Bluetooth : service"), [
      ["void envoiePorte(int k);\n", ""],
      ['  bleLigne("appris=" + String(k + 1) + " mac=" + C[k].mac); envoiePorte(k);\n', '  messageWeb = "Capteur appris pour « " + P[k].nom + " ».";\n']]) + String.raw`void ecouteDebut() {   // écoute des capteurs sans fil, en continu, à côté du Wi-Fi (la carte partage sa radio entre les deux)
  BLEDevice::init("");
  scan = BLEDevice::getScan(); scan->setAdvertisedDeviceCallbacks(new Ecoute(), true);
  scan->setActiveScan(false); scan->setInterval(100); scan->setWindow(50); scanRelance();
}

` : "";
    const web = String.raw`// ---------- notifications (appli ntfy du téléphone) : en file, envoyées dès que la box répond ----------
Notif fileN[8]; uint8_t nTete = 0, nQueue = 0;
unsigned long tNotifO[5] = { 0, 0, 0, 0, 0 }, tNotifF[5] = { 0, 0, 0, 0, 0 }, tNtfyEchec = 0;
String deuxC(int v) { String s = String(v); if (v < 10) s = "0" + s; return s; }
// date et heure locales (fuseau réglé plus haut) : « 21/12/2026 », « 21:26:40 »
void dateHeure(uint32_t t, String& d, String& h) {
  time_t x = (time_t)t; struct tm m; localtime_r(&x, &m);
  d = deuxC(m.tm_mday) + "/" + deuxC(m.tm_mon + 1) + "/" + String(m.tm_year + 1900);
  h = deuxC(m.tm_hour) + ":" + deuxC(m.tm_min) + ":" + deuxC(m.tm_sec);
}
String duree(uint32_t s) {   // comme l'appli : « 45 s », « 3 min 20 s », « 25 min », « 2 h 05 »
  if (s < 60) return String(s) + " s";
  if (s < 3600) { String r = String(s / 60) + " min"; if (s % 60 && s < 600) r += " " + String(s % 60) + " s"; return r; }
  return String(s / 3600) + " h " + deuxC((s % 3600) / 60);
}
String nomDe(uint8_t p) { if (p >= 1 && p <= NB_PORTES) return P[p - 1].nom; return "Base"; }
void ntfyFile(const String& titre, const String& texte, const char* tag) {
  uint8_t s = (nTete + 1) % 8; if (s == nQueue) nQueue = (nQueue + 1) % 8;   // file pleine : la plus ancienne part
  fileN[nTete].titre = titre; fileN[nTete].texte = texte; fileN[nTete].tag = tag; nTete = s;
}
void ntfyEnvoi() {   // une notification par tour de boucle ; pas de réponse : nouvel essai 30 s plus tard
  if (nQueue == nTete || WiFi.status() != WL_CONNECTED || (tNtfyEchec && millis() - tNtfyEchec < 30000UL)) return;
  HTTPClient h; h.setTimeout(5000);
  h.begin((String("http://ntfy.sh/") + NTFY_SUJET).c_str());
  h.addHeader("Title", fileN[nQueue].titre); h.addHeader("Tags", fileN[nQueue].tag);
  int r = h.POST(fileN[nQueue].texte); h.end();
  if (r > 0) { nQueue = (nQueue + 1) % 8; tNtfyEchec = 0; } else tNtfyEchec = millis();
}
// événement noté → notification, selon les réglages (avec l'heure de l'événement : elle peut partir plus tard)
void notifie(const Ev& v) {
  String quand = "";
  if (!(v.f & 1)) { String d, h; dateHeure(v.t, d, h); quand = " à " + h.substring(0, 5) + " le " + d.substring(0, 5); }
  String nom = nomDe(v.p);
  if (v.e == 1 && !(v.f & 2) && v.p <= 4) {   // ouverte (pas l'état trouvé au démarrage)
    if (!NOTIF_OUVERTURE || (tNotifO[v.p] && millis() - tNotifO[v.p] < NOTIF_PAUSE_S * 1000UL)) return;
    tNotifO[v.p] = millis(); ntfyFile("Porte ouverte", nom + " ouverte" + quand + ".", "door");
  } else if (v.e == 0 && !(v.f & 2) && v.p <= 4) {
    if (!NOTIF_FERMETURE || (tNotifF[v.p] && millis() - tNotifF[v.p] < NOTIF_PAUSE_S * 1000UL)) return;
    tNotifF[v.p] = millis(); ntfyFile("Porte fermee", nom + " fermée" + quand + ".", "door");
  } else if (v.e == 6) ntfyFile("Porte restee ouverte", nom + " est ouverte depuis " + String(OUVERTE_LONGUE_MIN) + " min" + quand + ".", "warning");
  else if (v.e == 5) ntfyFile("Pile faible", "Capteur sans fil de " + nom + " : pile à " + String((int)v.b) + " %, à changer (CR2032).", "battery");
  else if (v.e == 2 && NOTIF_DEMARRAGE) ntfyFile("Journal des portes", "La base a redémarré" + quand + " (coupure de courant ?). Le journal est gardé.", "electric_plug");
}

// ---------- heure d'Internet : prise dès qu'elle arrive, vérifiée toutes les 10 min, recopiée chaque jour dans la DS3231 ----------
unsigned long tHeure = 0, tDs = 0; bool heureNet = false, dsFait = false;
void heureInternet() {
  if (tHeure && millis() - tHeure < (heureNet ? 600000UL : 10000UL)) return;
  tHeure = millis();
  time_t n = time(nullptr);
  if (n < 1700000000) return;   // pas encore reçue (box absente, ou pas d'Internet)
  uint32_t e = (uint32_t)n; long ecart = (long)e - (long)maintenant(); bool avant = heureOk;
  if (!avant) for (int k = 0; k < NB_PORTES; k++) if (P[k].depuis < 1700000000UL) P[k].depuis = e - (millis() / 1000 - P[k].depuis);   // états notés avant l'heure
  recale(e); heureNet = true;
  if (!avant || ecart > 60 || ecart < -60) { noter(0, 3, 255, 0); Serial.println("Heure d'Internet : base remise à l'heure"); }
  if (horloge && (!dsFait || millis() - tDs > 86400000UL)) { horloge = ecrireHorloge(e) ? 2 : 0; tDs = millis(); dsFait = true; }
}

// ---------- lecture du journal dans l'ordre (chaque fichier ouvert une seule fois), durée d'ouverture comme dans l'appli ----------
File lecF; int lecK = -1; uint32_t lecN = 0, lecA = 0;
uint32_t ouvT[5]; uint8_t ouvF[5]; bool ouvOk[5];
void lecture(uint32_t de, uint32_t a) {
  if (lecF) lecF.close();
  lecK = -1; lecN = de < premier() ? premier() : de; lecA = a;
  for (int k = 0; k < 5; k++) ouvOk[k] = false;
}
bool suivant(Ev& v) {
  while (lecN < lecA) {
    int k = vieux && lecN < debutCourant ? (courant ^ 1) : courant; uint32_t base = k == courant ? debutCourant : debutVieux;
    if (k != lecK) {
      if (lecF) lecF.close();
      lecK = k; lecF = LittleFS.open(FJ[k], "r");
      if (!lecF || !lecF.seek((lecN - base) * sizeof(Ev))) { if (lecF) lecF.close(); lecK = -1; if (k == courant) lecN = lecA; else lecN = debutCourant; continue; }
    }
    lecN++;
    if (lecF.read((uint8_t*)&v, sizeof(Ev)) == sizeof(Ev)) return true;
  }
  if (lecF) lecF.close();
  lecK = -1; return false;
}
long dureeEv(const Ev& v) {   // fermeture : secondes depuis l'ouverture de la même porte ; -1 : inconnue
  if (v.e == 2) { for (int k = 0; k < 5; k++) ouvOk[k] = false; return -1; }   // coupure de courant : on ne sait pas ce qui s'est passé pendant
  if (v.p > 4) return -1;
  if (v.e == 1 && !(v.f & 2)) { ouvOk[v.p] = true; ouvT[v.p] = v.t; ouvF[v.p] = v.f; return -1; }
  if (v.e == 0 && ouvOk[v.p]) { ouvOk[v.p] = false; if (!((v.f | ouvF[v.p]) & 1) && v.t >= ouvT[v.p]) return (long)(v.t - ouvT[v.p]); }
  return -1;
}

// ---------- page web (http://portes.local) : sur le Wi-Fi de la maison, avec le code d'accès ----------
const char* HAUT = "<!doctype html><meta charset=utf-8><meta name=viewport content='width=device-width'><title>Journal des portes</title><body style='font-family:sans-serif;max-width:560px;margin:auto;padding:10px;line-height:1.4'>";
const char* NOM_EV_W[9] = { "fermée", "ouverte", "démarrage de la base (courant revenu)", "base remise à l'heure", "mémoire de la base vidée", "pile faible", "restée ouverte", "capteur sans fil appris", "capteur sans fil oublié" };
int essaisWeb = 0; unsigned long tBloqueWeb = 0;
String html(String s) { s.replace("&", "&amp;"); s.replace("<", "&lt;"); s.replace(">", "&gt;"); s.replace("\"", "&quot;"); return s; }
String msgHtml() { if (!messageWeb.length()) return ""; String s = "<p style='background:#fff3bf;padding:8px'>" + html(messageWeb) + "</p>"; messageWeb = ""; return s; }
// code d'accès (mot de passe, identifiant « portes ») ; 5 codes faux de suite : page bloquée 10 min
bool acces() {
  if (!CODE_ACCES[0]) return true;
  if (tBloqueWeb && millis() - tBloqueWeb < 600000UL) { web.send(403, "text/html; charset=utf-8", String(HAUT) + "<p>Trop de codes faux : réessaie dans 10 minutes.</p></body>"); return false; }
  tBloqueWeb = 0;
  if (web.authenticate("portes", CODE_ACCES)) { essaisWeb = 0; return true; }
  if (web.hasHeader("Authorization") && ++essaisWeb >= 5) { essaisWeb = 0; tBloqueWeb = millis(); Serial.println("Page web : 5 codes faux, bloquée 10 min"); }
  web.requestAuthentication(BASIC_AUTH, "Journal des portes", String(HAUT) + "<p>Code d'accès demandé : identifiant <b>portes</b>, mot de passe : le code d'accès de la base (appli › ⚙️ Réglages du programme).</p></body>");
  return false;
}
bool jetonOk() {   // formulaire de cette page (pas d'une autre page web qui voudrait agir à ta place)
  if (web.arg("j") == String(jeton)) return true;
  web.send(403, "text/html; charset=utf-8", String(HAUT) + "<p>Formulaire périmé (la base a redémarré ?) : <a href=/portes>recharger la page</a>.</p></body>");
  return false;
}
void retour(const char* ou) { web.sendHeader("Location", ou); web.send(303, "text/plain", ""); }
String quand(const Ev& v) {
  if (v.f & 1) return "heure inconnue (" + duree(v.t) + " après un démarrage)";
  String d, h; dateHeure(v.t, d, h); return d.substring(0, 5) + " " + h.substring(0, 5);
}
String ligneWeb(const Ev& v, long dd) {
  String e = "événement " + String((int)v.e);
  if (v.e < 9) e = NOM_EV_W[v.e];
  if (dd >= 0) e += " (ouverte " + duree((uint32_t)dd) + ")";
  if (v.f & 2) e += " (au démarrage)";
  if (v.e == 5 && v.b != 255) e += " : " + String((int)v.b) + " %";
  String c = ""; if (v.e == 1 || v.e == 6) c = ";color:#c92a2a"; else if (v.e > 1) c = ";color:#777";
  String p = "—"; if (v.p) p = html(nomDe(v.p));
  return "<tr style='border-bottom:1px solid #eee" + c + "'><td>" + quand(v) + "</td><td>" + p + "</td><td>" + e + "</td></tr>";
}
${R_(String.raw`String infoCapteur(int k) {
  String s = "pile ";
  if (C[k].pile >= 0) s += String(C[k].pile) + " %"; else s += "?";
  if (C[k].vu) s += " · signal " + String(C[k].rssi >= -70 ? "bon" : C[k].rssi >= -85 ? "moyen" : "faible") + " (" + String(C[k].rssi) + " dBm), entendu il y a " + duree((millis() - C[k].vu) / 1000);
  else s += " · pas encore entendu depuis le démarrage";
  if (C[k].chiffre) s += " · <b>chiffré, illisible</b> : désactiver le chiffrement dans l'appli Shelly";
  return s;
}
`)}void pageAccueil() {
  if (!acces()) return;
  String s = String(HAUT) + "<meta http-equiv=refresh content=30><h2>Journal des portes</h2>" + msgHtml();
  if (heureOk) { String d, h; dateHeure(maintenant(), d, h); s += "<p style='color:#555;margin-top:-8px'>" + d + " à " + h.substring(0, 5) + "</p>"; }
  else s += "<p style='background:#ffe3e3;padding:8px'><b>Heure inconnue</b> : la box ne donne pas l'heure et l'horloge DS3231 n'est pas à l'heure (pile CR2032 ?). Les événements sont notés quand même.</p>";
  for (int k = 0; k < NB_PORTES; k++) {
    s += "<div style='border:1px solid #ddd;border-radius:8px;padding:8px 10px;margin:8px 0'><b style='font-size:18px'>" + html(P[k].nom) + "</b> : ";
    if (P[k].etat < 0) s += "<span style='color:#888'>" + String(SANS_FIL[k] ? "en attente du capteur sans fil" : "?") + "</span>";
    else {
      if (P[k].etat) s += "<b style='color:#c92a2a'>OUVERTE</b>"; else s += "<b style='color:#2b8a3e'>fermée</b>";
      if (heureOk && P[k].depuis >= 1700000000UL) { String d, h; dateHeure(P[k].depuis, d, h); s += " depuis " + h.substring(0, 5) + " (" + duree(maintenant() - P[k].depuis) + ")"; }
    }
${R_(String.raw`    if (SANS_FIL[k] && !C[k].mac.length()) s += "<br><small>Capteur sans fil pas encore appris : <a href=/portes>Réglages des portes</a></small>";
    else if (SANS_FIL[k]) s += "<br><small>" + infoCapteur(k) + "</small>";
`)}    s += "</div>";
  }
  uint32_t n = prochain - premier();
  s += "<h3 style='margin-bottom:4px'>Derniers événements</h3>";
  if (!n) s += "<p>Aucun pour l'instant.</p>";
  else {   // les 30 derniers (lus avec les 100 d'avant pour retrouver les ouvertures)
    String L[30]; Ev v;
    lecture(prochain - premier() > 130 ? prochain - 130 : premier(), prochain);
    while (suivant(v)) { long dd = dureeEv(v); uint32_t r = prochain - 1 - v.i; if (r < 30) L[r] = ligneWeb(v, dd); }
    s += "<table style='border-collapse:collapse;width:100%;font-size:14px'><tr style='background:#5a3a1a;color:#fff'><th align=left>Quand</th><th align=left>Porte</th><th align=left>Événement</th></tr>";
    for (int i = 0; i < 30; i++) s += L[i];
    s += "</table>";
  }
  s += "<p><a href=/journal.csv>Tout le journal pour Excel (" + String(n) + " événement" + String(n > 1 ? "s" : "") + ")</a> · <a href=/portes>Réglages des portes</a></p>";
  s += "<p style='color:#666;font-size:13px'>Page accessible seulement sur le Wi-Fi de la maison. À distance : les notifications de l'appli ntfy ; jamais de port de la box ouvert vers la base.</p></body>";
  web.send(200, "text/html; charset=utf-8", s);
}
String csvQ(String s) { s.replace("\"", "\"\""); return "\"" + s + "\""; }
void pageCsv() {   // tout le journal, colonnes comme l'export de l'appli (séparateur « ; », s'ouvre dans Excel)
  if (!acces()) return;
  web.sendHeader("Content-Disposition", "attachment; filename=journal_portes.csv");
  web.setContentLength(CONTENT_LENGTH_UNKNOWN);
  web.send(200, "text/csv; charset=utf-8", "");
  String b = "\xEF\xBB\xBF" "\"N°\";\"Date\";\"Heure\";\"Porte\";\"Événement\";\"Durée d'ouverture (s)\";\"Pile (%)\";\"Remarque\"\r\n";
  Ev v; int n = 0;
  lecture(premier(), prochain);
  while (suivant(v)) {
    long dd = dureeEv(v); String d = "heure inconnue", h = "+" + duree(v.t) + " après un démarrage", p = "", e = String((int)v.e), du = "", pi = "", rq = "";
    if (!(v.f & 1)) dateHeure(v.t, d, h);
    if (v.p) p = nomDe(v.p);
    if (v.e < 9) e = NOM_EV_W[v.e];
    if (dd >= 0) du = String(dd);
    if (v.b != 255) pi = String((int)v.b);
    if (v.f & 2) rq = "état au démarrage";
    b += String(v.i) + ";" + csvQ(d) + ";" + csvQ(h) + ";" + csvQ(p) + ";" + csvQ(e) + ";" + du + ";" + pi + ";" + csvQ(rq) + "\r\n";
    if (++n % 20 == 0) { web.sendContent(b); b = ""; }
  }
  if (b.length()) web.sendContent(b);
  web.sendContent("");
}
void pagePortes() {
  if (!acces()) return;
  String j = "<input type=hidden name=j value=" + String(jeton) + ">";
  String s = String(HAUT) + "<h2>Réglages des portes</h2>" + msgHtml();
${R_(String.raw`  if (apprend) s += "<meta http-equiv=refresh content=5><p style='background:#d0ebff;padding:8px'>Apprentissage du capteur de <b>" + html(P[apprend - 1].nom) + "</b> : ouvre puis ferme la porte (encore " + String((60000UL - (millis() - tApprend)) / 1000) + " s).</p>";
`)}  for (int k = 0; k < NB_PORTES; k++) {
    String q = "<input type=hidden name=k value=" + String(k + 1) + ">";
    s += "<div style='border:1px solid #ddd;border-radius:8px;padding:8px 10px;margin:8px 0'><form method=post action=/nom>" + j + q + "<b>Porte " + String(k + 1) + "</b> (";
    if (SANS_FIL[k]) s += "capteur sans fil"; else s += "contact filaire, GPIO " + String(BROCHE[k]);
    s += ")<br><input name=nom maxlength=16 value=\"" + html(P[k].nom) + "\" style='padding:6px;width:60%'> <button>Renommer</button></form>";
${R_(String.raw`    if (SANS_FIL[k]) {
      if (C[k].mac.length()) s += "<p style='margin:6px 0'>Capteur " + C[k].mac + " : " + infoCapteur(k) + "</p><form method=post action=/oublie style='display:inline'>" + j + q + "<button>Oublier ce capteur</button></form> ";
      else s += "<p style='margin:6px 0'>Aucun capteur appris.</p>";
      s += "<form method=post action=/apprend style='display:inline'>" + j + q + "<button>Apprendre le capteur</button></form>";
    }
`)}    s += "</div>";
  }
  s += "<h3>Mémoire de la base</h3><p>" + String(prochain - premier()) + " événements gardés (au plus " + String(CAPACITE) + " : au-delà, les plus anciens sont remplacés).</p>";
  s += "<form method=post action=/efface>" + j + "<label><input type=checkbox name=ok value=1> effacer tout le journal de la base</label><br><button>Vider la mémoire</button></form>";
  s += "<p><a href=/>Retour au journal</a></p></body>";
  web.send(200, "text/html; charset=utf-8", s);
}
void actionNom() {
  if (!acces() || !jetonOk()) return;
  int k = web.arg("k").toInt() - 1;
  if (k >= 0 && k < NB_PORTES) { P[k].nom = nomPropre(web.arg("nom"), k); pref.putString(("n" + String(k + 1)).c_str(), P[k].nom); messageWeb = "Porte " + String(k + 1) + " : « " + P[k].nom + " »."; }
  retour("/portes");
}
${R_(String.raw`void actionApprend() {
  if (!acces() || !jetonOk()) return;
  int k = web.arg("k").toInt() - 1;
  if (k >= 0 && k < NB_PORTES && SANS_FIL[k]) { apprend = k + 1; tApprend = millis(); nCand = 0; vuChiffre = false; }
  retour("/portes");
}
void actionOublie() {
  if (!acces() || !jetonOk()) return;
  int k = web.arg("k").toInt() - 1;
  if (k >= 0 && k < NB_PORTES && SANS_FIL[k] && C[k].mac.length()) { C[k].mac = ""; C[k].pile = -1; C[k].vu = 0; pref.remove(("m" + String(k + 1)).c_str()); P[k].etat = -1; noter(k + 1, 8, 255, 0); messageWeb = "Capteur de « " + P[k].nom + " » oublié."; }
  retour("/portes");
}
`)}void actionEfface() {
  if (!acces() || !jetonOk()) return;
  if (web.arg("ok") != "1") { messageWeb = "Rien d'effacé : coche la case pour confirmer."; retour("/portes"); return; }
  effacer(); messageWeb = "Mémoire de la base vidée."; retour("/");
}

void setup() {
  Serial.begin(115200); delay(200);
  setenv("TZ", FUSEAU, 1); tzset();   // heures locales (date des événements, notifications)
  pinMode(LED, OUTPUT);
  for (int k = 0; k < NB_PORTES; k++) if (!SANS_FIL[k]) pinMode(BROCHE[k], INPUT_PULLUP);
  Wire.begin(21, 22);
  uint32_t e; horloge = lireHorloge(e); if (horloge == 2) recale(e);
  Serial.println(horloge == 2 ? "Horloge DS3231 : à l'heure" : horloge ? "Horloge DS3231 : heure perdue (pile ?), Internet la remettra à l'heure" : "Horloge DS3231 introuvable (câblage SDA → 21, SCL → 22 ?) : heure d'Internet seulement");
  jeton = esp_random();
  pref.begin("portes", false);
  for (int k = 0; k < NB_PORTES; k++) { P[k].nom = pref.getString(("n" + String(k + 1)).c_str(), "Porte " + String(k + 1));${R_(' C[k].mac = pref.getString(("m" + String(k + 1)).c_str(), "");')} }
  journalDebut();
  noter(0, 2, 255, 0);   // démarrage (après une coupure de courant, par exemple)
  for (int k = 0; k < NB_PORTES; k++) if (!SANS_FIL[k]) { P[k].brut = ouverteFil(k); P[k].tBrut = millis(); changeEtat(k, P[k].brut ? 1 : 0, 255, 2); }
  WiFi.mode(WIFI_STA); WiFi.setAutoReconnect(true); WiFi.begin(WIFI_NOM, WIFI_MDP);   // sans attendre la box : les portes restent surveillées
  configTzTime(FUSEAU, "pool.ntp.org", "time.google.com");   // heure d'Internet, dès que la box répond
  web.on("/", pageAccueil); web.on("/journal.csv", pageCsv); web.on("/portes", pagePortes);
  web.on("/nom", HTTP_POST, actionNom); web.on("/efface", HTTP_POST, actionEfface);${R_(' web.on("/apprend", HTTP_POST, actionApprend); web.on("/oublie", HTTP_POST, actionOublie);')}
  web.begin();
${R_("  ecouteDebut();\n")}  Serial.println("Base prête : " + String(NB_PORTES) + " porte(s), " + String(prochain - premier()) + " événement(s) en mémoire ; page web dès que la box répond");
}

void loop() {
  web.handleClient();
${R_(String.raw`  while (aQueue != aTete) {   // annonces des capteurs sans fil
    Annonce x; portENTER_CRITICAL(&verrou); x = fileA[aQueue]; aQueue = (aQueue + 1) % 16; portEXIT_CRITICAL(&verrou);
    traiteAnnonce(x);
  }
`)}  unsigned long t = millis();
  for (int k = 0; k < NB_PORTES; k++) {
    if (!SANS_FIL[k]) {   // contact filaire, avec anti-rebond
      bool o = ouverteFil(k);
      if (o != P[k].brut) { P[k].brut = o; P[k].tBrut = t; }
      else if (P[k].etat != (o ? 1 : 0) && t - P[k].tBrut >= (unsigned long)ANTI_REBOND_MS) changeEtat(k, o ? 1 : 0, 255, 0);
    }
    if (OUVERTE_LONGUE_MIN > 0 && P[k].etat == 1 && !P[k].longue && t - P[k].tOuv >= OUVERTE_LONGUE_MIN * 60000UL) { P[k].longue = true; noter(k + 1, 6, 255, 0); }
  }
${R_(String.raw`  if (apprend && t - tApprend > 60000UL) { apprend = 0; nCand = 0; messageWeb = vuChiffre ? "Capteur chiffré entendu : désactive son chiffrement (appli Shelly), puis recommence." : "Aucun capteur n'a changé d'état pendant la minute : rapproche-le de la base, ouvre et ferme la porte, puis recommence."; }
`)}  heureInternet();
  static unsigned long tH = 0;
  if (!heureNet && t - tH >= 3600000UL) {   // sans Internet : heure relue dans la DS3231 toutes les heures
    tH = t; uint32_t e; int h = lireHorloge(e);
    if (h == 2) recale(e); else if (heureOk) { uint32_t s = (millis() - msRef) / 1000; epochRef += s; msRef += s * 1000; }
    if (horloge == 2 && h != 2) horloge = h;
  }
  ntfyEnvoi();
${R_("  if (scan && scanArrete) scanRelance();\n")}  // voyant : ${radio ? "clignote vite pendant l'apprentissage ; " : ""}éclair à chaque événement ; clignote chaque seconde sans box ; sinon un battement toutes les 3 s
  digitalWrite(LED, ${radio ? "apprend ? (t / 150) % 2 : " : ""}(t - tEclair < 300 || t % 3000 < 30 || (WiFi.status() != WL_CONNECTED && t % 1000 < 500)) ? HIGH : LOW);
  delay(2);
}
`;
    return haut + "\n" + reg + types + partiePortes("// ---------- heure : horloge DS3231", "// ---------- journal : 12 octets") + journal + portes + capteurs + web;
  }
  // textes du niveau Wi-Fi (conception, montage, essais, alertes)
  function portesWifiTextes(p, n, T, nFil, nRadio, qui, BR) {
    const conc = ["Base Wi-Fi : la même base que le niveau Bluetooth (même câblage, mêmes capteurs). Un ESP32 note chaque ouverture et chaque fermeture (porte, date, heure) dans sa mémoire flash : 5 000 événements, gardés pendant une coupure de courant ; au-delà, les plus anciens sont remplacés.",
      "Heure : par Internet (serveurs de temps, via la box) dès que la box répond, vérifiée toutes les 10 min et recopiée chaque jour dans l'horloge DS3231 à pile : si la box ou Internet manque, l'heure reste juste.",
      "Portes (" + n + ") : " + qui + "."];
    if (nFil) conc.push("Contact filaire (ILS) entre la broche et GND, avec la résistance de tirage de l'ESP32 : contact fermé = porte fermée (contact « NF », le plus courant ; réglable). Un fil coupé fait voir la porte ouverte : on le remarque. Anti-rebond de 80 ms.");
    if (nRadio) conc.push("Capteur sans fil Shelly BLU Door/Window : il annonce en Bluetooth (format ouvert BTHome) chaque ouverture et chaque fermeture, avec l'état de sa pile. La base l'écoute en continu, à côté du Wi-Fi, et reconnaît SON capteur, appris depuis la page web (on ouvre et ferme la porte pendant la minute d'apprentissage). Portée de 10 à 30 m selon les murs ; le chiffrement du capteur reste désactivé (réglage d'usine).");
    conc.push("Page web http://portes.local (téléphone ou ordinateur sur le Wi-Fi de la maison) : état de chaque porte, 30 derniers événements avec la durée d'ouverture, tout le journal pour Excel (mêmes colonnes que l'export de l'appli), noms des portes" + (nRadio ? ", apprentissage des capteurs sans fil" : "") + ", mémoire à vider. Protégée par le code d'accès (identifiant « portes ») ; 5 codes faux bloquent la page 10 min.",
      "Notifications (appli ntfy, gratuite, sujet secret dans ⚙️ Réglages du programme) : à chaque ouverture (réglable, une par minute au plus pour une porte qui bat), porte restée ouverte 15 min" + (nRadio ? ", pile faible d'un capteur" : "") + ", redémarrage de la base (coupure de courant). Box absente : elles partent à son retour, avec l'heure de l'événement.",
      "« Mes appareils » de l'appli : l'état des portes. Box changée plus tard : page /wifi de la base, sans retéléverser ; nouveau programme sans câble : page /maj.");
    const mont = ["Programmer la base (« Programmer pas à pas ») : carte « ESP32 Dev Module ». " + (nRadio ? "Wi-Fi et Bluetooth ensemble prennent de la place : si « Vérifier » répond « Sketch too big », Outils › Partition Scheme › « Huge APP (3MB No OTA/1MB SPIFFS) » (le journal y a sa place ; la mise à jour sans câble, page /maj, n'est alors plus possible)."
      : "Si « Vérifier » répond « Sketch too big » : Outils › Partition Scheme › « Minimal SPIFFS (1.9MB APP with OTA/190KB SPIFFS) » (le journal de 5 000 événements y a sa place, la mise à jour sans câble aussi)."),
      "Wi-Fi : choisir la box dans ⚙️ Réglages du programme (📶 Wi-Fi de la box) avant de copier le programme. Sinon, une minute après la mise sous tension, la base ouvre son réseau de secours « Secours-portes » (mot de passe atelier2024) : s'y connecter avec le téléphone, page http://192.168.4.1/wifi.",
      "Horloge DS3231 : VCC sur 3V3 (pas sur 5 V : la pile CR2032 ne doit pas être chargée), GND, SDA → GPIO 21, SCL → GPIO 22 ; pile CR2032 en place."];
    if (nFil) mont.push("Contact de chaque porte filaire : partie à fils sur le cadre, aimant sur la porte, alignés, 10 mm d'écart au plus porte fermée. Les 2 fils au bornier de la base : l'un sur " + T.map((t, k) => t === "fil" ? "GPIO " + BR[k] + " (porte " + (k + 1) + ")" : "").filter(Boolean).join(", ") + ", l'autre sur GND. Câble d'alarme 2 × 0,22 mm², loin des câbles 230 V.");
    if (nRadio) mont.push("Capteur sans fil : retirer la languette de la pile, coller la partie capteur sur le cadre et l'aimant sur la porte (repères alignés), à 30 m au plus de la base, moins à travers les murs. Puis, sur la page de la base › Réglages des portes : « Apprendre le capteur » de la porte, et ouvrir puis fermer la porte dans la minute.");
    mont.push("Base dans son boîtier, à l'intérieur, à portée du Wi-Fi, sur un bloc USB 5 V branché à une prise toujours alimentée. Voyant bleu de la carte : un battement toutes les 3 s = en marche ; clignote chaque seconde = box absente ; éclair = événement noté.",
      "Notifications : installer l'appli ntfy (gratuite) sur le téléphone, « + », s'abonner au sujet donné dans ⚙️ Réglages du programme (Sujet des alertes).",
      "Page de la base : http://portes.local (ou l'adresse écrite au moniteur série, 115200 bauds) ; identifiant portes, mot de passe = le code d'accès (⚙️ Réglages du programme). Nommer les portes (Réglages des portes : Garage, Entrée…).");
    const ess = [["Ouvrir puis fermer la porte 1", "notification « Porte ouverte » sur le téléphone ; sur la page, 2 lignes « ouverte » puis « fermée » à la bonne heure, avec la durée"],
      ["Page http://portes.local sans le code", "le navigateur demande identifiant et mot de passe ; rien sans le bon code"],
      ["Base débranchée 1 min, rebranchée", "notification « La base a redémarré » ; « démarrage de la base » dans le journal, rien de perdu"],
      ["Box éteinte 10 min, une porte ouverte pendant ce temps", "l'événement est noté à la bonne heure ; la notification arrive au retour de la box"]];
    if (nRadio) ess.push(["Capteur sans fil : ouvrir la porte la plus loin de la base", "l'événement arrive ; signal meilleur que −90 dBm (Réglages des portes), sinon rapprocher la base"]);
    ess.push(["Porte laissée ouverte 15 min", "notification « Porte restée ouverte »"], ["« Tout le journal pour Excel »", "fichier journal_portes.csv qui s'ouvre dans Excel, une ligne par événement"]);
    return { conception: conc, montage: mont, essais: ess,
      chaine: () => [[{ t: "Bloc USB 5 V", c: "#f08c00" }, { t: "ESP32\nWi-Fi" + (nRadio ? " + Bluetooth" : ""), c: "#1c7ed6" }, { t: "Horloge DS3231\n+ journal", c: "#7048e8" }, { t: n + (n > 1 ? " portes" : " porte") + "\n" + (nRadio ? (nFil ? "fil + sans fil" : "sans fil") : "contacts filaires"), c: "#2b8a3e" }], [{ t: "Box Wi-Fi", c: "#1c7ed6" }, { t: "Page web\nportes.local", c: "#1c7ed6" }, { t: "Notifications\n(appli ntfy)", c: "#f08c00" }]],
      alertes: ["Ce n'est pas une alarme anti-intrusion : une notification peut arriver en retard (box, Internet, ntfy). Pour protéger une maison : un système d'alarme certifié (NF&A2P).", "Ne jamais ouvrir de port de la box vers la base : à distance, les notifications suffisent (ou le VPN de la box).", "Sur un lieu de travail, des heures d'ouverture peuvent dire qui est venu et quand : prévenir les personnes concernées (règles de la CNIL)."] };
  }
  KITS.e_journal_portes = {
    params: [
      { id: "niveau", label: "Niveau", type: "sel", def: "base", options: [["base", "Base — sans Wi-Fi : la base note tout, le téléphone télécharge le journal en Bluetooth, près d'elle"], ["wifi", "Wi-Fi — la même base sur le Wi-Fi de la maison : journal sur une page web, notification à chaque ouverture, heure par Internet"]] },
      { id: "portes", label: "Portes surveillées", type: "sel", def: "1", options: [["1", "Une"], ["2", "Deux"], ["3", "Trois"], ["4", "Quatre"]] },
      { id: "c1", label: "Porte 1 : capteur", type: "sel", def: "fil", options: CAPT_PORTE },
      { id: "c2", label: "Porte 2 : capteur", type: "sel", def: "fil", options: CAPT_PORTE, si: (p) => nPortes(p) >= 2 },
      { id: "c3", label: "Porte 3 : capteur", type: "sel", def: "fil", options: CAPT_PORTE, si: (p) => nPortes(p) >= 3 },
      { id: "c4", label: "Porte 4 : capteur", type: "sel", def: "fil", options: CAPT_PORTE, si: (p) => nPortes(p) >= 4 },
      { id: "dC", label: "Câble : de la base à la porte filaire la plus loin", unit: "m", type: "num", def: 5, min: 0.5, max: 50, step: 0.5, si: (p) => typesPortes(p).includes("fil") },
      { id: "codeBle", prog: true, grp: (r) => r.p.niveau === "wifi" ? "Page web" : G_BLE953, rang: -1, type: "txt", def: "", label: "Code d'accès de la base", valeur: (r) => r.B.codeAcces || "", gen: () => "#code",
        aide: (r) => r.p.niveau === "wifi" ? "Fait par l'appli, au hasard (4 à 8 chiffres) : c'est le mot de passe de la page web de la base (identifiant : portes). Sans lui, personne ne voit ni n'efface le journal ; 5 codes faux bloquent la page 10 min."
          : "Fait par l'appli, au hasard (4 à 8 chiffres) : sans lui, personne ne peut lire ni effacer le journal en Bluetooth. L'appli le donne toute seule à la base ; sur un autre téléphone, il faut le taper une fois." },
    ],
    niveaux: [["base", "Base (Bluetooth)"], ["wifi", "Wi-Fi"]],
    compare: [["Relevé", "Bluetooth : le téléphone, à moins de 10 m de la base, télécharge le journal (appli Atelier Créateur)", "page web http://portes.local (téléphone ou ordinateur sur le Wi-Fi de la maison), export pour Excel"],
      ["Alertes", "—", "notification sur le téléphone (appli ntfy) : ouverture, porte restée ouverte, pile faible, redémarrage de la base"],
      ["Heure", "horloge DS3231 à pile, remise à l'heure par le téléphone à chaque relevé", "par Internet, gardée par l'horloge DS3231 quand la box manque"],
      ["Portes", "1 à 4 : contact filaire ou capteur sans fil, au choix pour chaque porte", "idem"], ["Mémoire", "5 000 ouvertures et fermetures avec la date et l'heure, gardées sans courant", "idem"]],
    evolution: "Base → Wi-Fi : même boîtier, même câblage, mêmes capteurs ; seul le programme change. Le journal déjà noté et les noms des portes restent dans la carte (même schéma de partition).",
    build(p) {
      const n = nPortes(p), T = typesPortes(p), nFil = T.filter((t) => t === "fil").length, nRadio = n - nFil, blocs = [], fils = [], runs = [], extra = [], wifi = p.niveau === "wifi";
      const BR = [25, 26, 27, 32], code6 = /^\d{4,8}$/.test(String(p.codeBle || "")) ? String(p.codeBle) : "";
      blocs.push({ id: "mcu", k: "esp32", side: "M", titre: "ESP32 DevKit (la base)", pins: [["5V ← USB", "+5V"], ["GND", "GND"], ["3V3 (sortie)", "3V3"]] });
      blocs.push({ id: "rtc", k: "rtc", side: "R", titre: "Horloge DS3231 (pile CR2032)", pins: [["VCC", "3V3"], ["GND", "GND"], ["SDA", null], ["SCL", null]] });
      fils.push({ a: "rtc.SDA", b: "mcu.GPIO 21", t: "I2C" }, { a: "rtc.SCL", b: "mcu.GPIO 22", t: "I2C" });
      T.forEach((t, k) => {
        if (t !== "fil") return;
        blocs.push({ id: "c" + k, k: "ilsPorte", side: "L", titre: "Contact de la porte " + (k + 1) + " (ILS + aimant)", pins: [["fil 1", null], ["fil 2", "GND"]] });
        fils.push({ a: "c" + k + ".fil 1", b: "mcu.GPIO " + BR[k], t: "ON", lab: "porte " + (k + 1) });
        runs.push({ a: "Base → contact de la porte " + (k + 1), L: p.dC, ref: "câble d'alarme 2 × 0,22 mm²", note: "Partie à fils sur le cadre, aimant sur la porte (10 mm au plus porte fermée). Loin des câbles 230 V ; au-delà de 10 m, résistance 4,7 kΩ et condensateur 100 nF au bornier." });
      });
      if (nRadio) extra.push(["Capteur d'ouverture sans fil Shelly BLU Door/Window (Bluetooth, format BTHome, pile CR2032 fournie)", nRadio, 20, "Shelly BLU Door/Window (SBDW-002C)", "Amazon, Domadoo, magasins de domotique"]);
      if (nFil) extra.push(["Câbles de plus de 10 m : résistance 4,7 kΩ (broche → 3V3) + condensateur 100 nF (broche → GND), une paire par porte filaire", nFil, 0.5, "résistance 4,7 kΩ 1/4 W + condensateur céramique 100 nF", "Conrad, Gotronic"]);
      extra.push(["Pile CR2032 pour l'horloge (souvent absente du module)", 1, 1, "pile bouton CR2032", "supermarché"],
        ["Boîtier plastique de la base (ESP32 + horloge) avec passe-câbles", 1, 6, "boîtier ABS 100 × 68 × 50 mm", "Conrad, RS"]);
      const code = repl(wifi ? codePortesWifi(nRadio > 0) : CODE_PORTES, [["#define NB_PORTES 1 ", "#define NB_PORTES " + n + " "],
        ["const bool SANS_FIL[4] = { false, false, false, false };", "const bool SANS_FIL[4] = { " + [0, 1, 2, 3].map((k) => T[k] === "radio" ? "true" : "false").join(", ") + " };"],
        ['const char* CODE_ACCES = "";                           //', ('const char* CODE_ACCES = "' + code6 + '";').padEnd(54) + ' //']]);
      const qui = T.map((t, k) => "porte " + (k + 1) + " : " + (t === "fil" ? "contact filaire sur GPIO " + BR[k] : "capteur sans fil")).join(" ; ");
      if (wifi) return Object.assign(portesWifiTextes(p, n, T, nFil, nRadio, qui, BR), { boitier: "meuble", lieu: "dans le boîtier de la base", plaqueL: 90, autonome: USB5, bilanAlim: bilanUSB(1.2), blocs, fils, runs, extra, w12: 0, code, biblio: [], horsTotal: "", ble: false, codeAcces: code6 });
      const conc = ["Base sans Wi-Fi : un ESP32 note chaque ouverture et chaque fermeture (porte, date, heure) dans sa mémoire flash : 5 000 événements, gardés pendant une coupure de courant ; au-delà, les plus anciens sont remplacés. Une coupure de courant est notée aussi (« démarrage de la base »).",
        "Heure : horloge DS3231 à pile CR2032 (dérive d'environ une minute par an), remise à l'heure par le téléphone à chaque relevé. Sans horloge, les événements notés après une coupure seraient « à heure inconnue ».",
        "Portes (" + n + ") : " + qui + "."];
      if (nFil) conc.push("Contact filaire (ILS) entre la broche et GND, avec la résistance de tirage de l'ESP32 : contact fermé = porte fermée (contact « NF », le plus courant ; réglable). Un fil coupé fait voir la porte ouverte : on le remarque. Anti-rebond de 80 ms.");
      if (nRadio) conc.push("Capteur sans fil Shelly BLU Door/Window : il annonce en Bluetooth (format ouvert BTHome) chaque ouverture et fermeture, avec l'état de sa pile. La base écoute en continu et reconnaît SON capteur, appris depuis l'appli (on ouvre et ferme la porte pendant la minute d'apprentissage). Portée de 10 à 30 m selon les murs ; le chiffrement du capteur reste désactivé (réglage d'usine).");
      conc.push("Relevé : appli Atelier Créateur › 📶 Appareil Bluetooth, à moins de 10 m. Elle donne le code d'accès, remet la base à l'heure, télécharge seulement les nouveaux événements et les garde dans le téléphone : durée de chaque ouverture, filtre par porte, export pour Excel. Elle sert aussi à nommer les portes et à vider la mémoire de la base.",
        "Code d'accès (⚙️ Réglages du programme) : sans lui, personne ne peut lire ni effacer le journal ; 5 codes faux bloquent la base 10 min. La liaison Bluetooth n'est pas chiffrée : la base ne contient que des heures d'ouverture.",
        "Version Wi-Fi : prévue dans une prochaine version de l'appli (même base, même câblage).");
      const mont = ["Programmer la base (« Programmer pas à pas ») : carte « ESP32 Dev Module ». Le Bluetooth prend de la place : si « Vérifier » répond « Sketch too big », Outils › Partition Scheme › « Huge APP (3MB No OTA/1MB SPIFFS) » (le journal y a sa place).",
        "Horloge DS3231 : VCC sur 3V3 (pas sur 5 V : la pile CR2032 ne doit pas être chargée), GND, SDA → GPIO 21, SCL → GPIO 22 ; pile CR2032 en place."];
      if (nFil) mont.push("Contact de chaque porte filaire : partie à fils sur le cadre, aimant sur la porte, alignés, 10 mm d'écart au plus porte fermée. Les 2 fils au bornier de la base : l'un sur " + T.map((t, k) => t === "fil" ? "GPIO " + BR[k] + " (porte " + (k + 1) + ")" : "").filter(Boolean).join(", ") + ", l'autre sur GND. Câble d'alarme 2 × 0,22 mm², loin des câbles 230 V.");
      if (nRadio) mont.push("Capteur sans fil : retirer la languette de la pile, coller la partie capteur sur le cadre et l'aimant sur la porte (repères alignés), à 30 m au plus de la base, moins à travers les murs. Puis, dans l'appli connectée à la base : « 📡 Apprendre le capteur » de la porte, et ouvrir puis fermer la porte dans la minute.");
      mont.push("Base dans son boîtier, à l'intérieur, sur un bloc USB 5 V branché à une prise toujours alimentée. Voyant bleu de la carte : un battement toutes les 3 s = en marche ; allumé = téléphone connecté ; éclair = événement noté.",
        "Premier relevé : appli › 📶 Appareil Bluetooth › « Se connecter à un appareil » › « Oodadou Portes ». L'appli donne le code et remet l'heure ; nommer les portes (Garage, Entrée…).");
      const ess = [["Ouvrir puis fermer la porte 1, puis relevé dans l'appli", "2 lignes « ouverte » / « fermée » à la bonne heure, durée d'ouverture affichée"],
        ["Moniteur série à 115200 bauds, en ouvrant une porte", "« Événement n°… : porte 1 ouverte » aussitôt"],
        ["Base débranchée 1 min, rebranchée, puis relevé", "« démarrage de la base » dans le journal ; les événements d'avant sont toujours là, à la bonne heure"]];
      if (nRadio) ess.push(["Capteur sans fil : ouvrir la porte la plus loin de la base", "l'événement arrive ; signal meilleur que −90 dBm (sinon rapprocher la base)"]);
      if (nFil) ess.push(["Porte filaire laissée ouverte 15 min", "« restée ouverte » dans le journal"]);
      ess.push(["Code faux tapé 5 fois", "base bloquée 10 min : rien n'est lu"]);
      return { boitier: "meuble", lieu: "dans le boîtier de la base", plaqueL: 90, autonome: USB5, bilanAlim: bilanUSB(0.7), blocs, fils, runs, extra, w12: 0, code, biblio: [], horsTotal: "", ble: true, codeAcces: code6,
        conception: conc, montage: mont, essais: ess,
        chaine: () => [[{ t: "Bloc USB 5 V", c: "#f08c00" }, { t: "ESP32\nBluetooth", c: "#1c7ed6" }, { t: "Horloge DS3231\n+ journal", c: "#7048e8" }, { t: n + (n > 1 ? " portes" : " porte") + "\n" + (nRadio ? (nFil ? "fil + sans fil" : "sans fil") : "contacts filaires"), c: "#2b8a3e" }]],
        alertes: ["Ce n'est pas une alarme : rien ne sonne, rien n'est envoyé. Pour être prévenu à distance : la version Wi-Fi (à venir).", "Sur un lieu de travail, des heures d'ouverture peuvent dire qui est venu et quand : prévenir les personnes concernées (règles de la CNIL)."] };
    },
  };
  if (G.ELEC && !G.ELEC.some((x) => x.id === "e_journal_portes")) G.ELEC.push({ id: "e_journal_portes", titre: "Journal des portes : ouvertures et fermetures horodatées (Bluetooth sans Wi-Fi, ou Wi-Fi avec notifications)", carte: "ESP32", niveau: "Débutant", liens: [], resume: "Une base sur bloc USB note chaque ouverture et fermeture de 1 à 4 portes (contact magnétique filaire ou capteur sans fil Shelly BLU), avec la date et l'heure (horloge à pile). Sans Wi-Fi : le téléphone, à côté de la base, télécharge le journal en Bluetooth. Niveau Wi-Fi : le journal sur une page web, une notification à chaque ouverture, l'heure par Internet. Durée de chaque ouverture, export pour Excel, code d'accès, mémoire de 5 000 événements gardée sans courant.", materiel: [["Voir la réalisation clé en main", 1, 0]], cablage: [], biblio: [], code: CODE_PORTES, etapes: [] });
  // le montage « arrosage 4 zones au téléphone » est le niveau Confort du même kit
  KITS.e_arrosage_web = Object.assign({}, KITS.e_arrosage, { params: KITS.e_arrosage.params.map((d) => d.id === "niveau" ? Object.assign({}, d, { def: "confort" }) : d) });

  // =====================================================================================================
  // « ⚙️ Réglages du programme » repris des constantes des programmes : seuils, durées, étalonnage…
  // Valeur « prévue par l'appli » (celle du programme, déjà calculée pour ce montage) tant qu'on ne la change pas ; ↺ y revient.
  const CODE_FILEUSE = String.raw`// Fileuse à bouteilles : une bande découpée dans une bouteille en PET est tirée à travers une buse chauffée ; elle
// s'enroule sur elle-même dans la buse et ressort en filament de 1,75 mm pour l'imprimante 3D.
// Carte ESP32 · écran OLED · bouton rotatif · chauffe 24 V par MOSFET · moteur pas à pas à réducteur (driver TMC2209)
// · capteur de fin de ruban · buzzer. Aucun Wi-Fi : tout se règle sur la machine.
//
// Le bouton rotatif :
//   tourner                 → change la valeur choisie (température ou vitesse, repérée par « > »)
//   appui court             → passe de la température à la vitesse, et inversement
//   appui long (1 s)        → étape suivante : chauffer → tirer → pause → tirer… (le relâcher quand l'écran le dit)
//   appui très long (4 s)   → TOUT COUPER (chauffe et moteur) ; déjà à l'arrêt : bobine vide (compteur remis à zéro)
//
// Sécurités : sonde débranchée ou en court-circuit, surchauffe, température qui ne monte pas, température qui chute
// malgré la chauffe (sonde sortie du bloc), chauffe coupée après un temps sans tirer, chien de garde (si le programme
// se bloque, la carte redémarre chauffe coupée). Un défaut coupe tout et sonne ; appui long pour l'effacer.
// Deux coupures en série sur la chauffe : le MOSFET (réglage) et le relais de sécurité (ouvert à l'arrêt et en défaut) ;
// un MOSFET grillé qui resterait passant ne peut donc pas faire chauffer sans fin.

#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>
#include <Adafruit_ADS1X15.h>
#include <Preferences.h>

// ---------- broches ----------
const int BROCHE_CHAUFFE = 26;                                // SIG du module MOSFET de la cartouche chauffante
const int BROCHE_SECU = 13;                                   // relais de sécurité : alimente la chauffe seulement en marche
const int BROCHE_STEP = 18, BROCHE_DIR = 19, BROCHE_EN = 23;  // driver TMC2209 (EN à 1 = moteur libre)
const int BROCHE_CLK = 32, BROCHE_DT = 33, BROCHE_SW = 25;    // bouton rotatif KY-040
const int BROCHE_BUZZER = 27;                                 // buzzer actif
const int BROCHE_RUBAN = 14;                                  // microrupteur de fin de ruban (fermé = ruban présent)

// ---------- réglages ----------
const float TEMP_DEPART = 225;          // °C au premier démarrage (PET de bouteille : 215 à 235 °C)
const float VITESSE_DEPART = 200;       // mm de filament par minute au premier démarrage
const float TEMP_MINI = 180, TEMP_MAXI = 250;        // plage de la molette (°C)
const float VITESSE_MINI = 50, VITESSE_MAXI = 600;   // plage de la molette (mm/min)
const float TEMP_COUPURE = 270;         // sécurité : tout est coupé au-delà
const int ARRET_AUTO_MIN = 30;          // chauffe coupée après ce temps sans tirer (minutes)
const float REDUCTION = 26.85;          // réducteur planétaire du moteur
const int MICRO_PAS = 8;                // MS1 et MS2 du TMC2209 à la masse : 8 micro-pas
const float DIAM_NOYAU = 70;            // mm : noyau de la bobine imprimée
const float LARGEUR_BOBINE = 24;        // mm entre les deux flasques
const float DIAM_FIL = 1.75;            // mm
const bool SENS_MOTEUR = true;          // à inverser si la bobine tourne à l'envers
const bool CAPTEUR_RUBAN = true;        // capteur de fin de ruban branché
const float KP = 0.06, KI = 0.003, KD = 0.3;   // régulation de la chauffe (part de la puissance par °C d'écart)

// ---------- sonde : thermistance 100 kΩ (B 3950) + résistance de 4,7 kΩ vers le 3,3 V, lue par l'ADS1115 ----------
// A0 = point thermistance / 4,7 kΩ ; A1 = le 3,3 V lui-même : la mesure ne dépend pas de la tension exacte du 3,3 V.
const float R_TIRAGE = 4700, R0 = 100000, BETA = 3950, T0 = 298.15;

Adafruit_SSD1306 ecran(128, 64, &Wire, -1, 400000UL, 100000UL);   // écran à 400 kHz (fils courts, dans le boîtier), l'ADS1115 à 100 kHz
Adafruit_ADS1115 ads;
Preferences memoire;

enum Etat { ARRET, CHAUFFE, PRET, TIRAGE, DEFAUT };
Etat etat = ARRET;
float consigne = TEMP_DEPART, vitesse = VITESSE_DEPART;
float temp = 20, sortie = 0, integ = 0, tPrec = 20, deriv = 0;
float longueurBobine = 0;          // mètres de filament déjà sur la bobine (pour la vitesse du moteur)
float longueurSession = 0;         // mètres tirés depuis la mise en marche
int champ = 0;                     // 0 : température, 1 : vitesse
bool adsOk = false, sondeOk = false;
String defaut = "", message = "";
unsigned long tMessage = 0, tEtat = 0, tMesure = 0, tFenetre = 0, tEcran = 0, tSauve = 0, tReglage = 0, tBip = 0;
float sortieFenetre = 0;
float freqActuelle = 0;            // pas par seconde envoyés au moteur
// surveillance de la chauffe
unsigned long tSurv = 0; float tempSurv = 20, sommeSortie = 0; int nSortie = 0;
unsigned long tSousConsigne = 0;   // depuis quand la température est trop basse (prête ou en tirage)
unsigned long tPleine = 0; float tempPleine = 0;   // depuis quand la chauffe est à fond (et la température à ce moment)
unsigned long tVide = 0; float tempVide = 0;       // depuis quand la chauffe est coupée (et la température à ce moment)
bool reglageAChanger = false;
int nSansRuban = 0;

// ---------- bouton rotatif : lu par interruptions (aucun cran perdu même quand l'écran se met à jour) ----------
volatile int32_t crans4 = 0;
volatile uint8_t etatQ = 0;
void IRAM_ATTR lireEncodeur() {
  static const int8_t T[16] = { 0, -1, 1, 0, 1, 0, 0, -1, -1, 0, 0, 1, 0, 1, -1, 0 };
  etatQ = (uint8_t)(((etatQ << 2) | (digitalRead(BROCHE_CLK) << 1) | digitalRead(BROCHE_DT)) & 0x0F);
  crans4 += T[etatQ];
}
int32_t crans4Lus = 0;
int lireCrans() {   // crans tournés depuis la dernière lecture (4 changements par cran)
  noInterrupts(); int32_t c = crans4; interrupts();
  int n = (int)((c - crans4Lus) / 4);
  crans4Lus += n * 4;
  return n;
}

// ---------- buzzer (actif : sonne tant que la broche est à 1) ----------
int bipsRestants = 0; unsigned long tBuzz = 0; bool buzzOn = false;
void bips(int n) { bipsRestants = n; tBuzz = millis(); buzzOn = false; digitalWrite(BROCHE_BUZZER, LOW); }
void gererBuzzer() {
  if (bipsRestants <= 0) return;
  if (millis() - tBuzz >= (buzzOn ? 120UL : 150UL)) {
    tBuzz = millis(); buzzOn = !buzzOn; digitalWrite(BROCHE_BUZZER, buzzOn ? HIGH : LOW);
    if (!buzzOn) bipsRestants--;
  }
}

void dire(const String& m) { message = m; tMessage = millis(); }
float tempMaxi() { return min(TEMP_MAXI, TEMP_COUPURE - 10); }   // la molette reste 10 °C sous la coupure de sécurité

// ---------- moteur : impulsions STEP faites par le circuit LEDC de l'ESP32 (régulières, sans bloquer le programme) ----------
float diametreEnroulement() {   // le diamètre grossit à mesure que le filament s'enroule
  float L = longueurBobine * 1000.0;
  return sqrt(DIAM_NOYAU * DIAM_NOYAU + 4.0 * L * DIAM_FIL * DIAM_FIL / (PI * LARGEUR_BOBINE)) + DIAM_FIL;
}
float freqVoulue() {   // pas par seconde pour tirer « vitesse » mm de filament par minute
  float toursBobine = vitesse / (PI * diametreEnroulement()) / 60.0;
  return toursBobine * REDUCTION * 200.0 * MICRO_PAS;
}
void moteurFreq(float f) {
  if (f < 20) { if (freqActuelle > 0) ledcWrite(BROCHE_STEP, 0); freqActuelle = 0; return; }
  if (freqActuelle > 0 && fabs(f - freqActuelle) < f * 0.005) return;   // changement trop petit : on garde
  ledcChangeFrequency(BROCHE_STEP, (uint32_t)(f + 0.5), 12);   // 12 bits : de 20 Hz à 19 kHz sans changer d'horloge
  if (freqActuelle == 0) ledcWrite(BROCHE_STEP, 2048);          // créneaux à 50 %
  freqActuelle = f;
}
void moteurStop() { ledcWrite(BROCHE_STEP, 0); freqActuelle = 0; digitalWrite(BROCHE_EN, HIGH); }

void chauffeOff() { sortie = 0; sortieFenetre = 0; integ = 0; digitalWrite(BROCHE_CHAUFFE, LOW); }
void relaisSecu(bool marche) { digitalWrite(BROCHE_SECU, marche ? HIGH : LOW); }

void passerA(Etat e) {
  if (e == ARRET || e == DEFAUT) { chauffeOff(); relaisSecu(false); moteurStop(); }
  if (e == CHAUFFE) relaisSecu(true);
  if (e == PRET) moteurStop();
  if (e == TIRAGE) { digitalWrite(BROCHE_DIR, SENS_MOTEUR ? HIGH : LOW); digitalWrite(BROCHE_EN, LOW); }
  if (e == CHAUFFE || (e == PRET && etat == CHAUFFE)) { tSurv = millis(); tempSurv = temp; sommeSortie = 0; nSortie = 0; }
  if (etat == TIRAGE && e != TIRAGE) sauver();
  etat = e; tEtat = millis(); tSousConsigne = 0; tPleine = 0;
}
void mettreEnDefaut(const String& pourquoi) {
  if (etat == DEFAUT) return;
  defaut = pourquoi; passerA(DEFAUT); bips(5); tBip = millis();
  Serial.print("DEFAUT : "); Serial.println(pourquoi);
}

void sauver() {
  memoire.putFloat("cons", consigne); memoire.putFloat("vit", vitesse); memoire.putFloat("bob", longueurBobine);
}

// ---------- mesure de la température ----------
void mesurer() {
  if (!adsOk) { sondeOk = false; mettreEnDefaut("ADS1115 ABSENT"); return; }
  int16_t c0 = ads.readADC_SingleEnded(0), c1 = ads.readADC_SingleEnded(1);
  // A1 lit le 3,3 V : environ 26 400 points (gain 1, 4,096 V pleine échelle) ; bien moins = convertisseur débranché
  if (c1 < 20000) { sondeOk = false; mettreEnDefaut("MESURE IMPOSSIBLE"); return; }
  if (c1 - c0 < 40) { sondeOk = false; mettreEnDefaut("SONDE DEBRANCHEE"); return; }      // circuit ouvert : moins de -25 °C
  float r = R_TIRAGE * (float)c0 / (float)(c1 - c0);
  if (r < 30) { sondeOk = false; mettreEnDefaut("SONDE COURT-CIRCUIT"); return; }
  float t = 1.0 / (1.0 / T0 + log(r / R0) / BETA) - 273.15;
  if (t < -20) { sondeOk = false; mettreEnDefaut("SONDE DEBRANCHEE"); return; }
  temp = sondeOk ? temp + (t - temp) * 0.5 : t;   // petit lissage
  sondeOk = true;
  if (temp > TEMP_COUPURE) mettreEnDefaut("SURCHAUFFE");
}

// ---------- régulation de la chauffe (toutes les 0,1 s) et sécurités ----------
void reguler() {
  float dt = 0.1;
  float d = (temp - tPrec) / dt; tPrec = temp; deriv += (d - deriv) * 0.2;
  bool chauffer = etat == CHAUFFE || etat == PRET || etat == TIRAGE;
  unsigned long m = millis();
  // chauffe coupée depuis 10 s et la température MONTE quand même de 3 °C : MOSFET grillé (resté passant)
  if (etat != DEFAUT && sondeOk && sortie <= 0.02) {
    if (!tVide) { tVide = m; tempVide = temp; }
    else if (m - tVide >= 10000) { if (temp - tempVide >= 3) { mettreEnDefaut("CHAUFFE INCONTROLEE"); return; } tVide = m; tempVide = temp; }
  } else tVide = 0;
  if (!chauffer || !sondeOk) { chauffeOff(); return; }
  float e = consigne - temp;
  if (e > 15) { sortie = 1; integ = 0; }   // loin de la consigne : pleine puissance
  else {
    integ += KI * e * dt; integ = constrain(integ, 0.0, 1.0);
    sortie = constrain(KP * e + integ - KD * deriv, 0.0, 1.0);
  }
  // la température doit monter quand on chauffe : +2 °C au moins en 20 s si la chauffe a été à 80 % ou plus
  if (etat == CHAUFFE || e > 15) {
    sommeSortie += sortie; nSortie++;
    if (m - tSurv >= 20000) {
      if (nSortie > 0 && sommeSortie / nSortie >= 0.8 && temp - tempSurv < 2.0) { mettreEnDefaut("CHAUFFE SANS EFFET"); return; }
      tSurv = m; tempSurv = temp; sommeSortie = 0; nSortie = 0;
    }
  } else { tSurv = m; tempSurv = temp; sommeSortie = 0; nSortie = 0; }
  if (etat == PRET || etat == TIRAGE) {
    // trop bas depuis 40 s alors que c'était chaud
    if (e > 15) { if (!tSousConsigne) tSousConsigne = m; else if (m - tSousConsigne > 40000) { mettreEnDefaut("TEMPERATURE PERDUE"); return; } }
    else tSousConsigne = 0;
    // à fond depuis 10 s et la température baisse quand même de 8 °C : la sonde n'est plus dans le bloc
    if (sortie >= 0.9) { if (!tPleine) { tPleine = m; tempPleine = temp; } else if (m - tPleine >= 10000) { if (tempPleine - temp >= 8) { mettreEnDefaut("SONDE HORS DU BLOC ?"); return; } tPleine = m; tempPleine = temp; } }
    else tPleine = 0;
  }
}
void fenetreChauffe() {   // chauffe par tranches de 1 s : allumée pendant « sortie » × 1 s
  unsigned long m = millis();
  if (m - tFenetre >= 1000) { tFenetre = m; sortieFenetre = sortie; }
  bool marche = etat != DEFAUT && etat != ARRET && sondeOk;
  bool on = marche && (m - tFenetre) < (unsigned long)(sortieFenetre * 1000);
  digitalWrite(BROCHE_CHAUFFE, on ? HIGH : LOW);
  relaisSecu(marche);
}

// ---------- bouton (appui court, long, très long) ----------
bool appuye = false, consomme = false; unsigned long tAppui = 0, tRelache = 0;
bool rubanPresent() { return !CAPTEUR_RUBAN || digitalRead(BROCHE_RUBAN) == LOW; }
void appuiCourt() { champ = 1 - champ; }
void appuiLong() {
  switch (etat) {
    case ARRET: passerA(CHAUFFE); dire("Chauffe..."); break;
    case CHAUFFE: dire("Pas encore chaud"); bips(1); break;
    case PRET:
      if (!rubanPresent()) { dire("Pas de ruban !"); bips(2); break; }
      nSansRuban = 0; passerA(TIRAGE); dire("Tirage"); break;
    case TIRAGE: passerA(PRET); dire("Pause"); break;
    case DEFAUT: defaut = ""; passerA(ARRET); dire("Defaut efface"); break;
  }
}
void appuiTresLong() {
  if (etat == ARRET) { longueurBobine = 0; sauver(); dire("Bobine vide : 0 m"); bips(2); }
  else { passerA(ARRET); dire("TOUT COUPE"); bips(3); }
}
void gererBouton() {
  bool bas = digitalRead(BROCHE_SW) == LOW; unsigned long m = millis();
  if (bas && !appuye && m - tRelache > 30) { appuye = true; consomme = false; tAppui = m; }
  if (appuye && bas && !consomme && m - tAppui >= 4000) { consomme = true; appuiTresLong(); }
  if (appuye && !bas) {
    appuye = false; tRelache = m;
    if (!consomme) { unsigned long d = m - tAppui; if (d >= 1000) appuiLong(); else if (d >= 30) appuiCourt(); }
  }
}
const char* actionLongue() {   // ce que fera l'appui long en cours, affiché pendant qu'on appuie
  switch (etat) {
    case ARRET: return "Relache : chauffer"; case CHAUFFE: return "Attendre la chauffe"; case PRET: return "Relache : tirer";
    case TIRAGE: return "Relache : pause"; default: return "Relache : effacer";
  }
}

// ---------- écran ----------
const char* nomEtat() { switch (etat) { case ARRET: return "ARRET"; case CHAUFFE: return "CHAUFFE"; case PRET: return "PRET"; case TIRAGE: return "TIRAGE"; default: return "DEFAUT"; } }
void afficher() {
  ecran.clearDisplay(); ecran.setTextColor(SSD1306_WHITE); ecran.setTextSize(1);
  ecran.setCursor(0, 0); ecran.print(nomEtat());
  if (etat == CHAUFFE || etat == PRET || etat == TIRAGE) { ecran.setCursor(80, 0); ecran.print("ch "); ecran.print((int)(sortie * 100 + 0.5)); ecran.print("%"); }
  ecran.setTextSize(2); ecran.setCursor(0, 11);
  if (sondeOk) { ecran.print(temp, 0); ecran.print(" C"); } else ecran.print("--- C");
  ecran.setTextSize(1);
  if (etat == DEFAUT) {
    ecran.setCursor(0, 32); ecran.print(defaut);
    ecran.setCursor(0, 44); ecran.print(defaut == "CHAUFFE INCONTROLEE" ? "Debrancher la prise!" : "Tout est coupe.");
    ecran.setCursor(0, 54); ecran.print("Appui long : effacer");
  } else {
    ecran.setCursor(0, 32); ecran.print(champ == 0 ? "> " : "  "); ecran.print("Consigne "); ecran.print(consigne, 0); ecran.print(" C");
    ecran.setCursor(0, 42); ecran.print(champ == 1 ? "> " : "  "); ecran.print("Vitesse "); ecran.print(vitesse, 0); ecran.print(" mm/min");
    ecran.setCursor(0, 54);
    if (appuye && millis() - tAppui >= 4000) ecran.print("...");
    else if (appuye && millis() - tAppui >= 1000) ecran.print(actionLongue());
    else if (message.length() && millis() - tMessage < 4000) ecran.print(message);
    else { ecran.print("Bobine "); ecran.print(longueurBobine, 1); ecran.print(" m"); if (etat == TIRAGE) { ecran.print(" +"); ecran.print(longueurSession, 1); } }
  }
  ecran.display();
}

void setup() {
  pinMode(BROCHE_CHAUFFE, OUTPUT); digitalWrite(BROCHE_CHAUFFE, LOW);   // chauffe coupée dès le démarrage
  pinMode(BROCHE_SECU, OUTPUT); digitalWrite(BROCHE_SECU, LOW);         // relais de sécurité ouvert
  pinMode(BROCHE_EN, OUTPUT); digitalWrite(BROCHE_EN, HIGH);           // moteur libre
  pinMode(BROCHE_DIR, OUTPUT); pinMode(BROCHE_BUZZER, OUTPUT); digitalWrite(BROCHE_BUZZER, LOW);
  pinMode(BROCHE_CLK, INPUT_PULLUP); pinMode(BROCHE_DT, INPUT_PULLUP); pinMode(BROCHE_SW, INPUT_PULLUP); pinMode(BROCHE_RUBAN, INPUT_PULLUP);
  Serial.begin(115200);
  ledcAttach(BROCHE_STEP, 1000, 12); ledcWrite(BROCHE_STEP, 0);
  etatQ = (uint8_t)((digitalRead(BROCHE_CLK) << 1) | digitalRead(BROCHE_DT));
  attachInterrupt(digitalPinToInterrupt(BROCHE_CLK), lireEncodeur, CHANGE);
  attachInterrupt(digitalPinToInterrupt(BROCHE_DT), lireEncodeur, CHANGE);
  Wire.begin(21, 22);
  delay(500);   // l'écran doit être prêt avant d'être réglé (mise sous tension)
  if (!ecran.begin(SSD1306_SWITCHCAPVCC, 0x3C)) Serial.println("Ecran OLED introuvable (adresse 0x3C ?)");
  adsOk = ads.begin(0x48);
  if (adsOk) { ads.setGain(GAIN_ONE); ads.setDataRate(RATE_ADS1115_128SPS); }
  memoire.begin("fileuse", false);
  consigne = constrain(memoire.getFloat("cons", TEMP_DEPART), TEMP_MINI, tempMaxi());
  vitesse = constrain(memoire.getFloat("vit", VITESSE_DEPART), VITESSE_MINI, VITESSE_MAXI);
  longueurBobine = max(0.0f, memoire.getFloat("bob", 0));
  Serial.println("Fileuse a bouteilles prete");
  mesurer(); tPrec = temp;
  enableLoopWDT();   // si loop() reste bloquée plus de 5 s, la carte redémarre (chauffe coupée au démarrage)
}

void loop() {
  unsigned long m = millis();
  gererBouton();
  int n = lireCrans();
  if (n && etat != DEFAUT) {
    if (champ == 0) consigne = constrain(consigne + n, TEMP_MINI, tempMaxi());
    else vitesse = constrain(vitesse + 10 * n, VITESSE_MINI, VITESSE_MAXI);
    reglageAChanger = true; tReglage = m;
  }
  if (reglageAChanger && m - tReglage > 3000) { reglageAChanger = false; sauver(); }
  if (m - tMesure >= 100) {
    tMesure = m;
    mesurer();
    reguler();
    if (etat == CHAUFFE && sondeOk && temp >= consigne - 2) { passerA(PRET); bips(2); dire("Pret (appui long)"); }
    if (etat == PRET && m - tEtat > (unsigned long)ARRET_AUTO_MIN * 60000UL) { passerA(ARRET); bips(3); dire("Arret auto (" + String(ARRET_AUTO_MIN) + " min)"); }
    if (etat == TIRAGE) {
      nSansRuban = rubanPresent() ? 0 : nSansRuban + 1;
      if (nSansRuban >= 3) { passerA(PRET); bips(4); dire("Fin du ruban !"); }   // absent 0,3 s : pas un simple rebond
      else {
        float f = freqVoulue(), monte = f * 0.1 / 2.0;   // rampe : pleine vitesse en 2 s
        float g = freqActuelle < f ? min(f, max(freqActuelle, f * 0.1f) + monte) : f;
        moteurFreq(g);
        float mm = (freqActuelle / (REDUCTION * 200.0 * MICRO_PAS)) * PI * diametreEnroulement() * 0.1;   // mm tirés en 0,1 s
        longueurBobine += mm / 1000.0; longueurSession += mm / 1000.0;
        if (m - tSauve > 300000) { tSauve = m; sauver(); }
      }
    }
  }
  fenetreChauffe();
  if (etat == DEFAUT && m - tBip > 10000) { tBip = m; bips(2); }
  gererBuzzer();
  if (m - tEcran >= 250) { tEcran = m; afficher(); }
}
`;
  // =====================================================================================================
  // Fileuse à bouteilles (9.55) : une bande découpée dans une bouteille PET est tirée à travers une buse chauffée et
  // ressort en filament de 1,75 mm. ESP32, écran OLED + bouton rotatif, chauffe 24 V régulée (MOSFET + relais de
  // sécurité en série), thermistance lue par un ADS1115, moteur pas à pas à réducteur 26,85:1 (TMC2209), fin de ruban.
  // Pièces imprimées : print3d.js (fileuse_pet).
  Object.assign(LIB, {
    hotend: { nom: "Tête de chauffe type V6 : bloc alu 20 × 16 × 11,5 mm, cartouche 24 V 40 W, thermistance 100 kΩ (B 3950), gorge M6 × 30 (alésage 4,1 mm, sans tube PTFE), buse M6 0,4 mm à percer à 1,7 mm, chaussette silicone", ref: "pièces type E3D V6 ✓ (bloc 20 × 16 × 11,5 mm, filetage M6) ; cartouche 24 V 40 W : 12,3 à 15,1 Ω au multimètre", ou: "magasins d'impression 3D, Amazon, AliExpress", prix: 18, din: 0 },
    nema17pg: { nom: "Moteur pas à pas NEMA 17 avec réducteur planétaire 26,85:1 (axe Ø 8 mm)", ref: "StepperOnline 17HS19-1684S-PG27 ✓ (1,68 A, 1,65 Ω, couple admissible 3 N·m en sortie, axe Ø 8 × 20 mm à méplat)", ou: "StepperOnline, OyoStepper, Amazon", prix: 35, din: 0 },
    encodeur: { w: 32, h: 19, nom: "Bouton rotatif à crans KY-040 (encodeur + poussoir) avec son capuchon", ref: "module KY-040 (résistances de tirage 10 kΩ sur CLK et DT)", ou: "AZ-Delivery, Gotronic, Amazon", prix: 3, din: 0, ma5: 1, interne: 1 },
    mosfet24: { w: 34, h: 17, nom: "Module MOSFET D4184 (charge 5 à 36 V, 15 A) : cartouche chauffante", ref: "module 2 × D4184 « MOS trigger switch »", ou: "AZ-Delivery, Amazon", prix: 4, din: 0 },
    relais1m: { w: 50, h: 26, nom: "Module 1 relais 5 V à optocoupleur (contact 10 A 30 V CC) : coupure de sécurité de la chauffe", ref: "module relais 1 voie, déclenchement au niveau haut (cavalier H/L sur H), commandé en 3,3 V", ou: "AZ-Delivery, Gotronic, Amazon", prix: 4, din: 0, ma5: 75 },
    buck24: { w: 43, h: 21, nom: "Convertisseur 24 V → 5 V (entrée jusqu'à 36 V)", ref: "module LM2596 (entrée 4,5–40 V) réglé à 5,1 V ; ou 5 V fixes : Traco TSR 1-2450 ✓ (6,5–36 V → 5 V 1 A, Farnell 1696320, RS 666-4379)", ou: "Farnell, RS, AZ-Delivery", prix: 5, din: 0 },
    fin_ruban: { nom: "Microrupteur à levier à galet, contact NO (fin de ruban)", ref: "microrupteur type V à levier à galet (28 × 16 mm), 2 trous M3", ou: "Conrad, RS, Gotronic", prix: 3, din: 0 },
    ventilo24: { nom: "Ventilateur 40 × 40 × 10 mm 24 V (refroidit le filament à la sortie de la buse)", ref: "ventilateur 4010 24 V, 2 fils", ou: "Conrad, Amazon, magasins d'impression 3D", prix: 5, din: 0 },
  });
  const largeurRuban = (ep) => Math.min(12, Math.max(6, Math.round(2.4 / ep * 2) / 2));   // mm : même section que le filament de 1,75 mm (2,4 mm²)
  KITS.e_fileuse_pet = {
    params: [
      { id: "niveau", label: "Niveau", type: "sel", def: "base", options: [["base", "Fileuse complète — écran et bouton rotatif, chauffe 24 V régulée, moteur à réducteur, fin de ruban, sécurités"]] },
      { id: "ep", label: "Épaisseur de la paroi des bouteilles (au pied à coulisse)", unit: "mm", type: "num", def: 0.28, min: 0.18, max: 0.4, step: 0.01 },
      { id: "fin", label: "Capteur de fin de ruban", type: "sel", def: "oui", options: [["oui", "Oui : le moteur s'arrête tout seul quand la bouteille est finie (conseillé)"], ["non", "Non : je surveille la fin de la bouteille"]] },
    ],
    niveaux: [["base", "Fileuse"]],
    compare: [["Ce qu'elle fait", "transforme une bande découpée dans une bouteille PET en filament de 1,75 mm pour l'imprimante 3D : ≈ 6 m (≈ 20 g) par bouteille de 1,5 L"],
      ["Réglages", "température (180 à 250 °C) et vitesse (50 à 600 mm de filament par minute) au bouton rotatif, retenues par la machine"],
      ["Sécurités", "deux coupures en série sur la chauffe (MOSFET + relais), sonde surveillée, surchauffe, chauffe sans effet ou incontrôlée, arrêt automatique, chien de garde"],
      ["Bobine", "vitesse du filament constante même quand la bobine grossit ; compteur de mètres gardé sans courant"]],
    evolution: "Les pièces à imprimer (coupe-bouteille, guide-ruban, berceau du moteur, bobine, support du ventilateur) sont dessinées par l'appli à tes cotes : bouton « Pièces à imprimer de la machine » plus bas.",
    build(p) {
      const w = largeurRuban(p.ep), fin = p.fin !== "non", blocs = [], fils = [], runs = [], extra = [];
      blocs.push({ id: "mcu", k: "esp32", side: "M", titre: "ESP32 DevKit", pins: [["VIN (5 V)", "+5V"], ["GND", "GND"], ["3V3 (sortie)", "3V3"]] });
      blocs.push({ id: "th", side: "L", titre: "Thermistance 100 kΩ (dans le bloc de chauffe)", pins: [["fil 1 (4,7 kΩ vers 3V3)", null], ["fil 2", "GND"]], nets: { "fil 1 (4,7 kΩ vers 3V3)": "TH" } });
      blocs.push({ id: "ads", k: "ads1115", side: "L", titre: "ADS1115 (I2C 0x48) : mesure de la sonde", pins: [["VDD", "3V3"], ["GND", "GND"], ["SCL", null], ["SDA", null], ["ADDR", "GND"], ["A0 (point thermistance)", null], ["A1 (le 3,3 V lui-même)", "3V3"], ["A2 (inutilisée, à la masse)", "GND"], ["A3 (inutilisée, à la masse)", "GND"]], nets: { "A0 (point thermistance)": "TH" } });
      fils.push({ a: "ads.SCL", b: "mcu.GPIO 22", t: "I2C" }, { a: "ads.SDA", b: "mcu.GPIO 21", t: "I2C" });
      blocs.push({ id: "enc", k: "encodeur", side: "L", titre: "Bouton rotatif KY-040", pins: [["+ (3,3 V)", "3V3"], ["GND", "GND"], ["CLK", null], ["DT", null], ["SW (poussoir)", null]] });
      fils.push({ a: "enc.CLK", b: "mcu.GPIO 32", t: "DATA" }, { a: "enc.DT", b: "mcu.GPIO 33", t: "DATA" }, { a: "enc.SW (poussoir)", b: "mcu.GPIO 25", t: "ON", lab: "pull-up interne" });
      if (fin) { blocs.push({ id: "fr", k: "fin_ruban", side: "L", titre: "Microrupteur de fin de ruban", pins: [["COM", "GND"], ["NO (fermé quand le ruban appuie)", null]] }); fils.push({ a: "fr.NO (fermé quand le ruban appuie)", b: "mcu.GPIO 14", t: "ON", lab: "pull-up interne" }); }
      blocs.push({ id: "ol", k: "oled", side: "R", titre: "Écran OLED (même bus I2C, 0x3C)", pins: [["VCC", "3V3"], ["GND", "GND"], ["SDA", null], ["SCL", null]] });
      fils.push({ a: "ol.SDA", b: "mcu.GPIO 21", t: "I2C" }, { a: "ol.SCL", b: "mcu.GPIO 22", t: "I2C" });
      blocs.push({ id: "chf", k: "mosfet24", side: "R", titre: "Module MOSFET D4184 (cartouche chauffante 24 V 40 W)", pins: [["SIG (10 kΩ vers GND)", null], ["GND (commande)", "GND"], ["V+ / VIN ← NO du relais de sécurité", null], ["OUT+ / OUT− → cartouche chauffante", null]] });
      fils.push({ a: "chf.SIG (10 kΩ vers GND)", b: "mcu.GPIO 26", t: "PWM", lab: "tranches de 1 s" });
      blocs.push({ id: "rel", k: "relais1m", side: "R", titre: "Relais de sécurité de la chauffe", pins: [["IN (10 kΩ vers GND)", null], ["VCC", "+5V"], ["GND", "GND"], ["COM ← +24 V", "+24V"], ["NO → V+ du module MOSFET", null]] });
      fils.push({ a: "rel.IN (10 kΩ vers GND)", b: "mcu.GPIO 13", t: "ON", lab: "fermé seulement en marche" });
      blocs.push({ id: "drv", k: "tmc", side: "R", titre: "Driver TMC2209 (moteur de la bobine)", pins: [["STEP", null], ["DIR", null], ["EN", null], ["VIO", "3V3"], ["GND", "GND"], ["VM (100 µF)", "+24V"], ["M1A M1B M2A M2B → moteur", null], ["MS1 MS2 : 8 micro-pas", null]] });
      fils.push({ a: "drv.STEP", b: "mcu.GPIO 18", t: "PWM", lab: "impulsions" }, { a: "drv.DIR", b: "mcu.GPIO 19", t: "ON" }, { a: "drv.EN", b: "mcu.GPIO 23", t: "ON", lab: "bas = moteur alimenté" });
      blocs.push({ id: "bz", k: "buzzer", side: "R", titre: "Buzzer", pins: [["+", null], ["−", "GND"]] }); fils.push({ a: "bz.+", b: "mcu.GPIO 27", t: "ON" });
      blocs.push({ id: "buck", k: "buck24", titre: "Convertisseur 24 V → 5 V" }, { id: "hot", k: "hotend" }, { id: "mot", k: "nema17pg" }, { id: "ven", k: "ventilo24" });
      runs.push({ a: "Cartouche chauffante → module MOSFET (OUT+ / OUT−)", L: 0.8, ref: "fils de la cartouche (fournis, gaine résistante à la chaleur)", note: "S'il faut rallonger, le faire loin du bloc (Wago), en 0,5 mm² au moins. Une résistance chauffante n'a pas de sens : peu importe quel fil va où." });
      runs.push({ a: "Thermistance → boîtier (fil 1 : point A0 + 4,7 kΩ ; fil 2 : GND)", L: 0.8, ref: "fils de la thermistance (fournis), torsadés", note: "Jamais de 24 V sur ces fils : la thermistance et l'ADS1115 grilleraient. Les éloigner des fils du moteur." });
      runs.push({ a: "Moteur → driver TMC2209", L: 0.6, ref: "câble 4 fils du moteur (fourni)", note: "StepperOnline : noir A+, vert A−, rouge B+, bleu B− ; bobine A sur M1A / M1B, bobine B sur M2A / M2B. Ne jamais débrancher le moteur sous tension." });
      runs.push({ a: "Ventilateur 24 V → bornier +24 V / GND", L: 0.6, ref: "fils du ventilateur (fournis)", note: "Il tourne dès que la machine est sous tension : il refroidit le filament à la sortie de la buse et le haut de la gorge." });
      if (fin) runs.push({ a: "Microrupteur de fin de ruban → boîtier", L: 1, ref: "câble 2 × 0,22 mm²", note: "Le ruban appuie sur le galet en passant ; à la fin de la bouteille, le levier se relève et le moteur s'arrête." });
      runs.push({ a: "Écran et bouton rotatif (façade du boîtier)", L: 0.2, ref: "fils Dupont femelle-femelle (7 fils)", note: "Écran derrière une fenêtre de la façade, bouton rotatif à côté (écrou de fixation du KY-040)." });
      extra.push(["Résistances 4,7 kΩ (thermistance) et 2 × 10 kΩ (MOSFET et relais coupés au démarrage) ; condensateur 100 µF 50 V (driver)", 1, 1, "assortiment", "RS, Conrad"],
        ["Cornière aluminium 40 × 40 × 2 mm (4 cm de long) + 2 écrous et 2 rondelles M6 : support de la gorge", 1, 3, "cornière alu brute 40 × 40 × 2", "magasins de bricolage"],
        ["Accouplement à bride rigide Ø 8 mm (bride Ø 22, 4 trous Ø 3 sur un cercle de 16 mm) + 4 vis et écrous M3 × 12", 1, 5, "« flange coupling » 8 mm", "Amazon, AliExpress"],
        ["Lames de cutter 18 mm à segments + tourillon hêtre Ø 16 mm (25 cm) : coupe-bouteille", 1, 4, "lames 18 mm, tourillon Ø 16", "magasins de bricolage"],
        ["Planche de contreplaqué 700 × 220 × 18 mm, chutes de bois de 27 mm d'épaisseur (cales), vis à bois 4 × 30 et 3 × 40", 1, 12, "contreplaqué 18 mm", "magasins de bricolage"],
        ["Carreau de carrelage ≈ 10 × 10 cm (sous la buse, protège la planche)", 1, 1, "chute de carrelage", "récup"],
        ["Boîtier ABS ≈ 150 × 100 × 60 mm (écran et bouton rotatif en façade)", 1, 8, "boîtier ABS", "Conrad, RS"],
        ["Filament PETG pour les pièces imprimées (≈ 250 g)", 1, 6, "PETG 1,75 mm", "magasins d'impression 3D"]);
      let code = CODE_FILEUSE;
      if (!fin) code = repl(code, [["const bool CAPTEUR_RUBAN = true;        // capteur de fin de ruban branché", "const bool CAPTEUR_RUBAN = false;       // pas de capteur de fin de ruban : surveiller la fin de la bouteille"]]);
      const conception = [
        `Le principe : la bande découpée dans la bouteille est tirée à travers une buse chauffée à 215–235 °C ; elle s'enroule sur elle-même dans la buse et ressort en filament de 1,75 mm. Le plastique est ramolli, pas fondu dans une vis : c'est un étirage (« pultrusion »), sans broyeur ni extrudeuse.`,
        `Bande de ${fr(w, 1)} mm de large pour une paroi de ${fr(p.ep, 2)} mm : même section que le filament (largeur ≈ 2,4 ÷ épaisseur). C'est la hauteur de la cale de lame dessinée par l'appli. Une bouteille de 1,5 L donne ≈ 6 m de filament (≈ 20 g).`,
        "Buse M6 percée à 1,7 mm (le filament gonfle un peu en sortant : il mesure ensuite ≈ 1,75 mm), bloc de chauffe type V6 avec une cartouche 24 V 40 W. La gorge M6 (sans tube PTFE) traverse une cornière en aluminium, serrée entre deux écrous : la chaleur reste loin des pièces imprimées.",
        "Température lue par un ADS1115 (16 bits) qui mesure aussi le 3,3 V : précis à mieux que 0,5 °C à 230 °C, ce que l'entrée analogique de l'ESP32 ne sait pas faire (imprécise sous 0,2 V). Régulation PID par tranches d'une seconde.",
        "Deux coupures en série sur la chauffe : le module MOSFET (réglage) et un relais de sécurité ouvert à l'arrêt et en défaut. Un MOSFET grillé qui resterait passant ne peut donc pas chauffer sans fin.",
        "Sécurités du programme : sonde débranchée ou en court-circuit, surchauffe au-delà de 270 °C, température qui ne monte pas quand on chauffe, température qui chute malgré la chauffe (sonde sortie du bloc), température qui monte chauffe coupée (MOSFET grillé), chauffe coupée après 30 min sans tirer, chien de garde (programme bloqué : la carte redémarre, chauffe coupée). Chaque défaut coupe tout et sonne.",
        "Moteur pas à pas à réducteur 26,85:1 (3 N·m) : il tire doucement et fort. La vitesse du filament reste la même quand la bobine grossit : le programme calcule le diamètre d'enroulement d'après les mètres déjà enroulés.",
        "Écran et bouton rotatif : tourner = régler la valeur marquée « > » ; appui court = passer de la température à la vitesse ; appui long (1 s) = étape suivante (chauffer, tirer, pause) ; appui de 4 s = tout couper.",
        "Alimentation par un bloc secteur 24 V certifié : aucun 230 V dans le boîtier ni sur la machine.",
      ];
      if (fin) conception.splice(7, 0, "Fin de ruban : le ruban appuie sur le levier d'un microrupteur ; à la fin de la bouteille, le moteur s'arrête et la machine sonne (la chauffe reste prête pour la bouteille suivante).");
      const montage = [
        "Imprimer les pièces (bouton « Pièces à imprimer de la machine ») en PETG : socle du coupe-bouteille, cale de lame (pour ta largeur de bande), presse-lame, guide-ruban, berceau du moteur et sa bride, bobine et sa flasque, support du ventilateur.",
        "Percer la buse à 1,7 mm : buse serrée dans un étau (mors doux), foret HSS neuf, à la perceuse à colonne si possible, en passant par la pointe. Ébavurer l'entrée côté filetage avec un foret de 4 tourné à la main.",
        "Visser la buse à fond dans le bloc puis la desserrer d'un demi-tour, visser la gorge de l'autre côté jusqu'à toucher la buse, puis resserrer la buse à chaud (240 °C, clé de 7) : pas de fuite. Glisser la chaussette en silicone sur le bloc.",
        "Cornière aluminium : percer Ø 6,5 mm au milieu d'une aile, à 12 mm du coin. La gorge la traverse, serrée entre deux écrous M6 ; le bloc pend de l'autre côté, à 1 cm au moins de la cornière.",
        "Sur la planche, en ligne (vue « montage » des pièces imprimées) : cale en bois et coupe-bouteille, cornière sur sa cale avec le guide-ruban côté bouteille, support du ventilateur, berceau du moteur sur sa cale. Carreau de carrelage sous la buse.",
        "Boîtier : modules sur la plaque (implantation ci-dessous). Alimentation : jack → interrupteur → fusible 3,15 A temporisé → bornier +24 V. Régler le convertisseur à 5,1 V AVANT de brancher la carte (s'il est réglable).",
        "TMC2209 : condensateur 100 µF 50 V au plus près de VM / GND ; courant ≈ 0,5 A par phase (Vref ≈ 0,7 V sur un module BigTreeTech ou Fysetc : I = 0,71 × Vref), réglé au multimètre, moteur débranché.",
        "Câbler les signaux broche par broche (schéma), puis : relais de sécurité entre le +24 V et le V+ du module MOSFET, cartouche sur OUT+ / OUT−, thermistance (fil 1 au point A0 avec la 4,7 kΩ vers 3,3 V, fil 2 au GND), moteur (hors tension), ventilateur" + (fin ? ", microrupteur." : "."),
        "Téléverser le programme, puis faire les essais ci-dessous avant la première bouteille.",
      ];
      const essais = [
        ["Sortie du convertisseur, avant de brancher la carte", "5,05 à 5,15 V"], ["Cartouche chauffante débranchée, au multimètre", "12,3 à 15,1 Ω (24 V 40 W)"], ["Vref du TMC2209 (moteur débranché)", "≈ 0,7 V"],
        ["Démarrage, machine froide", "« ARRET » et la température de la pièce (± 2 °C)"], ["Tourner le bouton vers la droite", "la consigne monte (sinon : inverser les fils CLK et DT)"],
        ["Appui long : chauffe", "« CHAUFFE », la température monte de 2 à 4 °C par seconde, puis « PRET » et 2 bips vers la consigne (2 à 3 min)"],
        ["Débrancher un fil de la thermistance pendant la chauffe", "« SONDE DEBRANCHEE », chauffe coupée (relais qui claque), bips"],
        ["En « PRET », appui long sans ruban", fin ? "« Pas de ruban ! », le moteur ne part pas" : "le moteur part (pas de capteur de fin de ruban)"],
        ["Ruban en place, appui long", "« TIRAGE » : la bobine tourne lentement (environ 1 tour par minute à 200 mm/min)"],
      ].concat(fin ? [["Soulever le levier du microrupteur pendant le tirage", "le moteur s'arrête, « Fin du ruban ! », 4 bips"]] : []).concat([
        ["Appui de 4 s", "« TOUT COUPE » : chauffe et moteur arrêtés"],
        ["Filament au pied à coulisse, à plusieurs endroits", "1,70 à 1,80 mm ; trop fin : ralentir ou baisser de 5 °C ; trop gros : buse percée trop large"]]);
      return { boitier: "meuble", lieu: "dans le boîtier de commande", plaqueL: 170, bornier: "Bornier d'alimentation (+24 V, +5 V, GND) Wago 221",
        autonome: ["Bloc secteur 24 V 5 A certifié + embase jack 5,5 × 2,5 mm, interrupteur et fusible 3,15 A temporisé", 42, "Mean Well GST120A24-P1M ✓ (RS 283-7427, CPC PW05249 : fiche 5,5 × 2,5 mm) ; 90 W suffisent (GST90A24-P1M)", "RS, Farnell, Conrad"],
        bilanAlim: ["Cartouche 24 V 40 W (38 à 47 W selon sa résistance) : 1,6 à 2 A pendant la montée en température, environ 40 % du temps une fois chaude.", "Moteur ≈ 0,1 A sous 24 V (0,5 A par phase), ventilateur ≈ 0,06 A, électronique ≈ 0,3 A sous 5 V : au plus ≈ 2,3 A → bloc de 5 A (large marge), fusible 3,15 A temporisé."],
        blocs, fils, runs, extra, w12: 0, code, biblio: ["Adafruit SSD1306", "Adafruit GFX Library", "Adafruit ADS1X15"], horsTotal: "machine complète, hors imprimante 3D", ruban: w,
        conception, montage, essais,
        implant: ["Plaque au fond du boîtier ; le relais et le module MOSFET du même côté que le bornier +24 V (fils de puissance courts).", "Driver TMC2209 avec son radiateur collé, trous d'aération en face (il tiédit).", "Écran et bouton rotatif en façade ; presse-étoupe pour les câbles de la cartouche, de la thermistance et du moteur."],
        chaine: () => [[{ t: "Prise 230 V\n(bloc secteur certifié)", c: "#8b5a2b" }, { t: "Bloc 24 V 5 A\njack 5,5 × 2,5", c: "#a61e4d" }, { t: "Interrupteur\n+ fusible 3,15 A T", c: "#a61e4d" }, { t: "+24 V : relais de sécurité\n→ MOSFET → cartouche", c: "#a61e4d" }, { t: "+24 V : driver TMC2209\n→ moteur ; ventilateur", c: "#a61e4d" }, { t: "Convertisseur 24 → 5 V\nESP32 → 3,3 V capteurs", c: "#f08c00" }]],
        alertes: ["Buse à 230 °C : ne pas la toucher ; ne jamais laisser la fileuse chauffer sans surveillance ; carreau de carrelage sous la buse, rien d'inflammable autour.", "PET chauffé : pièce aérée ; ne pas dépasser 260 °C (le PET se dégrade et fume). Uniquement des bouteilles PET (logo 1), propres et sèches, sans étiquette ni colle.", "Lame de cutter : changer de segment dès que la coupe tire ou s'effiloche ; doigts loin de la lame pendant le tirage."] };
    },
  };
  if (G.ELEC && !G.ELEC.some((x) => x.id === "e_fileuse_pet")) G.ELEC.push({ id: "e_fileuse_pet", titre: "Fileuse à bouteilles : filament 1,75 mm pour imprimante 3D fait avec des bouteilles PET", carte: "ESP32", niveau: "Confirmé", liens: [], p3d: "fileuse_pet", resume: "La machine complète qui transforme les bouteilles d'eau en filament : un coupe-bouteille fait une bande régulière, une buse chauffée la referme en filament de 1,75 mm, un moteur à réducteur l'enroule à vitesse constante. Écran et bouton rotatif (température, vitesse, compteur de mètres), chauffe 24 V régulée et surveillée (deux coupures en série), arrêt en fin de ruban. Les pièces à imprimer sont dessinées par l'appli à tes cotes.", materiel: [["Voir la réalisation clé en main", 1, 0]], cablage: [], biblio: [], code: CODE_FILEUSE, etapes: [] });

  const CODE_CAMERA = String.raw`// Caméra thermique : capteur MLX90640 (32 × 24 points, −40 à 300 °C), écran couleur 2,8" (ILI9341, 320 × 240),
// photos sur la carte microSD de l'écran (image BMP + températures CSV pour le tableur).
//@wifi// Niveau Wi-Fi : la même image en direct sur le téléphone (page http://camera-thermique.local), photos et
//@wifi// températures à télécharger, mode surveillance : notification sur le téléphone (appli ntfy) si un point dépasse le seuil.
// Écrit pour le paquet esp32 3.3.x (Arduino IDE), carte « ESP32 Dev Module ».
//
// Les 3 boutons :
//   PHOTO  → enregistre l'image et les températures sur la carte microSD (IMG_0001.bmp + IMG_0001.csv…)
//   FIGER  → fige l'image (pour la regarder ou la montrer) ; encore une fois : l'image repart
//   MODE   → appui court : palette suivante (fer, arc-en-ciel, gris) ; appui long : échelle automatique ou bloquée
//
// Mesure juste sur les surfaces mates (peau, bois, peinture, plastique, ruban isolant) ; sur un métal brillant
// (cuivre, alu, inox), la caméra voit surtout des reflets : coller un bout de ruban d'électricien noir et viser le ruban.

#include <Wire.h>
#include <SPI.h>
#include <SD.h>
#include <Adafruit_GFX.h>
#include <Adafruit_ILI9341.h>
#include <Adafruit_MLX90640.h>
#include <Preferences.h>
//@wifi#include <WiFi.h>
//@wifi#include <WebServer.h>
//@wifi#include <HTTPClient.h>

//@wificonst char* WIFI_NOM = "MaBox";            // ton Wi-Fi
//@wificonst char* WIFI_MDP = "motdepasse";
//@wificonst char* NTFY_SUJET = "camera-thermique-a1b2";   // sujet secret de l'appli ntfy (choisis-le long et unique)

// ---------- broches ----------
const int TFT_CS = 5, TFT_DC = 4, TFT_RST = 17;                    // écran : SCK 18, MOSI 23 (bus SPI de la carte)
const int SD_CS = 15, SD_SCK = 14, SD_MISO = 27, SD_MOSI = 13;     // lecteur microSD de l'écran, sur un 2e bus SPI
const int BOUTON_PHOTO = 25, BOUTON_FIGER = 26, BOUTON_MODE = 33;  // vers GND (résistances de tirage internes)

// ---------- réglages ----------
const int PALETTE_DEPART = 0;        // 0 : fer, 1 : arc-en-ciel, 2 : gris
const bool MIROIR = false;           // image inversée gauche-droite (true si la scène apparaît à l'envers)
const float ECART_MINI = 4.0;        // °C : écart mini de l'échelle automatique (sinon le bruit fait des couleurs vives)
const int IMAGES_PAR_S = 4;          // 2, 4 ou 8 images par seconde (8 : plus de bruit)
//@wificonst float SEUIL_ALERTE = 60.0;     // °C : surveillance : notification si un point dépasse ce seuil...
//@wificonst int DUREE_ALERTE_S = 10;       // ... pendant au moins ce temps (pas d'alerte pour une main ou un briquet qui passe)
//@wificonst int RAPPEL_MIN = 30;           // rappel tant que c'est chaud

Adafruit_ILI9341 tft(TFT_CS, TFT_DC, TFT_RST);
Adafruit_MLX90640 mlx;
SPIClass spiSD(HSPI);
Preferences memoire;
//@wifiWebServer web(80);

float trame[768];                   // températures (°C) : 24 lignes de 32 points
float tMin = 0, tMax = 0, tCentre = 0;
int iMax = 0, iMin = 0;             // position du point le plus chaud / le plus froid (0..767)
float echBas = 20, echHaut = 30;    // échelle des couleurs
bool fige = false, echelleAuto = true, sdOk = false, capteurOk = false;
int palette = 0, numPhoto = 1, erreurs = 0;
uint16_t couleurs[256];             // palette en couleurs de l'écran (RGB565)
uint8_t rvb[256][3];                // la même en rouge, vert, bleu (photos BMP)
String message = ""; unsigned long tMessage = 0; bool messageVu = false;
struct Bouton { int broche; bool bas; unsigned long t0; bool long_; };   // (avant toute fonction : Arduino IDE ajoute les prototypes en haut)
Bouton bPhoto = { BOUTON_PHOTO, false, 0, false }, bFiger = { BOUTON_FIGER, false, 0, false }, bMode = { BOUTON_MODE, false, 0, false };
//@wifibool alerte = false; unsigned long tAuDessus = 0, tSousSeuil = 0, tAlerte = 0;

// ---------- palettes : couleurs de référence (position 0..255, rouge, vert, bleu) ----------
const uint8_t PAL_N[3] = { 6, 7, 2 };
const uint8_t PAL[3][7][4] = {
  { { 0, 0, 0, 0 }, { 50, 32, 0, 140 }, { 105, 150, 0, 150 }, { 165, 230, 70, 10 }, { 215, 255, 180, 0 }, { 255, 255, 255, 230 } },   // fer
  { { 0, 0, 0, 140 }, { 40, 0, 0, 255 }, { 90, 0, 255, 255 }, { 130, 0, 255, 0 }, { 175, 255, 255, 0 }, { 220, 255, 0, 0 }, { 255, 150, 0, 0 } },   // arc-en-ciel
  { { 0, 0, 0, 0 }, { 255, 255, 255, 255 } } };   // gris
const char* NOMS_PAL[3] = { "fer", "arc-en-ciel", "gris" };
void faitPalette(int n) {
  for (int i = 0; i < 256; i++) {
    int k = 0; while (k < PAL_N[n] - 2 && i > PAL[n][k + 1][0]) k++;
    const uint8_t* a = PAL[n][k]; const uint8_t* b = PAL[n][k + 1];
    float f = b[0] > a[0] ? (float)(i - a[0]) / (b[0] - a[0]) : 0; f = constrain(f, 0.0, 1.0);
    for (int c = 0; c < 3; c++) rvb[i][c] = (uint8_t)(a[c + 1] + (b[c + 1] - a[c + 1]) * f + 0.5);
    couleurs[i] = ((rvb[i][0] & 0xF8) << 8) | ((rvb[i][1] & 0xFC) << 3) | (rvb[i][2] >> 3);
  }
}

// ---------- image : 32 × 24 points → 256 × 192 pixels, en lissant entre les points ----------
float tempA(float sx, float sy) {   // température lissée à la position (sx, sy) du capteur (colonnes 0..31, lignes 0..23)
  sx = constrain(sx, 0.0, 31.0); sy = constrain(sy, 0.0, 23.0);
  int x0 = (int)sx, y0 = (int)sy, x1 = min(x0 + 1, 31), y1 = min(y0 + 1, 23);
  float fx = sx - x0, fy = sy - y0;
  float a = trame[y0 * 32 + x0], b = trame[y0 * 32 + x1], c = trame[y1 * 32 + x0], d = trame[y1 * 32 + x1];
  return (a * (1 - fx) + b * fx) * (1 - fy) + (c * (1 - fx) + d * fx) * fy;
}
int indexCouleur(float t) { return constrain((int)((t - echBas) / (echHaut - echBas) * 255.0 + 0.5), 0, 255); }
float sxDe(int px) { float s = (px + 0.5) / 8.0 - 0.5; return MIROIR ? 31.0 - s : s; }   // pixel de l'image → colonne du capteur
float syDe(int py) { return (py + 0.5) / 8.0 - 0.5; }
int colonneEcran(int i) { int c = i % 32; return (MIROIR ? 31 - c : c) * 8 + 4; }       // point du capteur → pixel de l'écran
int ligneEcran(int i) { return (i / 32) * 8 + 4; }

void analyser() {   // mini, maxi, centre ; points aberrants remplacés par leurs voisins
  for (int i = 0; i < 768; i++) {
    float v = trame[i];
    if (!isfinite(v) || v < -60 || v > 400) { float s = 0; int n = 0; int c = i % 32, l = i / 32;
      for (int dl = -1; dl <= 1; dl++) for (int dc = -1; dc <= 1; dc++) { int cc = c + dc, ll = l + dl; if ((dc || dl) && cc >= 0 && cc < 32 && ll >= 0 && ll < 24) { float w = trame[ll * 32 + cc]; if (isfinite(w) && w > -60 && w < 400) { s += w; n++; } } }
      trame[i] = n ? s / n : 20; }
  }
  iMin = iMax = 0;
  for (int i = 1; i < 768; i++) { if (trame[i] > trame[iMax]) iMax = i; if (trame[i] < trame[iMin]) iMin = i; }
  tMax = trame[iMax]; tMin = trame[iMin];
  tCentre = (trame[11 * 32 + 15] + trame[11 * 32 + 16] + trame[12 * 32 + 15] + trame[12 * 32 + 16]) / 4.0;   // 4 points du milieu
  if (echelleAuto) {
    float bas = tMin, haut = tMax;
    if (haut - bas < ECART_MINI) { float m = (haut + bas) / 2; bas = m - ECART_MINI / 2; haut = m + ECART_MINI / 2; }
    echBas += (bas - echBas) * 0.5; echHaut += (haut - echHaut) * 0.5;   // l'échelle suit sans clignoter
    if (echHaut - echBas < ECART_MINI) echHaut = echBas + ECART_MINI;
  }
}

void texte(int x, int y, const String& s, uint16_t coul, int taille) { tft.setTextSize(taille); tft.setTextColor(coul, ILI9341_BLACK); tft.setCursor(x, y); tft.print(s); }
String deg(float t) { return String(t, 1) + " C"; }
String fr1(float v) { String s = String(v, 1); s.replace(".", ","); return s; }   // nombre à virgule pour le tableur
void dessinerImage() {
  static uint16_t ligne[256];
  tft.startWrite(); tft.setAddrWindow(0, 24, 256, 192);
  for (int py = 0; py < 192; py++) {
    float sy = syDe(py);
    for (int px = 0; px < 256; px++) ligne[px] = couleurs[indexCouleur(tempA(sxDe(px), sy))];
    tft.writePixels(ligne, 256);
  }
  tft.endWrite();
  // viseur au centre, repère du point le plus chaud
  tft.drawFastHLine(118, 120, 20, ILI9341_WHITE); tft.drawFastVLine(128, 110, 20, ILI9341_WHITE);
  int xm = colonneEcran(iMax), ym = 24 + ligneEcran(iMax);
  tft.drawCircle(xm, ym, 6, ILI9341_WHITE); tft.drawCircle(xm, ym, 7, ILI9341_BLACK);
}
void dessinerTextes() {
  if (!capteurOk) {   // pas de capteur : le dire, et comment vérifier
    texte(10, 100, "Capteur MLX90640 absent", ILI9341_RED, 2); texte(10, 130, "Verifier : SDA 21, SCL 22, VIN 3,3 V, GND", ILI9341_WHITE, 1);
    if (message.length() && millis() - tMessage < 3000) texte(10, 160, message + "      ", ILI9341_YELLOW, 2); else texte(10, 160, String(sdOk ? "Carte SD prete" : "Pas de carte SD") + "      ", ILI9341_LIGHTGREY, 2);
    return;
  }
  texte(0, 4, "Maxi " + deg(tMax) + "  ", ILI9341_RED, 2);
  texte(170, 8, "Mini " + deg(tMin) + "   ", ILI9341_CYAN, 1);
  texte(0, 220, "Centre " + deg(tCentre) + "  ", ILI9341_WHITE, 2);
  // échelle des couleurs à droite de l'image
  for (int y = 0; y < 150; y++) tft.drawFastHLine(268, 50 + y, 14, couleurs[255 - y * 255 / 149]);
  texte(262, 34, String(echHaut, 0) + " C ", ILI9341_WHITE, 1);
  texte(262, 206, String(echBas, 0) + " C ", ILI9341_WHITE, 1);
  texte(262, 24, echelleAuto ? "auto " : "fixe ", ILI9341_YELLOW, 1);
  texte(262, 228, String(NOMS_PAL[palette]).substring(0, 9) + "   ", ILI9341_LIGHTGREY, 1);
  String etat = fige ? "FIGE " : "     ";
  etat += sdOk ? "SD " : "   ";
//@wifi  etat += WiFi.status() == WL_CONNECTED ? "Wi-Fi" : "     ";
  texte(170, 220, etat + "   ", ILI9341_YELLOW, 1);
//@wifi  if (WiFi.status() == WL_CONNECTED) texte(170, 230, WiFi.localIP().toString() + "   ", ILI9341_LIGHTGREY, 1);
//@wifi  if (alerte) texte(170, 0, "ALERTE      ", ILI9341_RED, 1); else texte(170, 0, "            ", ILI9341_BLACK, 1);
  if (message.length() && millis() - tMessage < 3000) { texte(40, 110, message, ILI9341_YELLOW, 2); messageVu = true; }
  else if (messageVu) { messageVu = false; if (capteurOk) dessinerImage(); }   // efface le message (image figée : rien d'autre ne le recouvre)
}
void dire(const String& m) { message = m; tMessage = millis(); Serial.println(m); }

// ---------- photo : image BMP 256 × 192 (24 bits) + températures CSV ----------
void ecrit16(File& f, uint16_t v) { f.write((uint8_t)(v & 255)); f.write((uint8_t)(v >> 8)); }
void ecrit32(File& f, uint32_t v) { for (int i = 0; i < 4; i++) f.write((uint8_t)((v >> (8 * i)) & 255)); }
String nomPhoto(int n, const char* ext) { char b[24]; snprintf(b, sizeof b, "/IMG_%04d.%s", n, ext); return String(b); }
bool photo() {
  if (!sdOk) { dire("Pas de carte SD"); return false; }
  while (SD.exists(nomPhoto(numPhoto, "bmp")) && numPhoto < 9999) numPhoto++;
  File f = SD.open(nomPhoto(numPhoto, "bmp"), FILE_WRITE);
  if (!f) { dire("Carte SD pleine ?"); return false; }
  const uint32_t taille = 54 + 256 * 192 * 3;
  f.write('B'); f.write('M'); ecrit32(f, taille); ecrit32(f, 0); ecrit32(f, 54);
  ecrit32(f, 40); ecrit32(f, 256); ecrit32(f, 192); ecrit16(f, 1); ecrit16(f, 24); ecrit32(f, 0); ecrit32(f, 256 * 192 * 3); ecrit32(f, 2835); ecrit32(f, 2835); ecrit32(f, 0); ecrit32(f, 0);
  static uint8_t l[256 * 3];
  for (int py = 191; py >= 0; py--) {   // le BMP s'écrit de bas en haut
    float sy = syDe(py);
    for (int px = 0; px < 256; px++) { int k = indexCouleur(tempA(sxDe(px), sy)); l[px * 3] = rvb[k][2]; l[px * 3 + 1] = rvb[k][1]; l[px * 3 + 2] = rvb[k][0]; }
    f.write(l, sizeof l);
  }
  f.close();
  File c = SD.open(nomPhoto(numPhoto, "csv"), FILE_WRITE);
  if (c) {
    c.print("Camera thermique;photo;" + String(numPhoto) + "\nmaxi (C);" + fr1(tMax) + "\nmini (C);" + fr1(tMin) + "\ncentre (C);" + fr1(tCentre) + "\n\n");
    for (int l2 = 0; l2 < 24; l2++) { String s = ""; for (int k = 0; k < 32; k++) { s += fr1(trame[l2 * 32 + (MIROIR ? 31 - k : k)]); s += k < 31 ? ";" : "\n"; } c.print(s); }
    c.close();
  }
  dire("Photo " + String(numPhoto) + " enregistree");
  numPhoto++; memoire.putInt("photo", numPhoto);
  return true;
}

// ---------- boutons ----------
int lireBouton(Bouton& b) {   // 0 : rien, 1 : appui court (au relâcher), 2 : appui long (1 s, une seule fois)
  bool bas = digitalRead(b.broche) == LOW; unsigned long m = millis();
  if (bas && !b.bas) { b.bas = true; b.t0 = m; b.long_ = false; return 0; }
  if (bas && b.bas && !b.long_ && m - b.t0 >= 1000) { b.long_ = true; return 2; }
  if (!bas && b.bas) { b.bas = false; if (!b.long_ && m - b.t0 >= 30) return 1; }
  return 0;
}
void boutons() {
  if (lireBouton(bPhoto) == 1) photo();
  if (lireBouton(bFiger) == 1) { fige = !fige; dire(fige ? "Image figee" : "Image en direct"); }
  int m = lireBouton(bMode);
  if (m == 1) { palette = (palette + 1) % 3; faitPalette(palette); memoire.putInt("pal", palette); dire(String("Palette ") + NOMS_PAL[palette]); }
  if (m == 2) { echelleAuto = !echelleAuto; dire(echelleAuto ? "Echelle auto" : "Echelle bloquee"); }
}

//@<<wifi
// ---------- Wi-Fi : page en direct, températures, surveillance ----------
void ntfy(const String& titre, const String& msg) {
  if (WiFi.status() != WL_CONNECTED) return;
  HTTPClient h; h.begin((String("http://ntfy.sh/") + NTFY_SUJET).c_str());
  h.addHeader("Title", titre); h.addHeader("Tags", "fire");
  h.POST(msg); h.end();
}
void surveiller() {
  unsigned long m = millis();
  if (tMax > SEUIL_ALERTE) {
    tSousSeuil = 0;
    if (!tAuDessus) tAuDessus = m;
    if (!alerte && m - tAuDessus >= (unsigned long)DUREE_ALERTE_S * 1000UL) { alerte = true; tAlerte = m; ntfy("Camera thermique : point chaud", "Point a " + String(tMax, 1) + " C (seuil " + String(SEUIL_ALERTE, 0) + " C), centre de l'image " + String(tCentre, 1) + " C."); }
    else if (alerte && m - tAlerte >= (unsigned long)RAPPEL_MIN * 60000UL) { tAlerte = m; ntfy("Camera thermique : toujours chaud", "Point a " + String(tMax, 1) + " C depuis " + String((m - tAuDessus) / 60000UL) + " min."); }
  } else {
    tAuDessus = 0;
    if (alerte && tMax < SEUIL_ALERTE - 5) { if (!tSousSeuil) tSousSeuil = m; else if (m - tSousSeuil >= 60000UL) { alerte = false; tSousSeuil = 0; ntfy("Camera thermique : retour a la normale", "Maxi " + String(tMax, 1) + " C."); } }
    else tSousSeuil = 0;
  }
}
const char PAGE[] PROGMEM = R"PAGE(<!doctype html><html lang=fr><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>Caméra thermique</title>
<style>body{font-family:sans-serif;margin:0;padding:10px;background:#111;color:#eee;max-width:680px}canvas{width:100%;image-rendering:auto;border-radius:6px;touch-action:none}button{font-size:16px;padding:10px 12px;margin:4px 2px;border-radius:8px;border:0;background:#334;color:#fff}#t{font-size:20px}a{color:#9cf}</style>
<body><h2 style="margin:4px 0">Caméra thermique</h2><div id=t>…</div><canvas id=c width=320 height=240></canvas><div id=p style="min-height:22px"></div>
<button onclick="cmd('fige')">Figer / relancer</button><button onclick="cmd('palette')">Palette</button><button onclick="cmd('echelle')">Échelle auto / bloquée</button><button onclick="cmd('photo')">Photo sur la carte SD</button>
<p><a id=dl href=# onclick="this.href=document.getElementById('c').toDataURL('image/png');this.download='thermique.png'">Enregistrer l'image sur le téléphone</a> · <a href=/csv download=thermique.csv>Températures (tableur)</a></p>
<p style="font-size:13px;color:#aaa">Touche l'image : la température du point touché. Surveillance : notification au-dessus de <b id=s></b> °C.</p>
<script>
var P=[[[0,0,0,0],[50,32,0,140],[105,150,0,150],[165,230,70,10],[215,255,180,0],[255,255,255,230]],[[0,0,0,140],[40,0,0,255],[90,0,255,255],[130,0,255,0],[175,255,255,0],[220,255,0,0],[255,150,0,0]],[[0,0,0,0],[255,255,255,255]]];
var T=[],D={},c=document.getElementById('c'),x=c.getContext('2d'),im=x.createImageData(32,24),tmp=document.createElement('canvas');tmp.width=32;tmp.height=24;
function coul(p,i){var a=P[p],k=0;while(k<a.length-2&&i>a[k+1][0])k++;var u=a[k],v=a[k+1],f=v[0]>u[0]?(i-u[0])/(v[0]-u[0]):0;f=Math.max(0,Math.min(1,f));return[0,1,2].map(function(j){return Math.round(u[j+1]+(v[j+1]-u[j+1])*f)})}
function cmd(q){fetch('/'+q).then(function(){charge()})}
function charge(){fetch('/image').then(function(r){return r.text()}).then(function(t){var L=t.split('\n'),h=L[0].split(';');D={min:+h[0],max:+h[1],centre:+h[2],imax:+h[3],bas:+h[4],haut:+h[5],fige:h[6]=='1',pal:+h[7],seuil:+h[8],alerte:h[9]=='1',miroir:h[10]=='1'};T=L[1].split(',').map(Number);dessine()}).catch(function(){})}
function dessine(){for(var i=0;i<768;i++){var col=i%32,lig=(i/32)|0,cc=D.miroir?31-col:col,k=Math.max(0,Math.min(255,Math.round((T[i]-D.bas)/(D.haut-D.bas)*255))),q=coul(D.pal,k),o=(lig*32+cc)*4;im.data[o]=q[0];im.data[o+1]=q[1];im.data[o+2]=q[2];im.data[o+3]=255}
tmp.getContext('2d').putImageData(im,0,0);x.imageSmoothingEnabled=true;x.drawImage(tmp,0,0,320,240);
var mc=D.imax%32,ml=(D.imax/32)|0;if(D.miroir)mc=31-mc;x.strokeStyle='#fff';x.lineWidth=2;x.beginPath();x.arc(mc*10+5,ml*10+5,8,0,7);x.stroke();x.beginPath();x.moveTo(150,120);x.lineTo(170,120);x.moveTo(160,110);x.lineTo(160,130);x.stroke();
document.getElementById('t').innerHTML='Maxi <b style="color:#f66">'+D.max.toFixed(1)+' °C</b> · mini '+D.min.toFixed(1)+' · centre <b>'+D.centre.toFixed(1)+' °C</b>'+(D.fige?' · FIGÉE':'')+(D.alerte?' · <b style="color:#f44">ALERTE</b>':'');document.getElementById('s').textContent=D.seuil}
c.addEventListener('pointerdown',function(e){var r=c.getBoundingClientRect(),cc=Math.floor((e.clientX-r.left)/r.width*32),lig=Math.floor((e.clientY-r.top)/r.height*24);if(D.miroir)cc=31-cc;var v=T[lig*32+cc];if(v!=null)document.getElementById('p').textContent='Point touché : '+v.toFixed(1)+' °C'});
charge();setInterval(function(){if(!document.hidden)charge()},500);
</script></body></html>)PAGE";
void pageImage() {
  String s; s.reserve(5200);
  s = String(tMin, 1) + ";" + String(tMax, 1) + ";" + String(tCentre, 1) + ";" + String(iMax) + ";" + String(echBas, 1) + ";" + String(echHaut, 1) + ";" + String(fige ? 1 : 0) + ";" + String(palette) + ";" + String(SEUIL_ALERTE, 0) + ";" + String(alerte ? 1 : 0) + ";" + String(MIROIR ? 1 : 0) + "\n";
  for (int i = 0; i < 768; i++) { s += String(trame[i], 1); if (i < 767) s += ","; }
  web.send(200, "text/plain", s);
}
void pageCsv() {
  String s = "maxi (C);" + fr1(tMax) + "\nmini (C);" + fr1(tMin) + "\ncentre (C);" + fr1(tCentre) + "\n\n";
  for (int l = 0; l < 24; l++) for (int k = 0; k < 32; k++) { s += fr1(trame[l * 32 + (MIROIR ? 31 - k : k)]); s += k < 31 ? ";" : "\n"; }
  web.send(200, "text/csv", s);
}
//@wifi>>

void setup() {
  Serial.begin(115200);
  pinMode(BOUTON_PHOTO, INPUT_PULLUP); pinMode(BOUTON_FIGER, INPUT_PULLUP); pinMode(BOUTON_MODE, INPUT_PULLUP);
  memoire.begin("thermique", false);
  palette = constrain(memoire.getInt("pal", PALETTE_DEPART), 0, 2); numPhoto = max(1, memoire.getInt("photo", 1));
  faitPalette(palette);
  tft.begin(40000000); tft.setRotation(1); tft.fillScreen(ILI9341_BLACK);
  texte(10, 100, "Camera thermique", ILI9341_WHITE, 2);
  spiSD.begin(SD_SCK, SD_MISO, SD_MOSI, SD_CS);
  sdOk = SD.begin(SD_CS, spiSD, 20000000);
  Wire.begin(21, 22);
  capteurOk = mlx.begin(MLX90640_I2CADDR_DEFAULT, &Wire);
  if (!capteurOk) Serial.println("MLX90640 absent : verifier SDA 21, SCL 22, VIN 3,3 V, GND");
  else {
    mlx.setMode(MLX90640_CHESS); mlx.setResolution(MLX90640_ADC_18BIT);
    mlx.setRefreshRate(IMAGES_PAR_S >= 8 ? MLX90640_16_HZ : IMAGES_PAR_S >= 4 ? MLX90640_8_HZ : MLX90640_4_HZ);   // 2 demi-images par image
    Wire.setClock(1000000);   // 1 MHz : lecture rapide (fils courts)
  }
  Serial.println(sdOk ? "Carte SD prete" : "Pas de carte SD (photos impossibles)");
//@<<wifi
  WiFi.mode(WIFI_STA); WiFi.setAutoReconnect(true); WiFi.begin(WIFI_NOM, WIFI_MDP);   // sans attendre la box : la caméra marche aussi loin d'elle
  web.on("/", []() { web.send_P(200, "text/html", PAGE); });
  web.on("/image", pageImage);
  web.on("/csv", pageCsv);
  web.on("/fige", []() { fige = !fige; web.send(200, "text/plain", fige ? "fige" : "direct"); });
  web.on("/palette", []() { palette = (palette + 1) % 3; faitPalette(palette); memoire.putInt("pal", palette); web.send(200, "text/plain", NOMS_PAL[palette]); });
  web.on("/echelle", []() { echelleAuto = !echelleAuto; web.send(200, "text/plain", echelleAuto ? "auto" : "fixe"); });
  web.on("/photo", []() { bool ok = photo(); web.send(ok ? 200 : 503, "text/plain", ok ? "photo enregistree" : "pas de carte SD"); });
  web.begin();
//@wifi>>
  tft.fillScreen(ILI9341_BLACK);
}

void loop() {
  boutons();
//@wifi  web.handleClient();
  if (capteurOk && !fige) {
    if (mlx.getFrame(trame) == 0) { erreurs = 0; analyser(); dessinerImage(); }   // attend l'image suivante (≈ 1 / IMAGES_PAR_S s)
    else if (++erreurs > 10) { dire("Capteur : erreur de lecture"); erreurs = 0; }
//@wifi    surveiller();
  } else delay(20);
  dessinerTextes();
}
`;
  // =====================================================================================================
  // Caméra thermique (9.55) : capteur MLX90640 (32 × 24 points), écran couleur 2,8" ILI9341 avec lecteur microSD,
  // 3 boutons, batterie USB. Niveau Wi-Fi : image en direct sur le téléphone, surveillance (notification de point chaud).
  // Le programme est écrit une fois : les lignes « //@wifi » et le bloc « //@<<wifi … //@wifi>> » ne restent qu'au niveau Wi-Fi.
  Object.assign(LIB, {
    mlx90640: { w: 26, h: 18, nom: "Capteur thermique MLX90640 32 × 24 points sur carte (I2C 0x33, 3–5 V)", ref: "Adafruit 4407 ✓ (55° × 35°) ou 4469 (grand angle 110°) ; aussi Waveshare MLX90640-D55, Pimoroni", ou: "Mouser, Kubii, The Pi Hut, Gotronic", prix: 70, din: 0, ma5: 23 },
    tft28: { w: 86, h: 50, nom: "Écran couleur 2,8\" 320 × 240 ILI9341 (SPI) avec lecteur microSD au dos", ref: "module MSP2807 (2,8\" SPI ILI9341, lecteur microSD) ; la version tactile marche aussi (tactile non utilisé)", ou: "AZ-Delivery, Gotronic, Amazon", prix: 12, din: 0, ma5: 80 },
  });
  const camGarde = (c, wifi) => c.replace(/^\/\/@<<wifi\n([\s\S]*?)^\/\/@wifi>>\n/gm, wifi ? "$1" : "").replace(/^\/\/@wifi(.*\n)/gm, wifi ? "$1" : "");
  KITS.e_camera_thermique = {
    params: [
      { id: "niveau", label: "Niveau", type: "sel", def: "wifi", options: [["portable", "Portable — écran couleur, photos sur carte microSD, sur batterie USB"], ["wifi", "Wi-Fi — la même caméra + image en direct sur le téléphone, photos à télécharger, surveillance avec notification de point chaud"]] },
      { id: "angle", label: "Capteur", type: "sel", def: "55", options: [["55", "Angle normal 55° × 35° : détails à 1 ou 2 m (armoire électrique, moteur, radiateur)"], ["110", "Grand angle 110° × 75° : toute une pièce ou une façade, mais moins de détails"]] },
      { id: "alim", label: "Alimentation", type: "sel", def: "batterie", options: [["batterie", "Batterie USB 5 000 mAh (portable, ≈ 8 h)"], ["secteur", "Bloc USB 5 V branché (caméra fixe qui surveille)"]] },
    ],
    niveaux: [["portable", "Portable"], ["wifi", "Wi-Fi"]],
    compare: [["Image", "écran couleur 2,8\" : 32 × 24 points lissés, mini, maxi, centre, repère du point le plus chaud, 3 palettes", "idem + la même image en direct sur le téléphone (toucher un point donne sa température)"],
      ["Photos", "carte microSD : image (BMP) + températures (CSV pour le tableur)", "idem + téléchargement depuis le téléphone"],
      ["Surveillance", "—", "notification sur le téléphone si un point dépasse le seuil assez longtemps, rappel, retour à la normale ; « Mes appareils »"],
      ["Pour quoi faire", "repérer une borne qui chauffe, un moteur, un roulement, une fuite de chaleur, un radiateur à purger", "idem + garder un œil sur une armoire électrique ou une machine"]],
    evolution: "Même caméra : le niveau Wi-Fi ne demande que de téléverser l'autre programme (et d'avoir la box à portée).",
    build(p) {
      const wifi = p.niveau === "wifi", grand = p.angle === "110", blocs = [], fils = [], runs = [], extra = [];
      blocs.push({ id: "mcu", k: "esp32", side: "M", titre: "ESP32 DevKit", pins: [["VIN (5 V) ← batterie USB", "+5V"], ["GND", "GND"], ["3V3 (sortie)", "3V3"]] });
      blocs.push({ id: "mlx", k: "mlx90640", side: "L", titre: "Capteur MLX90640 (" + (grand ? "110°" : "55°") + ")", pins: [["VIN", "3V3"], ["GND", "GND"], ["SCL", null], ["SDA", null]] });
      fils.push({ a: "mlx.SCL", b: "mcu.GPIO 22", t: "I2C", lab: "1 MHz, fils courts" }, { a: "mlx.SDA", b: "mcu.GPIO 21", t: "I2C" });
      ["PHOTO", "FIGER", "MODE"].forEach((n, i) => { blocs.push({ id: "b" + i, k: "bouton", side: "L", titre: "Bouton " + n, pins: [["contact 1", null], ["contact 2", "GND"]] }); fils.push({ a: "b" + i + ".contact 1", b: "mcu.GPIO " + [25, 26, 33][i], t: "ON", lab: "pull-up interne" }); });
      blocs.push({ id: "tft", k: "tft28", side: "R", dehors: true, titre: "Écran 2,8\" ILI9341 + lecteur microSD", pins: [["VCC", "3V3"], ["GND", "GND"], ["CS", null], ["RESET", null], ["DC", null], ["SDI (MOSI)", null], ["SCK", null], ["LED (rétroéclairage)", "3V3"], ["SDO (MISO) : non branché", null], ["SD_CS", null], ["SD_MOSI", null], ["SD_MISO", null], ["SD_SCK", null]] });
      fils.push({ a: "tft.CS", b: "mcu.GPIO 5", t: "SPI" }, { a: "tft.RESET", b: "mcu.GPIO 17", t: "SPI" }, { a: "tft.DC", b: "mcu.GPIO 4", t: "SPI" }, { a: "tft.SDI (MOSI)", b: "mcu.GPIO 23", t: "SPI" }, { a: "tft.SCK", b: "mcu.GPIO 18", t: "SPI" },
        { a: "tft.SD_CS", b: "mcu.GPIO 15", t: "SPI", lab: "2e bus SPI" }, { a: "tft.SD_MOSI", b: "mcu.GPIO 13", t: "SPI" }, { a: "tft.SD_MISO", b: "mcu.GPIO 27", t: "SPI" }, { a: "tft.SD_SCK", b: "mcu.GPIO 14", t: "SPI" });
      runs.push({ a: "Capteur à l'avant du boîtier → carte", L: 0.12, ref: "4 fils Dupont courts (10 cm au plus) ou câble STEMMA QT", note: "Lu à 1 MHz : fils courts, loin du rétroéclairage. Rien devant le capteur (ni verre ni plastique : ils arrêtent l'infrarouge)." });
      runs.push({ a: "Écran en façade → carte", L: 0.15, ref: "13 fils Dupont femelle-femelle", note: "Écran et lecteur microSD sur deux bus SPI séparés : la carte SD ne gêne pas l'écran." });
      runs.push({ a: "Boutons PHOTO, FIGER, MODE", L: 0.15, ref: "fils 0,14 mm² (2 par bouton)", note: "Boutons sous le pouce, sur le côté ou au dos du boîtier." });
      extra.push(["Carte microSD 4 à 32 Go (FAT32)", 1, 5, "carte microSD", "magasins"], ["Boîtier ≈ 120 × 80 × 40 mm (écran en façade, fenêtre ouverte pour le capteur à l'avant)", 1, 8, "boîtier ABS ou imprimé", "Conrad, RS"]);
      const fov = grand ? [110, 75] : [55, 35], pt = (d) => [0, 1].map((k) => fr(2 * d * Math.tan(fov[k] * Math.PI / 360) / (k ? 24 : 32) * 100, 1));
      const code = camGarde(CODE_CAMERA, wifi);
      const conception = [
        "Capteur MLX90640 : 768 capteurs infrarouges (32 × 24), de −40 à 300 °C, ±2 °C entre 0 et 100 °C, 4 images par seconde. L'écran montre une image lissée de 256 × 192 pixels, le mini, le maxi, la température du centre (viseur) et un cercle autour du point le plus chaud.",
        `Angle ${fov[0]}° × ${fov[1]}° : à 1 m, chaque point du capteur couvre ≈ ${pt(1)[0]} × ${pt(1)[1]} cm ; à 3 m, ≈ ${pt(3)[0]} × ${pt(3)[1]} cm. Un objet plus petit que 2 ou 3 points est mal mesuré (moyenne avec le fond) : s'approcher.`,
        "Mesure réglée pour les surfaces mates (émissivité 0,95 : peau, bois, peinture, plastique, ruban isolant). Sur un métal brillant ou du verre, la caméra voit surtout des reflets : coller un bout de ruban d'électricien noir et viser le ruban.",
        "Photos sur la carte microSD : IMG_0001.bmp (l'image, s'ouvre partout) et IMG_0001.csv (les 768 températures, pour le tableur). Le numéro continue après un arrêt.",
        "Écran et lecteur microSD sur deux bus SPI séparés (le lecteur de ces écrans gêne parfois l'écran s'ils partagent le bus) ; capteur sur l'I2C à 1 MHz.",
        "Alimentation par une batterie USB du commerce : aucune batterie au lithium à charger soi-même.",
      ];
      if (wifi) conception.push("Wi-Fi : la page http://camera-thermique.local (ou l'adresse affichée en bas de l'écran) montre l'image en direct ; toucher l'image donne la température du point ; boutons figer, palette, photo, et téléchargement de l'image et des températures. Loin de la box, au bout de 3 min la caméra ouvre son propre réseau (Secours-camera-thermique) : page http://192.168.4.1.",
        "Surveillance : si un point dépasse le seuil assez longtemps (pas pour une main qui passe), notification sur le téléphone (appli ntfy), rappel tant que c'est chaud, message de retour à la normale. L'état part aussi vers « Mes appareils ».");
      const montage = [
        "Écran : VCC et LED au 3,3 V, GND, CS → 5, RESET → 17, DC → 4, SDI (MOSI) → 23, SCK → 18 ; SDO (MISO) reste libre. Lecteur microSD de l'écran : SD_CS → 15, SD_MOSI → 13, SD_MISO → 27, SD_SCK → 14.",
        "Capteur MLX90640 : VIN au 3,3 V, GND, SDA → 21, SCL → 22, avec des fils courts (10 cm au plus).",
        "Boutons PHOTO (25), FIGER (26) et MODE (33) : chacun entre sa broche et GND.",
        "Carte microSD formatée en FAT32 dans le lecteur de l'écran.",
        "Boîtier : écran en façade, capteur à l'avant dans l'axe, derrière une fenêtre OUVERTE (ni vitre ni plexiglas : ils arrêtent l'infrarouge) ; batterie USB fixée au dos (velcro).",
        "Bibliothèques (gestionnaire de bibliothèques) : Adafruit MLX90640, Adafruit ILI9341, Adafruit GFX Library. Téléverser, puis faire les essais.",
      ];
      const essais = [
        ["Démarrage", "« Camera thermique », puis l'image ; « SD » en bas à droite si la carte microSD est vue"],
        ["Viser sa main à 30 cm", "la main en jaune et blanc (palette fer), maxi ≈ 32 à 35 °C"],
        ["Viser un mur de la pièce", "mini ≈ température de la pièce (± 2 °C)"],
        ["Image à l'envers gauche-droite ?", "passer « Image inversée gauche-droite » à Oui (⚙️ Réglages du programme)"],
        ["Bouton PHOTO", "« Photo 1 enregistree » ; sur l'ordinateur : IMG_0001.bmp et IMG_0001.csv"],
        ["Bouton MODE (court, puis long)", "palette suivante ; puis « Echelle bloquee » (les couleurs ne bougent plus)"],
        ["Bouton FIGER", "« Image figee » : l'image ne bouge plus ; encore une fois : elle repart"],
      ];
      if (wifi) essais.push(["Page http://camera-thermique.local sur le téléphone (même Wi-Fi)", "l'image en direct ; toucher un point donne sa température"], ["Viser une tasse de thé (plus chaude que le seuil) plus de 10 s", "notification « point chaud » dans l'appli ntfy (abonné au sujet des alertes)"]);
      const autonome = p.alim === "secteur" ? ["Bloc secteur USB 5 V 2 A certifié + câble USB (caméra fixe)", 10, "chargeur USB 5 V 2 A", "magasins"] : ["Batterie USB 5 000 mAh (≈ 8 h) + câble USB court", 15, "batterie USB 5 000 mAh", "magasins"];
      return { boitier: "meuble", lieu: "dans le boîtier de la caméra", plaqueL: 100, autonome, bilanAlim: ["ESP32 ≈ 0,15 A" + (wifi ? " (Wi-Fi : jusqu'à 0,25 A)" : "") + ", écran ≈ 0,08 A, capteur 0,02 A : ≈ 1,3 W sous 5 V.", p.alim === "secteur" ? "Bloc USB 5 V branché : la caméra peut surveiller en continu." : "Une batterie USB de 5 000 mAh tient environ 8 h ; elle se recharge comme un téléphone."],
        blocs, fils, runs, extra, w12: 0, code, biblio: ["Adafruit MLX90640", "Adafruit ILI9341", "Adafruit GFX Library"], horsTotal: "", conception, montage, essais,
        implant: ["Carte ESP32 au fond du boîtier, écran en façade, capteur à l'avant avec sa fenêtre ouverte.", "Fils du capteur courts ; batterie USB au dos, câble court."],
        chaine: () => [[{ t: p.alim === "secteur" ? "Bloc USB 5 V\n(certifié)" : "Batterie USB\n5 000 mAh", c: "#f08c00" }, { t: "ESP32\n(régulateur 3,3 V)", c: "#1c7ed6" }, { t: "Écran, lecteur microSD,\ncapteur MLX90640 (3,3 V)", c: "#1c7ed6" }]],
        alertes: ["Ne pas viser le soleil ni un laser : le capteur peut être abîmé.", "Tableau électrique : regarder à distance, sans rien toucher ; ouvrir un tableau sous tension est réservé à une personne habilitée. Capot fermé, on voit la chaleur qui traverse le plastique (mesure moins précise).", "La caméra donne la température de la surface visée : une mesure ne remplace pas un contrôle par un professionnel."] };
    },
  };
  if (G.ELEC && !G.ELEC.some((x) => x.id === "e_camera_thermique")) G.ELEC.push({ id: "e_camera_thermique", titre: "Caméra thermique : écran couleur, photos, image en direct sur le téléphone (MLX90640)", carte: "ESP32", niveau: "Intermédiaire", liens: [], resume: "Une vraie petite caméra thermique : capteur infrarouge 32 × 24 points (−40 à 300 °C), écran couleur 2,8\", photos sur carte microSD (image + températures pour le tableur). Elle montre une borne qui chauffe dans une armoire électrique, un moteur ou un roulement fatigué, une fuite de chaleur autour d'une fenêtre, un radiateur à purger. Niveau Wi-Fi : la même image en direct sur le téléphone, et un mode surveillance qui prévient si un point dépasse un seuil.", materiel: [["Voir la réalisation clé en main", 1, 0]], cablage: [], biblio: [], code: camGarde(CODE_CAMERA, true), etapes: [] });

  const REGLAGES = {}, VERS_REGLAGES = {};
  // petit calcul des valeurs écrites dans les programmes (« 4UL * 3600000UL », « 7 * 60 + 30 », « (100.0 + 22.0) / 22.0 »), sans eval
  function evalNum(txt) {
    const t = String(txt).trim(); if (t === "true") return true; if (t === "false") return false;
    const toks = t.replace(/(\d)(?:UL|ul|LL|L|l|U|u|f|F)\b/g, "$1").match(/\d+\.?\d*(?:[eE][-+]?\d+)?|\.\d+|[-+*/()]/g);
    if (!toks || toks.join("") !== t.replace(/(\d)(?:UL|ul|LL|L|l|U|u|f|F)\b/g, "$1").replace(/\s+/g, "")) return null;
    let i = 0;
    const prim = () => { const x = toks[i++]; if (x === "(") { const v = somme(); i++; return v; } if (x === "-") return -prim(); if (x === "+") return prim(); return Number(x); };
    const prod = () => { let v = prim(); while (toks[i] === "*" || toks[i] === "/") { const o = toks[i++], w = prim(); v = o === "*" ? v * w : v / w; } return v; };
    const somme = () => { let v = prod(); while (toks[i] === "+" || toks[i] === "-") { const o = toks[i++], w = prod(); v = o === "+" ? v + w : v - w; } return v; };
    const v = somme(); return i === toks.length && isFinite(v) ? v : null;
  }
  // déclaration d'une constante (ou variable globale) dans un programme : type et valeur écrite
  const reDecl = (n) => new RegExp("(^|;[ \\t]*)((?:static[ \\t]+)?(?:const[ \\t]+)?(float|double|int|long|unsigned long|unsigned int|uint8_t|uint16_t|uint32_t|bool)[ \\t]+(?:[^;\\n]*?[, \\t])?" + n + "[ \\t]*=[ \\t]*)([^,;\\n]+)", "m");
  const decimales = (st) => { const x = String(st || 1); return x.includes(".") ? x.split(".")[1].length : 0; };
  function valeurC(type, v, d) {
    if (type === "bool") return String(v) === "true" ? "true" : "false";
    const x = Number(v) * (d.k || 1);
    if (/float|double/.test(type)) return x.toFixed(Math.max(1, d.k && d.k !== 1 && d.k !== -1 ? 0 : decimales(d.step)));
    return String(Math.round(x)) + (type === "unsigned long" ? "UL" : "");
  }
  function reglagesCode(id, p, B) {
    const K = KITS[id], L = K.params.filter((d) => d.auto); if (!L.length && !K.params.some((d) => d.prog)) return;
    B.auto = {};
    const codes = ["code", "code2"].filter((k) => B[k]), modifs = {};
    L.forEach((d) => {
      for (const k of codes) for (const n of d.c) {
        const m = B[k].match(reDecl(n)); if (!m) continue;
        const v0 = evalNum(m[4]); if (v0 == null) continue;
        if (B.auto[d.id] == null) B.auto[d.id] = d.type === "sel" ? String(v0) : Number((v0 / (d.k || 1)).toFixed(Math.max(decimales(d.step), 0) + 2)) / 1;
        if (p[d.id] != null) { B[k] = B[k].replace(reDecl(n), (all, a, b, type) => a + b + valeurC(type, p[d.id], d)); (modifs[k] = modifs[k] || new Set()).add(n); }
      }
      if (B.auto[d.id] != null && d.type !== "sel") { const f = Math.pow(10, decimales(d.step)); B.auto[d.id] = Math.round(B.auto[d.id] * f) / f; }
    });
    // commentaire de la ligne modifiée : plus de chiffres périmés
    codes.forEach((k) => { if (!modifs[k]) return; B[k] = B[k].split("\n").map((l) => [...modifs[k]].some((n) => reDecl(n).test(l)) && /\/\//.test(l) ? l.replace(/[ \t]*\/\/.*$/, "   // ⚙️ réglé dans l'appli (voir RÉGLAGES en tête)") : l).join("\n"); });
    // bloc RÉGLAGES en tête du programme : chaque réglage, sa valeur (la station météo a déjà le sien)
    const r = { K, p, B, code: B.code }, vis = progListe(r).filter((d) => d.grp !== GRP_APP && d.grp !== GRP_NET && d.id !== "sujet" && d.id !== "codeBle");
    codes.forEach((k, j) => {
      if (/\/\/ =+ RÉGLAGES =+/.test(B[k])) return;
      const ici = vis.filter((d) => d.auto ? d.c.some((n) => reDecl(n).test(B[k])) : (d.dans || "code") === k); if (!ici.length) return;
      const val = (d) => { const v = d.auto && p[d.id] == null ? B.auto[d.id] : p[d.id]; if (d.type === "sel") { const o = d.options.find((x) => String(x[0]) === String(v)); return o ? o[1] : String(v); } return String(v).replace(".", ",") + (d.unit ? " " + d.unit : ""); };
      const bloc = ["// ===================== RÉGLAGES (appli : ⚙️ Réglages du programme) =====================", ...ici.map((d) => "//   " + d.label + " → " + val(d) + (d.auto ? " (" + d.c.find((n) => reDecl(n).test(B[k])) + ")" : "")), "// " + "=".repeat(86)].join("\n");
      const Ls = B[k].split("\n"); let i = 0; while (i < Ls.length && /^\s*\/\//.test(Ls[i])) i++;
      Ls.splice(i, 0, bloc); B[k] = Ls.join("\n");
    });
  }
  // ---------- les réglages, montage par montage ----------
  // R(constante(s) du programme, libellé, unité, mini, maxi, pas, groupe, aide, options) ; k : la valeur du programme = valeur affichée × k
  const R = (c, label, unit, min, max, step, grp, aide, o) => Object.assign({ c: c.split("|"), label, unit, min, max, step, grp, aide }, o || {});
  const OUI = { type: "sel", options: [["true", "Oui"], ["false", "Non"]] }, MIN = { k: 60000 }, SEC = { k: 1000 }, HEURE = { k: 3600000 };
  const G_ETAL = "Étalonnage", G_DUR = "Durées", G_ALARM = "Alarmes", G_AFF = "Affichage et calculs";
  const PAGE = " Au niveau Confort / Pro : valeur de départ, aussi réglable ensuite sur la page web de l'appareil (la page l'emporte).";
  const page = (txt) => (r) => txt + (r.B.wifi ? PAGE : "");
  const BATT = (r) => " Pour une batterie " + (r.p.U === "24" || r.p.u === "24" ? "24 V" : "12 V") + (r.p.techno === "plomb" || r.p.bat === "pb" || r.p.bat === "agm" ? " au plomb." : " LiFePO4.");
  const PCT = "Batterie et charges";
  Object.assign(REGLAGES, {
    e_chauffe_eau_solaire: [
      R("DT_MARCHE|dtMarche", "Démarrage de la pompe : capteur plus chaud que le ballon de", "°C", 3, 20, 0.5, "Régulation", page("Écart qui lance la pompe (7 °C conseillé). Trop petit : marche / arrêt à répétition ; trop grand : chaleur perdue.")),
      R("DT_ARRET|dtArret", "Arrêt de la pompe sous un écart de", "°C", 1, 10, 0.5, "Régulation", page("La pompe s'arrête quand le capteur n'est plus assez chaud (3 °C conseillé, toujours sous l'écart de démarrage).")),
      R("MARCHE_MINI", "La pompe tourne au moins", "min", 0.5, 15, 0.5, "Régulation", "Évite les marches de quelques secondes quand un nuage passe.", MIN),
      R("T_CAPTEUR_MAX|tCapteurMax", "Stagnation : pompe bloquée au-dessus de", "°C (capteur)", 100, 150, 5, "Régulation", page("Capteur trop chaud (ballon déjà plein) : la pompe s'arrête pour protéger le glycol et les joints ; elle repart 20 °C plus bas.")),
      R("T_GEL", "Antigel par circulation sous", "°C", 1, 8, 0.5, "Régulation", "Seulement pour un circuit SANS glycol : la pompe fait passer un peu d'eau du ballon pour que le capteur ne gèle pas.", { si: (p) => p.glycol === "non" }),
      R("REFROIDISSEMENT_NUIT", "Vacances : refroidir la nuit un ballon trop chaud", "", 0, 0, 1, "Régulation", "Ballon au maximum : la pompe tourne la nuit pour évacuer un peu de chaleur par le capteur (évite la stagnation le lendemain).", OUI),
      R("consAppoint", "Appoint électrique : consigne", "°C", 40, 65, 1, "Appoint et anti-légionelle", page("La résistance chauffe jusqu'à cette température, en heures creuses, si le soleil n'a pas suffi.")),
      R("legio", "Anti-légionelle : une fois par semaine à", "°C", 60, 70, 1, "Appoint et anti-légionelle", page("Le ballon monte une fois par semaine à cette température (60 °C minimum), par le soleil si possible, sinon par l'appoint.")),
      R("OFFSET_CAPTEUR", "Correction de la sonde du capteur (câble)", "°C", -5, 5, 0.1, G_ETAL, "Erreur due à la longueur du câble (sonde PT1000 en 2 fils), calculée par l'appli et retirée de la mesure. À corriger si la mesure s'écarte d'un thermomètre de confiance."),
      R("DEBIT_LMIN", "Débit de la pompe à pleine vitesse", "L/min", 0.5, 10, 0.1, G_ETAL, "Sert à compter l'énergie récoltée (kWh). Mesure : temps pour remplir un seau au robinet de vidange."),
      R("IMP_PAR_L", "Débitmètre : impulsions par litre", "", 100, 1000, 1, G_ETAL, "YF-B5 ≈ 396. Étalonnage : faire passer 10 L mesurés, puis corriger d'après le volume affiché."),
    ],
    e_distributeur_croquettes: [
      R("PORTION_G|portion", "Portion par repas", "g", 3, 400, 1, "Repas", page("Calculée par l'appli d'après l'animal, son poids, son mode de vie, l'énergie des croquettes et le nombre de repas.")),
      R("PORTION_MAX_G", "Portion maxi par repas (sécurité)", "g", 10, 400, 5, "Repas", "Jamais plus d'un coup, même si un réglage est faux."),
      R("PORTION_BOUTON", "Portion du bouton « servir »", "g", 2, 100, 1, "Repas", "Ce que sert un appui sur le bouton."),
      R("CAL_BALANCE", "Balance : facteur d'étalonnage", "", 50, 5000, 1, G_ETAL, "Poser un poids connu (verre d'eau pesé à la balance de cuisine) et ajuster jusqu'à lire le bon poids."),
      R("DEMI_PERIODE_US", "Vitesse de la vis (plus grand = plus lent et plus fort)", "µs", 150, 1000, 10, "Moteur", "300 µs conseillé ; plus lent si la vis force ou cale."),
      R("TOURS_AVANT_RECUL", "Anti-bourrage : petit recul tous les", "tours", 0.5, 5, 0.5, "Moteur", "La vis recule un peu régulièrement pour décoincer les croquettes."),
      R("SENS_INVERSE", "La vis tourne à l'envers", "", 0, 0, 1, "Moteur", "Mettre « Oui » si les croquettes remontent au lieu de tomber.", OUI),
    ],
    e_arrosage: [
      R("SEUIL", "Arroser quand le sol est sous", "% d'humidité", 5, 90, 1, "Arrosage", "35 % convient à la plupart des potagers ; plus bas pour les plantes de rocaille."),
      R("ARROSAGE", "Durée d'un arrosage", "s", 2, 600, 1, "Arrosage", "Ensuite, le programme attend que l'eau diffuse avant de mesurer à nouveau.", SEC),
      R("PAUSE", "Attente après un arrosage", "min", 5, 240, 5, "Arrosage", "Le temps que l'eau descende jusqu'au capteur.", MIN),
      R("SOL_ASSEZ", "Pas d'arrosage si le sol est au-dessus de", "% d'humidité", 20, 100, 1, "Arrosage", "Les arrosages programmés sont sautés quand le sol est déjà humide."),
      R("SEC|SOL_SEC", "Capteur de sol : valeur brute à sec", "", 0, 4095, 1, G_ETAL, "Capteur à l'air libre : lire la valeur (moniteur série ou page web) et la reporter ici."),
      R("HUMIDE|SOL_HUMIDE", "Capteur de sol : valeur brute dans l'eau", "", 0, 4095, 1, G_ETAL, "Capteur dans un verre d'eau (sans mouiller l'électronique) : lire la valeur et la reporter ici."),
      R("IMP_PAR_L", "Débitmètre : impulsions par litre", "", 100, 1000, 1, G_ETAL, "YF-B5 ≈ 396 ; à corriger avec un seau de 10 L."),
    ],
    e_pompe_recup: [
      R("MARCHE_MAX", "Marche maxi d'affilée", "min", 1, 60, 1, "Pompe", "Au-delà, la pompe s'arrête et signale un défaut (fuite, tuyau percé ?).", MIN),
      R("PAUSE_MIN", "Pause mini entre deux démarrages", "min", 0.5, 30, 0.5, "Pompe", "Protège le moteur des démarrages à répétition.", MIN),
      R("AMORCAGE", "L'eau doit couler au bout de", "s", 5, 120, 5, "Pompe", "Sinon : pompe désamorcée, arrêt et défaut (elle ne tourne jamais à sec).", SEC),
      R("DEBIT_MIN", "Débit mini (en dessous : désamorcée ou tuyau bouché)", "L/min", 0.2, 10, 0.1, "Pompe", ""),
      R("FORCE", "Durée de la marche forcée", "min", 1, 60, 1, "Pompe", "", MIN),
      R("CAPTEUR_AU_PLEIN_MM", "Capteur de niveau : distance à l'eau, cuve pleine", "mm", 50, 600, 10, G_ETAL, "Distance entre le capteur et la surface quand la cuve déborde (zone morte du capteur ultrason : 250 mm)."),
      R("IMP_PAR_L", "Débitmètre : impulsions par litre", "", 100, 1000, 1, G_ETAL, "YF-S201 ≈ 450 ; YF-B5 ≈ 396. À corriger avec un seau de 10 L."),
    ],
    e_moniteur_batterie: [
      R("V_COUPE", "Couper les appareils sous", "V", 10, 30, 0.1, PCT, (r) => "Tension sous laquelle les appareils sont coupés (au bout de quelques secondes), pour protéger la batterie." + BATT(r)),
      R("V_REPRISE", "Les rallumer au-dessus de", "V", 10, 30, 0.1, PCT, "Toujours nettement au-dessus de la coupure : sinon, ça coupe et rallume en boucle."),
      R("V_SURPLUS_ON", "Charge de surplus : marche au-dessus de", "V", 12, 32, 0.1, PCT, "Batterie pleine et le soleil donne encore : on utilise le surplus."),
      R("V_SURPLUS_OFF", "Charge de surplus : arrêt sous", "V", 11, 31, 0.1, PCT, ""),
      R("CONFIRME", "Coupure confirmée au bout de", "s", 2, 120, 1, PCT, "La tension doit rester basse ce temps-là (un démarrage de moteur fait chuter la tension un instant).", SEC),
      R("ANTI_YOYO", "Surplus : pause mini entre deux marches", "min", 1, 60, 1, PCT, "", MIN),
      R("SOC_COUPE", "Couper les appareils sous", "% de charge", 5, 60, 1, PCT, (r) => "Pourcentage calculé en comptant ce qui entre et sort de la batterie." + BATT(r)),
      R("SOC_REPRISE", "Les rallumer au-dessus de", "% de charge", 10, 80, 1, PCT, ""),
      R("SOC_COUPE2", "Appareils non essentiels : coupés sous", "% de charge", 10, 80, 1, PCT, "Deuxième étage (Pro) : coupé plus tôt pour garder les essentiels plus longtemps."),
      R("SOC_REPRISE2", "Appareils non essentiels : rallumés au-dessus de", "% de charge", 15, 90, 1, PCT, ""),
      R("SOC_SURPLUS", "Charge de surplus : marche au-dessus de", "% de charge", 80, 100, 1, PCT, ""),
      R("SOC_SURPLUS_FIN", "Charge de surplus : arrêt sous", "% de charge", 60, 99, 1, PCT, ""),
      R("V_ALARME", "Alarme tension basse sous", "V", 10, 30, 0.1, PCT, (r) => "Sécurité en plus du pourcentage." + BATT(r)),
      R("V_PLEINE", "Fin de charge : tension au-dessus de", "V", 12, 30, 0.1, G_ETAL, "Avec un courant de charge sous le seuil ci-dessous, la batterie est déclarée pleine (100 %) : le compteur se recale."),
      R("I_FIN", "Fin de charge : courant sous", "A", 0.5, 10, 0.5, G_ETAL, ""),
      R("RENDEMENT", "Rendement de charge", "", 0.7, 1, 0.01, G_ETAL, "LiFePO4 : 0,98 ; plomb : 0,85."),
      R("CAL", "Correction de la mesure de tension", "", 0.8, 1.2, 0.001, G_ETAL, "Tension lue au multimètre ÷ tension affichée (mesurer une fois)."),
      R("SHUNT_OHM", "Shunt : résistance", "Ω", 0.0001, 0.01, 0.00001, G_ETAL, "Shunt 50 A / 75 mV : 0,0015 Ω. À ajuster si le courant affiché s'écarte d'une pince ampèremétrique."),
    ],
    e_porte_poulailler: [
      R("OUVRE_APRES", "Ouverture : minutes après le lever du soleil", "min", 0, 120, 5, "Horaires", ""),
      R("FERME_APRES", "Fermeture : minutes après le coucher du soleil", "min", 0, 120, 5, "Horaires", "Les poules rentrent seules au crépuscule ; 30 min laissent le temps aux retardataires."),
      R("OUVRE_PAS_AVANT", "Jamais d'ouverture avant", "h (7.5 = 7 h 30)", 4, 10, 0.25, "Horaires", "Protège des renards à l'aube en été.", { k: 60 }),
      R("JOUR_MINI", "Éclairage d'hiver : durée de jour visée", "h", 10, 16, 0.5, "Horaires", "La lumière complète les jours courts pour la ponte (14 h conseillé, pas plus).", { k: 60 }),
      R("SEUIL_JOUR", "Lumière : ouvrir au-dessus de", "valeur brute", 0, 1023, 5, "Lumière", "Lire la valeur au moniteur série (9600 bauds) le matin, au moment voulu."),
      R("SEUIL_NUIT", "Lumière : fermer sous", "valeur brute", 0, 1023, 5, "Lumière", "Toujours nettement sous le seuil d'ouverture."),
      R("CONFIRME", "Lumière stable pendant", "min", 1, 30, 1, "Lumière", "Évite d'ouvrir ou de fermer pour un nuage ou un phare de voiture.", MIN),
      R("SECURITE", "Sécurité moteur : coupé après", "s", 3, 60, 1, "Moteur", "Temps maxi d'une ouverture ou d'une fermeture (fin de course jamais atteinte = porte bloquée).", SEC),
    ],
    e_serre: [
      R("T_VENT_DEBUT", "Ventilation : démarre à", "°C", 15, 40, 0.5, "Ventilation", "Vitesse progressive : 30 % à cette température…"),
      R("T_VENT_PLEIN", "Ventilation : pleine vitesse à", "°C", 18, 45, 0.5, "Ventilation", "… 100 % à celle-ci."),
      R("HUM_VENT", "Ventiler aussi au-dessus de", "% d'humidité", 60, 100, 1, "Ventilation", "L'air trop humide favorise mildiou et botrytis."),
      R("T_BRUME", "Brumisation : au-dessus de", "°C", 20, 40, 0.5, "Brumisation", "Brumiser seulement s'il fait chaud ET sec.", { si: (p) => p.brume === "oui" }),
      R("HUM_BRUME", "Brumisation : et sous", "% d'humidité", 20, 80, 1, "Brumisation", "", { si: (p) => p.brume === "oui" }),
      R("BRUME_ON", "Durée d'une brumisation", "s", 2, 60, 1, "Brumisation", "Courtes impulsions : on rafraîchit sans détremper.", Object.assign({ si: (p) => p.brume === "oui" }, SEC)),
      R("BRUME_PAUSE", "Pause mini entre deux brumisations", "min", 1, 60, 1, "Brumisation", "", Object.assign({ si: (p) => p.brume === "oui" }, MIN)),
      R("T_GEL", "Hors-gel : marche sous", "°C", -5, 10, 0.5, "Hors-gel", "", { si: (p) => p.hg === "230" }),
      R("T_GEL_FIN", "Hors-gel : arrêt à", "°C", 0, 15, 0.5, "Hors-gel", "", { si: (p) => p.hg === "230" }),
      R("T_ALARME_HAUT", "Alarme surchauffe au-dessus de", "°C", 30, 55, 1, G_ALARM, "Buzzer (et téléphone aux niveaux Confort / Pro)."),
      R("T_ALARME_BAS", "Alarme gel sous", "°C", -10, 10, 0.5, G_ALARM, ""),
      R("SOL_ARROSE", "Goutte-à-goutte : arroser sous", "% d'humidité du sol", 10, 80, 1, "Arrosage", "Jamais quand il gèle."),
      R("SOL_STOP", "Goutte-à-goutte : arrêter au-dessus de", "% d'humidité du sol", 20, 95, 1, "Arrosage", ""),
      R("SOL_SEC", "Capteur de sol : valeur brute à sec", "", 0, 4095, 1, G_ETAL, "Capteur à l'air libre : lire la valeur sur la page web et la reporter ici."),
      R("SOL_HUMIDE", "Capteur de sol : valeur brute dans l'eau", "", 0, 4095, 1, G_ETAL, ""),
    ],
    e_ventil_cave: [
      R("T_MIN", "Jamais d'air qui ferait descendre la cave sous", "°C", -2, 10, 0.5, "Ventilation", "Protège les légumes du gel."),
      R("ECART", "L'air dehors doit être plus frais d'au moins", "°C", 0.5, 8, 0.5, "Ventilation", ""),
      R("HUM_MIN_DEHORS", "Pas de ventilation si l'air dehors est sous", "% d'humidité", 0, 90, 5, "Ventilation", "Air trop sec : les légumes se flétrissent."),
      R("DUREE_MAX", "Ventilation maxi d'affilée", "h", 0.5, 8, 0.5, G_DUR, "", HEURE),
      R("PAUSE", "Puis pause de", "min", 5, 180, 5, G_DUR, "", MIN),
      R("AERATION", "Air neuf au moins une fois tous les", "h", 6, 72, 1, G_DUR, "15 min d'air neuf (odeurs, éthylène), même si l'air dehors ne convient pas.", HEURE),
    ],
    e_fuite_eau: [
      R("SEUIL", "Sonde mouillée sous", "valeur brute", 500, 4000, 50, G_ETAL, "Sonde sèche ≈ 4095. Poser une sonde dans une assiette d'eau et vérifier qu'elle passe bien sous ce seuil."),
      R("DEBIT_CONTINU_MIN", "Alerte si l'eau coule sans arrêt depuis", "min", 10, 600, 10, "Fuites", "Robinet ou chasse d'eau qui coule, fuite après le compteur."),
      R("GROS_DEBIT_L", "Alerte au-delà de … litres d'un coup", "L", 20, 2000, 10, "Fuites", "Tuyau éclaté ou robinet oublié : l'eau est coupée."),
      R("IMP_PAR_L", "Débitmètre : impulsions par litre", "", 100, 1000, 1, G_ETAL, "À corriger avec un seau de 10 L."),
    ],
    e_alarme_gel: [
      R("T_CHAUFFE", "Câble chauffant : marche sous", "°C", 0, 10, 0.5, "Câble chauffant", ""),
      R("T_CHAUFFE_FIN", "Câble chauffant : arrêt au-dessus de", "°C", 1, 15, 0.5, "Câble chauffant", ""),
      R("T_ALERTE", "Alerte sous", "°C", -5, 5, 0.5, G_ALARM, "La sonde la plus froide décide."),
      R("RAPPEL", "Rappel toutes les", "h", 0.25, 12, 0.25, G_ALARM, "Tant que le risque dure.", HEURE),
    ],
    e_congelateur: [
      R("T_ALERTE", "Alerte au-dessus de", "°C", -25, 15, 0.5, G_ALARM, "Congélateur : -12 °C ; réfrigérateur : 8 °C."),
      R("DUREE", "… pendant plus de", "min", 5, 180, 5, G_ALARM, "Laisse passer un dégivrage ou une porte ouverte un moment.", MIN),
      R("PORTE_MAX", "Alerte porte ouverte plus de", "min", 0.5, 15, 0.5, G_ALARM, "", MIN),
    ],
    e_alarme_fosse: [
      R("CONFIRME", "Niveau confirmé au bout de", "s", 1, 60, 1, G_ALARM, "Évite les fausses alertes dues aux vagues et remous.", SEC),
      R("RAPPEL", "Rappel toutes les", "min", 5, 240, 5, G_ALARM, "Tant que le niveau reste haut.", MIN),
      R("I_MARCHE", "Pompe en marche au-dessus de", "A", 0.1, 20, 0.1, "Pompe", "Environ 30 % du courant normal de la pompe."),
      R("MARCHE_MAX", "Alerte si la pompe tourne plus de", "min", 1, 60, 1, "Pompe", "Clapet anti-retour, roue usée, débit insuffisant.", MIN),
      R("DEMARRAGES_MAX_H", "Alerte au-delà de … démarrages par heure", "", 2, 60, 1, "Pompe", "Flotteur de la pompe déréglé ou clapet qui fuit."),
      R("A_PAR_V", "Pince ampèremétrique : ampères par volt", "", 5, 100, 1, G_ETAL, "SCT-013-030 : 30."),
    ],
    e_linky: [
      R("SEUIL_VA", "Couper la charge pilotée au-dessus de", "VA", 1000, 15000, 100, "Charge pilotée", "Calculé d'après la puissance souscrite : la charge s'efface avant que le disjoncteur ne saute."),
      R("REPRISE_VA", "La rallumer sous", "VA", 500, 14000, 100, "Charge pilotée", ""),
    ],
    e_prise_energie: [
      R("SEUIL_VEILLE", "Appareil en veille sous", "W", 0.5, 50, 0.5, "Mesures", "Sert à compter le temps et le coût de la veille."),
      R("W_ALERTE", "Alerte surconsommation au-dessus de", "W", 10, 4000, 10, "Mesures", "Pendant 10 min d'affilée."),
      R("PRIX_KWH", "Prix du kWh", "€", 0.05, 1, 0.001, G_AFF, ""),
    ],
    e_recharge_surplus: [
      R("A_CHARGE_MIN", "La batterie doit encore se charger d'au moins", "A", 0, 20, 0.5, "Recharge", "Preuve que le soleil donne plus que ce qui est consommé."),
      R("A_DECHARGE_MAX", "Arrêt si la batterie se décharge de plus de", "A", 1, 50, 0.5, "Recharge", "Nuage, gros appareil : la recharge des outils s'arrête.", { k: -1 }),
      R("H_DEBUT", "Plage horaire : de", "h", 0, 23, 1, "Recharge", ""),
      R("H_FIN", "Plage horaire : jusqu'à", "h", 1, 24, 1, "Recharge", ""),
    ],
    e_pompe_fil_soleil: [
      R("V_DEPART", "Démarrage de la pompe au-dessus de", "V (panneau)", 8, 25, 0.5, "Pompe", "Sous cette tension : pas assez de soleil, la pompe reste arrêtée."),
      R("PWM_MIN", "Vitesse mini (sous : arrêt)", "sur 255", 0, 200, 5, "Pompe", "En dessous, la pompe cale : autant l'arrêter."),
      R("CAL", "Correction de la mesure de tension", "", 0.8, 1.2, 0.001, G_ETAL, "Tension lue au multimètre ÷ tension affichée."),
    ],
    e_tracker: [
      R("ECART", "Tolérance de déséquilibre des deux capteurs", "valeur brute", 5, 1000, 5, "Suivi", "Plus grand : moins de mouvements, suivi moins précis."),
      R("SEUIL_NUIT", "Nuit sous", "valeur brute", 10, 2000, 10, "Suivi", "Les deux capteurs sous ce seuil : nuit (ou ciel très couvert), retour vers l'est."),
      R("PERIODE", "Correction toutes les", "s", 10, 600, 10, "Suivi", "Le soleil bouge de 0,25° par minute.", SEC),
      R("IMPULSION", "Durée d'un petit mouvement", "ms", 50, 3000, 10, "Moteur", ""),
      R("RETOUR_MAX", "Temps maxi d'un retour complet", "s", 10, 300, 5, "Moteur", "Sécurité si une fin de course ne répond pas.", SEC),
      R("T_PLAT", "Temps de course pour mettre à plat", "s", 1, 120, 0.5, "Moteur", "Depuis la butée est ; à chronométrer.", SEC),
    ],
    e_production_solaire: [
      R("PRIX_KWH", "Prix du kWh au réseau", "€", 0.05, 1, 0.001, G_AFF, "Pour les économies affichées."),
      R("SHUNT_OHM", "Shunt : résistance", "Ω", 0.0001, 0.01, 0.00001, G_ETAL, "Shunt 50 A / 75 mV : 0,0015 Ω. À ajuster d'après une pince ampèremétrique."),
    ],
    e_poulailler_securite: [
      R("HEURES_LUMIERE", "Durée de jour visée", "h", 10, 16, 0.5, "Éclairage d'hiver", "14 h conseillé pour la ponte, pas plus."),
      R("LEVER_HIVER", "Lever du soleil en hiver (environ)", "h (8.5 = 8 h 30)", 6, 10, 0.25, "Éclairage d'hiver", "La lumière s'allume avant pour compléter la journée.", { k: 60 }),
      R("AUBE", "Allumage progressif sur", "min", 0, 60, 5, "Éclairage d'hiver", "Pas de réveil brutal."),
      R("SIRENE", "Durée de la sirène", "s", 5, 120, 5, "Anti-prédateurs", "", SEC),
      R("T_GEL", "Abreuvoir : chauffe sous", "°C", 0, 8, 0.5, "Abreuvoir", ""),
      R("T_FIN", "Abreuvoir : arrêt au-dessus de", "°C", 2, 12, 0.5, "Abreuvoir", ""),
    ],
    e_ruche: [
      R("ESSAIM_KG", "Alerte essaimage : perte brutale de plus de", "kg", 0.3, 5, 0.1, "Mesures et alertes", "Un essaim emporte 1,5 à 3 kg d'abeilles."),
      R("ECHELLE", "Balance : échelle", "", 1000, 100000, 1, G_ETAL, "Poser un poids connu, lire la valeur au moniteur série et corriger (voir les étapes)."),
      R("ZERO", "Balance : valeur à vide", "", -10000000, 10000000, 1, G_ETAL, "Valeur lue plateau vide, au calibrage."),
    ],
    e_pluviometre: [
      R("MM_PAR_BASCULE", "Pluie par bascule de l'auget", "mm", 0.1, 1, 0.0001, G_ETAL, "Pluviomètres du commerce : 0,2794. Étalonnage : verser lentement 100 mL et compter les bascules (voir les étapes)."),
    ],
    e_niveau_cuve: [
      R("VIDE_HAUT", "Capteur : distance à l'eau quand la cuve est pleine", "cm", 20, 100, 1, G_ETAL, "Zone morte du capteur ultrason : 20 cm au moins."),
    ],
    e_thermo_alambic: [
      R("T_CHAUFFE", "Ouvrir l'eau et baisser la chauffe à", "°C (vapeur)", 50, 85, 1, "Phases", ""),
      R("T_FIN", "Arrêter la chauffe à", "°C (vapeur)", 94, 100, 0.5, "Phases", ""),
      R("T_EAU_MAX", "Alarme eau du condenseur trop chaude au-dessus de", "°C", 25, 70, 1, G_ALARM, "Condenseur saturé : augmenter le débit d'eau."),
    ],
    e_thermo_fumoir: [
      R("MIN_C", "Alarme : trop froid sous", "°C", 0, 200, 1, G_ALARM, "Fumage à chaud : 90 °C ; à froid : 20 °C."),
      R("MAX_C", "Alarme : trop chaud au-dessus de", "°C", 10, 250, 1, G_ALARM, "Fumage à chaud : 120 °C ; à froid : 30 °C."),
    ],
    e_escalier: [
      R("DUREE", "Reste allumé après le dernier passage", "s", 5, 300, 5, "Éclairage", "", SEC),
    ],
    e_veilleuse_pir: [
      R("SEUIL_NUIT", "Nuit sous", "valeur brute", 0, 1023, 5, "Éclairage", "Lire la valeur au moniteur série (9600 bauds) à la tombée du jour."),
      R("DUREE", "Reste allumé après le dernier mouvement", "s", 5, 600, 5, "Éclairage", "", SEC),
      R("LUMI_MAX", "Luminosité maxi", "sur 255", 10, 255, 5, "Éclairage", ""),
    ],
    e_compost: [
      R("T_HYGIENE", "Hygiénisation au-dessus de", "°C", 45, 70, 1, "Seuils", "Graines d'herbes et germes détruits (3 jours conseillés)."),
      R("T_TROP", "Trop chaud au-dessus de", "°C", 60, 85, 1, "Seuils", "Les micro-organismes meurent : retourner ou arroser."),
      R("MESURE", "Une mesure toutes les", "min", 1, 60, 1, "Seuils", "", MIN),
    ],
    e_humidite_bois: [
      R("CORR", "Correction de la mesure", "%", -10, 10, 0.5, G_ETAL, "Écart avec un humidimètre du commerce, sur le même morceau de bois."),
    ],
    e_compteur_pluie: [
      R("IMP_PAR_L", "Débitmètre : impulsions par litre", "", 100, 1000, 1, G_ETAL, "YF-S201 ≈ 450 ; YF-B5 ≈ 660. À corriger avec un seau de 10 L."),
    ],
    e_arrosage_meteo: [
      R("HEURE", "Départ de l'arrosage : heure", "h", 0, 23, 1, "Arrosage", "Tôt le matin : moins d'évaporation."),
      R("MINUTE", "Départ de l'arrosage : minutes", "min", 0, 59, 5, "Arrosage", ""),
      R("BESOIN_20C", "Besoin des plantes à 20 °C", "mm par jour", 0.5, 8, 0.1, "Arrosage", "+ 0,25 mm par degré au-dessus ; la pluie mesurée est déduite."),
      R("MAX_MIN", "Durée maxi d'un arrosage", "min", 5, 240, 5, "Arrosage", ""),
    ],
    e_abri_solaire: [
      R("V_COUPE", "Tout s'éteint sous", "V", 10, 14, 0.1, "Batterie", (r) => "Protège la batterie." + BATT(r)),
      R("V_REPRISE", "Rallumage au-dessus de", "V", 10.5, 14.5, 0.1, "Batterie", ""),
      R("V_ECO", "Lumières à mi-puissance sous", "V", 10.5, 14, 0.1, "Batterie", ""),
      R("SEUIL_NUIT", "Nuit sous", "valeur brute", 0, 1023, 5, "Éclairage", "Lire la valeur au moniteur série à la tombée du jour."),
      R("DUREE_PIR", "Lumière après le dernier mouvement", "min", 0.5, 30, 0.5, "Éclairage", "", MIN),
      R("DUREE_BOUTON", "Lumière intérieure (bouton)", "min", 1, 120, 1, "Éclairage", "", MIN),
      R("DUREE_EXT", "Applique allumée après la tombée de la nuit", "h", 0, 8, 0.5, "Éclairage", "Ensuite, seulement sur mouvement.", HEURE),
      R("LUMI_INT", "Luminosité intérieure", "sur 255", 10, 255, 5, "Éclairage", ""),
      R("LUMI_EXT", "Luminosité de l'applique", "sur 255", 10, 255, 5, "Éclairage", ""),
      R("CAL", "Correction de la mesure de tension", "", 0.8, 1.2, 0.001, G_ETAL, "Tension lue au multimètre ÷ tension affichée."),
    ],
    e_ruche_lora: [
      R("ESSAIM_KG", "Alerte essaimage : perte brutale de plus de", "kg", 0.3, 5, 0.1, "Mesures et alertes", "Un essaim emporte 1,5 à 3 kg d'abeilles."),
      R("BATT_MIN", "Alerte batterie de la ruche sous", "V", 3, 3.8, 0.05, "Mesures et alertes", ""),
      R("ECHELLE", "Balance : échelle", "", 1000, 100000, 1, G_ETAL, "Poser un poids connu, lire la valeur au moniteur série et corriger (voir les étapes)."),
      R("ZERO", "Balance : valeur à vide", "", -10000000, 10000000, 1, G_ETAL, ""),
    ],
    e_aspiration: [
      R("SEUIL_A", "Un outil tourne au-dessus de", "A", 0.1, 10, 0.1, "Aspiration", page("Un outil à vide tire déjà 1 à 3 A.")),
      R("RETARD_DEMARRAGE_MS", "L'aspirateur démarre … après l'outil", "s", 0, 5, 0.1, "Aspiration", "Évite que les deux moteurs démarrent en même temps (disjoncteur).", SEC),
      R("TEMPO_ARRET_MS", "L'aspirateur tourne encore après l'outil", "s", 0, 60, 0.5, "Aspiration", page("Le temps d'aspirer les copeaux restés dans le tuyau."), SEC),
      R("FORCE_MS", "Durée de la marche forcée", "min", 1, 120, 1, "Aspiration", "", MIN),
      R("HEURES_FILTRE", "Rappel « vider le bac, nettoyer le filtre » toutes les", "h d'aspiration", 1, 100, 1, "Aspiration", page("")),
      R("A_PAR_VOLT", "Pinces ampèremétriques : ampères par volt", "", 5, 100, 1, G_ETAL, "SCT-013-030 : 30."),
      R("VANNE_OUVERTE_US", "Vannes : position ouverte du servo", "µs", 500, 2500, 10, G_ETAL, "Entre 1000 et 2000 µs selon la vanne."),
      R("VANNE_FERMEE_US", "Vannes : position fermée du servo", "µs", 500, 2500, 10, G_ETAL, ""),
    ],
    e_fermentation: [
      R("CONSIGNE", "Consigne", "°C", 5, 35, 0.5, "Température", "Valeur de départ ; les boutons du boîtier la changent ensuite (gardée en mémoire)."),
      R("C1", "Consigne de la phase 1", "°C", 5, 35, 0.5, "Température", page("Fermentation principale.")),
      R("JOURS1", "Durée de la phase 1", "jours", 1, 60, 1, "Température", page("")),
      R("C2", "Consigne de la phase 2", "°C", 0, 35, 0.5, "Température", page("Garde, clarification.")),
      R("HYST", "Écart avant de relancer", "°C", 0.1, 3, 0.1, "Température", "La chauffe repart sous la consigne moins cet écart."),
      R("ECART_ALERTE", "Alerte si la cuve s'écarte de la consigne de plus de", "°C", 0.5, 10, 0.5, G_ALARM, ""),
      R("T_SECU", "Sécurité : chauffe coupée au-dessus de", "°C", 25, 45, 0.5, G_ALARM, ""),
      R("ANTI_COURT_CYCLE_MS", "Compresseur : pause mini entre arrêt et redémarrage", "min", 1, 30, 1, "Température", "Protège le compresseur du réfrigérateur.", MIN),
    ],
    e_compte_tours: [
      R("D_MIN", "Diamètre au potentiomètre : mini", "mm", 5, 200, 5, "Affichage", ""),
      R("D_MAX", "Diamètre au potentiomètre : maxi", "mm", 50, 1000, 10, "Affichage", ""),
    ],
    e_chatiere: [
      R("cfSoir", "Couvre-feu : sortie interdite à partir de", "h (20.5 = 20 h 30)", 0, 23.75, 0.25, "Couvre-feu", page(""), { k: 60 }),
      R("cfMatin", "Couvre-feu : jusqu'à", "h (7.5 = 7 h 30)", 0, 23.75, 0.25, "Couvre-feu", page(""), { k: 60 }),
      R("H_SOIR", "Couvre-feu : début (heure)", "h", 0, 23, 1, "Couvre-feu", ""),
      R("M_SOIR", "Couvre-feu : début (minutes)", "min", 0, 59, 5, "Couvre-feu", ""),
      R("H_MATIN", "Couvre-feu : fin (heure)", "h", 0, 23, 1, "Couvre-feu", ""),
      R("M_MATIN", "Couvre-feu : fin (minutes)", "min", 0, 59, 5, "Couvre-feu", ""),
      R("ANGLE_OUVERT", "Servo : position ouverte", "°", 0, 180, 1, G_ETAL, "Ajuster pour que le pion libère bien le battant."),
      R("ANGLE_FERME", "Servo : position fermée", "°", 0, 180, 1, G_ETAL, "Le pion doit bloquer franchement le battant."),
      R("US_OUVERT", "Servos : position ouverte", "µs", 500, 2500, 10, G_ETAL, "Entre 1000 et 2000 µs selon le servo : ajuster pour que le pion libère bien le battant."),
      R("US_FERME", "Servos : position fermée", "µs", 500, 2500, 10, G_ETAL, "Le pion doit bloquer franchement le battant."),
    ],
    e_lampe_solaire: [
      R("SEUIL_NUIT", "Nuit sous", "valeur brute", 0, 1023, 5, "Éclairage", "Lire la valeur au moniteur série à la tombée du jour."),
      R("SEUIL_JOUR", "Jour au-dessus de", "valeur brute", 0, 1023, 5, "Éclairage", ""),
      R("DUREE_MS", "Pleine puissance après un mouvement", "s", 5, 600, 5, "Éclairage", "", SEC),
      R("VEILLE_H", "Durée de la veilleuse en début de nuit", "h", 0, 12, 0.5, "Éclairage", ""),
      R("NOTIF_PASSAGE", "Notification à chaque passage la nuit", "", 0, 0, 1, "Éclairage", "", Object.assign({ si: (p) => p.niveau !== "base" }, OUI)),
      R("V_ECO", "Économie (lumière réduite) sous", "V", 10.5, 14, 0.1, "Batterie", (r) => "" + BATT(r).trim()),
      R("V_COUPE", "Coupure sous", "V", 10, 14, 0.1, "Batterie", ""),
      R("V_REPRISE", "Reprise au-dessus de", "V", 10.5, 14.5, 0.1, "Batterie", ""),
      R("CAL", "Correction de la mesure de tension", "", 0.8, 1.2, 0.001, G_ETAL, "Tension lue au multimètre ÷ tension affichée."),
    ],
    e_radar_vitesse: [
      R("V_MIN", "Ignorer en dessous de", "km/h", 1, 30, 1, "Radar", "Piétons, feuillage, chats."),
      R("HZ_PAR_KMH", "Radar : hertz par km/h", "", 10, 100, 0.1, G_ETAL, "CDM324 à 24,125 GHz : 44,7. À corriger d'après une voiture roulant à vitesse connue."),
    ],
    e_boite_lettres: [
      R("V_RECHARGE", "Accu à recharger sous", "V", 3, 3.8, 0.05, "Accu", ""),
      R("VBAT_K", "Correction de la mesure de l'accu", "", 1, 3, 0.01, G_ETAL, "Pont 100 k / 100 k : 2. Ajuster pour lire la même tension qu'au multimètre."),
    ],
    e_air_atelier: [
      R("SEUIL_ON|seuilPM", "Poussières : démarrage au-dessus de", "µg/m³ (PM2,5)", 5, 200, 1, "Purificateur", page("Repère OMS : 15 en moyenne sur 24 h.")),
      R("SEUIL_OFF|SEUIL_PM_OFF", "Poussières : air redevenu propre sous", "µg/m³", 1, 100, 1, "Purificateur", ""),
      R("seuilCO2", "CO2 : démarrage au-dessus de", "ppm", 600, 5000, 50, "Purificateur", page("1 200 ppm : air confiné.")),
      R("SEUIL_CO2_OFF", "CO2 : arrêt sous", "ppm", 400, 4000, 50, "Purificateur", ""),
      R("APRES_MS", "Marche encore après le retour à la normale", "min", 0, 60, 1, "Purificateur", "", MIN),
      R("FORCE_MS", "Durée de la marche forcée", "min", 5, 120, 5, "Purificateur", "", MIN),
    ],
    e_garage: [
      R("OUVERTE_MIN", "Alerte si la porte reste ouverte plus de", "min", 1, 240, 1, G_ALARM, ""),
    ],
    e_journal_portes: [
      R("CONTACT_NF", "Contacts filaires", "", 0, 0, 1, "Portes", "NF : le contact est fermé quand la porte est fermée (contacts d'alarme courants, MC-38). Si l'appli voit les portes à l'envers, choisir NO.", { type: "sel", options: [["true", "NF : fermé quand la porte est fermée (le plus courant)"], ["false", "NO : ouvert quand la porte est fermée"]] }),
      R("ANTI_REBOND_MS", "Un changement compte s'il dure au moins", "ms", 20, 2000, 10, "Portes", "Une porte qui vibre (courant d'air) ne note pas des dizaines d'événements ; 80 ms suffit pour les contacts magnétiques."),
      R("OUVERTE_LONGUE_MIN", "Noter « restée ouverte » au bout de", "min, 0 = jamais", 0, 1440, 1, "Portes", "Une ligne de plus dans le journal quand une porte reste ouverte trop longtemps (porte de congélateur, de local technique…)."),
      R("CAPACITE", "Événements gardés dans la base", "", 200, 10000, 100, "Mémoire", "Au-delà, les plus anciens sont remplacés : l'appli garde ce qu'elle a déjà téléchargé. 12 octets par événement : 10 000 tiennent dans tous les schémas de partition."),
      R("NOTIF_OUVERTURE", "Notification à chaque ouverture d'une porte", "", 0, 0, 1, "Notifications", "Sur le téléphone (appli ntfy), avec le nom de la porte et l'heure.", OUI),
      R("NOTIF_FERMETURE", "Notification à chaque fermeture", "", 0, 0, 1, "Notifications", "Utile pour une porte qui ne doit pas rester ouverte (congélateur, portail) ; sinon, la notification « restée ouverte » suffit.", OUI),
      R("NOTIF_PAUSE_S", "Par porte, une notification d'ouverture au plus toutes les", "s", 0, 3600, 10, "Notifications", "Une porte qui bat (courant d'air) n'envoie pas des dizaines de notifications : tout est noté dans le journal quand même. ntfy gratuit : 250 messages par jour pour toute la maison."),
      R("NOTIF_DEMARRAGE", "Notification quand la base redémarre", "", 0, 0, 1, "Notifications", "Après une coupure de courant (ou un nouveau programme) : on sait que la base a été éteinte un moment.", OUI),
    ],
  });
  REGLAGES.e_arrosage_web = REGLAGES.e_arrosage; REGLAGES.e_poulailler_web = REGLAGES.e_porte_poulailler; REGLAGES.e_delestage = REGLAGES.e_moniteur_batterie;
  // paramètres du montage qui sont en fait des réglages du programme : déplacés dans « ⚙️ Réglages du programme »
  Object.assign(VERS_REGLAGES, {
    e_chauffe_eau_solaire: { tmax: { grp: "Régulation", aide: "Au-delà, la pompe s'arrête : le ballon est assez chaud (75 °C conseillé ; 60 °C limite le tartre)." } },
    e_porte_poulailler: { lat: { grp: "Horaires", aide: "Pour calculer le lever et le coucher du soleil (Google Maps : clic droit sur la maison)." }, lon: { grp: "Horaires" } },
    e_ventil_cave: { cible: { grp: "Ventilation", aide: "Légumes racines, pommes : 2 à 5 °C ; vin : 10 à 14 °C." } },
    e_linky: { hc: { grp: "Charge pilotée" }, prix: { grp: G_AFF, aide: "Pour l'estimation du coût du jour." } },
    e_pompe_recup: { prix: { grp: G_AFF, aide: "Eau + assainissement (voir ta facture) : pour les économies affichées." } },
    e_recharge_surplus: { pM: { grp: "Recharge", aide: "Batterie presque pleine : le surplus solaire recharge les outils." }, pA: { grp: "Recharge" }, hMax: { grp: "Recharge", aide: "Chargeurs qui ne coupent pas seuls : sécurité." } },
    e_ruche: { res: { grp: "Mesures et alertes", aide: "Poids total sous lequel prévenir « penser au nourrissement » (ruche vide + réserves)." }, per: { grp: "Mesures et alertes", aide: "Plus souvent : suivi plus fin, batterie plus vite vide." } },
    e_pluviometre: { iMax: { grp: GRP_TEL }, cMax: { grp: GRP_TEL } },
    e_thermo_alambic: { tC: { grp: "Phases", aide: "2e passe : fin des têtes, début du cœur." }, tQ: { grp: "Phases", aide: "2e passe : fin du cœur, début des queues." } },
    e_compteur_pluie: { prix: { grp: G_AFF, aide: "Assainissement compris (voir ta facture) : pour les économies affichées." } },
    e_arrosage_meteo: { mmMin: { grp: "Arrosage", aide: "Ce que ton goutte-à-goutte apporte en 1 min (calculateur « Goutte-à-goutte »)." } },
    e_ruche_lora: { per: { grp: "Mesures et alertes", aide: "Plus souvent : suivi plus fin, batterie plus vite vide." }, res: { grp: "Mesures et alertes", dans: "code2", aide: "Poids total sous lequel prévenir « penser au nourrissement »." } },
    e_compte_tours: { vmax: { grp: "Affichage", aide: "Vitesse maxi de TON tour (notice du fabricant) : les plages conseillées ne la dépassent jamais." } },
    e_radar_vitesse: { limite: { grp: "Radar", aide: "Au-dessus : « RALENTISSEZ » à l'écran." }, photo: { grp: "Radar", aide: "Pro : la caméra prend une photo au-delà." }, angle: { grp: G_ETAL, aide: "Le radar ne mesure que la vitesse dans son axe : la vitesse est corrigée d'après cet angle." } },
  });
  VERS_REGLAGES.e_poulailler_web = VERS_REGLAGES.e_porte_poulailler;
  REGLAGES.e_fileuse_pet = [
    R("TEMP_DEPART", "Température au premier démarrage", "°C", 200, 245, 1, "Réglages de départ", "Ensuite, le bouton rotatif la change et la machine la retient."),
    R("VITESSE_DEPART", "Vitesse au premier démarrage", "mm/min", 50, 600, 10, "Réglages de départ", "Millimètres de filament par minute : 150 à 250 pour commencer."),
    R("TEMP_MAXI", "Température maxi au bouton rotatif", "°C", 220, 260, 1, "Réglages de départ", "Le PET de bouteille se travaille entre 215 et 235 °C ; au-delà il se dégrade. Toujours 10 °C au moins sous la coupure de sécurité."),
    R("ARRET_AUTO_MIN", "Chauffe coupée après ce temps sans tirer", "min", 5, 120, 5, "Sécurités", "En « PRET » sans tirage : la buse ne reste pas chaude pour rien."),
    R("TEMP_COUPURE", "Coupure de sécurité au-dessus de", "°C", 255, 280, 1, "Sécurités", "La chaussette en silicone tient 260 °C, une thermistance en verre 280 °C."),
    R("DIAM_NOYAU", "Diamètre du noyau de la bobine", "mm", 40, 120, 1, "Bobine et moteur", "70 mm pour la bobine imprimée par l'appli ; pour une autre bobine, mesurer son noyau."),
    R("LARGEUR_BOBINE", "Largeur de la bobine (entre les flasques)", "mm", 10, 80, 1, "Bobine et moteur", "24 mm pour la bobine imprimée par l'appli."),
    R("REDUCTION", "Rapport du réducteur du moteur", ": 1", 3, 100, 0.01, "Bobine et moteur", "26,85 pour le moteur conseillé ; un autre moteur : lire sa fiche (13,73 · 19,19 · 50,9…)."),
    R("SENS_MOTEUR", "Sens du moteur", "", 0, 1, 1, "Bobine et moteur", "À changer si la bobine tourne à l'envers.", { type: "sel", options: [["true", "Normal"], ["false", "Inversé"]] }),
    R("KP", "Régulation : part proportionnelle", "", 0.01, 0.3, 0.005, "Régulation (réglage fin)", "Plus grand : réagit plus fort, mais peut osciller."),
    R("KI", "Régulation : part intégrale", "", 0, 0.02, 0.0005, "Régulation (réglage fin)", "Rattrape l'écart qui reste ; trop grand : dépassements."),
    R("KD", "Régulation : part dérivée", "", 0, 2, 0.05, "Régulation (réglage fin)", "Freine les dépassements ; trop grand : chauffe nerveuse."),
  ];
  REGLAGES.e_camera_thermique = [
    R("PALETTE_DEPART", "Palette au premier démarrage", "", 0, 2, 1, "Image", "Le bouton MODE la change ; la caméra retient la dernière.", { type: "sel", options: [["0", "Fer"], ["1", "Arc-en-ciel"], ["2", "Gris"]] }),
    R("MIROIR", "Image inversée gauche-droite", "", 0, 1, 1, "Image", "Si ce qui est à gauche de la caméra apparaît à droite de l'écran.", OUI),
    R("ECART_MINI", "Écart mini de l'échelle automatique", "°C", 1, 20, 0.5, "Image", "Plus petit : les petits écarts se voient mieux, mais le bruit du capteur aussi."),
    R("IMAGES_PAR_S", "Images par seconde", "", 2, 8, 1, "Image", "Plus d'images : plus fluide, mais plus de bruit.", { type: "sel", options: [["2", "2 (le moins de bruit)"], ["4", "4"], ["8", "8 (le plus fluide)"]] }),
    R("SEUIL_ALERTE", "Surveillance : notification au-dessus de", "°C", 30, 250, 1, "Surveillance", "Borne ou câble d'une armoire : 60 à 70 °C ; moteur : 80 °C ; à régler d'après ce qu'on surveille."),
    R("DUREE_ALERTE_S", "… pendant au moins", "s", 2, 300, 1, "Surveillance", "Évite une alerte pour une main ou un briquet qui passe devant."),
    R("RAPPEL_MIN", "Rappel tant que c'est chaud, toutes les", "min", 5, 240, 5, "Surveillance", ""),
  ];
  // création des paramètres « prog »
  Object.keys(REGLAGES).forEach((id) => { const K = KITS[id]; if (!K) return; K.params = K.params.slice();
    REGLAGES[id].forEach((e) => { const pid = "r_" + e.c[0]; if (K.params.some((x) => x.id === pid)) return;
      K.params.push(Object.assign({ prog: true, auto: true, type: "num", quand: (r) => !!r.B.auto && r.B.auto[pid] != null }, e, { id: pid })); }); });
  Object.keys(VERS_REGLAGES).forEach((id) => { const K = KITS[id]; if (!K) return; K.params = K.params.map((d) => VERS_REGLAGES[id][d.id] ? Object.assign({}, d, { prog: true }, VERS_REGLAGES[id][d.id]) : d); });
  // =====================================================================================================
  // Montages connectés (Wi-Fi) : démarrage fiable, sujet des alertes réglable, état envoyé à l'écran « Mes appareils » de l'appli.
  // Tout est ajouté au programme ici, après sa construction : le même mécanisme pour tous les montages.
  const CONNECTES = ["e_chauffe_eau_solaire", "e_distributeur_croquettes", "e_arrosage", "e_arrosage_web", "e_pompe_recup", "e_delestage", "e_moniteur_batterie",
    "e_porte_poulailler", "e_poulailler_web", "e_serre", "e_ventil_cave", "e_fuite_eau", "e_alarme_gel", "e_congelateur", "e_alarme_fosse", "e_linky", "e_prise_energie",
    "e_recharge_surplus", "e_pompe_fil_soleil", "e_tracker", "e_production_solaire", "e_poulailler_securite", "e_ruche", "e_meteo", "e_pluviometre", "e_niveau_cuve",
    "e_thermo_alambic", "e_thermo_fumoir", "e_escalier", "e_compteur_pluie", "e_arrosage_meteo", "e_ruche_lora", "e_tableau_bord", "e_aspiration", "e_fermentation",
    "e_compte_tours", "e_chatiere", "e_lampe_solaire", "e_radar_vitesse", "e_boite_lettres", "e_air_atelier", "e_garage", "e_ph", "e_journal_portes", "e_camera_thermique"];
  const sujetCode = (c) => (String(c || "").match(/const char\* NTFY_SUJET = "([^"]*)"/) || [])[1] || "";
  const prefixe = (s, id) => (String(s || "").split("-")[0] || String(id).replace(/^e_/, "")).replace(/[^a-z0-9]/gi, "").slice(0, 20) || "atelier";
  let PARAMS_CONNECTES_RESEAU = () => [];
  const PARAMS_CONNECTES = (id) => [
    { id: "sujet", prog: true, grp: GRP_TEL, rang: -1, type: "txt", def: "", label: "Sujet des alertes", quand: (r) => r.B.wifi && !!sujetCode(r.code),
      valeur: (r) => sujetCode(r.code), gen: (r) => prefixe(sujetCode(r.code), id),
      aide: "Le nom à taper dans l'appli ntfy du téléphone (« + », s'abonner) pour recevoir les alertes. Prends un nom à toi (🎲) : un nom trop simple peut être lu par d'autres." },
    { id: "appli", prog: true, grp: GRP_APP, rang: -1, type: "txt", def: "", label: "Nom secret de cet appareil", quand: (r) => r.B.wifi,
      valeur: (r) => r.B.appliSujet || "", gen: () => String(id).replace(/^e_/, "").replace(/[^a-z0-9]/gi, "").slice(0, 20),
      aide: "Fait par l'appli, au hasard : l'écran « Mes appareils » lit l'état de l'appareil sous ce nom. Ne le change que pour un 2e appareil identique (🎲 avant de copier son programme)." },
    { id: "envApp", prog: true, grp: GRP_APP, type: "num", def: 30, min: 0, max: 720, step: 5, label: "Envoyer son état à l'appli toutes les", unit: "min, 0 = jamais", quand: (r) => r.B.wifi,
      aide: (r) => r.B.dort ? "Appareil sur pile : il envoie son état à chaque réveil (ce réglage sert seulement à le couper, avec 0)." : "S'il ne change pas, l'état n'est renvoyé que toutes les 3 h. ntfy gratuit : 250 messages par jour pour toute la maison, alertes comprises (30 min = 48 messages par jour)." },
  ];
  // réseau (9.41) : nom de l'appareil (page http://nom.local), adresse donnée par la box ou fixe
  const NET_OK = (r) => r.B.wifi && !r.B.dort;
  PARAMS_CONNECTES_RESEAU = (id) => [
    { id: "reseau", prog: true, grp: GRP_NET, rang: 1, type: "txt", net: "nom", def: "", label: "Nom de l'appareil sur le réseau", quand: NET_OK,
      valeur: (r) => r.B.nomReseau || "", aide: (r) => "Sa page : http://" + (r.B.nomReseau || "nom") + ".local. Un nom différent pour chaque appareil (ex. meteo-jardin, meteo-atelier) : minuscules, chiffres et tirets." },
    { id: "ipfixe", prog: true, grp: GRP_NET, rang: 2, type: "sel", def: "auto", label: "Adresse de l'appareil", quand: NET_OK,
      options: [["auto", "Donnée par la box (automatique)"], ["fixe", "Fixe : toujours la même"]],
      aide: "Automatique : la box donne une adresse à chaque appareil ; elle peut changer après un redémarrage de la box. Pour la garder, le plus simple est de la réserver dans la box (« bail statique »). Fixe : l'appareil prend l'adresse ci-dessous." },
    { id: "ip", prog: true, grp: GRP_NET, rang: 3, type: "txt", net: "ip", def: "", label: "Adresse fixe de l'appareil", quand: NET_OK, si: (p) => p.ipfixe === "fixe",
      valeur: (r) => (r.B.reseau || {}).ip || "", aide: "Une adresse libre, hors de celles que la box distribue (réglages de la box › DHCP), et différente pour chaque appareil. Les 3 premiers nombres sont ceux de la box." },
    { id: "ipbox", prog: true, grp: GRP_NET, rang: 4, type: "txt", net: "ip", def: "", label: "Adresse de la box", quand: NET_OK, si: (p) => p.ipfixe === "fixe",
      valeur: (r) => (r.B.reseau || {}).box || "", aide: "Souvent 192.168.1.1 (ou 192.168.0.1) : c'est l'adresse de la page de réglages de la box." },
  ];
  CONNECTES.forEach((id) => { const K = KITS[id]; if (!K) return; K.params = K.params.slice(); PARAMS_CONNECTES(id).concat(PARAMS_CONNECTES_RESEAU(id)).forEach((d) => { if (!K.params.some((x) => x.id === d.id)) K.params.push(d); }); });

  // écran OLED fiable : bus I2C à 100 kHz (fils longs, parasites) et petite attente avant de le régler (démarrage à froid)
  function oledFiable(c) {
    if (!/Adafruit_SSD1306 \w+\(\d+, \d+, &Wire, -1\);/.test(c)) return c;
    return c.replace(/Adafruit_SSD1306 (\w+)\((\d+), (\d+), &Wire, -1\);([^\n]*)/, (m, n, w, h, reste) => `Adafruit_SSD1306 ${n}(${w}, ${h}, &Wire, -1, 100000UL, 100000UL);${reste}${reste.trim() ? "" : "   // I2C à 100 kHz : fiable même avec des fils"}`)
      .replace(/^([ \t]*)(.*\b\w+\.begin\(SSD1306_SWITCHCAPVCC)/m, "$1delay(500);   // l'écran doit être prêt avant d'être réglé (mise sous tension)\n$1$2");
  }
  // bloc ajouté aux montages connectés : réessai de la box, envoi de l'état vers l'appli par ntfy.sh
  const AIDE_APPLI = (o) => String.raw`
// ===================== RÉGLAGES : écran « Mes appareils » de l'appli =====================
const char* APPLI_SUJET = "${o.sujet}";   // nom secret de cet appareil dans l'appli Atelier Créateur (ne pas le changer)
const unsigned long ENVOI_APPLI_MIN = ${o.min};   // état envoyé à l'appli au plus toutes les ${o.min} min (0 = jamais) ; s'il ne change pas : toutes les 3 h
// =========================================================================================
unsigned long tWifiSurv = 0, tAppli = 0, tAppliOk = 0; String appliDernier = "";
// box absente (au démarrage ou en route) : un essai de la box par minute ; dès qu'elle répond, le Wi-Fi de secours s'éteint
${o.page ? String.raw`// (page /wifi) : essai tout de suite après un enregistrement ; box absente 3 min en route : le réseau de secours s'ouvre
void wifiSurveille() {
  if (!wifiDemande && millis() - tWifiSurv < 60000UL) return;
  tWifiSurv = millis();
  int m = WiFi.getMode();
  if (WiFi.status() == WL_CONNECTED && !wifiDemande) {
    wifiRates = 0;
    if (m == WIFI_AP_STA) { WiFi.softAPdisconnect(true); WiFi.setAutoReconnect(true); Serial.print("Box retrouvee, page web : http://"); Serial.println(WiFi.localIP()); }
    return;
  }
  if (String(${o.nom}) == "${o.defNom}" && !wifiNomCarte.length()) { wifiSecours(); return; }   // aucune box (ni en haut du programme, ni gardée dans la carte) : réseau de secours pour la choisir sur la page /wifi
  if (m == WIFI_AP || m == WIFI_AP_STA) {
    if (m == WIFI_AP) WiFi.mode(WIFI_AP_STA);
    WiFi.setAutoReconnect(false); WiFi.disconnect(); wifiDebut(${o.nom}, ${o.mdp});
  } else if (m == WIFI_STA) {   // box perdue en route : nouvel essai chaque minute
    WiFi.disconnect(); delay(100); wifiDebut(${o.nom}, ${o.mdp});
    if (++wifiRates >= 3) wifiSecours();
  }
}` : String.raw`void wifiSurveille() {
  if (millis() - tWifiSurv < 60000UL) return;
  tWifiSurv = millis();
  int m = WiFi.getMode();
  if (WiFi.status() == WL_CONNECTED) {
    if (m == WIFI_AP_STA) { WiFi.softAPdisconnect(true); WiFi.setAutoReconnect(true); Serial.print("Box retrouvee, page web : http://"); Serial.println(WiFi.localIP()); }
    return;
  }
  if (String(${o.nom}) == "${o.defNom}") return;   // nom de la box pas encore renseigné en haut du programme
  if (m == WIFI_AP || m == WIFI_AP_STA) {
    if (m == WIFI_AP) WiFi.mode(WIFI_AP_STA);
    WiFi.setAutoReconnect(false); WiFi.disconnect(); wifiDebut(${o.nom}, ${o.mdp});
  } else if (m == WIFI_STA) { WiFi.disconnect(); delay(100); wifiDebut(${o.nom}, ${o.mdp}); }   // box perdue en route : nouvel essai chaque minute
}`}
// état de l'appareil tel que l'affiche l'écran « Mes appareils » (<b> gras, <br> à la ligne)
String etatAppli() {
${o.etat}
}
String jsonTexte(String s) { s.replace("\\", "\\\\"); s.replace("\"", "\\\""); s.replace("\n", "<br>"); s.replace("\r", ""); s.replace("\t", " "); return s; }
void envoiAppliMaintenant(const String& etat) {
  if (!ENVOI_APPLI_MIN || WiFi.status() != WL_CONNECTED) return;
  HTTPClient h; h.setTimeout(5000);
  h.begin((String("http://ntfy.sh/") + APPLI_SUJET).c_str());
  h.addHeader("Content-Type", "application/json");
  int r = h.POST("{\"v\":1,${o.page ? '\\"w\\":1,\\"m\\":1,' : ""}\"p\":\"@EMPREINTE@\",\"k\":\"${o.id}\",\"ip\":\"" + WiFi.localIP().toString() + "\",\"n\":\"" + String(NOM_RESEAU) + "\",\"e\":\"" + jsonTexte(etat) + "\"}");
  h.end();
  if (r == 200) { appliDernier = etat; tAppliOk = millis(); }
}
void envoiAppli() {
  if (!ENVOI_APPLI_MIN || WiFi.status() != WL_CONNECTED || millis() < 60000UL) return;
  if (tAppli && millis() - tAppli < ENVOI_APPLI_MIN * 60000UL) return;
  tAppli = millis();
  String e = etatAppli();
  if (e == appliDernier && tAppliOk && millis() - tAppliOk < 3UL * 3600000UL) return;
  envoiAppliMaintenant(e);
}

`;
  // état envoyé à l'appli, montage par montage (corps de la fonction C++ etatAppli) ; par défaut, l'état de la page web (etatWeb)
  const ETAT_APPLI = {};
  const NIV = (n, oui, non) => (p) => p.niveau === n ? oui : non;
  Object.assign(ETAT_APPLI, {
    e_meteo: "  return mesuresWeb;",
    e_ph: String.raw`  String s = "pH <b>" + String(ph, 2) + "</b> · " + verdict(ph);
  s += "<br>Eau " + (tOk ? String(tEau, 1) + " °C" : String("température ?")) + (stable ? "" : " · mesure en cours");
  return s;`,
    e_chauffe_eau_solaire: String.raw`  String s = "Capteur <b>" + String(tc, 0) + " °C</b> · ballon bas <b>" + String(tbas, 0) + " °C</b>";
  if (thaut > -100) s += " · haut " + String(thaut, 0) + " °C";
  s += "<br>Pompe " + String(vitesse > 0 ? "en marche" : "à l'arrêt") + " · aujourd'hui " + String(kwhJour, 2) + " kWh";
#if PRO
  s += "<br>Pression " + String(pression, 1) + " bar" + String(appoint ? " · <b>appoint électrique en marche</b>" : "");
#endif
  if (defaut.length()) s += "<br><b>Défaut : " + defaut + "</b>";
  return s;`,
    e_distributeur_croquettes: NIV("simple", String.raw`  String s = "Servi aujourd'hui : <b>" + String(gH[0], 0) + " g</b>";
  if (NB_GAMELLES > 1) s += " + " + String(g2H[0], 0) + " g (gamelle 2)";
  if (nh > 0) s += "<br>Dernier repas : " + hist[0];
  if (!heureOK) s += "<br><b>Pas d'heure : repas programmés en attente</b>";
  return s;`, String.raw`  String s = "Gamelle <b>" + String(poids, 0) + " g</b> · réservoir <b>" + String(niveau) + " %</b><br>Mangé aujourd'hui " + String(mangeJour, 0) + " g · servi " + String(donneJour, 0) + " g";
  s += "<br>" + String(defaut ? "<b>" : "") + etat + String(defaut ? "</b>" : "");
  return s;`),
    e_arrosage: (p) => String.raw`  String s;
  if (zone >= 0) s = "Arrosage <b>zone " + String(zone + 1) + "</b>, encore " + String((finZone - millis()) / 60000UL + 1) + " min"; else s = "Pas d'arrosage en cours";
  s += "<br>Cuve " + String(eauDispo() ? "OK" : "<b>VIDE</b>") + " · pluie " + String(pluie() ? "oui" : "non");
  if (PIN_SOL >= 0) s += " · sol " + String(humSol()) + " %";
  if (time(nullptr) < pauseJusqua) s += "<br><b>Pause pluie en cours</b>";` + (p.niveau === "pro" ? String.raw`
  s += "<br>Aujourd'hui " + String(litresJour, 0) + " L · air " + String(tAir, 1) + " °C";` : "") + "\n  return s;",
    e_pompe_recup: String.raw`  const char* E[] = {"arrêt", "POMPE EN MARCHE", "DÉFAUT", "APPOINT EAU DE VILLE"};
  String s = "<b>" + String(E[etat]) + "</b>";
  if (raison.length()) s += " (" + raison + ")";
  s += "<br>Cuve ";
  if (cuvePct < 0) s += "?"; else s += String(cuvePct) + " % ≈ " + String(cuveL) + " L";
  s += " · réservoir " + String(reservoirPlein() ? "plein" : reservoirBas() ? "bas" : "entre deux");
  s += "<br>Eau de pluie utilisée : " + String(litresTotal / 1000.0, 2) + " m³";
  return s;`,
    e_moniteur_batterie: String.raw`  String s = "Batterie <b>" + String((int)pct()) + " %</b> · " + String(V, 2) + " V<br>" + String(I >= 0 ? "Charge " : "Décharge ") + String(fabs(I), 1) + " A, " + String(fabs(P), 0) + " W · " + autonomie();
  s += "<br>Utilisations " + String(charges ? "alimentées" : "<b>COUPÉES (batterie basse)</b>") + String(surplus ? " · surplus en marche" : "");
  return s;`,
    e_porte_poulailler: (p) => String.raw`  const char* E[] = {"position inconnue", "OUVERTE", "FERMÉE", "BLOQUÉE (vérifier)"};
  String s = "Porte <b>" + String(E[etat]) + "</b> · mode " + String(autoMode ? "automatique" : "manuel");
  if (lever >= 0) s += "<br>Ouverture " + hm(lever) + " · fermeture " + hm(coucher);` + (p.niveau === "pro" ? String.raw`
  if (vBat > 1) s += "<br>Batterie " + String(vBat, 1) + " V";` : "") + "\n  return s;",
    e_fuite_eau: (p) => String.raw`  String ou = "";
  for (int i = 0; i < NS; i++) { int v = 0; for (int k = 0; k < 4; k++) v += analogRead(SONDE[i]); if (v / 4 < SEUIL) ou += String(NOM[i]) + " "; }
  String s = alarme ? String("<b>ALARME : arrivée d'eau coupée</b>") : String("Surveillance : <b>tout va bien</b>");
  if (ou.length()) s += "<br>Eau détectée : " + ou;` + (p.niveau === "pro" ? String.raw`
  s += "<br>Débit " + String(debitL, 1) + " L/min";` : "") + "\n  return s;",
    e_alarme_gel: NIV("pro", "  return etatWeb;", String.raw`  sondes.requestTemperatures();
  String s = alerte ? String("<b>RISQUE DE GEL</b><br>") : String("");
  for (int i = 0; i < nb && i < 6; i++) { float t = sondes.getTempCByIndex(i); s += String(NOMS[i]) + " : "; if (t == DEVICE_DISCONNECTED_C) s += "sonde muette"; else s += String(t, 1) + " °C"; s += "<br>"; }
  return s + "Câble chauffant " + String(chauffe ? "<b>en marche</b>" : "à l'arrêt");`),
    e_congelateur: NIV("pro", "  return etatWeb;", String.raw`  sonde.requestTemperatures(); float tc = sonde.getTempCByIndex(0); bool ouverte = digitalRead(PIN_PORTE) == HIGH;
  String s = String(NOM) + " : <b>";
  if (tc > -60) s += String(tc, 1) + " °C"; else s += "sonde muette";
  s += "</b> · porte " + String(ouverte ? "<b>OUVERTE</b>" : "fermée");
  if (alerteT) s += "<br><b>Température trop haute</b>";
  s += "<br>Mini / maxi de la semaine : " + String(tMin, 1) + " / " + String(tMax, 1) + " °C";
  return s;`),
    e_alarme_fosse: NIV("pro", "  return etatWeb;", String.raw`  const char* N[] = {"normal", "<b>HAUT</b>", "<b>TRÈS HAUT : débordement imminent</b>"};
  return String(LIEU) + " : niveau " + String(N[niveau]);`),
    e_linky: String.raw`  return "Puissance <b>" + String(papp) + " VA</b> · " + String(iinst) + " A<br>Index " + String(total() / 1000.0, 1) + " kWh · " + String(tarif) + String(charge ? " · charge pilotée <b>en marche</b>" : "");`,
    e_prise_energie: String.raw`  return "Puissance <b>" + String(W, 0) + " W</b> · " + String(V, 0) + " V<br>Énergie " + String(kWh, 2) + " kWh";`,
    e_recharge_surplus: String.raw`  return String(marche ? "<b>Recharge en marche</b>" : "Recharge à l'arrêt") + "<br>" + etat;`,
    e_production_solaire: String.raw`  return "Production <b>" + String(P, 0) + " W</b><br>Aujourd'hui <b>" + String(whJour / 1000.0, 2) + " kWh</b> · mois " + String(whMois / 1000.0, 1) + " kWh · année " + String(whAn / 1000.0, 0) + " kWh";`,
    e_pluviometre: String.raw`  String s = "Pluie aujourd'hui <b>" + String(jour, 1) + " mm</b> · hier " + String(hier, 1) + " mm<br>Mois " + String(mois, 1) + " mm · année " + String(annee, 0) + " mm";
  if (intensite > 0.05) s += "<br>En ce moment : <b>" + String(intensite, 1) + " mm/h</b>";
  return s;`,
    e_compteur_pluie: String.raw`  return "Eau de pluie utilisée aujourd'hui <b>" + vol(jour) + "</b> · mois " + vol(mois) + "<br>Année " + vol(annee) + " ≈ " + String(annee / 1000.0 * PRIX_M3, 0) + " € économisés";`,
    e_arrosage_meteo: String.raw`  String s = "Dernier arrosage : " + bilan + "<br>Réserve d'eau du sol " + String(reserve, 1) + " mm";
  if (tMax > -40) s += " · maxi du jour " + String(tMax, 1) + " °C";
  return s;`,
    e_ruche_lora: String.raw`  String s = "";
  for (int n = 1; n <= NR; n++) if (prec[n] > 0) { s += "Ruche " + String(n) + " : <b>" + String(prec[n], 1) + " kg</b>"; if (millis() - vu[n] > 7200000UL) s += " (rien reçu depuis " + String((millis() - vu[n]) / 3600000UL) + " h)"; s += "<br>"; }
  if (!s.length()) s = "En attente des mesures des ruches";
  return s;`,
    e_tableau_bord: String.raw`  int ok = 0; String sans = "";
  for (int n = 0; n < NS; n++) { if (reponses[n].length() && millis() - vu[n] < 120000UL) ok++; else { if (sans.length()) sans += ", "; sans += SOURCES[n].nom; } }
  String s = "<b>" + String(ok) + " montage(s) sur " + String(NS) + "</b> répondent";
  if (sans.length()) s += "<br>Sans réponse : " + sans;
  return s;`,
    e_aspiration: String.raw`  String s = aspi ? String("Aspiration <b>EN MARCHE</b>") : String("Aspiration à l'arrêt");
  for (int i = 0; i < NB_OUTILS; i++) if (actif[i]) s += " · " + String(NOMS[i]);
  float h = secondes / 3600.0;
  s += "<br>Depuis le dernier nettoyage du filtre : " + String(h, 1) + " h / " + String(HEURES_FILTRE, 0) + " h";
  if (h >= HEURES_FILTRE) s += " : <b>vider le bac, nettoyer le filtre</b>";
  return s;`,
    e_fermentation: String.raw`  String s;
  if (isnan(tCuve)) s = "Sonde de la cuve ?"; else s = "Cuve <b>" + String(tCuve, 1) + " °C</b>";
  s += " · consigne " + String(consigne(), 1) + " °C (jour " + String(jours(), 1) + ")<br>" + String(chaud ? "Chauffe" : froid ? "Refroidit" : "Repos");
#if BULLES
  s += " · " + String(bpm, 1) + " bulles/min";
#endif
  return s;`,
    e_compte_tours: String.raw`  return "Vitesse <b>" + String((int)rpm) + " tr/min</b><br>Maxi atteinte " + String((int)rpmMax) + " tr/min · " + String(secondes / 3600.0, 1) + " h de rotation";`,
    e_chatiere: String.raw`  String s = "Le chat est <b>" + String(dedans ? "DEDANS" : "DEHORS") + "</b><br>Mode : " + String(NOMS[mode]) + " · entrée " + String(entreeOK ? "ouverte" : "fermée") + ", sortie " + String(sortieOK ? "ouverte" : "fermée");
#if PUCE
  if (dernierChat.length()) s += "<br>Dernier chat vu : " + dernierChat;
#endif
  return s;`,
    e_lampe_solaire: String.raw`  return String(nuit ? "Nuit" : "Jour") + " · lumière " + String(niveau) + " %<br>Batterie <b>" + String(vbat, 2) + " V</b>" + String(coupe ? " (coupée : batterie faible)" : "") + " · " + String(passages) + " passage(s) cette nuit";`,
    e_radar_vitesse: String.raw`  uint32_t tot = 0, trop = 0; uint16_t vm = 0;
  for (int i = 0; i < 8; i++) tot += tranches[i];
  for (int i = 0; i < nP; i++) { if (P[i].v > LIMITE) trop++; if (P[i].v > vm) vm = P[i].v; }
  return "<b>" + String(tot) + " passages</b> comptés<br>" + String(trop) + " au-dessus de " + String((int)LIMITE) + " km/h sur les " + String(nP) + " derniers · le plus rapide : " + String(vm) + " km/h";`,
    e_journal_portes: String.raw`  String s = "";
  for (int k = 0; k < NB_PORTES; k++) {
    if (k) s += "<br>";
    s += P[k].nom + " : ";
    if (P[k].etat < 0) s += "?";
    else { if (P[k].etat) s += "<b>OUVERTE</b>"; else s += "fermée"; if (heureOk && P[k].depuis >= 1700000000UL) s += " depuis " + duree(maintenant() - P[k].depuis); }
  }
  return s + "<br>" + String(prochain - premier()) + " événements en mémoire";`,
    e_garage: String.raw`  String s = "";
  for (int i = 0; i < NB_PORTES; i++) { if (i) s += "<br>"; s += String(NOMS[i]) + " : <b>" + String(ferme[i] ? "fermée" : "OUVERTE") + "</b> depuis " + duree(millis() - tChange[i]); }
  return s;`,
    e_air_atelier: String.raw`  return "Poussières PM2,5 <b>" + String(pm25) + " µg/m³</b> · PM10 " + String(pm10) + " µg/m³<br>CO2 <b>" + String(co2) + " ppm</b> · " + String(tAir, 1) + " °C · " + String(hAir, 0) + " %<br>Purificateur " + String(marche || force ? "<b>EN MARCHE</b>" : "à l'arrêt");`,
    e_escalier: "  int i = etatWeb.indexOf(\"<br><a\");   // sans le lien « Allumer » de la page web\n  return i < 0 ? etatWeb : etatWeb.substring(0, i);",
    e_ruche: "  return \"\";   // carte sur pile : l'état part au réveil (voir setup)",
    e_boite_lettres: "  return \"\";   // carte sur pile : l'état part au réveil (voir setup)",
    e_camera_thermique: String.raw`  String s = "Maxi <b>" + String(tMax, 1) + " °C</b> · mini " + String(tMin, 1) + " °C · centre " + String(tCentre, 1) + " °C";
  if (alerte) s += "<br><b>ALERTE : point chaud</b>"; else s += "<br>Surveillance : alerte au-dessus de " + String(SEUIL_ALERTE, 0) + " °C";
  if (fige) s += " · image figée";
  return s;`,
  });
  const ALIAS_APPLI = { e_arrosage_web: "e_arrosage", e_poulailler_web: "e_porte_poulailler", e_delestage: "e_moniteur_batterie" };
  // cartes sur pile (sommeil profond) : l'état part au réveil, Wi-Fi allumé le temps de l'envoi
  const DORT_APPLI = {
    e_ruche: (p) => [["RTC_DATA_ATTR int cycles = 0;", "RTC_DATA_ATTR int cycles = 0;\nRTC_DATA_ATTR int reveilsAppli = 0;   // réveils comptés pour l'envoi vers l'appli"],
      ["  poidsPrec = kg;\n  esp_sleep_enable_timer_wakeup(", String.raw`  poidsPrec = kg;
  // état vers l'appli (écran « Mes appareils ») : une fois tous les ENVOI_APPLI_MIN / MINUTES réveils
  if (ENVOI_APPLI_MIN && reveilsAppli++ % max(1, (int)(ENVOI_APPLI_MIN / MINUTES)) == 0) {
    WiFi.mode(WIFI_STA); WiFi.begin(WIFI_NOM, WIFI_MDP);
    unsigned long t0 = millis(); while (WiFi.status() != WL_CONNECTED && millis() - t0 < 15000) delay(200);
    envoiAppliMaintenant("Poids <b>" + String(kg, 1) + " kg</b> (" + String(kg >= poidsMatin ? "+" : "") + String(kg - poidsMatin, 2) + " kg depuis le matin)<br>Intérieur " + String(tC, 1) + " °C` + (p.niveau === "pro" ? ` · batterie " + String(vb, 2) + " V` : "") + String.raw`");
    WiFi.disconnect(true);
  }
  esp_sleep_enable_timer_wakeup(`]],
    e_boite_lettres: [["  esp_sleep_enable_ext1_wakeup(", String.raw`  // état vers l'appli (écran « Mes appareils ») à chaque réveil
  if (ENVOI_APPLI_MIN) {
    if (WiFi.status() != WL_CONNECTED) { WiFi.mode(WIFI_STA); WiFi.begin(WIFI_SSID, WIFI_PASS); for (int i = 0; i < 40 && WiFi.status() != WL_CONNECTED; i++) delay(250); }
    if (courrier) envoiAppliMaintenant("<b>Du courrier attend</b> (" + String(courrier) + " passage" + String(courrier > 1 ? "s" : "") + ")" + pile); else envoiAppliMaintenant("Boîte vide" + pile);
  }
  esp_sleep_enable_ext1_wakeup(`]],
  };
  // attente de la box au démarrage : nouvel essai toutes les 10 s (une box qui refuse la première association,
  // « Association refused too many times », ne bloque plus l'appareil sur son Wi-Fi de secours)
  const wifiReessai = (c) => c.replace(/WiFi\.begin\((\w+), (\w+)\);(\s*)for \(int i = 0; i < (\d+) && WiFi\.status\(\) != WL_CONNECTED; i\+\+\) delay\(250\);/g,
    "WiFi.begin($1, $2);$3for (int i = 0; i < $4 && WiFi.status() != WL_CONNECTED; i++) { delay(250); if (i % 40 == 39) { WiFi.disconnect(); delay(100); WiFi.begin($1, $2); } } /* box réessayée toutes les 10 s */")
    .replace(/WiFi\.begin\((\w+), (\w+)\);(\s*)unsigned long t0 = millis\(\);(\s*)while \(WiFi\.status\(\) != WL_CONNECTED && millis\(\) - t0 < (\d+)\) delay\((\d+)\);/g,
      "WiFi.begin($1, $2);$3unsigned long t0 = millis(), tRe = t0;$4while (WiFi.status() != WL_CONNECTED && millis() - t0 < $5) { delay($6); if (millis() - tRe > 10000UL) { tRe = millis(); WiFi.disconnect(); delay(100); WiFi.begin($1, $2); } } /* box réessayée toutes les 10 s */")
    .replace(/WiFi\.begin\((\w+), (\w+)\);(\s*)while \(WiFi\.status\(\) != WL_CONNECTED\) delay\((\d+)\);/g,
      "WiFi.begin($1, $2);$3{ unsigned long tRe = millis(); while (WiFi.status() != WL_CONNECTED) { delay($4); if (millis() - tRe > 10000UL) { tRe = millis(); WiFi.disconnect(); delay(100); WiFi.begin($1, $2); } } } /* box réessayée toutes les 10 s */");
  // =====================================================================================================
  // Réseau (9.41) : nom de l'appareil (http://nom.local), adresse fixe, réponse de la box en clair,
  // et sur les montages à écran OLED un voyant Wi-Fi (fixe : connecté ; croix qui clignote : pas de box)
  // plus l'état du Wi-Fi en plein écran 8 s (1 min après le démarrage, puis toutes les 5 min) tant que la box manque.
  const RESEAU_HAUT = (o) => `// ===================== RÉGLAGES : réseau (appli : ⚙️ Réglages du programme) =====================
const char* NOM_RESEAU = "${o.nom}";   // nom de l'appareil sur le réseau : sa page http://${o.nom}.local (un nom différent pour chaque appareil)
const bool IP_FIXE = ${o.fixe ? "true" : "false"};   // false : adresse donnée par la box ; true : toujours l'adresse ci-dessous
const uint8_t IP_APPAREIL[4] = {${o.ipA.join(", ")}}, IP_BOX[4] = {${o.ipB.join(", ")}};   // adresse fixe de l'appareil, adresse de la box
// =========================================================================================
volatile int wifiCode = 0;   // dernière réponse de la box au Wi-Fi (0 : rien à signaler)
void wifiDebut(const char* nom, const char* mdp);   // WiFi.begin, avec le nom sur le réseau et l'adresse fixe
String wifiRaison();   // la réponse de la box en clair (« Mot de passe refuse »…)
${o.ecran ? "void ecranAffiche();   // affichage de l'écran, avec le voyant Wi-Fi en haut à droite\n" : ""}${o.page ? `// Changer de box SANS retéléverser : page http://${o.nom}.local/wifi, ou sur le réseau de secours de l'appareil http://192.168.4.1/wifi
// (liste des Wi-Fi autour, mot de passe). Il reste dans la carte, même après un nouveau téléversement ; la carte essaie
// le Wi-Fi écrit ci-dessus, puis celui-là.
String wifiNomCarte = "", wifiMdpCarte = "", wifiMdpActuel = "";   // Wi-Fi gardé dans la carte (vide : aucun) ; mot de passe de la box essayée
bool wifiDemande = false, wifiViaCarte = false; uint8_t wifiEssai = 0, wifiRates = 0, wifiDer = 0;
void wifiPageGet(); void wifiPagePost(); void wifiSecours();
// Mettre à jour le programme SANS câble : page http://${o.nom}.local/maj (fichier .ino.bin exporté par Arduino IDE)
const char PROG_ID[] = "OODADOU_PROG:${o.id};";   // ce montage : un programme d'un autre montage est refusé (sauf « installer quand même »)
void majPageGet(); void majRecoit(); void majFin();
` : ""}`;
  const RESEAU_FONCTIONS = (o) => String.raw`// Wi-Fi : nom sur le réseau, adresse fixe, réponse de la box (moniteur série${o.ecran ? ", écran" : ""})
void wifiEvt(WiFiEvent_t e, WiFiEventInfo_t info) { wifiCode = info.wifi_sta_disconnected.reason; }
void wifiReseau() {
  static bool evt = false;
  if (!evt) { evt = true; WiFi.onEvent(wifiEvt, ARDUINO_EVENT_WIFI_STA_DISCONNECTED); }
  WiFi.setHostname(NOM_RESEAU);
  if (IP_FIXE) {
    IPAddress box(IP_BOX[0], IP_BOX[1], IP_BOX[2], IP_BOX[3]);
    WiFi.config(IPAddress(IP_APPAREIL[0], IP_APPAREIL[1], IP_APPAREIL[2], IP_APPAREIL[3]), box, IPAddress(255, 255, 255, 0), box);
  }
}
${o.page ? String.raw`void wifiCarteLit() { Preferences w; if (w.begin("wifi", false)) { wifiNomCarte = w.getString("nom", ""); wifiMdpCarte = w.getString("mdp", ""); wifiDer = w.getUChar("der", 0); w.end(); } wifiEssai = wifiDer; }
// la box a répondu : la prochaine fois, commencer par le même Wi-Fi (celui du programme ou celui de la carte)
void wifiNote() { uint8_t d = wifiViaCarte ? 1 : 0; wifiEssai = d; if (d != wifiDer) { wifiDer = d; Preferences w; if (w.begin("wifi", false)) { w.putUChar("der", d); w.end(); } } }
// Wi-Fi écrit dans le programme, puis Wi-Fi gardé dans la carte (un essai sur deux) ; juste après un enregistrement : celui de la carte
void wifiDebut(const char* nom, const char* mdp) {
  static bool lu = false;
  if (!lu) { lu = true; wifiCarteLit(); }
  bool prog = String(nom) != "${o.defNom}";
  bool carte = wifiNomCarte.length() > 0 && (wifiNomCarte != String(nom) || wifiMdpCarte != String(mdp));
  bool parCarte = carte && (wifiDemande || !prog || (wifiEssai++ & 1));
  wifiDemande = false; wifiViaCarte = parCarte; wifiMdpActuel = parCarte ? wifiMdpCarte : String(mdp);
  wifiReseau();
  if (parCarte) { Serial.print("Wi-Fi garde dans la carte : "); Serial.println(wifiNomCarte); WiFi.begin(wifiNomCarte.c_str(), wifiMdpCarte.length() ? wifiMdpCarte.c_str() : nullptr); }
  else WiFi.begin(nom, mdp);
}
// box absente depuis 3 min : le réseau de secours s'ouvre (pour choisir une autre box sur la page /wifi)
void wifiSecours() {
  if (WiFi.getMode() != WIFI_STA) return;
  WiFi.mode(WIFI_AP_STA); WiFi.softAP(${o.ap});
  Serial.print("Box absente : reseau de secours \""); Serial.print(WiFi.softAPSSID()); Serial.println("\", page http://192.168.4.1/wifi pour choisir la box");
}
String wifiHtml(String s) { s.replace("&", "&amp;"); s.replace("<", "&lt;"); s.replace(">", "&gt;"); s.replace("\"", "&quot;"); s.replace("'", "&#39;"); return s; }
const char* WIFI_PAGE_HAUT = "<!doctype html><meta charset=utf-8><meta name=viewport content='width=device-width'><title>Wi-Fi</title><body style='font-family:sans-serif;max-width:480px;margin:auto;padding:10px;line-height:1.4'>";
// page /wifi : état, Wi-Fi autour, mot de passe
void wifiPageGet() {
  String h = WIFI_PAGE_HAUT;
  h += "<h2>Wi-Fi de l'appareil</h2>";
  if (WiFi.status() == WL_CONNECTED) h += "<p>Connecté à la box <b>" + wifiHtml(WiFi.SSID()) + "</b> : page http://" + WiFi.localIP().toString() + " (ou http://" + String(NOM_RESEAU) + ".local)</p>";
  else { String r = wifiRaison(); if (!r.length()) r = "en attente"; h += "<p><b>Pas de box</b> : " + wifiHtml(r) + "</p>"; }
  h += "<form method=post action=/wifi><p><b>Choisis ta box</b> (les Wi-Fi autour de l'appareil) :</p>";
  int n = WiFi.scanNetworks(), vus = 0;
  for (int i = 0; i < n && vus < 15; i++) {
    String s = WiFi.SSID(i);
    bool deja = !s.length();
    for (int j = 0; j < i && !deja; j++) if (WiFi.SSID(j) == s) deja = true;
    if (deja) continue;
    vus++;
    int q = WiFi.RSSI(i);
    h += "<label style='display:block;padding:8px 0;border-bottom:1px solid #eee'><input type=radio name=n value=\"" + wifiHtml(s) + "\"";
    if (s == wifiNomCarte || s == WiFi.SSID()) h += " checked";
    h += "> " + wifiHtml(s) + " <small>(signal " + String(q > -60 ? "très bon" : q > -70 ? "bon" : q > -80 ? "faible" : "très faible");
    if (WiFi.encryptionType(i) == WIFI_AUTH_OPEN) h += ", ouvert";
    h += ")</small></label>";
  }
  WiFi.scanDelete();
  if (!vus) h += "<p>Aucun Wi-Fi trouvé : tape le nom de ta box ci-dessous.</p>";
  h += "<p>Pas dans la liste ? Tape son nom :<br><input name=a maxlength=32 style='width:100%;padding:8px;box-sizing:border-box'></p>";
  h += "<p>Mot de passe de la box (écrit sous la box) :<br><input name=m id=m type=password maxlength=63 style='width:100%;padding:8px;box-sizing:border-box'><br><label style='font-size:14px'><input type=checkbox onclick=\"document.getElementById('m').type=this.checked?'text':'password'\"> afficher ce que je tape</label></p>";
  String garde = WiFi.status() == WL_CONNECTED ? "<p>Par sécurité, mot de passe de la box actuelle (" + wifiHtml(WiFi.SSID()) + ") :<br><input name=x type=password maxlength=63 style='width:100%;padding:8px;box-sizing:border-box'></p>" : "";
  h += garde + "<p><button style='padding:10px 16px;font-size:16px'>Enregistrer et se connecter</button></p></form>";
  if (wifiNomCarte.length()) h += "<form method=post action=/wifi><input type=hidden name=oubli value=1><p>Gardé dans la carte : <b>" + wifiHtml(wifiNomCarte) + "</b></p>" + garde + "<p><button>L'oublier</button></p></form>";
  h += "<p style='font-size:13px;color:#555'>Le nom et le mot de passe restent dans la carte, même après un nouveau téléversement du programme ; le mot de passe n'est jamais réaffiché. La carte essaie le Wi-Fi écrit dans le programme, puis celui-ci.</p><p><a href=/>Retour à la page de l'appareil</a></p></body>";
  ${o.srv}.send(200, "text/html; charset=utf-8", h);
}
void wifiPagePost() {
  Preferences w;
  // connectée à une box : seul quelqu'un qui connaît son mot de passe peut changer de box (un invité sur le Wi-Fi ne peut pas)
  if (WiFi.status() == WL_CONNECTED && ${o.srv}.arg("x") != wifiMdpActuel) {
    ${o.srv}.send(403, "text/html; charset=utf-8", String(WIFI_PAGE_HAUT) + "<p>Mot de passe de la box actuelle faux : rien n'est changé.</p><p><a href=/wifi>Retour</a></p></body>");
    return;
  }
  if (${o.srv}.hasArg("oubli")) {
    if (w.begin("wifi", false)) { w.clear(); w.end(); }
    wifiNomCarte = ""; wifiMdpCarte = "";
    ${o.srv}.send(200, "text/html; charset=utf-8", String(WIFI_PAGE_HAUT) + "<p>Wi-Fi oublié : la carte n'utilise plus que celui écrit dans le programme.</p><p><a href=/wifi>Retour</a></p></body>");
    return;
  }
  String n = ${o.srv}.arg("a"); n.trim();
  if (!n.length()) n = ${o.srv}.arg("n");
  String m = ${o.srv}.arg("m");
  if (!n.length() || n.length() > 32 || (m.length() > 0 && m.length() < 8) || m.length() > 63) {
    ${o.srv}.send(400, "text/html; charset=utf-8", String(WIFI_PAGE_HAUT) + "<p>Choisis ta box (ou tape son nom) et son mot de passe : 8 à 63 caractères (rien pour un Wi-Fi ouvert).</p><p><a href=/wifi>Retour</a></p></body>");
    return;
  }
  if (w.begin("wifi", false)) { w.putString("nom", n); w.putString("mdp", m); w.end(); }
  wifiNomCarte = n; wifiMdpCarte = m; wifiDemande = true;
  ${o.srv}.send(200, "text/html; charset=utf-8", String(WIFI_PAGE_HAUT) + "<h2>Wi-Fi enregistré</h2><p>L'appareil se connecte à <b>" + wifiHtml(n) + "</b>. Si ça marche, son réseau de secours s'éteint dans la minute (ton téléphone revient sur ta box) et sa page devient http://" + String(NOM_RESEAU) + ".local ; son adresse s'affiche aussi dans « Mes appareils » de l'appli.</p><p>Si la box refuse, le réseau de secours revient au bout de quelques minutes : reviens sur cette page pour corriger.</p></body>");
}
// ---------- mise à jour du programme sans câble (page /maj) ----------
// le fichier arrive par morceaux et s'écrit à côté du programme actuel ; il n'est installé qu'à la fin, si tout est bon (majFin)
String majErr = "", majIdLu = ""; size_t majTaille = 0; uint8_t majPos = 0, majNTete = 0, majTete[36]; bool majLit = false;
const char MAJ_MOTIF[] = "QQFCFQWaRTQI<";   // repère des programmes de l'appli, chaque lettre décalée de 2 (ainsi il n'est écrit qu'une fois dans le programme)
const uint8_t MAJ_SAUT[13] = {0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0};
String majMoi() { String s = String(PROG_ID).substring(13); s.remove(s.length() - 1); return s; }
// cherche le repère du montage dans le programme reçu (même coupé entre deux morceaux)
void majCherche(const uint8_t* b, size_t n) {
  for (size_t i = 0; i < n; i++) {
    char c = (char)b[i];
    if (majLit) { if (c == ';' || majIdLu.length() >= 40) majLit = false; else majIdLu += c; continue; }
    if (majIdLu.length()) return;
    while (majPos && c != MAJ_MOTIF[majPos] - 2) majPos = MAJ_SAUT[majPos - 1];
    if (c == MAJ_MOTIF[majPos] - 2 && ++majPos == 13) { majLit = true; majPos = 0; }
  }
}
void majPageGet() {
  String h = WIFI_PAGE_HAUT;
  uint32_t place = ESP.getFreeSketchSpace();
  h += "<h2>Mettre à jour le programme</h2><p>Appareil <b>" + String(NOM_RESEAU) + "</b> : programme du montage « " + majMoi() + " » (" + String((unsigned long)(ESP.getSketchSize() / 1024)) + " Ko)";
  if (place) h += ", place pour le nouveau : " + String((unsigned long)(place / 1024)) + " Ko";
  h += ".</p>";
  if (!place) h += "<p><b>Mise à jour sans câble impossible</b> : la carte a été programmée avec un schéma de partition sans mise à jour (« No OTA »). Au prochain téléversement par câble : Outils › Partition Scheme › un schéma « with OTA », par exemple « Minimal SPIFFS (1.9MB APP with OTA/190KB SPIFFS) ».</p>";
  else if (WiFi.status() != WL_CONNECTED) h += "<p><b>L'appareil n'est pas connecté à ta box</b> : choisis-la d'abord sur la page <a href=/wifi>Wi-Fi de l'appareil</a>, puis reviens ici depuis ta box.</p>";
  else {
    h += "<form method=post action=/maj enctype=multipart/form-data onsubmit=\"var f=this.bin.files[0],e=document.getElementById('e');if(!f){e.textContent='Choisis le fichier .bin.';return false}if(!/\\.bin$/i.test(f.name)||/bootloader|partitions|merged|boot_app0/i.test(f.name)){e.textContent='Pas ce fichier : prends celui qui finit par .ino.bin';return false}this.b.disabled=true;e.textContent='Envoi en cours, patiente : ne ferme pas cette page.'\">";
    h += "<p><b>1.</b> Le fichier du nouveau programme (il finit par <b>.ino.bin</b> : voir plus bas comment l'obtenir) :<br><input type=file name=bin accept=.bin style='width:100%;padding:8px 0'></p>";
    h += "<p><b>2.</b> Par sécurité, mot de passe de la box (" + wifiHtml(WiFi.SSID()) + ") :<br><input name=x type=password maxlength=63 style='width:100%;padding:8px;box-sizing:border-box'></p>";
    h += "<p><button name=b style='padding:10px 16px;font-size:16px'>Installer le nouveau programme</button> <span id=e style='color:#a00'></span></p>";
    h += "<details><summary style='font-size:14px'>Programme d'un autre montage, ou à toi ?</summary><p style='font-size:14px'>L'appareil refuse un programme qui n'est pas le sien. Pour le remplacer quand même : <label><input type=checkbox name=f value=1> installer quand même</label></p></details></form>";
  }
  h += "<h3>Comment avoir le fichier .ino.bin ?</h3><ol style='padding-left:20px'>";
  h += "<li>Dans l'appli Atelier Créateur : ouvre ce montage (ou ton projet) et copie le programme.</li>";
  h += "<li>Dans Arduino IDE : ouvre le croquis de cet appareil, colle le programme (Ctrl+A puis Ctrl+V) et enregistre (Ctrl+S). Garde la même carte qu'au premier téléversement (Outils › Carte).</li>";
  h += "<li>Croquis › <b>Exporter les binaires compilés</b> (Export Compiled Binary, <b>Alt+Ctrl+S</b>) : attends la fin de la compilation.</li>";
  h += "<li>Croquis › <b>Afficher le dossier des croquis</b> (Alt+Ctrl+K) : ouvre le dossier <b>build</b>, puis le dossier qui est dedans (ex. esp32.esp32.esp32). Le bon fichier finit par <b>.ino.bin</b>. Windows cache souvent « .bin » : c'est alors le fichier « nom.ino » de type « Fichier BIN », pas ceux qui contiennent bootloader, merged ou partitions.</li>";
  h += "<li>Reviens sur cette page, choisis ce fichier, tape le mot de passe de la box, « Installer ». L'appareil redémarre tout seul (ses sorties s'arrêtent quelques secondes).</li></ol>";
  h += "<p style='font-size:13px;color:#555'>Si l'envoi échoue, rien n'est installé : l'ancien programme continue. Le Wi-Fi gardé dans la carte reste en place.</p><p><a href=/>Retour à la page de l'appareil</a></p></body>";
  ${o.srv}.send(200, "text/html; charset=utf-8", h);
}
void majRecoit() {
  HTTPUpload& u = ${o.srv}.upload();
  if (u.status == UPLOAD_FILE_START) {
    if (Update.isRunning()) Update.abort();
    majErr = ""; majIdLu = ""; majTaille = 0; majPos = 0; majNTete = 0; majLit = false;
    String f = u.filename; f.toLowerCase();
    if (WiFi.status() != WL_CONNECTED) majErr = "L'appareil n'est pas connecté à ta box : choisis-la d'abord sur la page Wi-Fi de l'appareil.";
    else if (!f.endsWith(".bin") || f.indexOf("bootloader") >= 0 || f.indexOf("partitions") >= 0 || f.indexOf("merged") >= 0 || f.indexOf("boot_app0") >= 0) majErr = "Ce n'est pas le bon fichier : prends celui qui finit par .ino.bin (pas bootloader, partitions ni merged).";
    else if (!Update.begin(UPDATE_SIZE_UNKNOWN)) majErr = String("Pas de place dans la carte pour un nouveau programme (") + Update.errorString() + ").";
  } else if (u.status == UPLOAD_FILE_WRITE) {
    if (majErr.length()) return;
    if (majNTete < 36) {   // début du fichier : en-tête d'un programme ESP32 (0xE9) et description de l'application (0xABCD5432)
      for (size_t i = 0; i < u.currentSize && majNTete < 36; i++) majTete[majNTete++] = u.buf[i];
      if (majNTete == 36 && (majTete[0] != 0xE9 || majTete[32] != 0x32 || majTete[33] != 0x54 || majTete[34] != 0xCD || majTete[35] != 0xAB)) {
        majErr = "Ce fichier n'est pas un programme pour cette carte : prends celui qui finit par .ino.bin."; Update.abort(); return;
      }
    }
    majCherche(u.buf, u.currentSize);
    if (Update.write(u.buf, u.currentSize) != u.currentSize) { majErr = String("La carte refuse d'écrire ce fichier (") + Update.errorString() + ")."; Update.abort(); return; }
    majTaille += u.currentSize;
  } else if (u.status == UPLOAD_FILE_ABORTED) {
    majErr = "Envoi interrompu : recommence."; if (Update.isRunning()) Update.abort();
  }
}
// fichier entièrement reçu : mot de passe de la box, bon montage, puis installation et redémarrage
void majFin() {
  String err = majErr, moi = majMoi();
  if (!err.length() && ${o.srv}.arg("x") != wifiMdpActuel) err = "Mot de passe de la box faux : rien n'est installé.";
  if (!err.length() && (majNTete < 36 || majTaille < 100000UL)) err = "Fichier vide ou trop petit pour être un programme : prends celui qui finit par .ino.bin.";
  if (!err.length() && !${o.srv}.hasArg("f")) {
    if (!majIdLu.length()) err = "Ce programme ne vient pas de l'appli (ou d'une version d'avant la 9.45) : rien n'est installé. Pour l'installer quand même, coche la case en bas du formulaire.";
    else if (majIdLu != moi) err = "Ce fichier est le programme d'un autre montage (" + wifiHtml(majIdLu) + "), pas celui de cet appareil (" + moi + ") : rien n'est installé.";
  }
  if (!err.length() && !Update.end(true)) err = String("La carte refuse ce programme (") + Update.errorString() + ") : rien n'est installé.";
  unsigned long ko = majTaille / 1024;
  majErr = ""; majIdLu = ""; majTaille = 0; majNTete = 0; majPos = 0; majLit = false;
  if (err.length()) {
    if (Update.isRunning()) Update.abort();
    ${o.srv}.send(err.startsWith("Mot de passe") ? 403 : 400, "text/html; charset=utf-8", String(WIFI_PAGE_HAUT) + "<h2>Mise à jour refusée</h2><p>" + err + "</p><p>Le programme actuel continue de tourner.</p><p><a href=/maj>Retour</a></p></body>");
    return;
  }
  ${o.srv}.sendHeader("Connection", "close");
  ${o.srv}.send(200, "text/html; charset=utf-8", String(WIFI_PAGE_HAUT) + "<meta http-equiv=refresh content='30;url=/'><h2>Programme installé</h2><p>Nouveau programme reçu (" + String(ko) + " Ko) : l'appareil redémarre avec. Cette page revient toute seule dans 30 secondes.</p><p>Le Wi-Fi gardé dans la carte reste en place.</p></body>");
  Serial.println("Mise a jour sans cable : nouveau programme installe, redemarrage");
  delay(1500); ESP.restart();
}
` :"void wifiDebut(const char* nom, const char* mdp) { wifiReseau(); WiFi.begin(nom, mdp); }\n"}String wifiRaison() {
  int r = wifiCode;
  if (!r || WiFi.status() == WL_CONNECTED) return "";
  if (r == 201 || r == 210 || r == 211 || r == 212) return "Box introuvable";
  if (r == 15 || r == 23 || r == 202 || r == 204) return "Mot de passe refuse";
  if (r == 2 || r == 4 || r == 203 || r == 205 || r == 208 || r == 209) return "La box refuse";
  if (r == 200) return "Signal perdu";
  return "Box : code " + String(r);
}
` + (o.dort ? "" : String.raw`unsigned long tWifiVoyant = 0, tWifiEtat = 0; bool wifiAvant = false; int wifiCodeAvant = 0;
` + (o.ecran ? String.raw`bool wifiClic = false, wifiVoyantOk = false; unsigned long finWifiEtat = 0; uint8_t sauveEcran[1024];
int tailleEcran() { int n = ecran.width() * ((ecran.height() + 7) / 8); return n > 1024 ? 1024 : n; }
// voyant en haut à droite : 3 barres = connecté à la box ; croix qui clignote = pas de box
void wifiDessinVoyant() {
  int x = ecran.width() - 7;
  ecran.fillRect(x, 0, 7, 7, SSD1306_BLACK);
  if (WiFi.status() == WL_CONNECTED) { ecran.fillRect(x, 4, 2, 3, SSD1306_WHITE); ecran.fillRect(x + 3, 2, 2, 5, SSD1306_WHITE); ecran.fillRect(x + 6, 0, 1, 7, SSD1306_WHITE); }
  else if (wifiClic) { ecran.drawLine(x, 0, x + 6, 6, SSD1306_WHITE); ecran.drawLine(x, 6, x + 6, 0, SSD1306_WHITE); }
}
// sans box : l'état du Wi-Fi en plein écran
void wifiEcranEtat() {
  ecran.clearDisplay(); ecran.setTextSize(1); ecran.setTextColor(SSD1306_WHITE);
  ecran.setCursor(0, 0); ecran.print("Wi-Fi : pas de box");
  String r = wifiRaison(); ecran.setCursor(0, 13); ecran.print(r.length() ? r : String("Box en attente"));
  ecran.setCursor(0, 26); ecran.print("Box : "); ecran.print(String(${o.nomC}) == "${o.defNom}" ? String("a regler (programme)") : String(${o.nomC}).substring(0, 15));
  if (WiFi.getMode() == WIFI_AP || WiFi.getMode() == WIFI_AP_STA) { ecran.setCursor(0, 39); ecran.print("Secours : "); ecran.print(WiFi.softAPSSID()); ecran.setCursor(0, 52); ecran.print("${o.page ? "192.168.4.1/wifi" : "http://192.168.4.1"}"); }
  else { ecran.setCursor(0, 39); ecran.print("Nouvel essai /minute"); }
}
// chaque affichage du programme passe par ici : voyant Wi-Fi, ou l'état du Wi-Fi pendant ses 8 s
void ecranAffiche() {
  if (finWifiEtat) { memcpy(sauveEcran, ecran.getBuffer(), tailleEcran()); wifiEcranEtat(); } else wifiDessinVoyant();
  ecran.display();
}
` : "") + String.raw`// moniteur série : chaque changement du Wi-Fi (avec l'adresse de la page)${o.ecran ? " ; écran : voyant et état du Wi-Fi" : ""}
void wifiVoyant() {
  bool ok = WiFi.status() == WL_CONNECTED;
  if (ok != wifiAvant || (!ok && wifiCode != wifiCodeAvant)) {
    wifiAvant = ok; wifiCodeAvant = wifiCode;
    if (ok) {
      wifiCode = 0; wifiCodeAvant = 0;${o.page ? " wifiNote();" : ""}
      Serial.print("Wi-Fi OK : page de l'appareil http://"); Serial.print(WiFi.localIP()); Serial.print("  (ou http://"); Serial.print(NOM_RESEAU); Serial.println(".local)");${o.page ? `
      Serial.println("Changer de box : page /wifi ; mettre a jour le programme sans cable : page /maj");` : ""}
` + (o.mdns ? String.raw`      static bool mdns = false;
      if (!mdns && MDNS.begin(NOM_RESEAU)) { mdns = true;${o.web ? ` MDNS.addService("http", "tcp", 80);` : ""} }
` : "") + String.raw`    } else if (wifiCode) {
      Serial.print("Wi-Fi : "); Serial.print(wifiRaison()); Serial.print(" (code "); Serial.print((int)wifiCode);
      Serial.println(wifiCode == 15 || wifiCode == 202 || wifiCode == 204 ? ") : verifier le nom et le mot de passe en haut du programme${o.page ? " (ou page /wifi)" : ""}" : ")");
    }
  }
` + (o.ecran ? String.raw`  if (!ok && !finWifiEtat && millis() - tWifiEtat > (tWifiEtat ? 300000UL : 60000UL)) {
    tWifiEtat = millis(); finWifiEtat = millis() + 8000UL;
    memcpy(sauveEcran, ecran.getBuffer(), tailleEcran()); wifiEcranEtat(); ecran.display();
  }
  if (finWifiEtat && (ok || (long)(millis() - finWifiEtat) >= 0)) {   // fin des 8 s : l'écran du montage revient
    finWifiEtat = 0; memcpy(ecran.getBuffer(), sauveEcran, tailleEcran()); wifiVoyantOk = !ok; tWifiVoyant = 0;
  }
  if (!finWifiEtat && millis() - tWifiVoyant >= 1000UL) {
    tWifiVoyant = millis(); wifiClic = !wifiClic;
    if (!ok || !wifiVoyantOk) { wifiVoyantOk = ok; wifiDessinVoyant(); ecran.display(); }
  }
` : "") + "}\n");
  // nom de l'appareil prévu par le programme, sinon d'après le montage
  const NOMS_RESEAU = { e_chauffe_eau_solaire: "chauffe-eau", e_distributeur_croquettes: "croquettes", e_moniteur_batterie: "batterie", e_porte_poulailler: "poulailler", e_poulailler_web: "poulailler-web",
    e_arrosage_web: "arrosage-web", e_niveau_cuve: "cuve", e_thermo_alambic: "alambic", e_thermo_fumoir: "fumoir", e_compte_tours: "tour", e_radar_vitesse: "radar", e_boite_lettres: "boite-lettres", e_pompe_recup: "pompe-recup",
    e_pompe_fil_soleil: "pompe-solaire", e_production_solaire: "solaire", e_poulailler_securite: "poulailler-securite", e_compteur_pluie: "compteur-pluie", e_arrosage_meteo: "arrosage-meteo",
    e_tableau_bord: "maison", e_prise_energie: "prise", e_ph: "piscine-ph", e_journal_portes: "portes", e_recharge_surplus: "recharge", e_alarme_fosse: "fosse", e_alarme_gel: "gel", e_fuite_eau: "fuite", e_ventil_cave: "cave" };
  function nomDefaut(id, c) {
    const m = c.match(/const char\* HOSTNAME = "([^"]*)"/) || c.match(/MDNS\.begin\("([^"]*)"\)/) || c.match(/WiFi\.setHostname\("([^"]*)"\)/);
    return nomReseau(NOMS_RESEAU[id] || (m ? m[1] : String(id).replace(/^e_/, "").replace(/_/g, "-"))) || "atelier";
  }
  // adresse fixe proposée : même réseau que la box (d'après la dernière adresse vue), une adresse différente par montage
  const prefixeIP = (p) => { const m = String((G.APPAREIL_VU && G.APPAREIL_VU(p)) || "").match(/^(\d+\.\d+\.\d+)\.\d+$/); return m ? m[1] : "192.168.1"; };
  function reseauProg(id, p, c, dort) {
    const nom = nomReseau(p.reseau) || nomDefaut(id, c), pre = prefixeIP(p), ip = ipNet(p.ip) || pre + "." + (200 + Math.max(0, CONNECTES.indexOf(id)) % 50), box = ipNet(p.ipbox) || pre + ".1";
    return { nom, fixe: p.ipfixe === "fixe" && !dort, ip, box };
  }
  // empreinte d'un programme connecté (9.45) : l'appareil l'envoie à l'appli, qui sait ainsi s'il a le dernier programme.
  // Calculée sans le Wi-Fi (écrit à la copie), sans l'empreinte elle-même et sans l'adresse fixe quand elle ne sert pas
  // (elle suit la dernière adresse vue de l'appareil).
  const EMP_RE = /\\"p\\":\\"(?:@EMPREINTE@|[0-9a-f]{8})\\"/;
  function empreinteDe(c) {
    let s = String(c || "").replace(EMP_RE, '\\"p\\":\\"@EMPREINTE@\\"');
    if (/const bool IP_FIXE = false;/.test(s)) s = s.replace(/^const uint8_t IP_APPAREIL\[4\] = [^\n]*$/m, "");
    let h = 0x811c9dc5;
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
    return ("0000000" + h.toString(16)).slice(-8);
  }
  function ecritEmpreinte(c) { const e = empreinteDe(c); return { code: String(c || "").replace(EMP_RE, '\\"p\\":\\"' + e + '\\"'), e }; }
  function finitionCode(id, p, B) {
    ["code", "code2"].forEach((k) => { if (B[k]) B[k] = wifiReessai(oledFiable(B[k])); });
    reglagesCode(id, p, B);
    B.wifi = false;
    if (!CONNECTES.includes(id)) return;
    const k = ["code", "code2"].find((x) => B[x] && /#include <WiFi\.h>/.test(B[x]) && /\bWiFi\.begin\(/.test(B[x])); if (!k) return;
    let c = B[k];
    const nom = c.match(/const char\* (WIFI_NOM|WIFI_SSID) = "([^"]*)"/), mdp = c.match(/const char\* (WIFI_MDP|WIFI_PASS) = /);
    if (!nom || !mdp || /^#define WEB 0\b/m.test(c)) return;   // WEB 0 : version sans Wi-Fi (Arduino Nano)
    B.wifi = true; B.codeWifi = k;
    if (p.sujet && /const char\* NTFY_SUJET = "/.test(c)) c = c.replace(/(const char\* NTFY_SUJET = ")[^"]*(";)/, "$1" + p.sujet + "$2");
    c = c.replace(/i < 40 && WiFi\.status\(\) != WL_CONNECTED/g, "i < 120 && WiFi.status() != WL_CONNECTED");   // la box a 30 s pour répondre au démarrage
    if (!/#include <HTTPClient\.h>/.test(c.split(/^#if/m)[0])) c = c.replace("#include <WiFi.h>", "#include <WiFi.h>\n#include <HTTPClient.h>");   // (inclus deux fois : sans effet)
    B.dort = /void loop\(\) \{\s*\}/.test(c);
    const E = ETAT_APPLI[id] || ETAT_APPLI[ALIAS_APPLI[id]], etat = typeof E === "function" ? E(p, c) : E || (/\bString etatWeb\b/.test(c) ? "  return etatWeb;" : "  return \"En marche depuis \" + String(millis() / 3600000UL) + \" h\";");
    B.appliSujet = p.appli || "a-regler-dans-l-appli";   // sans nom secret (cas rare), rien n'est envoyé
    // Wi-Fi gardé dans la carte (9.44) : montages qui ont une page web et ne dorment pas
    const srvM = c.match(/\bWebServer\s+(\w+)\(80\)/), page = !!srvM && !B.dort && new RegExp("\\b" + srvM[1] + "\\.begin\\(\\);").test(c);
    const apM = c.match(/\bWiFi\.softAP\(([^;\n]*?)\);/), ap = apM ? apM[1] : `(String("Secours-") + NOM_RESEAU).c_str(), "atelier2024"`;
    B.pageWifi = page;
    if (page) {
      c = c.replace(/<\/body>/g, "<p style='font-size:13px'><a href=/wifi>Wi-Fi de l'appareil</a> &middot; <a href=/maj>Mettre &agrave; jour le programme</a></p></body>")
        .replace(new RegExp("\\b" + srvM[1] + "\\.begin\\(\\);"), (x) => `${srvM[1]}.on("/wifi", HTTP_GET, wifiPageGet); ${srvM[1]}.on("/wifi", HTTP_POST, wifiPagePost); ${srvM[1]}.on("/maj", HTTP_GET, majPageGet); ${srvM[1]}.on("/maj", HTTP_POST, majFin, majRecoit); ` + x)
        .replace(/page http:\/\/192\.168\.4\.1(?!\/)/g, "page http://192.168.4.1 (choisir la box : http://192.168.4.1/wifi)");
      if (!/#include <Preferences\.h>/.test(c)) c = c.replace("#include <WiFi.h>", "#include <WiFi.h>\n#include <Preferences.h>");
      if (!/#include <Update\.h>/.test(c)) c = c.replace("#include <WiFi.h>", "#include <WiFi.h>\n#include <Update.h>");   // mise à jour sans câble (9.45)
    }
    const aide = AIDE_APPLI({ id, sujet: B.appliSujet, min: p.appli ? Math.round(p.envApp != null ? p.envApp : 30) : 0, nom: nom[1], defNom: nom[2], mdp: mdp[1], etat, page });
    const i = c.search(/^void (setup|loop)\(\)/m);   // juste avant setup() (ou loop()) : toutes les variables du montage existent déjà
    c = c.slice(0, i) + aide.replace(/^\n/, "") + c.slice(i);
    if (B.dort) { const D = DORT_APPLI[id]; if (D) c = repl(c, typeof D === "function" ? D(p) : D); }
    else c = c.replace(/^void loop\(\) \{/m, "void loop() {\n  wifiSurveille(); envoiAppli(); wifiVoyant();   // box réessayée chaque minute si besoin ; état vers l'appli ; voyant Wi-Fi");
    // ---------- réseau (9.41) ----------
    const R = reseauProg(id, p, c, B.dort), ecranOK = !B.dort && /\bAdafruit_SSD1306 ecran\(/.test(c);
    B.nomReseau = R.nom; B.reseau = R;
    const mdnsProg = /\bMDNS\.begin\(/.test(c), web = /\bWebServer\s+\w+\(80\)/.test(c);
    c = c.replace(/(const char\* HOSTNAME = ")[^"]*(";)/, "$1" + R.nom + "$2")
      .replace(/WiFi\.setHostname\((?:HOSTNAME|"[^"]*")\);[ \t]*/g, "")   // le nom est donné par wifiDebut
      .replace(/\bMDNS\.begin\((?:HOSTNAME|"[^"]*")\)/g, "MDNS.begin(NOM_RESEAU)")
      .replace(/\bWiFi\.begin\(/g, "wifiDebut(");
    if (ecranOK) c = c.replace(/\becran\.display\(\)/g, "ecranAffiche()");
    if (!mdnsProg && web && !B.dort && !/#include <ESPmDNS\.h>/.test(c)) c = c.replace("#include <WiFi.h>", "#include <WiFi.h>\n#include <ESPmDNS.h>");
    const haut = RESEAU_HAUT({ nom: R.nom, fixe: R.fixe, ipA: octets(R.ip) || [192, 168, 1, 200], ipB: octets(R.box) || [192, 168, 1, 1], ecran: ecranOK, page, id });
    const lm = c.match(/^[^\n]*const char\* (?:WIFI_MDP|WIFI_PASS) = "[^"\n]*";[^\n]*\n/m);
    if (lm) c = c.slice(0, lm.index + lm[0].length) + haut + c.slice(lm.index + lm[0].length);
    const j = c.search(/^void (setup|loop)\(\)/m);
    c = c.slice(0, j) + RESEAU_FONCTIONS({ ecran: ecranOK, dort: B.dort, mdns: !mdnsProg && web, web, nomC: nom[1], defNom: nom[2], page, srv: page ? srvM[1] : "", ap }) + c.slice(j);
    const E9 = ecritEmpreinte(c); c = E9.code; B.empreinte = E9.e;   // l'appareil l'envoie à l'appli (« Mes appareils » : programme à jour ?)
    B[k] = c; B.ntfy = /\bNTFY_SUJET\b/.test(c);
    if (page) {   // réseau de secours de l'appareil, pour l'expliquer dans l'appli
      const a = (apM ? apM[1] : "").match(/^\s*"([^"]*)"\s*,\s*(?:"([^"]*)"|(\w+))\s*$/), v = a && a[3] ? (c.match(new RegExp("const char\\* " + a[3] + " = \"([^\"]*)\"")) || [])[1] : null;
      B.secours = a ? { nom: a[1], mdp: a[2] || v || "atelier2024" } : { nom: ("Secours-" + R.nom).slice(0, 32), mdp: "atelier2024" };
    }
  }
  G.KIT = { LIB, KITS, calc, html, progHTML, bind, bindCopie, cable, schema, fusible, oledFiable, nomSujet, auHasard, codeHasard, CONNECTES, empreinte: empreinteDe, ecritEmpreinte, ampliRadarCms };
})(window);
