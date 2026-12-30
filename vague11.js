/* Vague 11 : escalier quart tournant, cuisine linéaire complète, dressing, cabane sur pilotis, poulailler mobile. */
(function (G) {
  "use strict";
  const C = G.COMMERCE, GEN = C.GEN, box = C.lib.box, F = C.FAM;
  const { K, pBois, pPan, DIM, NB, BOIS_INT, BOIS_EXT, lattes, R } = C.lib;
  const NEW = [], addN = (id, d) => { if (!GEN[id]) { GEN[id] = Object.assign({ noFix: true }, d); NEW.push(id); } };
  const addF = (id, cfg, fam) => { if (!GEN[id]) { GEN[id] = Object.assign(fam(cfg), { noFix: true }); NEW.push(id); } };
  const sel = (id, label, options, def) => ({ id, label, type: "select", options, def });
  const deco = (nom, x, y, z, dx, dy, dz, mat) => Object.assign(box(nom, x, y, z, dx, dy, dz, mat || "metal"), { deco: true });
  const D = 180 / Math.PI;
  // barre inclinée dans le plan y-z (ax x) ou x-z (ax y)
  const barYZ = (k, f, nom, x, y1, z1, y2, z2, ex, ey) => { const n0 = k.b.length; k[f](nom, x, y1, z1, ex, ey, R(Math.hypot(y2 - y1, z2 - z1))); k.b.slice(n0).forEach((b) => { b.tilt = { a: -Math.atan2(y2 - y1, z2 - z1) * D, ax: "x", o: [x, y1, z1] }; }); };
  const barXZ = (k, f, nom, y, x1, z1, x2, z2, ex, ey) => { const n0 = k.b.length; k[f](nom, x1, y, z1, ex, ey, R(Math.hypot(x2 - x1, z2 - z1))); k.b.slice(n0).forEach((b) => { b.tilt = { a: Math.atan2(x2 - x1, z2 - z1) * D, ax: "y", o: [x1, y, z1] }; }); };

  addN("escalier_quart", {
    titre: "Escalier quart tournant (avec palier)", cat: "Maison", mots: "escalier quart tournant palier marches limon mezzanine etage tournant",
    resume: "Escalier en deux volées à 90° avec palier carré : prend moins de place au sol qu'un escalier droit.",
    params: [DIM("H", "Hauteur à monter", 1800, 3200, 2600), DIM("l", "Largeur de passage", 600, 1000, 800), DIM("g", "Giron", 220, 280, 250), pBois("pin", ["pin", "chene", "douglas", "libre"])],
    build(p) { const k = K(p), { H, l, g } = p, n = Math.max(6, Math.round(H / 180)), h = H / n, n1 = Math.floor((n - 1) / 2), n2 = n - n1 - 2, e = 40, zp = (n1 + 1) * h, y0 = n1 * g;
      for (let i = 1; i <= n1; i++) k.ca("Marche (2 planches collées, 40 mm)", 0, (i - 1) * g, R(i * h - e), l, g + 30, e);
      k.pa("Palier (CP 22 + parquet, ou lames)", 0, y0, R(zp - e), l, l, e);
      [[0, y0], [l - 70, y0], [0, y0 + l - 70], [l - 70, y0 + l - 70]].forEach(([x, y]) => k.ca("Poteau de palier", x, y, 0, 70, 70, R(zp - e)));
      for (let j = 1; j <= n2; j++) k.ca("Marche (2 planches collées, 40 mm)", l + (j - 1) * g, y0, R(zp + j * h - e), g + 30, l, e);
      [-40, l].forEach((x) => barYZ(k, "ca", "Limon (40 × 250)", x, -g, 0, y0, R(zp), 40, 70));
      [y0 - 40, y0 + l].forEach((y) => barXZ(k, "ca", "Limon (40 × 250)", y, l, R(zp), l + (n2 + 1) * g, H, 70, 40));
      return k.b; },
    montage: () => [["Palier", ["Poteau de palier", "Palier (CP 22 + parquet, ou lames)"]], ["Volée basse", ["Limon (40 × 250)", "Marche (2 planches collées, 40 mm)"]]],
    autresFourn: () => [["Rampe / main courante + balustres", 1], ["Planches 40 mm (ou 2 × 22 collées) pour les marches", "voir débit"]],
    quinc: (p) => [["Vis 6×100 / tire-fonds (limons, palier)", 40], ["Équerres renforcées", 8], ["Tasseaux de marche (sous chaque marche)", 2 * Math.round(p.H / 180)]],
    etapes: (p) => { const n = Math.max(6, Math.round(p.H / 180)), h = p.H / n; return [`${n} hauteurs de ${Math.round(h)} mm, giron ${p.g} mm (Blondel ${Math.round(2 * h + Number(p.g))} mm) : utilise le calculateur « Escalier » pour vérifier.`, "Monter d'abord le palier sur ses 4 poteaux, de niveau, fixé au mur.", "Limons tracés au gabarit (équerre de traçage hauteur/giron), marches posées sur tasseaux vissés-collés ou dans des rainures (défonceuse).", "Main courante obligatoire côté vide, garde-corps sur le palier ; échappée ≥ 1,90 m.", "Les limons du dessin sont des barres de principe : leurs vraies largeurs (250 mm) se tracent sur des planches de 40 × 250."]; } });

  addN("cuisine_lineaire", {
    titre: "Cuisine linéaire complète (bas + hauts + plan)", cat: "Maison", mots: "cuisine complete lineaire caissons bas hauts plan de travail evier plaque modules meuble",
    resume: "Une rangée de caissons bas de 60 cm (portes et tiroirs), plan de travail, caissons hauts : la cuisine en kit maison.",
    params: [DIM("L", "Longueur totale", 1200, 4800, 2400), NB("tir", "Modules à tiroirs", 0, 4, 1), sel("hauts", "Caissons hauts", [["oui", "Oui"], ["non", "Non (étagères ouvertes)"]], "oui"), pPan("MEL18")],
    build(p) { const k = K(p), e = k.pe, n = Math.max(2, Math.round(p.L / 600)), w = p.L / n, P = 560, Hb = 720, hp = 150;
      for (let i = 0; i < n; i++) { const x = R(i * w); k.pa("Côté de caisson bas", x, 0, hp, e, P, Hb); k.pa("Côté de caisson bas", R(x + w - e), 0, hp, e, P, Hb); k.pa("Dessous de caisson", x + e, 0, hp, R(w - 2 * e), P, e); k.pa("Traverse haute", x + e, P - e, hp + Hb - 100, R(w - 2 * e), e, 100);
        if (i < p.tir) [0, 1, 2].forEach((j) => k.pa("Façade de tiroir", x + 2, P, hp + 4 + j * 240, R(w - 4), e, 236)); else k.pa("Porte basse", x + 2, P, hp + 4, R(w - 4), e, Hb - 8);
        if (p.hauts === "oui") { const zh = hp + Hb + 40 + 560; k.pa("Côté de caisson haut", x, 0, zh, e, 330, 700); k.pa("Côté de caisson haut", R(x + w - e), 0, zh, e, 330, 700); k.pa("Dessous / dessus caisson haut", x + e, 0, zh, R(w - 2 * e), 330, e); k.pa("Dessous / dessus caisson haut", x + e, 0, zh + 700 - e, R(w - 2 * e), 330, e); k.pa("Porte haute", x + 2, 330, zh + 2, R(w - 4), e, 696); } }
      k.pa("Plinthe", 0, P - 60, 0, p.L, e, hp); k.b.push(deco("Plan de travail 38 mm (du commerce)", 0, 0, hp + Hb, p.L, 650, 38, "planche")); return k.b; },
    montage: () => [["Caissons bas", ["Côté de caisson bas", "Dessous de caisson", "Traverse haute", "Plinthe"]], ["Façades", ["Porte basse", "Façade de tiroir"]], ["Caissons hauts", ["Côté de caisson haut", "Dessous / dessus caisson haut", "Porte haute"]]],
    autresFourn: (p) => [["Plan de travail stratifié ou bois massif 38 mm, longueur " + p.L + " mm", 1], ["Fonds de caissons (HDF 3 mm)", Math.max(2, Math.round(p.L / 600)) * (p.hauts === "oui" ? 2 : 1)], ["Évier, plaque, crédence (selon projet)", 1]],
    quinc: (p) => { const n = Math.max(2, Math.round(p.L / 600)); return [["Pieds réglables de cuisine (+ clips de plinthe)", n * 4], ["Charnières invisibles 110° à amortisseur", (n - p.tir) * 2 + (p.hauts === "oui" ? n * 2 : 0)], ["Coulisses de tiroir 500 mm (paires)", p.tir * 3], ["Rail + suspentes de caissons hauts", p.hauts === "oui" ? n * 2 : 0], ["Vis d'assemblage 4×40 / tourillons + colle", n * 30]]; },
    etapes: () => ["Mesurer le mur à 3 hauteurs et repérer arrivées d'eau, évacuation, prises (penser aux trous dans les fonds).", "Monter les caissons à plat (tourillons + vis), fonds cloués ; poser sur pieds réglables, aligner au laser à 870 mm (plan compris).", "Plan de travail : découpe de l'évier et de la plaque à la scie sauteuse (gabarit fourni), chants coupés étanchés (silicone / vernis).", "Caissons hauts sur rail mural à 560–600 mm au-dessus du plan ; hotte : respecter les 650 mm au-dessus d'une plaque.", "Électricité et gaz : par un professionnel ou selon la NF C 15-100 (circuits spécialisés plaque / four / lave-vaisselle)."] });

  addF("dressing_modulaire", { titre: "Dressing sur mesure (penderie + étagères + tiroirs)", cat: "Rangement", mots: "dressing penderie armoire placard sur mesure tringle vetements etageres chambre", resume: "Grand meuble ouvert à colonnes : penderies (tringles), étagères et tiroirs, à la cote du mur ou d'un placard.", p: { L: [800, 3000, 1800], H: [1800, 2600, 2400], P: [450, 650, 580], sep: [1, 5, 2], n: [1, 8, 4], tir: [0, 4, 2] }, fix: { socle: "plinthe", hs: 80, ouvert: true }, pan: "MEL18", quinc: [["Tringles de penderie ovale + supports", 2], ["Fixation murale (équerres) haut du dressing", 4], ["Éclairage LED à détecteur (option)", 1]], etapes: ["Penderie haute : tringle à 1 750 mm du sol ; double penderie : 1 000 et 2 000 mm.", "Mesurer la hauteur sous plafond à plusieurs endroits : monter les côtés 10 mm plus courts et redresser debout.", "Fixer au mur en haut (meuble haut = risque de basculement)."] }, F.caisson);

  addN("cabane_pilotis", {
    titre: "Cabane sur pilotis (plateforme + abri)", cat: "Enfants", ext: true, mots: "cabane pilotis arbre perchee plateforme enfant echelle garde corps jardin",
    resume: "Plateforme sur 4 poteaux à 1,2–1,8 m, garde-corps, échelle et toit monopente : la cabane « dans les arbres » sans abîmer l'arbre.",
    params: [DIM("L", "Côté de la plateforme", 1500, 2500, 1800), DIM("hp", "Hauteur de plancher", 1000, 1800, 1400), pBois("douglas", BOIS_EXT)],
    build(p) { const k = K(p), { L, hp } = p, Ht = hp + 1500, Hb = hp + 1200;
      [[0, 0, Ht], [L - 90, 0, Ht], [0, L - 90, Hb], [L - 90, L - 90, Hb]].forEach(([x, y, h]) => k.ca("Poteau 90 × 90 (ou carrelet 70 × 70 doublé)", x, y, 0, 90, 90, h));
      [0, L - 45].forEach((x) => k.ca("Solive de plateforme", x + 45 * (x ? -1 : 1) + (x ? 0 : 45), 90, hp - 145, 45, L - 180, 145)); for (let x = 400; x < L - 300; x += 400) k.ca("Solive de plateforme", x, 90, hp - 145, 45, L - 180, 145);
      [0, L - 45].forEach((y) => k.ca("Chevêtre", 90, y + (y ? 0 : 0), hp - 145, L - 180, 45, 145));
      lattes(L, k.w, 5).forEach((s) => k.pl("Lame de plancher", 0, s.pos, hp, L, s.w, k.e));
      [[0, -k.e, L, k.e], [-k.e, 0, k.e, L], [L, 0, k.e, L - 600]].forEach(([x, y, dx, dy]) => { [hp + 450, hp + 900].forEach((z) => k.pl("Lisse de garde-corps", x, y, z, dx, dy, k.w)); });
      for (let x = 100; x < L; x += 110) k.ta("Barreau de garde-corps", x, -k.e - 45, hp + k.e, 27, 45, 950);
      barYZ(k, "ta", "Montant d'échelle", L + 80, L + 900, 0, L - 300, hp, 45, 70); barYZ(k, "ta", "Montant d'échelle", L + 520, L + 900, 0, L - 300, hp, 45, 70);
      for (let i = 1; i * 280 < hp; i++) { const t = i * 280 / hp; k.ta("Barreau d'échelle", L + 80, R(L + 900 - t * 1200), i * 280, 485, 45, 45); }
      const n0 = k.b.length; k.ca("Panne (porte les chevrons)", 0, 0, Ht - 100, L, 90, 100); k.ca("Panne (porte les chevrons)", 0, L - 90, Hb - 100, L, 90, 100); const xs = []; for (let x = 0; x < L - 100; x += 500) xs.push(x); xs.push(L - 45); xs.forEach((x) => k.ca("Chevron de toit", x, -150, Ht, 45, L + 300, 70)); k.b.slice(n0).forEach((b) => { b.tilt = { a: -Math.atan(300 / L) * D, ax: "x", o: [0, -150, Ht] }; });
      return k.b; },
    montage: () => [["Poteaux + plateforme", ["Poteau 90 × 90 (ou carrelet 70 × 70 doublé)", "Solive de plateforme", "Chevêtre", "Lame de plancher"]], ["Garde-corps", ["Lisse de garde-corps", "Barreau de garde-corps"]], ["Échelle + toit", ["Montant d'échelle", "Barreau d'échelle", "Panne (porte les chevrons)", "Chevron de toit"]]],
    autresFourn: (p) => [["Plots béton / pieds de poteau réglables", 4], ["Couverture (bac acier, onduline, bardeaux) + volige OSB", `${Math.round((p.L + 300) * (p.L + 300) / 1e5) / 10} m²`], ["Bardage des côtés (option)", 1]],
    quinc: () => [["Boulons M12 traversants + rondelles (poteaux / solives)", 16], ["Sabots de solive", 12], ["Vis inox 5×60 (plancher, garde-corps)", 400], ["Contreventement : 4 écharpes 45 × 95", 4]],
    etapes: () => ["Poteaux sur plots béton hors gel, contreventés par 4 écharpes (diagonales) : la stabilité vient de là.", "Garde-corps 1 m minimum, barreaux espacés de 11 cm maxi (sécurité enfant), aucune vis saillante.", "Échelle inclinée à ~70° avec main courante ; sol amortissant dessous (copeaux, gazon épais).", "Si un arbre sert d'appui : fixation sur boulons TAB / glissante, jamais de cerclage qui étrangle le tronc."] });

  addN("poulailler_mobile", {
    titre: "Poulailler mobile (tracteur à poules)", cat: "Animaux", ext: true, mots: "poulailler mobile tracteur poules roues parcours deplacable grillage",
    resume: "Parc en A grillagé sur roues avec abri-dortoir en haut : on le déplace chaque semaine sur l'herbe fraîche.",
    params: [DIM("L", "Longueur", 1800, 3600, 2400), DIM("l", "Largeur", 1000, 1600, 1200), pBois("douglas", BOIS_EXT)],
    build(p) { const k = K(p), { L, l } = p, H = R(l * 0.85);
      [0, l - 45].forEach((y) => k.ca("Longeron de base", 0, y, 0, L, 45, 70)); [0, L - 45].forEach((x) => k.ca("Traverse de base", x, 45, 0, 45, l - 90, 70));
      [0, R(L / 2) - 22, L - 45].forEach((x) => { barYZ(k, "ta", "Arbalétrier (cadre en A)", x, 0, 70, R(l / 2) - 22, H, 45, 45); barYZ(k, "ta", "Arbalétrier (cadre en A)", x, l - 45, 70, R(l / 2) - 22, H, 45, 45); });
      k.ta("Faîtière", 0, R(l / 2) - 22, H, L, 45, 45);
      const zd = R(H * 0.45), yd = R(zd / H * l / 2); k.pl("Plancher du dortoir", 45, yd, zd, R(L * 0.4), l - 2 * yd, k.e);
      lattes(R(L * 0.4), k.w, 0).forEach((s) => { barYZ(k, "pl", "Bardage du dortoir", 45 + s.pos, -k.e, 70, R(l / 2) - 22 - k.e, H, s.w, k.e); barYZ(k, "pl", "Bardage du dortoir", 45 + s.pos, l, 70, R(l / 2) + 22, H, s.w, k.e); });
      const lg = R(Math.hypot(l / 2, H - 70)), x0 = R(L * 0.4) + 45;
      [[0, R(l / 2)], [l, R(l / 2)]].forEach(([y1, y2]) => { const b = deco("Grillage (parc)", x0, y1, 70, L - x0, 2, lg, "autre"); b.tilt = { a: -Math.atan2(y2 - y1, H - 70) * D, ax: "x", o: [x0, y1, 70] }; k.b.push(b); });
      [-50, l + 10].forEach((y) => k.b.push(deco("Roue (du commerce)", 30, y, 0, 40, 40, 260, "metal"))); k.ta("Brancard / poignée", L, R(l / 2) - 22, 300, 600, 45, 45);
      return k.b; },
    montage: () => [["Base", ["Longeron de base", "Traverse de base"]], ["Cadres en A", ["Arbalétrier (cadre en A)", "Faîtière"]], ["Dortoir", ["Plancher du dortoir", "Bardage du dortoir", "Brancard / poignée"]]],
    autresFourn: (p) => [["Grillage galvanisé maille 13 mm (pas de grillage à poules : les renards passent)", `${Math.round((p.L * p.l * 1.4) / 1e5) / 10} m²`], ["Roues de brouette Ø 260 + axe", 2], ["Perchoir, pondoir, abreuvoir et mangeoire suspendus", 1]],
    quinc: () => [["Vis inox 5×60", 120], ["Agrafes / cavaliers de grillage", 300], ["Charnières + loquets (trappe d'accès, pondoir)", 4]],
    etapes: (p) => [`Pour ${Math.max(2, Math.floor(p.L * p.l / 1e6 / 0.5))} poules environ (0,5 m² au sol par poule dans le parc, déplacé souvent).`, "Base en douglas, cadres en A, faîtière ; grillage maille 13 mm agrafé partout, y compris en jupe au sol (anti-renard).", "Dortoir en hauteur : perchoir, pondoir, trappe de nettoyage, aération sous le faîtage.", "Déplacer d'une longueur tous les 2–3 jours : l'herbe repousse et le sol est fertilisé."] });

  NEW.forEach((id) => { const ps = GEN[id].params, i = ps.findIndex((d) => d.id === "panneau"); if (i >= 0 && !ps.some((d) => d.id === "ep")) ps.splice(i + 1, 0, C.lib.pEp()); const j = ps.findIndex((d) => d.id === "bois"); if (j >= 0 && !ps.some((d) => d.id === "essence")) ps.splice(j + 1, 0, ...C.lib.pLibre()); });
  G.VAGUE11 = { NEW };
})(window);
