/* Projets électroniques complets : matériel, câblage broche par broche, programme Arduino / ESP32 prêt à téléverser. */
(function (G) {
  "use strict";
  const P = [];
  const add = (o) => P.push(o);

  add({ id: "e_veilleuse_pir", titre: "Ruban LED à détection de mouvement (veilleuse, placard, couloir)", carte: "Arduino Nano (ou Uno)", niveau: "Débutant", liens: ["veilleuse_plexi", "dressing_modulaire", "lit_tiroirs"],
    resume: "Le ruban s'allume en douceur quand on passe, seulement s'il fait sombre, puis s'éteint tout seul après 1 minute.",
    materiel: [["Arduino Nano (clone USB-C)", 1, 6], ["Détecteur de mouvement PIR (HC-SR501 ou AM312)", 1, 3], ["MOSFET logique IRLZ44N", 1, 1.5], ["Photorésistance + résistance 10 kΩ", 1, 1], ["Résistances 220 Ω et 10 kΩ (grille du MOSFET)", 1, 0.5], ["Ruban LED 12 V blanc chaud (1 à 5 m)", 1, 12], ["Alimentation 12 V (2 A pour 5 m) + régulateur 5 V (ou alim USB pour le Nano)", 1, 10]],
    cablage: [["PIR OUT", "D2"], ["PIR VCC / GND", "5V / GND"], ["MOSFET grille (via 220 Ω, + 10 kΩ vers GND)", "D9"], ["MOSFET drain", "– du ruban LED"], ["MOSFET source", "GND commun (alim 12 V + Nano)"], ["+ du ruban LED", "+12 V"], ["Photorésistance", "entre 5V et A0 ; 10 kΩ entre A0 et GND"]],
    biblio: [], code: String.raw`// Ruban LED 12 V à détection de mouvement — Atelier Créateur (Oodadou)
const int PIN_PIR = 2;       // sortie du détecteur PIR
const int PIN_MOSFET = 9;    // grille du MOSFET (PWM)
const int PIN_LDR = A0;      // photorésistance : valeur basse = sombre
const int SEUIL_NUIT = 400;  // à ajuster : lis la valeur dans le moniteur série (9600 bauds)
const unsigned long DUREE = 60000UL; // reste allumé 60 s après le dernier mouvement
const int LUMI_MAX = 180;    // luminosité maxi (0 à 255)

unsigned long dernier = 0;
bool actif = false;
int lumi = 0;

void setup() {
  pinMode(PIN_PIR, INPUT);
  pinMode(PIN_MOSFET, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  int ldr = analogRead(PIN_LDR);
  bool nuit = ldr < SEUIL_NUIT;
  if (digitalRead(PIN_PIR) == HIGH && (nuit || actif)) { dernier = millis(); actif = true; }
  if (actif && millis() - dernier > DUREE) actif = false;
  int cible = actif ? LUMI_MAX : 0;
  if (lumi < cible) lumi++;            // allumage progressif
  else if (lumi > cible) lumi--;       // extinction progressive
  analogWrite(PIN_MOSFET, lumi);

  static unsigned long t = 0;
  if (millis() - t > 1000) { t = millis(); Serial.print("Lumiere ambiante : "); Serial.println(ldr); }
  delay(8);
}
`,
    etapes: ["Monter le circuit sur une plaque d'essai avant de souder.", "Téléverser le programme, ouvrir le moniteur série : noter la valeur de lumière de jour et de nuit, régler SEUIL_NUIT entre les deux.", "Souder sur une plaque à pastilles, ranger dans un boîtier (à imprimer en 3D : « Boîtier pour carte électronique »).", "Ruban collé dans un profilé alu ou diffuseur (impression 3D : « Profilé / diffuseur pour ruban LED »)."] });

  add({ id: "e_lampe_tactile", titre: "Lampe tactile à 4 intensités", carte: "Arduino Nano", niveau: "Débutant", liens: ["lampe_tranches", "lampe_bureau_bois", "applique_bois", "suspension_lattes"],
    resume: "Un capteur tactile caché sous le bois : une touche = intensité suivante, appui long = extinction.",
    materiel: [["Arduino Nano", 1, 6], ["Capteur tactile capacitif TTP223", 1, 1], ["MOSFET IRLZ44N + résistances 220 Ω / 10 kΩ", 1, 2], ["Ruban ou module LED 12 V", 1, 8], ["Alimentation 12 V + régulateur 5 V", 1, 8]],
    cablage: [["TTP223 SIG", "D3"], ["TTP223 VCC / GND", "5V / GND"], ["MOSFET grille (220 Ω)", "D9"], ["Drain → – des LED ; source → GND", ""]],
    biblio: [], code: String.raw`// Lampe tactile 4 intensités — Atelier Créateur (Oodadou)
const int PIN_TOUCHE = 3, PIN_MOSFET = 9;
const int NIVEAUX[] = {0, 40, 110, 255};
int niveau = 0, lumi = 0;

void setup() { pinMode(PIN_TOUCHE, INPUT); pinMode(PIN_MOSFET, OUTPUT); }

void loop() {
  if (digitalRead(PIN_TOUCHE) == HIGH) {
    unsigned long t = millis();
    while (digitalRead(PIN_TOUCHE) == HIGH) { if (millis() - t > 800) break; }
    if (millis() - t > 800) niveau = 0;          // appui long : extinction
    else niveau = (niveau + 1) % 4;              // appui court : intensité suivante
    while (digitalRead(PIN_TOUCHE) == HIGH) {}   // attendre le relâchement
    delay(50);
  }
  int cible = NIVEAUX[niveau];
  if (lumi < cible) lumi++; else if (lumi > cible) lumi--;
  analogWrite(PIN_MOSFET, lumi);
  delay(4);
}
`,
    etapes: ["Le TTP223 détecte le doigt à travers 3 à 5 mm de bois : le coller sous le pied ou le plateau.", "Programme réglable : modifier le tableau NIVEAUX pour d'autres intensités.", "Partie 230 V (si lampe secteur) : ne jamais la commuter avec ce montage ; rester en 12 V."] });

  add({ id: "e_escalier", titre: "Éclairage d'escalier progressif (marche par marche)", carte: "Arduino Nano ou ESP32", niveau: "Intermédiaire", liens: ["escalier_quart", "escalier_meunier"],
    resume: "Deux détecteurs (en haut, en bas) : les marches s'allument une à une dans le sens de la marche, puis s'éteignent pareil.",
    materiel: [["Arduino Nano ou ESP32", 1, 7], ["Détecteurs PIR AM312 (petits)", 2, 4], ["Ruban LED adressable WS2812B 5 V (60 LED/m)", 1, 20], ["Alimentation 5 V (≈ 0,3 A par mètre à luminosité modérée)", 1, 15], ["Condensateur 1000 µF + résistance 330 Ω (protection)", 1, 1]],
    cablage: [["PIR bas OUT", "D2"], ["PIR haut OUT", "D3"], ["Ruban DIN (via 330 Ω)", "D6"], ["Ruban 5V / GND", "alim 5 V (condensateur 1000 µF entre + et –) ; GND commun avec la carte"]],
    biblio: ["Adafruit NeoPixel"], code: String.raw`// Éclairage d'escalier progressif — Atelier Créateur (Oodadou)
#include <Adafruit_NeoPixel.h>
const int PIN_LED = 6, PIR_BAS = 2, PIR_HAUT = 3;
const int MARCHES = 14;          // nombre de marches
const int LED_PAR_MARCHE = 10;   // LED sous chaque marche
const unsigned long DUREE = 20000UL;  // reste allumé 20 s après le dernier passage
Adafruit_NeoPixel ruban(MARCHES * LED_PAR_MARCHE, PIN_LED, NEO_GRB + NEO_KHZ800);

void marche(int m, uint32_t c) { for (int i = 0; i < LED_PAR_MARCHE; i++) ruban.setPixelColor(m * LED_PAR_MARCHE + i, c); }
void vague(bool montee, bool allumer) {
  uint32_t c = allumer ? ruban.Color(255, 150, 60) : 0;   // blanc chaud
  for (int k = 0; k < MARCHES; k++) { marche(montee ? k : MARCHES - 1 - k, c); ruban.show(); delay(70); }
}

void setup() {
  pinMode(PIR_BAS, INPUT); pinMode(PIR_HAUT, INPUT);
  ruban.begin(); ruban.setBrightness(80); ruban.show();
}

void loop() {
  bool bas = digitalRead(PIR_BAS), haut = digitalRead(PIR_HAUT);
  if (bas || haut) {
    bool montee = bas;
    vague(montee, true);
    unsigned long t = millis();
    while (millis() - t < DUREE) { if (digitalRead(PIR_BAS) || digitalRead(PIR_HAUT)) t = millis(); delay(50); }
    vague(montee, false);
  }
}
`,
    etapes: ["Un morceau de ruban sous chaque marche, reliés en série (DOUT → DIN de la marche suivante).", "Injecter le 5 V tous les 3 m environ (sinon les dernières LED jaunissent).", "Régler MARCHES et LED_PAR_MARCHE ; luminosité 80/255 suffit et limite la consommation."] });

  add({ id: "e_meteo", titre: "Station météo d'intérieur / atelier (température, humidité, pression, tendance)", carte: "ESP32 (ou Arduino Nano)", niveau: "Débutant", liens: ["boitier_electronique"],
    resume: "Écran OLED : température, humidité, pression et tendance « beau temps / dégradation » calculée sur 3 h. Utile aussi pour surveiller le séchage du bois.",
    materiel: [["ESP32 DevKit (ou Nano)", 1, 7], ["Capteur BME280 (I2C)", 1, 5], ["Écran OLED 0,96\" SSD1306 I2C", 1, 4]],
    cablage: [["BME280 et OLED : SDA", "GPIO 21 (Nano : A4)"], ["BME280 et OLED : SCL", "GPIO 22 (Nano : A5)"], ["VCC / GND", "3V3 / GND"]],
    biblio: ["Adafruit BME280 Library", "Adafruit SSD1306", "Adafruit GFX Library"], code: String.raw`// Station météo BME280 + OLED — Atelier Créateur (Oodadou)
#include <Wire.h>
#include <Adafruit_BME280.h>
#include <Adafruit_SSD1306.h>
Adafruit_BME280 bme;
Adafruit_SSD1306 ecran(128, 64, &Wire, -1);
float pHist[24]; int nH = 0; unsigned long tH = 0;

void setup() {
  Serial.begin(115200);
  Wire.begin();
  if (!bme.begin(0x76)) Serial.println("BME280 non trouve (essayer l'adresse 0x77)");
  ecran.begin(SSD1306_SWITCHCAPVCC, 0x3C);
  ecran.setTextColor(SSD1306_WHITE);
}

void loop() {
  float t = bme.readTemperature(), h = bme.readHumidity(), p = bme.readPressure() / 100.0;
  if (nH == 0 || millis() - tH > 3600000UL) {            // une valeur de pression par heure
    tH = millis();
    if (nH < 24) pHist[nH++] = p; else { for (int i = 1; i < 24; i++) pHist[i - 1] = pHist[i]; pHist[23] = p; }
  }
  float d = nH > 3 ? p - pHist[nH - 4] : 0;               // évolution sur 3 h
  const char* prev = d > 1.5 ? "Beau temps" : d < -1.5 ? "Degradation" : "Stable";

  ecran.clearDisplay();
  ecran.setTextSize(2); ecran.setCursor(0, 0); ecran.print(t, 1); ecran.print(" C");
  ecran.setTextSize(1);
  ecran.setCursor(0, 22); ecran.print("Humidite : "); ecran.print(h, 0); ecran.print(" %");
  ecran.setCursor(0, 34); ecran.print("Pression : "); ecran.print(p, 0); ecran.print(" hPa");
  ecran.setCursor(0, 50); ecran.print(prev);
  ecran.display();
  delay(5000);
}
`,
    etapes: ["Placer le capteur loin de la carte (elle chauffe un peu) : fil de 10 cm.", "Bois pour meubles : humidité de l'air 40–60 % dans l'atelier = bois stable.", "Boîtier imprimé en 3D avec ouïes ou cadre bois ajouré."] });

  add({ id: "e_arrosage", titre: "Arrosage automatique (capteur d'humidité du sol + pompe)", carte: "Arduino Nano ou ESP32", niveau: "Débutant", liens: ["bac_reserve_eau", "jardiniere", "jardiniere_haute", "table_culture", "potager_keyhole", "jardiniere_angle"],
    resume: "Mesure l'humidité de la terre, arrose quelques secondes si c'est sec, attend 30 min avant de recommencer ; s'arrête si le réservoir est vide.",
    materiel: [["Arduino Nano", 1, 6], ["Capteur d'humidité capacitif v1.2 (pas le modèle à fourche qui rouille)", 1, 3], ["Module relais 1 voie 5 V (ou MOSFET)", 1, 2], ["Mini-pompe 12 V + tuyau Ø 8", 1, 8], ["Flotteur (interrupteur de niveau)", 1, 3], ["Alimentation 12 V + régulateur 5 V", 1, 8]],
    cablage: [["Capteur AOUT", "A0"], ["Capteur VCC / GND", "5V / GND"], ["Relais IN", "D7"], ["Flotteur", "entre D4 et GND"], ["Pompe", "+12 V → COM du relais, NO → + pompe ; – pompe → GND"]],
    biblio: [], code: String.raw`// Arrosage automatique — Atelier Créateur (Oodadou)
const int PIN_SOL = A0, PIN_RELAIS = 7, PIN_NIVEAU = 4;
const bool RELAIS_ACTIF_BAS = false;   // mettre true si le relais s'enclenche sur LOW
int SEC = 520, HUMIDE = 260;           // à calibrer : capteur à l'air libre (SEC) et dans un verre d'eau (HUMIDE)
const int SEUIL = 35;                  // arroser sous 35 % d'humidité
const unsigned long ARROSAGE = 8000UL; // durée d'arrosage : 8 s
const unsigned long PAUSE = 1800000UL; // puis attendre 30 min que l'eau diffuse

unsigned long dernier = 0; bool deja = false;
void pompe(bool on) { digitalWrite(PIN_RELAIS, (on != RELAIS_ACTIF_BAS) ? HIGH : LOW); }

void setup() {
  pinMode(PIN_RELAIS, OUTPUT); pompe(false);
  pinMode(PIN_NIVEAU, INPUT_PULLUP);
  Serial.begin(9600);
}

void loop() {
  int brut = analogRead(PIN_SOL);
  int pct = constrain(map(brut, SEC, HUMIDE, 0, 100), 0, 100);
  bool eau = digitalRead(PIN_NIVEAU) == LOW;     // flotteur fermé = il reste de l'eau
  Serial.print("Valeur brute : "); Serial.print(brut); Serial.print("  humidite : "); Serial.print(pct); Serial.println(" %");
  if (pct < SEUIL && eau && (!deja || millis() - dernier > PAUSE)) {
    pompe(true); delay(ARROSAGE); pompe(false);
    dernier = millis(); deja = true;
  }
  if (!eau) Serial.println("Reservoir vide !");
  delay(10000);
}
`,
    etapes: ["Calibrer : noter la valeur brute capteur dans l'air (SEC) puis dans l'eau (HUMIDE), les reporter dans le programme.", "Planter le capteur à 5–8 cm de profondeur, électronique hors de la terre et protégée de la pluie (vernis ou gaine).", "Réservoir : récupérateur d'eau ou bidon ; le flotteur coupe la pompe à sec (elle chaufferait)."] });

  add({ id: "e_niveau_cuve", titre: "Niveau de cuve / récupérateur d'eau (ultrasons)", carte: "ESP32", niveau: "Intermédiaire", liens: ["bac_reserve_eau", "support_cuve"],
    resume: "Un capteur ultrason étanche au-dessus de l'eau : affiche le pourcentage et les litres restants.",
    materiel: [["ESP32 DevKit", 1, 7], ["Capteur ultrason étanche JSN-SR04T", 1, 8], ["Écran OLED 0,96\" SSD1306", 1, 4], ["Résistances 1 kΩ et 2 kΩ (pont diviseur ECHO)", 1, 0.5], ["Alimentation USB 5 V ou batterie + panneau solaire", 1, 8]],
    cablage: [["JSN TRIG", "GPIO 5"], ["JSN ECHO (via 1 kΩ, 2 kΩ vers GND)", "GPIO 18"], ["JSN 5V / GND", "VIN (5 V) / GND"], ["OLED SDA / SCL", "GPIO 21 / 22"]],
    biblio: ["Adafruit SSD1306", "Adafruit GFX Library"], code: String.raw`// Niveau de cuve à ultrasons — Atelier Créateur (Oodadou)
#include <Wire.h>
#include <Adafruit_SSD1306.h>
const int TRIG = 5, ECHO = 18;
const float HAUTEUR_CUVE = 100.0;  // cm entre le capteur et le fond
const float VIDE_HAUT = 20.0;      // cm entre le capteur et le niveau « plein » (zone morte du capteur : 20 cm)
const float LITRES_PLEIN = 1000.0; // volume quand la cuve est pleine
Adafruit_SSD1306 ecran(128, 64, &Wire, -1);

float mesure() {
  digitalWrite(TRIG, LOW); delayMicroseconds(5);
  digitalWrite(TRIG, HIGH); delayMicroseconds(20); digitalWrite(TRIG, LOW);
  long d = pulseIn(ECHO, HIGH, 30000);
  return d * 0.0343 / 2.0;   // cm
}

void setup() {
  pinMode(TRIG, OUTPUT); pinMode(ECHO, INPUT);
  Serial.begin(115200);
  ecran.begin(SSD1306_SWITCHCAPVCC, 0x3C); ecran.setTextColor(SSD1306_WHITE);
}

void loop() {
  float s = 0; int n = 0;
  for (int i = 0; i < 5; i++) { float d = mesure(); if (d > 0) { s += d; n++; } delay(60); }
  ecran.clearDisplay(); ecran.setCursor(0, 0);
  if (!n) { ecran.setTextSize(1); ecran.print("Pas d'echo : verifier le capteur"); }
  else {
    float d = s / n;
    float pct = constrain((HAUTEUR_CUVE - d) / (HAUTEUR_CUVE - VIDE_HAUT) * 100.0, 0, 100);
    ecran.setTextSize(3); ecran.print((int)pct); ecran.print("%");
    ecran.setTextSize(1); ecran.setCursor(0, 40);
    ecran.print((int)(pct * LITRES_PLEIN / 100)); ecran.print(" L   ("); ecran.print(d, 0); ecran.print(" cm)");
  }
  ecran.display();
  delay(10000);
}
`,
    etapes: ["Fixer le capteur au couvercle, bien vertical, à 20 cm minimum au-dessus du niveau maxi (zone morte).", "Mesurer HAUTEUR_CUVE (capteur → fond) et reporter le volume utile de la cuve.", "Électronique à l'abri (boîtier étanche), câble du capteur jusqu'à 2,5 m."] });

  add({ id: "e_thermo_fumoir", titre: "Thermomètre de fumoir / four avec alarme", carte: "ESP32 ou Arduino Nano", niveau: "Débutant", liens: ["fumoir", "four_solaire", "chassis_fonderie", "brasero_cube", "plancha_metal"],
    resume: "Sonde thermocouple jusqu'à 1 000 °C, écran, et buzzer si la température sort de la plage choisie.",
    materiel: [["ESP32 ou Nano", 1, 7], ["Module MAX6675 + thermocouple type K", 1, 6], ["Écran OLED SSD1306", 1, 4], ["Buzzer actif 5 V", 1, 1]],
    cablage: [["MAX6675 SO / CS / SCK", "ESP32 : GPIO 19 / 5 / 18 (Nano : D12 / D10 / D13)"], ["MAX6675 VCC / GND", "3V3 (ou 5V) / GND"], ["OLED SDA / SCL", "GPIO 21 / 22 (Nano : A4 / A5)"], ["Buzzer +", "GPIO 4 (Nano : D4)"]],
    biblio: ["MAX6675 library (Adafruit)", "Adafruit SSD1306", "Adafruit GFX Library"], code: String.raw`// Thermomètre de fumoir avec alarme — Atelier Créateur (Oodadou)
#include <max6675.h>
#include <Wire.h>
#include <Adafruit_SSD1306.h>
const int SO = 19, CS = 5, SCK_ = 18;   // ESP32 (sur Nano : 12, 10, 13)
const int BUZZER = 4;
float MIN_C = 90, MAX_C = 120;          // fumage à chaud ; à froid : 20 à 30 °C
MAX6675 thermo(SCK_, CS, SO);
Adafruit_SSD1306 ecran(128, 64, &Wire, -1);

void setup() {
  pinMode(BUZZER, OUTPUT);
  ecran.begin(SSD1306_SWITCHCAPVCC, 0x3C); ecran.setTextColor(SSD1306_WHITE);
  delay(500);
}

void loop() {
  float t = thermo.readCelsius();
  bool alarme = !isnan(t) && (t < MIN_C || t > MAX_C);
  ecran.clearDisplay();
  ecran.setTextSize(3); ecran.setCursor(0, 0);
  if (isnan(t)) ecran.print("--"); else ecran.print(t, 0);
  ecran.setTextSize(1); ecran.print(" C");
  ecran.setCursor(0, 40); ecran.print("Plage "); ecran.print(MIN_C, 0); ecran.print(" - "); ecran.print(MAX_C, 0);
  if (alarme) { ecran.setCursor(0, 54); ecran.print(t < MIN_C ? "TROP FROID" : "TROP CHAUD"); }
  ecran.display();
  digitalWrite(BUZZER, alarme ? HIGH : LOW);
  delay(1000);
}
`,
    etapes: ["Sonde au cœur du fumoir, à hauteur des aliments, sans toucher la paroi.", "Électronique dehors, loin de la chaleur ; câble de thermocouple gainé fibre de verre.", "Régler MIN_C / MAX_C selon la recette (fumage à froid 20–30 °C, à chaud 80–120 °C)."] });

  add({ id: "e_porte_poulailler", titre: "Porte de poulailler automatique (lever / coucher du soleil)", carte: "Arduino Nano", niveau: "Intermédiaire", liens: ["poulailler", "poulailler_mobile"],
    resume: "Une photorésistance détecte le jour : la trappe monte le matin et descend le soir (après 10 min de lumière stable), arrêtée par 2 fins de course.",
    materiel: [["Arduino Nano", 1, 6], ["Motoréducteur 12 V lent (10–30 tr/min) + bobine de ficelle", 1, 12], ["Pont en H (module L298N ou DRV8871)", 1, 4], ["Fins de course (microrupteurs à levier)", 2, 2], ["Photorésistance + 10 kΩ", 1, 1], ["Batterie 12 V 7 Ah + panneau solaire 10 W + régulateur (ou alim secteur)", 1, 45]],
    cablage: [["Pont en H IN1 / IN2", "D8 / D9"], ["Moteur", "sorties OUT1 / OUT2 du pont"], ["Fin de course HAUT", "entre D2 et GND"], ["Fin de course BAS", "entre D3 et GND"], ["Photorésistance", "5V → LDR → A0 ; 10 kΩ entre A0 et GND"], ["Alim 12 V", "pont en H ; régulateur 5 V vers le Nano"]],
    biblio: [], code: String.raw`// Porte de poulailler automatique — Atelier Créateur (Oodadou)
const int LDR = A0, IN1 = 8, IN2 = 9, FC_HAUT = 2, FC_BAS = 3;   // fins de course câblées vers GND
int SEUIL_JOUR = 550, SEUIL_NUIT = 300;   // à calibrer avec le moniteur série (9600 bauds)
const unsigned long CONFIRME = 600000UL;  // 10 min de lumière stable avant de bouger
const unsigned long SECURITE = 15000UL;   // moteur coupé après 15 s quoi qu'il arrive

enum Etat { INCONNU, OUVERTE, FERMEE } etat = INCONNU;
unsigned long depuis = 0; int tendance = 0;

void moteur(int s) { digitalWrite(IN1, s > 0 ? HIGH : LOW); digitalWrite(IN2, s < 0 ? HIGH : LOW); }
bool bouger(int sens, int fc) {
  unsigned long t = millis(); moteur(sens);
  while (digitalRead(fc) == HIGH) { if (millis() - t > SECURITE) { moteur(0); return false; } }
  moteur(0); return true;
}

void setup() {
  pinMode(IN1, OUTPUT); pinMode(IN2, OUTPUT); moteur(0);
  pinMode(FC_HAUT, INPUT_PULLUP); pinMode(FC_BAS, INPUT_PULLUP);
  Serial.begin(9600);
  if (digitalRead(FC_HAUT) == LOW) etat = OUVERTE; else if (digitalRead(FC_BAS) == LOW) etat = FERMEE;
}

void loop() {
  int l = analogRead(LDR);
  int t = l > SEUIL_JOUR ? 1 : (l < SEUIL_NUIT ? -1 : 0);
  if (t != tendance) { tendance = t; depuis = millis(); }
  if (t != 0 && millis() - depuis > CONFIRME) {
    if (t == 1 && etat != OUVERTE) { if (bouger(1, FC_HAUT)) etat = OUVERTE; else { etat = INCONNU; depuis = millis(); } }
    if (t == -1 && etat != FERMEE) { if (bouger(-1, FC_BAS)) etat = FERMEE; else { etat = INCONNU; depuis = millis(); } }
  }
  Serial.print("Lumiere : "); Serial.println(l);
  delay(2000);
}
`,
    etapes: ["Trappe guillotine en CP 10 dans deux coulisses (tasseaux rainurés), tirée par une ficelle enroulée sur l'axe du moteur.", "Fins de course en haut et en bas : le moteur s'arrête pile ; sécurité 15 s si un fin de course ne répond pas.", "Calibrer les seuils de lumière ; la porte se ferme ~10 min après la tombée de la nuit (les poules rentrent d'elles-mêmes au crépuscule).", "Vérifier chaque soir la première semaine qu'aucune poule ne reste dehors."] });

  add({ id: "e_wled", titre: "Ruban LED pilotable au téléphone (WLED, sans programmer)", carte: "ESP32 (ou ESP8266 D1 mini)", niveau: "Débutant", liens: ["miroir_led", "panneaux_hexa_led", "horloge_mots", "lampe_tranches"],
    resume: "Le logiciel libre WLED transforme un ESP32 en contrôleur de ruban adressable : couleurs, effets, minuteries, appli « WLED » gratuite, compatible domotique.",
    materiel: [["ESP32 DevKit ou D1 mini", 1, 6], ["Ruban WS2812B / SK6812 5 V", 1, 15], ["Alimentation 5 V dimensionnée", 1, 12], ["Résistance 330 Ω + condensateur 1000 µF", 1, 1]],
    cablage: [["Ruban DIN (330 Ω)", "GPIO 16 (D1 mini : GPIO 2)"], ["Ruban 5V / GND", "alim 5 V, GND commun avec l'ESP"]],
    biblio: [], code: "", etapes: ["Brancher l'ESP32 au PC avec Chrome ou Edge, aller sur install.wled.me et cliquer « Install » (aucun programme à écrire).", "Se connecter au Wi-Fi « WLED-AP » (mot de passe wled1234), entrer le Wi-Fi de la maison.", "Dans l'appli WLED : Config › LED Preferences : nombre de LED, broche 16, limite de courant de l'alimentation.", "Effets, palettes, minuteries (lever/coucher du soleil), et intégration Home Assistant si besoin."] });


  // ---------- autonomie : eau, énergie, serre ----------
  add({ id: "e_pompe_recup", auto: true, titre: "Pompe d'eau de pluie automatique (cuve → réservoir) avec sécurités", carte: "Arduino Nano", niveau: "Intermédiaire", liens: ["support_cuve_ibc", "socle_recuperateur", "abri_pompe"],
    resume: "Remplit tout seul un réservoir en hauteur (cuve IBC sur socle, château d'eau) depuis la cuve de pluie : flotteurs, arrêt si la cuve est vide, détection de fuite et de pompe désamorcée, compteur de litres.",
    materiel: [["Résistance 220 Ω (LED de défaut externe, option)", 1, 0.1], ["Arduino Nano", 1, 6], ["Module relais 1 voie 5 V (10 A)", 1, 3], ["Flotteurs à contact sec (interrupteurs de niveau)", 3, 4], ["Débitmètre YF-S201 (½\") ou YF-B5 (¾\")", 1, 6], ["Bouton poussoir étanche", 1, 2], ["Pompe : 12 V à membrane (batterie solaire) ou pompe de surface / immergée 230 V", 1, 45], ["Boîtier étanche IP65 + presse-étoupes", 1, 10], ["Alimentation 12 V → 5 V (convertisseur) ou alim USB", 1, 4], ["Câble 3 conducteurs, gaine", 1, 10]],
    cablage: [["Débitmètre : rouge / noir / jaune", "5V / GND / D2"], ["Flotteur bas de la cuve de pluie", "entre D4 et GND"], ["Flotteur bas du réservoir", "entre D5 et GND"], ["Flotteur haut du réservoir", "entre D6 et GND"], ["Relais IN / VCC / GND", "D7 / 5V / GND"], ["Bouton", "entre D8 et GND"], ["LED de défaut (+ 220 Ω)", "D13 (LED de la carte)"], ["Contact du relais (COM / NO)", "en série sur le + de la pompe 12 V (pompe 230 V : voir sécurité)"]],
    biblio: [], code: String.raw`// Pompe de transfert d'eau de pluie (cuve -> réservoir) avec sécurités — Atelier Créateur (Oodadou)
// Remplit un réservoir haut (cuve IBC sur socle, château d'eau) depuis la cuve de récupération.
// Sécurités : cuve vide, réservoir plein, marche trop longue (fuite), pas de débit (pompe désamorcée).
#include <EEPROM.h>

const int PIN_DEBIT = 2;        // débitmètre YF-S201 (fil jaune) : broche à interruption
const int PIN_CUVE_BAS = 4;     // flotteur bas de la cuve de pluie : fermé (LOW) = il reste de l'eau
const int PIN_RES_BAS = 5;      // flotteur bas du réservoir : ouvert (HIGH) = réservoir bas -> pomper
const int PIN_RES_HAUT = 6;     // flotteur haut du réservoir : fermé (LOW) = plein -> arrêter
const int PIN_RELAIS = 7;       // relais de la pompe
const bool RELAIS_ACTIF_BAS = true; // la plupart des modules relais s'activent à LOW
const int PIN_BOUTON = 8;       // bouton : marche forcée 2 min, ou acquitter un défaut
const int PIN_LED = 13;         // LED : fixe = pompe en marche, clignote = défaut

const bool AVEC_DEBIT = true;   // false si pas de débitmètre (sécurités de débit désactivées)
const float IMP_PAR_L = 450.0;  // YF-S201 : ~450 impulsions par litre (à calibrer avec un seau de 10 L)
const unsigned long MARCHE_MAX = 900000UL; // 15 min maxi d'affilée (sinon : fuite ?)
const unsigned long PAUSE_MIN = 120000UL;  // 2 min mini entre deux démarrages (protège le moteur)
const unsigned long AMORCAGE = 30000UL;    // au bout de 30 s, l'eau doit couler
const float DEBIT_MIN = 1.0;               // L/min : en dessous = désamorcée ou tuyau bouché
const unsigned long FORCE = 120000UL;      // durée de la marche forcée

// si un flotteur fonctionne à l'envers, inverser LOW / HIGH dans ces 3 fonctions
bool cuveOK() { return digitalRead(PIN_CUVE_BAS) == LOW; }
bool reservoirBas() { return digitalRead(PIN_RES_BAS) == HIGH; }
bool reservoirPlein() { return digitalRead(PIN_RES_HAUT) == LOW; }

enum Etat { ARRET, MARCHE, DEFAUT };
Etat etat = ARRET;
volatile unsigned long impulsions = 0;
unsigned long tDebut = 0, tArret = 0, tMesure = 0, impPrec = 0;
bool force = false;
float debit = 0;                 // L/min
unsigned long litres = 0, litresSauves = 0, litresEcrits = 0, cycles = 0;

void compte() { impulsions++; }
void pompe(bool on) { digitalWrite(PIN_RELAIS, (on ^ RELAIS_ACTIF_BAS) ? HIGH : LOW); }

void demarre(bool f) { force = f; etat = MARCHE; tDebut = millis(); pompe(true); cycles++; Serial.println(f ? "Marche forcee" : "Demarrage : reservoir bas"); }
void arrete(const char* pourquoi) { pompe(false); etat = ARRET; tArret = millis(); Serial.print("Arret : "); Serial.println(pourquoi); }
void defaut(const char* pourquoi) { pompe(false); etat = DEFAUT; Serial.print("DEFAUT : "); Serial.println(pourquoi); }

bool appui() {                    // appui court sur le bouton (anti-rebond simple)
  static bool avant = HIGH; bool b = digitalRead(PIN_BOUTON);
  bool front = (avant == HIGH && b == LOW); avant = b;
  if (front) delay(30);
  return front;
}

void setup() {
  pinMode(PIN_RELAIS, OUTPUT); pompe(false);
  pinMode(PIN_CUVE_BAS, INPUT_PULLUP); pinMode(PIN_RES_BAS, INPUT_PULLUP); pinMode(PIN_RES_HAUT, INPUT_PULLUP);
  pinMode(PIN_BOUTON, INPUT_PULLUP); pinMode(PIN_LED, OUTPUT);
  pinMode(PIN_DEBIT, INPUT_PULLUP);
  attachInterrupt(digitalPinToInterrupt(PIN_DEBIT), compte, FALLING);
  Serial.begin(9600);
  EEPROM.get(0, litres);
  if (litres == 0xFFFFFFFFUL) litres = 0;   // EEPROM neuve
  litresSauves = litres; litresEcrits = litres;
  tArret = millis() - PAUSE_MIN;            // autorise un démarrage immédiat
}

void loop() {
  unsigned long t = millis();
  // mesure du débit toutes les 5 s
  if (t - tMesure >= 5000) {
    noInterrupts(); unsigned long imp = impulsions; interrupts();
    float l = (imp - impPrec) / IMP_PAR_L; impPrec = imp;
    debit = l * 60000.0 / (t - tMesure); tMesure = t;
    litres = (unsigned long)(imp / IMP_PAR_L) + litresSauves;
    if (litres - litresEcrits >= 50 && etat != MARCHE) { EEPROM.put(0, litres); litresEcrits = litres; }  // sauvegarde tous les 50 L (hors marche)
    Serial.print("Debit "); Serial.print(debit, 1); Serial.print(" L/min | total "); Serial.print(litres); Serial.print(" L | cycles "); Serial.println(cycles);
  }
  bool b = appui();

  switch (etat) {
    case ARRET:
      digitalWrite(PIN_LED, LOW);
      if (b && cuveOK() && !reservoirPlein()) demarre(true);
      else if (cuveOK() && reservoirBas() && !reservoirPlein() && t - tArret > PAUSE_MIN) demarre(false);
      break;
    case MARCHE:
      digitalWrite(PIN_LED, HIGH);
      if (!cuveOK()) arrete("cuve de pluie vide");
      else if (reservoirPlein()) arrete("reservoir plein");
      else if (b) arrete("bouton");
      else if (force && t - tDebut > FORCE) arrete("fin de marche forcee");
      else if (t - tDebut > MARCHE_MAX) defaut("marche trop longue : fuite, flotteur bloque ?");
      else if (AVEC_DEBIT && t - tDebut > AMORCAGE && debit < DEBIT_MIN) defaut("pas de debit : pompe desamorcee, crepine ou tuyau bouche ?");
      break;
    case DEFAUT:
      digitalWrite(PIN_LED, (t / 300) % 2);
      if (b) { etat = ARRET; tArret = t; Serial.println("Defaut acquitte"); }
      break;
  }
}
`,
    etapes: ["Tester à sec sur la table : en fermant les flotteurs à la main, vérifier dans le moniteur série (9600 bauds) que la pompe démarre et s'arrête comme prévu.", "Calibrer le débitmètre : remplir un seau de 10 L, comparer avec le total affiché, corriger IMP_PAR_L.", "Flotteur bas de la cuve de pluie à 15 cm du fond : la pompe ne doit jamais aspirer la vase ni tourner à sec.", "Réservoir : flotteur bas aux 2/3, flotteur haut à 10 cm du bord ; trop-plein raccordé quand même (sécurité si un flotteur reste bloqué).", "Crépine flottante dans la cuve (aspire l'eau la plus propre, sous la surface) ; clapet anti-retour en sortie de pompe.", "Pompe 230 V : relais dans un boîtier fermé, câble et prise avec terre, différentiel 30 mA — ou plus simple : commander une prise connectée / un contacteur posé par un électricien."] });

  add({ id: "e_arrosage_web", auto: true, titre: "Arrosage automatique 4 zones pilotable au téléphone (page web, sans appli)", carte: "ESP32", niveau: "Intermédiaire", liens: ["bac_reserve_eau", "potager_keyhole", "support_cuve_ibc"],
    resume: "Un programme horaire par zone, réglable depuis le téléphone (navigateur), qui saute l'arrosage s'il pleut ou si la terre est humide, et s'arrête si la cuve est vide. Journal des arrosages.",
    materiel: [["ESP32 DevKit", 1, 7], ["Module 4 relais 5 V (+ 1 relais pour la pompe)", 1, 7], ["Électrovannes 12 V DC (ou 24 V AC d'arrosage)", 4, 9], ["Alimentation 12 V 2 A (+ convertisseur 5 V pour l'ESP32)", 1, 12], ["Détecteur de pluie (YL-83 / FC-37)", 1, 2], ["Capteur d'humidité du sol capacitif v1.2", 1, 3], ["Flotteur à contact sec (cuve)", 1, 4], ["Diodes 1N4007 (aux bornes de chaque électrovanne 12 V DC)", 5, 0.1], ["Boîtier étanche IP65 + presse-étoupes", 1, 12]],
    cablage: [["Relais zones 1 à 4 (IN1…IN4)", "GPIO 25, 26, 27, 14"], ["Relais pompe", "GPIO 13 (ou -1 dans le programme si gravité)"], ["Flotteur bas de la cuve", "entre GPIO 33 et GND"], ["Détecteur de pluie (sortie DO)", "GPIO 32 ; VCC 3,3 V ; GND"], ["Capteur d'humidité (AOUT)", "GPIO 34 ; VCC 3,3 V ; GND"], ["Électrovannes", "+12 V → contact NO du relais → vanne → GND (diode en inverse sur la vanne)"]],
    biblio: [], code: String.raw`// Arrosage automatique 4 zones, pilotable au téléphone (page web dans l'ESP32, sans appli) — Atelier Créateur (Oodadou)
// Programme horaire (heure par internet), report s'il pleut ou si le sol est humide, arrêt si la cuve est vide.
#include <WiFi.h>
#include <WebServer.h>
#include <ESPmDNS.h>
#include <Preferences.h>
#include <time.h>

const char* WIFI_NOM = "MonWifi";        // nom du Wi-Fi de la maison
const char* WIFI_MDP = "MotDePasse";     // son mot de passe
const char* AP_MDP = "arrosage123";      // sans Wi-Fi : réseau « Arrosage » créé par l'ESP32 (8 caractères mini)
const int NZ = 4;                        // nombre de zones (électrovannes)
const int VANNE[NZ] = {25, 26, 27, 14};  // relais des électrovannes 12 V / 24 V AC
const int PIN_POMPE = 13;                // relais de la pompe (-1 si l'eau arrive par gravité ou du réseau)
const bool RELAIS_ACTIF_BAS = true;      // la plupart des modules relais s'activent à LOW
const int PIN_CUVE = 33;                 // flotteur bas de la cuve : fermé (LOW) = il reste de l'eau
const int PIN_PLUIE = 32;                // détecteur de pluie (sortie DO) : LOW = il pleut
const int PIN_SOL = 34;                  // capteur d'humidité capacitif (analogique) ; -1 si aucun
const int SOL_SEC = 2800, SOL_HUMIDE = 1200; // calibrage : valeurs brutes lues sur la page (sec / dans l'eau)
const int SOL_ASSEZ = 60;                // % : au-dessus, on n'arrose pas

struct Prog { uint8_t h, m, jours; uint8_t duree[NZ]; };   // jours : bit 0 = dimanche … bit 6 = samedi
Prog prog = {7, 0, 0x7F, {10, 10, 10, 10}};
const char* NOMJ[7] = {"Dim", "Lun", "Mar", "Mer", "Jeu", "Ven", "Sam"};

Preferences prefs;
WebServer server(80);
int zone = -1;                 // zone en cours (-1 = rien)
unsigned long finZone = 0;     // millis() de fin de la zone en cours
bool cycle = false;            // cycle programmé : enchaîne les zones
time_t pauseJusqua = 0;        // pause pluie
int dernierJour = -1;
String journal = "";

void relais(int pin, bool on) { if (pin >= 0) digitalWrite(pin, (on ^ RELAIS_ACTIF_BAS) ? HIGH : LOW); }
bool eauDispo() { return digitalRead(PIN_CUVE) == LOW; }
bool pluie() { return digitalRead(PIN_PLUIE) == LOW; }
int humSol() { if (PIN_SOL < 0) return -1; return constrain(map(analogRead(PIN_SOL), SOL_SEC, SOL_HUMIDE, 0, 100), 0, 100); }

void note(const String& s) {
  struct tm t; char b[20] = "--/-- --:--";
  if (getLocalTime(&t, 10)) strftime(b, sizeof b, "%d/%m %H:%M", &t);
  journal = String(b) + " " + s + "<br>" + journal;
  if (journal.length() > 2000) journal = journal.substring(0, 2000);
  Serial.println(s);
}

void stopTout() { relais(PIN_POMPE, false); for (int i = 0; i < NZ; i++) relais(VANNE[i], false); zone = -1; cycle = false; }
void demarre(int z, int minutes) {
  for (int i = 0; i < NZ; i++) relais(VANNE[i], i == z);
  delay(300); relais(PIN_POMPE, true);     // vanne ouverte avant la pompe
  zone = z; finZone = millis() + (unsigned long)minutes * 60000UL;
  note("Zone " + String(z + 1) + " : " + String(minutes) + " min");
}
void suivante(int depuis) {
  for (int z = depuis; z < NZ; z++) if (prog.duree[z] > 0) { demarre(z, prog.duree[z]); return; }
  stopTout(); note("Programme terminé");
}

String page() {
  struct tm t; char h[24] = "heure inconnue";
  if (getLocalTime(&t, 10)) strftime(h, sizeof h, "%d/%m/%Y %H:%M", &t);
  String s;
  s.reserve(4000);
  s += "<!DOCTYPE html><html><head><meta charset='utf-8'><meta name='viewport' content='width=device-width'><title>Arrosage</title>";
  s += "<style>body{font-family:sans-serif;margin:12px;max-width:540px}button,input,select{font-size:16px;padding:6px;margin:3px}.b{background:#eef5e8;padding:10px;border-radius:8px;margin:8px 0}h3{margin:14px 0 4px}</style></head><body>";
  s += "<h2>Arrosage</h2><div class='b'>";
  s += h;
  s += "<br>Cuve : "; s += eauDispo() ? "eau OK" : "<b>VIDE</b>";
  s += " · Pluie : "; s += pluie() ? "oui" : "non";
  if (PIN_SOL >= 0) { s += " · Sol : " + String(humSol()) + " % (brut " + String(analogRead(PIN_SOL)) + ")"; }
  s += "<br>En cours : ";
  if (zone >= 0) s += "zone " + String(zone + 1) + ", encore " + String((finZone - millis()) / 60000UL + 1) + " min";
  else s += "rien";
  if (time(nullptr) < pauseJusqua) s += "<br><b>Pause pluie en cours</b> <a href='/reprise'>annuler</a>";
  s += "</div>";
  s += "<h3>Arroser maintenant</h3><form action='/go'>Zone <select name='z'>";
  for (int i = 0; i < NZ; i++) s += "<option value='" + String(i) + "'>" + String(i + 1) + "</option>";
  s += "</select> pendant <input name='m' type='number' value='10' min='1' max='120' style='width:70px'> min <button>Arroser</button></form>";
  s += "<form action='/cycle' style='display:inline'><button>Programme complet</button></form><form action='/stop' style='display:inline'><button>Tout arrêter</button></form><form action='/pause' style='display:inline'><button>Pause 48 h</button></form>";
  s += "<h3>Programme</h3><form action='/prog'>Départ à <input name='h' type='number' min='0' max='23' style='width:60px' value='" + String(prog.h) + "'> h ";
  s += "<input name='mi' type='number' min='0' max='59' style='width:60px' value='" + String(prog.m) + "'><br>";
  for (int i = 0; i < NZ; i++) s += "Zone " + String(i + 1) + " : <input name='d" + String(i) + "' type='number' min='0' max='120' style='width:70px' value='" + String(prog.duree[i]) + "'> min<br>";
  for (int j = 1; j <= 7; j++) { int d = j % 7; s += "<label><input type='checkbox' name='j" + String(d) + "'"; if (prog.jours & (1 << d)) s += " checked"; s += ">" + String(NOMJ[d]) + "</label> "; }
  s += "<br><button>Enregistrer</button></form><p style='color:#666'>Durée 0 = zone sautée. Le programme horaire a besoin du Wi-Fi (heure par internet).</p>";
  s += "<h3>Journal</h3><div class='b'>" + journal + "</div></body></html>";
  return s;
}
void retour() { server.sendHeader("Location", "/"); server.send(303); }

void setup() {
  Serial.begin(115200);
  for (int i = 0; i < NZ; i++) { pinMode(VANNE[i], OUTPUT); relais(VANNE[i], false); }
  if (PIN_POMPE >= 0) { pinMode(PIN_POMPE, OUTPUT); relais(PIN_POMPE, false); }
  pinMode(PIN_CUVE, INPUT_PULLUP); pinMode(PIN_PLUIE, INPUT_PULLUP);
  prefs.begin("arrosage", false);
  if (prefs.getBytesLength("prog") == sizeof(prog)) prefs.getBytes("prog", &prog, sizeof(prog));

  WiFi.mode(WIFI_STA); WiFi.begin(WIFI_NOM, WIFI_MDP);
  unsigned long t0 = millis();
  while (WiFi.status() != WL_CONNECTED && millis() - t0 < 20000) delay(250);
  if (WiFi.status() == WL_CONNECTED) {
    MDNS.begin("arrosage");
    Serial.print("Ouvrir http://arrosage.local ou http://"); Serial.println(WiFi.localIP());
  } else {
    WiFi.mode(WIFI_AP); WiFi.softAP("Arrosage", AP_MDP);
    Serial.println("Pas de Wi-Fi : se connecter au reseau Arrosage puis ouvrir http://192.168.4.1");
  }
  configTzTime("CET-1CEST,M3.5.0,M10.5.0/3", "pool.ntp.org");   // heure de Paris, été / hiver automatique

  server.on("/", []() { server.send(200, "text/html; charset=utf-8", page()); });
  server.on("/go", []() {
    int z = server.arg("z").toInt(), m = constrain((int)server.arg("m").toInt(), 1, 120);
    if (z >= 0 && z < NZ) { if (eauDispo()) { cycle = false; demarre(z, m); } else note("Refusé : cuve vide"); }
    retour(); });
  server.on("/cycle", []() { if (eauDispo() && zone < 0) { cycle = true; note("Programme lancé à la main"); suivante(0); } retour(); });
  server.on("/stop", []() { stopTout(); note("Arrêt manuel"); retour(); });
  server.on("/pause", []() { pauseJusqua = time(nullptr) + 48L * 3600L; note("Pause 48 h"); retour(); });
  server.on("/reprise", []() { pauseJusqua = 0; note("Pause annulée"); retour(); });
  server.on("/prog", []() {
    prog.h = constrain((int)server.arg("h").toInt(), 0, 23); prog.m = constrain((int)server.arg("mi").toInt(), 0, 59);
    prog.jours = 0; for (int j = 0; j < 7; j++) if (server.hasArg("j" + String(j))) prog.jours |= (1 << j);
    for (int i = 0; i < NZ; i++) prog.duree[i] = constrain((int)server.arg("d" + String(i)).toInt(), 0, 120);
    prefs.putBytes("prog", &prog, sizeof(prog)); note("Programme enregistré"); retour(); });
  server.begin();
  note("Démarrage");
}

void loop() {
  server.handleClient();
  if (zone >= 0) {
    if (!eauDispo()) { stopTout(); note("Arrêt : cuve vide"); }
    else if ((long)(millis() - finZone) >= 0) { int z = zone; if (cycle) suivante(z + 1); else { stopTout(); note("Zone " + String(z + 1) + " terminée"); } }
  }
  static unsigned long dv = 0;
  if (millis() - dv > 5000) {
    dv = millis();
    struct tm t;
    if (getLocalTime(&t, 10) && t.tm_hour == prog.h && t.tm_min == prog.m && t.tm_yday != dernierJour) {
      dernierJour = t.tm_yday;
      if (!(prog.jours & (1 << t.tm_wday))) return;
      if (time(nullptr) < pauseJusqua) note("Programme sauté : pause");
      else if (pluie()) note("Programme sauté : il pleut");
      else if (PIN_SOL >= 0 && humSol() >= SOL_ASSEZ) note("Programme sauté : sol humide (" + String(humSol()) + " %)");
      else if (!eauDispo()) note("Programme sauté : cuve vide");
      else if (zone < 0) { cycle = true; note("Départ du programme"); suivante(0); }
    }
  }
}
`,
    etapes: ["Mettre le nom et le mot de passe du Wi-Fi en haut du programme, téléverser, lire l'adresse dans le moniteur série (115200 bauds).", "Sur le téléphone (même Wi-Fi) : ouvrir http://arrosage.local (ou l'adresse affichée) ; l'ajouter à l'écran d'accueil comme un raccourci.", "Sans Wi-Fi au jardin : le téléphone se connecte au réseau « Arrosage » (mot de passe dans le programme) et ouvre http://192.168.4.1 — l'arrosage manuel marche, le programme horaire a besoin de l'heure (Wi-Fi).", "Calibrer le capteur d'humidité : lire la valeur brute sur la page, sonde sèche puis dans un verre d'eau ; reporter dans SOL_SEC / SOL_HUMIDE.", "Arroser tôt le matin (moins d'évaporation, feuilles sèches le soir) ; goutte-à-goutte : 30 à 60 min, voir le calculateur « Goutte-à-goutte ».", "Électrovannes 12 V DC : une diode 1N4007 à l'envers aux bornes de chacune (protège les relais) ; électrovannes 24 V AC : transformateur d'arrosage, pas de diode."] });

  add({ id: "e_moniteur_batterie", auto: true, titre: "Moniteur de batterie solaire (%, entrées / sorties, autonomie) avec écran et page web", carte: "ESP32", niveau: "Intermédiaire", liens: ["coffre_batteries", "support_panneau_solaire"],
    resume: "Mesure en continu la tension, le courant de charge et de décharge, la puissance, et calcule le % restant (comptage des ampères-heures, recalé à 100 % en fin de charge). Écran OLED + page sur le téléphone + alarme tension basse.",
    materiel: [["ESP32 DevKit", 1, 7], ["Module INA226 (mesure tension / courant, I2C)", 1, 4], ["Shunt externe 50 A / 75 mV", 1, 8], ["Écran OLED 0,96\" I2C (SSD1306)", 1, 4], ["Convertisseur 12 V → 5 V (buck, ≥ 1 A)", 1, 3], ["Buzzer actif 5 V", 1, 1], ["Fusible 2 A + porte-fusible (alimentation du montage)", 1, 3], ["Boîtier", 1, 6]],
    cablage: [["INA226 SDA / SCL", "GPIO 21 / GPIO 22"], ["INA226 VCC / GND", "3V3 / GND"], ["INA226 IN+ / IN–", "les deux petites vis du shunt (retirer la résistance R100 soudée sur le module)"], ["INA226 VBUS", "+ de la batterie (via fusible 2 A)"], ["Shunt", "sur le fil – de la batterie : tout le courant (panneaux et appareils) doit y passer"], ["OLED SDA / SCL / VCC / GND", "GPIO 21 / 22 / 3V3 / GND"], ["Buzzer", "GPIO 4 et GND"], ["ESP32 VIN", "5 V du convertisseur (alimenté par la batterie)"]],
    biblio: ["INA226 (Rob Tillaart)", "Adafruit SSD1306", "Adafruit GFX Library"], code: String.raw`// Moniteur de batterie solaire : tension, courant, puissance, % de charge, autonomie — écran + page web — Atelier Créateur (Oodadou)
// INA226 + shunt externe : mesure ce qui entre (panneaux) et ce qui sort (appareils) de la batterie.
#include <Wire.h>
#include <INA226.h>
#include <Adafruit_SSD1306.h>
#include <WiFi.h>
#include <WebServer.h>
#include <Preferences.h>

const char* WIFI_NOM = "MonWifi";   // laisser tel quel si pas de Wi-Fi : l'écran suffit
const char* WIFI_MDP = "MotDePasse";
const float CAPA_AH = 100.0;        // capacité de la batterie (Ah)
const float SHUNT_OHM = 0.0015;     // shunt externe 50 A / 75 mV -> 0,0015 Ω (au-delà de 50 A : shunt du commerce type « smart shunt »)
const float I_MAX = 50.0;           // courant maxi du shunt (A)
const float SENS = 1.0;             // -1.0 si le courant s'affiche négatif pendant la charge
const float V_PLEINE = 14.0;        // LiFePO4 12 V : 14,0 ; plomb / AGM / gel : 14,2 (absorption)
const float I_FIN = 2.0;            // courant de fin de charge : au-dessus de V_PLEINE et sous I_FIN = 100 %
const float V_ALARME = 12.0;        // alarme tension basse — LiFePO4 12 V : 12,0 ; plomb : 11,9 (24 V : × 2)
const float RENDEMENT = 0.98;       // rendement de charge — LiFePO4 : 0,98 ; plomb : 0,85
const int PIN_BUZ = 4;              // buzzer actif (alarme)

INA226 ina(0x40);
Adafruit_SSD1306 ecran(128, 64, &Wire, -1);
WebServer server(80);
Preferences prefs;
float V = 0, I = 0, P = 0, ah = CAPA_AH, ahIn = 0, ahOut = 0, vMin = 99, vMax = 0;
unsigned long tPrec = 0, tSave = 0, tJour = 0;
bool capteur = false, web = false;

float pct() { return constrain(ah / CAPA_AH * 100.0, 0.0, 100.0); }
String autonomie() {
  if (I < -0.2) return String(ah / -I, 1) + " h à ce rythme";
  if (I > 0.2) return "pleine dans " + String((CAPA_AH - ah) / I / RENDEMENT, 1) + " h";
  return "au repos";
}

void mesure() {
  unsigned long t = millis(); float dt = (t - tPrec) / 3600000.0; tPrec = t;   // heures
  V = ina.getBusVoltage(); I = SENS * ina.getCurrent(); P = V * I;            // I > 0 : la batterie se charge
  if (I > 0) { ah += I * dt * RENDEMENT; ahIn += I * dt; } else { ah += I * dt; ahOut -= I * dt; }
  if (V >= V_PLEINE && I >= 0 && I < I_FIN) ah = CAPA_AH;                     // fin de charge : recalage à 100 %
  ah = constrain(ah, (float)0.0, CAPA_AH);
  if (V > 5) { vMin = min(vMin, V); vMax = max(vMax, V); }
  digitalWrite(PIN_BUZ, (V > 5 && V < V_ALARME) ? HIGH : LOW);
  if (t - tSave > 600000UL) { tSave = t; prefs.putFloat("ah", ah); }          // sauvegarde toutes les 10 min
  if (t - tJour > 86400000UL) { tJour = t; ahIn = ahOut = 0; vMin = 99; vMax = 0; }   // compteurs sur 24 h
}

void affiche() {
  ecran.clearDisplay(); ecran.setTextColor(SSD1306_WHITE);
  ecran.setTextSize(2); ecran.setCursor(0, 0); ecran.print(V, 2); ecran.print("V");
  ecran.setCursor(72, 0); ecran.print((int)pct()); ecran.print("%");   // s'arrête avant le voyant Wi-Fi (en haut à droite)
  ecran.setTextSize(1); ecran.setCursor(0, 22); ecran.print(I, 1); ecran.print(" A  "); ecran.print((int)P); ecran.print(" W");
  ecran.setCursor(0, 34); ecran.print("+"); ecran.print(ahIn, 1); ecran.print("Ah -"); ecran.print(ahOut, 1); ecran.print("Ah /24h");
  ecran.drawRect(0, 48, 128, 14, SSD1306_WHITE); ecran.fillRect(2, 50, (int)(124 * pct() / 100), 10, SSD1306_WHITE);
  if (!capteur) { ecran.setCursor(0, 22); ecran.print("INA226 absent !"); }
  ecran.display();
}

String page() {
  String s;
  s.reserve(2000);
  s += "<!DOCTYPE html><html><head><meta charset='utf-8'><meta name='viewport' content='width=device-width'><meta http-equiv='refresh' content='5'><title>Batterie</title>";
  s += "<style>body{font-family:sans-serif;margin:12px;max-width:520px}.g{font-size:40px;font-weight:bold}.b{background:#eef3fa;padding:10px;border-radius:8px;margin:8px 0}.j{height:18px;background:#ddd;border-radius:9px}.j i{display:block;height:18px;border-radius:9px;background:#3a9a4a}</style></head><body>";
  s += "<h2>Batterie</h2><div class='g'>" + String((int)pct()) + " %</div>";
  s += "<div class='j'><i style='width:" + String((int)pct()) + "%'></i></div>";
  s += "<div class='b'>Tension : <b>" + String(V, 2) + " V</b><br>Courant : <b>" + String(I, 1) + " A</b> (";
  s += I >= 0 ? "charge" : "décharge";
  s += ")<br>Puissance : <b>" + String((int)P) + " W</b><br>Autonomie : " + autonomie() + "</div>";
  s += "<div class='b'>Sur 24 h : entré " + String(ahIn, 1) + " Ah, sorti " + String(ahOut, 1) + " Ah<br>Tension mini " + String(vMin < 90 ? vMin : 0, 2) + " V, maxi " + String(vMax, 2) + " V</div>";
  s += "<p><a href='/plein'>Batterie pleine : remettre à 100 %</a> · <a href='/json'>données JSON</a></p></body></html>";
  return s;
}

void setup() {
  Serial.begin(115200);
  pinMode(PIN_BUZ, OUTPUT);
  Wire.begin();
  capteur = ina.begin();
  if (capteur && ina.setMaxCurrentShunt(I_MAX, SHUNT_OHM) != 0) Serial.println("Shunt : valeurs refusees (I_MAX x SHUNT doit rester sous 0,08 V)");
  ecran.begin(SSD1306_SWITCHCAPVCC, 0x3C);
  prefs.begin("batterie", false);
  ah = prefs.getFloat("ah", CAPA_AH);
  WiFi.mode(WIFI_STA); WiFi.begin(WIFI_NOM, WIFI_MDP);
  unsigned long t0 = millis();
  while (WiFi.status() != WL_CONNECTED && millis() - t0 < 15000) delay(250);
  if (WiFi.status() == WL_CONNECTED) {
    web = true; Serial.print("Page : http://"); Serial.println(WiFi.localIP());
    server.on("/", []() { server.send(200, "text/html; charset=utf-8", page()); });
    server.on("/plein", []() { ah = CAPA_AH; prefs.putFloat("ah", ah); server.sendHeader("Location", "/"); server.send(303); });
    server.on("/json", []() { server.send(200, "application/json", "{\"v\":" + String(V, 2) + ",\"a\":" + String(I, 2) + ",\"w\":" + String(P, 0) + ",\"pct\":" + String(pct(), 0) + ",\"ah\":" + String(ah, 1) + "}"); });
    server.begin();
  }
  tPrec = millis();
}

void loop() {
  if (web) server.handleClient();
  static unsigned long t = 0;
  if (millis() - t >= 1000) {
    t = millis();
    if (capteur) mesure();
    affiche();
    Serial.print(V, 2); Serial.print(" V  "); Serial.print(I, 2); Serial.print(" A  "); Serial.print(pct(), 0); Serial.println(" %");
  }
}
`,
    etapes: ["Régler CAPA_AH (capacité de la batterie) et le type (LiFePO4 / plomb) dans les seuils en haut du programme.", "Shunt sur le – de la batterie, côté batterie : ni le régulateur ni les appareils ne doivent être reliés directement à la borne – (sinon leur courant n'est pas compté).", "Si le courant est négatif quand le soleil charge : mettre SENS = -1.0 (ou inverser IN+ / IN–).", "Première mise en route : charger la batterie à fond, puis « remettre à 100 % » sur la page ; ensuite le recalage est automatique à chaque charge complète.", "Le % affiché se dégrade si la batterie ne se recharge jamais complètement : viser une charge complète par semaine (indispensable pour le plomb)."] });

  add({ id: "e_delestage", auto: true, titre: "Gestion de batterie solaire : coupure basse tension + utilisation du surplus", carte: "Arduino Nano", niveau: "Débutant", liens: ["coffre_batteries", "support_panneau_solaire"],
    resume: "Protège la batterie en coupant les appareils avant qu'elle soit trop vide, puis, quand elle est pleine en plein soleil, allume une charge utile (pompe de remplissage, chauffe-eau 12 V, ventilation, recharge d'outils) au lieu de perdre l'énergie.",
    materiel: [["Arduino Nano", 1, 6], ["Module 2 relais 5 V 10 A (ou relais auto 12 V 30 A + transistor pour les gros courants)", 1, 4], ["Résistances 100 kΩ et 6,8 kΩ (1 %) + condensateur 100 nF", 1, 0.5], ["Convertisseur 12 V → 5 V (buck)", 1, 3], ["Fusibles + porte-fusibles (un par circuit)", 3, 2], ["Boîtier, borniers", 1, 8]],
    cablage: [["Pont diviseur", "+ batterie → 100 kΩ → A0 → 6,8 kΩ → GND ; 100 nF entre A0 et GND"], ["Relais 1 (appareils) IN", "D7"], ["Relais 2 (surplus) IN", "D8"], ["Relais VCC / GND", "5V / GND"], ["Contact relais 1 (COM / NO)", "+ batterie (fusible) → appareils 12 V"], ["Contact relais 2 (COM / NO)", "+ batterie (fusible) → charge de surplus"], ["Nano 5V / GND", "sortie du convertisseur 5 V / – batterie"]],
    biblio: [], code: String.raw`// Gestionnaire de batterie solaire 12 V : coupure basse tension + utilisation du surplus — Atelier Créateur (Oodadou)
// Relais 1 : coupe les appareils avant que la batterie soit trop vide (protège la batterie).
// Relais 2 : quand la batterie est pleine et que le soleil donne encore, allume une charge « utile »
//            (pompe de remplissage, chauffe-eau 12 V, ventilation, recharge de batteries d'outils…).
const int PIN_V = A0;          // pont diviseur : batterie + -> 100 kΩ -> A0 -> 6,8 kΩ -> GND (+ 100 nF entre A0 et GND)
const float R1 = 100000.0, R2 = 6800.0;   // 24 V : R2 = 3300
float CAL = 1.000;             // calibrage : tension au multimètre ÷ tension affichée (mesurer une fois)
const int PIN_CHARGES = 7;     // relais 1 : appareils (coupés si batterie basse)
const int PIN_SURPLUS = 8;     // relais 2 : charge de délestage du surplus
const bool RELAIS_ACTIF_BAS = true;
const int PIN_LED = 13;        // clignote vite = batterie basse, fixe = surplus en cours

// Seuils pour une batterie 12 V (24 V : tout × 2). Valeurs LiFePO4 ; plomb / AGM entre parenthèses.
const float V_COUPE = 12.0;        // (11,8) en dessous pendant 10 s : on coupe les appareils
const float V_REPRISE = 12.9;      // (12,6) au-dessus : on les rallume
const float V_SURPLUS_ON = 13.8;   // (14,0) au-dessus pendant 1 min : batterie pleine, le soleil est là
const float V_SURPLUS_OFF = 13.2;  // (12,8) en dessous : on arrête la charge de surplus
const unsigned long CONFIRME = 10000UL, CONFIRME_SURPLUS = 60000UL;
const unsigned long ANTI_YOYO = 300000UL;   // 5 min mini entre deux allumages du surplus

bool charges = true, surplus = false;
unsigned long tBas = 0, tHaut = 0, tSurplusOff = 0;

void relais(int pin, bool on) { digitalWrite(pin, (on ^ RELAIS_ACTIF_BAS) ? HIGH : LOW); }
float tension() {
  long s = 0; for (int i = 0; i < 32; i++) { s += analogRead(PIN_V); delay(2); }
  return s / 32.0 * 1.1 / 1023.0 * (R1 + R2) / R2 * CAL;      // référence interne 1,1 V : stable même si le 5 V varie
}

void setup() {
  pinMode(PIN_CHARGES, OUTPUT); pinMode(PIN_SURPLUS, OUTPUT); pinMode(PIN_LED, OUTPUT);
  relais(PIN_SURPLUS, false);
  analogReference(INTERNAL);
  Serial.begin(9600);
  for (int i = 0; i < 5; i++) analogRead(PIN_V);                   // laisser la référence se stabiliser
  float v = tension();
  charges = v > V_COUPE; relais(PIN_CHARGES, charges);
  tSurplusOff = millis() - ANTI_YOYO;
}

void loop() {
  unsigned long t = millis();
  float v = tension();
  // 1. protection basse tension (avec hystérésis et confirmation)
  if (charges) {
    if (v < V_COUPE) { if (tBas == 0) tBas = t; if (t - tBas > CONFIRME) { charges = false; relais(PIN_CHARGES, false); relais(PIN_SURPLUS, false); surplus = false; Serial.println("Batterie basse : appareils coupes"); } }
    else tBas = 0;
  } else if (v > V_REPRISE) { charges = true; relais(PIN_CHARGES, true); tBas = 0; Serial.println("Batterie rechargee : appareils rallumes"); }
  // 2. utilisation du surplus
  if (!surplus) {
    if (charges && v > V_SURPLUS_ON) { if (tHaut == 0) tHaut = t; if (t - tHaut > CONFIRME_SURPLUS && t - tSurplusOff > ANTI_YOYO) { surplus = true; relais(PIN_SURPLUS, true); Serial.println("Surplus : charge utile allumee"); } }
    else tHaut = 0;
  } else if (v < V_SURPLUS_OFF) { surplus = false; tHaut = 0; tSurplusOff = t; relais(PIN_SURPLUS, false); Serial.println("Fin du surplus"); }
  // voyant
  digitalWrite(PIN_LED, !charges ? (t / 150) % 2 : surplus);
  static unsigned long tA = 0;
  if (t - tA > 2000) { tA = t; Serial.print("Batterie : "); Serial.print(v, 2); Serial.print(" V | appareils "); Serial.print(charges ? "ON" : "OFF"); Serial.print(" | surplus "); Serial.println(surplus ? "ON" : "OFF"); }
}
`,
    etapes: ["Choisir les seuils selon la batterie (valeurs LiFePO4 par défaut, plomb entre parenthèses) ; 24 V : seuils × 2 et R2 = 3,3 kΩ.", "Calibrer : mesurer la batterie au multimètre, lire la tension affichée (moniteur série 9600 bauds), mettre CAL = multimètre ÷ affiché.", "Les appareils qui ne doivent jamais s'éteindre sans prévenir (frigo, box) peuvent rester en direct ; mettre sur le relais 1 l'éclairage, les prises 12 V, l'onduleur (sa commande à distance, pas sa puissance).", "Charge de surplus : quelque chose qui peut s'arrêter n'importe quand sans dommage (pompe de remplissage, chauffe-eau 12 V à résistance, ventilation, chargeur de batteries d'outils).", "La plupart des régulateurs MPPT ont déjà une sortie « load » avec coupure basse tension : ce montage la complète (deux seuils, surplus, réglages libres)."] });

  add({ id: "e_linky", auto: true, titre: "Compteur Linky : consommation en direct, heures creuses et pilotage d'une charge", carte: "ESP32", niveau: "Intermédiaire", liens: [],
    resume: "Lit la sortie « téléinformation » du Linky (sans ouvrir le compteur) : puissance instantanée, kWh et € du jour, période heures creuses / pleines, sur une page du téléphone. Allume une charge seulement en heures creuses et la coupe si la maison consomme trop (délestage).",
    materiel: [["ESP32 DevKit", 1, 7], ["Module téléinfo (PiTInfo, µTeleinfo…) ou optocoupleur SFH620A + 1,2 kΩ + 4,7 kΩ", 1, 10], ["Module relais 1 voie (commande)", 1, 3], ["Câble 2 fils (téléphone / alarme)", 1, 3], ["Alimentation USB 5 V", 1, 6], ["Boîtier", 1, 5]],
    cablage: [["Bornes I1 / I2 du Linky (sous le cache vert)", "entrées du module téléinfo (pas de polarité)"], ["Sortie du module (TX / signal)", "GPIO 16 ; pull-up 4,7 kΩ vers 3V3 si le module n'en a pas"], ["Module VCC / GND", "3V3 / GND"], ["Relais de commande IN", "GPIO 26"]],
    biblio: [], code: String.raw`// Compteur Linky : puissance en direct, consommation du jour, heures creuses + pilotage d'une charge — Atelier Créateur (Oodadou)
// Lit la « téléinformation client » (TIC) du Linky via un petit module (PiTInfo, µTeleinfo… ou optocoupleur).
#include <WiFi.h>
#include <WebServer.h>
#include <time.h>

const char* WIFI_NOM = "MonWifi";
const char* WIFI_MDP = "MotDePasse";
const bool MODE_STANDARD = false;  // false = TIC « historique » (1200 bauds, le plus courant) ; true = « standard » (9600 bauds)
const int PIN_TIC = 16;            // sortie du module téléinfo -> GPIO 16 (RX2)
const int PIN_CHARGE = 26;         // relais de commande de la charge pilotée (voir sécurité sur la fiche)
const bool RELAIS_ACTIF_BAS = true;
const long SEUIL_VA = 5500;        // au-dessus : on coupe la charge pilotée (évite de faire disjoncter)
const long REPRISE_VA = 4000;      // en dessous : on peut la rallumer
const bool SEULEMENT_HC = true;    // n'autoriser la charge qu'en heures creuses
const float PRIX_KWH = 0.25;       // € / kWh (pour l'estimation du coût du jour)

WebServer server(80);
String ligne = "", tarif = "?";
long papp = -1, iinst = -1, isousc = -1;
unsigned long idxBase = 0, idxHC = 0, idxHP = 0, idxMinuit = 0, erreurs = 0, trames = 0;
int jour = -1;
int modeCharge = 0;                      // 0 = auto, 1 = forcé marche, 2 = forcé arrêt
bool charge = false;
unsigned long tChange = 0;

unsigned long total() { return idxBase + idxHC + idxHP; }     // Wh
bool heuresCreuses() { return MODE_STANDARD ? tarif.indexOf("CREUSE") >= 0 : tarif.startsWith("HC"); }
void relais(bool on) { charge = on; tChange = millis(); digitalWrite(PIN_CHARGE, (on ^ RELAIS_ACTIF_BAS) ? HIGH : LOW); }

bool checksumOK(const String& l) {
  int n = l.length(); if (n < 4) return false;
  int fin = MODE_STANDARD ? n - 1 : n - 2;       // historique : sans le dernier séparateur ; standard : avec
  unsigned int s = 0; for (int i = 0; i < fin; i++) s += (uint8_t)l[i];
  return (char)((s & 0x3F) + 0x20) == l[n - 1];
}
void traite(const String& l) {
  if (l.length() < 4) return;
  if (!checksumOK(l)) { erreurs++; return; }
  char sep = MODE_STANDARD ? '\t' : ' ';
  int a = l.indexOf(sep), fin = l.length() - 2, deb = l.lastIndexOf(sep, fin - 1);
  if (a < 1 || deb < a || fin <= deb) return;
  String lab = l.substring(0, a), val = l.substring(deb + 1, fin);
  if (lab == "PAPP" || lab == "SINSTS") { papp = val.toInt(); trames++; }
  else if (lab == "IINST" || lab == "IRMS1") iinst = val.toInt();
  else if (lab == "ISOUSC") isousc = val.toInt();
  else if (lab == "PREF") isousc = val.toInt() * 1000L / 230;      // kVA -> A
  else if (lab == "BASE" || lab == "EAST") idxBase = strtoul(val.c_str(), nullptr, 10);
  else if (lab == "HCHC") idxHC = strtoul(val.c_str(), nullptr, 10);
  else if (lab == "HCHP") idxHP = strtoul(val.c_str(), nullptr, 10);
  else if (lab == "PTEC" || lab == "LTARF") tarif = val;
}

void pilote() {
  if (modeCharge == 1) { if (!charge) relais(true); return; }
  if (modeCharge == 2 || papp < 0) { if (charge) relais(false); return; }
  bool autorise = !SEULEMENT_HC || heuresCreuses();
  if (charge && (papp > SEUIL_VA || !autorise)) relais(false);
  else if (!charge && autorise && papp < REPRISE_VA && millis() - tChange > 60000UL) relais(true);
}

String page() {
  String s;
  s.reserve(2500);
  float kwh = idxMinuit ? (total() - idxMinuit) / 1000.0 : 0;
  s += "<!DOCTYPE html><html><head><meta charset='utf-8'><meta name='viewport' content='width=device-width'><meta http-equiv='refresh' content='5'><title>Linky</title>";
  s += "<style>body{font-family:sans-serif;margin:12px;max-width:520px}.g{font-size:40px;font-weight:bold}.b{background:#f3f7ea;padding:10px;border-radius:8px;margin:8px 0}a{margin-right:10px}</style></head><body>";
  s += "<h2>Compteur</h2><div class='g'>" + String(papp) + " VA</div>";
  s += "<div class='b'>Intensité : " + String(iinst) + " A";
  if (isousc > 0) s += " / " + String(isousc) + " A souscrits";
  s += "<br>Période : <b>" + tarif + "</b>";
  s += heuresCreuses() ? " (heures creuses)" : "";
  s += "<br>Aujourd'hui : <b>" + String(kwh, 2) + " kWh</b> ≈ " + String(kwh * PRIX_KWH, 2) + " €</div>";
  s += "<div class='b'>Index : ";
  if (idxBase) s += String(idxBase / 1000.0, 1) + " kWh";
  else s += "HC " + String(idxHC / 1000.0, 1) + " kWh · HP " + String(idxHP / 1000.0, 1) + " kWh";
  s += "<br>Trames lues : " + String(trames) + " · erreurs : " + String(erreurs) + "</div>";
  s += "<div class='b'>Charge pilotée : <b>";
  s += charge ? "EN MARCHE" : "arrêtée";
  s += "</b> (mode ";
  s += modeCharge == 0 ? "automatique" : (modeCharge == 1 ? "forcé marche" : "forcé arrêt");
  s += ")<br><a href='/mode?m=0'>Auto</a><a href='/mode?m=1'>Marche</a><a href='/mode?m=2'>Arrêt</a></div>";
  s += "<p><a href='/json'>données JSON</a></p></body></html>";
  return s;
}

void setup() {
  Serial.begin(115200);
  pinMode(PIN_CHARGE, OUTPUT); relais(false);
  Serial2.begin(MODE_STANDARD ? 9600 : 1200, SERIAL_7E1, PIN_TIC, -1);
  WiFi.mode(WIFI_STA); WiFi.begin(WIFI_NOM, WIFI_MDP);
  unsigned long t0 = millis();
  while (WiFi.status() != WL_CONNECTED && millis() - t0 < 20000) delay(250);
  Serial.print("Page : http://"); Serial.println(WiFi.localIP());
  configTzTime("CET-1CEST,M3.5.0,M10.5.0/3", "pool.ntp.org");
  server.on("/", []() { server.send(200, "text/html; charset=utf-8", page()); });
  server.on("/mode", []() { modeCharge = constrain((int)server.arg("m").toInt(), 0, 2); pilote(); server.sendHeader("Location", "/"); server.send(303); });
  server.on("/json", []() { server.send(200, "application/json", "{\"va\":" + String(papp) + ",\"a\":" + String(iinst) + ",\"wh\":" + String(total()) + ",\"tarif\":\"" + tarif + "\",\"charge\":" + String(charge ? 1 : 0) + "}"); });
  server.begin();
  tChange = millis() - 60000UL;
}

void loop() {
  server.handleClient();
  while (Serial2.available()) {
    char c = Serial2.read() & 0x7F;
    if (c == 0x0A || c == 0x02) ligne = "";              // début de ligne / de trame
    else if (c == 0x0D) { traite(ligne); ligne = ""; }   // fin de ligne
    else if (c != 0x03 && ligne.length() < 100) ligne += c;
  }
  static unsigned long t = 0;
  if (millis() - t > 2000) {
    t = millis();
    pilote();
    struct tm tm;
    if (getLocalTime(&tm, 10) && total() > 0) {
      if (jour < 0) { jour = tm.tm_yday; idxMinuit = total(); }   // 1er démarrage : compte à partir de maintenant
      else if (tm.tm_yday != jour) { jour = tm.tm_yday; idxMinuit = total(); }
    }
    Serial.print(papp); Serial.print(" VA  "); Serial.println(tarif);
  }
}
`,
    etapes: ["Les bornes I1 / I2 sont la sortie client prévue pour ça (basse tension) : soulever le cache vert du Linky, ne jamais toucher aux bornes de puissance.", "Mode de la téléinfo : touches du Linky (défilement) → « TIC historique » (le plus courant) ou « standard » ; mettre MODE_STANDARD en conséquence.", "Ouvrir la page (adresse dans le moniteur série, 115200 bauds) : la puissance s'affiche en quelques secondes ; « erreurs » qui grimpe = mauvais câblage ou mauvais mode.", "Charge pilotée : le relais ne commande pas directement un chauffe-eau, une borne ou un radiateur — il commande la bobine d'un contacteur au tableau, posé par un électricien (ou une prise connectée pour un petit appareil).", "Usage simple sans relais : regarder la page pendant qu'on allume chaque appareil = on trouve vite ce qui consomme (veilles, vieux frigo, chauffe-eau)."] });

  add({ id: "e_serre", auto: true, titre: "Serre / châssis autonome : ventilation, brumisation, hors-gel et alarme", carte: "Arduino Nano", niveau: "Débutant", liens: ["serre_bois", "serre_adossee", "chassis_culture", "sechoir_solaire"],
    resume: "Ventilateur progressif selon la chaleur et l'humidité, brumisation par petites impulsions quand il fait chaud et sec, hors-gel avec hystérésis, alarme gel / surchauffe, mini / maxi du jour. En 12 V : se branche sur une batterie et un petit panneau solaire.",
    materiel: [["Arduino Nano", 1, 6], ["Capteur DHT22 (AM2302)", 1, 4], ["Ventilateur 12 V (PC 120 mm ou extracteur)", 1, 8], ["MOSFET logique IRLZ44N + diode 1N4007 + résistances 220 Ω / 10 kΩ", 1, 2], ["Module 2 relais 5 V", 1, 4], ["Pompe de brumisation 12 V + buses", 1, 15], ["Buzzer actif", 1, 1], ["Convertisseur 12 V → 5 V", 1, 3], ["Boîtier étanche", 1, 8]],
    cablage: [["DHT22 DATA (+ 10 kΩ vers 5 V)", "D2 ; VCC 5V ; GND"], ["MOSFET grille (via 220 Ω, + 10 kΩ vers GND)", "D9"], ["Ventilateur", "+12 V → ventilateur → drain du MOSFET ; source → GND ; diode en inverse sur le ventilateur"], ["Relais brumisation IN", "D7"], ["Relais hors-gel IN", "D8"], ["Buzzer", "D6 et GND"]],
    biblio: ["DHT sensor library (Adafruit)", "Adafruit Unified Sensor"], code: String.raw`// Serre / châssis autonome : ventilation progressive, brumisation, hors-gel, alarme — Atelier Créateur (Oodadou)
// Fonctionne en 12 V (batterie + petit panneau solaire possible).
#include <DHT.h>

const int PIN_DHT = 2;          // capteur DHT22 (température + humidité), dans un abri à l'ombre
const int PIN_VENTIL = 9;       // MOSFET du ventilateur 12 V (PWM)
const int PIN_BRUME = 7;        // relais de la pompe de brumisation 12 V (ou électrovanne)
const int PIN_HORSGEL = 8;      // relais du chauffage hors-gel (câble chauffant, petit radiateur)
const int PIN_BUZ = 6;          // buzzer : alarme gel / surchauffe / capteur absent
const bool RELAIS_ACTIF_BAS = true;

const float T_VENT_DEBUT = 25.0, T_VENT_PLEIN = 32.0; // ventilation de 30 % (25 °C) à 100 % (32 °C)
const float HUM_VENT = 85.0;     // au-dessus : ventiler aussi (évite les maladies : mildiou, botrytis)
const float T_BRUME = 28.0, HUM_BRUME = 45.0;          // brumiser s'il fait chaud ET sec
const unsigned long BRUME_ON = 10000UL, BRUME_PAUSE = 300000UL; // 10 s toutes les 5 min maxi
const float T_GEL = 2.0, T_GEL_FIN = 4.5;              // hors-gel : marche sous 2 °C, arrêt à 4,5 °C
const float T_ALARME_HAUT = 40.0, T_ALARME_BAS = 0.5;

DHT dht(PIN_DHT, DHT22);
bool horsGel = false, brume = false;
unsigned long tBrume = 0;
float tMin = 99, tMax = -99;
unsigned long tRaz = 0;

void relais(int pin, bool on) { digitalWrite(pin, (on ^ RELAIS_ACTIF_BAS) ? HIGH : LOW); }

void setup() {
  pinMode(PIN_VENTIL, OUTPUT); pinMode(PIN_BRUME, OUTPUT); pinMode(PIN_HORSGEL, OUTPUT); pinMode(PIN_BUZ, OUTPUT);
  relais(PIN_BRUME, false); relais(PIN_HORSGEL, false);
  dht.begin();
  Serial.begin(9600);
  tBrume = millis() - BRUME_PAUSE;
}

void loop() {
  unsigned long t = millis();
  float T = dht.readTemperature(), H = dht.readHumidity();
  if (isnan(T) || isnan(H)) {                      // capteur absent : sécurité, ventilation à moitié
    analogWrite(PIN_VENTIL, 128); relais(PIN_BRUME, false); brume = false;
    static int n = 0; digitalWrite(PIN_BUZ, (++n % 5) == 0);   // bip toutes les 10 s
    Serial.println("Capteur DHT22 illisible : verifier le cablage");
    delay(2000); return;
  }
  // ventilation progressive
  int pwm = 0;
  if (T >= T_VENT_DEBUT) pwm = constrain(map((long)(T * 10), (long)(T_VENT_DEBUT * 10), (long)(T_VENT_PLEIN * 10), 77, 255), 77, 255);
  if (H > HUM_VENT && pwm < 128) pwm = 128;
  if (horsGel) pwm = 0;                            // on ne refroidit pas en chauffant
  analogWrite(PIN_VENTIL, pwm);
  // hors-gel avec hystérésis
  if (!horsGel && T < T_GEL) { horsGel = true; relais(PIN_HORSGEL, true); Serial.println("Hors-gel : marche"); }
  if (horsGel && T > T_GEL_FIN) { horsGel = false; relais(PIN_HORSGEL, false); Serial.println("Hors-gel : arret"); }
  // brumisation par impulsions
  if (!brume && T > T_BRUME && H < HUM_BRUME && t - tBrume > BRUME_PAUSE) { brume = true; tBrume = t; relais(PIN_BRUME, true); }
  if (brume && t - tBrume > BRUME_ON) { brume = false; relais(PIN_BRUME, false); }
  // alarme
  digitalWrite(PIN_BUZ, (T > T_ALARME_HAUT || T < T_ALARME_BAS) && (t / 500) % 2);
  // mini / maxi sur 24 h
  tMin = min(tMin, T); tMax = max(tMax, T);
  if (t - tRaz > 86400000UL) { tRaz = t; tMin = T; tMax = T; }
  Serial.print(T, 1); Serial.print(" C  "); Serial.print(H, 0); Serial.print(" %  ventil "); Serial.print(pwm * 100 / 255);
  Serial.print(" %  mini "); Serial.print(tMin, 1); Serial.print("  maxi "); Serial.println(tMax, 1);
  delay(2000);                                     // le DHT22 ne se lit pas plus d'une fois toutes les 2 s
}
`,
    etapes: ["Capteur à l'ombre, au milieu de la serre, à hauteur des plantes, dans un abri ventilé (à imprimer en 3D : « Abri de sonde météo »).", "Ventilation : un ventilateur qui extrait en haut, une entrée d'air basse à l'opposé ; les ouvrants à vérin thermique (sans électricité) complètent très bien.", "Hors-gel : câble chauffant ou petit radiateur à thermostat via relais certifié ; sur batterie solaire, le hors-gel électrique consomme trop : préférer des bidons d'eau noirs (masse thermique) et un voile d'hivernage.", "Brumisation : eau de pluie filtrée (buses qui ne bouchent pas) ; ne pas brumiser le soir (maladies).", "Régler les seuils selon les cultures : tomates et concombres 18–30 °C, semis 15–25 °C."] });

  add({ id: "e_tracker", auto: true, titre: "Suiveur solaire 1 axe (le panneau suit le soleil d'est en ouest)", carte: "Arduino Nano", niveau: "Intermédiaire", liens: ["support_panneau_solaire"],
    resume: "Deux capteurs de lumière séparés par une cloison font pivoter le panneau face au soleil par petits pas, retour à l'est la nuit, mise à plat par vent fort. Gain de production de 20 à 35 % sur un support pivotant.",
    materiel: [["Arduino Nano", 1, 6], ["Photorésistances + résistances 10 kΩ", 2, 0.5], ["Vérin linéaire 12 V (course 200–300 mm) ou motoréducteur", 1, 40], ["Pont en H BTS7960 (ou 2 relais inverseurs)", 1, 8], ["Fins de course (microrupteurs étanches)", 2, 2], ["Interrupteur « tempête » ou contact d'anémomètre (option)", 1, 5], ["Boîtier, presse-étoupes", 1, 8]],
    cablage: [["LDR est / ouest", "entre 5V et A0 / A1 ; 10 kΩ de A0 / A1 vers GND"], ["Pont en H RPWM-LPWM (ou IN1 / IN2)", "D8 / D9 (R_EN et L_EN au 5V pour le BTS7960)"], ["Fin de course est / ouest", "entre D2 / D3 et GND"], ["Interrupteur tempête", "entre D4 et GND"], ["Vérin", "sorties M+ / M– du pont en H ; pont alimenté en 12 V (fusible)"]],
    biblio: [], code: String.raw`// Suiveur solaire 1 axe (est -> ouest) pour panneau ou petit champ de panneaux — Atelier Créateur (Oodadou)
// Deux photorésistances séparées par une cloison : le panneau tourne jusqu'à ce qu'elles reçoivent autant de lumière.
const int LDR_EST = A0, LDR_OUEST = A1;  // chaque LDR : entre 5V et A0/A1, + 10 kΩ vers GND
const int IN1 = 8, IN2 = 9;              // pont en H (BTS7960, L298N) ou 2 relais inverseurs -> vérin 12 V
const int FC_EST = 2, FC_OUEST = 3;      // fins de course (contact vers GND) : LOW = butée atteinte
const int PIN_VENT = 4;                  // contact d'anémomètre ou interrupteur « tempête » (LOW = mettre à plat) ; laisser en l'air si aucun
const int ECART = 40;                    // tolérance de déséquilibre (0–1023) : plus grand = moins de mouvements
const int SEUIL_NUIT = 80;               // les deux LDR sous ce seuil = nuit (ou ciel très couvert)
const unsigned long PERIODE = 60000UL;   // correction toutes les minutes (le soleil bouge de 0,25° / min)
const unsigned long IMPULSION = 300;     // durée d'un petit mouvement (ms)
const unsigned long RETOUR_MAX = 90000UL; // temps maxi pour un retour complet (sécurité)
const unsigned long T_PLAT = 8000UL;     // temps de course pour mettre à plat depuis la butée est (à mesurer)

unsigned long tCorr = 0, tNuit = 0;
bool nuitFaite = false, aPlat = false;

void moteur(int s) { digitalWrite(IN1, s > 0 ? HIGH : LOW); digitalWrite(IN2, s < 0 ? HIGH : LOW); }   // +1 = vers l'est
int lit(int pin) { long s = 0; for (int i = 0; i < 16; i++) s += analogRead(pin); return s / 16; }
bool butee(int s) { return digitalRead(s > 0 ? FC_EST : FC_OUEST) == LOW; }
void vaJusqua(int s, unsigned long maxi) { unsigned long t0 = millis(); moteur(s); while (!butee(s) && millis() - t0 < maxi) delay(10); moteur(0); }

void setup() {
  pinMode(IN1, OUTPUT); pinMode(IN2, OUTPUT); moteur(0);
  pinMode(FC_EST, INPUT_PULLUP); pinMode(FC_OUEST, INPUT_PULLUP); pinMode(PIN_VENT, INPUT_PULLUP);
  Serial.begin(9600);
  tCorr = millis() - PERIODE;
}

void loop() {
  unsigned long t = millis();
  if (digitalRead(PIN_VENT) == LOW) {                       // tempête : mise à plat (moins de prise au vent)
    if (!aPlat) { vaJusqua(1, RETOUR_MAX); moteur(-1); delay(T_PLAT); moteur(0); aPlat = true; Serial.println("Vent fort : panneau a plat"); }
    delay(1000); return;
  }
  aPlat = false;
  if (t - tCorr < PERIODE) return;
  tCorr = t;
  int e = lit(LDR_EST), o = lit(LDR_OUEST);
  Serial.print("Est "); Serial.print(e); Serial.print("  Ouest "); Serial.println(o);
  if (e < SEUIL_NUIT && o < SEUIL_NUIT) {                   // nuit : après 30 min, retour à l'est pour le matin
    if (tNuit == 0) tNuit = t;
    if (!nuitFaite && t - tNuit > 1800000UL) { vaJusqua(1, RETOUR_MAX); nuitFaite = true; Serial.println("Nuit : retour a l'est"); }
    return;
  }
  tNuit = 0; nuitFaite = false;
  for (int n = 0; n < 30; n++) {                           // petits pas jusqu'à l'équilibre
    e = lit(LDR_EST); o = lit(LDR_OUEST);
    int s = (e - o > ECART) ? 1 : ((o - e > ECART) ? -1 : 0);
    if (s == 0 || butee(s)) break;
    moteur(s); delay(IMPULSION); moteur(0); delay(200);
  }
}
`,
    etapes: ["Capteur : les 2 LDR de part et d'autre d'une petite cloison (10 cm), sur le cadre du panneau, dans un tube ou un boîtier imprimé, cloison orientée nord-sud.", "Support pivotant : axe nord-sud (charnières ou paliers sur le support au sol), vérin entre le châssis fixe et le cadre ; débattement ±45°.", "Régler ECART : si le panneau « hésite » et bouge sans arrêt, l'augmenter ; s'il est en retard sur le soleil, le diminuer.", "Honnêtement : pour 1 ou 2 panneaux, ajouter un panneau fixe coûte souvent moins cher qu'un suiveur ; il devient intéressant quand la place manque ou pour produire tôt le matin et tard le soir.", "Vent : un panneau est une voile — ancrage solide, et mise à plat automatique avec un anémomètre à contact."] });

  // ---------- autonomie (suite) ----------
  add({ id: "e_abri_solaire", auto: true, titre: "Abri de jardin solaire : lumière automatique dedans et dehors, prises USB", carte: "Arduino Nano", niveau: "Débutant", liens: ["abri_jardin", "abri_velos", "coffre_batteries"],
    resume: "Kit complet pour un abri sans électricité : un panneau, une batterie, de l'éclairage qui s'allume quand on entre (et seulement la nuit), une applique extérieure au crépuscule, des prises USB, et tout se coupe avant d'abîmer la batterie.",
    materiel: [["Panneau solaire 100 Wc (12 V)", 1, 70], ["Régulateur MPPT 10–15 A (ou PWM 10 A pour petit budget)", 1, 35], ["Batterie LiFePO4 12 V 20–50 Ah (avec BMS)", 1, 110], ["Arduino Nano + convertisseur 12 V → 5 V", 1, 9], ["Détecteur de mouvement PIR (HC-SR501)", 1, 3], ["Photorésistance + 10 kΩ ; résistances 100 kΩ et 6,8 kΩ + 100 nF", 1, 1], ["MOSFET logiques IRLZ44N + résistances 220 Ω / 10 kΩ", 2, 1.5], ["Ruban LED 12 V blanc neutre (2–3 m) + applique LED 12 V", 1, 25], ["Prise double USB 12 V (encastrable)", 1, 8], ["Bouton poussoir", 1, 2], ["Fusibles 10 A / 5 A + porte-fusibles, câble 2,5 mm²", 1, 15]],
    cablage: [["Panneau → régulateur (entrée PV) ; batterie → régulateur (BATT)", "fusible 10 A sur le + batterie"], ["PIR OUT", "D2 ; VCC 5V ; GND"], ["Bouton", "entre D3 et GND"], ["MOSFET ruban intérieur (grille via 220 Ω, 10 kΩ vers GND)", "D9"], ["MOSFET applique extérieure", "D10"], ["Pont diviseur batterie", "+ batterie → 100 kΩ → A0 → 6,8 kΩ → GND ; 100 nF A0–GND"], ["Photorésistance", "5V → LDR → A1 → 10 kΩ → GND"], ["Prises USB 12 V", "sortie « load » du régulateur (coupure basse tension intégrée) via fusible 5 A"]],
    biblio: [], code: String.raw`// Abri de jardin solaire : éclairage automatique intérieur + extérieur, protection de la batterie — Atelier Créateur (Oodadou)
// Panneau + régulateur + batterie 12 V : cette carte gère les lumières (détecteur, crépuscule, bouton) et coupe tout si la batterie faiblit.
const int PIN_PIR = 2;          // détecteur de mouvement intérieur (sortie)
const int PIN_BOUTON = 3;       // bouton (vers GND) : appui = lumière intérieure 15 min / appui long = éteindre
const int PIN_LUM_INT = 9;      // MOSFET : ruban LED intérieur 12 V (PWM)
const int PIN_LUM_EXT = 10;     // MOSFET : applique extérieure 12 V (PWM)
const int PIN_V = A0;           // pont diviseur batterie : + -> 100 kΩ -> A0 -> 6,8 kΩ -> GND (+ 100 nF)
const int PIN_LDR = A1;         // photorésistance : 5V -> LDR -> A1 -> 10 kΩ -> GND (dehors, à l'abri de l'applique)
const float R1 = 100000.0, R2 = 6800.0;
float CAL = 1.000;              // tension au multimètre ÷ tension affichée
const float V_COUPE = 11.8;     // LiFePO4 12 V : 12,0 ; plomb : 11,8 — en dessous : tout s'éteint
const float V_REPRISE = 12.6;
const float V_ECO = 12.3;       // en dessous : lumières à mi-puissance
const int SEUIL_NUIT = 300;     // LDR sous ce seuil = nuit (lire la valeur au moniteur série)
const unsigned long DUREE_PIR = 120000UL;   // 2 min après le dernier mouvement
const unsigned long DUREE_BOUTON = 900000UL; // 15 min
const unsigned long DUREE_EXT = 14400000UL;  // applique : 4 h après la tombée de la nuit, puis seulement sur mouvement
const int LUMI_INT = 200, LUMI_EXT = 120;    // 0 à 255

unsigned long finInt = 0, debutNuit = 0;
bool batterieOK = true, nuit = false;
int lInt = 0, lExt = 0;

float tension() { long s = 0; for (int i = 0; i < 16; i++) s += analogRead(PIN_V); return s / 16.0 * 1.1 / 1023.0 * (R1 + R2) / R2 * CAL; }
int lumiere() { analogReference(DEFAULT); analogRead(PIN_LDR); delay(20); analogRead(PIN_LDR); int v = analogRead(PIN_LDR); analogReference(INTERNAL); analogRead(PIN_V); delay(20); analogRead(PIN_V); return v; }  // changer de référence demande un temps de stabilisation
void fondu(int pin, int &actuel, int cible) { if (actuel < cible) actuel = min(actuel + 5, cible); else if (actuel > cible) actuel = max(actuel - 5, cible); analogWrite(pin, actuel); }

void setup() {
  pinMode(PIN_PIR, INPUT); pinMode(PIN_BOUTON, INPUT_PULLUP);
  pinMode(PIN_LUM_INT, OUTPUT); pinMode(PIN_LUM_EXT, OUTPUT);
  analogReference(INTERNAL);
  Serial.begin(9600);
  for (int i = 0; i < 5; i++) analogRead(PIN_V);
}

void loop() {
  unsigned long t = millis();
  static unsigned long tMes = 0; static float v = 13.0; static int ldr = 1023;
  if (t - tMes > 2000) { tMes = t; v = tension(); ldr = lumiere();
    if (batterieOK && v < V_COUPE) batterieOK = false; else if (!batterieOK && v > V_REPRISE) batterieOK = true;
    bool n = ldr < SEUIL_NUIT; if (n && !nuit) debutNuit = t; nuit = n;
    Serial.print("Batterie "); Serial.print(v, 2); Serial.print(" V | lumiere "); Serial.print(ldr); Serial.println(batterieOK ? "" : " | BATTERIE BASSE : tout eteint"); }
  // bouton : court = 15 min, long (1 s) = éteindre
  static unsigned long tAppui = 0;
  if (digitalRead(PIN_BOUTON) == LOW) { if (tAppui == 0) tAppui = t; }
  else if (tAppui) { if (t - tAppui > 1000) finInt = t; else if (t - tAppui > 40) finInt = t + DUREE_BOUTON; tAppui = 0; }
  bool mouv = digitalRead(PIN_PIR) == HIGH;
  if (mouv && nuit && (long)(finInt - t) < (long)DUREE_PIR) finInt = t + DUREE_PIR;
  float eco = v < V_ECO ? 0.5 : 1.0;
  int cInt = (batterieOK && (long)(finInt - t) > 0) ? LUMI_INT * eco : 0;
  int cExt = (batterieOK && nuit && (t - debutNuit < DUREE_EXT || mouv)) ? LUMI_EXT * eco : 0;
  fondu(PIN_LUM_INT, lInt, cInt); fondu(PIN_LUM_EXT, lExt, cExt);
  delay(20);
}
`,
    etapes: ["Dimensionner avec le calculateur « Solaire en site isolé » : pour de l'éclairage et des recharges de téléphone / batteries d'outils, 100 Wc et 20–30 Ah suffisent largement d'avril à octobre.", "Panneau sur le toit de l'abri ou sur le « Support au sol pour panneaux solaires », plein sud, incliné 30° (60° pour l'hiver).", "Régulateur et batterie dans un petit coffre ventilé, à l'intérieur, hors gel si batterie lithium ; fusible au plus près de la borne +.", "Calibrer la tension (CAL) et le seuil de nuit (SEUIL_NUIT) au moniteur série (9600 bauds).", "Détecteur au-dessus de la porte, vers l'intérieur ; LDR dehors, loin de l'applique (sinon elle s'éteint elle-même)."] });

  add({ id: "e_compteur_pluie", auto: true, titre: "Compteur d'eau de pluie utilisée (litres et euros économisés)", carte: "ESP32", niveau: "Débutant", liens: ["support_cuve_ibc", "socle_recuperateur", "abri_pompe"],
    resume: "Un débitmètre sur la sortie de la cuve compte l'eau de pluie réellement utilisée : aujourd'hui, ce mois, cette année, et ce que ça représente en euros d'eau du réseau. Page sur le téléphone, totaux gardés après une coupure.",
    materiel: [["ESP32 DevKit", 1, 7], ["Débitmètre YF-S201 (½\") ou YF-B5 (¾\", plus précis)", 1, 7], ["Résistances 10 kΩ + 20 kΩ (adapter le signal 5 V en 3,3 V)", 1, 0.2], ["Raccords laiton ½\" ou ¾\" + téflon", 1, 6], ["Alimentation USB 5 V + boîtier étanche", 1, 12]],
    cablage: [["Débitmètre rouge / noir", "5V (VIN) / GND"], ["Débitmètre jaune", "→ 10 kΩ → GPIO 27 ; 20 kΩ de GPIO 27 vers GND"]],
    biblio: [], code: String.raw`// Compteur d'eau de pluie utilisée (jour, mois, année, économies) avec page web — Atelier Créateur (Oodadou)
// Un débitmètre sur la sortie de la cuve compte chaque litre ; les totaux sont gardés même après une coupure.
#include <WiFi.h>
#include <WebServer.h>
#include <Preferences.h>
#include <time.h>

const char* WIFI_NOM = "MonWifi";
const char* WIFI_MDP = "MotDePasse";
const int PIN_DEBIT = 27;        // débitmètre (fil jaune) ; rouge 5 V, noir GND (pont 10 kΩ / 20 kΩ vers 3,3 V conseillé)
const float IMP_PAR_L = 450.0;   // YF-S201 ≈ 450 ; YF-B5 ≈ 660 ; à calibrer avec un seau de 10 L
const float PRIX_M3 = 4.30;      // prix de l'eau du réseau (€/m³, assainissement compris : voir ta facture)

WebServer server(80);
Preferences prefs;
volatile unsigned long imp = 0;
unsigned long impSauve = 0;
double total = 0, jour = 0, mois = 0, annee = 0;   // litres
int jJ = -1, jM = -1, jA = -1;
float debit = 0;

void IRAM_ATTR compte() { imp++; }

void sauve() { prefs.putDouble("tot", total); prefs.putDouble("j", jour); prefs.putDouble("m", mois); prefs.putDouble("a", annee); prefs.putInt("jj", jJ); prefs.putInt("jm", jM); prefs.putInt("ja", jA); }

String vol(double l) { return l >= 1000 ? String(l / 1000.0, 2) + " m³" : String(l, 0) + " L"; }
String page() {
  String s;
  s.reserve(1500);
  s += "<!DOCTYPE html><html><head><meta charset='utf-8'><meta name='viewport' content='width=device-width'><meta http-equiv='refresh' content='10'><title>Eau de pluie</title>";
  s += "<style>body{font-family:sans-serif;margin:12px;max-width:520px}.b{background:#e9f3f8;padding:10px;border-radius:8px;margin:8px 0}td{padding:4px 10px}</style></head><body><h2>Eau de pluie utilisée</h2>";
  s += "<div class='b'>Débit actuel : <b>" + String(debit, 1) + " L/min</b></div><table>";
  s += "<tr><td>Aujourd'hui</td><td><b>" + vol(jour) + "</b></td><td>" + String(jour / 1000.0 * PRIX_M3, 2) + " €</td></tr>";
  s += "<tr><td>Ce mois</td><td><b>" + vol(mois) + "</b></td><td>" + String(mois / 1000.0 * PRIX_M3, 2) + " €</td></tr>";
  s += "<tr><td>Cette année</td><td><b>" + vol(annee) + "</b></td><td>" + String(annee / 1000.0 * PRIX_M3, 2) + " €</td></tr>";
  s += "<tr><td>Depuis l'installation</td><td><b>" + vol(total) + "</b></td><td>" + String(total / 1000.0 * PRIX_M3, 2) + " €</td></tr></table>";
  s += "<p style='color:#666'>Économies = eau qui n'a pas été prise au réseau.</p></body></html>";
  return s;
}

void setup() {
  Serial.begin(115200);
  prefs.begin("pluie", false);
  total = prefs.getDouble("tot", 0); jour = prefs.getDouble("j", 0); mois = prefs.getDouble("m", 0); annee = prefs.getDouble("a", 0);
  jJ = prefs.getInt("jj", -1); jM = prefs.getInt("jm", -1); jA = prefs.getInt("ja", -1);
  pinMode(PIN_DEBIT, INPUT_PULLUP);
  attachInterrupt(digitalPinToInterrupt(PIN_DEBIT), compte, FALLING);
  WiFi.mode(WIFI_STA); WiFi.begin(WIFI_NOM, WIFI_MDP);
  unsigned long t0 = millis();
  while (WiFi.status() != WL_CONNECTED && millis() - t0 < 20000) delay(250);
  Serial.print("Page : http://"); Serial.println(WiFi.localIP());
  configTzTime("CET-1CEST,M3.5.0,M10.5.0/3", "pool.ntp.org");
  server.on("/", []() { server.send(200, "text/html; charset=utf-8", page()); });
  server.on("/json", []() { server.send(200, "application/json", "{\"jour\":" + String(jour, 1) + ",\"mois\":" + String(mois, 1) + ",\"annee\":" + String(annee, 1) + ",\"total\":" + String(total, 1) + "}"); });
  server.begin();
}

void loop() {
  server.handleClient();
  static unsigned long t = 0, dern = 0, tSauve = 0;
  if (millis() - t >= 5000) {
    unsigned long dt = millis() - t; t = millis();
    noInterrupts(); unsigned long n = imp; interrupts();
    double l = (n - dern) / IMP_PAR_L; dern = n;
    debit = l * 60000.0 / dt;
    total += l; jour += l; mois += l; annee += l;
    struct tm tm;
    if (getLocalTime(&tm, 10)) {
      if (jJ >= 0 && tm.tm_yday != jJ) jour = 0;
      if (jM >= 0 && tm.tm_mon != jM) mois = 0;
      if (jA >= 0 && tm.tm_year != jA) annee = 0;
      jJ = tm.tm_yday; jM = tm.tm_mon; jA = tm.tm_year;
    }
    if (n != impSauve && millis() - tSauve > 60000UL) { tSauve = millis(); impSauve = n; sauve(); }   // au plus 1 écriture / min
  }
}
`,
    etapes: ["Débitmètre sur la sortie de la cuve (ou après la pompe), flèche dans le sens de l'eau, filtre en amont (les débris bloquent la turbine).", "Calibrer : remplir un seau de 10 L, comparer avec la page, corriger IMP_PAR_L.", "Mettre le prix réel de l'eau (facture : eau + assainissement, souvent 3,50 à 5 €/m³).", "Le même ESP32 peut aussi faire le niveau de la cuve : ajouter le capteur du montage « Niveau de cuve » sur d'autres broches."] });

  add({ id: "e_alarme_gel", auto: true, titre: "Alarme de gel des canalisations avec notification sur le téléphone", carte: "ESP32", niveau: "Intermédiaire", liens: ["abri_pompe"],
    resume: "Jusqu'à 6 sondes étanches (cave, vide sanitaire, abri de pompe, compteur d'eau…) : câble chauffant mis en route automatiquement, et alerte sur le téléphone par l'appli gratuite « ntfy » (sans compte) si la température approche 0 °C ou si une sonde tombe en panne.",
    materiel: [["ESP32 DevKit", 1, 7], ["Sondes DS18B20 étanches (câble 1 à 3 m)", 3, 3], ["Résistance 4,7 kΩ", 1, 0.1], ["Module relais 1 voie (commande du câble chauffant)", 1, 3], ["Câble chauffant hors-gel avec thermostat intégré", 1, 25], ["Buzzer actif", 1, 1], ["Alimentation USB 5 V + boîtier", 1, 10]],
    cablage: [["Toutes les sondes : rouge / noir / jaune", "3V3 / GND / GPIO 4 (en parallèle sur le même fil)"], ["Résistance 4,7 kΩ", "entre GPIO 4 et 3V3"], ["Relais IN", "GPIO 26"], ["Buzzer", "GPIO 25 et GND"]],
    biblio: ["OneWire", "DallasTemperature (Miles Burton)"], code: String.raw`// Alarme de gel des canalisations (cave, vide sanitaire, abri, pompe) avec notification sur le téléphone — Atelier Créateur (Oodadou)
// Plusieurs sondes étanches DS18B20 sur le même fil ; alerte par l'appli gratuite « ntfy » + câble chauffant automatique.
#include <WiFi.h>
#include <HTTPClient.h>
#include <WiFiClientSecure.h>
#include <OneWire.h>
#include <DallasTemperature.h>

const char* WIFI_NOM = "MonWifi";
const char* WIFI_MDP = "MotDePasse";
const char* NTFY_SUJET = "gel-maison-x7k2q9";   // nom de « sujet » ntfy : choisir un nom long et difficile à deviner
const int PIN_SONDES = 4;       // fil de données des DS18B20 (+ 4,7 kΩ vers 3,3 V)
const int PIN_CHAUFFE = 26;     // relais du câble chauffant (thermostaté de préférence)
const bool RELAIS_ACTIF_BAS = true;
const int PIN_BUZ = 25;         // buzzer
const float T_CHAUFFE = 3.0, T_CHAUFFE_FIN = 6.0;  // câble chauffant : marche sous 3 °C, arrêt à 6 °C
const float T_ALERTE = 1.0;     // notification sous 1 °C
const unsigned long RAPPEL = 3600000UL;            // nouvelle alerte toutes les heures tant que ça dure
const char* NOMS[] = {"Cave", "Vide sanitaire", "Abri pompe", "Sonde 4", "Sonde 5", "Sonde 6"};

OneWire ow(PIN_SONDES);
DallasTemperature sondes(&ow);
int nb = 0;
bool chauffe = false, alerte = false;
unsigned long tAlerte = 0;

void relais(bool on) { chauffe = on; digitalWrite(PIN_CHAUFFE, (on ^ RELAIS_ACTIF_BAS) ? HIGH : LOW); }
bool notifie(const String& titre, const String& msg, bool urgent) {
  if (WiFi.status() != WL_CONNECTED) { WiFi.begin(WIFI_NOM, WIFI_MDP); delay(5000); }
  if (WiFi.status() != WL_CONNECTED) return false;
  WiFiClientSecure client; client.setInsecure();
  HTTPClient http;
  http.begin(client, String("https://ntfy.sh/") + NTFY_SUJET);
  http.addHeader("Title", titre);
  http.addHeader("Priority", urgent ? "urgent" : "default");
  http.addHeader("Tags", urgent ? "snowflake,warning" : "white_check_mark");
  int code = http.POST(msg);
  http.end();
  Serial.print("Notification : "); Serial.println(code);
  return code == 200;
}

void setup() {
  Serial.begin(115200);
  pinMode(PIN_CHAUFFE, OUTPUT); relais(false); pinMode(PIN_BUZ, OUTPUT);
  sondes.begin(); nb = sondes.getDeviceCount();
  Serial.print("Sondes trouvees : "); Serial.println(nb);
  WiFi.mode(WIFI_STA); WiFi.begin(WIFI_NOM, WIFI_MDP);
  unsigned long t0 = millis();
  while (WiFi.status() != WL_CONNECTED && millis() - t0 < 20000) delay(250);
  notifie("Alarme gel en service", String(nb) + " sonde(s) trouvée(s).", false);
}

void loop() {
  sondes.requestTemperatures();
  float mini = 99; String detail = ""; int panne = 0;
  for (int i = 0; i < nb && i < 6; i++) {
    float t = sondes.getTempCByIndex(i);
    if (t == DEVICE_DISCONNECTED_C) { panne++; detail += String(NOMS[i]) + " : sonde muette\n"; continue; }
    mini = min(mini, t); detail += String(NOMS[i]) + " : " + String(t, 1) + " °C\n";
  }
  Serial.print(detail);
  if (nb == 0 || panne == nb) mini = 99;
  // câble chauffant avec hystérésis
  if (!chauffe && mini < T_CHAUFFE) relais(true);
  else if (chauffe && mini > T_CHAUFFE_FIN) relais(false);
  // alerte
  bool froid = mini < T_ALERTE;
  if (froid && (!alerte || millis() - tAlerte > RAPPEL)) { alerte = true; tAlerte = millis(); notifie("RISQUE DE GEL", detail + (chauffe ? "Câble chauffant en marche." : ""), true); }
  if (!froid && alerte && mini > T_ALERTE + 2) { alerte = false; notifie("Fin du risque de gel", detail, false); }
  if (panne && millis() - tAlerte > RAPPEL) { tAlerte = millis(); notifie("Sonde en panne", detail, true); }
  digitalWrite(PIN_BUZ, froid ? HIGH : LOW);
  delay(30000);                    // mesure toutes les 30 s
}
`,
    etapes: ["Sur le téléphone : installer l'appli gratuite « ntfy » (Android / iPhone), s'abonner au sujet choisi dans le programme (nom long et difficile à deviner : n'importe qui connaissant le nom peut lire les messages).", "Sondes collées sur les tuyaux (ruban alu) aux points les plus froids, sous l'isolant ; noms des sondes à changer dans NOMS (l'ordre suit les numéros de série : tester une sonde à la fois au début).", "Câble chauffant : modèle avec thermostat intégré et prise, branché sur une prise commandée par le relais dans un boîtier fermé (ou prise connectée) ; le relais n'est qu'une sécurité de plus.", "Une notification « en service » arrive au démarrage : c'est le test.", "Coupure d'électricité = plus d'alerte : un petit onduleur ou une batterie USB derrière l'ESP32 la garde en veille plusieurs heures."] });

  add({ id: "e_humidite_bois", auto: true, titre: "Humidimètre à bois : chauffage, menuiserie, tournage (le bois est-il sec ?)", carte: "Arduino Nano ou ESP32", niveau: "Débutant", liens: ["abri_buches", "chevalet_buches", "chariot_buches"],
    resume: "Deux pointes plantées dans le bois : l'écran indique l'humidité et dit si le bois est bon à brûler, bon pour un meuble, pour l'extérieur ou à finir au tour. Base (Nano) : bois de chauffage, 10 à 28 %. Atelier (ESP32) : 7 à 30 %, 16 essences, correction de température, mesures sur le téléphone en Bluetooth. Pro : + balance de séchage, l'appli suit le séchage de chaque pièce.",
    materiel: [["Arduino Nano", 1, 6], ["Écran OLED 0,96\" I2C", 1, 4], ["Résistance 10 MΩ (1 %) + condensateur 100 nF", 1, 0.3], ["2 pointes inox ou clous (écartés de 25 mm, dans un manche)", 1, 1], ["Bouton poussoir", 1, 0.5], ["Pile 9 V + coupleur, interrupteur", 1, 4], ["Boîtier (à imprimer)", 1, 0]],
    cablage: [["Pointe 1", "5V"], ["Pointe 2", "A0"], ["Résistance 10 MΩ", "entre A0 et GND"], ["Condensateur 100 nF", "entre A0 et GND"], ["Bouton (changer d'essence)", "entre D2 et GND"], ["OLED SDA / SCL / VCC / GND", "A4 / A5 / 5V / GND"], ["Pile 9 V", "VIN et GND (via interrupteur)"]],
    biblio: ["Adafruit SSD1306", "Adafruit GFX Library"], code: String.raw`// Humidimètre à bois de chauffage (à pointes) : le bois est-il assez sec pour brûler ? — Atelier Créateur (Oodadou)
// Mesure la résistance du bois entre deux pointes ; plus il est sec, plus elle est grande. Plage utile ≈ 11 à 30 %.
#include <Wire.h>
#include <Adafruit_SSD1306.h>

const int PIN_MES = A0;          // pointe 1 -> 5V ; pointe 2 -> A0 ; résistance 10 MΩ entre A0 et GND ; 100 nF entre A0 et GND
const float R_REF = 10.0;        // MΩ
const int PIN_BOUTON = 2;        // bouton : changer d'essence
float CORR = 0.0;                // correction (%) après comparaison avec un humidimètre du commerce

// table résistance (MΩ) -> humidité (%) pour un bois résineux à 20 °C (douglas, réf. US Forest Products Lab)
const float TR[] = {1660, 630, 265, 120, 60, 33, 18.6, 11.2, 7.1, 4.6, 3.0, 2.1, 1.1, 0.6, 0.36, 0.23};
const float TH[] = {9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 22, 24, 26, 28};
const int NT = 16;
const char* ESS[] = {"Resineux", "Chene", "Hetre / frene", "Charme / bouleau"};
const float ESS_CORR[] = {0.0, -1.5, -0.5, 0.5};   // décalage approximatif par essence
int ess = 1;

Adafruit_SSD1306 ecran(128, 64, &Wire, -1);

float resistance() {                // MΩ (attendre la stabilisation : 10 MΩ x 100 nF = 1 s)
  long s = 0; for (int i = 0; i < 20; i++) { s += analogRead(PIN_MES); delay(50); }
  float a = s / 20.0;
  if (a < 2) return 1e6;            // pas de contact / bois très sec
  if (a > 1020) return 0.01;        // court-circuit / bois trempé
  return R_REF * (1023.0 - a) / a;
}
float humidite(float r) {
  if (r >= TR[0]) return -1;        // sous 9 % : hors plage
  if (r <= TR[NT - 1]) return 99;   // au-dessus de 28 % : trempé
  for (int i = 0; i < NT - 1; i++) if (r <= TR[i] && r >= TR[i + 1]) {
    float k = (log10(TR[i]) - log10(r)) / (log10(TR[i]) - log10(TR[i + 1]));
    return TH[i] + k * (TH[i + 1] - TH[i]) + ESS_CORR[ess] + CORR;
  }
  return -1;
}

void setup() {
  pinMode(PIN_BOUTON, INPUT_PULLUP);
  Serial.begin(9600);
  ecran.begin(SSD1306_SWITCHCAPVCC, 0x3C);
}

void loop() {
  if (digitalRead(PIN_BOUTON) == LOW) { ess = (ess + 1) % 4; delay(300); }
  float r = resistance(), h = humidite(r);
  ecran.clearDisplay(); ecran.setTextColor(SSD1306_WHITE);
  ecran.setTextSize(1); ecran.setCursor(0, 0); ecran.print(ESS[ess]);
  ecran.setTextSize(3); ecran.setCursor(0, 16);
  if (r > 1e5) ecran.print("--");
  else if (h < 0) ecran.print("<10%");
  else if (h > 90) ecran.print(">28%");
  else { ecran.print(h, 0); ecran.print("%"); }
  ecran.setTextSize(1); ecran.setCursor(0, 48);
  if (r > 1e5) ecran.print("Planter les pointes");
  else if (h < 20) ecran.print("SEC : bon a bruler");
  else if (h < 25) ecran.print("Presque : encore 2-6 mois");
  else ecran.print("VERT : laisser secher");
  ecran.display();
  Serial.print("R = "); Serial.print(r, 2); Serial.print(" Mohm  humidite = "); Serial.println(h, 1);
}
`,
    etapes: ["Fendre une bûche et mesurer au milieu de la face fraîchement fendue (l'extérieur sèche plus vite et trompe).", "Pointes plantées de 5 à 8 mm, dans le sens des fibres ; attendre 3 s que la valeur se stabilise.", "Précision : ± 2 % au mieux. Le comparer une fois à un humidimètre du commerce (15 €) et corriger CORR ; mesurer vers 20 °C (le bois froid donne des valeurs trop basses).", "Repères : moins de 20 % = bon bois de chauffage ; 20–25 % = encore quelques mois ; au-dessus = vert (fume, encrasse le conduit, chauffe deux fois moins).", "Rien à mesurer sous 10 % : un bois de chauffage stocké dehors ne descend pas aussi bas."] });

  add({ id: "e_poulailler_web", auto: true, titre: "Porte de poulailler pilotable au téléphone (horaires du soleil calculés)", carte: "ESP32", niveau: "Intermédiaire", liens: ["poulailler", "poulailler_mobile"],
    resume: "Version Wi-Fi de la porte automatique : plus de capteur de lumière, l'ESP32 calcule chaque jour le lever et le coucher du soleil pour ta position. Page sur le téléphone : ouvrir, fermer, mode auto / manuel, horaires du jour, journal.",
    materiel: [["ESP32 DevKit", 1, 7], ["Pont en H DRV8871 (ou L298N)", 1, 4], ["Motoréducteur 12 V 10–30 tr/min", 1, 12], ["Fins de course (microrupteurs)", 2, 1], ["Alimentation 12 V (ou batterie + petit panneau 10–20 Wc) + convertisseur 5 V", 1, 15], ["Boîtier étanche", 1, 8]],
    cablage: [["Pont en H IN1 / IN2", "GPIO 25 / GPIO 26"], ["Moteur", "sorties du pont en H ; pont alimenté en 12 V"], ["Fin de course haut", "entre GPIO 32 et GND"], ["Fin de course bas", "entre GPIO 33 et GND"], ["ESP32 VIN", "5 V du convertisseur"]],
    biblio: [], code: String.raw`// Porte de poulailler pilotable au téléphone, horaires calculés sur le lever / coucher du soleil — Atelier Créateur (Oodadou)
// Pas de capteur de lumière : l'ESP32 calcule chaque jour le lever et le coucher du soleil pour ta position.
#include <WiFi.h>
#include <WebServer.h>
#include <ESPmDNS.h>
#include <time.h>
#include <math.h>

const char* WIFI_NOM = "MonWifi";
const char* WIFI_MDP = "MotDePasse";
const float LATITUDE = 44.90, LONGITUDE = 4.40;   // ta position (Google Maps : clic droit sur la maison)
const int OUVRE_APRES = 30;      // minutes après le lever du soleil
const int FERME_APRES = 30;      // minutes après le coucher (les poules rentrent seules au crépuscule)
const int OUVRE_PAS_AVANT = 7 * 60;  // jamais avant 7 h 00 (renard à l'aube), en minutes
const int IN1 = 25, IN2 = 26;    // pont en H (DRV8871, L298N…) -> moteur 12 V
const int FC_HAUT = 32, FC_BAS = 33;   // fins de course (contact vers GND) : LOW = atteint
const unsigned long SECURITE = 15000UL; // le moteur ne tourne jamais plus de 15 s

WebServer server(80);
enum Etat { INCONNU, OUVERTE, FERMEE, BLOQUEE };
Etat etat = INCONNU;
bool autoMode = true;
int lever = -1, coucher = -1, jourCalc = -1;   // minutes depuis minuit (heure locale)
String journal = "";

void note(const String& s) { struct tm t; char b[16] = "--:--"; if (getLocalTime(&t, 10)) strftime(b, sizeof b, "%d/%m %H:%M", &t); journal = String(b) + " " + s + "<br>" + journal; if (journal.length() > 1500) journal = journal.substring(0, 1500); Serial.println(s); }
void moteur(int s) { digitalWrite(IN1, s > 0 ? HIGH : LOW); digitalWrite(IN2, s < 0 ? HIGH : LOW); }
bool bouger(int sens) {
  int fc = sens > 0 ? FC_HAUT : FC_BAS; unsigned long t0 = millis(); moteur(sens);
  while (digitalRead(fc) == HIGH) { if (millis() - t0 > SECURITE) { moteur(0); return false; } delay(5); }
  moteur(0); return true;
}
void ouvrir() { if (bouger(1)) { etat = OUVERTE; note("Porte ouverte"); } else { etat = BLOQUEE; note("BLOCAGE à l'ouverture"); } }
void fermer() { if (bouger(-1)) { etat = FERMEE; note("Porte fermée"); } else { etat = BLOQUEE; note("BLOCAGE à la fermeture"); } }

// lever / coucher du soleil (algorithme NOAA simplifié, précision ~2 min)
void calculSoleil(struct tm& t) {
  float g = 2.0 * M_PI / 365.0 * t.tm_yday;
  float eqt = 229.18 * (0.000075 + 0.001868 * cos(g) - 0.032077 * sin(g) - 0.014615 * cos(2 * g) - 0.040849 * sin(2 * g));
  float decl = 0.006918 - 0.399912 * cos(g) + 0.070257 * sin(g) - 0.006758 * cos(2 * g) + 0.000907 * sin(2 * g) - 0.002697 * cos(3 * g) + 0.00148 * sin(3 * g);
  float lat = LATITUDE * M_PI / 180.0;
  float c = cos(90.833 * M_PI / 180.0) / (cos(lat) * cos(decl)) - tan(lat) * tan(decl);
  c = constrain(c, -1.0f, 1.0f);
  float ha = acos(c) * 180.0 / M_PI;
  int decal = (t.tm_isdst > 0 ? 120 : 60);     // heure de Paris : UTC+1 l'hiver, UTC+2 l'été
  lever = (int)(720 - 4 * (LONGITUDE + ha) - eqt) + decal;
  coucher = (int)(720 - 4 * (LONGITUDE - ha) - eqt) + decal;
  jourCalc = t.tm_yday;
}
String hm(int m) { char b[8]; snprintf(b, sizeof b, "%02d:%02d", m / 60, m % 60); return String(b); }

String page() {
  String s;
  s.reserve(2000);
  s += "<!DOCTYPE html><html><head><meta charset='utf-8'><meta name='viewport' content='width=device-width'><title>Poulailler</title>";
  s += "<style>body{font-family:sans-serif;margin:12px;max-width:520px}button{font-size:18px;padding:10px 16px;margin:4px}.b{background:#f6f0e4;padding:10px;border-radius:8px;margin:8px 0}</style></head><body><h2>Poulailler</h2><div class='b'>Porte : <b>";
  const char* E[] = {"position inconnue", "OUVERTE", "FERMÉE", "BLOQUÉE (vérifier)"};
  s += E[etat];
  s += "</b><br>Mode : ";
  s += autoMode ? "automatique" : "manuel";
  if (lever >= 0) s += "<br>Aujourd'hui : ouverture " + hm(max(lever + OUVRE_APRES, OUVRE_PAS_AVANT)) + ", fermeture " + hm(coucher + FERME_APRES) + "<br>(lever " + hm(lever) + ", coucher " + hm(coucher) + ")";
  s += "</div><form action='/ouvrir' style='display:inline'><button>Ouvrir</button></form><form action='/fermer' style='display:inline'><button>Fermer</button></form>";
  s += "<form action='/auto' style='display:inline'><button>";
  s += autoMode ? "Passer en manuel" : "Remettre en auto";
  s += "</button></form><h3>Journal</h3><div class='b'>" + journal + "</div></body></html>";
  return s;
}
void retour() { server.sendHeader("Location", "/"); server.send(303); }

void setup() {
  Serial.begin(115200);
  pinMode(IN1, OUTPUT); pinMode(IN2, OUTPUT); moteur(0);
  pinMode(FC_HAUT, INPUT_PULLUP); pinMode(FC_BAS, INPUT_PULLUP);
  if (digitalRead(FC_HAUT) == LOW) etat = OUVERTE; else if (digitalRead(FC_BAS) == LOW) etat = FERMEE;
  WiFi.mode(WIFI_STA); WiFi.begin(WIFI_NOM, WIFI_MDP);
  unsigned long t0 = millis();
  while (WiFi.status() != WL_CONNECTED && millis() - t0 < 20000) delay(250);
  if (WiFi.status() == WL_CONNECTED) { MDNS.begin("poulailler"); Serial.print("http://poulailler.local ou http://"); Serial.println(WiFi.localIP()); }
  else { WiFi.mode(WIFI_AP); WiFi.softAP("Poulailler", "poules1234"); Serial.println("Reseau Poulailler -> http://192.168.4.1 (sans heure : mode manuel)"); }
  configTzTime("CET-1CEST,M3.5.0,M10.5.0/3", "pool.ntp.org");
  server.on("/", []() { server.send(200, "text/html; charset=utf-8", page()); });
  server.on("/ouvrir", []() { autoMode = false; ouvrir(); retour(); });
  server.on("/fermer", []() { autoMode = false; fermer(); retour(); });
  server.on("/auto", []() { autoMode = !autoMode; note(autoMode ? "Mode automatique" : "Mode manuel"); retour(); });
  server.begin();
  note("Démarrage");
}

void loop() {
  server.handleClient();
  static unsigned long tv = 0;
  if (millis() - tv < 10000) return;
  tv = millis();
  struct tm t;
  if (!getLocalTime(&t, 10)) return;
  if (t.tm_yday != jourCalc) calculSoleil(t);
  if (!autoMode || etat == BLOQUEE) return;
  int m = t.tm_hour * 60 + t.tm_min, ouv = max(lever + OUVRE_APRES, OUVRE_PAS_AVANT), fer = coucher + FERME_APRES;
  bool doitEtreOuverte = m >= ouv && m < fer;
  if (doitEtreOuverte && etat != OUVERTE) ouvrir();
  if (!doitEtreOuverte && etat != FERMEE) fermer();
}
`,
    etapes: ["Mettre la latitude et la longitude du poulailler (clic droit sur la carte dans Google Maps) et le Wi-Fi.", "Ouverture 30 min après le lever, jamais avant 7 h (renard à l'aube) ; fermeture 30 min après le coucher du soleil : régler OUVRE_APRES, FERME_APRES, OUVRE_PAS_AVANT.", "Sans Wi-Fi au poulailler : réseau « Poulailler » (mot de passe dans le programme), ouverture / fermeture à la main seulement (pas d'heure sans internet) — dans ce cas, préférer la version Nano à capteur de lumière.", "Trappe guillotine comme la version Nano ; « BLOQUÉE » affiché = un fin de course n'a pas répondu en 15 s : aller voir.", "Vérifier le soir pendant une semaine qu'aucune poule ne reste dehors."] });

  // ---------- autonomie (vague 3) ----------
  add({ id: "e_compost", auto: true, titre: "Thermomètre de compost : quand retourner le tas", carte: "Arduino Nano", niveau: "Débutant", liens: ["composteur_3bacs", "lombricomposteur"],
    resume: "Une sonde inox au cœur du tas suit la montée en chaleur : température maxi, jours au-dessus de 55 °C (graines d'herbes détruites), et l'écran dit quand retourner le tas, quand il manque d'azote ou d'eau, quand il est mûr.",
    materiel: [["Arduino Nano", 1, 6], ["Sonde DS18B20 en tige inox 30–50 cm (ou sonde étanche dans un tube inox)", 1, 8], ["Sonde DS18B20 étanche (air, option)", 1, 3], ["Résistance 4,7 kΩ", 1, 0.1], ["Écran OLED 0,96\" I2C", 1, 4], ["Bouton", 1, 0.5], ["Boîtier + pile 9 V ou batterie USB", 1, 8]],
    cablage: [["Sondes : rouge / noir / jaune", "5V / GND / D2 (en parallèle)"], ["Résistance 4,7 kΩ", "entre D2 et 5V"], ["Bouton « tas retourné »", "entre D3 et GND"], ["OLED SDA / SCL", "A4 / A5 ; VCC 5V ; GND"]],
    biblio: ["OneWire", "DallasTemperature (Miles Burton)", "Adafruit SSD1306", "Adafruit GFX Library"], code: String.raw`// Thermomètre de compost : suit la montée en température, dit quand retourner le tas — Atelier Créateur (Oodadou)
// Une sonde inox plantée au cœur du tas ; une 2e sonde (option) mesure l'air pour comparer.
#include <OneWire.h>
#include <DallasTemperature.h>
#include <Wire.h>
#include <Adafruit_SSD1306.h>
#include <EEPROM.h>

const int PIN_SONDES = 2;        // DS18B20 (sonde inox 30–50 cm au cœur du tas, + 1 sonde d'air en option), 4,7 kΩ vers 5V
const int PIN_BOUTON = 3;        // bouton : « je viens de retourner le tas » (remet le suivi à zéro)
const float T_HYGIENE = 55.0;    // au-dessus : graines d'herbes et germes détruits (3 jours conseillés)
const float T_TROP = 70.0;       // au-dessus : trop chaud (les micro-organismes meurent) -> retourner / arroser
const unsigned long MESURE = 600000UL;   // une mesure toutes les 10 min

OneWire ow(PIN_SONDES);
DallasTemperature sondes(&ow);
Adafruit_SSD1306 ecran(128, 64, &Wire, -1);
struct Suivi { float tMax; uint16_t heuresChaud; uint16_t heures; } suivi;   // gardé en EEPROM (coupure de pile)
float tCoeur = 0, tAir = -127;
int baisse = 0;                  // mesures successives en baisse après le pic

void raz() { suivi.tMax = 0; suivi.heuresChaud = 0; suivi.heures = 0; EEPROM.put(0, suivi); }

const char* conseil() {
  if (tCoeur > T_TROP) return "TROP CHAUD: retourner";
  if (suivi.tMax < 40 && suivi.heures > 72) return "Froid: azote/eau";
  if (suivi.tMax >= 50 && baisse >= 6 && tCoeur < suivi.tMax - 10) return "Retourner le tas !";
  if (tCoeur >= T_HYGIENE) return "Phase chaude: OK";
  if (suivi.heures > 24 * 60 && tCoeur - tAir < 5) return "Mur ou presque";
  return "Ca travaille";
}

void affiche() {
  ecran.clearDisplay(); ecran.setTextColor(SSD1306_WHITE);
  ecran.setTextSize(1); ecran.setCursor(0, 0); ecran.print("Compost");
  if (tAir > -100) { ecran.print("  air "); ecran.print(tAir, 0); ecran.print("C"); }
  ecran.setTextSize(3); ecran.setCursor(0, 12); ecran.print(tCoeur, 0); ecran.print("C");
  ecran.setTextSize(1); ecran.setCursor(0, 40); ecran.print("max "); ecran.print(suivi.tMax, 0); ecran.print("C  >55C: "); ecran.print(suivi.heuresChaud / 24.0, 1); ecran.print("j");
  ecran.setCursor(0, 54); ecran.print(conseil());
  ecran.display();
}

void setup() {
  pinMode(PIN_BOUTON, INPUT_PULLUP);
  Serial.begin(9600);
  sondes.begin();
  ecran.begin(SSD1306_SWITCHCAPVCC, 0x3C);
  EEPROM.get(0, suivi);
  if (isnan(suivi.tMax) || suivi.tMax > 100 || suivi.tMax < 0) raz();
}

void loop() {
  static unsigned long t = 0, tHeure = 0;
  static float prec = 0;
  if (digitalRead(PIN_BOUTON) == LOW) { raz(); baisse = 0; Serial.println("Tas retourne : suivi remis a zero"); delay(500); }
  if (t == 0 || millis() - t >= MESURE) {
    t = millis();
    sondes.requestTemperatures();
    tCoeur = sondes.getTempCByIndex(0);
    tAir = sondes.getDeviceCount() > 1 ? sondes.getTempCByIndex(1) : -127;
    if (tCoeur > -100) {
      if (tCoeur > suivi.tMax) suivi.tMax = tCoeur;
      baisse = (tCoeur < prec - 0.3) ? baisse + 1 : 0; prec = tCoeur;
    }
    Serial.print("Coeur "); Serial.print(tCoeur, 1); Serial.print(" C  air "); Serial.print(tAir, 1); Serial.print(" C  max "); Serial.println(suivi.tMax, 1);
  }
  if (millis() - tHeure >= 3600000UL) {   // bilan horaire, sauvegardé
    tHeure = millis(); suivi.heures++; if (tCoeur >= T_HYGIENE) suivi.heuresChaud++; EEPROM.put(0, suivi);
  }
  affiche();
  delay(1000);
}
`,
    etapes: ["Planter la sonde au centre du tas, à mi-hauteur ; boîtier à l'abri de la pluie.", "Un bon tas monte à 55–65 °C en 2 à 5 jours. Quand la température retombe nettement après le pic, l'écran dit « Retourner le tas » : on mélange, on arrose si c'est sec, et on appuie sur le bouton.", "Reste froid (moins de 40 °C) : trop de brun (feuilles, carton) ou trop sec : ajouter du vert (tontes, épluchures, fumier) et de l'eau.", "Plus de 70 °C : retourner, la chaleur tue aussi les bonnes bactéries.", "Mûr : la température reste proche de celle de l'air même après un retournement, odeur de sous-bois."] });

  add({ id: "e_chauffe_eau_solaire", auto: true, titre: "Régulation de chauffe-eau solaire (pompe différentielle)", carte: "Arduino Nano", niveau: "Intermédiaire", liens: ["chauffe_eau_solaire_bois"],
    resume: "La pompe ne tourne que quand le capteur solaire est plus chaud que le ballon (écart réglable), plus vite quand l'écart est grand ; sécurités ballon trop chaud, capteur en surchauffe, sonde en panne, antigel par circulation en option.",
    materiel: [["Résistances 220 Ω et 10 kΩ (grille du MOSFET)", 1, 0.2], ["Arduino Nano", 1, 6], ["Sondes DS18B20 étanches (1 au capteur, 1 au ballon)", 2, 3], ["Résistance 4,7 kΩ", 1, 0.1], ["Pompe de circulation 12 V eau chaude (type « solaire » ou « eau chaude 100 °C »)", 1, 25], ["MOSFET IRLZ44N + diode 1N4007 + résistances", 1, 2], ["Écran OLED I2C", 1, 4], ["Alimentation 12 V (ou petit panneau + batterie)", 1, 15]],
    cablage: [["Sondes : rouge / noir / jaune", "5V / GND / D2 (en parallèle)"], ["Résistance 4,7 kΩ", "entre D2 et 5V"], ["MOSFET grille (220 Ω, 10 kΩ vers GND)", "D9"], ["Pompe 12 V", "+12 V → pompe → drain ; source → GND ; diode en inverse sur la pompe"], ["OLED SDA / SCL", "A4 / A5"]],
    biblio: ["OneWire", "DallasTemperature (Miles Burton)", "Adafruit SSD1306", "Adafruit GFX Library"], code: String.raw`// Régulation de chauffe-eau solaire (différentielle) : la pompe tourne seulement quand le capteur est plus chaud que le ballon — Atelier Créateur (Oodadou)
#include <OneWire.h>
#include <DallasTemperature.h>
#include <Wire.h>
#include <Adafruit_SSD1306.h>

const int PIN_SONDES = 2;          // 2 sondes DS18B20 sur le même fil (4,7 kΩ vers 5V)
const int PIN_POMPE = 9;           // MOSFET (pompe 12 V) ou relais (circulateur 230 V via module certifié)
const bool POMPE_PWM = true;       // true : pompe 12 V à vitesse variable ; false : relais tout ou rien
const float DT_MARCHE = 7.0;       // la pompe démarre si capteur > ballon + 7 °C
const float DT_ARRET = 3.0;        // et s'arrête sous + 3 °C
const float T_BALLON_MAX = 75.0;   // sécurité : ballon assez chaud, on arrête de charger
const float T_CAPTEUR_MAX = 120.0; // capteur en surchauffe (stagnation) : on ne relance pas avant refroidissement
const float T_GEL = 3.0;           // capteur sous 3 °C : petite circulation antigel (circuit sans antigel seulement)
const bool ANTIGEL_PAR_CIRCULATION = false;  // false si le circuit est rempli de liquide antigel (conseillé)
// ordre des sondes : à vérifier au moniteur série (chauffer une sonde dans la main)
const int I_CAPTEUR = 0, I_BALLON = 1;

OneWire ow(PIN_SONDES);
DallasTemperature sondes(&ow);
Adafruit_SSD1306 ecran(128, 64, &Wire, -1);
bool marche = false, surchauffe = false;
unsigned long minutesMarche = 0;
float kwh = 0;                     // estimation grossière de l'énergie captée (débit supposé)
const float DEBIT_LMIN = 2.0;      // débit de la pompe (L/min) pour l'estimation

void pompe(int v) { if (POMPE_PWM) analogWrite(PIN_POMPE, v); else digitalWrite(PIN_POMPE, v > 0 ? HIGH : LOW); }

void setup() {
  pinMode(PIN_POMPE, OUTPUT); pompe(0);
  Serial.begin(9600);
  sondes.begin();
  ecran.begin(SSD1306_SWITCHCAPVCC, 0x3C);
}

void loop() {
  sondes.requestTemperatures();
  float tc = sondes.getTempCByIndex(I_CAPTEUR), tb = sondes.getTempCByIndex(I_BALLON);
  bool panne = tc < -100 || tb < -100;
  float dt = tc - tb;
  if (panne) { marche = false; pompe(0); }
  else {
    if (tc > T_CAPTEUR_MAX) surchauffe = true; else if (tc < T_CAPTEUR_MAX - 20) surchauffe = false;
    if (!marche && dt > DT_MARCHE && tb < T_BALLON_MAX && !surchauffe) marche = true;
    if (marche && (dt < DT_ARRET || tb >= T_BALLON_MAX || surchauffe)) marche = false;
    int vitesse = 0;
    if (marche) vitesse = POMPE_PWM ? constrain(map((long)dt, (long)DT_ARRET, 25L, 110L, 255L), 110L, 255L) : 255;
    if (!marche && ANTIGEL_PAR_CIRCULATION && tc < T_GEL) vitesse = 150;   // l'eau tiède du ballon protège le capteur
    pompe(vitesse);
    if (marche) kwh += DEBIT_LMIN / 60.0 * 5.0 * 4.186 * dt / 3600.0;    // 5 s de circulation : L × kJ/(L.K) × K -> kWh
  }
  ecran.clearDisplay(); ecran.setTextColor(SSD1306_WHITE); ecran.setTextSize(1);
  ecran.setCursor(0, 0); ecran.print("Capteur "); ecran.print(tc, 1); ecran.print(" C");
  ecran.setCursor(0, 12); ecran.print("Ballon  "); ecran.print(tb, 1); ecran.print(" C");
  ecran.setTextSize(2); ecran.setCursor(0, 28); ecran.print(panne ? "SONDE ?" : (surchauffe ? "SURCHAUF" : (marche ? "POMPE ON" : "attente")));
  ecran.setTextSize(1); ecran.setCursor(0, 54); ecran.print("Capte ~"); ecran.print(kwh, 1); ecran.print(" kWh");
  ecran.display();
  Serial.print("Capteur "); Serial.print(tc, 1); Serial.print("  ballon "); Serial.print(tb, 1); Serial.println(marche ? "  POMPE" : "");
  delay(5000);
}
`,
    etapes: ["Sonde capteur glissée en sortie haute du capteur (doigt de gant ou collée au tuyau sous l'isolant), sonde ballon au tiers bas du ballon.", "Repérer l'ordre des sondes au moniteur série (tenir une sonde dans la main) et corriger I_CAPTEUR / I_BALLON.", "Circuit capteur rempli d'antigel (propylène glycol alimentaire) et séparé de l'eau sanitaire par un échangeur (serpentin dans le ballon) : c'est le montage sûr.", "Vase d'expansion, soupape 3 bars, purgeur en point haut : sans eux, la surchauffe d'été fait éclater le circuit.", "Eau sanitaire : le ballon solaire sert de préchauffage avant le chauffe-eau normal (qui monte à 60 °C contre la légionelle)."] });

  add({ id: "e_ruche", auto: true, titre: "Ruche connectée : poids, température, alerte d'essaimage", carte: "ESP32", niveau: "Intermédiaire", liens: ["ruche_dadant", "ruche_warre", "ruche_horizontale"],
    resume: "Une balance sous la ruche suit la miellée et les réserves d'hiver sans ouvrir ; alerte sur le téléphone (appli « ntfy ») si le poids chute d'un coup (essaim qui part) ou si les réserves baissent trop, bilan chaque jour. Sur batterie : l'ESP32 dort entre deux mesures.",
    materiel: [["ESP32 (de préférence modèle basse consommation : FireBeetle, LOLIN D32)", 1, 9], ["Capteur de poids : 4 demi-ponts 50 kg ou barre 200 kg (+ HX711)", 1, 12], ["Sonde DS18B20 étanche + 4,7 kΩ", 1, 3], ["Batterie 18650 + petit panneau 1–2 W + chargeur TP4056", 1, 12], ["2 plateaux bois (balance) + boîtier étanche", 1, 10]],
    cablage: [["Cellules de charge", "HX711 E+ / E– / A+ / A– (schéma du kit 4 demi-ponts)"], ["HX711 DT / SCK", "GPIO 16 / GPIO 17 ; VCC 3V3 ; GND"], ["DS18B20", "GPIO 4 (+ 4,7 kΩ vers 3V3)"], ["Batterie / panneau", "chargeur TP4056 → ESP32 (broche 3V3 via régulateur ou entrée batterie de la carte)"]],
    biblio: ["HX711 (Bogdan Necula)", "OneWire", "DallasTemperature (Miles Burton)"], code: String.raw`// Ruche connectée : poids (miellée, réserves d'hiver), température, alerte d'essaimage sur le téléphone — Atelier Créateur (Oodadou)
// ESP32 sur batterie : il se réveille toutes les 30 min, mesure, envoie si besoin, et se rendort.
#include <WiFi.h>
#include <HTTPClient.h>
#include <WiFiClientSecure.h>
#include <HX711.h>
#include <OneWire.h>
#include <DallasTemperature.h>

const char* WIFI_NOM = "MonWifi";
const char* WIFI_MDP = "MotDePasse";
const char* NTFY_SUJET = "ruche-1-k8w3p2";   // sujet ntfy (long, difficile à deviner)
const int HX_DT = 16, HX_SCK = 17;           // module HX711
float ECHELLE = 21000.0;                     // à calibrer : poser un poids connu (voir étapes)
long ZERO = 0;                               // valeur à vide (plateau seul), notée au calibrage
const int PIN_SONDE = 4;                     // DS18B20 dans la ruche (au-dessus du couvain), 4,7 kΩ vers 3V3
const int MINUTES = 30;                      // période de mesure
const float ESSAIM_KG = 1.0;                 // perte brutale (en 30 min) qui signale un essaimage
const float RESERVE_MIN = 12.0;              // poids net (kg) sous lequel prévenir en hiver (à adapter : ruche vide + réserves)
const int HEURE_RAPPORT = 20;                // un message de bilan par jour vers 20 h

HX711 balance;
OneWire ow(PIN_SONDE);
DallasTemperature sonde(&ow);
RTC_DATA_ATTR float poidsPrec = -1;           // gardé pendant le sommeil
RTC_DATA_ATTR float poidsMatin = -1;
RTC_DATA_ATTR int cycles = 0;
RTC_DATA_ATTR bool alerteReserve = false;

bool envoie(const String& titre, const String& msg, bool urgent) {
  WiFi.mode(WIFI_STA); WiFi.begin(WIFI_NOM, WIFI_MDP);
  unsigned long t0 = millis(); while (WiFi.status() != WL_CONNECTED && millis() - t0 < 15000) delay(200);
  if (WiFi.status() != WL_CONNECTED) return false;
  WiFiClientSecure c; c.setInsecure(); HTTPClient http;
  http.begin(c, String("https://ntfy.sh/") + NTFY_SUJET);
  http.addHeader("Title", titre); http.addHeader("Priority", urgent ? "high" : "low"); http.addHeader("Tags", "bee");
  int code = http.POST(msg); http.end(); WiFi.disconnect(true);
  return code == 200;
}

void setup() {
  Serial.begin(115200);
  balance.begin(HX_DT, HX_SCK);
  balance.set_scale(ECHELLE); balance.set_offset(ZERO);
  sonde.begin(); sonde.requestTemperatures();
  float kg = balance.get_units(15), tC = sonde.getTempCByIndex(0);
  balance.power_down();
  Serial.print("Poids "); Serial.print(kg, 2); Serial.print(" kg  temperature "); Serial.println(tC, 1);
  String etat = "Poids " + String(kg, 1) + " kg, intérieur " + String(tC, 1) + " °C";
  if (poidsPrec > 0 && poidsPrec - kg > ESSAIM_KG) envoie("Essaimage possible", etat + " (-" + String(poidsPrec - kg, 1) + " kg en " + String(MINUTES) + " min)", true);
  if (kg < RESERVE_MIN && !alerteReserve) { alerteReserve = true; envoie("Reserves basses", etat + " : penser au nourrissement", true); }
  if (kg > RESERVE_MIN + 2) alerteReserve = false;
  cycles++;
  if (poidsMatin < 0) poidsMatin = kg;
  if (cycles % (24 * 60 / MINUTES) == 0) {   // environ une fois par jour
    envoie("Ruche : bilan du jour", etat + ", " + (kg >= poidsMatin ? "+" : "") + String(kg - poidsMatin, 2) + " kg depuis hier", false);
    poidsMatin = kg;
  }
  poidsPrec = kg;
  esp_sleep_enable_timer_wakeup((uint64_t)MINUTES * 60ULL * 1000000ULL);
  esp_deep_sleep_start();
}

void loop() {}
`,
    etapes: ["Calibrer avant la pose : plateau vide → lire la valeur brute (exemple « HX711 Calibration » de la bibliothèque) et la mettre dans ZERO ; poser un poids connu (sac de 10 kg) et ajuster ECHELLE jusqu'à lire 10,0 kg.", "Balance : deux plateaux en bois (CP 18 traité) avec les cellules aux 4 coins, ruche posée dessus, bien de niveau ; tout à l'abri de la pluie (toit débordant).", "Sur le téléphone : appli « ntfy », s'abonner au sujet choisi.", "Repères : +1 à +3 kg par jour en pleine miellée ; une chute de 1 à 3 kg en quelques minutes au printemps = essaim parti ; en hiver, une colonie consomme 1 à 2 kg par mois.", "Wi-Fi qui n'atteint pas le rucher : répéteur extérieur, ou version LoRa (prochaine vague si besoin)."] });

  add({ id: "e_tableau_bord", auto: true, titre: "Tableau de bord de la maison (tous les montages sur une page)", carte: "ESP32", niveau: "Débutant", liens: [],
    resume: "Un ESP32 interroge les autres montages Wi-Fi de l'appli (batterie solaire, compteur Linky, eau de pluie…) et affiche tout sur une seule page, rafraîchie toute seule : http://maison.local sur le téléphone.",
    materiel: [["ESP32 DevKit", 1, 7], ["Alimentation USB 5 V", 1, 5], ["Boîtier", 1, 4]],
    cablage: [["Rien à câbler", "juste l'alimentation USB"]],
    biblio: [], code: String.raw`// Tableau de bord de la maison : regroupe sur une seule page les montages ESP32 (batterie, Linky, eau de pluie…) — Atelier Créateur (Oodadou)
// L'ESP32 interroge chaque montage (page /json) et affiche tout sur une page pour le téléphone.
#include <WiFi.h>
#include <WebServer.h>
#include <ESPmDNS.h>
#include <HTTPClient.h>

const char* WIFI_NOM = "MonWifi";
const char* WIFI_MDP = "MotDePasse";
struct Source { const char* nom; const char* url; };
// adresses des autres montages : celles affichées dans leur moniteur série (réserver l'adresse dans la box si possible)
Source SOURCES[] = {
  {"Batterie solaire", "http://192.168.1.50/json"},
  {"Compteur Linky", "http://192.168.1.51/json"},
  {"Eau de pluie", "http://192.168.1.52/json"},
  {"Pluviomètre", "http://192.168.1.53/json"},
  {"Production solaire", "http://192.168.1.54/json"},
};
const int NS = sizeof(SOURCES) / sizeof(SOURCES[0]);
String reponses[8];
unsigned long vu[8];
WebServer server(80);

// transforme {"v":12.8,"a":-2.1} en lignes « v : 12.8 »
String lignes(const String& js) {
  String s = ""; int i = 0;
  while ((i = js.indexOf('"', i)) >= 0) {
    int j = js.indexOf('"', i + 1); if (j < 0) break;
    String cle = js.substring(i + 1, j);
    int k = js.indexOf(':', j); if (k < 0) break;
    int f = k + 1; bool texte = js[f] == '"';
    int fin = texte ? js.indexOf('"', f + 1) + 1 : f; if (texte && fin <= 0) break; if (!texte) while (fin < (int)js.length() && js[fin] != ',' && js[fin] != '}') fin++;
    String val = js.substring(texte ? f + 1 : f, texte ? fin - 1 : fin);
    s += "<tr><td>" + cle + "</td><td><b>" + val + "</b></td></tr>";
    i = fin;
  }
  return s;
}

void interroge() {
  for (int n = 0; n < NS; n++) {
    HTTPClient http; http.setTimeout(3000);
    if (http.begin(SOURCES[n].url) && http.GET() == 200) { reponses[n] = http.getString(); vu[n] = millis(); }
    http.end();
  }
}

String page() {
  String s;
  s.reserve(3000);
  s += "<!DOCTYPE html><html><head><meta charset='utf-8'><meta name='viewport' content='width=device-width'><meta http-equiv='refresh' content='20'><title>Maison</title>";
  s += "<style>body{font-family:sans-serif;margin:12px;max-width:560px}.b{background:#f3f1ea;padding:10px;border-radius:8px;margin:8px 0}td{padding:2px 10px 2px 0}.v{color:#a33}</style></head><body><h2>Maison</h2>";
  for (int n = 0; n < NS; n++) {
    s += "<div class='b'><b>"; s += SOURCES[n].nom; s += "</b>";
    if (!reponses[n].length()) s += " <span class='v'>pas de réponse</span>";
    else {
      unsigned long age = (millis() - vu[n]) / 1000;
      if (age > 120) s += " <span class='v'>(il y a " + String(age / 60) + " min)</span>";
      s += "<table>" + lignes(reponses[n]) + "</table>";
    }
    s += "<a href='"; s += SOURCES[n].url; s += "'>données brutes</a></div>";
  }
  s += "</body></html>";
  return s;
}

void setup() {
  Serial.begin(115200);
  WiFi.mode(WIFI_STA); WiFi.begin(WIFI_NOM, WIFI_MDP);
  while (WiFi.status() != WL_CONNECTED) delay(250);
  MDNS.begin("maison");
  Serial.print("http://maison.local ou http://"); Serial.println(WiFi.localIP());
  server.on("/", []() { server.send(200, "text/html; charset=utf-8", page()); });
  server.begin();
  interroge();
}

void loop() {
  server.handleClient();
  static unsigned long t = 0;
  if (millis() - t > 15000) { t = millis(); interroge(); }
}
`,
    etapes: ["Noter l'adresse de chaque montage (moniteur série au démarrage) et la « réserver » dans la box internet (bail DHCP fixe) pour qu'elle ne change plus.", "Mettre les adresses dans SOURCES (nom affiché + adresse terminée par /json) ; on peut en ajouter jusqu'à 8.", "Montages compatibles : moniteur de batterie, compteur Linky, compteur d'eau de pluie, pluviomètre, production solaire (ils ont tous une page /json).", "Raccourci sur l'écran d'accueil du téléphone : ouvrir http://maison.local puis « Ajouter à l'écran d'accueil »."] });

  // ---------- autonomie (vague 4) ----------
  add({ id: "e_pompe_fil_soleil", auto: true, titre: "Pompage solaire « au fil du soleil » (panneau → pompe, sans batterie)", carte: "Arduino Nano", niveau: "Intermédiaire", liens: ["support_panneau_solaire", "support_cuve_ibc", "reserve_eau_poulailler"],
    resume: "Un panneau solaire fait tourner directement une pompe 12 V : la carte adapte la vitesse pour tirer le maximum du panneau même par ciel voilé, s'arrête quand le réservoir est plein ou la source vide. Pas de batterie à acheter ni à remplacer : on stocke de l'eau au lieu de l'électricité.",
    materiel: [["Résistances 220 Ω et 10 kΩ (grille du MOSFET)", 1, 0.2], ["Panneau solaire 100–200 Wc « 12 V » (Vmp ≈ 18 V)", 1, 90], ["Pompe 12 V DC à membrane ou immergée solaire", 1, 45], ["Arduino Nano + convertisseur DC-DC (entrée jusqu'à 25 V → 5 V)", 1, 9], ["MOSFET IRLZ44N (ou IRF3205 + driver) + diode Schottky 10 A en inverse sur la pompe", 1, 4], ["Résistances 100 kΩ / 22 kΩ + 100 nF", 1, 0.3], ["Condensateur 2200 µF 35 V sur l'entrée panneau", 1, 2], ["Flotteurs à contact sec", 2, 4], ["Fusible 15 A + boîtier étanche", 1, 10]],
    cablage: [["Panneau + / –", "fusible → + pompe et entrée du convertisseur 5 V ; – au GND commun"], ["Pont diviseur", "+ panneau → 100 kΩ → A0 → 22 kΩ → GND ; 100 nF A0–GND"], ["MOSFET grille (220 Ω, 10 kΩ vers GND)", "D9 ; drain → – pompe ; source → GND"], ["Flotteur haut du réservoir", "entre D4 et GND"], ["Flotteur bas de la source", "entre D5 et GND"]],
    biblio: [], code: String.raw`// Pompage solaire « au fil du soleil » : panneau -> pompe, sans batterie — Atelier Créateur (Oodadou)
// La carte règle la vitesse de la pompe pour garder le panneau à sa tension de meilleure puissance (méthode « tension constante »).
const int PIN_VPV = A0;          // tension du panneau : + panneau -> 100 kΩ -> A0 -> 22 kΩ -> GND (+ 100 nF)
const float R1 = 100000.0, R2 = 22000.0;
float CAL = 1.000;               // tension au multimètre ÷ tension affichée
const int PIN_MOSFET = 9;        // MOSFET de la pompe (PWM)
const int PIN_PLEIN = 4;         // flotteur haut du réservoir : fermé (LOW) = plein -> on arrête
const int PIN_EAU = 5;           // flotteur bas de la source : fermé (LOW) = il y a de l'eau
const float V_MP = 17.5;         // tension de puissance maxi du panneau (étiquette « Vmp », panneau « 12 V » : 17–18,5 V)
const float V_DEPART = 15.0;     // sous cette tension : pas assez de soleil, la pompe reste arrêtée
const int PWM_MIN = 60;          // en dessous, la pompe cale : autant l'arrêter

int pwm = 0;
bool marche = false;
unsigned long tArret = 0;

float vpv() { long s = 0; for (int i = 0; i < 8; i++) s += analogRead(PIN_VPV); return s / 8.0 * 5.0 / 1023.0 * (R1 + R2) / R2 * CAL; }

void setup() {
  pinMode(PIN_MOSFET, OUTPUT); analogWrite(PIN_MOSFET, 0);
  pinMode(PIN_PLEIN, INPUT_PULLUP); pinMode(PIN_EAU, INPUT_PULLUP);
  Serial.begin(9600);
}

void loop() {
  float v = vpv();
  bool plein = digitalRead(PIN_PLEIN) == LOW, eau = digitalRead(PIN_EAU) == LOW;
  bool autorise = eau && !plein;
  if (!marche && autorise && v > V_DEPART + 1.0 && millis() - tArret > 30000UL) { marche = true; pwm = PWM_MIN; }
  if (marche) {
    if (!autorise) { marche = false; tArret = millis(); }
    else {
      if (v > V_MP + 0.2 && pwm < 255) pwm += 2;          // le panneau a de la marge : on accélère
      else if (v < V_MP - 0.2 && pwm > 0) pwm -= 4;       // le panneau s'écroule : on ralentit
      if (pwm < PWM_MIN && v < V_DEPART) { marche = false; tArret = millis(); }
      pwm = constrain(pwm, 0, 255);
    }
  }
  analogWrite(PIN_MOSFET, marche ? pwm : 0);
  static unsigned long t = 0;
  if (millis() - t > 1000) { t = millis(); Serial.print("Panneau "); Serial.print(v, 1); Serial.print(" V | pompe "); Serial.print(marche ? pwm * 100 / 255 : 0); Serial.print(" %");
    Serial.println(plein ? " | reservoir plein" : (!eau ? " | source vide" : "")); }
  delay(50);
}
`,
    etapes: ["Lire la tension Vmp sur l'étiquette du panneau et la mettre dans V_MP ; calibrer CAL au multimètre.", "Panneau et pompe de même « famille » : panneau 12 V (Vmp 17–18 V) pour pompe 12 V ; la puissance du panneau ≈ 1,5 × celle de la pompe.", "Le réservoir en hauteur (cuve IBC sur socle) sert de batterie : l'arrosage se fait ensuite par gravité, à toute heure.", "Méthode « tension constante » : 85 à 90 % d'un vrai régulateur MPPT, sans rien à régler d'autre.", "Débit indicatif : une pompe 12 V de 60 W monte 300 à 600 L par heure de plein soleil à 3–5 m de hauteur."] });

  add({ id: "e_poulailler_securite", auto: true, titre: "Poulailler : éclairage d'hiver progressif, alarme anti-prédateurs, abreuvoir hors-gel", carte: "Arduino Nano", niveau: "Intermédiaire", liens: ["poulailler", "poulailler_mobile", "reserve_eau_poulailler"],
    resume: "Lumière douce le matin en hiver pour garder 14 h de jour (la ponte continue), sirène et projecteur si un renard ou une fouine rôde la nuit, et l'eau de l'abreuvoir qui ne gèle plus. Une petite horloge garde l'heure même sans courant.",
    materiel: [["Résistances 220 Ω et 10 kΩ (grille du MOSFET)", 1, 0.2], ["Arduino Nano", 1, 6], ["Horloge DS3231 (avec pile)", 1, 3], ["Ruban LED blanc chaud 12 V (1 m) + MOSFET IRLZ44N", 1, 6], ["Détecteur PIR extérieur (HC-SR501 en boîtier)", 1, 4], ["Module 2 relais", 1, 4], ["Sirène 12 V + projecteur LED 12 V", 1, 15], ["Sonde DS18B20 étanche + 4,7 kΩ", 1, 3], ["Chauffe-abreuvoir 12 V ou câble chauffant", 1, 20], ["Interrupteur « alarme armée »", 1, 2], ["Alimentation 12 V ou batterie + panneau", 1, 20]],
    cablage: [["DS3231 SDA / SCL", "A4 / A5 ; VCC 5V ; GND"], ["MOSFET LED (grille via 220 Ω)", "D9"], ["PIR OUT", "D2"], ["Interrupteur alarme", "entre D3 et GND"], ["Relais sirène + projecteur", "D7"], ["Relais chauffe-abreuvoir", "D8"], ["DS18B20 (dans l'eau)", "D4 + 4,7 kΩ vers 5V"]],
    biblio: ["RTClib (Adafruit)", "OneWire", "DallasTemperature (Miles Burton)"], code: String.raw`// Poulailler : éclairage d'hiver progressif, alarme anti-prédateurs, abreuvoir hors-gel — Atelier Créateur (Oodadou)
#include <Wire.h>
#include <RTClib.h>
#include <OneWire.h>
#include <DallasTemperature.h>

const int PIN_LED = 9;           // MOSFET : ruban LED blanc chaud 12 V dans le poulailler (PWM)
const int PIN_PIR = 2;           // détecteur de mouvement extérieur (devant la trappe / l'enclos)
const int PIN_ARME = 3;          // interrupteur : alarme armée (contact vers GND)
const int PIN_SIRENE = 7;        // relais : sirène 12 V + projecteur LED clignotant
const int PIN_ABREUV = 8;        // relais : chauffe-abreuvoir / câble chauffant 12 V
const int PIN_SONDE = 4;         // DS18B20 dans l'eau de l'abreuvoir (4,7 kΩ vers 5V)
const bool RELAIS_ACTIF_BAS = true;
const int HEURES_LUMIERE = 14;   // durée de jour totale visée (au-delà : pas mieux pour les poules)
const int LEVER_HIVER = 8 * 60;  // lever du soleil approximatif en hiver (min) ; la lumière s'allume avant
const int AUBE = 30;             // allumage progressif sur 30 min (pas de réveil brutal)
const unsigned long SIRENE = 20000UL;  // 20 s de sirène
const float T_GEL = 2.0, T_FIN = 5.0;

RTC_DS3231 rtc;
OneWire ow(PIN_SONDE);
DallasTemperature sonde(&ow);
bool chauffe = false;
unsigned long tSirene = 0;

void relais(int pin, bool on) { digitalWrite(pin, (on ^ RELAIS_ACTIF_BAS) ? HIGH : LOW); }

// éclairage seulement le matin : on avance l'aube pour atteindre HEURES_LUMIERE (coucher naturel le soir)
int lumiere(int m, int mois) {
  const int COUCHER[12] = {1050, 1090, 1130, 1210, 1250, 1290, 1290, 1250, 1190, 1130, 1050, 1020};   // minutes, approximatif (centre France)
  int debut = COUCHER[mois - 1] - HEURES_LUMIERE * 60;
  if (debut >= LEVER_HIVER) return 0;            // jours assez longs : pas d'éclairage
  if (m < debut || m >= LEVER_HIVER) return 0;
  if (m < debut + AUBE) return map(m, debut, debut + AUBE, 5, 200);
  return 200;
}

void setup() {
  pinMode(PIN_LED, OUTPUT); pinMode(PIN_SIRENE, OUTPUT); pinMode(PIN_ABREUV, OUTPUT);
  relais(PIN_SIRENE, false); relais(PIN_ABREUV, false);
  pinMode(PIN_PIR, INPUT); pinMode(PIN_ARME, INPUT_PULLUP);
  Serial.begin(9600);
  sonde.begin();
  if (!rtc.begin()) Serial.println("Horloge DS3231 absente !");
  if (rtc.lostPower()) rtc.adjust(DateTime(F(__DATE__), F(__TIME__)));   // met l'heure du téléversement
}

void loop() {
  DateTime n = rtc.now();
  int m = n.hour() * 60 + n.minute();
  analogWrite(PIN_LED, lumiere(m, n.month()));
  // alarme : armée par l'interrupteur, active de 19 h à 8 h
  bool nuit = m >= 19 * 60 || m < 8 * 60;
  if (digitalRead(PIN_ARME) == LOW && nuit && digitalRead(PIN_PIR) == HIGH && tSirene == 0) { tSirene = millis(); relais(PIN_SIRENE, true); Serial.println("INTRUSION"); }
  if (tSirene && millis() - tSirene > SIRENE) { relais(PIN_SIRENE, false); if (digitalRead(PIN_PIR) == LOW) tSirene = 0; }
  // abreuvoir hors-gel
  static unsigned long tT = 0;
  if (millis() - tT > 30000UL) { tT = millis(); sonde.requestTemperatures(); float t = sonde.getTempCByIndex(0);
    if (t > -100) { if (!chauffe && t < T_GEL) { chauffe = true; relais(PIN_ABREUV, true); } else if (chauffe && t > T_FIN) { chauffe = false; relais(PIN_ABREUV, false); } }
    Serial.print(n.hour()); Serial.print(":"); Serial.print(n.minute()); Serial.print("  eau "); Serial.print(t, 1); Serial.println(chauffe ? " C  chauffe" : " C"); }
  delay(200);
}
`,
    etapes: ["Au premier téléversement, l'horloge prend l'heure de l'ordinateur ; ensuite la pile la garde (heure d'hiver toute l'année : c'est voulu).", "Éclairage seulement le matin, allumage progressif sur 30 min ; le soir, les poules se couchent avec le soleil (une lumière qui s'éteint d'un coup le soir les laisse hors du perchoir).", "14 h de lumière au total maximum, et une pause de quelques semaines en hiver n'est pas une mauvaise chose : les poules ne sont pas des machines.", "PIR pointé sur l'enclos à 1,5 m, loin des branches qui bougent ; sirène courte (20 s) : le but est de faire fuir, pas de gêner les voisins.", "Sonde dans l'abreuvoir (gaine étanche), chauffe en 12 V très basse puissance (10–20 W) : sûr au contact de l'eau."] });

  add({ id: "e_ruche_lora", auto: true, titre: "Ruche connectée par radio LoRa (rucher loin du Wi-Fi, 2 à 5 km)", carte: "2 × TTGO LoRa32 (ESP32 + radio 868 MHz)", niveau: "Avancé", liens: ["ruche_dadant", "ruche_warre", "ruche_horizontale"],
    titre2: "Programme 2 : récepteur à la maison", biblio2: ["LoRa (Sandeep Mistry)"],
    resume: "Comme la ruche connectée, mais pour un rucher sans Wi-Fi : l'émetteur pèse la ruche et envoie par radio LoRa (gratuit, sans abonnement, plusieurs km) ; le récepteur à la maison prévient sur le téléphone (essaimage, réserves, batterie) et envoie un bilan par jour, pour jusqu'à 8 ruches.",
    materiel: [["Carte TTGO LoRa32 / LilyGO T3 868 MHz (émetteur + récepteur)", 2, 18], ["Antennes 868 MHz (fournies ; ou antenne extérieure pour la portée)", 2, 5], ["Capteur de poids 4 × 50 kg + HX711", 1, 12], ["Sonde DS18B20 + 4,7 kΩ", 1, 3], ["Batterie 18650 + panneau 1–2 W (émetteur)", 1, 10], ["Alimentation USB (récepteur)", 1, 5]],
    cablage: [["Émetteur : HX711 DT / SCK", "GPIO 13 / GPIO 12 ; VCC 3V3"], ["Émetteur : DS18B20", "GPIO 4 + 4,7 kΩ vers 3V3"], ["Émetteur : batterie", "connecteur JST de la carte (mesure sur GPIO 35)"], ["Radio LoRa", "déjà câblée sur la carte (SS 18, RST 14, DIO0 26)"], ["Récepteur", "rien à câbler : USB + antenne"]],
    biblio: ["LoRa (Sandeep Mistry)", "HX711 (Bogdan Necula)", "OneWire", "DallasTemperature (Miles Burton)"], code: String.raw`// Ruche LoRa — ÉMETTEUR (au rucher, sur batterie) : pèse la ruche et envoie par radio jusqu'à 2–5 km — Atelier Créateur (Oodadou)
// Carte : TTGO LoRa32 / LilyGO T3 (ESP32 + radio SX1276 868 MHz intégrée).
#include <SPI.h>
#include <LoRa.h>
#include <HX711.h>
#include <OneWire.h>
#include <DallasTemperature.h>

const int RUCHE = 1;                         // numéro de la ruche (plusieurs émetteurs possibles)
const int HX_DT = 13, HX_SCK = 12;
float ECHELLE = 21000.0; long ZERO = 0;      // calibrage (voir étapes)
const int PIN_SONDE = 4;
const int PIN_VBAT = 35;                     // mesure de la batterie (pont 100 k / 100 k intégré sur la plupart des TTGO)
const int MINUTES = 30;
// broches radio des cartes TTGO LoRa32 / T3
const int LORA_SCK = 5, LORA_MISO = 19, LORA_MOSI = 27, LORA_SS = 18, LORA_RST = 14, LORA_DIO0 = 26;

HX711 balance;
OneWire ow(PIN_SONDE);
DallasTemperature sonde(&ow);

void setup() {
  Serial.begin(115200);
  balance.begin(HX_DT, HX_SCK); balance.set_scale(ECHELLE); balance.set_offset(ZERO);
  sonde.begin(); sonde.requestTemperatures();
  float kg = balance.get_units(15), t = sonde.getTempCByIndex(0), vb = analogRead(PIN_VBAT) / 4095.0 * 3.3 * 2.0 * 1.1;
  balance.power_down();
  SPI.begin(LORA_SCK, LORA_MISO, LORA_MOSI, LORA_SS);
  LoRa.setPins(LORA_SS, LORA_RST, LORA_DIO0);
  if (LoRa.begin(868E6)) {
    LoRa.setSpreadingFactor(10);             // portée ↑ (doit être identique au récepteur)
    LoRa.beginPacket(); LoRa.print("RUCHE;"); LoRa.print(RUCHE); LoRa.print(";"); LoRa.print(kg, 2); LoRa.print(";"); LoRa.print(t, 1); LoRa.print(";"); LoRa.print(vb, 2); LoRa.endPacket();
    LoRa.sleep();
  }
  Serial.print("Envoye : "); Serial.print(kg, 2); Serial.println(" kg");
  esp_sleep_enable_timer_wakeup((uint64_t)MINUTES * 60ULL * 1000000ULL);
  esp_deep_sleep_start();
}

void loop() {}
`, code2: String.raw`// Ruche LoRa — RÉCEPTEUR (à la maison, branché sur USB) : reçoit les mesures, alerte sur le téléphone (appli ntfy) — Atelier Créateur (Oodadou)
#include <SPI.h>
#include <LoRa.h>
#include <WiFi.h>
#include <HTTPClient.h>
#include <WiFiClientSecure.h>

const char* WIFI_NOM = "MonWifi";
const char* WIFI_MDP = "MotDePasse";
const char* NTFY_SUJET = "ruches-k8w3p2";    // sujet ntfy (long, difficile à deviner)
const float ESSAIM_KG = 1.0, RESERVE_MIN = 12.0, BATT_MIN = 3.4;
const int LORA_SCK = 5, LORA_MISO = 19, LORA_MOSI = 27, LORA_SS = 18, LORA_RST = 14, LORA_DIO0 = 26;
const int NR = 8;                             // jusqu'à 8 ruches
float prec[NR + 1], matin[NR + 1];
unsigned long vu[NR + 1], tBilan = 0;
bool alerteRes[NR + 1];

bool envoie(const String& titre, const String& msg, bool urgent) {
  if (WiFi.status() != WL_CONNECTED) return false;
  WiFiClientSecure c; c.setInsecure(); HTTPClient http;
  http.begin(c, String("https://ntfy.sh/") + NTFY_SUJET);
  http.addHeader("Title", titre); http.addHeader("Priority", urgent ? "high" : "low"); http.addHeader("Tags", "bee");
  int code = http.POST(msg); http.end(); return code == 200;
}

void setup() {
  Serial.begin(115200);
  for (int i = 0; i <= NR; i++) { prec[i] = -1; matin[i] = -1; vu[i] = 0; alerteRes[i] = false; }
  WiFi.mode(WIFI_STA); WiFi.begin(WIFI_NOM, WIFI_MDP);
  while (WiFi.status() != WL_CONNECTED) delay(300);
  SPI.begin(LORA_SCK, LORA_MISO, LORA_MOSI, LORA_SS);
  LoRa.setPins(LORA_SS, LORA_RST, LORA_DIO0);
  if (!LoRa.begin(868E6)) { Serial.println("Radio LoRa absente !"); while (true) delay(1000); }
  LoRa.setSpreadingFactor(10);
  envoie("Recepteur ruches en service", "En attente des mesures.", false);
}

void loop() {
  if (LoRa.parsePacket()) {
    String m = LoRa.readString(); int rssi = LoRa.packetRssi();
    // format : RUCHE;n;kg;temp;batterie
    if (m.startsWith("RUCHE;")) {
      int a = m.indexOf(';', 6), b = m.indexOf(';', a + 1), c = m.indexOf(';', b + 1);
      int n = m.substring(6, a).toInt(); float kg = m.substring(a + 1, b).toFloat(), t = m.substring(b + 1, c).toFloat(), vb = m.substring(c + 1).toFloat();
      if (n >= 1 && n <= NR) {
        String etat = "Ruche " + String(n) + " : " + String(kg, 1) + " kg, " + String(t, 1) + " °C, batterie " + String(vb, 2) + " V, signal " + String(rssi) + " dBm";
        Serial.println(etat);
        if (prec[n] > 0 && prec[n] - kg > ESSAIM_KG) envoie("Essaimage possible", etat, true);
        if (kg < RESERVE_MIN && !alerteRes[n]) { alerteRes[n] = true; envoie("Reserves basses", etat, true); }
        if (kg > RESERVE_MIN + 2) alerteRes[n] = false;
        if (vb > 1 && vb < BATT_MIN) envoie("Batterie faible", etat, false);
        if (matin[n] < 0) matin[n] = kg;
        prec[n] = kg; vu[n] = millis();
      }
    }
  }
  if (millis() - tBilan > 86400000UL) {        // bilan une fois par jour
    tBilan = millis(); String s = "";
    for (int n = 1; n <= NR; n++) if (prec[n] > 0) {
      s += "Ruche " + String(n) + " : " + String(prec[n], 1) + " kg (" + (prec[n] >= matin[n] ? "+" : "") + String(prec[n] - matin[n], 2) + " kg)";
      if (millis() - vu[n] > 7200000UL) s += " — plus de nouvelles depuis 2 h !";
      s += "\n"; matin[n] = prec[n];
    }
    if (s.length()) envoie("Ruches : bilan du jour", s, false);
  }
}
`,
    etapes: ["Toujours visser l'antenne avant d'alimenter une carte LoRa (sinon la radio peut griller).", "Programme 1 dans la carte du rucher (un numéro RUCHE différent par ruche), programme 2 dans celle de la maison, avec le Wi-Fi et le sujet ntfy.", "Calibrer la balance comme pour la ruche Wi-Fi (ZERO à vide, ECHELLE avec un poids connu).", "Portée : 1 à 2 km en campagne avec arbres, 5 km et plus en vue dégagée ; récepteur près d'une fenêtre ou antenne sur le toit. Le « signal » (dBm) dans les messages : au-dessus de −115, ça passe.", "Le 868 MHz est libre en Europe (temps d'émission limité : une mesure toutes les 30 min est très en dessous)."] });

  // ---------- autonomie (vague 5) ----------
  add({ id: "e_pluviometre", auto: true, titre: "Pluviomètre électronique (pluie du jour, du mois, de l'année)", carte: "ESP32", niveau: "Débutant", liens: ["support_cuve_ibc", "socle_recuperateur"],
    resume: "Un pluviomètre à auget du commerce (ou imprimé) compte la pluie tombée : aujourd'hui, hier, ce mois, cette année et l'intensité en cours, sur une page du téléphone. Se branche aussi sur le « Tableau de bord de la maison » (page /json).",
    materiel: [["ESP32 DevKit", 1, 7], ["Pluviomètre à auget avec contact ILS (pièce détachée de station météo)", 1, 15], ["Câble 2 fils, boîtier étanche, alimentation USB", 1, 12]],
    cablage: [["Contact de l'auget (2 fils)", "entre GPIO 27 et GND"]],
    biblio: [], code: String.raw`// Pluviomètre électronique à auget : pluie du jour, du mois, de l'année, intensité — page web + /json — Atelier Créateur (Oodadou)
// Chaque basculement de l'auget (≈ 0,28 mm) ferme un contact (aimant + capteur ILS).
#include <WiFi.h>
#include <WebServer.h>
#include <Preferences.h>
#include <time.h>

const char* WIFI_NOM = "MonWifi";
const char* WIFI_MDP = "MotDePasse";
const int PIN_AUGET = 27;          // contact ILS de l'auget (vers GND)
float MM_PAR_BASCULE = 0.2794;     // pluviomètres du commerce (WH-SP-RG, Misol) ; à calibrer (voir étapes)

WebServer server(80);
Preferences prefs;
volatile unsigned long bascules = 0;
volatile unsigned long dernier = 0;
double jour = 0, hier = 0, mois = 0, annee = 0;
int jJ = -1, jM = -1, jA = -1;
float intensite = 0;               // mm/h sur les 10 dernières minutes
unsigned long hist[60]; int hi = 0; // bascules par tranche de 10 s (10 min)

void IRAM_ATTR bascule() { unsigned long t = millis(); if (t - dernier > 200) { bascules++; dernier = t; } }   // anti-rebond 200 ms

void sauve() { prefs.putDouble("j", jour); prefs.putDouble("h", hier); prefs.putDouble("m", mois); prefs.putDouble("a", annee); prefs.putInt("jj", jJ); prefs.putInt("jm", jM); prefs.putInt("ja", jA); }

String page() {
  String s;
  s.reserve(1500);
  s += "<!DOCTYPE html><html><head><meta charset='utf-8'><meta name='viewport' content='width=device-width'><meta http-equiv='refresh' content='30'><title>Pluie</title>";
  s += "<style>body{font-family:sans-serif;margin:12px;max-width:520px}.g{font-size:38px;font-weight:bold}.b{background:#e9f0f8;padding:10px;border-radius:8px;margin:8px 0}td{padding:4px 12px 4px 0}</style></head><body><h2>Pluie</h2>";
  s += "<div class='g'>" + String(jour, 1) + " mm</div><div>aujourd'hui";
  if (intensite > 0.1) s += " · en ce moment " + String(intensite, 1) + " mm/h";
  s += "</div><div class='b'><table><tr><td>Hier</td><td><b>" + String(hier, 1) + " mm</b></td></tr><tr><td>Ce mois</td><td><b>" + String(mois, 1) + " mm</b></td></tr><tr><td>Cette année</td><td><b>" + String(annee, 0) + " mm</b></td></tr></table></div>";
  s += "<p style='color:#666'>1 mm = 1 L par m² de toit (≈ 0,8 L récupéré).</p></body></html>";
  return s;
}

void setup() {
  Serial.begin(115200);
  prefs.begin("pluvio", false);
  jour = prefs.getDouble("j", 0); hier = prefs.getDouble("h", 0); mois = prefs.getDouble("m", 0); annee = prefs.getDouble("a", 0);
  jJ = prefs.getInt("jj", -1); jM = prefs.getInt("jm", -1); jA = prefs.getInt("ja", -1);
  pinMode(PIN_AUGET, INPUT_PULLUP);
  attachInterrupt(digitalPinToInterrupt(PIN_AUGET), bascule, FALLING);
  for (int i = 0; i < 60; i++) hist[i] = 0;
  WiFi.mode(WIFI_STA); WiFi.begin(WIFI_NOM, WIFI_MDP);
  unsigned long t0 = millis(); while (WiFi.status() != WL_CONNECTED && millis() - t0 < 20000) delay(250);
  Serial.print("Page : http://"); Serial.println(WiFi.localIP());
  configTzTime("CET-1CEST,M3.5.0,M10.5.0/3", "pool.ntp.org");
  server.on("/", []() { server.send(200, "text/html; charset=utf-8", page()); });
  server.on("/json", []() { server.send(200, "application/json", "{\"jour_mm\":" + String(jour, 1) + ",\"hier_mm\":" + String(hier, 1) + ",\"mois_mm\":" + String(mois, 1) + ",\"annee_mm\":" + String(annee, 0) + ",\"mm_h\":" + String(intensite, 1) + "}"); });
  server.begin();
}

void loop() {
  server.handleClient();
  static unsigned long t = 0, prec = 0, tSauve = 0;
  if (millis() - t >= 10000) {
    t = millis();
    noInterrupts(); unsigned long n = bascules; interrupts();
    unsigned long d = n - prec; prec = n;
    double mm = d * MM_PAR_BASCULE; jour += mm; mois += mm; annee += mm;
    hist[hi] = d; hi = (hi + 1) % 60; unsigned long tot = 0; for (int i = 0; i < 60; i++) tot += hist[i];
    intensite = tot * MM_PAR_BASCULE * 6.0;       // 10 min -> par heure
    struct tm tm;
    if (getLocalTime(&tm, 10)) {
      if (jJ >= 0 && tm.tm_yday != jJ) { hier = jour; jour = 0; }
      if (jM >= 0 && tm.tm_mon != jM) mois = 0;
      if (jA >= 0 && tm.tm_year != jA) annee = 0;
      jJ = tm.tm_yday; jM = tm.tm_mon; jA = tm.tm_year;
    }
    if ((d > 0 && millis() - tSauve > 60000UL) || millis() - tSauve > 3600000UL) { tSauve = millis(); sauve(); }
  }
}
`,
    etapes: ["Pluviomètre de niveau, dégagé (loin des murs et des arbres : distance au moins égale à leur hauteur), entonnoir à 1 m du sol.", "Calibrer : verser lentement un volume connu d'eau (ex. 100 mL) dans l'entonnoir ; hauteur d'eau (mm) = volume (mL) ÷ surface de l'entonnoir (cm²) × 10 ; corriger MM_PAR_BASCULE.", "Nettoyer l'entonnoir chaque mois (feuilles, insectes) ; l'hiver, la neige ne compte qu'une fois fondue.", "Ajouter son adresse dans le « Tableau de bord de la maison » pour voir la pluie à côté de la cuve et de la batterie."] });

  add({ id: "e_alarme_fosse", auto: true, titre: "Alarme de niveau haut (fosse, puisard, relevage, cave inondable)", carte: "ESP32", niveau: "Débutant", liens: [],
    resume: "Deux flotteurs (haut et très haut) : buzzer et voyant sur place, message sur le téléphone (appli gratuite « ntfy ») avant que ça déborde, rappel toutes les 30 min, et un message de test chaque semaine pour être sûr que l'alarme vit encore.",
    materiel: [["Résistance 220 Ω (voyant)", 1, 0.1], ["ESP32 DevKit", 1, 7], ["Flotteurs à contact sec (poire ou tige)", 2, 5], ["Buzzer + voyant LED", 1, 2], ["Bouton « couper le buzzer »", 1, 1], ["Alimentation USB + boîtier étanche (au sec, au-dessus de la fosse)", 1, 12]],
    cablage: [["Flotteur « haut »", "entre GPIO 32 et GND"], ["Flotteur « très haut »", "entre GPIO 33 et GND"], ["Buzzer / voyant", "GPIO 25 / GPIO 26 (+ 220 Ω pour la LED)"], ["Bouton", "entre GPIO 27 et GND"]],
    biblio: [], code: String.raw`// Alarme de niveau haut (fosse, puisard, poste de relevage, cave inondable) avec notification — Atelier Créateur (Oodadou)
// Deux flotteurs : « haut » (pré-alarme) et « très haut » (alarme). Buzzer + voyant sur place, message sur le téléphone (appli ntfy).
#include <WiFi.h>
#include <HTTPClient.h>
#include <WiFiClientSecure.h>

const char* WIFI_NOM = "MonWifi";
const char* WIFI_MDP = "MotDePasse";
const char* NTFY_SUJET = "fosse-maison-q7r2m4";   // sujet ntfy : long et difficile à deviner
const char* LIEU = "Poste de relevage";
const int PIN_HAUT = 32;         // flotteur « haut » (contact vers GND quand l'eau monte)
const int PIN_TRES_HAUT = 33;    // flotteur « très haut »
const int PIN_BUZ = 25, PIN_VOYANT = 26;
const int PIN_ACQUIT = 27;       // bouton : couper le buzzer (l'alarme reste affichée)
const unsigned long CONFIRME = 5000UL;      // le niveau doit rester 5 s (vagues, remous)
const unsigned long RAPPEL = 1800000UL;     // rappel toutes les 30 min tant que ça dure

int niveau = 0, niveauEnvoye = 0;             // 0 normal, 1 haut, 2 très haut
unsigned long tChange = 0, tEnvoi = 0, tTest = 0;
bool muet = false;

bool envoie(const String& titre, const String& msg, const char* prio) {
  if (WiFi.status() != WL_CONNECTED) { WiFi.begin(WIFI_NOM, WIFI_MDP); unsigned long t0 = millis(); while (WiFi.status() != WL_CONNECTED && millis() - t0 < 10000) delay(200); }
  if (WiFi.status() != WL_CONNECTED) return false;
  WiFiClientSecure c; c.setInsecure(); HTTPClient http;
  http.begin(c, String("https://ntfy.sh/") + NTFY_SUJET);
  http.addHeader("Title", titre); http.addHeader("Priority", prio); http.addHeader("Tags", "droplet,warning");
  int code = http.POST(msg); http.end(); return code == 200;
}
int lit() { if (digitalRead(PIN_TRES_HAUT) == LOW) return 2; if (digitalRead(PIN_HAUT) == LOW) return 1; return 0; }

void setup() {
  Serial.begin(115200);
  pinMode(PIN_HAUT, INPUT_PULLUP); pinMode(PIN_TRES_HAUT, INPUT_PULLUP); pinMode(PIN_ACQUIT, INPUT_PULLUP);
  pinMode(PIN_BUZ, OUTPUT); pinMode(PIN_VOYANT, OUTPUT);
  WiFi.mode(WIFI_STA); WiFi.begin(WIFI_NOM, WIFI_MDP);
  unsigned long t0 = millis(); while (WiFi.status() != WL_CONNECTED && millis() - t0 < 20000) delay(250);
  envoie("Alarme de niveau en service", String(LIEU) + " : surveillance active.", "low");
  tTest = millis();
}

void loop() {
  unsigned long t = millis();
  static int brut = 0;
  int l = lit();
  if (l != brut) { brut = l; tChange = t; }
  if (brut != niveau && t - tChange > CONFIRME) {
    niveau = brut; muet = false;
    if (niveau == 2) envoie("NIVEAU TRES HAUT", String(LIEU) + " : débordement imminent ! Vérifier la pompe.", "urgent");
    else if (niveau == 1) envoie("Niveau haut", String(LIEU) + " : le niveau monte (pompe en panne ou forte pluie ?).", "high");
    else if (niveauEnvoye > 0) envoie("Niveau revenu normal", String(LIEU) + " : tout est rentré dans l'ordre.", "default");
    niveauEnvoye = niveau; tEnvoi = t;
  }
  if (niveau > 0 && t - tEnvoi > RAPPEL) { tEnvoi = t; envoie(niveau == 2 ? "Rappel : NIVEAU TRES HAUT" : "Rappel : niveau haut", String(LIEU) + " : toujours en alarme.", niveau == 2 ? "urgent" : "high"); }
  if (digitalRead(PIN_ACQUIT) == LOW) muet = true;
  digitalWrite(PIN_VOYANT, niveau == 0 ? LOW : (niveau == 2 ? (t / 250) % 2 : HIGH));
  digitalWrite(PIN_BUZ, (niveau == 2 && !muet && (t / 500) % 2) ? HIGH : LOW);
  if (t - tTest > 7UL * 86400000UL) { tTest = t; envoie("Alarme de niveau : test hebdomadaire", String(LIEU) + " : je fonctionne.", "min"); }   // preuve de vie
  delay(50);
}
`,
    etapes: ["Flotteur « haut » un peu au-dessus du niveau de démarrage normal de la pompe, « très haut » 10 cm sous le débordement ou sous l'arrivée d'eau.", "Tester en soulevant les flotteurs à la main : message « Niveau haut » puis « NIVEAU TRES HAUT » sur le téléphone.", "Boîtier et alimentation au sec, jamais dans la fosse ; câbles des flotteurs en gaine étanche.", "En cas de coupure de courant la pompe s'arrête aussi : une batterie USB ou un petit onduleur garde l'alarme en vie (et le message hebdomadaire prouve qu'elle marche)."] });

  add({ id: "e_ventil_cave", auto: true, titre: "Ventilation intelligente de cave à légumes / cellier", carte: "Arduino Nano", niveau: "Débutant", liens: ["cave_legumes_enterree", "clayette_fruits", "garde_manger"],
    resume: "Deux capteurs (dedans, dehors) : le ventilateur fait entrer l'air seulement quand il est plus frais dehors, sans faire geler ni dessécher la cave ; un peu d'air neuf chaque jour contre les odeurs et l'éthylène. Les légumes tiennent des mois de plus.",
    materiel: [["Résistances 10 kΩ (tirage des DHT22)", 2, 0.1], ["Arduino Nano", 1, 6], ["Capteurs DHT22 (un dedans, un dehors sous abri)", 2, 4], ["Ventilateur 12 V (120 mm) ou petit extracteur", 1, 8], ["Module relais ou MOSFET", 1, 3], ["Alimentation 12 V + convertisseur 5 V", 1, 10], ["Gaine Ø 100 + grille anti-rongeurs", 1, 10]],
    cablage: [["DHT22 dedans DATA", "D2 (+ 10 kΩ vers 5V)"], ["DHT22 dehors DATA", "D3 (+ 10 kΩ vers 5V), câble jusqu'à 10 m"], ["Relais ventilateur", "D7"]],
    biblio: ["DHT sensor library (Adafruit)", "Adafruit Unified Sensor"], code: String.raw`// Ventilation intelligente de cave à légumes / cellier : on ne fait entrer l'air que quand il est plus frais dehors — Atelier Créateur (Oodadou)
// Deux capteurs (dedans / dehors) : le ventilateur tourne si l'air extérieur refroidit la cave sans la faire geler ni la dessécher.
#include <DHT.h>

DHT dedans(2, DHT22), dehors(3, DHT22);
const int PIN_VENTIL = 7;         // relais (ou MOSFET) du ventilateur 12 V / extracteur
const bool RELAIS_ACTIF_BAS = true;
const float T_CIBLE = 4.0;        // température idéale de la cave (légumes racines, pommes : 2–5 °C)
const float T_MIN = 1.0;          // jamais d'air qui ferait descendre la cave sous 1 °C
const float ECART = 2.0;          // l'air extérieur doit être au moins 2 °C plus frais
const float HUM_MIN_DEHORS = 60;  // air trop sec dehors : les légumes se flétrissent
const unsigned long DUREE_MAX = 7200000UL;   // 2 h maxi d'affilée, puis 30 min de pause
const unsigned long PAUSE = 1800000UL;
const unsigned long AERATION = 86400000UL;   // au moins 15 min d'air neuf par jour (odeurs, éthylène)

bool marche = false;
unsigned long tDebut = 0, tFin = 0, tAeration = 0;
void relais(bool on) { marche = on; digitalWrite(PIN_VENTIL, (on ^ RELAIS_ACTIF_BAS) ? HIGH : LOW); }

void setup() { pinMode(PIN_VENTIL, OUTPUT); relais(false); dedans.begin(); dehors.begin(); Serial.begin(9600); tFin = millis() - PAUSE; }

void loop() {
  float ti = dedans.readTemperature(), hi = dedans.readHumidity(), te = dehors.readTemperature(), he = dehors.readHumidity();
  unsigned long t = millis();
  if (isnan(ti) || isnan(te)) { relais(false); Serial.println("Capteur illisible"); delay(5000); return; }
  bool utile = ti > T_CIBLE && te < ti - ECART && te > T_MIN - 3 && ti > T_MIN && (isnan(he) || he >= HUM_MIN_DEHORS || te < ti - 6);
  bool aerer = t - tAeration > AERATION && te > T_MIN - 2 && te < 25;
  if (!marche && (utile || aerer) && t - tFin > PAUSE) { relais(true); tDebut = t; }
  if (marche) {
    bool finAeration = !utile && t - tDebut > 900000UL;
    if (ti <= T_CIBLE - 0.5 || (!utile && finAeration) || t - tDebut > DUREE_MAX || ti < T_MIN || te >= ti) { relais(false); tFin = t; tAeration = t; }
  }
  Serial.print("Cave "); Serial.print(ti, 1); Serial.print(" C "); Serial.print(hi, 0); Serial.print(" % | dehors "); Serial.print(te, 1); Serial.print(" C "); Serial.print(he, 0); Serial.println(marche ? " % | VENTILATION" : " %");
  delay(10000);
}
`,
    etapes: ["Entrée d'air basse (gaine du ventilateur qui souffle l'air frais en bas), sortie haute à l'opposé (l'air chaud monte).", "Capteur extérieur à l'ombre, au nord, sous abri ; capteur intérieur au milieu de la cave, à hauteur des légumes.", "Réglages : pommes de terre 5–7 °C (en dessous elles sucrent) ; carottes, betteraves, choux, pommes 1–4 °C ; humidité 85–95 % pour les racines (sable humide).", "Grille fine (souris, insectes) sur les deux ouvertures, et un volet à fermer par grand froid."] });

  // ---------- autonomie (vague 6) ----------
  add({ id: "e_production_solaire", auto: true, titre: "Compteur de production solaire (kWh du jour, du mois, de l'année)", carte: "ESP32", niveau: "Intermédiaire", liens: ["support_panneau_solaire", "support_panneaux_abri", "carport_solaire"],
    resume: "Mesure ce que produisent réellement tes panneaux (installation 12/24/48 V) : puissance en direct, kWh d'aujourd'hui, d'hier, du mois, de l'année, rendement par kWc et économie en euros. Page sur le téléphone et /json pour le tableau de bord.",
    materiel: [["ESP32 DevKit", 1, 7], ["Module INA226 + shunt 50 A / 75 mV", 1, 12], ["Convertisseur 12–48 V → 5 V", 1, 4], ["Fusible 2 A (alimentation du montage) + boîtier", 1, 8]],
    cablage: [["Shunt", "sur le fil – entre les panneaux et le régulateur (tout le courant des panneaux y passe)"], ["INA226 IN+ / IN–", "les deux vis de mesure du shunt (retirer la résistance R100 du module)"], ["INA226 VBUS", "+ panneaux (via fusible) — 36 V maxi : en 48 V, mesurer côté batterie"], ["INA226 SDA / SCL / VCC / GND", "GPIO 21 / 22 / 3V3 / GND"]],
    biblio: ["INA226 (Rob Tillaart)"], code: String.raw`// Compteur de production solaire (installation 12/24 V) : puissance en direct, kWh du jour, du mois, de l'année — Atelier Créateur (Oodadou)
// Un INA226 + shunt sur le câble panneaux -> régulateur mesure tout ce que produisent les panneaux.
#include <Wire.h>
#include <INA226.h>
#include <WiFi.h>
#include <WebServer.h>
#include <Preferences.h>
#include <time.h>

const char* WIFI_NOM = "MonWifi";
const char* WIFI_MDP = "MotDePasse";
const float SHUNT_OHM = 0.0015, I_MAX = 50.0;   // shunt 50 A / 75 mV
const float SENS = 1.0;                         // -1.0 si le courant s'affiche négatif
const float WC = 400;                           // puissance crête installée (Wc) : pour le rendement affiché
const float PRIX_KWH = 0.25;                    // ce que coûterait le kWh au réseau

INA226 ina(0x40);
WebServer server(80);
Preferences prefs;
float V = 0, I = 0, P = 0, pMaxJour = 0;
double whJour = 0, whHier = 0, whMois = 0, whAn = 0, whTotal = 0;
int jJ = -1, jM = -1, jA = -1;
bool capteur = false;

void sauve() { prefs.putDouble("j", whJour); prefs.putDouble("h", whHier); prefs.putDouble("m", whMois); prefs.putDouble("a", whAn); prefs.putDouble("t", whTotal); prefs.putInt("jj", jJ); prefs.putInt("jm", jM); prefs.putInt("ja", jA); }
String kwh(double wh) { return String(wh / 1000.0, 2) + " kWh"; }

String page() {
  String s;
  s.reserve(1800);
  s += "<!DOCTYPE html><html><head><meta charset='utf-8'><meta name='viewport' content='width=device-width'><meta http-equiv='refresh' content='10'><title>Solaire</title>";
  s += "<style>body{font-family:sans-serif;margin:12px;max-width:520px}.g{font-size:40px;font-weight:bold}.b{background:#fbf4dc;padding:10px;border-radius:8px;margin:8px 0}td{padding:4px 12px 4px 0}</style></head><body><h2>Production solaire</h2>";
  s += "<div class='g'>" + String((int)P) + " W</div><div>" + String(P / WC * 100.0, 0) + " % de la puissance crête · " + String(V, 1) + " V · " + String(I, 1) + " A</div>";
  s += "<div class='b'><table><tr><td>Aujourd'hui</td><td><b>" + kwh(whJour) + "</b></td><td>maxi " + String((int)pMaxJour) + " W</td></tr>";
  s += "<tr><td>Hier</td><td><b>" + kwh(whHier) + "</b></td><td>" + String(whHier / WC, 1) + " kWh/kWc</td></tr>";
  s += "<tr><td>Ce mois</td><td><b>" + kwh(whMois) + "</b></td><td>" + String(whMois / 1000.0 * PRIX_KWH, 2) + " €</td></tr>";
  s += "<tr><td>Cette année</td><td><b>" + kwh(whAn) + "</b></td><td>" + String(whAn / 1000.0 * PRIX_KWH, 0) + " €</td></tr>";
  s += "<tr><td>Depuis le début</td><td><b>" + kwh(whTotal) + "</b></td><td></td></tr></table></div>";
  if (!capteur) s += "<p style='color:#a33'>Capteur INA226 non trouvé : vérifier le câblage.</p>";
  s += "<p style='color:#666'>Repère : une bonne journée d'été ≈ 5 kWh par kWc, une journée grise d'hiver 0,3 à 1.</p></body></html>";
  return s;
}

void setup() {
  Serial.begin(115200);
  Wire.begin();
  capteur = ina.begin();
  if (capteur) ina.setMaxCurrentShunt(I_MAX, SHUNT_OHM);
  prefs.begin("solaire", false);
  whJour = prefs.getDouble("j", 0); whHier = prefs.getDouble("h", 0); whMois = prefs.getDouble("m", 0); whAn = prefs.getDouble("a", 0); whTotal = prefs.getDouble("t", 0);
  jJ = prefs.getInt("jj", -1); jM = prefs.getInt("jm", -1); jA = prefs.getInt("ja", -1);
  WiFi.mode(WIFI_STA); WiFi.begin(WIFI_NOM, WIFI_MDP);
  unsigned long t0 = millis(); while (WiFi.status() != WL_CONNECTED && millis() - t0 < 20000) delay(250);
  Serial.print("Page : http://"); Serial.println(WiFi.localIP());
  configTzTime("CET-1CEST,M3.5.0,M10.5.0/3", "pool.ntp.org");
  server.on("/", []() { server.send(200, "text/html; charset=utf-8", page()); });
  server.on("/json", []() { server.send(200, "application/json", "{\"w\":" + String(P, 0) + ",\"kwh_jour\":" + String(whJour / 1000.0, 2) + ",\"kwh_mois\":" + String(whMois / 1000.0, 1) + ",\"kwh_an\":" + String(whAn / 1000.0, 0) + "}"); });
  server.begin();
}

void loop() {
  server.handleClient();
  static unsigned long t = 0, tSauve = 0;
  if (millis() - t >= 1000) {
    float dt = (millis() - t) / 3600000.0; t = millis();
    if (capteur) { V = ina.getBusVoltage(); I = SENS * ina.getCurrent(); P = max(0.0f, V * I); }
    double wh = P * dt; whJour += wh; whMois += wh; whAn += wh; whTotal += wh; if (P > pMaxJour) pMaxJour = P;
    struct tm tm;
    if (getLocalTime(&tm, 10)) {
      if (jJ >= 0 && tm.tm_yday != jJ) { whHier = whJour; whJour = 0; pMaxJour = 0; sauve(); }
      if (jM >= 0 && tm.tm_mon != jM) whMois = 0;
      if (jA >= 0 && tm.tm_year != jA) whAn = 0;
      jJ = tm.tm_yday; jM = tm.tm_mon; jA = tm.tm_year;
    }
    if (millis() - tSauve > 600000UL) { tSauve = millis(); sauve(); }   // toutes les 10 min
  }
}
`,
    etapes: ["Mettre la puissance crête installée (WC) et le prix du kWh en haut du programme.", "Shunt côté panneaux (entre panneaux et régulateur) : on compte la production ; côté batterie, c'est le « Moniteur de batterie » qui compte les entrées / sorties.", "Repères : 1 kWc produit ≈ 1 100 à 1 400 kWh par an en France (plus au sud) ; une journée d'été claire ≈ 5 kWh par kWc.", "Une production qui baisse d'une année sur l'autre à météo égale : panneaux sales, ombre nouvelle (arbre), connecteur oxydé.", "Ajouter son adresse /json dans le « Tableau de bord de la maison »."] });

  add({ id: "e_arrosage_meteo", auto: true, titre: "Arrosage piloté par la pluie et la chaleur (relié au pluviomètre)", carte: "ESP32", niveau: "Intermédiaire", liens: ["bac_reserve_eau", "support_cuve_ibc"],
    resume: "Chaque matin, la durée d'arrosage est calculée : besoin des plantes selon la chaleur de la veille, moins la pluie des 48 dernières heures lue sur le pluviomètre de l'appli, avec une « réserve » du sol comme un compte en banque. On n'arrose plus après un orage, on arrose plus pendant une canicule.",
    materiel: [["ESP32 DevKit", 1, 7], ["Module relais + électrovanne 12 V (ou commande de pompe)", 1, 14], ["Sonde DS18B20 étanche + 4,7 kΩ (à l'ombre)", 1, 3], ["Flotteur bas de cuve", 1, 4], ["Alimentation 12 V + convertisseur 5 V, boîtier", 1, 15], ["Montage « Pluviomètre électronique » (déjà en place)", 1, 0]],
    cablage: [["Relais électrovanne", "GPIO 26"], ["Flotteur bas de cuve", "entre GPIO 33 et GND"], ["DS18B20", "GPIO 4 + 4,7 kΩ vers 3V3"]],
    biblio: ["OneWire", "DallasTemperature (Miles Burton)"], code: String.raw`// Arrosage qui tient compte de la pluie tombée (pluviomètre) et de la chaleur — Atelier Créateur (Oodadou)
// Chaque matin : besoin d'eau du jour (selon la température) moins la pluie des dernières 48 h -> durée d'arrosage.
#include <WiFi.h>
#include <HTTPClient.h>
#include <WebServer.h>
#include <OneWire.h>
#include <DallasTemperature.h>
#include <time.h>

const char* WIFI_NOM = "MonWifi";
const char* WIFI_MDP = "MotDePasse";
const char* PLUVIO = "http://192.168.1.53/json";   // adresse du montage « Pluviomètre électronique »
const int PIN_VANNE = 26;            // relais de l'électrovanne (ou de la pompe)
const bool RELAIS_ACTIF_BAS = true;
const int PIN_CUVE = 33;             // flotteur bas de la cuve (LOW = il reste de l'eau)
const int PIN_SONDE = 4;             // DS18B20 à l'ombre (température de l'air), 4,7 kΩ vers 3V3
const int HEURE = 6, MINUTE = 30;    // départ de l'arrosage
const float MM_PAR_MIN = 0.15;       // ce que ton goutte-à-goutte apporte en 1 min (mm) : voir le calculateur « Goutte-à-goutte »
const float BESOIN_20C = 2.5;        // besoin des plantes (mm/jour) à 20 °C ; +0,25 mm par degré au-dessus
const int MAX_MIN = 90;

WebServer server(80);
OneWire ow(PIN_SONDE);
DallasTemperature sonde(&ow);
float tMax = -50, reserve = 0;       // reserve : pluie et arrosage « en avance » (mm), comme un compte en banque
int dernierJour = -1, minutesAuj = 0;
String bilan = "pas encore d'arrosage";

void vanne(bool on) { digitalWrite(PIN_VANNE, (on ^ RELAIS_ACTIF_BAS) ? HIGH : LOW); }
float pluie48h() {                    // lit « jour_mm » et « hier_mm » sur le pluviomètre
  HTTPClient http; http.setTimeout(4000);
  if (!http.begin(PLUVIO) || http.GET() != 200) { http.end(); return -1; }
  String js = http.getString(); http.end();
  auto val = [&](const char* k) { int i = js.indexOf(k); if (i < 0) return 0.0f; i = js.indexOf(':', i); return js.substring(i + 1).toFloat(); };
  return val("\"jour_mm\"") + val("\"hier_mm\"");
}
void arrose() {
  float besoin = BESOIN_20C + max(0.0f, tMax - 20.0f) * 0.25f;   // mm pour la journée
  float p = pluie48h();
  if (p >= 0) reserve = min(reserve + p * 0.8f, 15.0f);            // 80 % de la pluie profite aux racines ; le sol en garde 15 mm au plus
  float aDonner = besoin - reserve;
  reserve = max(0.0f, reserve - besoin);
  int mn = aDonner > 0 ? min((int)(aDonner / MM_PAR_MIN + 0.5f), MAX_MIN) : 0;
  if (mn > 0 && digitalRead(PIN_CUVE) == HIGH) { bilan = "cuve vide : pas d'arrosage"; return; }
  minutesAuj = mn;
  bilan = "chaleur maxi hier " + String(tMax, 0) + " °C, besoin " + String(besoin, 1) + " mm, pluie 48 h " + (p < 0 ? String("inconnue") : String(p, 1) + " mm") + " -> " + String(mn) + " min";
  Serial.println(bilan);
  if (mn > 0) { vanne(true); unsigned long t0 = millis(); while (millis() - t0 < (unsigned long)mn * 60000UL) { if (digitalRead(PIN_CUVE) == HIGH) { bilan += " (arrêt : cuve vide)"; break; } server.handleClient(); delay(200); } vanne(false); }
  tMax = -50;
}

void setup() {
  Serial.begin(115200);
  pinMode(PIN_VANNE, OUTPUT); vanne(false); pinMode(PIN_CUVE, INPUT_PULLUP);
  sonde.begin();
  WiFi.mode(WIFI_STA); WiFi.begin(WIFI_NOM, WIFI_MDP);
  unsigned long t0 = millis(); while (WiFi.status() != WL_CONNECTED && millis() - t0 < 20000) delay(250);
  configTzTime("CET-1CEST,M3.5.0,M10.5.0/3", "pool.ntp.org");
  server.on("/", []() { server.send(200, "text/html; charset=utf-8", "<!DOCTYPE html><html><head><meta charset='utf-8'><meta name='viewport' content='width=device-width'><title>Arrosage météo</title></head><body style='font-family:sans-serif;margin:12px'><h2>Arrosage météo</h2><p>Dernier arrosage : " + bilan + "</p><p>Réserve du sol : " + String(reserve, 1) + " mm · chaleur maxi du jour : " + String(tMax, 1) + " °C</p><p><a href='/go'>Arroser maintenant (calcul du jour)</a></p></body></html>"); });
  server.on("/go", []() { server.sendHeader("Location", "/"); server.send(303); arrose(); });
  server.begin();
  Serial.print("http://"); Serial.println(WiFi.localIP());
}

void loop() {
  server.handleClient();
  static unsigned long t = 0;
  if (millis() - t < 30000) return;
  t = millis();
  sonde.requestTemperatures(); float tc = sonde.getTempCByIndex(0); if (tc > -50 && tc > tMax) tMax = tc;
  struct tm tm;
  if (getLocalTime(&tm, 10) && tm.tm_hour == HEURE && tm.tm_min >= MINUTE && tm.tm_yday != dernierJour) { dernierJour = tm.tm_yday; if (tMax < -40) tMax = 20; arrose(); }
}
`,
    etapes: ["Mettre l'adresse du pluviomètre (PLUVIO) ; sans pluviomètre joignable, l'arrosage se fait sur la chaleur seule.", "Mesurer MM_PAR_MIN : débit de la zone (L/min) ÷ surface arrosée (m²). Exemple : 3 L/min sur 20 m² = 0,15 mm/min.", "BESOIN_20C : 2 mm/j au printemps, 3 en été pour un potager paillé ; les jours de chaleur ajoutent 0,25 mm par degré au-dessus de 20 °C.", "Page http://adresse : dernier calcul, réserve du sol, bouton pour arroser tout de suite.", "Pour plusieurs zones, garder le montage « Arrosage automatique 4 zones » et lui donner la même logique de réserve (prochaine vague si besoin)."] });

  add({ id: "e_fuite_eau", auto: true, titre: "Détecteur de fuite d'eau avec coupure automatique", carte: "ESP32", niveau: "Intermédiaire", liens: [],
    resume: "Jusqu'à 4 sondes au sol (évier, chauffe-eau, lave-linge, cave) : à la moindre flaque, l'électrovanne coupe l'arrivée d'eau, le buzzer sonne et le téléphone est prévenu (appli « ntfy »). Rappel toutes les 15 min, réarmement par bouton, test chaque semaine.",
    materiel: [["ESP32 DevKit", 1, 7], ["Électrovanne motorisée ½\" ou ¾\" normalement ouverte (12 V) — ou vanne motorisée à bille", 1, 25], ["Module relais", 1, 3], ["Sondes : 2 fils inox / vis inox sur une plaquette (× 4) + résistances 1 MΩ", 4, 1], ["Buzzer + bouton « réarmer »", 1, 2], ["Alimentation 12 V + convertisseur 5 V + boîtier", 1, 15]],
    cablage: [["Sonde n° 1 à 4", "un fil sur GPIO 32 / 33 / 34 / 35, l'autre au GND ; 1 MΩ de chaque GPIO vers 3V3"], ["Relais électrovanne", "GPIO 26"], ["Buzzer / bouton réarmer", "GPIO 25 / entre GPIO 27 et GND"]],
    biblio: [], code: String.raw`// Détecteur de fuite d'eau (sous l'évier, chauffe-eau, lave-linge) + coupure automatique de l'arrivée d'eau — Atelier Créateur (Oodadou)
#include <WiFi.h>
#include <HTTPClient.h>
#include <WiFiClientSecure.h>

const char* WIFI_NOM = "MonWifi";
const char* WIFI_MDP = "MotDePasse";
const char* NTFY_SUJET = "fuite-maison-h3k9t1";   // sujet ntfy : long et difficile à deviner
const int NS = 4;
const int SONDE[NS] = {32, 33, 34, 35};            // chaque sonde : 2 fils inox écartés de 5 mm, l un au GPIO, l autre au GND ; 1 MΩ du GPIO vers 3V3
const char* NOM[NS] = {"Sous l'évier", "Chauffe-eau", "Lave-linge", "Cave"};
const int SEUIL = 2500;                            // valeur analogique sous laquelle il y a de l'eau (sec ≈ 4095)
const int PIN_VANNE = 26;                          // relais de l'électrovanne de coupure (normalement ouverte : coupe quand on l'alimente)
const bool RELAIS_ACTIF_BAS = true;
const int PIN_BUZ = 25, PIN_RESET = 27;            // buzzer, bouton « réarmer » (rouvre l'eau)

bool alarme = false;
unsigned long tRappel = 0, tTest = 0;

void vanneFermee(bool f) { digitalWrite(PIN_VANNE, (f ^ RELAIS_ACTIF_BAS) ? HIGH : LOW); }
bool envoie(const String& titre, const String& msg, const char* prio) {
  if (WiFi.status() != WL_CONNECTED) { WiFi.begin(WIFI_NOM, WIFI_MDP); unsigned long t0 = millis(); while (WiFi.status() != WL_CONNECTED && millis() - t0 < 10000) delay(200); }
  if (WiFi.status() != WL_CONNECTED) return false;
  WiFiClientSecure c; c.setInsecure(); HTTPClient http; http.begin(c, String("https://ntfy.sh/") + NTFY_SUJET);
  http.addHeader("Title", titre); http.addHeader("Priority", prio); http.addHeader("Tags", "droplet,rotating_light");
  int code = http.POST(msg); http.end(); return code == 200;
}

void setup() {
  Serial.begin(115200);
  pinMode(PIN_VANNE, OUTPUT); vanneFermee(false); pinMode(PIN_BUZ, OUTPUT); pinMode(PIN_RESET, INPUT_PULLUP);
  for (int i = 0; i < NS; i++) pinMode(SONDE[i], INPUT);
  WiFi.mode(WIFI_STA); WiFi.begin(WIFI_NOM, WIFI_MDP);
  unsigned long t0 = millis(); while (WiFi.status() != WL_CONNECTED && millis() - t0 < 20000) delay(250);
  envoie("Detecteur de fuite en service", String(NS) + " sondes surveillées.", "low");
  tTest = millis();
}

void loop() {
  String ou = "";
  for (int i = 0; i < NS; i++) { int v = 0; for (int k = 0; k < 4; k++) v += analogRead(SONDE[i]); v /= 4; if (v < SEUIL) ou += String(NOM[i]) + " ; "; }
  if (ou.length() && !alarme) { alarme = true; vanneFermee(true); tRappel = millis(); envoie("FUITE D'EAU", "Eau détectée : " + ou + "arrivée d'eau coupée.", "urgent"); }
  if (alarme && millis() - tRappel > 900000UL) { tRappel = millis(); envoie("Rappel : fuite", ou.length() ? "Toujours de l'eau : " + ou : String("Sondes sèches : appuyer sur Réarmer pour rouvrir l'eau."), "high"); }
  if (alarme && digitalRead(PIN_RESET) == LOW && !ou.length()) { alarme = false; vanneFermee(false); envoie("Eau rouverte", "Réarmement manuel.", "default"); }
  digitalWrite(PIN_BUZ, alarme && (millis() / 400) % 2);
  if (millis() - tTest > 7UL * 86400000UL) { tTest = millis(); envoie("Detecteur de fuite : test hebdomadaire", "Je fonctionne.", "min"); }
  delay(500);
}
`,
    etapes: ["Sondes posées à plat au point bas (là où l'eau irait en premier), les deux électrodes à 1–2 mm du sol.", "Tester avec un doigt mouillé ou une éponge : vanne fermée, message « FUITE D'EAU » sur le téléphone.", "Électrovanne sur l'arrivée générale après le compteur (plombier si besoin), modèle « normalement ouverte » : en cas de panne du montage, l'eau continue d'arriver.", "Vérifier une fois par an que la vanne se ferme vraiment (calcaire) : appuyer une sonde mouillée.", "Ajuster SEUIL si fausse alarme (sonde dans un endroit humide) : lire les valeurs au moniteur série."] });

  // ---------- autonomie (vague 7) ----------
  add({ id: "e_prise_energie", auto: true, titre: "Compteur d'énergie d'un appareil 230 V (watts, kWh, coût, veille)", carte: "ESP32", niveau: "Avancé (230 V)", liens: [],
    resume: "Mesure ce que consomme vraiment un appareil (congélateur, chauffe-eau, pompe de piscine, ordinateur…) : puissance en direct, kWh, coût par jour et projection sur un an, part de la veille. Avec un module de mesure isolé (PZEM-004T) et un tore autour du fil.",
    materiel: [["ESP32 DevKit", 1, 7], ["Module PZEM-004T v3.0 100 A avec tore ouvrant", 1, 12], ["Boîtier électrique fermé (type boîte de dérivation IP55) + borniers Wago", 1, 10], ["Rallonge ou prise / fiche 16 A avec terre (montage « en rallonge »)", 1, 10], ["Alimentation USB 5 V", 1, 5]],
    cablage: [["PZEM TX / RX", "GPIO 16 (RX2) / GPIO 17 (TX2)"], ["PZEM 5V / GND", "5V (VIN) / GND de l'ESP32"], ["PZEM bornes tension (L / N)", "phase et neutre de la rallonge, dans le boîtier fermé"], ["Tore", "autour du seul fil de phase (pas des deux fils ensemble)"]],
    biblio: ["PZEM004Tv30 (Jakub Mandula)"], code: String.raw`// Compteur d'énergie pour un appareil 230 V (module isolé PZEM-004T) : watts, kWh, coût, veille — Atelier Créateur (Oodadou)
// Le module de mesure est isolé ; le courant se mesure avec un tore (pince) autour d'un seul fil.
#include <WiFi.h>
#include <WebServer.h>
#include <PZEM004Tv30.h>

const char* WIFI_NOM = "MonWifi";
const char* WIFI_MDP = "MotDePasse";
const char* APPAREIL = "Congélateur du garage";
const float PRIX_KWH = 0.25;
const float SEUIL_VEILLE = 5.0;          // W : en dessous, l'appareil est considéré en veille

PZEM004Tv30 pzem(Serial2, 16, 17);       // RX 16 / TX 17 de l'ESP32 vers TX / RX du module
WebServer server(80);
float V = 0, A = 0, W = 0, kWh = 0, pf = 0, hz = 0, wMax = 0;
double whVeille = 0; unsigned long tDebut = 0;

String page() {
  float jours = max(0.01f, (millis() - tDebut) / 86400000.0f);
  String s;
  s.reserve(1800);
  s += "<!DOCTYPE html><html><head><meta charset='utf-8'><meta name='viewport' content='width=device-width'><meta http-equiv='refresh' content='5'><title>Énergie</title>";
  s += "<style>body{font-family:sans-serif;margin:12px;max-width:520px}.g{font-size:40px;font-weight:bold}.b{background:#eef3fa;padding:10px;border-radius:8px;margin:8px 0}td{padding:4px 12px 4px 0}</style></head><body>";
  s += "<h2>" + String(APPAREIL) + "</h2><div class='g'>" + String(W, 0) + " W</div>";
  s += "<div class='b'><table><tr><td>Tension</td><td><b>" + String(V, 0) + " V</b></td></tr><tr><td>Courant</td><td><b>" + String(A, 2) + " A</b></td></tr><tr><td>Facteur de puissance</td><td><b>" + String(pf, 2) + "</b></td></tr><tr><td>Pointe</td><td><b>" + String(wMax, 0) + " W</b></td></tr></table></div>";
  s += "<div class='b'><table><tr><td>Énergie mesurée</td><td><b>" + String(kWh, 2) + " kWh</b></td><td>" + String(kWh * PRIX_KWH, 2) + " €</td></tr>";
  s += "<tr><td>Par jour (moyenne)</td><td><b>" + String(kWh / jours, 2) + " kWh</b></td><td>" + String(kWh / jours * PRIX_KWH, 2) + " €</td></tr>";
  s += "<tr><td>Projection sur 1 an</td><td><b>" + String(kWh / jours * 365, 0) + " kWh</b></td><td>" + String(kWh / jours * 365 * PRIX_KWH, 0) + " €</td></tr>";
  s += "<tr><td>Dont veille</td><td><b>" + String(whVeille / 1000.0, 2) + " kWh</b></td><td></td></tr></table></div>";
  s += "<p><a href='/raz'>Remettre les compteurs à zéro</a> · <a href='/json'>JSON</a></p></body></html>";
  return s;
}

void setup() {
  Serial.begin(115200);
  WiFi.mode(WIFI_STA); WiFi.begin(WIFI_NOM, WIFI_MDP);
  unsigned long t0 = millis(); while (WiFi.status() != WL_CONNECTED && millis() - t0 < 20000) delay(250);
  Serial.print("Page : http://"); Serial.println(WiFi.localIP());
  server.on("/", []() { server.send(200, "text/html; charset=utf-8", page()); });
  server.on("/raz", []() { pzem.resetEnergy(); whVeille = 0; wMax = 0; tDebut = millis(); server.sendHeader("Location", "/"); server.send(303); });
  server.on("/json", []() { server.send(200, "application/json", "{\"w\":" + String(W, 0) + ",\"kwh\":" + String(kWh, 3) + ",\"v\":" + String(V, 0) + "}"); });
  server.begin();
  tDebut = millis();
}

void loop() {
  server.handleClient();
  static unsigned long t = 0;
  if (millis() - t >= 2000) {
    float dt = (millis() - t) / 3600000.0; t = millis();
    float v = pzem.voltage();
    if (!isnan(v)) { V = v; A = pzem.current(); W = pzem.power(); kWh = pzem.energy(); pf = pzem.pf(); hz = pzem.frequency(); if (W > wMax) wMax = W; if (W < SEUIL_VEILLE) whVeille += W * dt; }
    else Serial.println("Module PZEM sans reponse : verifier le cablage");
  }
}
`,
    etapes: ["Version la plus simple et sûre : une prise connectée du commerce qui mesure la consommation (Shelly Plug, Tapo P110…) donne les mêmes chiffres sans toucher au 230 V.", "Ce montage : tout le 230 V reste dans un boîtier fermé (rallonge avec prise et fiche), le module PZEM est isolé côté basse tension ; jamais de 230 V sur une plaque d'essai.", "Tore autour d'un seul fil (la phase) : autour des deux fils, il mesure zéro.", "Laisser tourner une semaine entière (frigo, congélateur) pour une projection annuelle juste.", "Repères : congélateur coffre récent 150–250 kWh/an, ancien 400–600 ; box internet 100–150 kWh/an ; veilles d'une maison 200–400 kWh/an."] });

  add({ id: "e_congelateur", auto: true, titre: "Alarme de congélateur / frigo (température, porte ouverte)", carte: "ESP32", niveau: "Débutant", liens: [],
    resume: "Une sonde plate dans le congélateur : alerte sur le téléphone (appli « ntfy ») si la température dépasse −12 °C pendant 30 min (panne, coupure, porte mal fermée) et si la porte reste ouverte, avec un bilan mini / maxi chaque semaine.",
    materiel: [["ESP32 DevKit", 1, 7], ["Sonde DS18B20 étanche (câble fin) + 4,7 kΩ", 1, 3], ["Contact de porte ILS + aimant (option)", 1, 2], ["Buzzer", 1, 1], ["Alimentation USB + batterie USB (pour être prévenu même en cas de coupure)", 1, 15]],
    cablage: [["DS18B20 rouge / noir / jaune", "3V3 / GND / GPIO 4 (+ 4,7 kΩ vers 3V3)"], ["Contact de porte", "entre GPIO 27 et GND (fermé quand la porte est fermée)"], ["Buzzer", "GPIO 25 et GND"]],
    biblio: ["OneWire", "DallasTemperature (Miles Burton)"], code: String.raw`// Alarme de congélateur / frigo : température trop haute, porte restée ouverte, alerte sur le téléphone — Atelier Créateur (Oodadou)
#include <WiFi.h>
#include <HTTPClient.h>
#include <WiFiClientSecure.h>
#include <OneWire.h>
#include <DallasTemperature.h>

const char* WIFI_NOM = "MonWifi";
const char* WIFI_MDP = "MotDePasse";
const char* NTFY_SUJET = "congel-garage-b6x2p8";   // sujet ntfy : long et difficile à deviner
const char* NOM = "Congélateur du garage";
const float T_ALERTE = -12.0;      // congélateur : -12 °C ; frigo : mettre 8.0
const unsigned long DUREE = 1800000UL;   // la température doit rester trop haute 30 min (dégivrage, porte ouverte)
const int PIN_SONDE = 4;           // DS18B20 (câble plat passé sous le joint), 4,7 kΩ vers 3V3
const int PIN_PORTE = 27;          // contact de porte (ILS + aimant), vers GND quand la porte est fermée ; laisser libre si aucun
const unsigned long PORTE_MAX = 120000UL; // porte ouverte plus de 2 min
const int PIN_BUZ = 25;

OneWire ow(PIN_SONDE);
DallasTemperature sonde(&ow);
unsigned long tChaud = 0, tPorte = 0, tRappel = 0, tTest = 0;
bool alerteT = false, alerteP = false;
float tMin = 99, tMax = -99;

bool envoie(const String& titre, const String& msg, const char* prio) {
  if (WiFi.status() != WL_CONNECTED) { WiFi.begin(WIFI_NOM, WIFI_MDP); unsigned long t0 = millis(); while (WiFi.status() != WL_CONNECTED && millis() - t0 < 10000) delay(200); }
  if (WiFi.status() != WL_CONNECTED) return false;
  WiFiClientSecure c; c.setInsecure(); HTTPClient http; http.begin(c, String("https://ntfy.sh/") + NTFY_SUJET);
  http.addHeader("Title", titre); http.addHeader("Priority", prio); http.addHeader("Tags", "snowflake,warning");
  int code = http.POST(msg); http.end(); return code == 200;
}

void setup() {
  Serial.begin(115200);
  pinMode(PIN_PORTE, INPUT_PULLUP); pinMode(PIN_BUZ, OUTPUT);
  sonde.begin();
  WiFi.mode(WIFI_STA); WiFi.begin(WIFI_NOM, WIFI_MDP);
  unsigned long t0 = millis(); while (WiFi.status() != WL_CONNECTED && millis() - t0 < 20000) delay(250);
  envoie("Surveillance en service", String(NOM) + " : surveillé.", "low");
  tTest = millis();
}

void loop() {
  unsigned long t = millis();
  sonde.requestTemperatures(); float tc = sonde.getTempCByIndex(0);
  bool ok = tc > -60;
  if (ok) { tMin = min(tMin, tc); tMax = max(tMax, tc); }
  // température
  if (ok && tc > T_ALERTE) { if (tChaud == 0) tChaud = t; if (!alerteT && t - tChaud > DUREE) { alerteT = true; tRappel = t; envoie("TEMPERATURE TROP HAUTE", String(NOM) + " : " + String(tc, 1) + " °C depuis 30 min. Vérifier la porte, le courant, le compresseur.", "urgent"); } }
  else if (ok) { tChaud = 0; if (alerteT && tc < T_ALERTE - 3) { alerteT = false; envoie("Température revenue normale", String(NOM) + " : " + String(tc, 1) + " °C.", "default"); } }
  if (!ok && t - tRappel > 3600000UL) { tRappel = t; envoie("Sonde muette", String(NOM) + " : vérifier la sonde.", "high"); }
  if (alerteT && t - tRappel > 3600000UL) { tRappel = t; envoie("Rappel : température haute", String(NOM) + " : " + String(tc, 1) + " °C.", "high"); }
  // porte
  bool ouverte = digitalRead(PIN_PORTE) == HIGH;
  if (ouverte) { if (tPorte == 0) tPorte = t; if (!alerteP && t - tPorte > PORTE_MAX) { alerteP = true; envoie("Porte restée ouverte", String(NOM) + " : porte ouverte depuis 2 min.", "high"); } }
  else { tPorte = 0; alerteP = false; }
  digitalWrite(PIN_BUZ, ((alerteT || alerteP) && (t / 500) % 2) ? HIGH : LOW);
  if (t - tTest > 7UL * 86400000UL) { tTest = t; envoie("Test hebdomadaire", String(NOM) + " : " + String(tc, 1) + " °C (mini " + String(tMin, 1) + ", maxi " + String(tMax, 1) + " cette semaine).", "min"); tMin = 99; tMax = -99; }
  Serial.print(tc, 1); Serial.println(ouverte ? " C  porte ouverte" : " C");
  delay(10000);
}
`,
    etapes: ["Passer le câble de la sonde sous le joint, côté charnières (le joint l'écrase moins) ; sonde dans le panier du haut, pas contre la paroi.", "Frigo : T_ALERTE = 8 °C ; congélateur : −12 °C (un congélateur sain est à −18 °C).", "L'ESP32 sur une batterie USB branchée sur secteur : en cas de coupure de courant, l'alerte part quand même (si la box internet est aussi secourue ; sinon prévoir un onduleur pour la box).", "Le message « test hebdomadaire » prouve que la surveillance fonctionne."] });

  add({ id: "e_recharge_surplus", auto: true, titre: "Recharge des batteries d'outils sur le surplus solaire", carte: "ESP32", niveau: "Intermédiaire", liens: ["coffre_batteries", "abri_jardin"],
    resume: "Les chargeurs de batteries d'outils (perceuse, tondeuse, vélo électrique) ne s'allument que quand la batterie solaire est presque pleine et que le soleil charge : le surplus est stocké dans les batteries d'outils au lieu d'être perdu. Lit le « Moniteur de batterie solaire » de l'appli.",
    materiel: [["ESP32 DevKit", 1, 7], ["Module relais (commande à distance de l'onduleur, ou relais 12 V 20 A pour chargeurs 12 V)", 1, 4], ["Montage « Moniteur de batterie solaire » (déjà en place)", 1, 0], ["Alimentation 5 V + boîtier", 1, 8]],
    cablage: [["Relais IN", "GPIO 26"], ["Contact du relais", "entrée « remote / on-off » de l'onduleur (basse tension) — ou + 12 V des chargeurs 12 V (fusible)"]],
    biblio: [], code: String.raw`// Recharge des batteries d'outils seulement avec le surplus solaire — Atelier Créateur (Oodadou)
// Lit le « Moniteur de batterie solaire » (page /json) : quand la batterie est presque pleine et que le soleil charge, on allume les chargeurs.
#include <WiFi.h>
#include <HTTPClient.h>
#include <WebServer.h>
#include <time.h>

const char* WIFI_NOM = "MonWifi";
const char* WIFI_MDP = "MotDePasse";
const char* MONITEUR = "http://192.168.1.50/json";   // adresse du moniteur de batterie
const int PIN_RELAIS = 26;          // commande de l'onduleur (entrée « remote ») ou relais 12 V des chargeurs 12 V
const bool RELAIS_ACTIF_BAS = true;
const float PCT_MARCHE = 95, PCT_ARRET = 85;   // % de la batterie
const float A_CHARGE_MIN = 1.0;     // la batterie doit être en train de se charger (A > 0)
const float A_DECHARGE_MAX = -8.0;  // on coupe si elle se décharge trop fort (nuage, gros appareil)
const int H_DEBUT = 10, H_FIN = 17; // plage horaire de recharge
const unsigned long MAX_JOUR = 4UL * 3600000UL; // 4 h maxi par jour (chargeurs qui ne coupent pas seuls)

WebServer server(80);
bool marche = false;
float pct = -1, amp = 0;
unsigned long tMarche = 0, cumul = 0, tChange = 0;
int jour = -1;
String etat = "démarrage";

void relais(bool on) { if (on != marche) { marche = on; tChange = millis(); if (on) tMarche = millis(); else cumul += millis() - tMarche; } digitalWrite(PIN_RELAIS, (on ^ RELAIS_ACTIF_BAS) ? HIGH : LOW); }
bool lit() {
  HTTPClient http; http.setTimeout(3000);
  if (!http.begin(MONITEUR) || http.GET() != 200) { http.end(); return false; }
  String js = http.getString(); http.end();
  int i = js.indexOf("\"pct\":"), j = js.indexOf("\"a\":");
  if (i < 0 || j < 0) return false;
  pct = js.substring(i + 6).toFloat(); amp = js.substring(j + 4).toFloat(); return true;
}

void setup() {
  Serial.begin(115200);
  pinMode(PIN_RELAIS, OUTPUT); relais(false);
  WiFi.mode(WIFI_STA); WiFi.begin(WIFI_NOM, WIFI_MDP);
  unsigned long t0 = millis(); while (WiFi.status() != WL_CONNECTED && millis() - t0 < 20000) delay(250);
  configTzTime("CET-1CEST,M3.5.0,M10.5.0/3", "pool.ntp.org");
  server.on("/", []() { server.send(200, "text/html; charset=utf-8", "<!DOCTYPE html><html><head><meta charset='utf-8'><meta name='viewport' content='width=device-width'><meta http-equiv='refresh' content='15'><title>Recharge</title></head><body style='font-family:sans-serif;margin:12px'><h2>Recharge sur surplus</h2><p>Chargeurs : <b>" + String(marche ? "EN MARCHE" : "arrêtés") + "</b></p><p>Batterie : " + String(pct, 0) + " %, " + String(amp, 1) + " A</p><p>" + etat + "</p><p>Aujourd'hui : " + String((cumul + (marche ? millis() - tMarche : 0)) / 60000UL) + " min de recharge</p></body></html>"); });
  server.begin();
  Serial.print("http://"); Serial.println(WiFi.localIP());
}

void loop() {
  server.handleClient();
  static unsigned long t = 0;
  if (millis() - t < 15000) return;
  t = millis();
  struct tm tm; bool heure = getLocalTime(&tm, 10);
  if (heure && tm.tm_yday != jour) { jour = tm.tm_yday; cumul = 0; if (marche) tMarche = millis(); }
  bool plage = heure && tm.tm_hour >= H_DEBUT && tm.tm_hour < H_FIN;
  unsigned long deja = cumul + (marche ? millis() - tMarche : 0);
  if (!lit()) { relais(false); etat = "moniteur de batterie injoignable : arrêt par sécurité"; return; }
  bool anti = millis() - tChange > 120000UL;           // 2 min entre deux changements
  if (!marche && anti && plage && pct >= PCT_MARCHE && amp >= A_CHARGE_MIN && deja < MAX_JOUR) { relais(true); etat = "surplus solaire : recharge en cours"; }
  else if (marche && (pct < PCT_ARRET || amp < A_DECHARGE_MAX || !plage || deja >= MAX_JOUR)) { relais(false); etat = pct < PCT_ARRET ? "batterie sous " + String(PCT_ARRET, 0) + " % : arrêt" : (!plage ? "hors plage horaire" : (deja >= MAX_JOUR ? "durée maxi du jour atteinte" : "décharge trop forte : arrêt")); }
  else if (!marche) etat = "en attente de surplus (batterie " + String(pct, 0) + " %, " + String(amp, 1) + " A)";
}
`,
    etapes: ["Mettre l'adresse du moniteur de batterie (MONITEUR) ; il doit avoir une page /json (c'est le cas).", "Le plus propre : un onduleur avec entrée de commande à distance (2 fils basse tension) piloté par le relais ; les chargeurs restent branchés dessus.", "Réglages : 95 % pour démarrer, 85 % pour arrêter, et seulement entre 10 h et 17 h ; 4 h maxi par jour pour les chargeurs qui ne coupent pas seuls.", "Ne jamais laisser charger une batterie lithium d'outil sans surveillance sur une surface inflammable : chargeurs sur une étagère métallique ou une plaque de fibres-ciment."] });

  add({ id: "e_thermo_alambic", titre: "Thermomètre d'alambic : phases têtes / cœur / queues et alarme condenseur", carte: "Arduino Nano", niveau: "Débutant", liens: [],
    resume: "Une sonde inox au chapiteau suit la température de vapeur et annonce chaque phase par un bip (chauffe, têtes, cœur, queues, fin) ; une 2e sonde sur la sortie d'eau du condenseur alerte s'il chauffe trop. Affiche aussi la durée et la vitesse de montée en température.",
    materiel: [["Arduino Nano", 1, 6], ["Sondes DS18B20 en gaine inox (doigt de gant du chapiteau + sortie d'eau)", 2, 4], ["Résistance 4,7 kΩ", 1, 0.1], ["Écran OLED 0,96\" I2C", 1, 4], ["Buzzer actif + bouton", 1, 2], ["Boîtier + batterie USB", 1, 12]],
    cablage: [["Sondes rouge / noir / jaune", "5V / GND / D2 (en parallèle)"], ["Résistance 4,7 kΩ", "entre D2 et 5V"], ["Bouton « passe »", "entre D3 et GND"], ["Buzzer", "D6 et GND"], ["OLED SDA / SCL", "A4 / A5"]],
    biblio: ["OneWire", "DallasTemperature (Miles Burton)", "Adafruit SSD1306", "Adafruit GFX Library"], code: String.raw`// Thermomètre d'alambic : température de vapeur au chapiteau, phases têtes / cœur / queues, alarme condenseur — Atelier Créateur (Oodadou)
#include <OneWire.h>
#include <DallasTemperature.h>
#include <Wire.h>
#include <Adafruit_SSD1306.h>

const int PIN_SONDES = 2;          // 2 sondes DS18B20 inox (vapeur au chapiteau, eau de sortie du condenseur), 4,7 kΩ vers 5V
const int I_VAPEUR = 0, I_EAU = 1; // ordre des sondes (vérifier au moniteur série en chauffant l'une dans la main)
const int PIN_BOUTON = 3;          // bouton : changer de passe (1re passe / bonne chauffe)
const int PIN_BUZ = 6;
// seuils (°C de vapeur) : à ajuster avec l'expérience de TON alambic et de ton nez
const float T_CHAUFFE = 70.0;      // 1re et 2e passe : ouvrir l'eau, baisser la chauffe de moitié
const float T_COEUR = 80.0;        // 2e passe : fin des têtes, début du cœur
const float T_QUEUES = 92.0;       // 2e passe : fin du cœur, début des queues
const float T_FIN = 97.0;          // arrêter la chauffe
const float T_EAU_MAX = 45.0;      // eau de sortie trop chaude : condenseur saturé, augmenter le débit d'eau

OneWire ow(PIN_SONDES);
DallasTemperature sondes(&ow);
Adafruit_SSD1306 ecran(128, 64, &Wire, -1);
int passe = 2;                     // 1 = brouillis, 2 = bonne chauffe
int phase = 0;                     // 0 chauffe, 1 têtes / distillation, 2 cœur, 3 queues, 4 fin
unsigned long tDepart = 0, tBip = 0;
float tPrec = 0; unsigned long tPrecMs = 0; float vitesse = 0;   // °C par minute

void bip(int n) { for (int i = 0; i < n; i++) { digitalWrite(PIN_BUZ, HIGH); delay(150); digitalWrite(PIN_BUZ, LOW); delay(150); } }
const char* nomPhase() {
  if (passe == 1) { const char* P1[] = {"CHAUFFE", "DISTILLATION", "DISTILLATION", "DISTILLATION", "FIN"}; return P1[phase]; }
  const char* P2[] = {"CHAUFFE", "TETES", "COEUR", "QUEUES", "FIN"}; return P2[phase];
}

void setup() {
  pinMode(PIN_BOUTON, INPUT_PULLUP); pinMode(PIN_BUZ, OUTPUT);
  Serial.begin(9600);
  sondes.begin(); sondes.setResolution(11);
  ecran.begin(SSD1306_SWITCHCAPVCC, 0x3C);
  tDepart = millis();
}

void loop() {
  if (digitalRead(PIN_BOUTON) == LOW) { passe = passe == 1 ? 2 : 1; phase = 0; tDepart = millis(); bip(passe); delay(400); }
  sondes.requestTemperatures();
  float tv = sondes.getTempCByIndex(I_VAPEUR), te = sondes.getTempCByIndex(I_EAU);
  unsigned long t = millis();
  if (t - tPrecMs >= 30000) { if (tPrecMs) vitesse = (tv - tPrec) * 60000.0 / (t - tPrecMs); tPrec = tv; tPrecMs = t; }
  int nouvelle = phase;
  if (tv > -50) {
    if (phase == 0 && tv >= T_CHAUFFE) nouvelle = 1;
    if (passe == 2 && phase == 1 && tv >= T_COEUR) nouvelle = 2;
    if (passe == 2 && phase == 2 && tv >= T_QUEUES) nouvelle = 3;
    if (phase >= 1 && tv >= T_FIN) nouvelle = 4;
  }
  if (nouvelle != phase) { phase = nouvelle; bip(phase == 4 ? 5 : 3); Serial.print("Phase : "); Serial.println(nomPhase()); }
  bool eauChaude = te > -50 && te > T_EAU_MAX;
  if (eauChaude && t - tBip > 10000) { tBip = t; bip(2); }
  // écran
  unsigned long mn = (t - tDepart) / 60000;
  ecran.clearDisplay(); ecran.setTextColor(SSD1306_WHITE);
  ecran.setTextSize(1); ecran.setCursor(0, 0); ecran.print(passe == 1 ? "1re passe" : "Bonne chauffe"); ecran.print("  "); ecran.print(mn); ecran.print(" min");
  ecran.setTextSize(3); ecran.setCursor(0, 12); if (tv > -50) ecran.print(tv, 1); else ecran.print("--");
  ecran.setTextSize(1); ecran.setCursor(100, 14); ecran.print("C");
  ecran.setTextSize(2); ecran.setCursor(0, 38); ecran.print(nomPhase());
  ecran.setTextSize(1); ecran.setCursor(0, 56);
  if (eauChaude) { ecran.print("EAU CHAUDE: + de debit !"); }
  else { ecran.print("eau "); ecran.print(te, 0); ecran.print("C  "); ecran.print(vitesse, 1); ecran.print(" C/min"); }
  ecran.display();
  Serial.print(tv, 1); Serial.print(" C vapeur | "); Serial.print(te, 1); Serial.print(" C eau | "); Serial.println(nomPhase());
  delay(1000);
}
`,
    etapes: ["Sonde de vapeur à la place (ou à côté) du thermomètre du chapiteau, dans un doigt de gant ou un presse-étoupe inox ; sonde d'eau collée sur le tuyau de sortie du condenseur, sous un isolant.", "Bouton : 1 bip = 1re passe (brouillis), 2 bips = bonne chauffe (avec les coupes).", "Les seuils (70, 80, 92, 97 °C) sont des repères : le nez, le goût et l'alcoomètre décident ; ajuster dans le programme selon ton carnet.", "Boîtier et batterie loin de la sortie du distillat et de la flamme : les vapeurs d'alcool sont inflammables ; jamais d'appareil à étincelles près du bocal de collecte.", "Voir la page Distillerie (menu ☰) de l'appli pour les volumes de têtes, cœur et queues de ta chauffe."] });

  G.ELEC = P;
  // projets électroniques utiles pour un modèle du catalogue
  G.elecPour = (id, titre) => { const t = String(titre || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase(), R = [];
    const A = (pid) => { const p = P.find((x) => x.id === pid); if (p && !R.includes(p)) R.push(p); };
    P.forEach((p) => { if (p.liens.includes(id)) A(p.id); });
    if (/escalier/.test(t)) A("e_escalier"); if (/poulailler/.test(t)) { A("e_porte_poulailler"); A("e_poulailler_web"); A("e_poulailler_securite"); }
    if (/buche|bois de chauffage|bucher/.test(t)) A("e_humidite_bois"); if (/compost/.test(t)) A("e_compost"); if (/cave|cellier|conservation/.test(t)) A("e_ventil_cave"); if (/ruche/.test(t)) { A("e_ruche"); A("e_ruche_lora"); } if (/chauffe.?eau solaire/.test(t)) A("e_chauffe_eau_solaire"); if (/abri de jardin|cabanon/.test(t)) A("e_abri_solaire"); if (/fumoir/.test(t)) A("e_thermo_fumoir");
    if (/cuve|recuperateur|pluie|ibc/.test(t)) { A("e_pompe_recup"); A("e_niveau_cuve"); A("e_compteur_pluie"); }
    if (/potager|jardiniere|arrosage/.test(t)) { A("e_arrosage"); A("e_arrosage_web"); }
    if (/serre|chassis de culture|sechoir/.test(t)) A("e_serre");
    if (/solaire|batterie|photovolta/.test(t)) { A("e_moniteur_batterie"); A("e_delestage"); A("e_tracker"); }
    if (/lampe|luminaire|suspension|applique/.test(t)) { A("e_lampe_tactile"); A("e_wled"); }
    return R.slice(0, 3); };
})(window);
