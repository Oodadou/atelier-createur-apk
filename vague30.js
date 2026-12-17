/* Vague 30 : autonomie — carport solaire avec récupération d'eau, fumoir à froid, lavoir extérieur. */
(function (G) {
  "use strict";
  const C = G.COMMERCE, GEN = C.GEN, box = C.lib.box;
  const { K, pBois, DIM, NB, BOIS_EXT, lattes, R } = C.lib;
  const NEW = [], addN = (id, d) => { if (!GEN[id]) { GEN[id] = Object.assign({ noFix: true }, d); NEW.push(id); } };
  const deco = (nom, x, y, z, dx, dy, dz, mat) => Object.assign(box(nom, x, y, z, dx, dy, dz, mat || "metal"), { deco: true });

  // ---------- carport solaire ----------
  addN("carport_solaire", {
    titre: "Carport solaire (toiture en panneaux photovoltaïques + récupération d'eau)", cat: "Autonomie", ext: true, mots: "carport solaire photovoltaique panneaux toiture abri voiture recuperation eau pluie gouttiere cuve autonomie ombriere",
    resume: "Carport bois dont la toiture est faite des panneaux eux-mêmes, posés sur des rails, avec gouttière vers une cuve : la voiture à l'abri, 2 à 5 kWc de production et des milliers de litres d'eau par an.",
    params: [DIM("L", "Longueur", 4500, 7000, 5500), DIM("l", "Largeur", 2800, 3600, 3200), DIM("H", "Hauteur sous poutre", 2100, 2600, 2300), DIM("Lp", "Largeur d'un panneau", 1000, 1300, 1135), DIM("Hp", "Hauteur d'un panneau", 1600, 2300, 1722)],
    build(p) { const k = K(Object.assign({}, p, { bois: "douglas" })), { L, l, H, Lp, Hp } = p, nx = L > 5000 ? 3 : 2;
      for (let i = 0; i < nx; i++) { const x = R(i * (L - 120) / (nx - 1)); k.add("Poteau 120 × 120", "POT120", x, 0, 0, 120, 120, H); k.add("Poteau 120 × 120", "POT120", x, l - 120, 0, 120, 120, H - 150); }
      [[-63, H - 175], [120, H - 175]].forEach(([y, z]) => k.add("Poutre moisée avant (bastaing)", "BAST", 0, y, z, L, 63, 175));
      [[l - 183, H - 325], [l, H - 325]].forEach(([y, z]) => k.add("Poutre moisée arrière (bastaing)", "BAST", 0, y, z, L, 63, 175));
      const npx = Math.max(1, Math.floor((L + 200) / (Lp + 20))), npy = Math.max(1, Math.floor((l + 500) / (Hp + 20))), Lr = npx * (Lp + 20) - 20, x0 = R((L - Lr) / 2);
      for (let i = 0; i <= npx; i++) k.add("Chevron porteur (63 × 75, en pente en vrai)", "CHEV", Math.min(Math.max(0, R(x0 + i * (Lp + 20) - 41)), L - 63), -250, H, 63, l + 500, 75);
      for (let i = 0; i < npx; i++) for (let j = 0; j < npy; j++) k.b.push(deco("Panneau photovoltaïque (non fourni)", x0 + i * (Lp + 20), -250 + j * (Hp + 20), H + 75, Lp, Hp, 35, "resine"));
      k.b.push(deco("Gouttière + descente", 0, l + 250, H - 100, L, 120, 100, "metal"), deco("Cuve 1000 L (récupération)", L - 1200, l + 400, 0, 1200, 1000, 1150, "autre"));
      return k.b; },
    montage: () => [["Poteaux (sur platines dans plots béton)", ["Poteau 120 × 120"]], ["Poutres moisées", ["Poutre moisée avant (bastaing)", "Poutre moisée arrière (bastaing)"]], ["Rails / chevrons porteurs", ["Chevron porteur (63 × 75, en pente en vrai)"]]],
    autresFourn: (p) => { const n = Math.max(1, Math.floor((p.L + 200) / (p.Lp + 20))) * Math.max(1, Math.floor((p.l + 500) / (p.Hp + 20))); return [["Panneaux photovoltaïques (≈ 425 Wc)", n], ["Kit d'étanchéité entre panneaux (profils alu + joints) ou bac acier sous les panneaux", 1], ["Brides de fixation (intermédiaires + d'extrémité)", 2 * n + 4], ["Plots béton + platines de poteau", (p.L > 5000 ? 3 : 2) * 2], ["Gouttière + descente + collecteur filtrant", 1]]; },
    quinc: () => [["Boulons M12 × 300 + rondelles (moises)", 16], ["Étriers / équerres + pointes crantées", 40], ["Tire-fonds inox 8 × 120 (rails)", 40]],
    etapes: (p) => { const n = Math.max(1, Math.floor((p.L + 200) / (p.Lp + 20))) * Math.max(1, Math.floor((p.l + 500) / (p.Hp + 20))); return [`${n} panneaux ≈ ${(n * 0.425).toFixed(1).replace(".", ",")} kWc, soit ${Math.round(n * 0.425 * 1250)} kWh par an environ (Centre de la France) ; toit de ${((p.L + 200) * (p.l + 500) / 1e6).toFixed(0)} m² ≈ ${Math.round((p.L + 200) * (p.l + 500) / 1e6 * 700 * 0.8 / 1000)} m³ d'eau par an.`, "Démarches : déclaration préalable ou permis selon la surface et le PLU ; raccordement des panneaux : déclaration Enedis (autoconsommation) et installateur si injection.", "Pente de 10 à 15° vers l'arrière (poteaux arrière plus courts) : l'eau va à la gouttière et les panneaux se lavent à la pluie.", "Charge : panneaux ≈ 12 kg/m² + neige + vent : sections de la fiche pour une région peu enneigée ; au-delà, faire valider la charpente.", "Étanchéité : les panneaux seuls laissent passer l'eau entre eux ; profils d'étanchéité spéciaux, ou un bac acier sous les panneaux (plus simple et sûr).", "Câbles en gaine, coffret de protection DC accessible, interrupteur-sectionneur ; un électricien pour le raccordement au tableau."]; } });

  // ---------- fumoir à froid ----------
  addN("fumoir_froid", {
    titre: "Fumoir à froid (armoire de fumage + générateur de fumée séparé)", cat: "Autonomie", ext: true, mots: "fumoir froid fumage saumon jambon fromage poisson charcuterie armoire generateur fumee sciure conservation",
    resume: "Armoire de fumage en bois avec barres à crochets et grilles, alimentée par un générateur de fumée froide à sciure (labyrinthe) : saumon, truite, lard, fromages, sel, ail fumés en dessous de 25 °C.",
    params: [DIM("L", "Largeur", 400, 800, 500), DIM("P", "Profondeur", 400, 700, 450), DIM("H", "Hauteur de l'armoire", 1000, 1800, 1400), NB("n", "Niveaux (barres / grilles)", 2, 6, 4), pBois("douglas", ["douglas", "chene", "pin", "libre"])],
    build(p) { const k = K(p), { L, P, H, n } = p, e = k.e, hp = 400, zt = hp + H;
      [[0, 0], [L - 45, 0], [0, P - 45], [L - 45, P - 45]].forEach(([x, y]) => k.ta("Montant 45 × 45 (pieds compris)", x, y, 0, 45, 45, zt));
      lattes(P, k.w, 0).forEach((s) => k.pl("Fond (planches)", 45, s.pos, hp, L - 90, s.w, e));
      for (let z = hp; z < zt; z += k.w) { const h = Math.min(k.w, zt - z); k.pl("Paroi (planches à rainure)", 45, 0, z, L - 90, e, h); k.pl("Paroi (planches à rainure)", -e, 0, z, e, P, h); k.pl("Paroi (planches à rainure)", L, 0, z, e, P, h); }
      for (let z = hp; z < zt; z += k.w) k.pl("Porte (planches sur cadre)", 45, P, z, L - 90, e, Math.min(k.w, zt - z));
      for (let i = 1; i <= n; i++) { const z = R(zt - i * (H - 200) / n); k.ta("Barre à crochets / support de grille", -e, 45, z, L + 2 * e, 20, 20); k.ta("Barre à crochets / support de grille", -e, P - 65, z, L + 2 * e, 20, 20); }
      lattes(P + 100, k.w, 0).forEach((s) => k.pl("Toit (planches)", -50, -50 + s.pos, zt, L + 100, s.w, e));
      k.b.push(deco("Cheminée réglable (tube inox Ø 80 + clapet)", R(L / 2 - 40), R(P / 2 - 40), zt + e, 80, 80, 300, "metal"));
      k.b.push(deco("Générateur de fumée froide à labyrinthe (sciure), sur l'étagère basse", R(L / 2 - 100), R(P / 2 - 100), hp + e, 200, 200, 50, "metal"));
      k.pl("Étagère basse (planches)", 45, 0, 150, L - 90, P, e);
      return k.b; },
    montage: () => [["Caisse", ["Montant 45 × 45 (pieds compris)", "Fond (planches)", "Paroi (planches à rainure)", "Étagère basse (planches)"]], ["Porte et toit", ["Porte (planches sur cadre)", "Toit (planches)"]], ["Intérieur", ["Barre à crochets / support de grille"]]],
    autresFourn: (p) => [["Générateur de fumée froide « labyrinthe » inox (ou à fabriquer en tôle)", 1], ["Grilles inox (format de l'armoire)", p.n], ["Crochets inox en S", 12], ["Thermomètre à cadran (porte)", 1], ["Sciure de hêtre / chêne / fruitiers non traitée (kg)", 2]],
    quinc: () => [["Vis inox 4 × 40", 80], ["Charnières inox + loquet", 3], ["Joint de porte (corde de laine ou silicone)", 1]],
    etapes: () => ["Bois brut non traité (douglas, chêne, hêtre) à l'intérieur : jamais de lasure, peinture ou panneau collé (les fumées et la colle).", "Générateur en bas (ou dans un foyer séparé relié par un tube de 1 à 2 m : la fumée refroidit) ; armoire à l'ombre, de préférence les jours frais (moins de 20 °C dehors).", "Fumage à froid : fumée à moins de 25 °C (le produit ne cuit pas) ; aliments salés (salage sec ou saumure) et séchés avant, en surface (pellicule).", "Durées indicatives : saumon 8–24 h, fromage 2–6 h, lard 2–4 jours en plusieurs fois, sel ou ail 12–24 h.", "Hygiène : le fumage à froid ne cuit pas — produits très frais, salage suffisant, chaîne du froid ensuite ; poissons : congeler 7 jours avant (parasites)."] });

  // ---------- lavoir extérieur ----------
  addN("lavoir_exterieur", {
    titre: "Lavoir extérieur à l'eau de pluie (bac, planche à laver, égouttoir)", cat: "Autonomie", ext: true, mots: "lavoir exterieur eau pluie bac evier laver legumes potager linge outils planche a laver egouttoir jardin",
    resume: "Meuble de jardin avec grand bac, plan rainuré d'égouttage, étagère basse et robinet alimenté par la cuve : laver les légumes du potager, les outils, les bottes et un peu de linge sans entrer à la maison.",
    params: [DIM("L", "Longueur", 900, 1800, 1300), DIM("P", "Profondeur", 500, 750, 600), DIM("H", "Hauteur du plan", 800, 950, 880), pBois("douglas", BOIS_EXT)],
    build(p) { const k = K(p), { L, P, H } = p, e = k.e, zt = H - e, lb = Math.min(700, R(L * 0.55));
      [[0, 0], [L - 70, 0], [0, P - 70], [L - 70, P - 70]].forEach(([x, y]) => k.ca("Pied 70 × 70", x, y, 0, 70, 70, zt));
      [0, P - 45].forEach((y) => { k.ta("Ceinture haute", 70, y, zt - 45, L - 140, 45, 45); k.ta("Traverse basse", 70, y, 150, L - 140, 45, 45); });
      [0, L - 70].forEach((x) => k.ta("Traverse de côté", x, 70, zt - 45, 70, P - 140, 45));
      k.ta("Traverse sous le bac", lb, 45, zt - 45, 45, P - 90, 45);
      lattes(L - 140, k.w, 15).forEach((s) => k.pl("Étagère basse (claire-voie)", 70 + s.pos, 0, 195, s.w, P, e));
      lattes(L - lb - 45, 70, 12).forEach((s) => k.pl("Plan d'égouttage rainuré (lattes espacées)", lb + 45 + s.pos, 0, zt, s.w, P, e));
      k.pl("Cadre du bac (planches)", 0, 0, zt, lb + 45, 70, e); k.pl("Cadre du bac (planches)", 0, P - 70, zt, lb + 45, 70, e);
      k.b.push(deco("Bac (évier résine / inox / bac à laver en béton)", 30, 70, zt - 250, lb - 30, P - 140, 250 + e, "metal"));
      k.pl("Dosseret (planches)", 0, -e, zt, L, e, 300);
      k.b.push(deco("Robinet de jardin (alimenté par la cuve)", R(lb / 2 - 30), 0, zt + 200, 60, 60, 100, "metal"));
      return k.b; },
    montage: () => [["Piètement", ["Pied 70 × 70", "Ceinture haute", "Traverse basse", "Traverse de côté", "Traverse sous le bac"]], ["Plans", ["Étagère basse (claire-voie)", "Plan d'égouttage rainuré (lattes espacées)", "Cadre du bac (planches)", "Dosseret (planches)"]]],
    autresFourn: (p) => [["Bac à encastrer (évier résine, bac inox ou bac à laver)", 1], ["Robinet + raccord tuyau + vanne", 1], ["Bonde + tuyau d'évacuation Ø 40 vers le potager ou un puits perdu", 1], ["Filtre à tamis (eau de cuve)", 1]],
    quinc: (p) => [["Vis inox 5 × 70", 32], ["Vis inox 4,5 × 50", Math.ceil(p.L / 85) * 4 + 30]],
    etapes: () => ["Placer le lavoir entre le potager et la maison, près de la cuve : l'eau arrive par gravité (cuve surélevée) ou par la petite pompe de la cuve.", "Plan d'égouttage en lattes espacées de 12 mm, légèrement penché vers le bac (cales de 5 mm) : l'eau des légumes rejoint le bac.", "Eaux de lavage des légumes : directement au potager ou dans un paillage ; avec du savon, seulement savon noir ou de Marseille, en pied d'arbre, jamais dans un cours d'eau.", "Bois huilé (saturateur) ; poser le lavoir sur des dalles : il est toujours mouillé autour.", "Hiver : vidanger le robinet et le tuyau (gel)."] });

  NEW.forEach((id) => { const ps = GEN[id].params, j = ps.findIndex((d) => d.id === "bois"); if (j >= 0 && !ps.some((d) => d.id === "essence")) ps.splice(j + 1, 0, ...C.lib.pLibre()); });
  G.VAGUE30 = { NEW };
})(window);
