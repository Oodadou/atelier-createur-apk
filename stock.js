/* « J'ai ça en stock » : correspondance entre le stock de l'utilisateur et les modèles. */
(function (G) {
  "use strict";
  const COM = G.COMMERCE, PAL = G.PALETTE, KERF = 3, R = Math.round;
  const TYPES = {
    planche: { label: "Planche / lame", champs: [["e", "Épaisseur"], ["w", "Largeur"], ["L", "Longueur"]] },
    carre: { label: "Tasseau / carrelet / chevron", champs: [["e", "Épaisseur"], ["w", "Largeur"], ["L", "Longueur"]] },
    panneau: { label: "Panneau (CP, OSB, mélaminé…)", champs: [["e", "Épaisseur"], ["W", "Largeur"], ["L", "Longueur"]] },
    tube: { label: "Tube acier carré", champs: [["w", "Côté"], ["L", "Longueur"]] },
    palette: { label: "Palette EUR (1200×800)", champs: [] },
  };
  const PRESETS = [
    ["Palette EUR", { t: "palette", q: 1 }],
    ["Planche 27×145 × 2,4 m", { t: "planche", e: 27, w: 145, L: 2400, q: 1 }],
    ["Planche 22×145 × 2,4 m", { t: "planche", e: 22, w: 145, L: 2400, q: 1 }],
    ["Tasseau 45×45 × 2,4 m", { t: "carre", e: 45, w: 45, L: 2400, q: 1 }],
    ["Carrelet 70×70 × 2,4 m", { t: "carre", e: 70, w: 70, L: 2400, q: 1 }],
    ["Contreplaqué 18 2500×1220", { t: "panneau", e: 18, W: 1220, L: 2500, q: 1 }],
    ["OSB 18 2500×1250", { t: "panneau", e: 18, W: 1250, L: 2500, q: 1 }],
    ["Tube 40×40 × 2 m", { t: "tube", w: 40, L: 2000, q: 1 }],
    ["Tube 30×30 × 2 m", { t: "tube", w: 30, L: 2000, q: 1 }],
  ];
  function desc(it) {
    if (it.t === "palette") return "Palette EUR 1200×800";
    if (it.t === "panneau") return `Panneau ${it.e} mm, ${it.L}×${it.W}`;
    if (it.t === "tube") return `Tube acier ${it.w}×${it.w}, ${it.L} mm`;
    return `${it.t === "planche" ? "Planche" : "Tasseau / carrelet"} ${it.e}×${it.w}, ${it.L} mm`;
  }
  function valid(it) {
    if (!TYPES[it.t] || !(it.q > 0)) return false;
    return TYPES[it.t].champs.every(([k]) => Number(it[k]) > 0);
  }

  // planche et panneau de référence (ceux dont on a le plus) → servent à dimensionner les modèles
  function refs(inv) {
    const pl = inv.filter((i) => i.t === "planche").sort((a, b) => b.q * b.L * b.w - a.q * a.L * a.w)[0];
    const pan = inv.filter((i) => i.t === "panneau").sort((a, b) => b.q * b.L * b.W - a.q * a.L * a.W)[0];
    return { pl: pl ? { w: +pl.w, e: +pl.e, L: +pl.L } : null, pan: pan ? { e: +pan.e, L: Math.max(+pan.L, +pan.W), W: Math.min(+pan.L, +pan.W) } : null };
  }
  function apply(inv) { const r = refs(inv); COM.setStock(r.pl, r.pan); return r; }

  // ---------- rangement des pièces dans le stock ----------
  function pools(inv) {
    const bars = [], sheets = [];
    inv.filter(valid).forEach((it) => {
      const q = Math.min(200, Math.round(it.q));
      for (let i = 0; i < q; i++) {
        if (it.t === "palette") {
          for (let j = 0; j < 4; j++) bars.push({ kind: "planche", w: 145, e: 22, L: 1180, rest: 1180, n: 0, src: "palette" });
          for (let j = 0; j < 4; j++) bars.push({ kind: "planche", w: 100, e: 22, L: 1180, rest: 1180, n: 0, src: "palette" });
          for (let j = 0; j < 3; j++) bars.push({ kind: "planche", w: 145, e: 22, L: 780, rest: 780, n: 0, src: "palette" });
        } else if (it.t === "panneau") sheets.push({ e: +it.e, L: Math.max(+it.L, +it.W), W: Math.min(+it.L, +it.W), rows: [], y: 0, n: 0, src: desc(it) });
        else { const a = Math.max(+it.w, +it.e || +it.w), b = Math.min(+it.w, +it.e || +it.w); bars.push({ kind: it.t, w: a, e: b, L: +it.L, rest: +it.L, n: 0, src: desc(it) }); }
      }
    });
    return { bars, sheets };
  }
  function kindOf(part) {
    const st = COM.ST[part.stock];
    if (!st) return part.mat === "metal" ? "tube" : "planche";
    if (st.panneau) return st.mat === "metal" ? "none" : "panneau";
    if (st.mat === "metal") return "tube";
    return st.sec[0] === st.sec[1] ? "carre" : "planche";
  }
  function fits(bar, kind, pc) {
    if (bar.kind !== kind) return false;
    if (kind === "tube") return bar.w === pc.l;
    if (kind === "carre") return Math.abs(bar.w - pc.l) <= 10 && Math.abs(bar.e - pc.e) <= 10;
    return Math.abs(bar.e - pc.e) <= 5 && bar.w >= pc.l - 2;
  }
  function place2D(sh, w, h) {
    const tryWH = (a, b) => {
      for (const row of sh.rows) if (row.h >= b && row.x + a <= sh.L) { row.x += a + KERF; return true; }
      if (sh.y + b <= sh.W && a <= sh.L) { sh.rows.push({ y: sh.y, h: b, x: a + KERF }); sh.y += b + KERF; return true; }
      return false;
    };
    return tryWH(w, h) || tryWH(h, w);
  }
  function buyStock(part) {
    if (part.stock === "STKPL") return part.e <= 24 ? "PIN27" : "PIN27";
    if (part.stock === "STK") return "CP18";
    if (part.stock === "PAL22") return "PIN27";
    return part.stock;
  }

  function evaluate(r, inv) {
    if (r.src === "pal" || r.cp) {
      const have = inv.filter((i) => i.t === "palette").reduce((a, i) => a + (+i.q || 0), 0), need = r.totalPal || 0;
      const cov = need ? Math.min(1, have / need) : 0, buy = [];
      if (need > have) buy.push([`Palettes EUR à récupérer`, `${need - have}`, "Récupération", 0]);
      (r.autres || []).forEach((a) => buy.push([`${a.autre || "Autre bois"} – ${a.nom}`, `${a.q} × ${a.L} mm`, "Commerce", 0]));
      return { cov, buy, budget: 0, used: have ? [[`Palettes EUR`, `${Math.min(have, need)} / ${have}`]] : [] };
    }
    const { bars, sheets } = pools(inv);
    let vTot = 0, vOk = 0; const miss = [];
    const pieces = [];
    r.parts.forEach((p) => { if (p.mat === "resine") return; for (let i = 0; i < p.q; i++) pieces.push(p); });
    pieces.sort((a, b) => b.L * b.l - a.L * a.l).forEach((pc) => {
      const v = pc.L * pc.l * pc.e; vTot += v;
      const kind = kindOf(pc);
      let ok = false;
      if (kind === "panneau") {
        for (const sh of sheets) if (Math.abs(sh.e - pc.e) <= 3 && place2D(sh, pc.L, pc.l)) { sh.n++; ok = true; break; }
        if (!ok && pc.l <= 300) { // petite pièce de panneau : peut sortir de planches collées
          const b = bars.filter((x) => x.kind === "planche" && Math.abs(x.e - pc.e) <= 9).sort((a, c) => a.rest - c.rest).find((x) => x.rest >= pc.L + (x.n ? KERF : 0));
          if (b) { b.rest -= pc.L + (b.n ? KERF : 0); b.n++; ok = true; }
        }
      } else if (kind !== "none") {
        let best = null, bestRest = Infinity;
        bars.forEach((b) => { if (!fits(b, kind, pc)) return; const rest = b.rest - pc.L - (b.n ? KERF : 0); if (rest >= 0 && rest < bestRest) { best = b; bestRest = rest; } });
        if (best) { best.rest -= pc.L + (best.n ? KERF : 0); best.n++; ok = true; }
      }
      if (ok) vOk += v; else miss.push(pc);
    });
    // ce qu'il faut acheter
    const parts = []; const map = new Map();
    miss.forEach((pc) => { const st = buyStock(pc), key = st + pc.L + "x" + pc.l; if (!map.has(key)) { const o = { nom: pc.nom, stock: st, L: pc.L, l: pc.l, e: pc.e, q: 0 }; map.set(key, o); parts.push(o); } map.get(key).q++; });
    const p1 = COM.plan1D(parts), pp = COM.planPanneaux(parts), buy = []; let budget = 0;
    Object.keys(p1).forEach((k) => { const st = COM.ST[k], n = p1[k].length; buy.push([st.label, `${n} × ${st.L / 1000} m`, st.rayon, n * st.prix]); budget += n * st.prix; });
    Object.keys(pp).forEach((k) => { const st = COM.ST[k], n = pp[k].sheets.length; buy.push([st.label, `${n} panneau(x)`, st.rayon, n * st.prix]); budget += n * st.prix; });
    const used = [];
    const agg = new Map();
    bars.filter((b) => b.n).forEach((b) => { const k = b.src === "palette" ? "Planches de palette" : b.src; agg.set(k, (agg.get(k) || 0) + 1); });
    sheets.filter((s) => s.n).forEach((s) => agg.set(s.src, (agg.get(s.src) || 0) + 1));
    agg.forEach((n, k) => used.push([k, n]));
    return { cov: vTot ? vOk / vTot : 0, buy, budget, used, missN: miss.length };
  }

  // ---------- propositions ----------
  function variants(c, inv) {
    const g = c.g, has = (id) => g.params.some((d) => d.id === id);
    const hasPl = inv.some((i) => i.t === "planche"), hasPal = inv.some((i) => i.t === "palette"), hasPan = inv.some((i) => i.t === "panneau"), hasTu = inv.some((i) => i.t === "tube");
    const base = {};
    if (has("bois")) { if (hasPl) base.bois = "stock"; else if (hasPal && g.params.find((d) => d.id === "bois").options.some((o) => o[0] === "palette")) base.bois = "palette"; }
    if (has("panneau")) { if (hasPan) base.panneau = "STK"; else if (hasPl || hasPal) base.panneau = "lames"; }
    if (has("structure") && hasTu) base.structure = "metal";
    if (has("ajuste")) base.ajuste = "oui";
    const small = Object.assign({}, base); g.params.forEach((d) => { if (d.type !== "select" && d.unit !== "") small[d.id] = d.min; });
    const out = [base, small];
    if (has("structure") && hasTu) out.push(Object.assign({}, base, { structure: "bois" }));
    return out;
  }
  function suggest(CAT, inv) {
    const okInv = inv.filter(valid); if (!okInv.length) return [];
    apply(okInv);
    const hasPal = okInv.some((i) => i.t === "palette"), res = [];
    CAT.forEach((c, i) => {
      if (c.g.resine || (c.src !== "com" && c.src !== "pal")) return;
      if (c.src === "pal") { if (!hasPal) return; const r = PAL.calc(c.id, {}); r.src = "pal"; const ev = evaluate(r, okInv); if (ev.cov > 0) res.push({ i, c, params: {}, r, ev }); return; }
      let best = null;
      variants(c, okInv).forEach((v) => { let r; try { r = COM.calc(c.id, v); } catch (e) { return; } const ev = evaluate(r, okInv); if (!best || ev.cov > best.ev.cov + 0.02 || (Math.abs(ev.cov - best.ev.cov) <= 0.02 && ev.budget < best.ev.budget)) best = { i, c, params: v, r, ev }; });
      if (best && best.ev.cov > 0.15) res.push(best);
    });
    return res.sort((a, b) => b.ev.cov - a.ev.cov || a.ev.budget - b.ev.budget);
  }

  G.STOCK = { TYPES, PRESETS, desc, valid, apply, evaluate, suggest };
})(window);
