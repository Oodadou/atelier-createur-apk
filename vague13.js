/* Vague 13 : sauna tonneau, serre adossée, banc-coffre de cuisine, établi pliant mural. */
(function (G) {
  "use strict";
  const C = G.COMMERCE, GEN = C.GEN, box = C.lib.box, F = C.FAM;
  const { K, pBois, pPan, DIM, NB, BOIS_INT, BOIS_EXT, lattes, R } = C.lib;
  const NEW = [], addN = (id, d) => { if (!GEN[id]) { GEN[id] = Object.assign({ noFix: true }, d); NEW.push(id); } };
  const addF = (id, cfg, fam) => { if (!GEN[id]) { GEN[id] = Object.assign(fam(cfg), { noFix: true }); NEW.push(id); } };
  const sel = (id, label, options, def) => ({ id, label, type: "select", options, def });
  const deco = (nom, x, y, z, dx, dy, dz, mat) => Object.assign(box(nom, x, y, z, dx, dy, dz, mat || "metal"), { deco: true });
  const D = 180 / Math.PI;

  addN("sauna_tonneau", {
    titre: "Sauna tonneau (bois massif)", cat: "Jardin", ext: true, mots: "sauna tonneau baril bois exterieur poele banquette thermo cedre epicea",
    resume: "Douelles de 42 mm assemblées en rond, deux fonds, cerclage inox, banquettes et poêle : le sauna d'extérieur classique.",
    params: [DIM("L", "Longueur", 1800, 4000, 2400), sel("D", "Diamètre", [["1800", "1,80 m"], ["2000", "2,00 m"], ["2200", "2,20 m"]], "2000"), pBois("douglas", ["douglas", "pin", "libre"])],
    build(p) { const k = K(p), L = p.L, Dm = Number(p.D), Rr = Dm / 2, w = 90, e = 42, n = Math.round(Math.PI * Dm / (w + 1)), cz = Rr + 120;
      for (let i = 0; i < n; i++) { const th = i * 360 / n; k.b.push(Object.assign(box("Douelle (42 × 90 profilée, scierie)", 0, -w / 2, cz + Rr - e, L, w, e, "bois"), { deco: true, tilt: { a: th, ax: "x", o: [0, 0, cz] } })); }
      [300, L - 360].forEach((x) => k.ca("Berceau (support)", x, -Rr * 0.8, 0, 60, Rr * 1.6, 180));
      const yb = R(Rr * 0.55); [-yb - 400, yb].forEach((y) => k.pl("Banquette (lames)", 120, y, cz - 250, L - 240, 400, k.e));
      k.b.push(deco("Poêle de sauna (bois ou électrique)", L - 600, -250, cz - Rr + 60, 400, 400, 700, "metal"));
      return k.b; },
    montage: () => [["Berceaux", ["Berceau (support)"]], ["Intérieur", ["Banquette (lames)"]]],
    autresFourn: (p) => [[`Douelles 42 × 90 profilées (rainure-languette), longueur ${p.L} mm — scierie ou kit sauna (épicéa nordique, thermo-pin, cèdre)`, Math.round(Math.PI * Number(p.D) / 91)], ["Planches 42 mm pour les 2 fonds (Ø " + p.D + ")", `${Math.round(2 * Math.PI * (Number(p.D) / 2000) ** 2 * 10) / 10} m²`], ["Feuillards / cerclages inox + tendeurs", Math.max(3, Math.round(p.L / 800))], ["Porte vitrée trempée de sauna", 1], ["Poêle de sauna (bois + conduit isolé, ou électrique 6–8 kW)", 1], ["Pierres de sauna", "20 kg"], ["Couverture : bardeaux bitumés souples (option)", 1]],
    quinc: () => [["Vis inox A4 (aucun métal apparent à l'intérieur)", 200], ["Joint de silicone haute température", 2]],
    etapes: (p) => [`Douelles 42 × 90 rabotées avec un profil rainure-languette ou à mi-bois, coupées à ${p.L} mm ; ${Math.round(Math.PI * Number(p.D) / 91)} douelles environ.`, "Fonds en planches verticales assemblées, avec une rainure de 10 mm (défonceuse) dans laquelle les douelles s'emboîtent : c'est elle qui donne le rond.", "Monter sur les berceaux en partant du bas, serrer avec les cerclages inox ; le bois gonfle et ferme les joints.", "Poêle : distances de sécurité du fabricant, conduit double paroi, protection des parois ; ventilation basse + haute.", "Aucun vernis à l'intérieur ; extérieur : huile ou saturateur."] });

  addN("serre_adossee", {
    titre: "Serre adossée (contre un mur)", cat: "Jardinage", ext: true, mots: "serre adossee murale appentis polycarbonate semis potager mur sud",
    resume: "Serre en appentis contre un mur exposé au sud : le mur stocke la chaleur, la toiture en polycarbonate laisse passer la lumière.",
    params: [DIM("L", "Longueur", 1500, 4000, 2500), DIM("P", "Profondeur", 800, 2000, 1200), DIM("H", "Hauteur contre le mur", 2000, 2600, 2300), DIM("h", "Hauteur en façade", 1500, 2000, 1700), pBois("douglas", BOIS_EXT)],
    build(p) { const k = K(p), { L, P, H, h } = p, a = Math.atan((H - h) / P) * D;
      k.ca("Lisse basse", 0, 0, 0, L, 70, 70); k.ca("Lisse basse", 0, P - 70, 0, 70, 70, 70); k.ca("Lisse basse", L - 70, P - 70, 0, 70, 70, 70);
      const xs = []; for (let x = 0; x <= L - 45; x += 800) xs.push(x); if (xs[xs.length - 1] < L - 45) xs.push(L - 45);
      xs.forEach((x) => { k.ta("Montant de façade", x, P - 45, 70, 45, 45, h - 70); const n0 = k.b.length; k.ta("Chevron (pente)", x, 0, H, 45, R(P / Math.cos(a / D)) + 100, 70); k.b[n0].tilt = { a: -a, ax: "x", o: [x, 0, H] }; });
      k.ta("Lambourde murale (fixée au mur)", 0, 0, H - 70, L, 45, 70); k.ta("Sablière de façade", 0, P - 45, h, L, 45, 45);
      [0, L - 45].forEach((x) => k.ta("Montant de pignon", x, R(P / 2), 70, 45, 45, R((H + h) / 2) - 70));
      k.b.push(deco("Toit polycarbonate alvéolaire 10 mm", 0, 0, H + 80, L, P + 80, 10, "autre")); k.b[k.b.length - 1].tilt = { a: -a, ax: "x", o: [0, 0, H + 80] };
      k.b.push(deco("Façade polycarbonate / vitrage", 0, P, 70, L, 6, h - 70, "autre"));
      return k.b; },
    montage: () => [["Ossature", ["Lisse basse", "Montant de façade", "Sablière de façade", "Montant de pignon", "Lambourde murale (fixée au mur)"]], ["Toit", ["Chevron (pente)"]]],
    autresFourn: (p) => [["Polycarbonate alvéolaire 10 mm (toit + façade + pignons)", `${Math.round(((p.L + 100) * (p.P + 100) + p.L * p.h + p.P * (p.H + p.h)) / 1e5) / 10} m²`], ["Profilés de jonction + bandes d'obturation alu", 1], ["Porte (cadre + polycarbonate) et lucarne d'aération", 2], ["Gouttière + récupérateur d'eau", 1]],
    quinc: () => [["Chevilles + tire-fonds (lambourde au mur)", 8], ["Vis inox 5×70", 120], ["Vis à rondelle EPDM pour polycarbonate", 80]],
    etapes: () => ["Mur orienté sud ou sud-est, pente de toit ≥ 15 % ; alvéoles du polycarbonate dans le sens de la pente, bas ouvert (bande perforée).", "Lambourde murale chevillée sur un mur sain ; poser l'ossature sur des plots ou une longrine béton.", "Aération obligatoire (lucarne haute + porte) : une serre surchauffe vite au printemps.", "Mur peint en sombre ou bidons d'eau noirs = stockage de chaleur pour la nuit."] });

  addF("banc_coffre", { titre: "Banc-coffre de cuisine / d'entrée (assise + rangement)", cat: "Maison", mots: "banc coffre rangement assise cuisine entree banquette abattant coussin", resume: "Coffre bas à abattant servant d'assise : idéal en coin repas ou en entrée pour les chaussures.", p: { L: [800, 2000, 1200], H: [420, 480, 450], P: [350, 500, 420], sep: [0, 2, 1] }, fix: { socle: "plinthe", hs: 60 }, pan: "CP18", quinc: [["Charnières piano (abattant) ou charnières à frein de chute", 2], ["Compas / frein d'abattant (sécurité doigts)", 2], ["Coussin / galette d'assise", 1]], etapes: ["Hauteur d'assise 45 cm (avec coussin), profondeur 40–45 cm.", "Abattant en 2 parties si le banc fait plus de 1,20 m ; frein de chute indispensable avec des enfants.", "Contre un mur : ajouter un dossier ou des coussins fixés au mur."] }, F.caisson);

  addN("etabli_pliant_mural", {
    titre: "Établi pliant mural (gain de place)", cat: "Atelier", mots: "etabli pliant mural rabattable garage petit atelier gain de place",
    resume: "Plateau qui se rabat contre le mur, sur deux jambes pliantes : un vrai établi dans un garage où l'on gare la voiture.",
    params: [DIM("L", "Longueur", 800, 2000, 1400), DIM("P", "Profondeur", 400, 700, 600), DIM("H", "Hauteur de travail", 800, 950, 900), sel("pos", "Position (dessin)", [["ouvert", "Ouvert"], ["ferme", "Replié"]], "ouvert"), pPan("CP18"), pBois("pin", BOIS_INT)],
    build(p) { const k = K(p), { L, P, H } = p, e = Math.max(k.pe, 18) + 3, z = H - e;
      k.ca("Tasseau mural (fixé au mur)", 0, 0, z - 70, L, 45, 70); k.ca("Tasseau mural bas", 0, 0, 200, L, 45, 70);
      const n0 = k.b.length; k.pa("Plateau (2 épaisseurs collées)", 0, 45, z, L, P, e); k.ca("Cadre sous plateau", 0, P - 25, z - 70, L, 45, 70);
      [60, L - 105].forEach((x) => k.ca("Jambe pliante", x, P - 25, 0, 45, 45, z - 70)); const n1 = k.b.length;
      if (p.pos === "ferme") { k.b.slice(n0, n1).forEach((b) => { b.tilt = { a: 90, ax: "x", o: [0, 45, z] }; }); }
      return k.b; },
    montage: () => [["Fixation murale", ["Tasseau mural (fixé au mur)", "Tasseau mural bas"]], ["Plateau + jambes", ["Plateau (2 épaisseurs collées)", "Cadre sous plateau", "Jambe pliante"]]],
    autresFourn: () => [["Charnières piano 2 m ou 3 grosses charnières (plateau)", 1], ["Charnières de jambes + verrous / compas de blocage", 2], ["Loquet de maintien en position repliée", 2]],
    quinc: () => [["Chevilles béton + tire-fonds 8 × 100", 8], ["Vis 5×50 + colle", 40]],
    etapes: () => ["Tasseau mural chevillé dans un mur porteur (tire-fonds tous les 40 cm) : c'est lui qui reprend les efforts.", "Plateau en 2 × 18 mm collés (ou 1 × 30), chant avant renforcé par le cadre.", "Jambes articulées sous le cadre, avec verrou ou compas : elles se replient contre le plateau.", "Replié, le plateau est tenu par 2 loquets en haut ; profondeur totale repliée ≈ 12 cm."] });

  NEW.forEach((id) => { const ps = GEN[id].params, i = ps.findIndex((d) => d.id === "panneau"); if (i >= 0 && !ps.some((d) => d.id === "ep")) ps.splice(i + 1, 0, C.lib.pEp()); const j = ps.findIndex((d) => d.id === "bois"); if (j >= 0 && !ps.some((d) => d.id === "essence")) ps.splice(j + 1, 0, ...C.lib.pLibre()); });
  G.VAGUE13 = { NEW };
})(window);
