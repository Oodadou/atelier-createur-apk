/* Moteur meubles en bois de palette : générateurs paramétrables, débit, plan de découpe, vues. */
(function (G) {
  "use strict";
  const KERF = 3;          // trait de scie
  const STOCK = {
    P145: { L: 1180, W: 145, T: 22, perPal: 4, label: "Planche 1200×145×22 (dessus/semelle)" },
    P100: { L: 1180, W: 100, T: 22, perPal: 4, label: "Planche 1200×100×22 (dessus/semelle)" },
    T145: { L: 780, W: 145, T: 22, perPal: 3, label: "Traverse 800×145×22" },
  };
  const DES_PAR_PALETTE = 9;

  // ---------- helpers géométrie ----------
  function box(nom, x, y, z, dx, dy, dz, mat, autre) {
    return { nom, x, y, z, dx, dy, dz, mat: mat || "planche", autre: autre || "" };
  }
  // répartit n lattes de largeur w sur une largeur totale tot ; retourne [{pos, w}]
  function lattes(tot, wmax, gap) {
    gap = gap == null ? 5 : gap;
    const n = Math.max(1, Math.ceil((tot + gap) / (wmax + gap)));
    const w = Math.min(wmax, (tot - (n - 1) * gap) / n);
    const out = [];
    for (let i = 0; i < n; i++) out.push({ pos: i * (w + gap), w: Math.round(w) });
    return out;
  }
  // découpe une longueur en segments ≤ max (joints)
  function segments(L, max) {
    max = max || STOCK.P145.L;
    const n = Math.max(1, Math.ceil(L / max));
    const s = L / n;
    const out = [];
    for (let i = 0; i < n; i++) out.push({ pos: i * s, len: Math.round(s) });
    return out;
  }
  const R = Math.round;
  // positions x des pieds (ajoute des pieds intermédiaires si la ceinture dépasse une planche)
  function piedsX(L, ins, w) {
    const free = L - 2 * ins - 2 * w;
    const n = Math.max(1, Math.ceil((free + w) / (STOCK.P145.L + w)));
    const out = [];
    for (let i = 0; i <= n; i++) out.push(R(ins + i * (L - 2 * ins - w) / n));
    return out;
  }

  // ---------- générateurs ----------
  const GEN = {};

  GEN.table_basse = {
    titre: "Table basse", cat: "Maison", ext: false,
    resume: "Plateau en planches sur pieds en L contrecollés et ceinture. Tout en bois de palette.",
    params: [
      { id: "L", label: "Longueur", min: 500, max: 1180, def: 900 },
      { id: "P", label: "Profondeur", min: 350, max: 750, def: 550 },
      { id: "H", label: "Hauteur", min: 300, max: 500, def: 420 },
    ],
    build(p) {
      const b = [], { L, P, H } = p, e = 22, hp = H - e, ins = 20;
      lattes(P, 145, 4).forEach((s) => b.push(box("Plateau", 0, s.pos, hp, L, s.w, e)));
      const legs = [[ins, ins], [L - ins - 70, ins], [ins, P - ins - 70], [L - ins - 70, P - ins - 70]];
      legs.forEach(([x, y]) => {
        b.push(box("Pied face (70 mm)", x, y, 0, 70, e, hp));
        b.push(box("Pied côté (48 mm)", x, y + e, 0, e, 48, hp));
      });
      const hz = hp - 90;
      b.push(box("Ceinture longue", ins + 70, ins, hz, L - 2 * ins - 140, e, 90));
      b.push(box("Ceinture longue", ins + 70, P - ins - e, hz, L - 2 * ins - 140, e, 90));
      b.push(box("Ceinture courte", ins, ins + 70, hz, e, P - 2 * ins - 140, 90));
      b.push(box("Ceinture courte", L - ins - e, ins + 70, hz, e, P - 2 * ins - 140, 90));
      lattes(P - 2 * ins - 2 * e, 145, 5).forEach((s) => b.push(box("Tablette basse", ins + 70, ins + e + s.pos, 80, L - 2 * ins - 140, s.w, e)));
      return b;
    },
    split(b) { // la tablette basse est faite de lattes
      return b;
    },
    quinc: (p) => [["Vis 4×40 (plateau, ceinture)", 40], ["Vis 4×30 (pieds contrecollés)", 16], ["Colle à bois D2/D3", 1], ["Patins feutre", 4]],
    etapes: (p) => [
      "Débiter toutes les pièces selon la liste, chanfreiner légèrement les arêtes (1 mm).",
      "Pieds : coller et visser la pièce « côté » (48 mm) sur la pièce « face » (70 mm) pour former un L de 70 × 70. Laisser prendre la colle.",
      "Assembler la ceinture : visser les ceintures longues sur les pieds (2 vis par about, pré-percer Ø3), puis les ceintures courtes. Vérifier l'équerrage en mesurant les diagonales.",
      "Tablette basse : poser 2 tasseaux-supports à 80 mm du sol à l'intérieur des pieds, ou visser les lattes directement sur des taquets.",
      `Plateau : poser les lattes avec 4 mm de jeu (cales), débord régulier, visser 2 vis par latte et par ceinture (vis noyées de 1 mm).`,
      "Ponçage final, dépoussiérage, finition intérieure.",
    ],
  };

  GEN.banc = {
    titre: "Banc de jardin", cat: "Jardin", ext: true,
    resume: "Assise en planches sur deux (ou trois) piétements, longeron central anti-vrillage.",
    params: [
      { id: "L", label: "Longueur", min: 600, max: 2000, def: 1200 },
      { id: "P", label: "Profondeur d'assise", min: 250, max: 450, def: 350 },
      { id: "H", label: "Hauteur d'assise", min: 380, max: 500, def: 450 },
    ],
    build(p) {
      const b = [], { L, P, H } = p, e = 22, hp = H - e;
      const segs = segments(L);
      const sup = [70];
      segs.forEach((s, i) => { if (i > 0) sup.push(R(s.pos)); });
      sup.push(L - 70 - e);
      const supports = [...new Set(sup)].sort((a, c) => a - c);
      lattes(P, 145, 5).forEach((s) => segs.forEach((g) => b.push(box("Assise", g.pos, s.pos, hp, g.len, s.w, e))));
      supports.forEach((x, i) => {
        const nm = i === 0 || i === supports.length - 1 ? "Piétement" : "Piétement central";
        b.push(box(nm + " – montant", x, 10, 0, e, 100, hp));
        b.push(box(nm + " – montant", x, P - 110, 0, e, 100, hp));
        b.push(box(nm + " – traverse haute", x + e, 0, hp - 100, e, P, 100));
        b.push(box(nm + " – traverse basse", x + e, 0, 60, e, P, 100));
      });
      for (let i = 0; i < supports.length - 1; i++)
        b.push(box("Longeron", supports[i] + 2 * e, P / 2 - 11, 200, supports[i + 1] - supports[i] - 2 * e, e, 100));
      return b;
    },
    quinc: (p) => [["Vis inox A2 5×50", 60], ["Colle polyuréthane extérieure D4", 1], ["Patins / cales anti-humidité", 4]],
    etapes: (p) => [
      "Débiter les pièces. Arrondir les arêtes de l'assise (rabot ou ponceuse, rayon 3 mm) : confort et moins d'échardes.",
      "Piétements : visser les traverses haute et basse sur les deux montants (2 vis par croisement, pré-percer), contrôler l'équerre.",
      "Relier les piétements par le longeron central (vissé dans les traverses basses), le banc doit tenir seul debout.",
      "Poser les lattes d'assise avec 5 mm de jeu, joints de lattes toujours sur un piétement, 2 vis inox par latte et par piétement.",
      "Ponçage 80 → 120, dépoussiérage, saturateur extérieur 2 couches (dessous des pieds compris).",
    ],
  };

  GEN.bac_potager = {
    titre: "Carré potager / bac surélevé", cat: "Jardin", ext: true,
    resume: "Parois en planches de 145 empilées sur poteaux d'angle. Joints sur poteaux intermédiaires pour les grandes longueurs.",
    params: [
      { id: "L", label: "Longueur", min: 600, max: 2400, def: 1200 },
      { id: "l", label: "Largeur", min: 400, max: 1200, def: 800 },
      { id: "rangs", label: "Nombre de rangs de planches (×145 mm)", min: 1, max: 6, def: 3, step: 1, unit: "" },
    ],
    build(p) {
      const b = [], { L, l, rangs } = p, e = 22, H = rangs * 145;
      const sL = segments(L), sl = segments(l - 2 * e);
      for (let r = 0; r < rangs; r++) {
        const z = r * 145;
        sL.forEach((s) => { b.push(box("Paroi longue", s.pos, 0, z, s.len, e, 145)); b.push(box("Paroi longue", s.pos, l - e, z, s.len, e, 145)); });
        sl.forEach((s) => { b.push(box("Paroi courte", 0, e + s.pos, z, e, s.len, 145)); b.push(box("Paroi courte", L - e, e + s.pos, z, e, s.len, 145)); });
      }
      const posts = [[e, e], [L - e - 45, e], [e, l - e - 45], [L - e - 45, l - e - 45]];
      sL.forEach((s, i) => { if (i > 0) { posts.push([s.pos - 22, e]); posts.push([s.pos - 22, l - e - 45]); } });
      sl.forEach((s, i) => { if (i > 0) { posts.push([e, e + s.pos - 22]); posts.push([L - e - 45, e + s.pos - 22]); } });
      posts.forEach(([x, y]) => b.push(box("Poteau d'angle", x, y, 0, 45, 45, H + 100, "autre", "Tasseau 45×45 classe 4 (autoclave)")));
      return b;
    },
    autresFourn: (p) => [["Géotextile / film à excroissances (intérieur des parois)", `${R((2 * (p.L + p.l) * p.rangs * 145) / 1e6 * 10) / 10} m²`], ["Grillage anti-taupes (fond)", `${R(p.L * p.l / 1e5) / 10} m²`]],
    quinc: (p) => [["Vis inox A2 5×50", p.rangs * 16 + 16], ["Agrafes inox (géotextile)", 50]],
    etapes: (p) => [
      "Ne garder que des planches marquées HT (jamais MB). Pas de produit de traitement sur les faces intérieures.",
      "Débiter les planches et les poteaux (100 mm plus longs que la hauteur pour les ancrer dans le sol).",
      "Monter les deux grands côtés à plat : visser les planches sur les poteaux, rang par rang, le premier rang à 100 mm du bout des poteaux.",
      "Relever, visser les petits côtés sur les poteaux, contrôler les diagonales.",
      "Doubler l'intérieur des parois de géotextile ou de film à excroissances (agrafes inox) : le bois dure 2 à 3 fois plus longtemps.",
      "Poser le grillage anti-taupes au fond, installer sur sol nivelé, enfoncer les poteaux de 100 mm, remplir.",
    ],
  };

  GEN.etagere = {
    titre: "Étagère murale / bibliothèque", cat: "Maison", ext: false,
    resume: "Deux joues en planches verticales, tablettes en lattes, deux traverses arrière anti-déformation.",
    params: [
      { id: "L", label: "Largeur", min: 400, max: 1180, def: 800 },
      { id: "H", label: "Hauteur", min: 500, max: 1180, def: 1100 },
      { id: "P", label: "Profondeur", min: 100, max: 300, def: 250 },
      { id: "n", label: "Nombre de tablettes", min: 2, max: 7, def: 4, step: 1, unit: "" },
    ],
    build(p) {
      const b = [], { L, H, P, n } = p, e = 22;
      lattes(P, 145, 0).forEach((s) => { b.push(box("Joue", 0, s.pos, 0, e, s.w, H)); b.push(box("Joue", L - e, s.pos, 0, e, s.w, H)); });
      for (let i = 0; i < n; i++) {
        const z = i === n - 1 ? H - e : R(60 + i * ((H - 60 - e) / (n - 1)));
        lattes(P - e, 145, 3).forEach((s) => b.push(box("Tablette", e, s.pos, z, L - 2 * e, s.w, e)));
      }
      b.push(box("Traverse arrière", e, P - e, H - 140, L - 2 * e, e, 100));
      b.push(box("Traverse arrière", e, P - e, 100, L - 2 * e, e, 100));
      return b;
    },
    quinc: (p) => [["Vis 4×50", p.n * 8 + 8], ["Taquets bois ou tasseaux 22×22 sous tablettes", p.n * 2], ["Fixations murales adaptées au mur + 2 équerres", 2]],
    etapes: (p) => [
      "Débiter, poncer les faces visibles en 80 → 120 → 180 avant montage (plus facile à plat).",
      "Joues : si la profondeur demande 2 planches, les assembler par 2 traverses intérieures cachées sous les tablettes.",
      "Tracer l'emplacement des tablettes sur les deux joues ensemble (serrées l'une contre l'autre) : les tablettes seront de niveau.",
      "Visser les tablettes à travers les joues (2 vis par latte, pré-percer Ø3, fraiser), en commençant par le haut et le bas.",
      "Visser les deux traverses arrière : elles rigidifient et servent à fixer l'étagère au mur.",
      "Finition intérieure, puis fixation au mur obligatoire (anti-basculement).",
    ],
  };

  GEN.compost = {
    titre: "Composteur à palettes", cat: "Jardin", ext: true,
    resume: "Palettes entières debout liées par des tasseaux, façade en lattes amovibles glissées dans des coulisses.",
    params: [{ id: "n", label: "Nombre de bacs", min: 1, max: 3, def: 2, step: 1, unit: "" }],
    build(p) {
      const b = [], n = p.n, W = 1200, Hh = 800, t = 144;
      const pal = (nom, x, y, dx, dy) => b.push(box(nom, x, y, 0, dx, dy, Hh, "palette"));
      for (let i = 0; i <= n; i++) pal("Palette (séparation)", i * (W + t), 0, t, W);
      for (let i = 0; i < n; i++) pal("Palette (fond)", t + i * (W + t), W - t, W, t);
      for (let i = 0; i < n; i++) {
        const x0 = t + i * (W + t);
        b.push(box("Coulisse", x0, 0, 0, 22, 45, Hh, "autre", "Tasseau 45×45"));
        b.push(box("Coulisse", x0 + W - 22, 0, 0, 22, 45, Hh, "autre", "Tasseau 45×45"));
        for (let k = 0; k < 6; k++) b.push(box("Latte de façade", x0 + 15, 22, 10 + k * 125, W - 30, e22(), 100));
      }
      return b;
      function e22() { return 22; }
    },
    palettes: (p) => 2 * p.n + 1,
    quinc: (p) => [["Vis inox 6×80 (liaison palettes)", (2 * p.n + 1) * 6], ["Feuillard perforé ou équerres", p.n * 4]],
    etapes: (p) => [
      "Choisir des palettes HT en bon état, toutes de même hauteur.",
      "Poser la palette du fond et une séparation, les lier dans l'angle par 3 vis 6×80 dans les dés (pré-percer).",
      "Ajouter les bacs suivants (fond + séparation), puis la dernière séparation.",
      "Visser les coulisses de façade (tasseaux 45×45 refendus) sur l'avant des séparations, en laissant 25 mm de passage.",
      "Glisser les lattes de façade (1 180 mm) au fur et à mesure du remplissage.",
      "Pas de traitement : le compost doit rester sain. Remplacer les lattes au besoin.",
    ],
  };

  GEN.lit = {
    titre: "Lit / sommier en palettes", cat: "Maison", ext: false,
    resume: "Palettes entières en 1 ou 2 couches. Le calcul choisit l'orientation qui demande le moins de palettes.",
    params: [
      { id: "Lm", label: "Longueur du matelas", min: 1900, max: 2000, def: 2000 },
      { id: "lm", label: "Largeur du matelas", min: 800, max: 2000, def: 1600 },
      { id: "c", label: "Couches de palettes", min: 1, max: 2, def: 1, step: 1, unit: "" },
    ],
    layout(p) {
      const A = { nx: Math.ceil(p.lm / 1200), ny: Math.ceil(p.Lm / 800), px: 1200, py: 800 };
      const B = { nx: Math.ceil(p.lm / 800), ny: Math.ceil(p.Lm / 1200), px: 800, py: 1200 };
      return A.nx * A.ny <= B.nx * B.ny ? A : B;
    },
    build(p) {
      const b = [], o = this.layout(p);
      for (let c = 0; c < p.c; c++)
        for (let i = 0; i < o.nx; i++)
          for (let j = 0; j < o.ny; j++) b.push(box("Palette", i * o.px, j * o.py, c * 144, o.px, o.py, 144, "palette"));
      return b;
    },
    palettes(p) { const o = this.layout(p); return o.nx * o.ny * p.c; },
    note(p) { const o = this.layout(p); return `Plateforme ${o.nx * o.px} × ${o.ny * o.py} mm pour un matelas ${p.lm} × ${p.Lm} : débord ${o.nx * o.px - p.lm} mm en largeur, ${o.ny * o.py - p.Lm} mm en longueur.`; },
    autresFourn: (p) => [["Feutre ou mousse sous les palettes (protège le sol)", "selon surface"], ["Optionnel : panneau OSB 12 mm sur le dessus (répartit le poids du matelas)", "1 panneau"]],
    quinc: (p) => [["Vis 6×100 ou tiges + équerres (liaison palettes)", 8 * p.c]],
    etapes: (p) => [
      "Palettes HT, sèches, sans tache d'huile ni moisissure. Brosser, poncer le dessus (80 → 120) et les chants visibles.",
      "Traiter si besoin contre les insectes (produit sans solvant), laisser sécher une semaine.",
      "Disposer la couche du bas selon le schéma, solidariser les palettes entre elles (vis dans les dés ou équerres).",
      "Pour 2 couches : superposer en croisant les joints, visser la couche haute dans la basse.",
      "Poser un panneau OSB ou un sommier à lattes si le matelas est souple ; aérer : laisser un vide sous le matelas.",
    ],
  };

  GEN.salon = {
    titre: "Canapé / salon de jardin en palettes", cat: "Jardin", ext: true,
    resume: "Assise de 2 palettes empilées par module, dossier en demi-palette sciée.",
    params: [{ id: "m", label: "Nombre de modules (1 module = 1 200 mm)", min: 1, max: 4, def: 2, step: 1, unit: "" }],
    build(p) {
      const b = [];
      for (let i = 0; i < p.m; i++) {
        b.push(box("Palette d'assise", i * 1200, 0, 0, 1200, 800, 144, "palette"));
        b.push(box("Palette d'assise", i * 1200, 0, 144, 1200, 800, 144, "palette"));
        b.push(box("Demi-palette dossier", i * 1200, 800 - 144, 288, 1200, 144, 420, "palette"));
        b.push(box("Tasseau de dossier", i * 1200 + 100, 800, 0, 45, 45, 700, "autre", "Tasseau 45×45 classe 4"));
        b.push(box("Tasseau de dossier", i * 1200 + 1055, 800, 0, 45, 45, 700, "autre", "Tasseau 45×45 classe 4"));
      }
      return b;
    },
    palettes: (p) => p.m * 2 + Math.ceil(p.m / 2),
    autresFourn: (p) => [["Coussins d'assise 1200 × 800", `${p.m}`], ["Coussins de dossier", `${p.m * 2}`], ["Roulettes Ø80 à frein (option)", `${p.m * 4}`]],
    quinc: (p) => [["Vis inox 6×100", p.m * 12], ["Équerres inox 60 mm", p.m * 4]],
    etapes: (p) => [
      "Scier les palettes de dossier en deux dans la longueur, en conservant une rangée de dés de chaque côté (scie sabre ou scie circulaire, régler la profondeur).",
      "Poncer toutes les faces en contact avec le corps (80 → 120), arrondir les arêtes.",
      "Empiler les palettes d'assise, les solidariser par vis 6×100 dans les dés.",
      "Fixer le dossier à l'arrière : vis dans les dés + deux tasseaux verticaux de renfort vissés sur l'assise et le dossier.",
      "Assembler les modules entre eux (vis ou équerres), saturateur 2 couches, coussins.",
    ],
  };

  GEN.tete_lit = {
    titre: "Tête de lit", cat: "Maison", ext: false,
    resume: "Lames horizontales sur montants verticaux, fixée au mur ou au cadre du lit.",
    params: [
      { id: "L", label: "Largeur", min: 900, max: 2000, def: 1700 },
      { id: "H", label: "Hauteur", min: 500, max: 1180, def: 1000 },
    ],
    build(p) {
      const b = [], { L, H } = p, e = 22, segs = segments(L);
      const xs = new Set([60, L - 160]);
      segs.forEach((s, i) => { if (i > 0) xs.add(R(s.pos) - 50); });
      for (let x = 60 + 500; x < L - 300; x += 500) xs.add(R(x));
      [...xs].forEach((x) => b.push(box("Montant", x, e, 0, 100, e, H)));
      lattes(H - 200, 145, 5).forEach((s) => segs.forEach((g) => b.push(box("Lame", g.pos, 0, 200 + s.pos, g.len, e, s.w))));
      return b;
    },
    quinc: (p) => [["Vis 4×40", 60], ["Fixations murales + chevilles", 4]],
    etapes: (p) => [
      "Trier les planches par teinte pour un joli mélange, poncer les faces vues (80 → 180).",
      "Poser les montants à plat, parallèles, à l'écartement du plan.",
      "Visser les lames de bas en haut avec cales de 5 mm, joints des lames décalés d'un rang à l'autre et toujours sur un montant.",
      "Finition intérieure (huile dure ou cire), fixer au mur par les montants.",
    ],
  };

  GEN.table_jardin = {
    titre: "Table de jardin", cat: "Jardin", ext: true,
    resume: "Plateau en lattes sur traverses, pieds en bois de 70×70 (hors palette), ceinture en planches.",
    params: [
      { id: "L", label: "Longueur", min: 800, max: 2000, def: 1400 },
      { id: "l", label: "Largeur", min: 600, max: 1000, def: 800 },
      { id: "H", label: "Hauteur", min: 700, max: 780, def: 750 },
    ],
    build(p) {
      const b = [], { L, l, H } = p, e = 22, hp = H - e, ins = 60, segs = segments(L);
      lattes(l, 145, 6).forEach((s) => segs.forEach((g) => b.push(box("Plateau", g.pos, s.pos, hp, g.len, s.w, e))));
      const xs = new Set([ins + 70, L - ins - 70 - e]);
      segs.forEach((s, i) => { if (i > 0) xs.add(R(s.pos) - 11); });
      [...xs].forEach((x) => b.push(box("Traverse sous plateau", x, ins, hp - 100, e, l - 2 * ins, 100)));
      const px = piedsX(L, ins, 70);
      px.forEach((x) => [ins, l - ins - 70].forEach((y) => b.push(box("Pied", x, y, 0, 70, 70, hp, "autre", "Bois 70×70 (douglas/mélèze) ou 3 planches contrecollées"))));
      for (let i = 0; i < px.length - 1; i++) {
        const x0 = px[i] + 70, len = px[i + 1] - x0;
        b.push(box("Ceinture longue", x0, ins, hp - 100, len, e, 100));
        b.push(box("Ceinture longue", x0, l - ins - e, hp - 100, len, e, 100));
      }
      return b;
    },
    quinc: (p) => [["Vis inox A2 5×50", 80], ["Boulons TRCC M8×100 + écrous (pieds/ceinture)", 8]],
    etapes: (p) => [
      "Débiter, arrondir les arêtes du plateau.",
      "Ceinture : boulonner les ceintures longues sur les pieds (TRCC M8, 2 par pied), vérifier diagonales et aplomb.",
      "Visser les traverses sous plateau entre les ceintures ; une traverse sous chaque joint de lattes.",
      "Poser les lattes de plateau (jeu 6 mm pour l'eau), 2 vis inox par latte et par traverse.",
      "Ponçage 80 → 120, saturateur ou huile de lin extérieure, 2 couches, bouts des pieds compris.",
    ],
  };

  GEN.coffre = {
    titre: "Coffre de rangement / malle", cat: "Maison", ext: false,
    resume: "Parois en planches empilées sur tasseaux d'angle, fond en lattes, couvercle à barres.",
    params: [
      { id: "L", label: "Longueur", min: 400, max: 1160, def: 800 },
      { id: "P", label: "Profondeur", min: 300, max: 600, def: 400 },
      { id: "rangs", label: "Rangs de planches (×145 mm)", min: 2, max: 5, def: 3, step: 1, unit: "" },
    ],
    build(p) {
      const b = [], { L, P, rangs } = p, e = 22, H = rangs * 145;
      for (let r = 0; r < rangs; r++) {
        const z = r * 145;
        b.push(box("Paroi longue", 0, 0, z, L, e, 145)); b.push(box("Paroi longue", 0, P - e, z, L, e, 145));
        b.push(box("Paroi courte", 0, e, z, e, P - 2 * e, 145)); b.push(box("Paroi courte", L - e, e, z, e, P - 2 * e, 145));
      }
      [[e, e], [L - e - 45, e], [e, P - e - 45], [L - e - 45, P - e - 45]].forEach(([x, y]) => b.push(box("Tasseau d'angle", x, y, e, 45, 45, H - e, "autre", "Tasseau 45×45")));
      lattes(P - 2 * e, 145, 3).forEach((s) => b.push(box("Fond", e, e + s.pos, 0, L - 2 * e, s.w, e)));
      lattes(P + 10, 145, 2).forEach((s) => b.push(box("Couvercle", -10, s.pos - 5, H, L + 20, s.w, e)));
      b.push(box("Barre de couvercle", 80, 20, H - e, 100, P - 40, e)); b.push(box("Barre de couvercle", L - 180, 20, H - e, 100, P - 40, e));
      return b;
    },
    quinc: (p) => [["Vis 4×40", 60], ["Charnières 60 mm", 2], ["Compas de couvercle (sécurité enfants)", 1], ["Poignées", 2]],
    etapes: (p) => [
      "Débiter, poncer les faces vues.",
      "Monter les deux grandes faces à plat : visser les planches sur les tasseaux d'angle (tasseaux en retrait de 22 mm en bas pour le fond).",
      "Relier par les petites faces, contrôler les diagonales.",
      "Fond : lattes posées sur les tasseaux et vissées par-dessous les parois.",
      "Couvercle : lattes vissées sur deux barres placées pour entrer à l'intérieur du coffre (il ne glisse pas).",
      "Charnières + compas de couvercle (évite qu'il retombe), poignées, finition.",
    ],
  };

  GEN.range_buches = {
    titre: "Range-bûches", cat: "Jardin", ext: true,
    resume: "Deux échelles de côté, plancher surélevé à claire-voie, dos ajouré et toit en lattes.",
    params: [
      { id: "L", label: "Longueur", min: 600, max: 1080, def: 1000 },
      { id: "H", label: "Hauteur", min: 600, max: 1180, def: 1100 },
      { id: "P", label: "Profondeur", min: 300, max: 600, def: 400 },
    ],
    build(p) {
      const b = [], { L, H, P } = p, e = 22;
      [0, L - e].forEach((x) => {
        b.push(box("Montant", x, 0, 0, e, 100, H)); b.push(box("Montant", x, P - 100, 0, e, 100, H));
        for (let z = 100; z < H - 60; z += 250) b.push(box("Barreau de côté", x === 0 ? e : x - e, 0, z, e, P, 100));
      });
      b.push(box("Support de plancher", e * 2, 0, 80, L - 4 * e, e, 100)); b.push(box("Support de plancher", e * 2, P - e, 80, L - 4 * e, e, 100));
      lattes(P - 2 * e, 100, 25).forEach((s) => b.push(box("Plancher", 2 * e, e + s.pos, 180, L - 4 * e, s.w, e)));
      for (let z = 300; z < H - 150; z += 300) b.push(box("Latte de dos", 2 * e, P - e, z, L - 4 * e, e, 100));
      lattes(P + 100, 145, 3).forEach((s) => b.push(box("Toit", -50, s.pos - 50, H, L + 100, s.w, e)));
      return b;
    },
    quinc: (p) => [["Vis inox A2 5×50", 70], ["Cales / plots béton sous les montants", 4]],
    etapes: (p) => [
      "Débiter. Les bûches pèsent lourd : choisir les planches les plus saines pour les montants.",
      "Assembler les deux échelles de côté (montants + barreaux), visser, équerrer.",
      "Relier par les supports de plancher, puis visser les lattes de plancher (jeu 25 mm : le bois doit respirer).",
      "Visser les lattes de dos, puis le toit avec 30 mm de débord tout autour.",
      "Poser sur plots (jamais directement sur la terre), saturateur extérieur.",
    ],
  };

  GEN.etabli = {
    titre: "Établi d'atelier", cat: "Atelier", ext: false,
    resume: "Plateau double épaisseur (44 mm) en planches croisées, pieds 70×70, ceinture et étagère basse.",
    params: [
      { id: "L", label: "Longueur", min: 1000, max: 2000, def: 1500 },
      { id: "P", label: "Profondeur", min: 500, max: 800, def: 600 },
      { id: "H", label: "Hauteur", min: 750, max: 1000, def: 900 },
    ],
    build(p) {
      const b = [], { L, P, H } = p, e = 22, hp = H - 2 * e, ins = 40;
      const segs = segments(L);
      lattes(P, 145, 0).forEach((s) => segs.forEach((g) => b.push(box("Plateau couche basse", g.pos, s.pos, hp, g.len, s.w, e))));
      const segs2 = segments(L - 300).map((s) => ({ pos: s.pos + 150, len: s.len }));
      const s2 = [{ pos: 0, len: 150 }].concat(segs2).concat([{ pos: L - 150, len: 150 }]);
      lattes(P, 145, 0).forEach((s) => s2.forEach((g) => b.push(box("Plateau couche haute (joints décalés)", g.pos, s.pos, hp + e, g.len, s.w, e))));
      const px = piedsX(L, ins, 70);
      px.forEach((x) => [ins, P - ins - 70].forEach((y) => b.push(box("Pied", x, y, 0, 70, 70, hp, "autre", "Bois 70×70 ou 3 planches contrecollées"))));
      for (let i = 0; i < px.length - 1; i++) {
        const x0 = px[i] + 70, len = px[i + 1] - x0;
        b.push(box("Ceinture", x0, ins, hp - 145, len, e, 145)); b.push(box("Ceinture", x0, P - ins - e, hp - 145, len, e, 145));
        b.push(box("Rail d'étagère", x0, ins, 150, len, e, 100)); b.push(box("Rail d'étagère", x0, P - ins - e, 150, len, e, 100));
      }
      px.forEach((x) => b.push(box("Ceinture courte", x + 24, ins + 70, hp - 145, e, P - 2 * ins - 140, 145)));
      lattes(P - 2 * ins - 2 * e, 145, 5).forEach((s) => segments(L - 2 * ins - 140).forEach((g) => b.push(box("Étagère basse", ins + 70 + g.pos, ins + e + s.pos, 250, g.len, s.w, e))));
      return b;
    },
    quinc: (p) => [["Vis 5×50 (plateau)", 120], ["Boulons TRCC M10×120 (pieds/ceinture)", 8], ["Colle à bois D3", 1]],
    etapes: (p) => [
      "Raboter ou poncer les planches du plateau pour qu'elles aient toutes la même épaisseur.",
      "Ceinture : boulonner les 4 ceintures sur les pieds (TRCC M10), contrôler diagonales et niveau.",
      "Rails d'étagère à 150 mm du sol, puis lattes d'étagère.",
      "Plateau couche basse vissée sur la ceinture ; couche haute collée + vissée par-dessous, joints décalés de 150 mm.",
      "Dresser le plateau au rabot ou à la ponceuse à bande, finition huile dure (protège des taches de colle).",
    ],
  };

  GEN.tabouret = {
    titre: "Tabouret / marchepied", cat: "Atelier", ext: false,
    resume: "Pieds en L contrecollés, ceinture haute et barreaux bas, assise en lattes.",
    params: [
      { id: "H", label: "Hauteur", min: 300, max: 650, def: 450 },
      { id: "C", label: "Côté de l'assise", min: 250, max: 400, def: 330 },
    ],
    build(p) {
      const b = [], { H, C } = p, e = 22, hp = H - e;
      lattes(C, 145, 4).forEach((s) => b.push(box("Assise", 0, s.pos, hp, C, s.w, e)));
      const ins = 15, w = 70;
      [[ins, ins], [C - ins - w, ins], [ins, C - ins - w], [C - ins - w, C - ins - w]].forEach(([x, y]) => {
        b.push(box("Pied face (70 mm)", x, y, 0, w, e, hp)); b.push(box("Pied côté (48 mm)", x, y + e, 0, e, 48, hp));
      });
      b.push(box("Ceinture", ins + w, ins, hp - 70, C - 2 * ins - 2 * w, e, 70)); b.push(box("Ceinture", ins + w, C - ins - e, hp - 70, C - 2 * ins - 2 * w, e, 70));
      b.push(box("Ceinture", ins, ins + w, hp - 70, e, C - 2 * ins - 2 * w, 70)); b.push(box("Ceinture", C - ins - e, ins + w, hp - 70, e, C - 2 * ins - 2 * w, 70));
      b.push(box("Barreau bas", ins + w, ins, 120, C - 2 * ins - 2 * w, e, 50)); b.push(box("Barreau bas", ins + w, C - ins - e, 120, C - 2 * ins - 2 * w, e, 50));
      return b;
    },
    quinc: (p) => [["Vis 4×40", 30], ["Colle à bois", 1]],
    etapes: (p) => [
      "Coller-visser chaque pied en L (pièces 70 et 48 mm).",
      "Visser les ceintures hautes puis les barreaux bas, l'ensemble doit être d'équerre et ne pas boiter (poser sur une surface plane).",
      "Visser l'assise par-dessus, arrondir les arêtes, poncer, finition.",
    ],
  };

  // ---------- liste de débit ----------
  function dims(bx) {
    const d = [bx.dx, bx.dy, bx.dz].map(R).sort((a, c) => c - a);
    return { L: d[0], l: d[1], e: d[2] };
  }
  function debit(boxes) {
    const map = new Map();
    boxes.forEach((bx) => {
      const d = dims(bx);
      const key = [bx.nom, bx.mat, d.L, d.l, d.e, bx.autre].join("|");
      if (!map.has(key)) map.set(key, { nom: bx.nom, mat: bx.mat, autre: bx.autre, ...d, q: 0 });
      map.get(key).q++;
    });
    return [...map.values()].sort((a, c) => (a.mat > c.mat ? 1 : a.mat < c.mat ? -1 : c.L - a.L));
  }

  // ---------- plan de découpe ----------
  function plan(parts) {
    const pieces = [];
    parts.filter((p) => p.mat === "planche").forEach((p) => {
      for (let i = 0; i < p.q; i++) pieces.push({ nom: p.nom, L: p.L, W: p.l });
    });
    pieces.sort((a, c) => c.L - a.L || c.W - a.W);
    const bad = pieces.filter((p) => p.W > 145 || p.L > STOCK.P145.L);
    if (bad.length) return { erreur: "Pièce trop grande pour une planche de palette : " + bad.map((b) => `${b.nom} ${b.L}×${b.W}`).join(", ") };
    if (!pieces.length) return { palettes: 0, bins: [] };
    for (let N = 1; N < 200; N++) {
      const avail = { P145: 4 * N, P100: 4 * N, T145: 3 * N };
      const bins = [];
      let ok = true;
      for (const pc of pieces) {
        const types = [];
        if (pc.L <= STOCK.T145.L) types.push("T145");
        if (pc.W <= 100) types.push("P100");
        types.push("P145");
        let best = null;
        for (const bn of bins) {
          if (!types.includes(bn.type)) continue;
          const rest = bn.rest - pc.L - (bn.items.length ? KERF : 0);
          if (rest >= 0 && (!best || rest < best.r)) best = { bn, r: rest };
        }
        if (best) { best.bn.items.push(pc); best.bn.rest = best.r; continue; }
        const t = types.find((t) => avail[t] > 0);
        if (!t) { ok = false; break; }
        avail[t]--;
        bins.push({ type: t, rest: STOCK[t].L - pc.L, items: [pc] });
      }
      if (ok) return { palettes: N, bins };
    }
    return { erreur: "Trop de pièces" };
  }

  function calc(id, params) {
    const g = GEN[id];
    const p = {};
    g.params.forEach((d) => { let v = Number(params && params[d.id] != null ? params[d.id] : d.def); if (isNaN(v)) v = d.def; p[d.id] = Math.min(d.max, Math.max(d.min, v)); });
    const boxes = g.build(p);
    const parts = debit(boxes);
    const cp = plan(parts);
    const palEntieres = g.palettes ? g.palettes(p) : 0;
    const autres = parts.filter((x) => x.mat === "autre");
    const totalPal = palEntieres + (cp.palettes || 0);
    const bb = bounds(boxes);
    return { id, g, p, boxes, parts, cp, palEntieres, autres, totalPal, bb, note: g.note ? g.note(p) : "" };
  }

  function bounds(boxes) {
    const b = { x0: 1e9, y0: 1e9, z0: 1e9, x1: -1e9, y1: -1e9, z1: -1e9 };
    boxes.forEach((s) => {
      if (tl(s)) { corners(s).forEach(([x, y, z]) => { b.x0 = Math.min(b.x0, x); b.y0 = Math.min(b.y0, y); b.z0 = Math.min(b.z0, z); b.x1 = Math.max(b.x1, x); b.y1 = Math.max(b.y1, y); b.z1 = Math.max(b.z1, z); }); return; }
      b.x0 = Math.min(b.x0, s.x); b.y0 = Math.min(b.y0, s.y); b.z0 = Math.min(b.z0, s.z);
      b.x1 = Math.max(b.x1, s.x + s.dx); b.y1 = Math.max(b.y1, s.y + s.dy); b.z1 = Math.max(b.z1, s.z + s.dz);
    });
    return b;
  }

  // ---------- dessins SVG ----------
  const COL = { planche: ["#e8cfa6", "#d4b47f", "#c39c62"], autre: ["#b9d0a8", "#9fbb8c", "#86a473"], palette: ["#ddc49a", "#c9ab7b", "#b39260"], bois: ["#ead2a8", "#d6b683", "#c29d66"], metal: ["#b8c0c8", "#9aa3ad", "#7d8790"], panneau: ["#e6d2b0", "#d3bb93", "#bea276"], resine: ["#9ed8e6", "#7cc3d6", "#5aaec4"] };
  // ordre de dessin correct (algorithme du peintre par séparation d'axes + tri topologique)
  function isoOrder(bx, pr) {
    const n = bx.length, key = (a) => a.x + a.dx / 2 + a.y + a.dy / 2 + (a.z + a.dz / 2) * 0.9;
    const sb = bx.map((b) => { const ps = [[b.x, b.y, b.z], [b.x + b.dx, b.y + b.dy, b.z + b.dz], [b.x + b.dx, b.y, b.z], [b.x, b.y + b.dy, b.z], [b.x, b.y, b.z + b.dz], [b.x + b.dx, b.y + b.dy, b.z], [b.x + b.dx, b.y, b.z + b.dz], [b.x, b.y + b.dy, b.z + b.dz]].map((q) => pr(...q)); const xs = ps.map((q) => q[0]), ys = ps.map((q) => q[1]); return [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]; });
    const after = bx.map(() => []), indeg = new Array(n).fill(0), E = 0.01;
    if (n > 400) return bx.slice().sort((a, b) => key(a) - key(b));
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
      const A = sb[i], B = sb[j]; if (A[1] <= B[0] + E || B[1] <= A[0] + E || A[3] <= B[2] + E || B[3] <= A[2] + E) continue;
      const a = bx[i], b = bx[j];
      const aB = a.x + a.dx <= b.x + E || a.y + a.dy <= b.y + E || a.z + a.dz <= b.z + E;
      const bB = b.x + b.dx <= a.x + E || b.y + b.dy <= a.y + E || b.z + b.dz <= a.z + E;
      let o;
      if (aB && !bB) o = -1; else if (bB && !aB) o = 1; else if (aB && bB) continue; else o = key(a) < key(b) ? -1 : 1;
      if (o < 0) { after[i].push(j); indeg[j]++; } else { after[j].push(i); indeg[i]++; }
    }
    const out = [], done = new Array(n).fill(false);
    let ready = []; for (let i = 0; i < n; i++) if (!indeg[i]) ready.push(i);
    while (out.length < n) {
      if (!ready.length) { let m = -1; for (let i = 0; i < n; i++) if (!done[i] && (m < 0 || indeg[i] < indeg[m] || (indeg[i] === indeg[m] && key(bx[i]) < key(bx[m])))) m = i; ready.push(m); }
      ready.sort((p, q) => key(bx[p]) - key(bx[q]));
      const i = ready.shift(); if (done[i]) continue; done[i] = true; out.push(bx[i]);
      after[i].forEach((j) => { if (--indeg[j] === 0 && !done[j]) ready.push(j); });
    }
    return out;
  }
  // pièce inclinée (visuel) : b.tilt = { a: degrés, ax: "x"|"y"|"z", o: [x,y,z] pivot (défaut : centre du bas) }
  function corners(b) {
    const X0 = b.x, X1 = b.x + b.dx, Y0 = b.y, Y1 = b.y + b.dy, Z0 = b.z, Z1 = b.z + b.dz;
    const P = [[X0, Y0, Z0], [X1, Y0, Z0], [X1, Y1, Z0], [X0, Y1, Z0], [X0, Y0, Z1], [X1, Y0, Z1], [X1, Y1, Z1], [X0, Y1, Z1]];
    const ts = Array.isArray(b.tilt) ? b.tilt : [b.tilt]; let Q = P;
    ts.forEach((t) => { if (!t || !t.a) return; const o = t.o || [b.x + b.dx / 2, b.y + b.dy / 2, b.z], a = t.a * Math.PI / 180, c = Math.cos(a), sn = Math.sin(a);
      Q = Q.map(([x, y, z]) => { let u = x - o[0], v = y - o[1], w = z - o[2];
        if (t.ax === "x") { const v2 = v * c - w * sn, w2 = v * sn + w * c; v = v2; w = w2; }
        else if (t.ax === "y") { const u2 = u * c + w * sn, w2 = -u * sn + w * c; u = u2; w = w2; }
        else { const u2 = u * c - v * sn, v2 = u * sn + v * c; u = u2; v = v2; }
        return [u + o[0], v + o[1], w + o[2]]; }); });
    return Q;
  }
  const tl = (b) => !!(b.tilt && (Array.isArray(b.tilt) ? b.tilt.some((t) => t && t.a) : b.tilt.a));
  const FACES = [[4, 5, 6, 7], [0, 3, 2, 1], [3, 7, 6, 2], [0, 1, 5, 4], [1, 2, 6, 5], [0, 4, 7, 3]];
  function iso(boxes, W, H) {
    W = W || 520; H = H || 360;
    const c = Math.cos(Math.PI / 6), s = Math.sin(Math.PI / 6);
    const pr = (x, y, z) => [(x - y) * c, (x + y) * s - z];
    let pts = [];
    boxes.forEach((b) => (tl(b) ? corners(b) : [[b.x, b.y, b.z], [b.x + b.dx, b.y + b.dy, b.z + b.dz], [b.x + b.dx, b.y, b.z], [b.x, b.y + b.dy, b.z], [b.x, b.y, b.z + b.dz]]).forEach((q) => pts.push(pr(...q))));
    const xs = pts.map((q) => q[0]), ys = pts.map((q) => q[1]);
    const mx = Math.min(...xs), Mx = Math.max(...xs), my = Math.min(...ys), My = Math.max(...ys);
    const k = Math.min((W - 30) / (Mx - mx), (H - 30) / (My - my));
    const T = (q) => [((q[0] - mx) * k + 15).toFixed(1), ((q[1] - my) * k + 15).toFixed(1)].join(",");
    const order = isoOrder(boxes.filter((b) => !(b.hl === "hide" || (b.cache && !b.hl))), pr);
    let o = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" class="iso">`;
    order.forEach((b) => {
      if (b.hl === "hide" || (b.cache && !b.hl)) return;
      const [top, fr, rt] = b.hl === "old" ? ["#efebe5", "#e3ded6", "#d8d2c8"] : b.hl === "new" ? ["#f7b955", "#e8963a", "#cf7a22"] : (COL[b.mat] || COL.planche);
      const X0 = b.x, X1 = b.x + b.dx, Y0 = b.y, Y1 = b.y + b.dy, Z0 = b.z, Z1 = b.z + b.dz;
      const f = (arr, col) => `<polygon points="${arr.map((q) => T(pr(...q))).join(" ")}" fill="${col}" stroke="#5a4326" stroke-width="0.6" stroke-linejoin="round"/>`;
      if (tl(b)) { const P = corners(b), cols = [top, top, fr, fr, rt, rt];
        // faces visibles : normale vers l'observateur (x+, y+, z+) ; tri par profondeur
        FACES.map((fc, i) => { const q = fc.map((j) => P[j]), n = (() => { const a = q[1].map((v, k) => v - q[0][k]), bb = q[3].map((v, k) => v - q[0][k]); return [a[1] * bb[2] - a[2] * bb[1], a[2] * bb[0] - a[0] * bb[2], a[0] * bb[1] - a[1] * bb[0]]; })(); return { q, i, vis: n[0] + n[1] + n[2] * 1.15 > 0, d: q.reduce((acc, v) => acc + v[0] + v[1] + v[2], 0) }; })
          .filter((F) => F.vis).sort((a2, b2) => a2.d - b2.d).forEach((F) => { o += f(F.q, cols[F.i]); }); return; }
      o += f([[X0, Y0, Z1], [X1, Y0, Z1], [X1, Y1, Z1], [X0, Y1, Z1]], top);
      o += f([[X0, Y1, Z0], [X1, Y1, Z0], [X1, Y1, Z1], [X0, Y1, Z1]], fr);
      o += f([[X1, Y0, Z0], [X1, Y1, Z0], [X1, Y1, Z1], [X1, Y0, Z1]], rt);
    });
    return o + "</svg>";
  }

  // ---------- rendu « objet fini » : faces éclairées en dégradé, arêtes adoucies, ombre au sol (vignettes du catalogue, en-tête des fiches) ----------
  // ce n'est pas une photo : un rendu calculé du modèle, avec les cotes réglées ; opt.grain : veinage du bois (grandes images seulement)
  let RID = 0;
  const hexRGB = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const nuance = (h, f) => "#" + hexRGB(h).map((v) => Math.max(0, Math.min(255, Math.round(f >= 1 ? v + (255 - v) * (f - 1) : v * f))).toString(16).padStart(2, "0")).join("");
  function rendu(boxes, W, H, opt) {
    W = W || 520; H = H || 360; opt = opt || {};
    const id = "rd" + (++RID) + Math.floor(Math.random() * 1e4).toString(36);
    const c = Math.cos(Math.PI / 6), s = Math.sin(Math.PI / 6), pr = (x, y, z) => [(x - y) * c, (x + y) * s - z];
    const vis = boxes.filter((b) => !(b.hl === "hide" || (b.cache && !b.hl))); if (!vis.length) return iso(boxes, W, H);
    let x0 = Infinity, y0 = Infinity, z0 = Infinity, x1 = -Infinity, y1 = -Infinity, z1 = -Infinity; const pts = [];
    vis.forEach((b) => (tl(b) ? corners(b) : [[b.x, b.y, b.z], [b.x + b.dx, b.y + b.dy, b.z + b.dz], [b.x + b.dx, b.y, b.z], [b.x, b.y + b.dy, b.z], [b.x, b.y, b.z + b.dz], [b.x + b.dx, b.y + b.dy, b.z], [b.x + b.dx, b.y, b.z + b.dz], [b.x, b.y + b.dy, b.z + b.dz]]).forEach((q) => {
      x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); z0 = Math.min(z0, q[2]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]); z1 = Math.max(z1, q[2]); pts.push(pr(...q)); }));
    // ombre : empreinte au sol élargie de 12 %
    const ex = (x1 - x0) * 0.07 + 12, ey = (y1 - y0) * 0.07 + 12, omb = [[x0 - ex, y0 - ey], [x1 + ex, y0 - ey], [x1 + ex, y1 + ey], [x0 - ex, y1 + ey]].map(([x, y]) => pr(x, y, z0));
    omb.forEach((q) => pts.push(q));
    const xs = pts.map((q) => q[0]), ys = pts.map((q) => q[1]), mx = Math.min(...xs), Mx = Math.max(...xs), my = Math.min(...ys), My = Math.max(...ys);
    const m = opt.marge != null ? opt.marge : 6, k = Math.min((W - 2 * m) / (Mx - mx || 1), (H - 2 * m) / (My - my || 1));
    const dx = (W - (Mx - mx) * k) / 2, dy = (H - (My - my) * k) / 2;
    const T = (q) => [((q[0] - mx) * k + dx).toFixed(1), ((q[1] - my) * k + dy).toFixed(1)].join(",");
    const order = isoOrder(vis, pr);
    // dégradés par matière et par orientation de face (dessus, devant, côté)
    const mats = {}; let defs = "";
    const grad = (mat, cols) => { if (mats[mat]) return mats[mat]; const n = Object.keys(mats).length, g = { t: id + "t" + n, f: id + "f" + n, r: id + "r" + n }; mats[mat] = g;
      const [ct, cf, cr] = cols, met = mat === "metal";
      defs += `<linearGradient id="${g.t}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${nuance(ct, 1.16)}"/><stop offset="1" stop-color="${nuance(ct, 0.97)}"/></linearGradient>`;
      defs += `<linearGradient id="${g.f}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${nuance(cf, 1.06)}"/>${met ? `<stop offset=".45" stop-color="${nuance(cf, 1.22)}"/>` : ""}<stop offset="1" stop-color="${nuance(cf, 0.86)}"/></linearGradient>`;
      defs += `<linearGradient id="${g.r}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${nuance(cr, 0.98)}"/>${met ? `<stop offset=".5" stop-color="${nuance(cr, 1.12)}"/>` : ""}<stop offset="1" stop-color="${nuance(cr, 0.76)}"/></linearGradient>`;
      return g; };
    let corps = "";
    order.forEach((b) => {
      const mat = b.hl === "old" ? "_old" : b.hl === "new" ? "_new" : (COL[b.mat] ? b.mat : "planche");
      const cols = b.hl === "old" ? ["#efebe5", "#e3ded6", "#d8d2c8"] : b.hl === "new" ? ["#f7b955", "#e8963a", "#cf7a22"] : COL[mat];
      const g = grad(mat, cols), tr = mat === "resine" ? ' fill-opacity=".86"' : "", arete = nuance(cols[2], 0.55);
      const f = (arr, gid) => `<polygon points="${arr.map((q) => T(pr(...q))).join(" ")}" fill="url(#${gid})"${tr} stroke="${arete}" stroke-opacity=".55" stroke-width="0.5" stroke-linejoin="round"/>`;
      if (tl(b)) { const P = corners(b), gs = [g.t, g.t, g.f, g.f, g.r, g.r];
        FACES.map((fc, i) => { const q = fc.map((j) => P[j]), n = (() => { const a = q[1].map((v, kk) => v - q[0][kk]), bb = q[3].map((v, kk) => v - q[0][kk]); return [a[1] * bb[2] - a[2] * bb[1], a[2] * bb[0] - a[0] * bb[2], a[0] * bb[1] - a[1] * bb[0]]; })(); return { q, i, vis: n[0] + n[1] + n[2] * 1.15 > 0, d: q.reduce((acc, v) => acc + v[0] + v[1] + v[2], 0) }; })
          .filter((F) => F.vis).sort((a2, b2) => a2.d - b2.d).forEach((F) => { corps += f(F.q, gs[F.i]); }); return; }
      const X0 = b.x, X1 = b.x + b.dx, Y0 = b.y, Y1 = b.y + b.dy, Z0 = b.z, Z1 = b.z + b.dz;
      corps += f([[X0, Y0, Z1], [X1, Y0, Z1], [X1, Y1, Z1], [X0, Y1, Z1]], g.t);
      corps += f([[X0, Y1, Z0], [X1, Y1, Z0], [X1, Y1, Z1], [X0, Y1, Z1]], g.f);
      corps += f([[X1, Y0, Z0], [X1, Y1, Z0], [X1, Y1, Z1], [X1, Y0, Z1]], g.r);
    });
    defs += `<radialGradient id="${id}o" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#3b2a14" stop-opacity=".34"/><stop offset=".6" stop-color="#3b2a14" stop-opacity=".14"/><stop offset="1" stop-color="#3b2a14" stop-opacity="0"/></radialGradient>`;
    if (opt.fond) defs += `<radialGradient id="${id}b" cx=".5" cy=".42" r=".75"><stop offset="0" stop-color="#fffdf8"/><stop offset="1" stop-color="#ece3d3"/></radialGradient>`;
    if (opt.grain) defs += `<filter id="${id}v" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.006 0.09" numOctaves="2" seed="7" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 0.36  0 0 0 0 0.22  0 0 0 0 0.09  1.1 0 0 0 -0.52" result="g"/><feComposite in="g" in2="SourceGraphic" operator="in" result="gi"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="gi"/></feMerge></filter>`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" class="iso rendu"><defs>${defs}</defs>${opt.fond ? `<rect width="${W}" height="${H}" rx="10" fill="url(#${id}b)"/>` : ""}<polygon points="${omb.map(T).join(" ")}" fill="url(#${id}o)"/><g${opt.grain ? ` filter="url(#${id}v)"` : ""}>${corps}</g></svg>`;
  }

  function hull(P) { const p = P.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), lo = [], up = []; p.forEach((q) => { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }); p.slice().reverse().forEach((q) => { while (up.length > 1 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }); return lo.slice(0, -1).concat(up.slice(0, -1)); }
  function ortho(boxes, view, W, H, bb) {
    W = W || 340; H = H || 240;
    const ax = { face: ["x", "z", "y"], cote: ["y", "z", "x"], dessus: ["x", "y", "z"] }[view];
    const [u, v, w] = ax;
    const lo = (b, a) => b[a], hi = (b, a) => b[a] + b["d" + a];
    const u0 = bb[u + "0"], u1 = bb[u + "1"], v0 = bb[v + "0"], v1 = bb[v + "1"];
    const pad = 34;
    const k = Math.min((W - 2 * pad) / (u1 - u0), (H - 2 * pad) / (v1 - v0));
    const X = (a) => pad + (a - u0) * k;
    const Y = (a) => view === "dessus" ? pad + (a - v0) * k : H - pad - (a - v0) * k;
    // ordre : du plus loin au plus proche
    const far = (b) => (view === "face" ? -(b.y + b.dy) : view === "cote" ? (b.x) : (b.z));
    const order = boxes.filter((b) => !b.noview).sort((a, b) => (view === "face" ? -(a.y) + (b.y) : view === "cote" ? (a.x) - (b.x) : a.z - b.z));
    let o = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" class="ortho">`;
    o += `<defs><marker id="m${view}" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,2 L10,5 L0,8z" fill="#8a3b12"/></marker></defs>`;
    order.forEach((b) => {
      const col = (COL[b.mat] || COL.planche)[1];
      if (tl(b)) { const pts = corners(b).map((q) => [X(q[{ x: 0, y: 1, z: 2 }[u]]), Y(q[{ x: 0, y: 1, z: 2 }[v]])]), h = hull(pts); o += `<polygon points="${h.map((q) => q[0].toFixed(1) + "," + q[1].toFixed(1)).join(" ")}" fill="${col}" fill-opacity="0.85" stroke="#5a4326" stroke-width="0.6"/>`; return; }
      const x0 = X(lo(b, u)), x1 = X(hi(b, u));
      const ya = Y(lo(b, v)), yb = Y(hi(b, v));
      o += `<rect x="${Math.min(x0, x1).toFixed(1)}" y="${Math.min(ya, yb).toFixed(1)}" width="${Math.abs(x1 - x0).toFixed(1)}" height="${Math.abs(yb - ya).toFixed(1)}" fill="${col}" fill-opacity="0.85" stroke="#5a4326" stroke-width="0.6"/>`;
    });
    // cotes hors tout
    const du = R(u1 - u0), dv = R(v1 - v0);
    const yy = view === "dessus" ? H - 12 : H - 12;
    o += `<line x1="${X(u0)}" y1="${yy}" x2="${X(u1)}" y2="${yy}" stroke="#8a3b12" stroke-width="0.8" marker-start="url(#m${view})" marker-end="url(#m${view})"/>`;
    o += `<text x="${(X(u0) + X(u1)) / 2}" y="${yy - 3}" font-size="10" text-anchor="middle" fill="#8a3b12">${du}</text>`;
    const xx = W - 12;
    o += `<line x1="${xx}" y1="${Y(v0)}" x2="${xx}" y2="${Y(v1)}" stroke="#8a3b12" stroke-width="0.8" marker-start="url(#m${view})" marker-end="url(#m${view})"/>`;
    o += `<text x="${xx - 4}" y="${(Y(v0) + Y(v1)) / 2}" font-size="10" text-anchor="middle" fill="#8a3b12" transform="rotate(-90 ${xx - 4} ${(Y(v0) + Y(v1)) / 2})">${dv}</text>`;
    o += `<text x="6" y="12" font-size="10" font-weight="bold" fill="#5a3a1a">${{ face: "Vue de face", cote: "Vue de côté", dessus: "Vue de dessus" }[view]}</text>`;
    return o + "</svg>";
  }

  const PAL = ["#f4d03f", "#85c1e9", "#f1948a", "#82e0aa", "#d7bde2", "#f8c471", "#aed6f1", "#f5b7b1", "#a3e4d7", "#fad7a0"];
  function decoupe(cp, W) {
    W = W || 680;
    if (cp.erreur) return `<p class="err">${cp.erreur}</p>`;
    if (!cp.bins.length) return "<p>Aucune planche à débiter (meuble en palettes entières).</p>";
    const noms = [...new Set(cp.bins.flatMap((b) => b.items.map((i) => i.nom)))];
    const colOf = (n) => PAL[noms.indexOf(n) % PAL.length];
    const rowH = 26, k = (W - 150) / 1200;
    const bins = cp.bins.slice().sort((a, b) => (a.type > b.type ? 1 : -1));
    let o = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${bins.length * rowH + 40}" class="cut">`;
    bins.forEach((bn, i) => {
      const y = 10 + i * rowH, st = STOCK[bn.type];
      o += `<text x="4" y="${y + 15}" font-size="9" fill="#333">${i + 1}. ${bn.type === "T145" ? "Trav. 800×145" : bn.type === "P145" ? "Planche 1200×145" : "Planche 1200×100"}</text>`;
      o += `<rect x="140" y="${y}" width="${(st.L + 20) * k}" height="20" fill="#f3ede3" stroke="#999" stroke-width="0.5"/>`;
      let x = 140 + 10 * k;
      bn.items.forEach((it) => {
        o += `<rect x="${x.toFixed(1)}" y="${y + 1}" width="${(it.L * k).toFixed(1)}" height="18" fill="${colOf(it.nom)}" stroke="#555" stroke-width="0.5"><title>${it.nom} ${it.L}×${it.W}</title></rect>`;
        if (it.L * k > 34) o += `<text x="${(x + it.L * k / 2).toFixed(1)}" y="${y + 13}" font-size="8.5" text-anchor="middle" fill="#222">${it.L}${it.W < st.W ? "×" + it.W : ""}</text>`;
        x += (it.L + KERF) * k;
      });
      o += `<rect x="${x.toFixed(1)}" y="${y + 1}" width="${Math.max(0, (bn.rest) * k).toFixed(1)}" height="18" fill="url(#hatch)" opacity="0.4"/>`;
    });
    const ly = bins.length * rowH + 22;
    let lx = 140;
    noms.forEach((n) => { o += `<rect x="${lx}" y="${ly - 8}" width="10" height="10" fill="${colOf(n)}" stroke="#555" stroke-width="0.4"/><text x="${lx + 13}" y="${ly + 1}" font-size="8.5">${n}</text>`; lx += 18 + n.length * 4.6; });
    o += `<defs><pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="6" stroke="#999" stroke-width="2"/></pattern></defs>`;
    return o + "</svg>";
  }

  const FINITION = {
    ext: [
      "Ponçage : 80 pour enlever le gris et les échardes, puis 120. Arrondir toutes les arêtes (rayon 2–3 mm).",
      "Dépoussiérer (brosse + chiffon légèrement humide), laisser sécher 24 h.",
      "Saturateur bois extérieur (incolore ou teinté) ou huile de lin + térébenthine : 2 couches, la seconde le lendemain. Insister sur les bouts (bois de fil) et le dessous des pieds.",
      "Pas de vernis en extérieur : il s'écaille. Entretien : 1 couche par an.",
      "Pieds sur patins, cales ou plots : le bois ne doit jamais tremper dans l'eau.",
    ],
    int: [
      "Ponçage : 80 → 120 → 180 (240 pour un plateau de table). Arrondir les arêtes (1–2 mm).",
      "Dépoussiérer, puis passer un chiffon humide pour relever les fibres, laisser sécher, reponcer en 180.",
      "Finition au choix : huile dure / huile-cire (aspect naturel, réparable), vernis acrylique mat (plateaux, résistant), cire d'abeille (déco).",
      "2 couches minimum, égrener au papier 240 ou à la laine d'acier 0000 entre les couches.",
    ],
  };
  const PREPA = [
    "Choisir des palettes marquées HT (traitement thermique) ou EPAL récentes. Refuser les MB (bromure de méthyle), les palettes tachées (huile, produits chimiques), moisies ou colorées.",
    "Démonter : scie sabre (lame métal) entre les planches et les dés, ou pied-de-biche + marteau en soulevant progressivement. Retirer ou chasser tous les clous (chasse-clou), contrôler au détecteur/aimant avant de raboter ou scier.",
    "Brosser, laver au savon noir si besoin, laisser sécher 1 à 2 semaines à l'abri (humidité < 15 %).",
    "Délarder les bouts abîmés (10 mm à chaque bout), raboter ou poncer en 60/80 pour mettre les planches à la même épaisseur.",
  ];

  G.PALETTE = { isoOrder, GEN, calc, iso, rendu, ortho, decoupe, STOCK, FINITION, PREPA, plan, debit, KERF, DES_PAR_PALETTE, bounds, lattes, segments, box, corners };
})(window);
