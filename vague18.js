/* Vague 18 : malle de voyage, table-banc convertible, chevet en caisses de vin, nichoirs spécialisés, présentoir à bijoux. */
(function (G) {
  "use strict";
  const C = G.COMMERCE, GEN = C.GEN, box = C.lib.box;
  const { K, pBois, pPan, DIM, NB, BOIS_INT, BOIS_EXT, BOIS_ALL, lattes, R } = C.lib;
  const NEW = [], addN = (id, d) => { if (!GEN[id]) { GEN[id] = Object.assign({ noFix: true }, d); NEW.push(id); } };
  const sel = (id, label, options, def) => ({ id, label, type: "select", options, def });
  const deco = (nom, x, y, z, dx, dy, dz, mat) => Object.assign(box(nom, x, y, z, dx, dy, dz, mat || "metal"), { deco: true });
  const D = 180 / Math.PI;

  addN("malle_voyage", {
    titre: "Malle de voyage / coffre de mariage", cat: "Rangement", mots: "malle voyage coffre mariage cantine coins metal poignees trousseau",
    resume: "Coffre en planches à couvercle bombé ou plat, coins et poignées métal, intérieur tapissé : la malle à garder toute une vie.",
    params: [DIM("L", "Longueur", 600, 1200, 900), DIM("P", "Profondeur", 350, 600, 480), DIM("H", "Hauteur (corps)", 350, 600, 450), sel("couv", "Couvercle", [["plat", "Plat"], ["bombe", "Bombé (lattes)"]], "bombe"), pBois("pin", BOIS_ALL)],
    build(p) { const k = K(p), { L, P, H } = p, e = k.e, nz = Math.ceil(H / k.w);
      for (let i = 0; i < nz; i++) { const z = i * k.w, h = Math.min(k.w, H - z); k.pl("Face avant / arrière", 0, 0, z, L, e, h); k.pl("Face avant / arrière", 0, P - e, z, L, e, h); k.pl("Côté", 0, e, z, e, P - 2 * e, h); k.pl("Côté", L - e, e, z, e, P - 2 * e, h); }
      k.pa("Fond (CP 12)", e, e, 30, L - 2 * e, P - 2 * e, 12); k.ta("Tasseau de fond", e, e, 0, L - 2 * e, 30, 30);
      if (p.couv === "plat") lattes(P, k.w, 0).forEach((s) => k.pl("Couvercle (planches)", 0, s.pos, H, L, s.w, e));
      else { const f = R(P * 0.18), Rr = (P * P / 4 + f * f) / (2 * f), n = 7; for (let i = 0; i < n; i++) { const a0 = -Math.asin(P / 2 / Rr) + (i + 0.5) * 2 * Math.asin(P / 2 / Rr) / n, y = P / 2 + Rr * Math.sin(a0), z = H + Rr * Math.cos(a0) - (Rr - f), wl = R(P / n) + 2, n0 = k.b.length; k.pl("Latte de couvercle bombé", 0, R(y - wl / 2), R(z), L, wl, e); k.b[n0].tilt = { a: a0 * D, ax: "x", o: [0, R(y), R(z)] }; } [0, L - e].forEach((x) => k.pl("Joue de couvercle (gabarit cintré)", x, 0, H, e, P, f)); }
      [[-3, -3], [L - 37, -3], [-3, P - 37], [L - 37, P - 37]].forEach(([x, y]) => k.b.push(deco("Coin métal", x, y, -3, 40, 40, 40, "metal")));
      return k.b; },
    montage: () => [["Caisse", ["Tasseau de fond", "Face avant / arrière", "Côté", "Fond (CP 12)"]], ["Couvercle", ["Couvercle (planches)", "Joue de couvercle (gabarit cintré)", "Latte de couvercle bombé"]]],
    autresFourn: () => [["Coins de malle métal (8)", 8], ["Poignées de malle", 2], ["Moraillon / serrure de malle", 1], ["Tissu, papier peint ou feutrine pour l'intérieur", 1]],
    quinc: () => [["Charnières de malle (ou piano)", 2], ["Compas / chaînette de couvercle", 1], ["Vis 4×30 + colle", 60]],
    etapes: (p) => ["Faces en planches assemblées (rainure-languette ou tourillons), angles à mi-bois ou queues droites.", p.couv === "bombe" ? "Couvercle bombé : 2 joues découpées en arc (calculateur « Arc de cercle »), lattes chanfreinées clouées-collées dessus, puis poncées pour arrondir." : "Couvercle plat débordant de 5 mm, chant arrondi.", "Coins, poignées et moraillon vissés à la fin ; intérieur tapissé (colle vinylique diluée)."] });

  addN("table_banc_convertible", {
    titre: "Banc convertible en table de pique-nique", cat: "Jardin", ext: true, mots: "banc convertible table pique nique transformable dossier bascule jardin enfant",
    resume: "Deux bancs dont les dossiers basculent et se rejoignent pour former une table avec deux bancs.",
    params: [DIM("L", "Longueur", 1200, 2000, 1500), sel("pos", "Position (dessin)", [["banc", "Deux bancs"], ["table", "Table"]], "table"), pBois("douglas", BOIS_EXT)],
    build(p) { const k = K(p), { L } = p, hs = 430, ps = 300, ht = 730, ecart = 500;
      [0, ps + ecart + 2 * 0].forEach((y0, s) => { [60, L - 105].forEach((x) => { k.ca("Pied de banc", x, y0 + 30, 0, 45, 70, hs - k.e); k.ca("Pied de banc", x, y0 + ps - 100, 0, 45, 70, hs - k.e); k.ta("Traverse de banc", x, y0, hs - k.e - 70, 45, ps, 70); }); lattes(ps, k.w, 5).forEach((q) => k.pl("Assise", 0, y0 + q.pos, hs - k.e, L, q.w, k.e)); });
      const yT = ps - 50, wT = ecart + 100; [60, L - 105].forEach((x) => { k.ca("Montant de pivot", x + 45, yT, 0, 45, 70, ht - 70); k.ca("Montant de pivot", x + 45, yT + wT - 70, 0, 45, 70, ht - 70); }); const n0 = k.b.length;
      lattes(wT, k.w, 5).forEach((q) => k.pl("Dossier / plateau (lames)", 0, yT + q.pos, ht, L, q.w, k.e)); [60, L - 105].forEach((x) => k.ta("Bras pivotant du dossier", x, yT, ht - 70, 45, wT, 70));
      if (p.pos === "banc") { const half = k.b.slice(n0); half.forEach((b) => { const left = b.y + b.dy / 2 < yT + wT / 2; b.tilt = { a: left ? 80 : -80, ax: "x", o: [0, left ? yT : yT + wT, ht - 70] }; }); }
      return k.b; },
    montage: () => [["Bancs", ["Pied de banc", "Traverse de banc", "Assise", "Montant de pivot"]], ["Dossiers / plateau", ["Bras pivotant du dossier", "Dossier / plateau (lames)"]]],
    quinc: () => [["Boulons M10 × 120 + écrous frein (pivots)", 8], ["Butées de position (tasseaux)", 4], ["Vis inox 5×50", 120]],
    etapes: () => ["Deux bancs identiques ; chaque dossier pivote sur un boulon fixé au pied arrière.", "En table : les deux dossiers basculés vers l'intérieur se rejoignent et reposent sur des butées ; en banc : ils remontent en dossier.", "Pivot et butées testés à blanc avant de visser les lames ; arêtes bien arrondies (doigts)."] });

  addN("chevet_caisses_vin", {
    titre: "Chevet / étagère en caisses de vin", cat: "Recyclage", mots: "caisse vin chevet etagere recup recyclage cagette empilable",
    resume: "Caisses de vin en bois récupérées, assemblées et montées sur pieds : chevet, bout de canapé ou bibliothèque.",
    params: [NB("n", "Nombre de caisses", 1, 6, 2), sel("disp", "Disposition", [["pile", "Empilées"], ["ligne", "Côte à côte"]], "pile"), DIM("hp", "Hauteur des pieds", 40, 250, 120)],
    build(p) { const k = K(Object.assign({ bois: "pin" }, p)), L = 500, P = 330, Hc = 180, e = 10;
      for (let i = 0; i < p.n; i++) { const x = p.disp === "ligne" ? i * (L + 2) : 0, z = p.hp + (p.disp === "pile" ? i * (Hc + 2) : 0);
        const parts = [box("Caisse de vin (récup) : fond", x, 0, z, L, P, e, "planche"), box("Caisse de vin (récup) : côtés", x, 0, z, L, e, Hc, "planche"), box("Caisse de vin (récup) : côtés", x, P - e, z, L, e, Hc, "planche"), box("Caisse de vin (récup) : bouts", x, 0, z, 15, P, Hc, "planche"), box("Caisse de vin (récup) : bouts", x + L - 15, 0, z, 15, P, Hc, "planche")]; parts.forEach((b) => { b.deco = true; k.b.push(b); }); }
      if (p.hp > 0) { const W = p.disp === "ligne" ? p.n * (L + 2) : L; [[20, 20], [W - 55, 20], [20, P - 55], [W - 55, P - 55]].forEach(([x, y]) => k.ta("Pied (tasseau ou pied conique)", x, y, 0, 35, 35, p.hp)); k.pl("Cadre sous les caisses", 0, 0, p.hp - 22, W, 22, 22); k.pl("Cadre sous les caisses", 0, P - 22, p.hp - 22, W, 22, 22); }
      return k.b; },
    montage: () => [["Piètement", ["Pied (tasseau ou pied conique)", "Cadre sous les caisses"]]],
    autresFourn: (p) => [["Caisses de vin en bois (cavistes, souvent données)", p.n], ["Roulettes (option, à la place des pieds)", 4]],
    quinc: (p) => [["Vis 3,5×20 (caisses entre elles)", 8 * p.n], ["Vis 4×40 (pieds)", 8]],
    etapes: () => ["Demander des caisses aux cavistes (bois de pin ou peuplier, souvent marquées au fer : à garder !).", "Poncer, retirer agrafes saillantes, vernis ou huile ; caisses vissées entre elles par l'intérieur.", "Pieds coniques (impression 3D ou tournés) ou cadre sur tasseaux."] });

  addN("nichoir_special", {
    titre: "Nichoirs spécialisés (rouge-gorge, chouette, martinet, chauve-souris…)", cat: "Animaux", ext: true, mots: "nichoir rouge gorge semi ouvert chouette cheveche martinet troglodyte oiseaux biodiversite lpo",
    resume: "Chaque espèce a son nichoir : façade semi-ouverte, caisson profond ou nichoir de façade. Dimensions selon les recommandations naturalistes.",
    params: [sel("esp", "Espèce", [["rouge", "Rouge-gorge / rouge-queue (semi-ouvert)"], ["cheveche", "Chouette chevêche (caisson long)"], ["martinet", "Martinet noir (sous toiture)"], ["sittelle", "Sittelle / grande mésange (Ø 32)"], ["etourneau", "Étourneau / pic (Ø 45)"]], "rouge"), pBois("douglas", ["douglas", "pin", "libre"])],
    build(p) { const k = K(p), e = Math.min(k.e, 27);
      const T = { rouge: [140, 140, 200, "Façade basse (moitié ouverte)", 90], cheveche: [700, 200, 200, "Façade (entrée Ø 70 en bout + chicane)", 200], martinet: [350, 160, 140, "Façade (entrée 35 × 65 sur le dessous)", 140], sittelle: [140, 140, 250, "Façade (trou Ø 32 à 17 cm du fond)", 250], etourneau: [180, 180, 320, "Façade (trou Ø 45)", 320] }[p.esp];
      const [L, P, H, nf, hf] = T; k.pl("Fond", e, e, 0, L - 2 * e, P - 2 * e, e); [0, L - e].forEach((x) => k.pl("Côté", x, 0, 0, e, P, H)); k.pl("Dos", e, 0, 0, L - 2 * e, e, H + 20); k.pl(nf, e, P - e, 0, L - 2 * e, e, hf); lattes(P + 60, k.w, 0).forEach((s) => k.pl("Toit (débordant)", -20, -20 + s.pos, H + 20, L + 40, s.w, e));
      return k.b; },
    montage: () => [["Caisson", ["Fond", "Côté", "Dos", "Façade basse (moitié ouverte)", "Façade (entrée Ø 70 en bout + chicane)", "Façade (entrée 35 × 65 sur le dessous)", "Façade (trou Ø 32 à 17 cm du fond)", "Façade (trou Ø 45)"]], ["Toit", ["Toit (débordant)"]]],
    quinc: () => [["Vis inox 4×40", 24], ["Charnière ou crochet (toit ouvrant pour le nettoyage)", 1]],
    etapes: (p) => [{ rouge: "Rouge-gorge : nichoir semi-ouvert posé bas (1–2 m) dans un buisson ou du lierre, à l'abri des chats.", cheveche: "Chevêche : caisson long horizontal avec chicane intérieure (anti-martre), sur une branche ou sous un toit, en milieu bocager.", martinet: "Martinet : sous un débord de toit, à 5 m mini, entrée par-dessous, dégagement pour l'envol.", sittelle: "Sittelle / mésange : trou Ø 32, à 2–4 m, orienté sud-est, loin des mangeoires.", etourneau: "Étourneau / pic : trou Ø 45, à 3–5 m sur un tronc." }[p.esp], "Bois brut non traité à l'intérieur, épaisseur ≥ 18 mm (isolation) ; nettoyer chaque automne.", "Pose à l'automne pour qu'il soit adopté au printemps."] });

  addN("presentoir_bijoux", {
    titre: "Présentoir à bijoux (colliers, boucles, bagues)", cat: "Déco", mots: "presentoir bijoux colliers boucles oreilles bagues mural arbre organiseur",
    resume: "Cadre mural ou sur pied : barre à crochets pour les colliers, grillage pour les boucles d'oreilles, tablette à bagues.",
    params: [DIM("L", "Largeur", 250, 600, 350), DIM("H", "Hauteur", 300, 700, 450), sel("type", "Type", [["mural", "Mural"], ["pied", "Sur pied (posé)"]], "pied"), pBois("pin", ["pin", "chene", "libre"])],
    build(p) { const k = K(p), { L, H } = p, z0 = p.type === "pied" ? 0 : 0;
      [0, L - 27].forEach((x) => k.ta("Montant du cadre", x, 0, z0, 27, 27, H)); k.ta("Traverse haute", 27, 0, H - 27, L - 54, 27, 27); k.ta("Barre à crochets (colliers)", 27, 0, R(H * 0.62), L - 54, 27, 27);
      k.b.push(deco("Grillage / dentelle pour boucles d'oreilles", 27, 10, R(H * 0.28), L - 54, 4, R(H * 0.3), "metal")); k.pl("Tablette à bagues (fentes)", 0, 0, R(H * 0.18), L, 90, k.e);
      if (p.type === "pied") k.pl("Socle", -30, -50, 0, L + 60, 130, k.e);
      return k.b; },
    montage: () => [["Cadre", ["Socle", "Montant du cadre", "Traverse haute", "Barre à crochets (colliers)", "Tablette à bagues (fentes)"]]],
    autresFourn: () => [["Grillage fin / dentelle métallique (boucles d'oreilles)", 1], ["Petits crochets à visser laiton", 8]],
    quinc: () => [["Vis 3,5×30 + colle", 16], ["Pitons + crochets muraux (version murale)", 2]],
    etapes: () => ["Tablette à bagues : 3 traits de scie de 3 mm de large (lame épaisse) sur 15 mm de profondeur, feutrine collée.", "Grillage agrafé à l'arrière du cadre ; crochets laiton tous les 3 cm sur la barre.", "Finition : cire ou peinture ; version murale : 2 pitons au dos."] });

  NEW.forEach((id) => { const ps = GEN[id].params, i = ps.findIndex((d) => d.id === "panneau"); if (i >= 0 && !ps.some((d) => d.id === "ep")) ps.splice(i + 1, 0, C.lib.pEp()); const j = ps.findIndex((d) => d.id === "bois"); if (j >= 0 && !ps.some((d) => d.id === "essence")) ps.splice(j + 1, 0, ...C.lib.pLibre()); });
  G.VAGUE18 = { NEW };
})(window);
