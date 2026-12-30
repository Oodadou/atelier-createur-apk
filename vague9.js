/* Vague 9 : petits objets du potager. */
(function (G) {
  "use strict";
  const C = G.COMMERCE, GEN = C.GEN;
  const { K, pBois, DIM, NB, BOIS_EXT, lattes, R } = C.lib;
  const NEW = [], addN = (id, d) => { if (!GEN[id]) { GEN[id] = Object.assign({ noFix: true }, d); NEW.push(id); } };
  const f1 = (v) => (Math.round(v * 10) / 10).toString();
  const svgMM = (W, H, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${f1(W)}mm" height="${f1(H)}mm" viewBox="0 0 ${f1(W)} ${f1(H)}" font-family="Helvetica, Arial, sans-serif">${body}</svg>`;
  addN("caissette_semis", {
    titre: "Caissettes de semis / plateau de repiquage", cat: "Jardinage", ext: true, mots: "caissette semis plateau repiquage godets bois serre potager",
    resume: "Caissettes basses à fond à claire-voie (ou fond plein percé), empilables, pour semis et repiquages.",
    params: [DIM("L", "Longueur", 300, 600, 450), DIM("l", "Largeur", 200, 400, 300), DIM("H", "Hauteur", 60, 120, 80), NB("nb", "Nombre de caissettes", 1, 10, 4), pBois("douglas", BOIS_EXT)],
    build(p) { const k = K(p), { L, l, H } = p; for (let i = 0; i < p.nb; i++) { const z = i * (H + 5), c = i > 1; const add = (f) => { const n0 = k.b.length; f(); if (c) k.b.slice(n0).forEach((b) => { b.cache = true; }); };
      add(() => { [0, l - 12].forEach((y) => k.pl("Côté long", 0, y, z, L, 12, H)); [0, L - 12].forEach((x) => k.pl("Côté court", x, 12, z, 12, l - 24, H)); lattes(l - 24, 70, 6).forEach((s) => k.pl("Latte de fond", 12, 12 + s.pos, z, L - 24, s.w, 10)); }); } return k.b; },
    montage: () => [["Caissettes", ["Côté long", "Côté court", "Latte de fond"]]],
    quinc: (p) => [["Pointes inox 30 mm ou vis 3×30", p.nb * 20]],
    etapes: () => ["Planches refendues en lattes de 12 mm (scie sur table / circulaire + guide) : bois léger.", "Fond à claire-voie (jours de 6 mm) : le terreau ne passe pas, l'eau s'écoule ; ou fond plein percé.", "Bois non traité (douglas, mélèze, peuplier)."] });
  addN("etiquettes_potager", {
    titre: "Étiquettes de potager (lot à graver)", cat: "Jardinage", ext: true, mots: "etiquettes potager plantes marquage graver pyrogravure semis noms legumes",
    resume: "Piquets-étiquettes pointus à graver (pyrogravure, laser, marqueur) : gabarit 1:1 avec les noms de ton choix.",
    params: [NB("n", "Nombre", 4, 30, 12), DIM("L", "Longueur", 150, 300, 200), DIM("w", "Largeur", 25, 60, 40), { id: "noms", label: "Noms (séparés par des virgules)", type: "text", def: "Tomate, Courgette, Basilic, Salade, Radis, Carotte, Persil, Fraise" }],
    build(p) { const k = K(Object.assign({}, p, { bois: "douglas" })); for (let i = 0; i < p.n; i++) { const n0 = k.b.length; k.pl("Étiquette", i * (p.w + 5), 0, 0, p.w, 8, p.L); if (i > 5) k.b.slice(n0).forEach((b) => { b.cache = true; }); } return k.b; },
    plan2d(p) { const noms = String(p.noms || "").split(",").map((x) => x.trim().replace(/[<&>]/g, "")).filter(Boolean); let b = ""; for (let i = 0; i < p.n; i++) { const x = 5 + i * (p.w + 4), t = noms[i % Math.max(1, noms.length)] || ""; b += `<polygon points="${x},5 ${x + p.w},5 ${x + p.w},${p.L - p.w} ${x + p.w / 2},${p.L} ${x},${p.L - p.w}" fill="#f3e7d3" stroke="#000" stroke-width="0.4"/><text x="${f1(x + p.w / 2)}" y="15" font-size="${f1(Math.min(p.w * 0.45, 12))}" text-anchor="middle" fill="#c0392b" transform="rotate(90 ${f1(x + p.w / 2)} 15)" dy="-${f1(p.w * 0.1)}">${t}</text>`; } return { svg: svgMM(p.n * (p.w + 4) + 10, p.L + 10, b) }; },
    montage: () => [["Étiquettes", ["Étiquette"]]],
    quinc: () => [],
    etapes: () => ["Lattes de 8 mm refendues, pointe coupée à la scie à onglets (2 coupes à 30°).", "Gravure : pyrograveur, laser (fichier SVG), ou feutre indélébile + vernis.", "Bois imputrescible (robinier, châtaignier, mélèze) ou ardoise de récup en variante."] });
  addN("tuteur_tomates", {
    titre: "Tuteur à tomates carré (cage)", cat: "Jardinage", ext: true, mots: "tuteur tomates cage carre potager support plantes grimpantes haricots",
    resume: "Cage en 4 piquets et traverses tous les 30 cm : la tomate pousse au milieu sans liens, ou pour haricots, concombres.",
    params: [DIM("c", "Côté", 300, 600, 400), DIM("H", "Hauteur hors sol", 1000, 1800, 1500), NB("nb", "Nombre de cages", 1, 10, 3), pBois("douglas", BOIS_EXT)],
    build(p) { const k = K(p), { c, H } = p; for (let j = 0; j < p.nb; j++) { const x0 = j * (c + 200), h = j > 0; const n0 = k.b.length; [[0, 0], [c - 25, 0], [0, c - 25], [c - 25, c - 25]].forEach(([x, y]) => k.ta("Piquet (pointe en bas)", x0 + x, y, -300, 25, 25, H + 300)); for (let z = 300; z < H; z += 300) { k.pl("Traverse", x0, -10, z, c, 10, 25); k.pl("Traverse", x0, c, z, c, 10, 25); k.pl("Traverse", x0 - 10, 0, z, 10, c, 25); k.pl("Traverse", x0 + c, 0, z, 10, c, 25); } if (h) k.b.slice(n0).forEach((b) => { b.cache = true; }); } return k.b; },
    montage: () => [["Piquets", ["Piquet (pointe en bas)"]], ["Traverses", ["Traverse"]]],
    quinc: (p) => [["Vis inox 3,5×30", p.nb * 4 * Math.floor((p.H - 300) / 300 + 1) * 2]],
    etapes: () => ["Piquets taillés en pointe, enfoncés de 30 cm avant de visser les traverses.", "Traverses tous les 30 cm : les tiges s'y appuient en grandissant.", "Bois non traité ; se démonte et se range l'hiver."] });
  NEW.forEach((id) => { const ps = GEN[id].params, j = ps.findIndex((d) => d.id === "bois"); if (j >= 0 && !ps.some((d) => d.id === "essence")) ps.splice(j + 1, 0, ...C.lib.pLibre()); });
  G.VAGUE9 = { NEW };
})(window);
