/* Déco : panneaux ajourés à motifs, reliefs, mosaïques, silhouettes, lettres… avec gabarits 2D (SVG en mm). */
(function (G) {
  "use strict";
  const C = G.COMMERCE, GEN = C.GEN, { K, pBois, pPan, DIM, NB, BOIS_INT, BOIS_ALL, lattes, R, box, note } = Object.assign({ box: C.lib.box }, C.lib);
  const add = (id, d) => { if (!GEN[id]) GEN[id] = Object.assign({ noFix: true }, d); };
  const rnd = (seed) => { let a = seed >>> 0; return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  const f1 = (v) => (Math.round(v * 10) / 10).toString();
  const svgMM = (W, H, body, title) => `<svg xmlns="http://www.w3.org/2000/svg" width="${f1(W)}mm" height="${f1(H)}mm" viewBox="0 0 ${f1(W)} ${f1(H)}" font-family="Helvetica, Arial, sans-serif">${title ? `<title>${title}</title>` : ""}${body}</svg>`;
  const outline = (W, H, r) => `<rect x="0" y="0" width="${f1(W)}" height="${f1(H)}" rx="${r || 0}" fill="#f3e7d3" stroke="#000" stroke-width="0.5"/>`;
  const CUT = 'fill="#fff" stroke="#c0392b" stroke-width="0.4"';

  // ---------- générateur de motifs ajourés ----------
  const MOTIFS = [["cercles", "Cercles"], ["hexagones", "Nid d'abeille"], ["losanges", "Moucharabieh (losanges)"], ["vagues", "Vagues"], ["feuilles", "Feuilles"], ["onde", "Onde sonore (barres)"], ["soleil", "Soleil (rayons)"], ["triangles", "Triangles"]];
  function motif(type, W, H, m, s, pont, seed) {
    const x0 = m, y0 = m, w = W - 2 * m, h = H - 2 * m, out = [], rr = rnd(seed || 7);
    const step = s + pont, nx = Math.max(1, Math.floor((w + pont) / step)), ny = Math.max(1, Math.floor((h + pont) / step));
    const ox = x0 + (w - (nx * step - pont)) / 2, oy = y0 + (h - (ny * step - pont)) / 2;
    if (type === "cercles") for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) out.push(`<circle cx="${f1(ox + i * step + s / 2)}" cy="${f1(oy + j * step + s / 2)}" r="${f1(s / 2)}" ${CUT}/>`);
    if (type === "hexagones") { const r = s / 2, dx = Math.sqrt(3) * r + pont, dy = 1.5 * r + pont * 0.87; for (let j = 0; y0 + r + j * dy <= y0 + h - r + 0.1; j++) for (let i = 0; x0 + r + i * dx + (j % 2 ? dx / 2 : 0) <= x0 + w - r + 0.1; i++) { const cx = x0 + r + i * dx + (j % 2 ? dx / 2 : 0), cy = y0 + r + j * dy; out.push(`<polygon points="${[0, 1, 2, 3, 4, 5].map((k) => { const a = Math.PI / 3 * k + Math.PI / 6; return f1(cx + r * Math.cos(a)) + "," + f1(cy + r * Math.sin(a)); }).join(" ")}" ${CUT}/>`); } }
    if (type === "losanges") for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const cx = ox + i * step + s / 2, cy = oy + j * step + s / 2; out.push(`<polygon points="${f1(cx)},${f1(cy - s / 2)} ${f1(cx + s / 2)},${f1(cy)} ${f1(cx)},${f1(cy + s / 2)} ${f1(cx - s / 2)},${f1(cy)}" ${CUT}/>`); }
    if (type === "triangles") for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const x = ox + i * step, y = oy + j * step, up = (i + j) % 2; out.push(`<polygon points="${up ? `${f1(x)},${f1(y + s)} ${f1(x + s / 2)},${f1(y)} ${f1(x + s)},${f1(y + s)}` : `${f1(x)},${f1(y)} ${f1(x + s)},${f1(y)} ${f1(x + s / 2)},${f1(y + s)}`}" ${CUT}/>`); }
    if (type === "vagues") { const amp = s * 0.35, th = Math.max(8, s * 0.3), per = s * 2.2; for (let yy = y0 + amp + th / 2; yy <= y0 + h - amp - th / 2; yy += th + pont + amp) { let d = ""; const n = Math.ceil(w / 4); for (let k = 0; k <= n; k++) { const x = x0 + k * w / n; d += (k ? "L" : "M") + f1(x) + "," + f1(yy + amp * Math.sin(2 * Math.PI * (x - x0) / per) - th / 2); } for (let k = n; k >= 0; k--) { const x = x0 + k * w / n; d += "L" + f1(x) + "," + f1(yy + amp * Math.sin(2 * Math.PI * (x - x0) / per) + th / 2); } out.push(`<path d="${d}Z" ${CUT}/>`); } }
    if (type === "feuilles") for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const cx = ox + i * step + s / 2, cy = oy + j * step + s / 2, a = (i + j) % 2 ? 45 : -45, rx = s / 2, ry = s / 5; out.push(`<path d="M${f1(cx - rx)},${f1(cy)} Q${f1(cx)},${f1(cy - 2 * ry)} ${f1(cx + rx)},${f1(cy)} Q${f1(cx)},${f1(cy + 2 * ry)} ${f1(cx - rx)},${f1(cy)}Z" transform="rotate(${a} ${f1(cx)} ${f1(cy)})" ${CUT}/>`); }
    if (type === "onde") { const bw = Math.max(6, s * 0.35); for (let x = x0; x + bw <= x0 + w; x += bw + pont) { const t = (x - x0) / w, hh = h * (0.15 + 0.85 * Math.abs(Math.sin(t * Math.PI * 3.3 + 0.6) * (0.55 + 0.45 * rr()))); out.push(`<rect x="${f1(x)}" y="${f1(y0 + (h - hh) / 2)}" width="${f1(bw)}" height="${f1(hh)}" rx="${f1(bw / 2)}" ${CUT}/>`); } }
    if (type === "soleil") { const cx = x0 + w / 2, cy = y0 + h, n = Math.max(6, Math.round(Math.PI * Math.min(w / 2, h) / (s * 0.6 + pont))), r0 = Math.min(w / 2, h) * 0.25, r1 = Math.min(w / 2, h) * 0.95; out.push(`<path d="M${f1(cx - r0 * 0.8)},${f1(cy)} A${f1(r0 * 0.8)},${f1(r0 * 0.8)} 0 0 1 ${f1(cx + r0 * 0.8)},${f1(cy)}Z" ${CUT}/>`); for (let k = 0; k < n; k++) { const a1 = Math.PI + (k + 0.15) * Math.PI / n, a2 = Math.PI + (k + 0.85) * Math.PI / n, pts = [[r0, a1], [r1, a1], [r1, a2], [r0, a2]].map(([r, a]) => f1(cx + r * Math.cos(a)) + "," + f1(cy + r * Math.sin(a))); out.push(`<polygon points="${pts.join(" ")}" ${CUT}/>`); } }
    return out;
  }
  const pMotif = (def) => ({ id: "motif", label: "Motif", type: "select", options: MOTIFS, def: def || "hexagones" });

  // ---------- 1. panneau décoratif ajouré ----------
  add("panneau_ajoure", {
    titre: "Panneau décoratif ajouré (tête de lit, claustra, cache-radiateur)", cat: "Déco", mots: "deco decoration panneau ajoure decoupe motif tete de lit claustra separation cache radiateur moucharabieh cnc laser art",
    resume: "Panneau en contreplaqué ou MDF découpé d'un motif (nid d'abeille, vagues, feuilles, moucharabieh, onde sonore, soleil…). Gabarit 1:1 et fichier SVG pour CNC / laser.",
    params: [DIM("L", "Largeur", 300, 2400, 1600), DIM("H", "Hauteur", 200, 1220, 600), pMotif("hexagones"), DIM("s", "Taille du motif", 20, 300, 80), DIM("pont", "Bois entre deux découpes (mini 2× l'épaisseur)", 8, 60, 20), DIM("m", "Marge pleine autour", 20, 200, 60), NB("seed", "Variante (aléatoire)", 1, 99, 7), pPan("CP18"), pBois("pin", BOIS_INT)],
    build(p) { const k = K(p); k.pa("Panneau ajouré", 0, 0, 0, p.L, k.pe, p.H); k.ta("Tasseau de fixation (dos)", 60, k.pe, p.H - 150, p.L - 120, 20, 45); return k.b; },
    plan2d(p) { const cuts = motif(p.motif, p.L, p.H, p.m, p.s, p.pont, p.seed); if (p.pont < 2 * ((p.panneau === "lames") ? 22 : Number(p.ep) || 18) * 0.5) note("Bois entre les découpes très fin : risque de casse (vise au moins l'épaisseur du panneau)."); return { svg: svgMM(p.L, p.H, outline(p.L, p.H) + cuts.join("")), n: cuts.length, cell: p.s + p.pont }; },
    montage: () => [["Découpe du motif", ["Panneau ajouré"]], ["Tasseau de fixation", ["Tasseau de fixation (dos)"]]],
    quinc: () => [["Vis 4×30 (tasseau)", 6], ["Fixation murale / tête de lit : vis + chevilles", 4], ["Mèche Forstner (cercles) ou mèche Ø10 (trous de départ scie sauteuse)", 1]],
    etapes: (p) => ["Imprimer le gabarit (PDF, échelle 1 : un motif à taille réelle) ou envoyer le fichier SVG à un fablab / une CNC / une découpe laser (souvent le plus simple pour les motifs fins).", "À la main : coller ou reporter le gabarit, percer un trou de départ Ø10 dans chaque découpe, découper à la scie sauteuse (lame fine pour bois, vitesse moyenne) ; cercles : mèche Forstner ou scie cloche.", "Astuce : faire un gabarit d'un motif en contreplaqué 5 mm et suivre ses bords à la défonceuse avec une bague de copiage : tous les motifs sont identiques.", `Garder au moins ${p.pont} mm de bois entre deux découpes et ${p.m} mm de bord plein : sinon le panneau devient fragile.`, "Poncer les chants des découpes (papier roulé sur un crayon / lime), peindre ou huiler. Effet lumineux : LED en ruban derrière."],
  });

  // ---------- 2. tête de lit / mur en lattes en relief ----------
  add("relief_lattes", {
    titre: "Tête de lit / mur en lattes en relief", cat: "Déco", mots: "deco tete de lit lattes relief vague tasseaux mur 3d parement bois art",
    resume: "Lattes verticales fixées sur des cales de profondeurs différentes : vague, escalier ou aléatoire. Effet sculptural en relief.",
    params: [DIM("L", "Largeur", 600, 2400, 1600), DIM("H", "Hauteur", 400, 1500, 900), DIM("wl", "Largeur des lattes", 20, 70, 40), DIM("jour", "Jour entre lattes", 0, 40, 10), DIM("pmax", "Relief maxi", 10, 120, 60),
      { id: "forme", label: "Forme du relief", type: "select", options: [["vague", "Vague"], ["escalier", "Escalier / pointe"], ["alea", "Aléatoire"], ["double", "Double vague"]], def: "vague" }, NB("seed", "Variante (aléatoire)", 1, 99, 3), pBois("pin", BOIS_ALL)],
    build(p) { const k = K(p), n = Math.floor((p.L + p.jour) / (p.wl + p.jour)), rr = rnd(p.seed);
      k.ta("Tasseau support", 0, 0, 80, p.L, 20, 45); k.ta("Tasseau support", 0, 0, p.H - 125, p.L, 20, 45);
      for (let i = 0; i < n; i++) { const t = n > 1 ? i / (n - 1) : 0, f = p.forme === "vague" ? (Math.sin(t * Math.PI * 2) + 1) / 2 : p.forme === "double" ? (Math.sin(t * Math.PI * 4) + 1) / 2 : p.forme === "escalier" ? 1 - Math.abs(2 * t - 1) : rr(), d = R(f * p.pmax / 10) * 10, x = i * (p.wl + p.jour);
        if (d > 0) { k.ta(`Cale ${d} mm`, x, 20, 80, p.wl, d, 45); k.ta(`Cale ${d} mm`, x, 20, p.H - 125, p.wl, d, 45); }
        k.pl("Latte", x, 20 + d, 0, p.wl, k.e, p.H); }
      return k.b; },
    montage: () => [["Tasseaux supports au mur", ["Tasseau support"]], ["Cales", []], ["Lattes", ["Latte"]]],
    quinc: (p) => [["Vis 4×50 + colle (lattes sur cales)", 4 * Math.max(4, Math.round((p.L || 1500) / ((p.wl || 40) + (p.jour || 10))))], ["Vis 6×80 + chevilles (tasseaux au mur)", 8]],
    etapes: (p) => [`Les lattes de ${p.wl} mm sont refendues dans des planches (voir le plan de découpe) ; les cales viennent des chutes, recoupées à leur profondeur (le débit regroupe les cales par profondeur).`, "Visser les 2 tasseaux supports au mur, bien de niveau.", "Coller-visser les cales sur les tasseaux, puis les lattes sur les cales, en commençant par le centre ; une cale de jour entre chaque latte.", "Teinter les lattes en 2 tons (alternés) renforce l'effet ; un ruban LED en haut rasant fait ressortir le relief."],
  });

  // ---------- 3. mosaïque de bois (blocs) ----------
  add("mosaique_bois", {
    titre: "Mosaïque murale en blocs de bois", cat: "Déco", mots: "deco mosaique bois blocs chutes relief mur tableau art",
    resume: "Tableau mural fait de blocs de chutes coupés à des épaisseurs différentes : effet « ville vue du ciel ». Idéal pour utiliser les chutes.",
    params: [DIM("L", "Largeur", 300, 1500, 600), DIM("H", "Hauteur", 300, 1200, 600), DIM("b", "Section des blocs", 25, 70, 45), DIM("pmin", "Épaisseur mini", 10, 60, 15), DIM("pmax", "Épaisseur maxi", 20, 120, 60), NB("seed", "Variante", 1, 99, 5), pPan("CP18"), pBois("pin", BOIS_ALL)],
    build(p) { const k = K(p), rr = rnd(p.seed), nx = Math.floor(p.L / p.b), ny = Math.floor(p.H / p.b); k.pa("Fond", 0, 0, 0, nx * p.b, k.pe, ny * p.b);
      for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const d = R((p.pmin + rr() * (p.pmax - p.pmin)) / 5) * 5; k.b.push(Object.assign(box(`Bloc ${d} mm`, i * p.b, k.pe, j * p.b, p.b - 1, d, p.b - 1, "bois"), { stock: p.b <= 50 ? k.m.TA : k.m.CA })); }
      return k.b; },
    montage: () => [["Fond", ["Fond"]], ["Blocs collés", []]],
    quinc: () => [["Colle à bois ou colle néoprène", 1], ["Attache de tableau", 2]],
    etapes: () => ["Tronçonner tasseaux et chutes en blocs (butée sur la scie à onglets pour chaque épaisseur ; le débit les regroupe par épaisseur).", "Poncer légèrement les faces, éventuellement teinter plusieurs tons ou brûler certaines faces (shou-sugi-ban léger au chalumeau).", "Coller les blocs sur le fond en suivant le dessin, sans jour ou avec 1 mm de jeu.", "Huile ou cire, attache au dos."],
  });

  // ---------- 4. silhouette découpée (porte-clés, déco murale) ----------
  const SIL = { maison: "Maison", montagnes: "Montagnes", nuage: "Nuage", coeur: "Cœur", arbre: "Arbre", chat: "Chat" };
  function silPath(f, W, H) {
    const P = (pts) => "M" + pts.map((q) => f1(q[0] * W) + "," + f1(q[1] * H)).join("L") + "Z";
    if (f === "maison") return P([[0, 1], [0, 0.45], [0.5, 0], [1, 0.45], [1, 1]]);
    if (f === "montagnes") return P([[0, 1], [0, 0.7], [0.22, 0.25], [0.38, 0.55], [0.6, 0], [0.82, 0.45], [1, 0.3], [1, 1]]);
    if (f === "arbre") return P([[0.42, 1], [0.42, 0.82], [0.05, 0.82], [0.28, 0.55], [0.12, 0.55], [0.35, 0.28], [0.22, 0.28], [0.5, 0], [0.78, 0.28], [0.65, 0.28], [0.88, 0.55], [0.72, 0.55], [0.95, 0.82], [0.58, 0.82], [0.58, 1]]);
    if (f === "chat") return P([[0.1, 1], [0.1, 0.35], [0.15, 0.05], [0.33, 0.25], [0.67, 0.25], [0.85, 0.05], [0.9, 0.35], [0.9, 1]]);
    if (f === "coeur") return `M${f1(W / 2)},${f1(H)} C${f1(-0.1 * W)},${f1(0.55 * H)} ${f1(0.1 * W)},${f1(-0.15 * H)} ${f1(W / 2)},${f1(0.25 * H)} C${f1(0.9 * W)},${f1(-0.15 * H)} ${f1(1.1 * W)},${f1(0.55 * H)} ${f1(W / 2)},${f1(H)}Z`;
    return `M${f1(0.15 * W)},${f1(H)} A${f1(0.15 * W)},${f1(0.15 * H)} 0 0 1 ${f1(0.15 * W)},${f1(0.7 * H)} A${f1(0.2 * W)},${f1(0.25 * H)} 0 0 1 ${f1(0.45 * W)},${f1(0.35 * H)} A${f1(0.25 * W)},${f1(0.3 * H)} 0 0 1 ${f1(0.85 * W)},${f1(0.55 * H)} A${f1(0.15 * W)},${f1(0.22 * H)} 0 0 1 ${f1(0.85 * W)},${f1(H)}Z`;
  }
  add("silhouette_murale", {
    titre: "Porte-clés / déco murale en silhouette", cat: "Déco", mots: "deco porte cles silhouette maison montagne nuage coeur arbre chat decoupe mural cadeau",
    resume: "Silhouette découpée (maison, montagnes, nuage, cœur, arbre, chat) avec crochets pour les clés, ou en simple déco. Gabarit 1:1.",
    params: [{ id: "forme", label: "Forme", type: "select", options: Object.keys(SIL).map((k2) => [k2, SIL[k2]]), def: "maison" }, DIM("L", "Largeur", 150, 800, 300), DIM("H", "Hauteur", 100, 600, 220), NB("nb", "Crochets", 0, 10, 4), pPan("CP18"), pBois("chene", BOIS_ALL)],
    build(p) { const k = K(p); k.pa("Silhouette découpée", 0, 0, 0, p.L, k.pe, p.H); for (let i = 0; i < p.nb; i++) k.b.push(Object.assign(box("Exemple : crochet", R(p.L / (p.nb + 1) * (i + 1) - 4), -30, 40, 8, 30, 8, "metal"), { deco: true })); return k.b; },
    plan2d(p) { return { svg: svgMM(p.L + 10, p.H + 10, `<path d="${silPath(p.forme, p.L, p.H)}" transform="translate(5 5)" fill="#f3e7d3" stroke="#000" stroke-width="0.5"/>` + Array.from({ length: p.nb }, (_, i) => `<circle cx="${f1(5 + p.L / (p.nb + 1) * (i + 1))}" cy="${f1(5 + p.H * 0.82)}" r="2" fill="none" stroke="#c0392b" stroke-width="0.4"/>`).join("")) }; },
    montage: () => [["Silhouette", ["Silhouette découpée"]]],
    quinc: (p) => [["Crochets / patères à visser", p.nb], ["Attaches murales (ou adhésif double face fort)", 2]],
    etapes: () => ["Imprimer le gabarit 1:1, le coller sur la planche (colle en bâton), découper à la scie sauteuse ou à chantourner.", "Poncer les chants, arrondir légèrement ; peinture, pyrogravure ou huile.", "Visser les crochets aux repères (pré-percer Ø2)."],
  });

  // ---------- 5. prénom / lettres découpées ----------
  add("lettres_bois", {
    titre: "Prénom / mot en lettres de bois", cat: "Déco", mots: "deco lettres prenom mot texte decoupe chambre enfant enseigne",
    resume: "Un mot ou un prénom découpé lettre par lettre (gabarit 1:1 imprimé dans la police de ton choix).",
    params: [{ id: "texte", label: "Texte", type: "text", def: "MAISON" }, DIM("H", "Hauteur des lettres", 50, 400, 150), { id: "police", label: "Style", type: "select", options: [["Arial Black, Arial, sans-serif", "Bâton épais"], ["Georgia, serif", "Avec empattements"], ["Comic Sans MS, cursive", "Arrondi / enfant"], ["Impact, sans-serif", "Condensé"]], def: "Arial Black, Arial, sans-serif" }, pPan("CP18"), pBois("pin", BOIS_ALL)],
    build(p) { const k = K(p), t = String(p.texte || "").slice(0, 20), w = R(p.H * 0.72); [...t].forEach((c, i) => { if (c.trim()) k.pa(`Lettre « ${c} »`, i * (w + 10), 0, 0, w, k.pe, p.H); }); return k.b; },
    plan2d(p) { const t = String(p.texte || "").slice(0, 20), W = Math.max(100, t.length * p.H * 0.75 + 20); return { svg: svgMM(W, p.H * 1.25, `<text x="10" y="${f1(p.H * 1.05)}" font-size="${p.H * 1.3}" font-family="${p.police}" font-weight="bold" fill="#f3e7d3" stroke="#000" stroke-width="0.5">${t.replace(/[<&>]/g, "")}</text>`) }; },
    montage: () => [["Lettres", []]],
    quinc: () => [["Colle ou petites pointes (si posées sur un support)", 1], ["Attaches murales / adhésif double face", 4]],
    etapes: () => ["Imprimer le gabarit 1:1 (PDF), coller sur le panneau, découper à la scie à chantourner (intérieurs des A, O, R : trou de départ).", "Poncer les chants, peindre ou huiler.", "Fixer au mur, ou coller sur une planche / un tasseau pour les poser."],
  });

  // ---------- 6. miroir soleil ----------
  add("miroir_soleil", {
    titre: "Miroir soleil en baguettes", cat: "Déco", mots: "deco miroir soleil rayons baguettes tourillons rotin boheme",
    resume: "Un miroir rond entouré de rayons en baguettes (tourillons, chutes) de longueurs alternées collés sur un disque.",
    params: [DIM("D", "Diamètre du miroir", 150, 400, 250), NB("n", "Nombre de rayons", 12, 72, 36), DIM("r1", "Rayons longs", 80, 350, 220), DIM("r2", "Rayons courts", 40, 250, 130), pPan("CP18"), pBois("pin", BOIS_ALL)],
    build(p) { const k = K(p), Dd = p.D + 60; k.pa("Disque support", 0, 0, 0, Dd, 12, Dd); for (let i = 0; i < p.n; i++) k.b.push(box(i % 2 ? "Rayon court (tourillon Ø10)" : "Rayon long (tourillon Ø10)", Dd + 20 + i * 14, 0, 0, 10, 10, i % 2 ? p.r2 + 40 : p.r1 + 40, "autre")); return k.b; },
    plan2d(p) { const R0 = p.D / 2 + 30, Rm = R0 + p.r1, S = 2 * Rm + 20, c = S / 2; let b = `<circle cx="${f1(c)}" cy="${f1(c)}" r="${f1(R0)}" fill="#f3e7d3" stroke="#000" stroke-width="0.5"/><circle cx="${f1(c)}" cy="${f1(c)}" r="${f1(p.D / 2)}" fill="#dfe9ef" stroke="#555" stroke-width="0.3"/>`; for (let i = 0; i < p.n; i++) { const a = 2 * Math.PI * i / p.n, r = i % 2 ? p.r2 : p.r1; b += `<line x1="${f1(c + (R0 - 40) * Math.cos(a))}" y1="${f1(c + (R0 - 40) * Math.sin(a))}" x2="${f1(c + (R0 + r) * Math.cos(a))}" y2="${f1(c + (R0 + r) * Math.sin(a))}" stroke="#8a5a2a" stroke-width="3"/>`; } return { svg: svgMM(S, S, b) }; },
    montage: () => [["Disque support", ["Disque support"]], ["Rayons", ["Rayon long (tourillon Ø10)", "Rayon court (tourillon Ø10)"]]],
    autresFourn: (p) => [["Miroir rond (miroiterie / magasin déco)", `Ø ${p.D} mm`], ["Tourillons Ø8–10 ou baguettes (rayons)", `${Math.ceil((p.n / 2 * (p.r1 + 40) + p.n / 2 * (p.r2 + 40)) / 1000)} m`]],
    quinc: () => [["Colle néoprène (miroir) + colle à bois (rayons)", 1], ["Attache murale renforcée", 1]],
    etapes: () => ["Découper le disque support (Ø miroir + 60) et tracer les rayons au rapporteur (gabarit 1:1 du PDF).", "Coller les rayons sur le disque (40 mm de recouvrement), en alternant long / court ; les bouts peuvent être peints ou teintés.", "Coller le miroir au centre (colle spéciale miroir), cache-colle en ficelle de jute.", "Attache murale solide au dos."],
  });

  // ---------- 7. lampe à lattes croisées ----------
  add("lampe_lattes", {
    titre: "Lampe à poser en lattes croisées", cat: "Déco", mots: "deco lampe luminaire lattes empilees bois lumiere chevet design",
    resume: "Tour de lattes empilées en croix (façon « cabane en rondins »), lumière LED à l'intérieur : jeu d'ombres garanti.",
    params: [DIM("C", "Côté", 100, 300, 160), DIM("H", "Hauteur", 150, 600, 300), DIM("s", "Section des lattes", 10, 30, 15), pBois("chene", BOIS_ALL)],
    build(p) { const k = K(p), n = Math.floor(p.H / p.s); k.pl("Socle", -10, -10, -k.e, p.C + 20, p.C + 20, k.e); for (let i = 0; i < n; i++) { const z = i * p.s; if (i % 2) { k.ta("Latte", 0, 0, z, p.C, p.s, p.s); k.ta("Latte", 0, p.C - p.s, z, p.C, p.s, p.s); } else { k.ta("Latte", 0, 0, z, p.s, p.C, p.s); k.ta("Latte", p.C - p.s, 0, z, p.s, p.C, p.s); } } return k.b; },
    montage: () => [["Socle", ["Socle"]], ["Lattes empilées et collées", ["Latte"]]],
    autresFourn: () => [["Kit douille E14 + câble avec interrupteur", 1], ["Ampoule LED filament (pas de chaleur)", 1]],
    quinc: () => [["Colle à bois", 1], ["Passe-câble / œillet", 1]],
    etapes: (p) => [`Refendre des baguettes de ${p.s} × ${p.s} mm et les tronçonner toutes à ${p.C} mm (butée : identiques).`, "Coller les lattes 2 par 2 en croix, en contrôlant l'équerre à chaque rang (ou décaler chaque rang de quelques degrés pour un effet torsadé).", "Percer le socle Ø10 pour le câble, fixer la douille au centre.", "LED uniquement (le bois ne doit pas chauffer) ; kit électrique complet du commerce."],
  });

  // ---------- 8. sapin de Noël en bois ----------
  add("sapin_bois", {
    titre: "Sapin de Noël en bois", cat: "Déco", mots: "deco noel sapin bois planches fete hiver",
    resume: "Planches de longueurs décroissantes sur un mât central, à poser ou suspendre ; réutilisable chaque année.",
    params: [DIM("H", "Hauteur", 400, 2000, 1200), DIM("L", "Largeur de la base", 200, 1000, 600), NB("n", "Étages", 4, 15, 8), pBois("pin", BOIS_ALL)],
    build(p) { const k = K(p), dz = (p.H - 150) / p.n; k.ta("Mât central", R(p.L / 2 - 22), 0, 0, 45, 45, p.H); k.pl("Pied", R(p.L / 2 - 150), -120, 0, 300, 300, k.e); for (let i = 0; i < p.n; i++) { const w = R(p.L * (1 - i / p.n)); k.pl("Branche", R(p.L / 2 - w / 2), 45, R(120 + i * dz), Math.max(60, w), k.e, Math.min(k.w, dz - 10)); } return k.b; },
    montage: () => [["Pied + mât", ["Pied", "Mât central"]], ["Branches", ["Branche"]]],
    quinc: (p) => [["Vis 4×40", p.n + 4], ["Guirlande LED, décorations", 1]],
    etapes: () => ["Couper les branches de plus en plus courtes (le débit donne chaque longueur), extrémités en pointe à 45° si on veut.", "Visser chaque branche sur le mât, centrée ; on peut les faire pivoter (une vis par branche) pour un effet spirale.", "Pied en croix ou planche lestée ; peinture, guirlande."],
  });

  // ---------- 9. pêle-mêle / cadre multivues ----------
  add("pele_mele", {
    titre: "Pêle-mêle photos (cadre à ficelles)", cat: "Déco", mots: "deco pele mele photos cadre ficelle pinces souvenirs",
    resume: "Grand cadre en bois avec ficelles tendues pour accrocher photos, cartes et dessins avec des pinces.",
    params: [DIM("L", "Largeur", 300, 1500, 700), DIM("H", "Hauteur", 300, 1200, 500), NB("n", "Ficelles", 2, 10, 4), pBois("pin", BOIS_ALL)],
    build(p) { const k = K(p), b2 = 45; k.ta("Montant", 0, 0, 0, b2, 20, p.H); k.ta("Montant", p.L - b2, 0, 0, b2, 20, p.H); k.ta("Traverse", b2, 0, 0, p.L - 2 * b2, 20, b2); k.ta("Traverse", b2, 0, p.H - b2, p.L - 2 * b2, 20, b2); for (let i = 1; i <= p.n; i++) k.b.push(Object.assign(box("Exemple : ficelle", b2, 8, R(b2 + i * (p.H - 2 * b2) / (p.n + 1)), p.L - 2 * b2, 2, 2, "autre"), { deco: true })); return k.b; },
    montage: () => [["Cadre", ["Montant", "Traverse"]]],
    autresFourn: (p) => [["Ficelle de jute / fil de fer fin", `${Math.ceil(p.n * p.L / 1000 + 1)} m`], ["Mini-pinces à linge en bois", p.n * 6]],
    quinc: (p) => [["Pitons / petits clous (ficelles)", p.n * 2], ["Colle + agrafes ondulées (angles)", 1]],
    etapes: () => ["Assembler le cadre (coupes d'onglet ou mi-bois), coller.", "Visser les pitons de chaque côté à intervalles réguliers, tendre les ficelles.", "Peindre ou blanchir à la cire, accrocher, pinces et photos."],
  });

  // ---------- 10. étagères hexagonales ----------
  add("etageres_hexa", {
    titre: "Étagères murales hexagonales (nid d'abeille)", cat: "Déco", mots: "deco etagere hexagone nid abeille geometrique murale",
    resume: "Modules hexagonaux assemblés en nid d'abeille : 6 côtés coupés à 30° par module. Gabarit et plan de pose.",
    params: [NB("n", "Nombre d'hexagones", 1, 9, 3), DIM("c", "Côté de l'hexagone (longueur extérieure)", 150, 400, 250), DIM("P", "Profondeur", 80, 200, 120), pBois("pin", BOIS_ALL)],
    build(p) { const k = K(p); for (let i = 0; i < p.n * 6; i++) k.b.push(Object.assign(box("Côté d'hexagone (coupes à 30°)", (i % 6) * (p.c + 10), Math.floor(i / 6) * (p.P + 10), 0, p.c, p.P, k.e, "bois"), { stock: k.m.PL })); return k.b; },
    plan2d(p) { const r = p.c, W = 3 * r * 2 + 40, Hh = 2 * r * 1.8 + 40; let b = ""; const pos = [[0, 0], [1.5, 0.866], [3, 0], [0, 1.732], [1.5, 2.598], [3, 1.732], [4.5, 0.866], [4.5, 2.598], [6, 1.732]].slice(0, p.n); pos.forEach(([u, v]) => { const cx = 20 + r + u * r, cy = 20 + r * 0.866 + v * r; b += `<polygon points="${[0, 1, 2, 3, 4, 5].map((k2) => { const a = Math.PI / 3 * k2; return f1(cx + r * Math.cos(a)) + "," + f1(cy + r * Math.sin(a)); }).join(" ")}" fill="#f3e7d3" stroke="#000" stroke-width="0.6"/>`; }); return { svg: svgMM(Math.max(W, 20 + r * 2 + Math.max(...pos.map((q) => q[0])) * r + 20), 20 + r * 1.732 + Math.max(...pos.map((q) => q[1])) * r + 20, b) }; },
    montage: () => [["Côtés coupés à 30°", ["Côté d'hexagone (coupes à 30°)"]]],
    quinc: (p) => [["Colle + pointes ou agrafes ondulées", p.n * 6], ["Sangle de serrage (collage)", 1], ["Attaches murales", p.n * 2]],
    etapes: (p) => [`Chaque hexagone = 6 côtés de ${p.c} mm (longueur extérieure), coupés aux deux bouts à 30° (scie à onglets réglée à 30°, ou lame inclinée) ; faire une butée pour qu'ils soient identiques.`, "Coller les 6 côtés à plat avec une sangle de serrage ; vérifier que les angles se ferment sans jour.", "Assembler les hexagones entre eux (vis cachées, tourillons) selon le plan de pose, puis fixer au mur.", "Les hexagones verticaux tiennent des petits objets : charge légère."],
  });

  // ---------- 11. panneau en chevrons / point de Hongrie ----------
  add("panneau_chevrons", {
    titre: "Panneau en chevrons (point de Hongrie)", cat: "Déco", mots: "deco chevron point de hongrie parquet tete de lit plateau mural motif",
    resume: "Lames coupées à 45° posées en chevrons sur un panneau support : tête de lit, plateau de table, mur. 2 essences ou 2 teintes pour l'effet.",
    params: [DIM("L", "Largeur", 400, 2400, 1600), DIM("H", "Hauteur", 300, 1200, 700), DIM("wl", "Largeur des lames", 40, 145, 70), DIM("ll", "Longueur des lames", 150, 600, 300), pPan("CP18"), pBois("chene", BOIS_ALL)],
    build(p) { const k = K(p), n = Math.ceil(p.L * p.H / (p.ll * p.wl) * 1.1); k.pa("Panneau support", 0, 0, 0, p.L, k.pe, p.H); for (let i = 0; i < n; i++) k.b.push(Object.assign(box("Lame à 45°", 0, 0, 0, p.ll, p.wl, k.e, "bois"), { stock: k.m.PL, deco: false, cache: true })); return k.b; },
    plan2d(p) { let b = outline(p.L, p.H); const d = p.wl * Math.SQRT2; for (let x = -p.H; x < p.L + p.H; x += 2 * d) for (let y = -p.ll; y < p.H + p.ll; y += d) { const pts1 = [[x, y], [x + d, y + d], [x + d, y + d + d], [x, y + d]], pts2 = [[x + d, y + d], [x + 2 * d, y], [x + 2 * d, y + d], [x + d, y + 2 * d]]; [pts1, pts2].forEach((pt, i) => { b += `<polygon points="${pt.map((q) => f1(q[0]) + "," + f1(q[1])).join(" ")}" fill="${i ? "#d6b683" : "#ead2a8"}" stroke="#5a4326" stroke-width="0.3"/>`; }); } return { svg: svgMM(p.L, p.H, `<defs><clipPath id="cp"><rect width="${f1(p.L)}" height="${f1(p.H)}"/></clipPath></defs><g clip-path="url(#cp)">${b}</g><rect width="${f1(p.L)}" height="${f1(p.H)}" fill="none" stroke="#000" stroke-width="0.8"/>`) }; },
    montage: () => [["Panneau support", ["Panneau support"]], ["Lames en chevrons", ["Lame à 45°"]]],
    quinc: () => [["Colle à bois / colle parquet", 1], ["Pointes 20 mm (maintien)", 200]],
    etapes: (p) => [`Couper les lames de ${p.wl} mm de large à 45° aux deux bouts (parallélogrammes) : butée sur la scie à onglets ; prévoir 10 % de plus pour les recoupes.`, "Tracer un axe central vertical sur le panneau ; poser la première pointe de chevron sur l'axe, en bas.", "Coller-pointer en alternant gauche / droite, rangée par rangée ; laisser déborder puis recouper les bords à la scie circulaire + rail.", "Poncer à plat, huiler ; avec 2 essences ou 2 teintes alternées, l'effet chevron ressort."],
  });

  G.DECO = { MOTIFS, motif };
})(window);
