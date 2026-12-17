/* Vague 33 : bac filtre à eaux grises (douche, lavabo → arrosage des arbres ou cuve des WC). */
(function (G) {
  "use strict";
  const C = G.COMMERCE, GEN = C.GEN, box = C.lib.box;
  const { K, pBois, DIM, BOIS_EXT, lattes, R } = C.lib;
  const NEW = [], addN = (id, d) => { if (!GEN[id]) { GEN[id] = Object.assign({ noFix: true }, d); NEW.push(id); } };
  const deco = (nom, x, y, z, dx, dy, dz, mat) => Object.assign(box(nom, x, y, z, dx, dy, dz, mat || "metal"), { deco: true });

  addN("bac_filtre_eaux_grises", {
    titre: "Bac filtre à eaux grises (gravier, sable, broyat)", cat: "Autonomie", ext: true, mots: "filtre eaux grises douche lavabo bac sable gravier broyat recyclage eau arrosage wc autonomie",
    resume: "Caisse en bois classe 4 doublée d'une bâche, remplie de couches de broyat, sable et gravier : l'eau de la douche y entre en haut, ressort filtrée en bas vers une cuve tampon (WC) ou un réseau goutte-à-goutte au pied des arbres.",
    params: [DIM("L", "Longueur", 800, 1600, 1000), DIM("P", "Largeur", 500, 1000, 600), DIM("H", "Hauteur", 600, 1000, 800), pBois("autoclave", BOIS_EXT)],
    build(p) { const k = K(p), { L, P, H } = p, e = k.e, zf = 250;
      [[0, 0], [L - 70, 0], [0, P - 70], [L - 70, P - 70]].forEach(([x, y]) => k.ca("Poteau 70 × 70", x, y, 0, 70, 70, zf + H));
      [0, P - 45].forEach((y) => k.ta("Lambourde du fond", 70, y, zf - 45, L - 140, 45, 45));
      lattes(L - 140, k.w, 5).forEach((q) => k.pl("Fond (planches, pente 2 % vers la sortie)", 70 + q.pos, 0, zf, q.w, P, e));
      for (let z = zf; z < zf + H; z += k.w) { const h = Math.min(k.w, zf + H - z); k.pl("Paroi", 70, -e, z, L - 140, e, h); k.pl("Paroi", 70, P, z, L - 140, e, h); k.pl("Paroi", -e, 0, z, e, P, h); k.pl("Paroi", L, 0, z, e, P, h); }
      const zc = zf + e, hb = H - e - 100, c = [["Gravier 20/40 + drain de sortie (bas)", 0.25, "metal"], ["Sable lavé 0/4", 0.4, "planche"], ["Broyat de bois / copeaux (haut, à renouveler)", 0.35, "autre"]];
      let z = zc; c.forEach(([n, f, m]) => { const h = R(hb * f); k.b.push(deco(n, 70, 0, z, L - 140, P, h, m)); z += h; });
      k.b.push(deco("Arrivée des eaux grises (tuyau Ø 40, répartiteur percé)", 100, R(P / 2 - 20), zf + H - 100, L - 200, 40, 40, "metal"));
      k.b.push(deco("Sortie filtrée (vers cuve tampon ou goutte-à-goutte)", L, R(P / 2 - 20), zf + 20, 200, 40, 40, "metal"));
      return k.b; },
    montage: () => [["Caisse", ["Poteau 70 × 70", "Lambourde du fond", "Fond (planches, pente 2 % vers la sortie)", "Paroi"]]],
    autresFourn: (p) => [["Bâche EPDM ou géomembrane (m²)", Math.ceil((p.L + 2 * p.H) * (p.P + 2 * p.H) / 1e5) / 10], ["Gravier 20/40 (sacs de 25 kg)", Math.ceil(p.L * p.P * p.H * 0.25 / 1e9 * 1600 / 25)], ["Sable lavé 0/4 (sacs de 25 kg)", Math.ceil(p.L * p.P * p.H * 0.4 / 1e9 * 1600 / 25)], ["Broyat / copeaux de bois (sacs de 50 L)", Math.ceil(p.L * p.P * p.H * 0.35 / 1e6 / 50)], ["Drain agricole Ø 50 + raccord passe-paroi", 1], ["Géotextile (entre les couches)", 1]],
    quinc: (p) => [["Vis inox 5 × 60", Math.ceil(p.H / 145) * 16 + 20], ["Vis 6 × 100 (lambourdes)", 8]],
    etapes: (p) => [`Capacité de traitement ≈ ${Math.round(p.L * p.P / 1e6 * 80)} L d'eaux grises par jour (≈ 80 L par m² de filtre) : ${p.L * p.P / 1e6 >= 0.6 ? "une à deux douches par jour" : "une douche par jour"}.`, "Bâche étanche dans la caisse, remontée sur les bords ; drain au fond, dans le gravier, raccordé à un passe-paroi.", "Couches séparées par du géotextile : gravier en bas, sable au milieu, broyat en haut (il retient cheveux et savon, et se change 2 fois par an : il part au compost).", "Arrivée par un tuyau percé posé sur le broyat (répartit l'eau) ; un tamis ou un bas en nylon en tête attrape les cheveux.", "Seulement douche, lavabo et lave-linge avec produits maison (voir « Entretien écolo ») ; pas d'eau de cuisine grasse ni de WC. Lire la fiche « Réutiliser les eaux grises » (règles, usages autorisés)."] });

  NEW.forEach((id) => { const ps = GEN[id].params, j = ps.findIndex((d) => d.id === "bois"); if (j >= 0 && !ps.some((d) => d.id === "essence")) ps.splice(j + 1, 0, ...C.lib.pLibre()); });
  G.VAGUE33 = { NEW };
})(window);
