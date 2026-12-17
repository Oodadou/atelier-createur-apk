/* Vague 14 : abri de piscine bas, kiosque hexagonal, table octogonale, bar d'extérieur, meuble-vasque. */
(function (G) {
  "use strict";
  const C = G.COMMERCE, GEN = C.GEN, box = C.lib.box, F = C.FAM;
  const { K, pBois, pPan, DIM, NB, BOIS_INT, BOIS_EXT, lattes, R } = C.lib;
  const NEW = [], addN = (id, d) => { if (!GEN[id]) { GEN[id] = Object.assign({ noFix: true }, d); NEW.push(id); } };
  const addF = (id, cfg, fam) => { if (!GEN[id]) { GEN[id] = Object.assign(fam(cfg), { noFix: true }); NEW.push(id); } };
  const sel = (id, label, options, def) => ({ id, label, type: "select", options, def });
  const deco = (nom, x, y, z, dx, dy, dz, mat) => Object.assign(box(nom, x, y, z, dx, dy, dz, mat || "metal"), { deco: true });
  const D = 180 / Math.PI;

  addN("abri_piscine", {
    titre: "Abri de piscine bas (modules sur rails)", cat: "Jardin", ext: true, mots: "abri piscine bas couverture polycarbonate modules rails securite chaleur",
    resume: "Modules en arc surbaissé (cintres en lamellé ou en contreplaqué) couverts de polycarbonate, qui coulissent sur des rails.",
    params: [DIM("L", "Longueur du bassin + 40 cm", 3000, 10000, 6000), DIM("l", "Largeur du bassin + 40 cm", 2000, 5000, 3600), DIM("h", "Hauteur au centre", 500, 1000, 700), pBois("douglas", BOIS_EXT)],
    build(p) { const k = K(p), { L, l, h } = p, nm = Math.max(2, Math.round(L / 1500)), lm = L / nm, Rr = (l * l / 4 + h * h) / (2 * h), seg = 8;
      for (let m = 0; m < nm; m++) { const x0 = R(m * lm); [x0, R(x0 + lm - 45)].forEach((x) => { for (let i = 0; i < seg; i++) { const a0 = -Math.asin(l / 2 / Rr) + i * 2 * Math.asin(l / 2 / Rr) / seg, a1 = a0 + 2 * Math.asin(l / 2 / Rr) / seg, y0 = l / 2 + Rr * Math.sin(a0), z0 = Rr * Math.cos(a0) - (Rr - h), y1 = l / 2 + Rr * Math.sin(a1), z1 = Rr * Math.cos(a1) - (Rr - h), len = R(Math.hypot(y1 - y0, z1 - z0)), n0 = k.b.length;
          k.pl("Segment de cintre (CP 22 ou planches)", x, R(y0), R(z0), 45, len, 95); k.b[n0] = Object.assign(k.b[n0], { dx: 45, dy: len, dz: 95, x, y: R(y0), z: R(z0) }); k.b[n0].tilt = { a: Math.atan2(z1 - z0, y1 - y0) * D, ax: "x", o: [x, R(y0), R(z0)] }; } });
        [0, l - 45].forEach((y) => k.ta("Lisse basse du module", x0, y, 0, R(lm), 45, 70)); k.ta("Faîtière du module", x0, R(l / 2) - 22, h - 20, R(lm), 45, 45); }
      [-60, l + 15].forEach((y) => k.b.push(deco("Rail alu au sol", 0, y, 0, L, 45, 15, "metal")));
      return k.b; },
    montage: () => [["Modules", ["Lisse basse du module", "Segment de cintre (CP 22 ou planches)", "Faîtière du module"]]],
    autresFourn: (p) => [["Polycarbonate alvéolaire 6–10 mm (cintrable) + profilés", `${Math.round(p.L * (p.l + 600) / 1e5) / 10} m²`], ["Rails alu + roulettes / galets inox", `${Math.round(2 * p.L / 100) / 10} m + ${4 * Math.max(2, Math.round(p.L / 1500))} galets`], ["Serrures de sécurité (norme NF P90-309 pour un abri de sécurité)", 2]],
    quinc: () => [["Vis inox A4 (piscine : chlore / sel)", 300], ["Joints EPDM", 1]],
    etapes: (p) => [`Cintres en arc de rayon ${Math.round((p.l * p.l / 4 + p.h * p.h) / (2 * p.h))} mm : tracer au compas à latte (calculateur « Arc de cercle »), découper en segments de CP 22 contrecollés à joints décalés.`, "Chaque module se termine par 2 cintres ; les modules se recouvrent de 5 cm pour coulisser l'un dans l'autre (prévoir des largeurs décroissantes de 6 cm si télescopique).", "Inox A4 obligatoire près d'une piscine.", "Un abri n'est « de sécurité » que s'il respecte la norme NF P90-309 (fermeture à clé, résistance) : sinon, garder une autre protection."] });

  addN("kiosque_hexa", {
    titre: "Kiosque hexagonal (gloriette)", cat: "Jardin", ext: true, mots: "kiosque gloriette hexagonal pavillon jardin toit six pans tonnelle",
    resume: "Six poteaux sur un hexagone, ceinture, arêtiers vers un poinçon central : l'abri de jardin élégant.",
    params: [DIM("c", "Côté de l'hexagone", 1200, 2000, 1500), DIM("H", "Hauteur sous ceinture", 2100, 2500, 2200), pBois("douglas", BOIS_EXT)],
    build(p) { const k = K(p), { c, H } = p, Rr = c, hT = R(c * 0.55);
      for (let i = 0; i < 6; i++) { const a = i * 60 / D, x = R(Rr * Math.cos(a)), y = R(Rr * Math.sin(a)); k.ca("Poteau", x - 45, y - 45, 0, 90, 90, H);
        const a2 = (i + 1) * 60 / D, x2 = R(Rr * Math.cos(a2)), y2 = R(Rr * Math.sin(a2)), n0 = k.b.length; k.ca("Ceinture (sablière)", x, y - 35, H, c, 70, 145); k.b[n0].tilt = { a: Math.atan2(y2 - y, x2 - x) * D, ax: "z", o: [x, y, H] };
        const n1 = k.b.length, la = R(Math.hypot(Rr, hT)); k.ta("Arêtier", x, y - 22, H + 145, la, 45, 95); k.b[n1].tilt = [{ a: -Math.atan2(hT, Rr) * D, ax: "y", o: [x, y, H + 145] }, { a: a * D + 180, ax: "z", o: [x, y, H + 145] }]; }
      k.ca("Poinçon central", -45, -45, H + 145, 90, 90, hT + 200);
      return k.b; },
    montage: () => [["Poteaux + ceinture", ["Poteau", "Ceinture (sablière)"]], ["Toit", ["Poinçon central", "Arêtier"]]],
    autresFourn: (p) => [["Voliges / OSB + bardeaux bitumés (6 triangles)", `${Math.round(6 * 0.5 * p.c * Math.hypot(p.c * 0.866, p.c * 0.55) / 1e5) / 10} m²`], ["Pieds de poteau + plots béton", 6], ["Faîtage / épi de faîtage (finition)", 1]],
    quinc: () => [["Boulons M12 + tire-fonds", 30], ["Équerres de charpente", 12], ["Vis inox 5×70", 120]],
    etapes: () => ["Implanter l'hexagone : 6 piquets sur un cercle de rayon = côté (calculateur « Équerrage » pour contrôler).", "Ceinture coupée à 60° (onglets de 30° à chaque bout), assemblée sur les poteaux.", "Arêtiers coupés en biais sur le poinçon central (tenu provisoirement par un étai) : monter 2 arêtiers opposés d'abord.", "Démarches : > 5 m² → déclaration préalable en général."] });

  addN("table_octogonale", {
    titre: "Table ronde / octogonale de jardin", cat: "Jardin", ext: true, mots: "table ronde octogonale jardin terrasse 6 8 personnes plateau rond",
    resume: "Plateau octogonal en planches sur un piètement en croix : 4 à 8 personnes, perçage pour parasol.",
    params: [DIM("D", "Diamètre", 900, 1600, 1200), DIM("H", "Hauteur", 720, 760, 740), pBois("douglas", BOIS_EXT)],
    build(p) { const k = K(p), { D: Dm, H } = p, e = k.e, cut = Dm / (2 + Math.SQRT2);
      lattes(Dm, k.w, 5).forEach((s) => { const yc = s.pos + s.w / 2 - Dm / 2, ay = Math.abs(yc), half = ay < Dm / 2 - cut ? Dm / 2 : Dm / 2 - (ay - (Dm / 2 - cut)); k.pl("Lame du plateau (coupée en octogone)", R(Dm / 2 - half), s.pos, H - e, R(2 * half), s.w, e); });
      k.ca("Traverse sous plateau", 100, R(Dm / 2) - 35, H - e - 70, Dm - 200, 70, 70); k.ca("Traverse sous plateau (croisée à mi-bois)", R(Dm / 2) - 35, 100, H - e - 70, 70, Dm - 200, 70);
      k.ca("Pied central (2 carrelets moisés)", R(Dm / 2) - 70, R(Dm / 2) - 35, 120, 140, 70, H - e - 190);
      [0, 1].forEach((j) => j ? k.ca("Patin en croix", R(Dm / 2) - 35, R(Dm * 0.2), 0, 70, R(Dm * 0.6), 120) : k.ca("Patin en croix", R(Dm * 0.2), R(Dm / 2) - 35, 0, R(Dm * 0.6), 70, 120));
      return k.b; },
    montage: () => [["Piètement", ["Patin en croix", "Pied central (2 carrelets moisés)", "Traverse sous plateau", "Traverse sous plateau (croisée à mi-bois)"]], ["Plateau", ["Lame du plateau (coupée en octogone)"]]],
    quinc: () => [["Vis inox 5×50 (lames)", 60], ["Boulons M10 (croix)", 4], ["Tube PVC Ø 50 (passage de parasol, option)", 1]],
    etapes: (p) => [`Assembler les lames sur les traverses en carré de ${p.D} mm, puis tracer l'octogone : couper les 4 coins à ${Math.round(p.D / (2 + Math.SQRT2))} mm de chaque angle (ou tracer un cercle au compas à latte et découper à la scie sauteuse).`, "Piètement en croix à mi-bois ; pied central moisé collé-vissé.", "Perçage Ø 50 au centre pour un parasol (option)."] });

  addF("bar_exterieur", { titre: "Bar d'extérieur / comptoir de jardin", cat: "Jardin", ext: true, mots: "bar exterieur comptoir jardin terrasse cuisine ete apero mange debout", resume: "Comptoir haut (105 cm) avec étagères côté service et débord côté invités pour les tabourets.", p: { L: [1200, 3000, 1800], H: [1000, 1150, 1050], P: [450, 650, 550], sep: [0, 3, 1], n: [0, 2, 1] }, fix: { plateau: true, debord: 250, socle: "pieds", hs: 80, ouvert: true }, pan: "lames", quinc: [["Pieds réglables inox", 6], ["Repose-pieds (tube inox Ø 25 + supports)", 1]], etapes: ["Plateau à 105 cm, débord de 25 cm côté invités ; repose-pieds à 25 cm du sol.", "Bois extérieur huilé, plateau en planches épaisses ou carrelage collé sur CTBX."] }, F.caisson);

  addF("meuble_vasque", { titre: "Meuble-vasque de salle de bain", cat: "Maison", mots: "meuble vasque salle de bain lavabo plan toilette tiroirs suspendu", resume: "Caisson sous vasque (posée ou encastrée) avec tiroirs à découpe siphon, version suspendue ou sur pieds.", p: { L: [600, 1600, 900], H: [450, 850, 550], P: [400, 550, 460], tir: [1, 3, 2], sep: [0, 1, 0] }, fix: { tirPlein: true, mural: true, socle: "aucun" }, pan: "MEL18", quinc: [["Vasque à poser + bonde + siphon gain de place", 1], ["Mitigeur (plan ou mural)", 1], ["Coulisses de tiroir à sortie totale (paires)", 2], ["Rail / équerres de fixation murale", 2]], etapes: ["Panneaux hydrofuges (MDF / mélaminé hydrofuge, CTBX verni) ; tous les chants étanchés.", "Découpe en U dans le tiroir du haut pour le siphon (gabarit carton).", "Hauteur du plan : 85–90 cm ; fixation au mur porteur sur rail.", "Joint silicone sanitaire entre vasque et plan, et entre plan et mur."] }, F.caisson);

  NEW.forEach((id) => { const ps = GEN[id].params, i = ps.findIndex((d) => d.id === "panneau"); if (i >= 0 && !ps.some((d) => d.id === "ep")) ps.splice(i + 1, 0, C.lib.pEp()); const j = ps.findIndex((d) => d.id === "bois"); if (j >= 0 && !ps.some((d) => d.id === "essence")) ps.splice(j + 1, 0, ...C.lib.pLibre()); });
  G.VAGUE14 = { NEW };
})(window);
