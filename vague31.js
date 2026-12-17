/* Vague 31 : autonomie — socle de mât basculant pour petite éolienne, poulailler mobile solaire, abri de groupe électrogène. */
(function (G) {
  "use strict";
  const C = G.COMMERCE, GEN = C.GEN, box = C.lib.box, F = C.FAM;
  const { K, pBois, DIM, NB, BOIS_EXT, lattes, R } = C.lib;
  const NEW = [], addN = (id, d) => { if (!GEN[id]) { GEN[id] = Object.assign({ noFix: true }, d); NEW.push(id); } };
  const addF = (id, cfg, fam) => { if (!GEN[id]) { GEN[id] = Object.assign(fam(cfg), { noFix: true }); NEW.push(id); } };
  const deco = (nom, x, y, z, dx, dy, dz, mat) => Object.assign(box(nom, x, y, z, dx, dy, dz, mat || "metal"), { deco: true });

  // ---------- socle et mât basculant pour petite éolienne ----------
  addN("mat_eolienne", {
    titre: "Mât basculant haubané pour petite éolienne (socle bois + pivot)", cat: "Autonomie", ext: true, mots: "eolienne mat basculant haubans petite eolienne 400 w 1 kw vent socle pivot autonomie site isole",
    resume: "Mât en tube acier qui se couche au sol grâce à un pivot et un bras de levier (entretien sans grimper), haubané en 3 directions ; socle en madriers sur plots béton. Pour éoliennes de 300 W à 1 kW.",
    params: [DIM("Hm", "Hauteur du mât", 4000, 12000, 8000), NB("dt", "Diamètre du tube (mm)", 48, 114, 76), pBois("autoclave", BOIS_EXT)],
    build(p) { const k = K(p), { Hm, dt } = p, s = 1200;
      [0, s - 70].forEach((y) => k.ca("Longrine du socle 70 × 70", 0, y, 0, s, 70, 70)); [0, s - 70].forEach((x) => k.ca("Traverse du socle 70 × 70", x, 70, 0, 70, s - 140, 70));
      lattes(s, k.w, 5).forEach((q) => k.pl("Plateau du socle (planches)", q.pos, 0, 70, q.w, s, k.e));
      k.b.push(deco("Platine de pivot (acier, boulonnée dans le massif béton)", R(s / 2 - 150), R(s / 2 - 150), 70 + k.e, 300, 300, 120, "metal"));
      k.b.push(deco("Mât tube acier galvanisé (debout)", R(s / 2 - dt / 2), R(s / 2 - dt / 2), 190 + k.e, dt, dt, Hm, "metal"));
      k.b.push(deco("Éolienne 300 W – 1 kW (non fournie)", R(s / 2 - 600), R(s / 2 - 100), 190 + k.e + Hm, 1200, 200, 400, "autre"));
      k.b.push(deco("Bras de levier (gin pole) 1/2 de la hauteur, couché", R(s / 2 - dt / 2), s, 0, dt, R(Hm / 2), dt, "metal"));
      return k.b; },
    montage: () => [["Socle", ["Longrine du socle 70 × 70", "Traverse du socle 70 × 70", "Plateau du socle (planches)"]]],
    autresFourn: (p) => [["Tube acier galvanisé Ø " + p.dt + " (m)", Math.ceil(p.Hm / 1000)], ["Kit pivot + bras de levier (gin pole)", 1], ["Câble de haubanage inox / galva Ø 5–6 mm (m)", Math.ceil(3 * 2 * Math.hypot(p.Hm * 0.75, p.Hm * 0.5) / 1000)], ["Tendeurs + serre-câbles + cosses cœur", 6], ["Ancrages de hauban (vis de sol ou massifs béton)", 3], ["Massif béton du pivot 60 × 60 × 60", 1], ["Treuil manuel ou tire-fort (montée / descente)", 1]],
    quinc: () => [["Tire-fonds 10 × 120 (platine)", 4], ["Vis 6 × 100 (socle)", 16], ["Vis 5 × 60 (plateau)", 30]],
    etapes: (p) => [`Haubans à 3 directions (120°), ancrés à ${Math.round(p.Hm * 0.5 / 100) / 10} m du pied au minimum (½ de la hauteur, idéal ⅔) ; deux niveaux d'attache au-delà de 6 m.`, "Le mât se couche dans l'axe du bras de levier : prévoir la place au sol (hauteur du mât + 2 m) et un hauban « de levage » sur le bras.", "Monter / descendre avec un treuil ou un tire-fort, jamais à la main, et jamais par vent.", "Pour produire, l'éolienne doit dépasser de 6 à 10 m tout obstacle à 100 m (maison, haie, arbres) : en dessous, les turbulences réduisent la production à presque rien (voir le calculateur « Éolienne »).", "Démarches : mât de moins de 12 m sans formalité dans la plupart des cas, mais règles locales (PLU, distances aux limites, bruit) : se renseigner en mairie."] });

  // ---------- poulailler mobile solaire ----------
  addN("poulailler_mobile_solaire", {
    titre: "Poulailler mobile solaire (sur roues, porte automatique et éclairage)", cat: "Autonomie", ext: true, mots: "poulailler mobile roues solaire panneau batterie porte automatique deplacable tracteur a poules paturage tournant",
    resume: "Poulailler sur roues déplacé chaque semaine sur l'herbe fraîche, avec un petit panneau solaire et une batterie qui alimentent la porte automatique, l'éclairage et l'abreuvoir hors-gel : aucun câble à tirer.",
    params: [DIM("L", "Longueur", 1200, 2400, 1600), DIM("P", "Largeur", 900, 1400, 1100), NB("poules", "Poules", 3, 12, 6), pBois("douglas", BOIS_EXT)],
    build(p) { const k = K(p), { L, P } = p, e = k.e, zf = 500, H = 900;
      [0, P - 45].forEach((y) => k.ta("Longeron du châssis", 0, y, zf - 45, L, 45, 45)); [0, L - 45].forEach((x) => k.ta("Traverse du châssis", x, 45, zf - 45, 45, P - 90, 45));
      [[0, 0], [L - 70, 0], [0, P - 70], [L - 70, P - 70]].forEach(([x, y]) => k.ca("Poteau d'angle", x, y, 0, 70, 70, zf + H));
      lattes(L - 140, k.w, 0).forEach((q) => k.pl("Plancher (planches, nettoyable)", 70 + q.pos, 0, zf, q.w, P, e));
      for (let z = zf + e; z < zf + H; z += k.w) { const h = Math.min(k.w, zf + H - z); k.pl("Bardage", 70, -e, z, L - 140, e, h); k.pl("Bardage", 70, P, z, L - 140, e, h); k.pl("Bardage", -e, 0, z, e, P, h); k.pl("Bardage", L, 0, z, e, P, h); }
      lattes(L + 200, k.w, 0).forEach((q) => k.pl("Toit (planches + bac acier / onduline)", -100 + q.pos, -100, zf + H, q.w, P + 200, e));
      k.ta("Perchoir", 0, R(P / 2 - 20), zf + 400, L, 40, 40);
      k.b.push(deco("Pondoirs (caisse accrochée)", L, R(P / 2 - 200), zf + 150, 350, 400, 400, "planche"));
      k.b.push(deco("Panneau solaire 20–50 Wc", R(L / 2 - 300), R(P / 2 - 250), zf + H + e, 600, 500, 35, "resine"));
      k.b.push(deco("Batterie 12 V + régulateur (boîte étanche)", 80, 80, zf + e, 250, 180, 200, "metal"));
      [[100, -60], [L - 300, -60]].forEach(([x, y]) => k.b.push(deco("Roue Ø 260 (côté timon)", x, y, 0, 260, 60, 260, "metal")));
      k.b.push(deco("Timon / poignée", -400, R(P / 2 - 25), zf - 45, 400, 50, 45, "metal"));
      k.b.push(deco("Trappe guillotine + rampe", R(L / 2 - 150), -e - 20, 0, 300, 20, zf, "planche"));
      return k.b; },
    montage: () => [["Châssis", ["Longeron du châssis", "Traverse du châssis", "Poteau d'angle", "Plancher (planches, nettoyable)"]], ["Caisse", ["Bardage", "Toit (planches + bac acier / onduline)", "Perchoir"]]],
    autresFourn: (p) => [["Roues pneumatiques Ø 260 + essieu", 2], ["Panneau solaire 20–50 Wc + régulateur PWM 10 A", 1], ["Batterie LiFePO4 12 V 12–20 Ah", 1], ["Porte automatique (montage de l'appli ou kit)", 1], ["Grillage + filet électrifié mobile (parcours)", 1], ["Bac acier ou onduline (m²)", Math.ceil((p.L + 200) * (p.P + 200) / 1e5) / 10]],
    quinc: () => [["Vis inox 5 × 70", 40], ["Vis 4 × 40 (bardage)", 120], ["Charnières + loquets (porte de nettoyage, pondoir)", 6]],
    etapes: (p) => [`${p.poules} poules : ${(p.L * p.P / 1e6).toFixed(1).replace(".", ",")} m² de plancher (4 poules par m² maxi) ; parcours de ${p.poules * 10} m² déplacé chaque semaine.`, "Panneau de 20–50 Wc + batterie 12–20 Ah : largement assez pour la porte (moteur quelques secondes par jour) et un éclairage LED ; l'abreuvoir chauffant d'hiver demande plus (50 Wc et 20 Ah).", "Électronique : « Porte de poulailler automatique » (version lumière, sans Wi-Fi au pré) et « Poulailler : éclairage d'hiver progressif, alarme anti-prédateurs, abreuvoir hors-gel ».", "Déplacer à vide ou le soir quand les poules sont perchées, sur terrain plat ; caler les roues.", "Plancher à 50 cm du sol : à l'abri de l'humidité et des rongeurs, et de l'ombre dessous pour les poules en été."] });

  // ---------- abri de groupe électrogène ----------
  addF("abri_groupe", { titre: "Abri ventilé et insonorisé pour groupe électrogène", cat: "Autonomie", ext: true, mots: "abri groupe electrogene insonorise ventile coffre bruit secours autonomie generateur",
    resume: "Coffre extérieur pour le groupe électrogène de secours : à l'abri de la pluie, plus silencieux (isolant phonique), avec entrée d'air basse, sortie d'air haute et passage de l'échappement vers l'extérieur.",
    p: { L: [800, 1400, 1000], H: [600, 1000, 750], P: [600, 900, 700], por: [1, 2, 2], n: [0, 1, 0] }, fix: { socle: "pieds", hs: 80 }, ext: true, pan: "lames",
    quinc: [["Isolant phonique (laine de roche 40 mm + tôle perforée) (m²)", 3], ["Grilles d'aération 200 × 200", 2], ["Passe-tube pour l'échappement (tôle + laine céramique)", 1], ["Charnières inox + loquet", 3]],
    etapes: ["JAMAIS de groupe qui tourne dans un local fermé ou un garage : monoxyde de carbone mortel. Ce coffre reste dehors, loin des fenêtres et des entrées d'air de la maison (5 m au moins).", "Entrée d'air basse d'un côté, sortie d'air haute de l'autre (le moteur et l'alternateur chauffent beaucoup) ; échappement sorti du coffre par un tube, jamais à l'intérieur.", "Isolant phonique à l'intérieur (laine de roche + tôle perforée), sauf autour de l'échappement ; le groupe posé sur des plots caoutchouc.", "Portes ouvertes pendant le fonctionnement si le coffre est petit ; arrêter et laisser refroidir avant de faire le plein (essence = risque d'incendie).", "Câble de sortie vers la maison : inverseur de source posé par un électricien (jamais de rallonge branchée dans une prise de la maison)."] }, F.caisson);

  NEW.forEach((id) => { const ps = GEN[id].params, i = ps.findIndex((d) => d.id === "panneau"); if (i >= 0 && !ps.some((d) => d.id === "ep")) ps.splice(i + 1, 0, C.lib.pEp()); const j = ps.findIndex((d) => d.id === "bois"); if (j >= 0 && !ps.some((d) => d.id === "essence")) ps.splice(j + 1, 0, ...C.lib.pLibre()); });
  G.VAGUE31 = { NEW };
})(window);
