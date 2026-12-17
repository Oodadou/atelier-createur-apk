/* Modèles bois du commerce / palette / métal / résine, avec choix des matériaux. */
(function (G) {
  "use strict";
  const P = G.PALETTE, box = P.box, lattes = P.lattes;
  const R = Math.round, KERF = 3;

  // ---------- stocks vendus (prix indicatifs grande surface, TTC) ----------
  const ST = {
    PIN27: { label: "Planche pin raboté 27×145", L: 2400, sec: [145, 27], mat: "bois", rayon: "Rayon bois – planches rabotées", prix: 17 },
    PIN45: { label: "Tasseau pin raboté 45×45", L: 2400, sec: [45, 45], mat: "bois", rayon: "Rayon bois – tasseaux", prix: 6 },
    PIN70: { label: "Carrelet pin raboté 70×70", L: 2400, sec: [70, 70], mat: "bois", rayon: "Rayon bois – carrelets, poteaux", prix: 15 },
    DOU27: { label: "Planche douglas 27×145 (classe 3)", L: 2400, sec: [145, 27], mat: "bois", rayon: "Rayon bois extérieur", prix: 14 },
    DOU45: { label: "Tasseau douglas 45×45", L: 2400, sec: [45, 45], mat: "bois", rayon: "Rayon bois extérieur", prix: 7 },
    DOU70: { label: "Poteau douglas 70×70", L: 2400, sec: [70, 70], mat: "bois", rayon: "Rayon bois extérieur", prix: 17 },
    AUT22: { label: "Planche pin autoclave 22×145 (classe 4)", L: 2400, sec: [145, 22], mat: "bois", rayon: "Rayon bois extérieur – autoclave", prix: 8 },
    AUT45: { label: "Tasseau autoclave 45×45 (classe 4)", L: 2400, sec: [45, 45], mat: "bois", rayon: "Rayon bois extérieur – autoclave", prix: 6 },
    AUT70: { label: "Poteau autoclave 70×70 (classe 4)", L: 2400, sec: [70, 70], mat: "bois", rayon: "Rayon bois extérieur – autoclave", prix: 14 },
    CHE27: { label: "Planche chêne 27×140 (avivé raboté)", L: 2000, sec: [140, 27], mat: "bois", rayon: "Rayon bois massif / scierie", prix: 45 },
    CHE45: { label: "Tasseau chêne 45×45", L: 2000, sec: [45, 45], mat: "bois", rayon: "Rayon bois massif / scierie", prix: 20 },
    CHE70: { label: "Carrelet chêne 70×70", L: 2000, sec: [70, 70], mat: "bois", rayon: "Rayon bois massif / scierie", prix: 45 },
    PAL22: { label: "Planche de palette 22×145 (récup)", L: 1180, sec: [145, 22], mat: "palette", rayon: "Récupération (palettes HT)", prix: 0, palette: true },
    TU40: { label: "Tube acier carré 40×40×2", L: 2000, sec: [40, 40], mat: "metal", rayon: "Rayon métal – profilés acier", prix: 22 },
    TU30: { label: "Tube acier carré 30×30×2", L: 2000, sec: [30, 30], mat: "metal", rayon: "Rayon métal – profilés acier", prix: 15 },
    TU20: { label: "Tube acier carré 20×20×1,5", L: 2000, sec: [20, 20], mat: "metal", rayon: "Rayon métal – profilés acier", prix: 10 },
    CP18: { label: "Contreplaqué 18 mm 2500×1220", panneau: true, L: 2500, W: 1220, mat: "panneau", rayon: "Rayon panneaux (découpe en magasin)", prix: 75 },
    OSB18: { label: "OSB 3 18 mm 2500×1250", panneau: true, L: 2500, W: 1250, mat: "panneau", rayon: "Rayon panneaux (découpe en magasin)", prix: 35 },
    MEL18: { label: "Panneau mélaminé blanc 18 mm 2500×1220", panneau: true, L: 2500, W: 1220, mat: "panneau", rayon: "Rayon panneaux (découpe en magasin)", prix: 45 },
    MDF18: { label: "Médium (MDF) 18 mm 2440×1220", panneau: true, L: 2440, W: 1220, mat: "panneau", rayon: "Rayon panneaux (découpe en magasin)", prix: 45 },
    LCPIN: { label: "Panneau lamellé-collé pin 27 mm 2500×600", panneau: true, L: 2500, W: 600, mat: "bois", rayon: "Rayon bois – panneaux massifs / tablettes", prix: 60 },
    LCCHE: { label: "Panneau lamellé-collé chêne 26 mm 2000×600", panneau: true, L: 2000, W: 600, mat: "bois", rayon: "Rayon bois – panneaux massifs / tablettes", prix: 130 },
    LC18: { label: "Panneau lamellé-collé pin 18 mm 2500×600", panneau: true, L: 2500, W: 600, mat: "bois", rayon: "Rayon bois – panneaux massifs / tablettes", prix: 40 },
    CP5: { label: "Contreplaqué 5 mm 2500×1220 (fonds)", panneau: true, L: 2500, W: 1220, mat: "panneau", rayon: "Rayon panneaux", prix: 22 },
    TOLE: { label: "Tôle acier 1,5 mm 2000×1000", panneau: true, L: 2000, W: 1000, mat: "metal", rayon: "Rayon métal – tôles", prix: 60 },
  };

  // ---------- matériaux au choix ----------
  // essences pour le bois « libre » (scierie, négoce, récup) : prix indicatif €/m³, extérieur, résistance
  const ESS = {
    chene: ["Chêne", 1800, true, 1.2], chataignier: ["Châtaignier", 1100, true, 1.1], hetre: ["Hêtre", 1100, false, 1.2], frene: ["Frêne", 1200, false, 1.2],
    noyer: ["Noyer", 3500, false, 1.1], merisier: ["Merisier", 2200, false, 1.05], erable: ["Érable", 2000, false, 1.15], robinier: ["Robinier (acacia)", 1500, true, 1.3],
    olivier: ["Olivier", 4000, false, 1.2], douglas: ["Douglas", 650, true, 1.0], meleze: ["Mélèze", 800, true, 1.05], pin: ["Pin", 500, false, 0.95],
    sapin: ["Sapin / épicéa", 450, false, 0.9], peuplier: ["Peuplier", 450, false, 0.8], cedre: ["Cèdre rouge", 1500, true, 0.85], recup: ["Bois de récup (poutres, planchers…)", 0, false, 1.0],
  };
  const BOIS = {
    pin: { label: "Magasin : pin / sapin raboté (intérieur)", PL: "PIN27", TA: "PIN45", CA: "PIN70", ext: false },
    douglas: { label: "Magasin : douglas (extérieur)", PL: "DOU27", TA: "DOU45", CA: "DOU70", ext: true },
    autoclave: { label: "Magasin : pin autoclave (extérieur)", PL: "AUT22", TA: "AUT45", CA: "AUT70", ext: true },
    chene: { label: "Magasin : chêne (planches 27×140)", PL: "CHE27", TA: "CHE45", CA: "CHE70", ext: false },
    palette: { label: "Récup : bois de palette", PL: "PAL22", TA: "PIN45", CA: "PIN70", ext: false },
    libre: { label: "Libre : autre essence et mes dimensions (scierie, récup)", PL: "LIBPL", TA: "LIBTA", CA: "LIBCA", ext: false },
  };
  function setLibre(p) {
    const e = ESS[p.essence] || ESS.chene, ep = Number(p.ep_l) || 27, la = Number(p.la_l) || 150, lg = Number(p.lg_l) || 2500, pm = (v) => R(v * e[1] / 1e9);
    ST.LIBPL = { label: `Planche ${e[0].toLowerCase()} ${ep}×${la} (scierie / négoce)`, L: lg, sec: [la, ep], mat: "bois", rayon: "Scierie, négoce bois, récup", prix: pm(ep * la * lg) };
    ST.LIBTA = { label: `Tasseau ${e[0].toLowerCase()} 45×45`, L: lg, sec: [45, 45], mat: "bois", rayon: "Scierie / négoce (ou refendu)", prix: pm(45 * 45 * lg) };
    ST.LIBCA = { label: `Carrelet ${e[0].toLowerCase()} 70×70`, L: lg, sec: [70, 70], mat: "bois", rayon: "Scierie / négoce", prix: pm(70 * 70 * lg) };
    BOIS.libre.ext = e[2];
  }
  setLibre({});
  const pLibre = () => [
    { id: "essence", label: "Essence", type: "select", options: Object.keys(ESS).map((k) => [k, ESS[k][0] + (ESS[k][2] ? " (ext. OK)" : "")]), def: "chene", showIf: ["bois", "libre"] },
    { id: "ep_l", label: "Épaisseur de mes planches", min: 15, max: 120, def: 27, showIf: ["bois", "libre"] },
    { id: "la_l", label: "Largeur de mes planches", min: 40, max: 450, def: 150, showIf: ["bois", "libre"] },
    { id: "lg_l", label: "Longueur de mes planches", min: 600, max: 6000, def: 2500, step: 100, showIf: ["bois", "libre"] }];
  const pFix = () => ({ id: "fixation", label: "Assemblage", type: "select", options: [["vis", "Vis / équerres (le plus simple)"], ["tourillons", "Tourillons collés (invisible)"], ["tenon", "Tenons-mortaises chevillés (100 % bois)"]], def: "vis" });
  const LC = { pin: "LCPIN", chene: "LCCHE" };
  // épaisseurs de panneaux disponibles en grande surface
  const EPS = { CP18: [3, 4, 5, 6, 8, 9, 10, 12, 15, 18, 22, 25], OSB18: [9, 12, 15, 18, 22], MEL18: [16, 18, 19], MDF18: [10, 12, 16, 19, 22], LC18: [18, 27] };
  ["CP18", "OSB18", "MEL18", "MDF18", "LC18"].forEach((k) => { if (ST[k]) ST[k].ep = 18; });
  function panelId(type, ep) {
    if (!EPS[type]) return type;
    const want = Number(ep) || 18, ok = EPS[type], e = ok.reduce((a, b) => (Math.abs(b - want) < Math.abs(a - want) ? b : a), ok[0]);
    if (e !== want) note(`${PANS[type].split(" (")[0].replace(/ 18 mm/, "")} : pas d'épaisseur ${want} mm en standard, ${e} mm utilisé.`);
    if (e === 18) return type;
    const id = type + "_" + e;
    if (!ST[id]) { const b = ST[type]; ST[id] = Object.assign({}, b, { label: b.label.replace(/18 mm/, e + " mm"), ep: e, prix: Math.round(b.prix * (0.45 + 0.55 * e / 18)) }); }
    return id;
  }
  const pEp = () => ({ id: "ep", label: "Épaisseur des panneaux", type: "select", options: [9, 10, 12, 15, 16, 18, 19, 22, 25, 27].map((v) => [String(v), v + " mm"]), def: "18" });
  let NOTES = [];
  const note = (t) => { if (!NOTES.includes(t)) NOTES.push(t); };
  const PANS = { LC18: "Lamellé-collé pin (bois massif)", CP18: "Contreplaqué", OSB18: "OSB (brut, atelier)", MEL18: "Mélaminé blanc", MDF18: "Médium MDF (à peindre)", lames: "Planches collées (bois massif du choix « Bois »)" };
  const BOIS_INT = ["pin", "chene", "palette", "douglas"], BOIS_EXT = ["douglas", "autoclave", "palette", "pin"], BOIS_ALL = ["pin", "douglas", "autoclave", "chene", "palette"];
  const pBois = (def, list) => ({ id: "bois", label: "Bois", type: "select", options: [...new Set((list || BOIS_ALL).concat(["libre"]))].map((k) => [k, BOIS[k].label]), def: def || "pin" });
  const pPan = (def) => ({ id: "panneau", label: "Panneaux", type: "select", options: Object.keys(PANS).map((k) => [k, PANS[k]]), def: def || "CP18" });
  const pPlat = (def) => ({ id: "plateau", label: "Plateau / assise", type: "select", options: [["lames", "Lames espacées"], ["jointif", "Planches collées sur chant (1 pièce)"], ["lc", "Panneau lamellé-collé du commerce (1 pièce)"]], def: def || "jointif" });
  const pAj = () => ({ id: "ajuste", label: "Cotes", type: "select", options: [["oui", "Adapter aux planches (moins de coupes)"], ["quinconce", "Adapter + rabouter en quinconce (grandes longueurs)"], ["non", "Cotes libres (refente si besoin)"]], def: "oui" });
  const pCharge = (def) => ({ id: "charge", label: "Charge prévue", type: "select", options: [["legere", "Légère (déco, linge, plantes)"], ["normale", "Normale (vaisselle, livres, assise)"], ["lourde", "Lourde (outils, cartons, bocaux)"]], def: def || "normale" });
  // portée maxi entre appuis, selon épaisseur, matériau et charge
  function portee(p, ep, kind) {
    const f = { legere: 1.25, normale: 1, lourde: 0.7 }[p.charge || "normale"] || 1;
    let b;
    if (kind === "tole") b = 450;
    else if (kind === "massif") { b = ep <= 18 ? 650 : ep <= 22 ? 800 : ep <= 27 ? 1000 : R(ep * 37); const ess = p.bois === "libre" ? ESS[p.essence] : p.bois === "chene" ? ESS.chene : null; if (ess) b *= ess[3]; }
    else { const t = String(p.panneau || ""); b = (/MEL|MDF/.test(t) ? 33 : /OSB/.test(t) ? 36 : /LC|lames/.test(t) ? 42 : 40) * ep; }
    return R(b * f);
  }
  // positions d'appuis intermédiaires pour que l'écart entre appuis reste ≤ portée
  function appuis(x0, x1, por, nom) {
    const n = Math.max(0, Math.ceil((x1 - x0) / por) - 1), out = [];
    for (let i = 1; i <= n; i++) out.push(R(x0 + i * (x1 - x0) / (n + 1)));
    if (n && nom) note(`${nom} : ${n} appui(s) intermédiaire(s) ajouté(s) automatiquement (écart ≤ ${por} mm pour cette épaisseur et cette charge).`);
    return out;
  }
  // ---------- vérification des portées réelles (tous modèles) ----------
  // Pour chaque pièce horizontale (planche, lame, tablette, plateau), cherche ce qui la porte
  // (pièces juste en dessous, ou pièces collées à ses extrémités) et mesure le plus grand vide.
  function verif(boxes, p) {
    p = p || {};
    const res = new Map(), T = 2;
    const sup = boxes.filter((c) => !c.cache && !c.deco && Math.min(c.dx, c.dy, c.dz) >= 10);
    const horiz = boxes.filter((b) => !b.deco && b.dz <= 40 && Math.max(b.dx, b.dy) >= 300 && b.mat !== "resine" && !b.cache && !/^Fond|^Dos|Toit|Façade|Porte|^Dessous$|^Dessus$|Dessus \/ dessous|Socle|Plinthe/.test(b.nom));
    horiz.forEach((b) => {
      // panneau contrecollé : on additionne les épaisseurs des couches de même emprise
      const twin = sup.find((c) => c !== b && c.x === b.x && c.y === b.y && c.dx === b.dx && c.dy === b.dy && (Math.abs(c.z + c.dz - b.z) <= T || Math.abs(b.z + b.dz - c.z) <= T));
      if (twin && twin.z < b.z) return; // couche du dessus : portée par celle du dessous
      const ep = b.dz + (twin ? twin.dz : 0);
      let worst = null;
      ["x", "y"].forEach((ax) => {
        const o = ax === "x" ? "y" : "x", L0 = b[ax], Ln = b["d" + ax], iv = [];
        sup.forEach((c) => {
          if (c === b || c === twin) return;
          const ov = (k) => Math.min(b[k] + b["d" + k], c[k] + c["d" + k]) - Math.max(b[k], c[k]);
          const oA = ov(ax), oO = ov(o), oZ = ov("z"), a0 = Math.max(b[ax], c[ax]) - L0;
          if (oA > 0 && oO > 0 && (Math.abs(c.z + c.dz - b.z) <= T || oZ > 0)) { iv.push([a0, a0 + oA]); return; } // dessous ou traversant
          if ((oZ > 0 || Math.abs(c.z + c.dz - b.z) <= T) && oO > 0) { if (Math.abs(c[ax] + c["d" + ax] - L0) <= T) iv.push([0, 0]); else if (Math.abs(c[ax] - (L0 + Ln)) <= T) iv.push([Ln, Ln]); return; } // appui en bout (vissé en about)
          if (oZ > 0 && oA > 0 && (Math.abs(c[o] + c["d" + o] - b[o]) <= T || Math.abs(c[o] - (b[o] + b["d" + o])) <= T)) iv.push([a0, a0 + oA]); // appui le long du chant
        });
        if (!iv.length) return;
        iv.sort((u, v) => u[0] - v[0]);
        let gap = 0, cur = Math.max(0, iv[0][1]);
        const deb = Math.max(0, iv[0][0]);
        iv.forEach(([u, v]) => { if (u > cur) gap = Math.max(gap, u - cur); cur = Math.max(cur, v); });
        const fin = Math.max(0, Ln - cur), dbd = Math.max(deb, fin);
        const kind = b.mat === "metal" ? "tole" : b.mat === "panneau" ? "panneau" : "massif", stb = ST[b.stock], fch = { legere: 1.25, normale: 1, lourde: 0.7 }[p.charge || "normale"] || 1;
        const por = b.mat === "metal" && stb && !stb.panneau ? R(({ TU20: 1000, TU30: 1500, TU40: 2000, CORN40: 1500 }[b.stock] || 600) * fch) : b.mat === "metal" && stb && stb.ep >= 4 ? R(900 * fch) : portee(p, ep, kind);
        const r = Math.max(gap / por, dbd / (por / 3));
        if (!worst || r > worst.r) worst = { r, gap: R(gap), dbd: R(dbd), por, ep: R(ep) };
      });
      if (!worst) return;
      // la pièce porte dans la direction la plus défavorable trouvée ; on garde le pire par nom
      const o = res.get(b.nom); if (!o || worst.r > o.r) res.set(b.nom, worst);
    });
    const out = [];
    res.forEach((o, nom) => {
      if (o.r < 0.85) return;
      const lim = o.r <= 1.1, paf = o.dbd / (o.por / 3) >= o.gap / o.por;
      const quoi = paf ? `porte-à-faux de ${o.dbd} mm (maxi conseillé ≈ ${R(o.por / 3)} mm)` : `${o.gap} mm sans appui (maxi conseillé ≈ ${o.por} mm en ${o.ep} mm, charge ${p.charge || "normale"})`;
      out.push(`${lim ? "Limite" : "Attention, insuffisant"} — ${nom} : ${quoi}. ${lim ? "Ça tient, mais prévois un renfort si tu charges plus." : paf ? "Réduis le débord ou ajoute un appui sous le bout." : "Ajoute une traverse ou un appui au milieu, choisis une charge plus légère ou un bois plus épais."}`);
    });
    return out;
  }
  const pStruct = (toutMetal) => ({ id: "structure", label: "Structure / pieds", type: "select", options: [["bois", "Tout bois"], ["metal", "Bois + métal (structure acier)"]].concat(toutMetal ? [["tout_metal", "Tout métal (plateaux en tôle)"]] : []), def: "bois" });

  // ---------- contexte de construction ----------
  function K(p) {
    const m = BOIS[p.bois] || BOIS.pin, k = { b: [], p, m };
    k.e = ST[m.PL].sec[1]; k.w = ST[m.PL].sec[0]; k.t = 45; k.c = 70;
    k.met = p.structure === "metal" || p.structure === "tout_metal"; k.tm = p.structure === "tout_metal";
    k.pnl = panelId(p.panneau || "CP18", p.ep); k.pe = k.pnl === "lames" ? k.e : (ST[k.pnl] && ST[k.pnl].ep) || 18;
    k.se = k.tm ? 2 : k.e; // épaisseur des plateaux
    const add = (nom, st, x, y, z, dx, dy, dz) => { k.b.push(Object.assign(box(nom, R(x), R(y), R(z), R(dx), R(dy), R(dz), ST[st].mat), { stock: st })); };
    k.add = add;
    k.pl = (nom, x, y, z, dx, dy, dz) => add(nom, m.PL, x, y, z, dx, dy, dz);
    k.ta = (nom, x, y, z, dx, dy, dz) => add(nom, m.TA, x, y, z, dx, dy, dz);
    k.ca = (nom, x, y, z, dx, dy, dz) => add(nom, m.CA, x, y, z, dx, dy, dz);
    k.tu = (s, nom, x, y, z, dx, dy, dz) => add(nom, "TU" + s, x, y, z, dx, dy, dz);
    k.fond = (nom, x, y, z, dx, dy, dz) => add(nom, "CP5", x, y, z, dx, dy, dz);
    // panneau : plaque ou planches collées
    k.pa = (nom, x, y, z, dx, dy, dz) => {
      if (k.pnl !== "lames") return add(nom, k.pnl, x, y, z, dx, dy, dz);
      const d = [dx, dy, dz], thin = d.indexOf(Math.min(...d)), o = [0, 1, 2].filter((i) => i !== thin);
      const across = d[o[0]] >= d[o[1]] ? o[1] : o[0];
      lattes(d[across], k.w, 0).forEach((s) => { const q = [x, y, z], dd = d.slice(); q[across] += s.pos; dd[across] = s.w; add(nom, m.PL, q[0], q[1], q[2], dd[0], dd[1], dd[2]); });
    };
    // plateau horizontal en lames (ou tôle si tout métal)
    // lames, raboutées en quinconce si plus longues que la planche (option « quinconce »)
    k.lames = (nom, x, y, z, dx, L, e, sup) => {
      const m = ST[k.m.PL].L;
      if (dx <= m || p.ajuste !== "quinconce") { L.forEach((s) => k.pl(nom, x, y + s.pos, z, dx, s.w, e)); return; }
      let n = Math.ceil(dx / m); if (m - dx / n < 100) n++;
      const d = Math.min(m - dx / n, 250), jA = [], jB = [];
      for (let i = 1; i < n; i++) { jA.push(R(i * dx / n - d)); jB.push(R(i * dx / n + d)); }
      L.forEach((s, i) => { const js = [0].concat(i % 2 ? jB : jA, [dx]); for (let j = 0; j < js.length - 1; j++) k.pl(nom, x + js[j], y + s.pos, z, js[j + 1] - js[j], s.w, e); });
      const xs = jA.concat(jB), yy = sup && sup.y0 != null ? sup.y0 : y + 60, dyy = sup && sup.dy != null ? sup.dy : L[L.length - 1].pos + L[L.length - 1].w - 120;
      xs.forEach((xj) => { k.ta("Tasseau de reprise sous joint (doublé)", x + xj - 45, yy, z - 45, 45, dyy, 45); k.ta("Tasseau de reprise sous joint (doublé)", x + xj, yy, z - 45, 45, dyy, 45); });
      note(`${nom} : ${L.length} rangées de lames raboutées en quinconce (${n} morceaux par rangée), joints décalés à ${jA.join(" / ")} et ${jB.join(" / ")} mm, chacun posé sur 2 tasseaux de reprise vissés côte à côte.`);
    };
    k.plateau = (nom, x, y, z, dx, dy, gap) => {
      if (k.tm) return add(nom + " (tôle)", "TOLE", x, y, z, dx, dy, 2);
      let mode = p.plateau || "lames";
      if (mode === "lc") {
        const st = LC[p.bois];
        if (st) {
          const W = ST[st].W, n = Math.ceil(dy / W);
          lattes(dy, W, 0).forEach((s) => add(nom, st, x, y + s.pos, z, dx, s.w, k.e));
          if (n > 1) note(`${nom} : ${n} panneaux lamellé-collé de ${R(dy / n)} mm assemblés (tourillons ou lamelles + colle), car un panneau fait 600 mm de large maximum.`);
          else note(`${nom} d'un seul tenant dans un panneau lamellé-collé (${ST[st].label}).`);
          return;
        }
        mode = BOIS[p.bois] && BOIS[p.bois].ext ? "lames" : "jointif";
        note(`Pas de panneau lamellé-collé en « ${BOIS[p.bois].label} » : ${nom.toLowerCase()} en ${mode === "lames" ? "lames espacées (mieux en extérieur)" : "planches collées sur chant"}.`);
      }
      const g = mode === "jointif" ? 0 : (gap == null || gap === 0 ? 3 : gap), L = lattes(dy, k.w, g);
      k.lames(nom, x, y, z, dx, L, k.e);
      if (L[0].w < k.w - 2) note(`${nom} : ${L.length} planche(s) refendue(s) à ${L[0].w} mm de large (choisis « Adapter aux planches » pour l'éviter).`);
      if (mode === "jointif" && L.length > 1) note(`${nom} : ${L.length} planches collées sur chant (colle D3, serre-joints alternés, 24 h) → une seule pièce.`);
    };
    // montant / traverse : tube si métal, sinon tasseau ou carrelet
    k.st = (nom, big, x, y, z, dx, dy, dz) => k.met ? k.tu(big ? 40 : 30, nom, x, y, z, dx, dy, dz) : (big ? k.ca : k.ta)(nom, x, y, z, dx, dy, dz);
    k.sw = (big) => k.met ? (big ? 40 : 30) : (big ? 70 : 45);
    return k;
  }
  const legs4 = (L, l, ins, w) => [[ins, ins], [L - ins - w, ins], [ins, l - ins - w], [L - ins - w, l - ins - w]];
  // cadre rectangulaire horizontal (4 barres) entre des pieds de section w
  function cadre(k, nom, L, l, ins, w, z, h, big) {
    const s = k.sw(big);
    k.st(nom, big, ins + w, ins, z, L - 2 * ins - 2 * w, s, h || s); k.st(nom, big, ins + w, l - ins - s, z, L - 2 * ins - 2 * w, s, h || s);
    k.st(nom, big, ins, ins + w, z, s, l - 2 * ins - 2 * w, h || s); k.st(nom, big, L - ins - s, ins + w, z, s, l - 2 * ins - 2 * w, h || s);
  }

  const GEN = {};
  const DIM = (id, label, min, max, def, extra) => Object.assign({ id, label, min, max, def }, extra || {});
  const NB = (id, label, min, max, def) => ({ id, label, min, max, def, step: 1, unit: "" });

  // ===================== MAISON =====================
  GEN.table_repas = {
    titre: "Table de repas", cat: "Maison", mots: "salle a manger cuisine bureau grande table",
    resume: "Plateau en lames, pieds carrelet avec ceinture, ou cadres en U en tube acier.",
    params: [DIM("L", "Longueur", 800, 2400, 1600, { long: true }), DIM("l", "Largeur", 600, 1000, 850, { snap: "plateau", gap: 3 }), DIM("H", "Hauteur", 700, 780, 750), pBois("pin", BOIS_ALL), pStruct(), pPlat("jointif"), pAj(), pCharge("normale")],
    build(p) {
      const k = K(p), { L, l, H } = p, e = k.e, hp = H - e;
      k.plateau("Plateau", 0, 0, hp, L, l);
      if (k.met) {
        [70, L - 110].forEach((x) => { k.tu(40, "Cadre – montant", x, 40, 0, 40, 40, hp - 40); k.tu(40, "Cadre – montant", x, l - 80, 0, 40, 40, hp - 40); k.tu(40, "Cadre – traverse haute", x, 40, hp - 40, 40, l - 80, 40); k.tu(40, "Cadre – traverse basse", x, 80, 120, 40, l - 160, 40); });
        k.tu(40, "Longeron", 110, l / 2 - 20, hp - 40, L - 220, 40, 40);
        appuis(90, L - 90, portee(p, k.e, "massif"), "Plateau").forEach((x) => k.tu(40, "Traverse sous plateau", x - 20, 40, hp - 40, 40, l - 80, 40));
      } else {
        legs4(L, l, 60, 70).forEach(([x, y]) => k.ca("Pied", x, y, 0, 70, 70, hp));
        k.pl("Ceinture longue", 130, 60, hp - k.w, L - 260, e, k.w); k.pl("Ceinture longue", 130, l - 60 - e, hp - k.w, L - 260, e, k.w);
        k.pl("Ceinture courte", 60, 130, hp - k.w, e, l - 260, k.w); k.pl("Ceinture courte", L - 60 - e, 130, hp - k.w, e, l - 260, k.w);
        appuis(130, L - 130, portee(p, k.e, "massif"), "Plateau").forEach((x) => k.ta("Traverse sous plateau", x - 22, 60 + e, hp - 45, 45, l - 120 - 2 * e, 45));
      }
      return k.b;
    },
    montage: (p) => p.structure === "metal" ? [["Souder les deux cadres en U", ["Cadre – montant", "Cadre – traverse haute", "Cadre – traverse basse"]], ["Relier par le longeron", ["Longeron"]], ["Traverses sous plateau", ["Traverse sous plateau"]], ["Visser le plateau par dessous", ["Plateau"]]]
      : [["Monter les grands côtés : 2 pieds + ceinture longue", ["Pied", "Ceinture longue"]], ["Relier par les ceintures courtes", ["Ceinture courte"]], ["Traverses sous plateau", ["Traverse sous plateau"]], ["Poser le plateau (taquets)", ["Plateau"]]],
    quinc: (p) => p.structure === "metal" ? [["Vis 5×30 tête ronde (plateau sur cadre)", 16], ["Patins 40×40 à frapper", 4], ["Fil MIG 0,8 fourré (si soudure)", 1]] : [["Vis 6×80 ou tourillons Ø10 + colle", 16], ["Taquets de fixation de plateau", 12], ["Vis 4×30", 24], ["Colle à bois D3", 1]],
    etapes: (p) => p.structure === "metal" ? ["Couper les tubes (scie à ruban, scie à onglets lame métal ou disqueuse 1 mm), ébavurer.", "Pointer les cadres en U sur un plan bien plat, contrôler l'équerre, souder entièrement (ou équerres + boulons M6 sans poste).", "Souder le longeron, meuler, dégraisser, apprêt antirouille + peinture.", "Plateau : lames collées sur chant ou juste vissées avec 3 mm de jeu, poncer, chanfreiner.", "Visser le plateau par dessous (trous oblongs pour que le bois travaille)."]
      : ["Débiter et poncer pieds et ceintures avant assemblage.", "Grands côtés : ceinture longue vissée (6×80, pré-percée, colle) ou tourillonnée entre 2 pieds.", "Relier par les ceintures courtes, contrôler les diagonales.", "Plateau : lames collées sur chant (serre-joints alternés), 24 h, ponçage à plat.", "Fixer le plateau par taquets (jamais collé)."],
  };

  GEN.table_basse_c = {
    titre: "Table basse avec tablette", cat: "Maison", mots: "salon canape",
    resume: "Plateau en lames ou tôle, 4 pieds, tablette basse de rangement.",
    params: [DIM("L", "Longueur", 600, 1400, 1000, { long: true }), DIM("l", "Largeur", 400, 800, 550, { snap: "plateau", gap: 3 }), DIM("H", "Hauteur", 300, 500, 420), pBois("pin", BOIS_INT), pStruct(true), pPlat("jointif"), pAj(), pCharge("normale")],
    build(p) {
      const k = K(p), { L, l, H } = p, w = k.sw(false), hp = H - k.se;
      k.plateau("Plateau", 0, 0, hp, L, l);
      legs4(L, l, 20, w).forEach(([x, y]) => k.st("Pied", false, x, y, 0, w, w, hp));
      cadre(k, "Ceinture", L, l, 20, w, hp - k.sw(false), 0, false);
      cadre(k, "Cadre de tablette", L, l, 20, w, 100, 0, false);
      k.plateau("Tablette basse", 20 + w, 20 + k.sw(false), 100 + k.sw(false), L - 40 - 2 * w, l - 40 - 2 * k.sw(false), 10);
      const pt = portee(p, k.se, k.tm ? "tole" : "massif"), s2 = k.sw(false);
      appuis(20 + w, L - 20 - w, pt, "Plateau").forEach((x) => k.st("Traverse sous plateau", false, x - s2 / 2, 20 + s2, hp - s2, s2, l - 40 - 2 * s2, s2));
      appuis(20 + w, L - 20 - w, pt).forEach((x) => k.st("Traverse sous tablette", false, x - s2 / 2, 20 + s2, 100, s2, l - 40 - 2 * s2, s2));
      return k.b;
    },
    montage: () => [["Pieds + ceinture haute", ["Pied", "Ceinture", "Traverse sous plateau"]], ["Cadre bas", ["Cadre de tablette", "Traverse sous tablette"]], ["Tablette", ["Tablette basse", "Tablette basse (tôle)"]], ["Plateau", ["Plateau", "Plateau (tôle)"]]],
    quinc: (p) => p.structure === "bois" ? [["Vis 5×70", 32], ["Vis 4×40", 30], ["Colle à bois", 1]] : [["Vis 5×25 tête ronde", 24], ["Patins", 4]],
    etapes: (p) => [p.structure === "bois" ? "Assembler deux échelles (2 pieds + traverses haute et basse), colle + vis 5×70 pré-percées." : "Souder (ou boulonner) deux échelles de côté, puis les relier par les traverses longues ; meuler, peindre.", "Relier les échelles par les traverses longues, vérifier l'équerre.", "Poser la tablette basse (lames espacées de 10 mm ou tôle).", "Poser le plateau, arêtes adoucies, finition."],
  };

  GEN.console = {
    titre: "Console d'entrée", cat: "Maison", mots: "entree couloir meuble etroit",
    resume: "Meuble haut et étroit : plateau, 4 pieds, tablette basse.",
    params: [DIM("L", "Longueur", 600, 1600, 1000, { long: true }), DIM("P", "Profondeur", 250, 450, 320, { snap: "plateau", gap: 3 }), DIM("H", "Hauteur", 700, 950, 800), pBois("chene", BOIS_INT), pStruct(true), pPlat("jointif"), pAj(), pCharge("normale")],
    build(p) { const k = K(p), { L, P: Pp, H } = p, w = k.sw(false), s = k.sw(false), hp = H - k.se;
      k.plateau("Plateau", 0, 0, hp, L, Pp); legs4(L, Pp, 15, w).forEach(([x, y]) => k.st("Pied", false, x, y, 0, w, w, hp));
      cadre(k, "Ceinture", L, Pp, 15, w, hp - s, 0, false); cadre(k, "Cadre bas", L, Pp, 15, w, 150, 0, false);
      k.plateau("Tablette basse", 15 + w, 15 + s, 150 + s, L - 30 - 2 * w, Pp - 30 - 2 * s, 8);
      const pt = portee(p, k.se, k.tm ? "tole" : "massif");
      appuis(15 + w, L - 15 - w, pt, "Plateau").forEach((x) => k.st("Traverse sous plateau", false, x - s / 2, 15 + s, hp - s, s, Pp - 30 - 2 * s, s));
      appuis(15 + w, L - 15 - w, pt).forEach((x) => k.st("Traverse sous tablette", false, x - s / 2, 15 + s, 150, s, Pp - 30 - 2 * s, s));
      return k.b; },
    montage: () => [["Pieds + ceinture", ["Pied", "Ceinture", "Traverse sous plateau"]], ["Cadre bas", ["Cadre bas", "Traverse sous tablette"]], ["Tablette", ["Tablette basse", "Tablette basse (tôle)"]], ["Plateau", ["Plateau", "Plateau (tôle)"]]],
    quinc: () => [["Vis 5×70 ou équerres", 32], ["Vis 4×30", 20], ["Fixation murale anti-basculement", 1]],
    etapes: () => ["Débiter, poncer les pièces.", "Assembler deux échelles de côté, puis relier par les traverses longues.", "Poser la tablette basse puis le plateau.", "Fixer au mur (meuble haut et étroit = risque de basculement)."],
  };

  GEN.table_chevet = {
    titre: "Table de chevet (caisson)", cat: "Maison", mots: "chambre lit nuit",
    resume: "Caisson en panneau ou planches collées, niche ouverte et tablette, sur 4 petits pieds.",
    params: [DIM("L", "Largeur", 350, 600, 450), DIM("P", "Profondeur", 300, 450, 350, { snap: "pan" }), DIM("H", "Hauteur totale", 450, 700, 550), pPan("CP18"), pBois("pin", BOIS_INT), pAj()],
    build(p) { const k = K(p), { L, P: Pp, H } = p, e = k.pe, hp = 120, hc = H - hp;
      k.pa("Côté", 0, 0, hp, e, Pp, hc); k.pa("Côté", L - e, 0, hp, e, Pp, hc);
      k.pa("Dessus", 0, 0, H - e, L, Pp, e); k.pa("Fond de caisson (bas)", e, 0, hp, L - 2 * e, Pp, e);
      k.pa("Tablette", e, 0, hp + R(hc / 2), L - 2 * e, Pp - 10, e); k.fond("Dos", e, Pp - 5, hp + e, L - 2 * e, 5, hc - 2 * e);
      legs4(L, Pp, 20, 45).forEach(([x, y]) => k.ta("Pied", x, y, 0, 45, 45, hp)); return k.b; },
    montage: () => [["Pieds sous le fond", ["Pied", "Fond de caisson (bas)"]], ["Côtés", ["Côté"]], ["Tablette et dos", ["Tablette", "Dos"]], ["Dessus", ["Dessus"]]],
    quinc: () => [["Vis 4×40 (assemblage caisson) ou tourillons Ø8", 24], ["Pointes / agrafes (dos)", 20], ["Colle à bois", 1], ["Taquets d'étagère (si tablette réglable)", 4]],
    etapes: () => ["Faire découper les panneaux en magasin selon le plan de découpe.", "Pré-percer et visser (ou tourillonner) les côtés sur le fond, puis le dessus ; contrôler l'équerre.", "Poser la tablette (vis ou taquets), clouer le dos de 5 mm qui raidit le caisson.", "Visser les pieds sous le fond, chants : bande de chant thermocollante ou ponçage + huile."],
  };

  GEN.desserte = {
    titre: "Desserte à roulettes", cat: "Maison", mots: "chariot cuisine atelier roulant",
    resume: "3 plateaux sur 4 montants, roulettes. Bois, bois + acier ou tout acier.",
    params: [DIM("L", "Longueur", 400, 900, 600), DIM("P", "Profondeur", 300, 600, 400, { snap: "plateau", gap: 5 }), DIM("H", "Hauteur", 600, 950, 850), NB("n", "Nombre de plateaux", 2, 4, 3), pBois("pin", BOIS_INT), pStruct(true), pPlat("jointif"), pAj()],
    build(p) { const k = K(p), { L, P: Pp, H, n } = p, w = k.sw(false), z0 = 80;
      legs4(L, Pp, 0, w).forEach(([x, y]) => k.st("Montant", false, x, y, z0, w, w, H - z0 - k.se));
      for (let i = 0; i < n; i++) { const z = R(z0 + 60 + i * (H - z0 - 60 - k.se - w) / (n - 1)); cadre(k, "Cadre de plateau", L, Pp, 0, w, z, 0, false); k.plateau("Plateau", i === n - 1 ? 0 : w, i === n - 1 ? 0 : w, z + w, i === n - 1 ? L : L - 2 * w, i === n - 1 ? Pp : Pp - 2 * w, 5); }
      return k.b; },
    montage: () => [["Montants", ["Montant"]], ["Cadres de plateau", ["Cadre de plateau"]], ["Plateaux", ["Plateau", "Plateau (tôle)"]]],
    quinc: (p) => [["Roulettes Ø50–75 dont 2 à frein", 4], ["Vis 5×70 / 4×40", 12 * p.n], ["Poignée (facultatif)", 1]],
    etapes: (p) => [k0(p) + " deux échelles de côté (montants + traverses de cadre).", "Relier par les traverses longues, contrôler l'équerre.", "Poser les plateaux, fixer les roulettes sous les montants (platine vissée)."],
  };
  function k0(p) { return p.structure === "bois" ? "Coller-visser" : "Souder ou boulonner"; }

  GEN.lit_cadre = {
    titre: "Cadre de lit + sommier à lattes", cat: "Maison", mots: "chambre couchage matelas sommier",
    resume: "Cadre en planches sur 4 pieds (+ pieds centraux), lattes de sommier. Option cadre acier.",
    params: [DIM("Lm", "Longueur du matelas", 1900, 2000, 1900), DIM("lm", "Largeur du matelas", 900, 1800, 1400), DIM("H", "Hauteur du cadre", 250, 450, 350), pBois("pin", BOIS_INT), pStruct()],
    build(p) { const k = K(p), { Lm, lm, H } = p, e = k.e, L = Lm + 2 * e + 10, l = lm + 2 * e + 10, w = k.met ? 40 : 70;
      legs4(L, l, 0, w).forEach(([x, y]) => k.st("Pied", true, x, y, 0, w, w, H));
      if (lm > 1200) { k.st("Pied central", true, L / 2 - w / 2, 0, 0, w, w, H); k.st("Pied central", true, L / 2 - w / 2, l - w, 0, w, w, H); }
      k.pl("Longeron", w, 0, H - k.w, L - 2 * w, e, k.w); k.pl("Longeron", w, l - e, H - k.w, L - 2 * w, e, k.w);
      k.pl("Traverse tête/pied", 0, w, H - k.w, e, l - 2 * w, k.w); k.pl("Traverse tête/pied", L - e, w, H - k.w, e, l - 2 * w, k.w);
      k.ta("Tasseau support de lattes", w, e, H - k.w, L - 2 * w, 45, 45); k.ta("Tasseau support de lattes", w, l - e - 45, H - k.w, L - 2 * w, 45, 45);
      if (lm > 1200) k.st("Poutre centrale", true, w, l / 2 - w / 2, H - k.w + 45 - w, L - 2 * w, w, w);
      const nl = Math.max(2, Math.floor((L - 2 * e) / (k.w + 60))); for (let i = 0; i < nl; i++) k.pl("Latte de sommier", e + 20 + i * (L - 2 * e - 40 - k.w) / (nl - 1), e, H - k.w + 45, k.w, l - 2 * e, e);
      return k.b; },
    montage: () => [["Pieds + longerons", ["Pied", "Longeron"]], ["Traverses tête et pied", ["Traverse tête/pied", "Pied central"]], ["Tasseaux et poutre centrale", ["Tasseau support de lattes", "Poutre centrale"]], ["Lattes", ["Latte de sommier"]]],
    quinc: () => [["Ferrures de lit (démontable) ou vis 6×100", 8], ["Vis 5×60 (tasseaux)", 30], ["Vis 4×30 (lattes)", 60]],
    etapes: () => ["Débiter, poncer, arrondir les arêtes visibles.", "Visser les longerons sur les pieds (ferrures de lit pour pouvoir démonter).", "Fixer les traverses de tête et de pied, contrôler les diagonales.", "Visser les tasseaux supports, poser la poutre centrale (lit > 120).", "Visser les lattes avec un espacement régulier (≤ 60 mm)."],
  };

  GEN.tabouret_haut = {
    titre: "Tabouret haut / de bar", cat: "Maison", mots: "chaise bar cuisine ilot siege",
    resume: "Assise carrée, 4 pieds et repose-pieds, en tasseau ou tube acier.",
    params: [DIM("H", "Hauteur d'assise", 600, 800, 650), DIM("C", "Côté de l'assise", 300, 380, 340, { snap: "plateau", gap: 3, long: true }), pBois("pin", BOIS_INT), pStruct(true), pPlat("jointif"), pAj()],
    build(p) { const k = K(p), { H, C } = p, hp = H - k.se, w = k.sw(false);
      k.plateau("Assise", 0, 0, hp, C, C); legs4(C, C, 15, w).forEach(([x, y]) => k.st("Pied", false, x, y, 0, w, w, hp));
      cadre(k, "Ceinture", C, C, 15, w, hp - w - 10, 0, false); cadre(k, "Repose-pieds", C, C, 15, w, 280, 0, false); return k.b; },
    montage: () => [["Pieds + ceinture", ["Pied", "Ceinture"]], ["Repose-pieds", ["Repose-pieds"]], ["Assise", ["Assise", "Assise (tôle)"]]],
    quinc: (p) => p.structure === "bois" ? [["Vis 5×70", 16], ["Colle à bois", 1]] : [["Vis 5×25", 8], ["Embouts / patins", 4]],
    etapes: (p) => [p.structure === "bois" ? "Coller-visser ceintures et repose-pieds entre les pieds (vis en quinconce)." : "Souder deux cadres opposés puis les relier ; contrôler qu'il ne boite pas, peindre.", "Assise : lames collées sur chant, poncée, arêtes arrondies.", "Fixer l'assise par dessous."],
  };

  GEN.tabouret_bas = {
    titre: "Repose-pieds / petit tabouret", cat: "Maison", mots: "enfant marche pouf",
    resume: "Petit tabouret bas, assise en lames, pieds tasseau.",
    params: [DIM("L", "Longueur", 300, 600, 400, { long: true }), DIM("l", "Largeur", 250, 400, 300, { snap: "plateau", gap: 3 }), DIM("H", "Hauteur", 200, 450, 300), pBois("pin", BOIS_ALL), pPlat("jointif"), pAj()],
    build(p) { const k = K(p), { L, l, H } = p, hp = H - k.e; k.plateau("Assise", 0, 0, hp, L, l); legs4(L, l, 20, 45).forEach(([x, y]) => k.ta("Pied", x, y, 0, 45, 45, hp)); cadre(k, "Ceinture", L, l, 20, 45, hp - 45, 0, false); return k.b; },
    montage: () => [["Pieds + ceinture", ["Pied", "Ceinture"]], ["Assise", ["Assise"]]],
    quinc: () => [["Vis 5×70", 8], ["Vis 4×40", 8], ["Colle", 1]],
    etapes: () => ["Assembler pieds et ceinture (colle + vis).", "Visser l'assise, arrondir les arêtes, finition."],
  };

  GEN.echelle_deco = {
    titre: "Échelle déco / porte-serviettes", cat: "Maison", mots: "salle de bain plaid serviette deco",
    resume: "2 montants et barreaux, posée contre le mur.",
    params: [DIM("H", "Hauteur", 1200, 2000, 1600), DIM("l", "Largeur", 300, 600, 450), NB("n", "Barreaux", 3, 7, 5), pBois("pin", BOIS_INT), pStruct()],
    build(p) { const k = K(p), { H, l, n } = p, w = k.met ? 30 : 45;
      k.st("Montant", false, 0, 0, 0, w, w, H); k.st("Montant", false, l - w, 0, 0, w, w, H);
      for (let i = 0; i < n; i++) k.st("Barreau", false, w, 0, R(250 + i * (H - 400) / (n - 1)), l - 2 * w, k.met ? 20 : 30, k.met ? 20 : 30); return k.b; },
    montage: () => [["Montants", ["Montant"]], ["Barreaux", ["Barreau"]]],
    quinc: () => [["Vis 5×70 ou tourillons Ø10", 12], ["Patins anti-dérapants", 2], ["Fixation murale discrète", 1]],
    etapes: () => ["Tracer la position des barreaux sur les deux montants serrés ensemble.", "Assembler (vis, tourillons ou soudure), poncer, finition."],
  };

  // ===================== RANGEMENT =====================
  GEN.etagere_indus = {
    titre: "Étagère atelier / industrielle", cat: "Rangement", mots: "rayonnage cave garage bibliotheque",
    resume: "Tablettes en lames sur échelles en tasseau, montants en tube, ou tout acier.",
    params: [DIM("L", "Largeur", 600, 1600, 1000, { long: true }), DIM("H", "Hauteur", 800, 2000, 1800), DIM("P", "Profondeur", 250, 500, 300, { snap: "plateau", gap: 5 }), NB("n", "Nombre de tablettes", 3, 7, 5), pBois("pin", BOIS_ALL), pStruct(true), pPlat("lames"), pAj(), pCharge("normale")],
    build(p) { const k = K(p), { L, H, P: Pp, n } = p, w = k.sw(false);
      legs4(L, Pp, 0, w).forEach(([x, y]) => k.st("Montant", false, x, y, 0, w, w, H));
      for (let i = 0; i < n; i++) { const z = R(80 + i * ((H - 80 - k.se - w) / (n - 1))); [0, L - w].forEach((x) => k.st("Traverse de tablette", false, x, w, z, w, Pp - 2 * w, w)); k.plateau("Tablette", 0, 0, z + w, L, Pp, 5); }
      k.st("Raidisseur arrière", false, w, Pp - w, H - w, L - 2 * w, w, w); k.st("Raidisseur arrière", false, w, Pp - w, 80, L - 2 * w, w, w);
      appuis(w, L - w, portee(p, k.se, k.tm ? "tole" : "massif"), "Tablettes").forEach((x) => { k.st("Montant intermédiaire", false, x - w / 2, 0, 0, w, w, H); k.st("Montant intermédiaire", false, x - w / 2, Pp - w, 0, w, w, H); for (let i = 0; i < n; i++) { const z = R(80 + i * ((H - 80 - k.se - w) / (n - 1))); k.st("Traverse de tablette", false, x - w / 2, w, z, w, Pp - 2 * w, w); } });
      return k.b; },
    montage: () => [["Échelles de côté", ["Montant", "Montant intermédiaire", "Traverse de tablette"]], ["Raidisseurs", ["Raidisseur arrière"]], ["Tablettes", ["Tablette", "Tablette (tôle)"]]],
    quinc: (p) => [["Vis 5×70 / 5×30", p.n * 8 + 8], ["Vis 4×40 (tablettes)", p.n * 8], ["Fixation murale + équerres", 2]],
    etapes: (p) => [k0(p) + " les deux échelles de côté (montants + traverses).", "Relier par les raidisseurs arrière, contrôler les diagonales.", "Poser et visser les tablettes.", "Fixer au mur (obligatoire au-delà de 1,5 m)."],
  };

  GEN.bibliotheque = {
    titre: "Bibliothèque / meuble à cases", cat: "Rangement", mots: "livres etagere caisson colonne",
    resume: "Caisson en panneau ou planches collées, tablettes, dos en contreplaqué 5 mm.",
    params: [DIM("L", "Largeur", 400, 1200, 800), DIM("H", "Hauteur", 600, 2200, 1800), DIM("P", "Profondeur", 250, 400, 300, { snap: "pan" }), NB("n", "Tablettes intérieures", 1, 7, 4), pPan("CP18"), pBois("pin", BOIS_INT), pAj(), pCharge("normale")],
    build(p) { const k = K(p), { L, H, P: Pp, n } = p, e = k.pe;
      k.pa("Côté", 0, 0, 0, e, Pp, H); k.pa("Côté", L - e, 0, 0, e, Pp, H); k.pa("Dessus / dessous", e, 0, H - e, L - 2 * e, Pp, e); k.pa("Dessus / dessous", e, 0, 50, L - 2 * e, Pp, e);
      k.pa("Socle", e, 0, 0, L - 2 * e, e, 50);
      const por = portee(p, e, p.panneau === "lames" ? "massif" : "panneau"), nc = Math.max(1, Math.ceil((L - 2 * e) / por)), cw = (L - 2 * e - (nc - 1) * e) / nc;
      if (nc > 1) note(`Tablettes : ${nc - 1} séparation(s) verticale(s) ajoutée(s) pour limiter la portée à ${R(cw)} mm (maxi ≈ ${por} mm pour ce panneau et cette charge).`);
      for (let c = 1; c < nc; c++) k.pa("Séparation", R(e + c * cw + (c - 1) * e), 0, 50 + e, e, Pp - 5, H - 50 - 2 * e);
      for (let c = 0; c < nc; c++) for (let i = 1; i <= n; i++) k.pa("Tablette", R(e + c * (cw + e)), 0, R(50 + i * (H - 50 - e) / (n + 1)), R(cw), Pp - 10, e);
      k.fond("Dos", e, Pp - 5, 50 + e, L - 2 * e, 5, H - 50 - 2 * e); return k.b; },
    montage: () => [["Côtés + dessous + socle", ["Côté", "Socle"]], ["Dessus et dessous", ["Dessus / dessous"]], ["Séparations et dos (raidit le meuble)", ["Séparation", "Dos"]], ["Tablettes", ["Tablette"]]],
    quinc: (p) => [["Vis 4×40 ou tourillons Ø8", 24 + p.n * 4], ["Taquets d'étagère Ø5", p.n * 4], ["Pointes 20 mm (dos)", 40], ["Fixation murale anti-basculement", 2]],
    etapes: () => ["Faire découper les panneaux en magasin (plan de découpe).", "Gabarit de perçage pour les taquets (trous Ø5 tous les 32 mm) sur les côtés, avant assemblage.", "Assembler côtés, dessus, dessous et socle (vis pré-percées noyées ou tourillons + colle).", "Clouer le dos en contrôlant l'équerre : il bloque le meuble.", "Poser les tablettes sur taquets, fixer au mur."],
  };

  GEN.meuble_tv = {
    titre: "Meuble TV / bas à cases", cat: "Rangement", mots: "salon television bahut buffet bas",
    resume: "Caisson long et bas à plusieurs cases, sur pieds tasseau ou acier.",
    params: [DIM("L", "Longueur", 800, 2000, 1400), DIM("H", "Hauteur caisson", 300, 600, 400), DIM("P", "Profondeur", 300, 500, 400, { snap: "pan" }), NB("n", "Nombre de cases", 2, 5, 3), DIM("hp", "Hauteur des pieds", 0, 250, 120), pPan("CP18"), pBois("pin", BOIS_INT), pStruct(), pAj()],
    build(p) { const k = K(p), { L, H, P: Pp, n, hp } = p, e = k.pe;
      if (hp > 0) legs4(L, Pp, 30, k.met ? 30 : 45).forEach(([x, y]) => k.st("Pied", false, x, y, 0, k.met ? 30 : 45, k.met ? 30 : 45, hp));
      k.pa("Dessous", 0, 0, hp, L, Pp, e); k.pa("Dessus", 0, 0, hp + H - e, L, Pp, e); k.pa("Côté", 0, 0, hp + e, e, Pp, H - 2 * e); k.pa("Côté", L - e, 0, hp + e, e, Pp, H - 2 * e);
      for (let i = 1; i < n; i++) k.pa("Séparation", R(i * (L - e) / n), 0, hp + e, e, Pp - 5, H - 2 * e);
      k.fond("Dos", e, Pp - 5, hp + e, L - 2 * e, 5, H - 2 * e); return k.b; },
    montage: () => [["Pieds sous le dessous", ["Pied", "Dessous"]], ["Côtés et séparations", ["Côté", "Séparation"]], ["Dos", ["Dos"]], ["Dessus", ["Dessus"]]],
    quinc: (p) => [["Vis 4×40 ou tourillons", 16 + p.n * 4], ["Pointes (dos)", 30], ["Passe-câbles Ø60 (facultatif)", 2]],
    etapes: () => ["Découpe des panneaux en magasin.", "Assembler dessous, côtés et séparations (tourillons ou vis noyées), puis le dessus.", "Clouer le dos d'équerre ; percer les passe-câbles.", "Visser les pieds, finition des chants."],
  };

  GEN.cube = {
    titre: "Cubes de rangement empilables", cat: "Rangement", mots: "casier module case boite",
    resume: "Modules carrés en panneau à empiler ou fixer au mur.",
    params: [DIM("C", "Côté extérieur", 250, 450, 350), DIM("P", "Profondeur", 250, 400, 320), NB("n", "Nombre de cubes", 1, 9, 4), pPan("CP18"), pBois("pin", BOIS_INT)],
    build(p) { const k = K(p), { C, P: Pp, n } = p, e = k.pe, cols = Math.min(3, n);
      for (let i = 0; i < n; i++) { const x = (i % cols) * C, z = Math.floor(i / cols) * C;
        k.pa("Dessus / dessous", x, 0, z, C, Pp, e); k.pa("Dessus / dessous", x, 0, z + C - e, C, Pp, e); k.pa("Côté", x, 0, z + e, e, Pp, C - 2 * e); k.pa("Côté", x + C - e, 0, z + e, e, Pp, C - 2 * e); }
      return k.b; },
    montage: () => [["Dessus et dessous", ["Dessus / dessous"]], ["Côtés", ["Côté"]]],
    quinc: (p) => [["Vis 4×40", p.n * 8], ["Serre-joints pour les relier ou vis 4×30", p.n * 2]],
    etapes: () => ["Découpe en magasin : toutes les pièces sont identiques par lot.", "Assembler chaque cube (côtés entre dessus et dessous), colle + vis.", "Empiler et relier les cubes entre eux par vis 4×30, fixer au mur."],
  };

  GEN.etagere_murale = {
    titre: "Étagères murales flottantes", cat: "Rangement", mots: "mur cuisine salon planche",
    resume: "Tablettes en planche posées sur tasseaux vissés au mur (fixation invisible).",
    params: [DIM("L", "Longueur", 400, 2000, 900), DIM("P", "Profondeur", 140, 300, 200), NB("n", "Nombre d'étagères", 1, 6, 3), DIM("ec", "Écart entre étagères", 250, 450, 350), pBois("chene", BOIS_INT)],
    build(p) { const k = K(p), { L, P: Pp, n, ec } = p, e = k.e;
      for (let i = 0; i < n; i++) { const z = i * ec; k.ta("Tasseau mural", 20, 0, z, L - 40, 30, 45); lattes(Pp, k.w, 0).forEach((s) => k.pl("Tablette", 0, s.pos, z + 45, L, s.w, e)); k.pl("Bandeau avant", 0, Pp - e, z, L, e, 45); }
      return k.b; },
    montage: () => [["Tasseaux vissés au mur (niveau)", ["Tasseau mural"]], ["Tablettes", ["Tablette"]], ["Bandeau avant (cache le tasseau)", ["Bandeau avant"]]],
    quinc: (p) => [["Chevilles + vis 6×80 adaptées au mur", p.n * Math.ceil(p.L / 300)], ["Vis 4×40 (tablette sur tasseau)", p.n * 6], ["Colle", 1]],
    etapes: () => ["Choisir les chevilles selon le mur (béton, brique creuse, placo : chevilles métalliques).", "Visser le tasseau au mur bien de niveau, tous les 30 cm.", "Coller-visser la tablette sur le tasseau, puis le bandeau avant.", "Charge conseillée : 15–20 kg par mètre."],
  };

  GEN.banc_chaussures = {
    titre: "Banc à chaussures d'entrée", cat: "Rangement", mots: "entree chaussures assise",
    resume: "Assise sur 2 côtés pleins, 2 étages à lattes pour les chaussures.",
    params: [DIM("L", "Longueur", 600, 1400, 900), DIM("P", "Profondeur", 300, 400, 340, { snap: "pan" }), DIM("H", "Hauteur d'assise", 420, 500, 460), pPan("lames"), pBois("pin", BOIS_INT), pAj()],
    build(p) { const k = K(p), { L, P: Pp, H } = p, e = k.pe;
      k.pa("Côté", 0, 0, 0, e, Pp, H - k.e); k.pa("Côté", L - e, 0, 0, e, Pp, H - k.e); k.plateau("Assise", 0, 0, H - k.e, L, Pp, 0);
      [60, R(H / 2)].forEach((z, i) => { k.ta("Tasseau support", e, 0, z, 45, Pp, 45); k.ta("Tasseau support", L - e - 45, 0, z, 45, Pp, 45); lattes(Pp, 70, 25).forEach((s) => k.ta("Latte étage " + (i + 1), e, s.pos, z + 45, L - 2 * e, s.w, 20)); });
      k.ta("Traverse arrière", e, Pp - 45, H - k.e - 45, L - 2 * e, 45, 45); return k.b; },
    montage: () => [["Côtés + tasseaux supports", ["Côté", "Tasseau support"]], ["Traverse arrière", ["Traverse arrière"]], ["Lattes des étages", ["Latte étage 1", "Latte étage 2"]], ["Assise", ["Assise"]]],
    quinc: () => [["Vis 4×50", 40], ["Colle", 1]],
    etapes: () => ["Visser les tasseaux supports à l'intérieur des côtés (même hauteur des deux côtés).", "Relier les côtés par la traverse arrière.", "Visser les lattes (tasseaux refendus ou liteaux 20×70) avec 25 mm d'écart.", "Assise : planches vissées par dessous, arêtes arrondies."],
  };

  GEN.porte_manteau = {
    titre: "Porte-manteau mural avec tablette", cat: "Rangement", mots: "entree vestes patere",
    resume: "Planche murale avec patères et tablette à chapeaux sur consoles.",
    params: [DIM("L", "Longueur", 400, 1600, 800), NB("n", "Nombre de patères", 3, 10, 5), DIM("P", "Profondeur tablette", 150, 300, 220), pBois("chene", BOIS_INT)],
    build(p) { const k = K(p), { L, P: Pp } = p, e = k.e; k.pl("Planche murale", 0, 0, 0, L, e, k.w); k.pl("Tablette", 0, 0, k.w, L, Pp, e);
      [30, L - 30 - e].forEach((x) => k.pl("Console", x, e, k.w - 100, e, Pp - e - 20, 100)); return k.b; },
    montage: () => [["Planche murale fixée au mur", ["Planche murale"]], ["Consoles", ["Console"]], ["Tablette", ["Tablette"]]],
    quinc: (p) => [["Patères (métal ou bois)", p.n], ["Vis 6×80 + chevilles", 4], ["Vis 4×40", 8]],
    etapes: () => ["Visser les patères sur la planche (espacement régulier) avant la pose.", "Fixer la planche au mur (4 chevilles adaptées).", "Visser les consoles puis la tablette."],
  };

  GEN.coffre_jouets = {
    titre: "Coffre à jouets / malle", cat: "Rangement", mots: "enfant coffre malle linge",
    resume: "Caisse en panneau ou planches, couvercle sur charnières à frein, roulettes.",
    params: [DIM("L", "Longueur", 500, 1200, 800), DIM("P", "Profondeur", 350, 600, 450), DIM("H", "Hauteur", 350, 600, 450), pPan("lames"), pBois("pin", BOIS_INT)],
    build(p) { const k = K(p), { L, P: Pp, H } = p, e = k.pe;
      k.pa("Face avant/arrière", 0, 0, 0, L, e, H - e); k.pa("Face avant/arrière", 0, Pp - e, 0, L, e, H - e); k.pa("Côté", 0, e, 0, e, Pp - 2 * e, H - e); k.pa("Côté", L - e, e, 0, e, Pp - 2 * e, H - e);
      k.pa("Fond", e, e, 20, L - 2 * e, Pp - 2 * e, e); k.pa("Couvercle", 0, 0, H - e, L, Pp, e); return k.b; },
    montage: () => [["Faces + côtés", ["Face avant/arrière", "Côté"]], ["Fond (sur tasseaux)", ["Fond"]], ["Couvercle", ["Couvercle"]]],
    quinc: () => [["Charnières piano ou 2 charnières", 2], ["Compas à frein de couvercle (sécurité enfants)", 2], ["Poignées", 2], ["Vis 4×40", 30], ["Roulettes (facultatif)", 4]],
    etapes: () => ["Assembler les 4 faces (vis + colle), contrôler l'équerre.", "Visser le fond sur tasseaux intérieurs.", "Poser le couvercle : charnières + compas à frein OBLIGATOIRE pour un coffre d'enfant (évite qu'il retombe).", "Percer 2 trous d'aération Ø10 ; arêtes arrondies, finition sans solvant."],
  };

  GEN.portant = {
    titre: "Portant à vêtements", cat: "Rangement", mots: "penderie dressing cintre vetement",
    resume: "2 montants sur pieds en T, barre de penderie, tablette basse.",
    params: [DIM("L", "Longueur", 800, 1800, 1200), DIM("H", "Hauteur", 1400, 1900, 1650), DIM("P", "Profondeur des pieds", 350, 550, 450), pBois("pin", BOIS_INT), pStruct()],
    build(p) { const k = K(p), { L, H, P: Pp } = p, w = k.met ? 30 : 45;
      [0, L - w].forEach((x) => { k.st("Pied", false, x, 0, 0, w, Pp, w); k.st("Montant", false, x, Pp / 2 - w / 2, w, w, w, H - w); });
      k.st("Barre de penderie", false, w, Pp / 2 - w / 2, H - w, L - 2 * w, w, w); k.st("Traverse basse", false, w, 0, 0, L - 2 * w, w, w); k.st("Traverse basse", false, w, Pp - w, 0, L - 2 * w, w, w);
      k.plateau("Tablette basse", w, w, w, L - 2 * w, Pp - 2 * w, 10);
      appuis(w, L - w, portee(p, k.e, "massif"), "Tablette basse").forEach((x) => k.st("Traverse sous tablette", false, x - w / 2, w, 0, w, Pp - 2 * w, w)); return k.b; },
    montage: () => [["Pieds en T", ["Pied", "Montant"]], ["Traverses basses + tablette", ["Traverse basse", "Tablette basse"]], ["Barre de penderie", ["Barre de penderie"]]],
    quinc: () => [["Vis 5×70 / équerres", 16], ["Patins", 4]],
    etapes: (p) => [k0(p) + " chaque montant sur son pied (renfort équerre).", "Relier par les traverses basses et la tablette.", "Poser la barre en haut ; vérifier la stabilité chargé."],
  };

  // ===================== JARDIN =====================
  GEN.banc_commerce = {
    titre: "Banc", cat: "Jardin", mots: "assise exterieur terrasse",
    resume: "Assise en lames sur pieds bois ou cadres en tube acier.",
    params: [DIM("L", "Longueur", 800, 2400, 1400, { long: true }), DIM("P", "Profondeur d'assise", 300, 450, 350, { snap: "plateau", gap: 6 }), DIM("H", "Hauteur d'assise", 400, 480, 450), pBois("douglas", BOIS_EXT), pStruct(), pPlat("lames"), pAj(), pCharge("normale")],
    build(p) { const k = K(p), { L, P: Pp, H } = p, e = k.e, hp = H - e;
      k.plateau("Assise", 0, 0, hp, L, Pp, 6);
      const mid = appuis(k.met ? 120 : 110, k.met ? L - 120 : L - 110, portee(p, k.e, "massif"), "Assise");
      if (k.met) { [80, L - 120].concat(mid.map((x) => x - 20)).forEach((x) => { k.tu(40, "Cadre – montant", x, 20, 0, 40, 40, hp - 40); k.tu(40, "Cadre – montant", x, Pp - 60, 0, 40, 40, hp - 40); k.tu(40, "Cadre – traverse haute", x, 20, hp - 40, 40, Pp - 40, 40); k.tu(40, "Cadre – traverse basse", x, 60, 0, 40, Pp - 120, 40); }); k.tu(40, "Longeron", 120, Pp / 2 - 20, hp - 40, L - 240, 40, 40); }
      else { legs4(L, Pp, 40, 70).forEach(([x, y]) => k.ca("Pied", x, y, 0, 70, 70, hp)); k.pl("Traverse d'assise", 40, 110, hp - 100, 70, Pp - 220, 100); k.pl("Traverse d'assise", L - 110, 110, hp - 100, 70, Pp - 220, 100);
        mid.forEach((x) => { k.ca("Pied", x - 35, 40, 0, 70, 70, hp); k.ca("Pied", x - 35, Pp - 110, 0, 70, 70, hp); k.pl("Traverse d'assise", x - 35, 110, hp - 100, 70, Pp - 220, 100); }); k.pl("Longeron", 110, Pp / 2 - e / 2, hp - 100 - k.w, L - 220, e, k.w); }
      return k.b; },
    montage: (p) => p.structure === "metal" ? [["Cadres acier", ["Cadre – montant", "Cadre – traverse haute", "Cadre – traverse basse"]], ["Longeron", ["Longeron"]], ["Assise", ["Assise"]]] : [["Piétements", ["Pied", "Traverse d'assise"]], ["Longeron", ["Longeron"]], ["Assise", ["Assise"]]],
    quinc: (p) => p.structure === "metal" ? [["Vis inox 5×30", 12], ["Patins", 4]] : [["Vis inox 6×80", 16], ["Vis inox 5×50", 24]],
    etapes: () => ["Assembler les deux piétements (ou souder les cadres).", "Relier par le longeron.", "Arrondir les arêtes de l'assise, poncer.", "Visser les lames avec 6 mm de jeu (vis inox).", "Saturateur 2 couches."],
  };

  GEN.banc_dossier = {
    titre: "Banc avec dossier", cat: "Jardin", mots: "assise exterieur terrasse dossier",
    resume: "Banc de jardin avec dossier droit légèrement reculé et accoudoirs.",
    params: [DIM("L", "Longueur", 1000, 2000, 1400), DIM("P", "Profondeur d'assise", 400, 500, 450), DIM("H", "Hauteur d'assise", 400, 460, 430), pBois("douglas", BOIS_EXT), pPlat("lames"), pAj(), pCharge("normale")],
    build(p) { const k = K(p), { L, P: Pp, H } = p, e = k.e, hp = H - e;
      [0, L - 70].forEach((x) => { k.ca("Pied avant", x, 0, 0, 70, 70, hp + 220); k.ca("Pied arrière / dossier", x, Pp - 70, 0, 70, 70, hp + 450); k.pl("Traverse d'assise", x, 70, hp - 100, 70, Pp - 140, 100); k.pl("Accoudoir", x - 10, -20, hp + 220, 90, Pp + 20, e); });
      k.plateau("Assise", 70, 0, hp, L - 140, Pp - 70, 6); k.pl("Longeron", 70, Pp / 2, hp - 100 - k.w, L - 140, e, k.w);
      appuis(70, L - 70, portee(p, k.e, "massif"), "Assise").forEach((x) => { k.ca("Pied central", x - 35, 0, 0, 70, 70, hp - 100); k.ca("Pied central", x - 35, Pp - 140, 0, 70, 70, hp - 100); k.pl("Traverse d'assise", x - 35, 70, hp - 100, 70, Pp - 140, 100); });
      [hp + 120, hp + 300].forEach((z) => k.pl("Lame de dossier", 70, Pp - 70 - e, z, L - 140, e, k.w)); return k.b; },
    montage: () => [["Côtés : pieds + traverse", ["Pied avant", "Pied arrière / dossier", "Traverse d'assise", "Pied central"]], ["Longeron", ["Longeron"]], ["Assise", ["Assise"]], ["Dossier et accoudoirs", ["Lame de dossier", "Accoudoir"]]],
    quinc: () => [["Vis inox 6×80", 16], ["Vis inox 5×50", 40], ["Boulons TRCC M8×100 (côtés)", 8]],
    etapes: () => ["Assembler les deux côtés (pieds + traverse d'assise), boulons TRCC.", "Relier par le longeron, contrôler l'équerre.", "Poser l'assise puis les lames de dossier et les accoudoirs.", "Arrondir toutes les arêtes, saturateur."],
  };

  GEN.jardiniere = {
    titre: "Jardinière", cat: "Jardin", mots: "bac fleurs plantes pot",
    resume: "Planches empilées sur tasseaux d'angle, fond à claire-voie, petits pieds.",
    params: [DIM("L", "Longueur", 600, 2000, 1000), DIM("l", "Largeur", 300, 800, 400), NB("rangs", "Rangs de planches", 2, 5, 3), pBois("autoclave", BOIS_EXT)],
    build(p) { const k = K(p), { L, l, rangs } = p, e = k.e, h = k.w, H = rangs * h + 50;
      for (let r = 0; r < rangs; r++) { const z = 50 + r * h; k.pl("Paroi longue", 0, 0, z, L, e, h); k.pl("Paroi longue", 0, l - e, z, L, e, h); k.pl("Paroi courte", 0, e, z, e, l - 2 * e, h); k.pl("Paroi courte", L - e, e, z, e, l - 2 * e, h); }
      legs4(L, l, e, 45).forEach(([x, y]) => k.ta("Tasseau d'angle / pied", x, y, 0, 45, 45, H));
      k.ta("Support de fond", e + 45, e, 50, L - 2 * e - 90, 45, 45); k.ta("Support de fond", e + 45, l - e - 45, 50, L - 2 * e - 90, 45, 45);
      lattes(l - 2 * e, k.w, 10).forEach((s) => k.pl("Fond", e, e + s.pos, 95, L - 2 * e, s.w, e)); return k.b; },
    montage: () => [["Tasseaux d'angle + parois longues", ["Tasseau d'angle / pied", "Paroi longue"]], ["Parois courtes", ["Paroi courte"]], ["Supports et fond", ["Support de fond", "Fond"]]],
    autresFourn: (p) => [["Géotextile / film à excroissances", `${R((2 * (p.L + p.l) * p.rangs * 145) / 1e5) / 10} m²`]],
    quinc: (p) => [["Vis inox 5×50", p.rangs * 16 + 16], ["Agrafes inox", 40]],
    etapes: () => ["Les tasseaux dépassent de 50 mm en bas : ce sont les pieds.", "Monter les grandes faces à plat sur les tasseaux, puis les petites.", "Visser supports et lattes de fond (10 mm d'écart).", "Doubler de géotextile, percer des trous de drainage."],
  };

  GEN.table_culture = {
    titre: "Potager surélevé sur pieds", cat: "Jardin", mots: "carre potager table de culture balcon legumes",
    resume: "Bac à hauteur de travail (pas besoin de se baisser), fond à claire-voie.",
    params: [DIM("L", "Longueur", 800, 2000, 1200), DIM("l", "Largeur", 400, 800, 600), DIM("H", "Hauteur de travail", 700, 900, 800), NB("rangs", "Profondeur de terre (planches)", 1, 3, 2), pBois("douglas", BOIS_EXT)],
    build(p) { const k = K(p), { L, l, H, rangs } = p, e = k.e, h = k.w, zb = H - rangs * h;
      legs4(L, l, 0, 70).forEach(([x, y]) => k.ca("Pied", x, y, 0, 70, 70, H));
      for (let r = 0; r < rangs; r++) { const z = zb + r * h; k.pl("Paroi longue", 70, 0, z, L - 140, e, h); k.pl("Paroi longue", 70, l - e, z, L - 140, e, h); k.pl("Paroi courte", 0, 70, z, e, l - 140, h); k.pl("Paroi courte", L - e, 70, z, e, l - 140, h); }
      k.ta("Support de fond", 70, e, zb, L - 140, 45, 45); k.ta("Support de fond", 70, l - e - 45, zb, L - 140, 45, 45);
      lattes(l - 2 * e, k.w, 8).forEach((s) => k.pl("Fond", 70, e + s.pos, zb + 45, L - 140, s.w, e));
      k.ta("Traverse basse", 70, 0, 150, L - 140, 45, 45); k.ta("Traverse basse", 70, l - 45, 150, L - 140, 45, 45); return k.b; },
    montage: () => [["Pieds + traverses basses", ["Pied", "Traverse basse"]], ["Parois", ["Paroi longue", "Paroi courte"]], ["Supports + fond", ["Support de fond", "Fond"]]],
    autresFourn: () => [["Film à excroissances ou géotextile", "selon surface"], ["Terreau + billes d'argile (drainage)", "selon volume"]],
    quinc: () => [["Vis inox 5×70", 40], ["Agrafes inox", 40]],
    etapes: () => ["Visser les parois sur les pieds (poteaux 70×70).", "Supports de fond et lattes (écart 8 mm pour le drainage).", "Traverses basses pour la rigidité.", "Géotextile, billes d'argile puis terreau. Charge élevée : vis inox et pieds solides."],
  };

  GEN.table_rempotage = {
    titre: "Table de rempotage", cat: "Jardin", mots: "jardinage plan de travail serre",
    resume: "Plan de travail à lattes avec dosseret, étagère haute et étagère basse.",
    params: [DIM("L", "Longueur", 800, 1600, 1100), DIM("P", "Profondeur", 450, 650, 550), DIM("H", "Hauteur de travail", 800, 950, 880), pBois("autoclave", BOIS_EXT), pPlat("lames"), pAj()],
    build(p) { const k = K(p), { L, P: Pp, H } = p, e = k.e, hp = H - e;
      [[0, 0], [L - 45, 0]].forEach(([x]) => { k.ta("Pied avant", x, 0, 0, 45, 45, hp); k.ta("Pied arrière", x, Pp - 45, 0, 45, 45, H + 500); });
      cadre(k, "Ceinture", L, Pp, 0, 45, hp - 45, 0, false); cadre(k, "Cadre bas", L, Pp, 0, 45, 150, 0, false);
      k.plateau("Plan de travail", 0, 0, hp, L, Pp - 45, 5);
      appuis(45, L - 45, portee(p, k.e, "massif"), "Plan de travail").forEach((x) => k.ta("Traverse sous plan", x - 22, 45, hp - 45, 45, Pp - 135, 45));
      appuis(45, L - 45, portee(p, k.e, "massif"), "Étagères").forEach((x) => { k.ta("Traverse sous étagère", x - 22, 90, 150, 45, Pp - 180, 45); k.ta("Montant d'étagère haute", x - 22, Pp - 90, hp + k.e, 45, 45, 350); }); k.plateau("Étagère basse", 45, 45, 195, L - 90, Pp - 90, 10);
      k.pl("Dosseret", 45, Pp - 45 - e, hp + e, L - 90, e, k.w); k.pl("Étagère haute", 0, Pp - 45 - 180, H + 350, L, 180, e); return k.b; },
    montage: () => [["Pieds + ceinture", ["Pied avant", "Pied arrière", "Ceinture"]], ["Cadre bas + étagère", ["Cadre bas", "Étagère basse"]], ["Plan de travail + dosseret", ["Plan de travail", "Dosseret"]], ["Étagère haute", ["Étagère haute"]]],
    quinc: () => [["Vis inox 5×70", 30], ["Vis inox 4×40", 40], ["Crochets à outils", 4]],
    etapes: () => ["Assembler les côtés (pied avant + pied arrière haut).", "Ceinture et cadre bas, contrôler l'équerre.", "Lames du plan de travail espacées de 5 mm (la terre tombe).", "Dosseret et étagère haute sur les pieds arrière."],
  };

  GEN.nichoir = {
    titre: "Nichoir à oiseaux", cat: "Jardin", mots: "oiseau mesange nid",
    resume: "Nichoir à mésanges en planches, toit débordant ouvrable pour le nettoyage.",
    params: [DIM("H", "Hauteur", 200, 300, 250), DIM("C", "Largeur intérieure", 110, 160, 120), DIM("tr", "Diamètre du trou d'envol", 25, 35, 28, { unit: "" }), pBois("douglas", ["douglas", "autoclave", "pin", "palette"])],
    build(p) { const k = K(p), { H, C } = p, e = k.e;
      k.pl("Façade (trou d'envol)", 0, 0, 0, C + 2 * e, e, H); k.pl("Dos", 0, C + e, 0, C + 2 * e, e, H + 40); k.pl("Côté", 0, e, 0, e, C, H); k.pl("Côté", C + e, e, 0, e, C, H);
      k.pl("Fond", e, e, 0, C, C, e); k.pl("Toit", -20, -40, H + 10, C + 2 * e + 40, C + 2 * e + 40, e); return k.b; },
    montage: () => [["Dos + côtés", ["Dos", "Côté"]], ["Fond (en retrait)", ["Fond"]], ["Façade", ["Façade (trou d'envol)"]], ["Toit sur charnière", ["Toit"]]],
    quinc: (p) => [["Vis inox 3,5×35", 16], ["Charnière inox (toit ouvrant)", 1], [`Scie cloche Ø${p.tr} mm`, 1]],
    etapes: (p) => [`Percer le trou d'envol Ø${p.tr} mm (28 : mésange bleue, 32 : charbonnière) à 170 mm du fond environ.`, "Rainurer l'intérieur de la façade (griffures) pour aider les oisillons à sortir.", "Assembler sans colle ni traitement intérieur ; percer 2 trous Ø6 dans le fond.", "Fixer à 2–3 m de haut, trou orienté sud-est, à l'abri des vents dominants."],
  };

  GEN.hotel_insectes = {
    titre: "Hôtel à insectes", cat: "Jardin", mots: "abeille insectes biodiversite",
    resume: "Caisson à cases à remplir (bûches percées, tiges creuses, pommes de pin), toit débordant.",
    params: [DIM("L", "Largeur", 300, 800, 450), DIM("H", "Hauteur", 300, 1000, 500), DIM("P", "Profondeur", 120, 200, 150), NB("n", "Étages", 2, 5, 3), pBois("douglas", BOIS_EXT)],
    build(p) { const k = K(p), { L, H, P: Pp, n } = p, e = k.e;
      k.pl("Côté", 0, 0, 0, e, Pp, H); k.pl("Côté", L - e, 0, 0, e, Pp, H); k.pl("Fond", e, 0, 0, L - 2 * e, Pp, e);
      for (let i = 1; i < n; i++) k.pl("Étage", e, 0, R(i * H / n), L - 2 * e, Pp, e);
      k.pl("Séparation", R(L / 2 - e / 2), 0, e, e, Pp, R(H / n) - e); k.pl("Toit", -30, -30, H, L + 60, Pp + 40, e); k.fond("Dos (grillage ou CP)", e, Pp - 5, e, L - 2 * e, 5, H - e); return k.b; },
    montage: () => [["Côtés + fond", ["Côté", "Fond"]], ["Étages et séparations", ["Étage", "Séparation"]], ["Dos", ["Dos (grillage ou CP)"]], ["Toit", ["Toit"]]],
    autresFourn: () => [["Bûches de bois dur percées (Ø3 à 10 mm, sans traverser)", "selon cases"], ["Tiges de bambou / roseau coupées à 15 cm", "1 botte"], ["Pommes de pin, briques creuses, paille", "au choix"], ["Grillage à poules (protection oiseaux)", "1 m²"]],
    quinc: () => [["Vis inox 4×40", 30]],
    etapes: () => ["Assembler côtés, fond, étages et séparations (bois brut, pas de traitement intérieur).", "Fermer le dos, poser le toit débordant (protège de la pluie).", "Remplir chaque case d'un matériau différent ; grillage devant.", "Installer au soleil (sud / sud-est), à 30 cm du sol minimum."],
  };

  GEN.niche = {
    titre: "Niche pour chien", cat: "Jardin", mots: "chien animal abri",
    resume: "Niche isolable à plancher surélevé, toit plat incliné ouvrant.",
    params: [DIM("L", "Longueur", 600, 1300, 900), DIM("P", "Profondeur", 500, 1000, 700), DIM("H", "Hauteur intérieure", 500, 1000, 700), pBois("autoclave", BOIS_EXT), pPan("lames")],
    build(p) { const k = K(p), { L, P: Pp, H } = p, e = k.pe, z0 = 100;
      legs4(L, Pp, 0, 45).forEach(([x, y]) => k.ta("Pied / tasseau d'angle", x, y, 0, 45, 45, z0 + H));
      k.pa("Plancher", 0, 0, z0, L, Pp, e); k.pa("Paroi arrière", 0, Pp - e, z0 + e, L, e, H); k.pa("Paroi latérale", 0, 0, z0 + e, e, Pp - e, H); k.pa("Paroi latérale", L - e, 0, z0 + e, e, Pp - e, H);
      const po = R(Math.min(L * 0.45, 400)); k.pa("Façade", e, 0, z0 + e, R((L - 2 * e - po) / 2), e, H); k.pa("Façade", L - e - R((L - 2 * e - po) / 2), 0, z0 + e, R((L - 2 * e - po) / 2), e, H);
      k.pa("Linteau de porte", e + R((L - 2 * e - po) / 2), 0, z0 + e + R(H * 0.7), po, e, H - R(H * 0.7)); k.pa("Toit", -60, -80, z0 + e + H, L + 120, Pp + 120, e); return k.b; },
    montage: () => [["Pieds + plancher", ["Pied / tasseau d'angle", "Plancher"]], ["Parois", ["Paroi arrière", "Paroi latérale"]], ["Façade + linteau", ["Façade", "Linteau de porte"]], ["Toit", ["Toit"]]],
    autresFourn: () => [["Bardeau bitumé ou feutre de toiture", "surface du toit + 10 %"], ["Isolant (polystyrène 20 mm) + contreplaqué intérieur (facultatif)", "selon parois"]],
    quinc: () => [["Vis inox 5×50", 60], ["Charnières (toit ouvrant)", 2], ["Clous à bardeau", 1]],
    etapes: () => ["Plancher sur les 4 pieds : 10 cm au-dessus du sol (humidité).", "Parois vissées sur les tasseaux d'angle, porte décalée sur le côté si possible (abri du vent).", "Toit en pente d'au moins 5 % vers l'arrière, débord 60–80 mm, recouvert de bardeau.", "Aucun traitement à l'intérieur ; saturateur extérieur seulement."],
  };

  GEN.bac_sable = {
    titre: "Bac à sable avec assises", cat: "Jardin", mots: "enfant jeu sable",
    resume: "Cadre carré en planches, assises d'angle, couvercle facultatif.",
    params: [DIM("C", "Côté", 1000, 2000, 1400), NB("rangs", "Rangs de planches", 1, 3, 2), pBois("autoclave", ["autoclave", "douglas"])],
    build(p) { const k = K(p), { C, rangs } = p, e = k.e, h = k.w;
      for (let r = 0; r < rangs; r++) { const z = r * h; k.pl("Paroi", 0, 0, z, C, e, h); k.pl("Paroi", 0, C - e, z, C, e, h); k.pl("Paroi", 0, e, z, e, C - 2 * e, h); k.pl("Paroi", C - e, e, z, e, C - 2 * e, h); }
      legs4(C, C, e, 45).forEach(([x, y]) => k.ta("Tasseau d'angle", x, y, 0, 45, 45, rangs * h));
      [[0, 0], [C - 400, 0], [0, C - 400], [C - 400, C - 400]].forEach(([x, y]) => k.pl("Assise d'angle", x, y, rangs * h, 400, 400, e)); return k.b; },
    montage: () => [["Parois sur tasseaux d'angle", ["Paroi", "Tasseau d'angle"]], ["Assises d'angle", ["Assise d'angle"]]],
    autresFourn: (p) => [["Géotextile (fond, laisse passer l'eau)", `${(p.C / 1000) ** 2 + 0.5} m²`], ["Sable de jeu lavé", `${Math.round((p.C / 1000) ** 2 * 0.25 * 1.6 * 10) / 10} t (25 cm d'épaisseur)`], ["Bâche / couvercle (chats)", "1"]],
    quinc: (p) => [["Vis inox 5×50", p.rangs * 16 + 16]],
    etapes: () => ["Bois classe 4 sans arsenic ; arêtes très arrondies, ponçage soigné (échardes).", "Assembler les parois sur les tasseaux d'angle.", "Assises d'angle vissées par dessus.", "Géotextile au fond, sable de jeu ; couvrir la nuit (chats)."],
  };

  // ===================== ATELIER =====================
  GEN.etabli_commerce = {
    titre: "Établi robuste", cat: "Atelier", mots: "plan de travail garage",
    resume: "Plateau en panneau 2 × 18 mm, pieds carrelet ou tube acier, étagère basse.",
    params: [DIM("L", "Longueur", 1200, 2400, 1800), DIM("P", "Profondeur", 600, 800, 700), DIM("H", "Hauteur", 850, 950, 900), pPan("CP18"), pBois("pin", BOIS_ALL), pStruct()],
    build(p) { const k = K(p), { L, P: Pp, H } = p, met = k.met, w = met ? 40 : 70, hp = H - 2 * k.pe;
      k.pa("Plateau (2 couches collées)", 0, 0, hp, L, Pp, k.pe); k.pa("Plateau (2 couches collées)", 0, 0, hp + k.pe, L, Pp, k.pe);
      legs4(L, Pp, 50, w).forEach(([x, y]) => k.st("Pied", true, x, y, 0, w, w, hp));
      if (met) { [50, Pp - 90].forEach((y) => { k.tu(40, "Ceinture longue", 90, y, hp - 40, L - 180, 40, 40); k.tu(40, "Rail bas", 90, y, 150, L - 180, 40, 40); }); [50, L - 90].forEach((x) => { k.tu(40, "Ceinture courte", x, 90, hp - 40, 40, Pp - 180, 40); k.tu(40, "Rail bas court", x, 90, 150, 40, Pp - 180, 40); }); }
      else { [50, Pp - 50 - k.e].forEach((y) => { k.pl("Ceinture longue", 120, y, hp - k.w, L - 240, k.e, k.w); k.pl("Rail bas", 120, y, 150, L - 240, k.e, k.w); }); [50, L - 50 - k.e].forEach((x) => k.pl("Ceinture courte", x, 120, hp - k.w, k.e, Pp - 240, k.w)); }
      k.pa("Étagère basse", 50 + w, 50 + w, met ? 190 : 150 + k.w, L - 100 - 2 * w, Pp - 100 - 2 * w, k.pe); return k.b; },
    montage: () => [["Pieds + ceintures", ["Pied", "Ceinture longue", "Ceinture courte"]], ["Rails bas + étagère", ["Rail bas", "Rail bas court", "Étagère basse"]], ["Plateau contrecollé", ["Plateau (2 couches collées)"]]],
    quinc: (p) => p.structure === "metal" ? [["Vis 5×40", 30], ["Vérins de réglage M10", 4]] : [["Boulons TRCC M10×120 + rondelles", 8], ["Vis 5×50", 40], ["Colle D3 (contrecollage)", 1]],
    etapes: (p) => ["Faire découper les panneaux en magasin.", p.structure === "metal" ? "Souder les deux cadres d'extrémité puis les longerons, pattes percées Ø6 ; peindre." : "Boulonner les ceintures sur les pieds (TRCC M10), puis les rails bas.", "Contrecoller les 2 plaques du plateau (colle au rouleau + vis tous les 200 mm).", "Visser le plateau par dessous, poser l'étagère.", "Huile dure sur le plateau."],
  };

  GEN.treteaux = {
    titre: "Paire de tréteaux", cat: "Atelier", mots: "support chevalet table temporaire",
    resume: "2 tréteaux à poutre et pieds écartés, en tasseau ou tube.",
    params: [DIM("L", "Longueur de poutre", 600, 1200, 900), DIM("H", "Hauteur", 650, 850, 750), DIM("P", "Écartement des pieds", 450, 700, 550), pBois("pin", BOIS_ALL), pStruct()],
    build(p) { const k = K(p), { L, H, P: Pp } = p, w = k.met ? 40 : 70;
      [0, Pp + 400].forEach((y0) => { k.st("Poutre", true, 0, y0 + Pp / 2 - w / 2, H - w, L, w, w);
        const s2 = k.sw(false); [[60, y0], [L - 60 - s2, y0], [60, y0 + Pp - s2], [L - 60 - s2, y0 + Pp - s2]].forEach(([x, y]) => k.st("Pied", false, x, y, 0, s2, s2, H - w));
        [y0, y0 + Pp - s2].forEach((y) => k.st("Entretoise", false, 60 + s2, y, 250, L - 120 - 2 * s2, s2, s2)); [60, L - 60 - s2].forEach((x) => k.st("Traverse de pied", false, x, y0 + s2, H - w - s2, s2, Pp - 2 * s2, s2)); });
      return k.b; },
    montage: () => [["Pieds + traverses de pied", ["Pied", "Traverse de pied"]], ["Entretoises", ["Entretoise"]], ["Poutre", ["Poutre"]]],
    quinc: () => [["Vis 6×80", 24], ["Vis 5×60", 32], ["Colle", 1]],
    etapes: () => ["Pieds inclinés de 8–15° (coupe d'angle en haut et en bas) pour la stabilité.", "Assembler les pieds deux par deux avec la traverse de pied.", "Visser les pieds sur la poutre, puis les entretoises.", "Charge : ≈ 150 kg par paire en pin 70×70."],
  };

  GEN.panneau_outils = {
    titre: "Panneau mural à outils (tasseaux biseautés)", cat: "Atelier", mots: "rangement outils mur garage french cleat tasseau biseaute",
    resume: "Panneau vissé au mur + rangées de tasseaux biseautés à 45° : on y accroche des supports (boîtes, porte-perceuses, étagères…) déplaçables à volonté.",
    params: [DIM("L", "Largeur", 600, 2400, 1200), DIM("H", "Hauteur", 400, 1220, 900), NB("n", "Rangées de tasseaux", 2, 8, 5), pPan("CP18"), pBois("pin", BOIS_ALL)],
    build(p) { const k = K(p), { L, H, n } = p; k.pa("Panneau mural", 0, 0, 0, L, k.pe, H);
      const zs = []; for (let i = 0; i < n; i++) { const z = R(60 + i * (H - 140) / Math.max(1, n - 1)); zs.push(z); k.pl("Tasseau biseauté 45°", 0, k.pe, z, L, k.e, 70); }
      // exemples d'accessoires accrochés (non comptés dans le débit)
      const dd = (nom, x, y, z, dx, dy, dz) => k.b.push(Object.assign(box(nom, R(x), R(y), R(z), R(dx), R(dy), R(dz), "metal"), { deco: true }));
      if (n >= 2) { const z = zs[n - 1] - 60; dd("Exemple : boîte accrochée", 80, k.pe + k.e, z - 140, 300, 150, 150); dd("Exemple : porte-perceuses", 450, k.pe + k.e, z - 20, Math.min(400, L - 500), 180, 20); }
      return k.b; },
    montage: () => [["Panneau fixé au mur", ["Panneau mural"]], ["Tasseaux biseautés (biseau vers le mur, pointe en haut)", ["Tasseau biseauté 45°"]]],
    quinc: (p) => [["Vis 6×80 + chevilles (fixation du panneau au mur)", 8], ["Vis 4×40 (tasseaux sur le panneau)", p.n * Math.ceil(p.L / 200)]],
    etapes: (p) => [`Chaque planche de 145 mm, refendue à 45° dans sa longueur (scie circulaire lame inclinée à 45° + guide parallèle), donne 2 tasseaux biseautés d'environ 70 mm : c'est ce que montre le plan de découpe (« refendue en 2 »).`, "Visser le panneau au mur (chevilles adaptées), bien de niveau.", "Visser les tasseaux sur le panneau, biseau tourné vers le mur et pointe en haut (le côté large contre le panneau en bas).", "Les accessoires (boîtes, porte-perceuses, étagères… voir le modèle « Accessoires pour panneau à tasseaux biseautés ») ont au dos le même tasseau biseauté, pointe en bas : ils s'emboîtent et se déplacent sans outil. Sur le dessin, les volumes gris sont des exemples d'accessoires."],
  };

  GEN.marchepied = {
    titre: "Marchepied 2 marches", cat: "Atelier", mots: "escabeau marche cuisine enfant",
    resume: "Marchepied stable à 2 marches, côtés pleins en panneau ou planches collées.",
    params: [DIM("L", "Largeur", 350, 600, 450), DIM("H", "Hauteur de la marche haute", 350, 500, 450), pPan("lames"), pBois("pin", BOIS_INT)],
    build(p) { const k = K(p), { L, H } = p, e = k.pe, P1 = 250, h1 = R(H / 2);
      k.pa("Côté (bas)", 0, 0, 0, e, 2 * P1, h1); k.pa("Côté (bas)", L - e, 0, 0, e, 2 * P1, h1); k.pa("Côté (haut)", 0, P1, h1, e, P1, H - h1 - k.e); k.pa("Côté (haut)", L - e, P1, h1, e, P1, H - h1 - k.e);
      k.plateau("Marche basse", 0, 0, h1 - k.e, L, P1 + 20, 3); k.plateau("Marche haute", 0, P1, H - k.e, L, P1, 3); k.pa("Contremarche", e, P1, h1, L - 2 * e, e, H - h1 - k.e); k.pa("Entretoise arrière", e, 2 * P1 - e, 0, L - 2 * e, e, h1 - k.e); return k.b; },
    montage: () => [["Côtés", ["Côté (bas)", "Côté (haut)"]], ["Entretoise + contremarche", ["Entretoise arrière", "Contremarche"]], ["Marches", ["Marche basse", "Marche haute"]]],
    quinc: () => [["Vis 4×50", 30], ["Colle D3", 1], ["Bande antidérapante", 2]],
    etapes: () => ["Le dessin simplifie les côtés en deux blocs : on peut les découper d'une seule pièce en escalier.", "Coller-visser contremarche et entretoise entre les côtés.", "Visser les marches, poser une bande antidérapante."],
  };

  // ===================== PETITS OBJETS =====================
  GEN.planche_decouper = {
    titre: "Planche à découper (lamellé-collé)", cat: "Petits objets", mots: "cuisine pain apero bois de bout",
    resume: "Lames de bois dur collées sur chant, rigole facultative, finition huile alimentaire.",
    params: [DIM("L", "Longueur", 250, 600, 400), DIM("l", "Largeur", 150, 400, 250), DIM("b", "Largeur des lames", 30, 60, 40), pBois("chene", ["chene", "pin", "douglas"])],
    build(p) { const k = K(p), { L, l, b } = p; lattes(l, b, 0).forEach((s) => k.pl("Lame", 0, s.pos, 0, L, s.w, k.e)); return k.b; },
    montage: () => [["Lames collées sur chant", ["Lame"]]],
    quinc: () => [["Colle D3 (alimentaire une fois sèche)", 1], ["Serre-joints", 4], ["Huile alimentaire (paraffine) ou cire d'abeille", 1], ["Patins silicone", 4]],
    etapes: () => ["Refendre la planche en lames de même épaisseur (scie circulaire + guide), alterner le sens du fil.", "Coller sur chant, serrer (serre-joints alternés dessus/dessous), 24 h.", "Raboter ou poncer à plat 80 → 240, arrondir les arêtes, rigole à la défonceuse (facultatif).", "Humidifier, re-poncer au 240, huiler 3 couches. Le chêne est parfait ; le pin marque vite."],
  };

  GEN.plateau_service = {
    titre: "Plateau de service à poignées", cat: "Petits objets", mots: "cuisine petit dejeuner apero",
    resume: "Fond en contreplaqué ou lames, rebords, 2 poignées découpées.",
    params: [DIM("L", "Longueur", 350, 600, 450), DIM("l", "Largeur", 250, 400, 300), DIM("h", "Hauteur des rebords", 40, 80, 55), pPan("CP18"), pBois("chene", BOIS_INT)],
    build(p) { const k = K(p), { L, l, h } = p, e = 15; k.pa("Fond", 0, 0, 0, L, l, k.pnl === "lames" ? k.e : 18);
      const z = k.pnl === "lames" ? k.e : 18; k.pl("Rebord long", 0, 0, z, L, e, h); k.pl("Rebord long", 0, l - e, z, L, e, h); k.pl("Côté à poignée", 0, e, z, e, l - 2 * e, h + 30); k.pl("Côté à poignée", L - e, e, z, e, l - 2 * e, h + 30); return k.b; },
    montage: () => [["Fond", ["Fond"]], ["Rebords", ["Rebord long"]], ["Côtés à poignée", ["Côté à poignée"]]],
    quinc: () => [["Colle + pointes 25 mm", 1], ["Huile alimentaire", 1]],
    etapes: () => ["Les rebords sont refendus à 15 mm d'épaisseur dans une planche.", "Découper les poignées : 2 trous Ø25 + scie sauteuse, poncer.", "Coller-pointer les rebords sur le fond, arrondir, huiler."],
  };

  GEN.caisse = {
    titre: "Caisse / cagette de rangement", cat: "Petits objets", mots: "boite bac cagette rangement",
    resume: "Caisse en planches avec poignées, empilable.",
    params: [DIM("L", "Longueur", 300, 700, 450), DIM("P", "Profondeur", 250, 450, 300), NB("rangs", "Hauteur (planches)", 1, 3, 2), pBois("palette", BOIS_ALL)],
    build(p) { const k = K(p), { L, P: Pp, rangs } = p, e = k.e, h = k.w;
      for (let r = 0; r < rangs; r++) { k.pl("Paroi longue", 0, 0, e + r * h, L, e, h); k.pl("Paroi longue", 0, Pp - e, e + r * h, L, e, h); }
      k.pl("Bout (poignée)", 0, e, 0, e, Pp - 2 * e, rangs * h + e); k.pl("Bout (poignée)", L - e, e, 0, e, Pp - 2 * e, rangs * h + e);
      lattes(Pp, k.w, 5).forEach((s) => k.pl("Fond", e, s.pos, 0, L - 2 * e, s.w, e)); return k.b; },
    montage: () => [["Bouts + fond", ["Bout (poignée)", "Fond"]], ["Parois longues", ["Paroi longue"]]],
    quinc: (p) => [["Vis 4×40", p.rangs * 8 + 12], ["Colle", 1]],
    etapes: () => ["Percer les poignées dans les bouts (2 trous Ø25 + scie sauteuse).", "Visser le fond entre les bouts.", "Visser les parois longues, arrondir les arêtes."],
  };

  GEN.etagere_epices = {
    titre: "Étagère à épices murale", cat: "Petits objets", mots: "cuisine pots condiments",
    resume: "Petite étagère murale à 2–4 niveaux avec barres de retenue.",
    params: [DIM("L", "Largeur", 250, 700, 400), DIM("H", "Hauteur", 250, 700, 450), NB("n", "Niveaux", 2, 5, 3), pBois("pin", BOIS_INT)],
    build(p) { const k = K(p), { L, H, n } = p, e = k.e, P0 = 90;
      k.pl("Côté", 0, 0, 0, e, P0, H); k.pl("Côté", L - e, 0, 0, e, P0, H);
      for (let i = 0; i < n; i++) { const z = R(i * (H - e) / (n - 1 || 1)); k.pl("Tablette", e, 0, z, L - 2 * e, P0, e); k.ta("Barre de retenue", e, 0, z + 40, L - 2 * e, 15, 15); } return k.b; },
    montage: () => [["Côtés + tablettes", ["Côté", "Tablette"]], ["Barres de retenue", ["Barre de retenue"]]],
    quinc: (p) => [["Vis 4×40", p.n * 4], ["Tourillon Ø12 (au lieu des barres)", "1 m"], ["Attaches murales", 2]],
    etapes: () => ["Les tablettes sont refendues à 90 mm dans une planche.", "Assembler côtés et tablettes (colle + vis).", "Barres de retenue : tasseau 15×15 ou tourillon Ø12 dans des trous.", "Fixer au mur."],
  };

  // ===================== RÉSINE =====================
  GEN.dessous_verre = {
    titre: "Dessous de verre en résine", cat: "Résine époxy", resine: true, mots: "sous-verre deco cadeau inclusion",
    resume: "Disques coulés en moule silicone avec inclusions.",
    params: [DIM("D", "Diamètre", 80, 120, 100), DIM("e", "Épaisseur", 5, 12, 8), NB("n", "Nombre", 1, 12, 6)],
    build(p) { const b = []; for (let i = 0; i < p.n; i++) b.push(box("Dessous de verre", (i % 3) * (p.D + 20), Math.floor(i / 3) * (p.D + 20), 0, p.D, p.D, p.e, "resine")); return b; },
    volume(p) { return R(p.n * Math.PI * (p.D / 2) ** 2 * p.e / 1000 * 1.1); }, unite: "ml",
    autresFourn: (p) => [["Résine époxy faible épaisseur (kit A+B)", `${GEN.dessous_verre.volume(p)} ml (10 % de perte)`], ["Moule silicone rond", `Ø${p.D} × ${p.n}`], ["Pigments / inclusions", "au choix"], ["Gobelets gradués + bâtonnets", "1 lot"], ["Gants nitrile + masque A2-P2", "1"], ["Abrasif à l'eau 400 → 2000 + polish", "1 lot"]],
    quinc: () => [["Patins liège adhésifs", 24]],
    etapes: () => ["20–25 °C, pièce aérée, gants, masque A2-P2.", "Doser A et B au ratio exact de la notice, mélanger 3 min.", "Couler en 2 fois avec inclusions au milieu.", "Dégazer au décapeur thermique, démouler à 24–48 h.", "Poncer à l'eau jusqu'à 2000, polish, patins."],
  };

  GEN.plateau_riviere = {
    titre: "Plateau « rivière » bois + résine", cat: "Résine époxy", resine: true, mots: "table riviere epoxy live edge",
    resume: "Deux planches à bord naturel séparées par une coulée de résine.",
    params: [DIM("L", "Longueur", 400, 1800, 1000), DIM("l", "Largeur totale", 300, 900, 600), DIM("e", "Épaisseur", 20, 50, 35), DIM("w", "Largeur de la rivière", 40, 300, 120), DIM("c", "Épaisseur max par coulée", 10, 50, 25)],
    build(p) { const { L, l, e } = p, w = Math.min(p.w, l - 100), wb = R((l - w) / 2); return [box("Planche à bord naturel", 0, 0, 0, L, wb, e, "bois"), box("Rivière de résine", 0, wb, 0, L, w, e, "resine"), box("Planche à bord naturel", 0, wb + w, 0, L, wb, e, "bois")]; },
    volume(p) { return Math.round(p.L * Math.min(p.w, p.l - 100) * p.e / 1e6 * 1.15 * 10) / 10; }, unite: "L",
    autresFourn: (p) => [["Résine de coulée épaisse (kit A+B)", `${GEN.plateau_riviere.volume(p)} L`], ["Nombre de coulées", `${Math.ceil(p.e / p.c)}`], ["Planches à bord naturel sèches < 12 %", `2 × ${p.L + 50} × ${R((p.l - p.w) / 2) + 30} × ${p.e + 10}`], ["Moule mélaminé 16 mm", `${p.L + 60} × ${p.l + 60} + rives ${p.e + 20}`], ["Ruban d'emballage + silicone", "1 + 1"], ["Abrasifs 80 → 2000 + polish", "1 lot"]],
    quinc: () => [["Serre-joints", 4], ["Vis 4×40 (moule)", 30]],
    etapes: (p) => [`Moule : fond mélaminé, rives de ${p.e + 20} mm, intérieur scotché, joints siliconés, de niveau.`, "Sceller le bois (fine couche de résine), le fixer au fond du moule.", `Couler en ${Math.ceil(p.e / p.c)} fois (≤ ${p.c} mm), dégazer.`, "Démouler après 3–7 jours, dresser à la défonceuse sur luge.", "Poncer 80 → 2000, polish ou huile-cire."],
  };

  GEN.ebauche_hybride = {
    titre: "Ébauches hybrides bois + résine (pour le tour)", cat: "Résine époxy", resine: true, mots: "tournage stylo manche couteau",
    resume: "Bois fendu, ronce ou pomme de pin noyés dans la résine, à tourner.",
    params: [DIM("L", "Longueur", 60, 200, 130), DIM("s", "Section carrée", 20, 60, 25), NB("n", "Nombre", 1, 10, 4), DIM("pr", "Part de résine (%)", 20, 80, 50, { step: 5, unit: "" })],
    build(p) { const b = []; for (let i = 0; i < p.n; i++) { const y = i * (p.s + 10), hb = R(p.s * (100 - p.pr) / 100); b.push(box("Bois", 0, y, 0, p.L, p.s, hb, "bois")); b.push(box("Résine", 0, y, hb, p.L, p.s, p.s - hb, "resine")); } return b; },
    volume(p) { return R(p.n * p.L * p.s * p.s / 1000 * p.pr / 100 * 1.3); }, unite: "ml",
    autresFourn: (p) => [["Résine de coulée épaisse", `${GEN.ebauche_hybride.volume(p)} ml`], ["Moule mélaminé ou silicone", `${p.L + 20} × ${p.n * (p.s + 10) + 20}`], ["Bois décoratif sec", "selon ébauches"]],
    quinc: () => [],
    etapes: () => ["Bois parfaitement sec (étuve 60 °C 24 h).", "Fixer le bois au fond du moule (colle chaude).", "Couler, dégazer (idéal : cuve à vide ou cocotte sous pression).", "Démouler, tourner comme un bois dur, outils affûtés, passes légères.", "Poncer à l'eau jusqu'à 2000, polish."],
  };

  GEN.planche_apero_resine = {
    titre: "Planche apéro bois + bordure résine", cat: "Résine époxy", resine: true, mots: "cuisine service fromage",
    resume: "Planche à bord naturel dont le bord est complété par une coulée de résine colorée.",
    params: [DIM("L", "Longueur", 300, 700, 450), DIM("l", "Largeur", 150, 350, 250), DIM("e", "Épaisseur", 15, 30, 20), DIM("w", "Largeur moyenne de résine", 20, 120, 50)],
    build(p) { return [box("Planche à bord naturel", 0, 0, 0, p.L, p.l - p.w, p.e, "bois"), box("Bordure résine", 0, p.l - p.w, 0, p.L, p.w, p.e, "resine")]; },
    volume(p) { return R(p.L * p.w * p.e / 1000 * 1.2); }, unite: "ml",
    autresFourn: (p) => [["Résine de coulée (moyenne épaisseur)", `${GEN.planche_apero_resine.volume(p)} ml`], ["Planche à bord naturel (noyer, olivier, chêne)", `${p.L + 40} × ${p.l} × ${p.e + 5}`], ["Moule mélaminé + ruban", "1"], ["Pigment / mica", "au choix"], ["Huile alimentaire", "1"]],
    quinc: () => [["Patins", 4]],
    etapes: () => ["Moule en mélaminé scotché, planche fixée au fond.", "Couler la bordure (résine certifiée contact alimentaire une fois durcie si possible).", "Démouler, dresser, poncer 80 → 400.", "Huile alimentaire sur l'ensemble."],
  };

  GEN.revetement_resine = {
    titre: "Revêtement résine (plateau existant)", cat: "Résine époxy", resine: true, mots: "glacage table bar comptoir vitrifier",
    resume: "Couche de résine autonivelante (1 à 3 mm) sur un plateau existant : effet verre.",
    params: [DIM("L", "Longueur", 300, 2400, 1200), DIM("l", "Largeur", 300, 1200, 600), DIM("e", "Épaisseur de résine", 1, 3, 2, { step: 1 })],
    build(p) { return [box("Plateau existant", 0, 0, 0, p.L, p.l, 30, "bois"), box("Couche de résine", 0, 0, 30, p.L, p.l, p.e * 3, "resine")]; },
    volume(p) { return Math.round(p.L * p.l * p.e / 1e6 * 1.2 * 100) / 100; }, unite: "L",
    autresFourn: (p) => [["Résine de revêtement (glaçage) kit A+B", `${GEN.revetement_resine.volume(p)} L (dont débord sur chants)`], ["Spatule + rouleau / platoir", "1"], ["Ruban de masquage sous les chants", "1"]],
    quinc: () => [],
    etapes: () => ["Plateau propre, sec, poncé au 120, dépoussiéré ; bouche-pores avec une fine couche de résine.", "Mettre parfaitement de niveau ; ruban sous les chants pour récupérer les coulures.", "Verser au centre, étaler à la spatule, laisser couler sur les chants, dégazer.", "Protéger de la poussière (carton tendu) 24 h ; dur au toucher 24–48 h, usage 7 jours."],
  };

  // ---------- calcul ----------
  function dims(bx) { const d = [bx.dx, bx.dy, bx.dz].map(R).sort((a, c) => c - a); return { L: d[0], l: d[1], e: d[2] }; }
  function debit(boxes) {
    const map = new Map();
    boxes.forEach((bx) => { if (bx.deco) return; let d = dims(bx); const st = ST[bx.stock];
      if (st && !st.panneau && st.sec[0] === st.sec[1]) { const sz = st.sec[0], arr = [bx.dx, bx.dy, bx.dz].map(R).sort((a, b) => Math.abs(a - sz) - Math.abs(b - sz)); if (Math.abs(arr[0] - sz) <= 2 && Math.abs(arr[1] - sz) <= 2) d = { L: arr[2], l: arr[1], e: arr[0] }; }
      const key = [bx.nom, bx.stock || bx.mat, d.L, d.l, d.e].join("|"); if (!map.has(key)) map.set(key, { nom: bx.nom, mat: bx.mat, stock: bx.stock, ...d, q: 0 }); map.get(key).q++; });
    return [...map.values()];
  }
  // plan de découpe en barres. Les pièces étroites sont refendues : une portion de barre est sciée dans sa
  // longueur en k bandes. Les portions refendues peuvent partager une barre avec des pièces pleine largeur.
  function packLanes(pcs, cap) {
    const lanes = [];
    pcs.sort((x, y) => y.L - x.L).forEach((it) => {
      if (it.L > cap) { lanes.push({ used: it.L, items: [it], trop: true }); return; }
      let best = null;
      lanes.forEach((ln) => { if (ln.trop) return; const r = cap - ln.used - (ln.items.length ? KERF : 0) - it.L; if (r >= -KERF && (!best || r < best.r)) best = { ln, r }; });
      if (best) { best.ln.used += it.L + KERF; best.ln.items.push(it); if (best.r < 0) best.ln.juste = true; } else lanes.push({ used: it.L, items: [it] });
    });
    lanes.forEach((ln) => { ln.used = Math.min(cap, ln.used); });
    return lanes;
  }
  function plan1D(parts) {
    const res = {};
    parts.filter((p) => p.stock && !ST[p.stock].panneau).forEach((p) => {
      const st = ST[p.stock], W = st.sec[0], T = st.sec[1], sq = st.sec[0] === st.sec[1];
      const k = !sq && p.e <= T + 1 && p.l + KERF <= W ? Math.max(1, Math.floor((W + KERF) / (p.l + KERF))) : 1;
      res[p.stock] = res[p.stock] || {}; (res[p.stock][k] = res[p.stock][k] || []);
      for (let i = 0; i < p.q; i++) res[p.stock][k].push({ nom: p.nom, L: p.L, l: p.l });
    });
    const out = {};
    Object.keys(res).forEach((stk) => {
      const Ls = ST[stk].L, bars = [];
      const place = (seg) => {
        let best = null;
        bars.forEach((b) => { if (b.trop || seg.trop) return; const r = b.rest - seg.len - KERF; if (r >= -KERF && (!best || r < best.r)) best = { b, r }; });
        if (best) { seg.x0 = Ls - best.b.rest + KERF; best.b.segs.push(seg); best.b.rest = Math.max(0, best.r); if (best.r < 0) best.b.juste = true; }
        else { seg.x0 = 0; bars.push({ segs: [seg], rest: Ls - seg.len, trop: !!seg.trop, juste: !!seg.juste }); }
      };
      // 1) pièces pleine largeur (une bande) ; 2) blocs refendus des pièces étroites
      if (res[stk][1]) packLanes(res[stk][1], Ls).sort((x, y) => y.used - x.used).forEach((ln) => place({ k: 1, len: ln.used, lanes: [ln], trop: ln.trop, juste: ln.juste }));
      Object.keys(res[stk]).map(Number).filter((k) => k > 1).sort((x, y) => y - x).forEach((k) => {
        const lanes = packLanes(res[stk][k], Ls).sort((x, y) => y.used - x.used);
        for (let i = 0; i < lanes.length; i += k) { const ls = lanes.slice(i, i + k); place({ k, len: Math.max(...ls.map((x) => x.used)), lanes: ls, trop: ls.some((x) => x.trop), juste: ls.some((x) => x.juste) }); }
      });
      bars.forEach((b) => { b.items = b.segs.flatMap((sg) => sg.lanes.flatMap((ln) => ln.items)); b.k = Math.max(...b.segs.map((sg) => sg.k)); });
      out[stk] = bars;
    });
    return out;
  }
  function planPanneaux(parts) {
    const out = {};
    const all = [];
    parts.filter((p) => p.stock && ST[p.stock].panneau).forEach((p) => { for (let i = 0; i < p.q; i++) all.push({ stock: p.stock, nom: p.nom, L: p.L, l: p.l }); });
    all.sort((a, b) => b.l - a.l || b.L - a.L).forEach((p) => {
      const st = ST[p.stock]; out[p.stock] = out[p.stock] || { sheets: [] };
      let w = p.L, h = p.l; if (w > st.L) { w = p.l; h = p.L; }
      const trop = w > st.L || h > st.W;
      let placed = false;
      for (const sh of out[p.stock].sheets) {
        for (const row of sh.rows) if (row.h >= h && row.x + w <= st.L) { sh.items.push({ nom: p.nom, x: row.x, y: row.y, w, h }); row.x += w + KERF; placed = true; break; }
        if (placed) break;
        if (sh.y + h <= st.W) { sh.rows.push({ y: sh.y, h, x: w + KERF }); sh.items.push({ nom: p.nom, x: 0, y: sh.y, w, h }); sh.y += h + KERF; placed = true; break; }
      }
      if (!placed) out[p.stock].sheets.push({ rows: [{ y: 0, h, x: w + KERF }], y: h + KERF, items: [{ nom: p.nom, x: 0, y: 0, w, h, trop }] });
    });
    return out;
  }
  const PALC = ["#f4d03f", "#85c1e9", "#f1948a", "#82e0aa", "#d7bde2", "#f8c471", "#aed6f1", "#f5b7b1", "#a3e4d7", "#fad7a0"];
  function decoupeSVG(p1, pp, W) {
    W = W || 760; let html = "";
    Object.keys(p1).forEach((k) => {
      const st = ST[k], bins = p1[k], noms = [...new Set(bins.flatMap((b) => b.items.map((i) => i.nom)))], col = (n) => PALC[noms.indexOf(n) % PALC.length];
      const kk = (W - 170) / st.L, rowH = 24, legH = Math.ceil(noms.length / 3) * 14 + 10;
      let o = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${bins.length * rowH + legH + 10}" style="width:100%;height:auto">`;
      bins.forEach((bn, i) => {
        const y = 6 + i * rowH, rip = bn.segs.some((sg) => sg.k > 1);
        o += `<text x="2" y="${y + 14}" font-size="9">${i + 1}. ${st.palette ? "planche" : "barre"} ${st.L} mm${rip ? " (refente)" : ""}${bn.juste ? " *" : ""}</text><rect x="160" y="${y}" width="${st.L * kk}" height="18" fill="#f3ede3" stroke="#999" stroke-width="0.5"/>`;
        bn.segs.forEach((sg) => {
          const lh = 18 / sg.k;
          if (sg.k > 1) o += `<rect x="${(160 + sg.x0 * kk).toFixed(1)}" y="${y}" width="${(sg.len * kk).toFixed(1)}" height="18" fill="none" stroke="#8a3b12" stroke-width="0.8" stroke-dasharray="3 2"/>`;
          sg.lanes.forEach((ln, j) => {
            let x = 160 + sg.x0 * kk; const yy = y + j * lh;
            ln.items.forEach((it) => { o += `<rect x="${x.toFixed(1)}" y="${yy.toFixed(1)}" width="${(Math.min(it.L, st.L) * kk).toFixed(1)}" height="${lh.toFixed(1)}" fill="${bn.trop ? "#e74c3c" : col(it.nom)}" stroke="#555" stroke-width="0.5"/>`; if (it.L * kk > 30 && lh >= 8) o += `<text x="${(x + Math.min(it.L, st.L) * kk / 2).toFixed(1)}" y="${(yy + lh / 2 + 3).toFixed(1)}" font-size="${sg.k > 1 ? 7 : 8.5}" text-anchor="middle">${it.L}${sg.k > 1 ? "×" + it.l : ""}${bn.trop ? " !" : ""}</text>`; x += (it.L + KERF) * kk; });
          });
        });
      });
      noms.forEach((n, i) => { const lx = 160 + (i % 3) * 200, ly = bins.length * rowH + 20 + Math.floor(i / 3) * 14; o += `<rect x="${lx}" y="${ly - 8}" width="10" height="10" fill="${col(n)}"/><text x="${lx + 13}" y="${ly + 1}" font-size="8.5">${n}</text>`; });
      html += `<h4>${st.label} — ${bins.length} ${st.palette ? "planche(s) de palette" : "barre(s) de " + st.L / 1000 + " m"}</h4>` + o + "</svg>" + (bins.some((b) => b.k > 1) ? `<p class="muted">Refente (cadre pointillé) : cette portion de la planche est d'abord sciée dans sa longueur (scie circulaire + guide parallèle) en plusieurs bandes, puis tronçonnée.</p>` : "") + (bins.some((b) => b.juste) ? `<p class="muted">* Coupe juste : avec le trait de scie, la dernière pièce de la barre fait 1 à 3 mm de moins.</p>` : "");
    });
    Object.keys(pp).forEach((k) => {
      const st = ST[k], sheets = pp[k].sheets, kk = (W - 10) / st.L;
      html += `<h4>${st.label} — ${sheets.length} panneau(x)</h4>`;
      sheets.forEach((sh) => {
        let o = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${st.L * kk + 4} ${st.W * kk + 4}" style="width:100%;height:auto;margin-bottom:6px"><rect x="2" y="2" width="${st.L * kk}" height="${st.W * kk}" fill="#f3ede3" stroke="#999"/>`;
        sh.items.forEach((it, i) => { o += `<rect x="${2 + it.x * kk}" y="${2 + it.y * kk}" width="${Math.min(it.w, st.L) * kk}" height="${Math.min(it.h, st.W) * kk}" fill="${it.trop ? "#e74c3c" : PALC[i % PALC.length]}" stroke="#555" stroke-width="0.6"/>`; if (it.w * kk > 40 && it.h * kk > 16) o += `<text x="${2 + (it.x + Math.min(it.w, st.L) / 2) * kk}" y="${2 + (it.y + Math.min(it.h, st.W) / 2) * kk}" font-size="9" text-anchor="middle">${it.w}×${it.h}</text><text x="${2 + (it.x + Math.min(it.w, st.L) / 2) * kk}" y="${2 + (it.y + Math.min(it.h, st.W) / 2) * kk + 10}" font-size="7.5" text-anchor="middle" fill="#444">${it.nom.slice(0, 22)}</text>`; });
        html += o + "</svg>";
      });
    });
    return html || "<p>Pas de débit dans des barres ou panneaux pour ce modèle.</p>";
  }

  function norm(g, params) {
    const p = {};
    g.params.forEach((d) => {
      if (d.type === "text") { const v = params && params[d.id]; p[d.id] = v != null ? String(v).slice(0, 40) : d.def; return; }
      if (d.type === "select") { const v = params && params[d.id]; p[d.id] = d.options.some((o) => o[0] === v) || (d.id === "bois" && v === "stock" && BOIS.stock) || (d.id === "panneau" && v === "STK" && ST.STK) ? v : d.def; return; }
      let v = Number(params && params[d.id] != null ? params[d.id] : d.def); if (isNaN(v)) v = d.def; p[d.id] = Math.min(d.max, Math.max(d.min, v));
    });
    return p;
  }
  function snap(g, p) {
    const m = BOIS[p.bois] || BOIS.pin, w = ST[m.PL].sec[0];
    g.params.forEach((d) => {
      if (!d.snap) return;
      const act = d.snap === "plateau" ? !(p.plateau === "lc" && LC[p.bois]) && p.structure !== "tout_metal" : d.snap === "pan" ? p.panneau === "lames" : true;
      if (!act) return;
      let mode = p.plateau || "lames"; if (mode === "lc" && !LC[p.bois]) mode = BOIS[p.bois] && BOIS[p.bois].ext ? "lames" : "jointif";
      const gap = d.snap === "plateau" && mode === "lames" ? (d.gap || 3) : 0, v = p[d.id];
      let best = null;
      for (let n = 1; n <= 20; n++) { const t = n * w + (n - 1) * gap; if (t < d.min * 0.75 || t > d.max * 1.25) continue; if (!best || Math.abs(t - v) < Math.abs(best.t - v)) best = { n, t }; }
      if (best && best.t !== v) { p[d.id] = best.t; note(`${d.label} ajustée à ${best.t} mm = ${best.n} planche(s) de ${w} mm${gap ? ` + ${best.n - 1} jour(s) de ${gap} mm` : ""} : aucune refente.`); }
    });
    if (m.PL === "PAL22" && p.ajuste === "oui") g.params.forEach((d) => { if (d.long && p[d.id] > 1180) { p[d.id] = 1180; note(`${d.label} limitée à 1180 mm, la longueur utile d'une planche de palette (choisis « rabouter en quinconce » dans Cotes pour aller plus long).`); } });
  }
  function calc(id, params) {
    const g = GEN[id]; NOTES = [];
    const p = norm(g, params), raw = Object.assign({}, p);
    if (p.bois === "libre") setLibre(p);
    if (p.ajuste === "oui" || p.ajuste === "quinconce") snap(g, p);
    const boxes = g.build(p), parts = debit(boxes), bb = P.bounds(boxes);
    // corrections automatiques du débit : pièce plus large que la planche → planches collées ;
    // plus épaisse → contrecollée ; plus large qu'un tasseau → prise dans une planche
    for (let i = 0; i < parts.length; i++) {
      const q = parts[i], st = ST[q.stock]; if (!st || st.panneau || st.mat === "metal") continue;
      const [Wd, T] = st.sec, sq = Wd === T;
      if (sq && q.l > Wd + 1) { const fam = Object.values(BOIS).find((b) => b.TA === q.stock || b.CA === q.stock); if (fam && ST[fam.PL]) { q.stock = fam.PL; i--; continue; } }
      if (!sq && q.e > T + 1) { const n = Math.ceil(q.e / T); note(`${q.nom} : ${q.e} mm d'épaisseur = ${n} épaisseurs de ${T} mm contrecollées (colle + serre-joints).`); q.q *= n; q.e = T; i--; continue; }
      if (!sq && q.l > Wd + 1) { const n = Math.ceil(q.l / Wd); note(`${q.nom} : ${q.l} mm de large = ${n} planches de ${Math.ceil(q.l / n)} mm collées sur chant (ou un panneau).`); q.q *= n; q.l = Math.ceil(q.l / n); i--; continue; }
      if (!sq && q.e < T - 3) note(`${q.nom} : ${q.e} mm d'épaisseur, à raboter dans la planche de ${T} mm (ou à refendre).`);
    }
    // assemblage : tenons (pièces rallongées), quincaillerie et étapes adaptées
    const STRUC = /Traverse|Ceinture|Longeron|Entretoise|Barreau|Repose|Rail|Raidisseur arrière|Solive|Lisse|Cadre de tablette|Cadre bas/;
    const joints = parts.filter((q) => STRUC.test(q.nom) && q.mat !== "metal").reduce((a, q) => a + q.q * 2, 0);
    const fx = p.fixation || "vis", metalStruct = p.structure === "metal" || p.structure === "tout_metal";
    if (fx === "tenon" && !metalStruct) { let n = 0; parts.forEach((q) => { if (STRUC.test(q.nom) && q.mat !== "metal") { q.L += 60; n += q.q; } }); if (n) note(`Tenons-mortaises : ${n} pièce(s) rallongée(s) de 2 × 30 mm (tenons) dans le débit et le plan de découpe.`); }
    const p1 = plan1D(parts), pp = planPanneaux(parts);
    const achats = []; let budget = 0; const notes = NOTES.slice();
    Object.keys(p1).forEach((k) => {
      const st = ST[k], n = p1[k].length;
      if (st.palette) { const np = Math.ceil(n / 4); achats.push(["Palettes EUR récupérées (marquage HT)", `${np} palette(s) → ${n} planche(s) 1180×145`, st.rayon]); }
      else { achats.push([st.label, `${n} × ${st.L / 1000} m`, st.rayon]); budget += n * st.prix; }
      const trop = p1[k].filter((b) => b.trop).length;
      if (trop) notes.push(st.palette ? `${trop} pièce(s) plus longue(s) qu'une planche de palette (1,18 m) : rabouter sur un appui ou choisir un bois du commerce.` : st.mat === "metal" ? `${trop} pièce(s) plus longue(s) que les tubes de ${st.L / 1000} m du commerce : acheter des barres de 6 m chez un métallier, ou souder un raccord.` : `${trop} pièce(s) plus longue(s) que les barres de ${st.L / 1000} m (${st.label}) : acheter en plus grande longueur (scierie / négoce bois) ou rabouter sur un appui.`);
    });
    Object.keys(pp).forEach((k) => { const n = pp[k].sheets.length, st = ST[k], used = pp[k].sheets.reduce((a, sh) => a + sh.items.reduce((x, it) => x + it.w * it.h, 0), 0) / (st.L * st.W);
      if (n === 1 && used <= 0.25 && !st.user) { achats.push([st.label, `1/4 de panneau suffit (≈ ${R(st.L / 2)} × ${R(st.W / 2)}) — découpe en magasin ou chute`, st.rayon]); budget += R(st.prix * 0.3); }
      else if (n === 1 && used <= 0.5 && !st.user) { achats.push([st.label, `1/2 panneau suffit (≈ ${R(st.L / 2)} × ${st.W}) — découpe en magasin`, st.rayon]); budget += R(st.prix * 0.55); }
      else { achats.push([st.label, `${n} panneau(x)`, st.rayon]); budget += n * st.prix; } if (pp[k].sheets.some((s) => s.items.some((i) => i.trop))) notes.push(`Une pièce dépasse la taille d'un ${ST[k].label} : la faire en 2 parties.`); });
    verif(boxes, p).forEach((t) => notes.push(t));
    const mt = (g.montage ? g.montage(p) : null) || null;
    let quinc = g.quinc ? g.quinc(p) : [], etapes = g.etapes ? g.etapes(p) : [];
    if (fx !== "vis" && !metalStruct && joints) {
      quinc = quinc.filter((x) => !/vis( inox)? [56]×(6|7|8|1)|TRCC|équerre|boulon|tourillons Ø10 \+ colle, ou|ou tourillons|^colle/i.test(x[0]));
      quinc = quinc.map((x) => /vis|tire-fond/i.test(x[0]) && !/mur|cheville/i.test(x[0]) ? [x[0] + " — seulement pour plateau, lames ou tablettes (ou chevilles bois Ø8 collées)", x[1]] : x);
      const ASM = (t, mot) => t.replace(/Coller-visser/g, mot).replace(/Visser (les|le|la) (longerons?|pieds?|parois|entretoises?|traverses?|ceintures?|tasseaux supports|montants?)/gi, mot + " $1 $2").replace(/\s*\(?renfort équerre\)?/g, "").replace(/vis inox et pieds solides/, "assemblages solides");
      if (fx === "tourillons") { quinc.unshift(["Tourillons Ø10 × 40 rainurés (Ø8 pour bois ≤ 22 mm)", joints * 2], ["Colle à bois D3", 1]); etapes = ["Assemblages tourillonnés : 2 tourillons par jonction (Ø ≈ 1/3 de l'épaisseur), perçage au gabarit (fiche Outils), profondeur 2/3 du tourillon de chaque côté, colle D3, serrer 2 h aux serre-joints en contrôlant l'équerre."].concat(etapes.map((t) => ASM(t.replace(/vis [0-9×]+ (pré-percées?|en quinconce)?|colle \+ vis[^,.;]*|\(vis[^)]*\)/gi, "tourillons collés"), "Assembler par tourillons collés"))); }
      if (fx === "tenon") { quinc.unshift(["Chevilles bois dur Ø10 (une par tenon, tire-fort)", joints], ["Colle à bois D3 (facultative)", 1]); etapes = ["Tenons-mortaises chevillés, sans métal : tenon d'épaisseur 1/3 de la pièce et de 30 mm de long (les pièces concernées sont rallongées dans le débit) ; mortaise à la perceuse (trous alignés) puis au ciseau à bois, ou à la défonceuse ; essayer à sec, puis percer la cheville Ø10 en décalant de 1 mm le trou du tenon vers l'épaulement (« tire-fort ») : en enfonçant la cheville, l'assemblage se serre tout seul.", "Ordre : tracer toutes les mortaises d'un coup (pièces serrées ensemble), puis tous les tenons ; numéroter chaque assemblage."].concat(etapes.map((t) => ASM(t.replace(/vis [0-9×]+ (pré-percées?|en quinconce)?|colle \+ vis[^,.;]*|\(vis[^)]*\)/gi, "tenons chevillés"), "Assembler par tenons chevillés"))); }
    }
    return { quinc, etapes, id, g, p, raw, boxes, parts, bb, p1, pp, achats, budget, notes, montage: mt, metal: boxes.some((b) => b.mat === "metal"), ext: !!(g.ext || (p.bois && BOIS[p.bois].ext)) };
  }

  const OUTILS = {
    bois: ["Scie circulaire ou scie à onglets (ou égoïne + boîte à onglets)", "Visseuse + forets Ø3–6 + fraisoir", "Serre-joints (4 minimum)", "Ponceuse orbitale + abrasifs 80/120/180", "Mètre, équerre, crayon"],
    panneau: ["Rail de guidage ou découpe en magasin", "Gabarit de perçage tourillons / taquets (facultatif)", "Bande de chant thermocollante + fer à repasser (mélaminé, contreplaqué)"],
    palette: ["Pied-de-biche / arrache-palette, scie sabre (coupe des clous)", "Chasse-clou, aimant", "Raboteuse ou ponceuse à bande (remise à épaisseur)"],
    metal: ["Scie à ruban métal, scie à onglets lame métal ou disqueuse (disque 1 mm)", "Poste MIG sans gaz (fil fourré) ou à l'arc, masque automatique, gants cuir, aimants d'angle", "Sans soudure : perceuse + forets HSS, équerres et boulons", "Lime / disque à lamelles", "Apprêt antirouille + peinture métal"],
    resine: ["Balance ou gobelets gradués", "Décapeur thermique (bulles)", "Ponceuse + abrasifs à l'eau jusqu'à 2000", "Niveau à bulle", "Gants nitrile, masque A2-P2, lunettes"],
  };
  const FIN = {
    bois_int: ["Ponçage 80 → 120 → 180, arêtes adoucies.", "Huile dure ou vernis acrylique mat (2 couches, égrenage 240)."],
    bois_ext: ["Ponçage 80 → 120, arêtes arrondies.", "Saturateur ou huile extérieure, 2 couches ; entretien annuel."],
    metal: ["Dégraisser (acétone), poncer les soudures.", "Apprêt antirouille + 2 couches de peinture métal (ou thermolaquage)."],
    resine: ["Ponçage progressif jusqu'à 2000 à l'eau.", "Polish pour l'aspect verre, ou huile-cire satinée."],
  };

  // stock personnel : planche de référence et panneau de référence
  function setStock(pl, pan) {
    delete BOIS.stock; delete ST.STKPL; delete ST.STK; delete PANS.STK;
    if (pl) { ST.STKPL = { label: `Ton stock : planche ${pl.e}×${pl.w}`, L: pl.L, sec: [pl.w, pl.e], mat: "bois", rayon: "Ton stock", prix: 0, user: true }; BOIS.stock = { label: `Ton stock (planches ${pl.e}×${pl.w})`, PL: "STKPL", TA: "PIN45", CA: "PIN70", ext: false }; }
    if (pan) { ST.STK = { label: `Ton stock : panneau ${pan.e} mm ${pan.L}×${pan.W}`, panneau: true, L: pan.L, W: pan.W, ep: pan.e, mat: "panneau", rayon: "Ton stock", prix: 0, user: true }; PANS.STK = `Ton stock (panneau ${pan.e} mm)`; }
  }

  G.COMMERCE = { ESS, verif, GEN, ST, BOIS, PANS, calc, decoupeSVG, OUTILS, FIN, norm, setStock, plan1D, planPanneaux,
    lib: { pLibre, pFix, ESS, verif, pCharge, portee, appuis, pEp, K, legs4, cadre, pBois, pPan, pStruct, pPlat, pAj, DIM, NB, BOIS_INT, BOIS_EXT, BOIS_ALL, note, k0, lattes, box, R } };
})(window);
