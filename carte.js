/* « Carte maison » : la version soudée d'un montage, sur une plaque à pastilles, à la place de la plaque d'essai
   et des cartes d'extension à borniers. La carte (Nano ou ESP32) et les petits modules se branchent sur des
   barrettes femelles ; tout ce qui sort de la carte arrive sur des borniers à vis ; les liaisons se font fil à fil
   sous la plaque. Génère : plan d'implantation (SVG, vue de dessus), liste des liaisons, matériel. */
(function (G) {
  "use strict";
  const P = 2.54, COLS = 62, ROWS = 38;           // plaque 160 × 100 mm (RS PRO 100-4334), pas de 2,54 mm
  // brochage physique, vue de dessus, prise USB en haut : [colonne gauche], [colonne droite], écart entre colonnes (en pas)
  const MCU = {
    nano: { nom: "Arduino Nano", ecart: 6, g: ["D13", "3V3", "AREF", "A0", "A1", "A2", "A3", "A4", "A5", "A6", "A7", "5V", "RST", "GND", "VIN"], d: ["D12", "D11", "D10", "D9", "D8", "D7", "D6", "D5", "D4", "D3", "D2", "GND", "RST", "D0", "D1"] },
    esp32: { nom: "ESP32 DevKitC 38 broches", ecart: 10, g: ["3V3", "EN", "36", "39", "34", "35", "32", "33", "25", "26", "27", "14", "12", "GND", "13", "9", "10", "11", "5V"], d: ["GND", "23", "22", "1", "3", "21", "GND", "19", "18", "5", "17", "16", "4", "0", "2", "15", "8", "7", "6"] },
  };
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const netMcu = (net, m) => ({ "+5V": "5V", GND: "GND", "3V3": "3V3" })[net] || null;
  const brMcu = (b, m) => { const s = String(b).replace(/^mcu\./, "").trim(); if (m === "esp32") { const g = /GPIO\s*(\d+)/i.exec(s); if (g) return g[1]; } return s.split(" ")[0]; };
  const COUL = { "+5V": "#d62828", "+12V": "#e8590c", "+24V": "#c2255c", "3V3": "#f59f00", GND: "#222" };
  // alimentations de puissance (hors plaque d'essai, branchées en dernier) : 12 V, et 24 V pour une chauffe ou un moteur plus puissant (9.55)
  const PUISS = { "+12V": "12 V", "+24V": "24 V" };
  function generer(B, LIB) {
    const blocs = B.blocs || [], fils = B.fils || [], mb = blocs.find((b) => b.id === "mcu");
    if (!mb || !MCU[mb.k]) return { ok: false, raison: mb ? "La carte « " + ((LIB[mb.k] || {}).nom || mb.k) + " » n'a pas encore de plan de carte maison (seulement Arduino Nano et ESP32 DevKit)." : "Montage sans carte programmable." };
    const m = mb.k, M = MCU[m], items = [], liaisons = [], notes = [], parts = { fem: 0, femMcu: 0, born: [0, 0, 0, 0], comp: [] };
    // trous de la carte programmable
    const x0 = 6, y0 = 6, pinPos = {};
    M.g.forEach((n, i) => { (pinPos[n] = pinPos[n] || []).push([x0, y0 + i]); });
    M.d.forEach((n, i) => { (pinPos[n] = pinPos[n] || []).push([x0 + M.ecart, y0 + i]); });
    parts.femMcu = M.g.length;
    // rails d'alimentation : deux rangées en haut et en bas de la plaque
    const rails = { "+5V": 1, GND: ROWS - 2 }, nets = new Set();
    blocs.forEach((b) => (b.pins || []).forEach(([, n]) => { if (n) nets.add(n); }));
    if (nets.has("3V3")) rails["3V3"] = 2; if (nets.has("+12V")) rails["+12V"] = ROWS - 3; if (nets.has("+24V")) rails["+24V"] = ROWS - (rails["+12V"] != null ? 4 : 3);
    // classement des blocs
    const NI = { "+5V": 0, GND: 1, "3V3": 2, "+12V": 3, "+24V": 4 }, lane0 = x0 + M.ecart + 3; let lane = 0;
    let cx = lane0 + fils.length + 3, cy = 4, colW = 0;
    const place = (h, w) => { if (cy + h > ROWS - 5) { cx += colW + 4; cy = 4; colW = 0; } const pos = [cx, cy]; cy += h + 2; colW = Math.max(colW, w); return pos; };
    const externe = [];
    blocs.forEach((b) => {
      if (b.id === "mcu") return; const L = LIB[b.k] || {}, pins = (b.pins || []).filter(([lab, n]) => n !== "L" && n !== "N" && !/230 V|→ moteur|A1 A2 B1 B2/.test(lab));
      if (!b.pins || !b.pins.length) { externe.push(b); return; }
      const module = b.k && L.w && !L.din && !b.dehors, passif = !b.k, typ = module ? "module" : passif ? "composants" : "bornier";
      const h = pins.length, pos = place(h, typ === "composants" ? 6 : 2), ref = (typ === "bornier" ? "J" : typ === "module" ? "M" : "R") + (items.length + 1);
      const it = { b, typ, ref, x: pos[0], y: pos[1], pins: pins.map(([lab, n], i) => ({ lab, net: n, x: pos[0], y: pos[1] + i })) };
      items.push(it);
      if (typ === "module") parts.fem += pins.length; else if (typ === "bornier") { const n = pins.length; if (n <= 2) parts.born[2]++; else if (n === 3) parts.born[3]++; else { parts.born[2] += Math.floor(n / 2); parts.born[3] += n % 2; } } else parts.comp.push(b.titre);
    });
    // liaisons : alimentation (vers les rails) et signaux (vers la carte programmable)
    items.forEach((it) => it.pins.forEach((p) => {
      const nom = (it.b.titre || it.b.id) + " — " + p.lab;
      const rc = it.x + (it.typ === "composants" ? 5 : 1) + 4 + (NI[p.net] || 0);
      if (p.net && rails[p.net] != null) liaisons.push({ de: it.ref + "." + (it.pins.indexOf(p) + 1), dex: p.x, dey: p.y, vers: "rail " + p.net, vx: rc, vy: rails[p.net], net: p.net, nom });
      else if (p.net) liaisons.push({ de: it.ref + "." + (it.pins.indexOf(p) + 1), dex: p.x, dey: p.y, vers: "rail " + p.net, vx: rc, vy: 2, net: p.net, nom });
      const f = fils.find((f) => f.a === it.b.id + "." + p.lab);
      if (f) { const bn = brMcu(f.b, m), pp = (pinPos[bn] || [])[0]; if (pp) liaisons.push({ de: it.ref + "." + (it.pins.indexOf(p) + 1), dex: p.x, dey: p.y, vers: M.nom.split(" ")[0] + " " + bn, vx: pp[0], vy: pp[1], lane: lane0 + lane++, net: f.t || "SIG", nom: nom + (f.lab ? " (" + f.lab + ")" : "") }); else notes.push("Broche « " + f.b + " » non trouvée sur la carte : à relier à la main (" + nom + ")."); }
      if (!p.net && !f && it.typ === "bornier") { /* sortie vers l'extérieur sans liaison : rien à souder */ }
    }));
    // alimentation de la carte programmable par les rails
    [["+5V", m === "nano" ? "5V" : "5V"], ["GND", "GND"]].concat(rails["3V3"] != null ? [["3V3", "3V3"]] : []).forEach(([net, pin]) => { const pp = (pinPos[pin] || [])[0]; if (pp) liaisons.push({ de: M.nom.split(" ")[0] + " " + pin, dex: pp[0], dey: pp[1], vers: "rail " + net, vx: pp[0] - 2 - (NI[net] || 0), vy: rails[net], net, nom: "alimentation de la carte" + (net === "3V3" ? " (le 3,3 V SORT de la carte et alimente les capteurs 3,3 V)" : "") }); });
    // borne d'entrée d'alimentation
    const ent = { ref: "J0", x: 1, y: Math.floor(ROWS / 2) - 2, pins: [{ lab: "+5 V", net: "+5V" }, { lab: "GND", net: "GND" }].concat(rails["+12V"] != null ? [{ lab: "+12 V", net: "+12V" }] : []).concat(rails["+24V"] != null ? [{ lab: "+24 V", net: "+24V" }] : []) };
    ent.pins.forEach((p, i) => { p.x = ent.x; p.y = ent.y + i; liaisons.push({ de: "J0." + (i + 1), dex: p.x, dey: p.y, vers: "rail " + p.net, vx: p.x + 2 + (NI[p.net] || 0), vy: rails[p.net], net: p.net, nom: "entrée d'alimentation (" + p.lab + ")" }); });
    if (ent.pins.length > 3) parts.born[2] += 2; else parts.born[ent.pins.length]++;
    if (m === "esp32") notes.push("Plan prévu pour l'ESP32 DevKitC 38 broches (rangées écartées de 25,4 mm). Une carte plus large ou à 30 broches change l'écart et l'ordre des broches : suivre sa sérigraphie, les liaisons restent les mêmes (numéros GPIO).");
    externe.forEach((b) => notes.push("« " + (b.titre || (LIB[b.k] || {}).nom || b.k) + " » reste hors de la carte (module sur rail, moteur, alimentation…) : le relier aux borniers indiqués."));
    // ---------- dessin ----------
    const s = 7, W = COLS * s + 20, H = ROWS * s + 20, X = (c) => 10 + c * s, Y = (r) => 10 + r * s;
    let svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="100%" style="background:#f3e7c9;border-radius:6px;font-family:sans-serif">`;
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) svg += `<circle cx="${X(c)}" cy="${Y(r)}" r="1.4" fill="#c9a86a"/>`;
    Object.entries(rails).forEach(([n, r]) => { svg += `<line x1="${X(0)}" y1="${Y(r)}" x2="${X(COLS - 1)}" y2="${Y(r)}" stroke="${COUL[n] || "#555"}" stroke-width="2.2" opacity=".75"/><text x="${X(COLS - 1) - 2}" y="${Y(r) - 2.5}" font-size="6" text-anchor="end" fill="${COUL[n] || "#555"}">${esc(n)}</text>`; });
    svg += `<rect x="${X(x0) - 4}" y="${Y(y0) - 5}" width="${M.ecart * s + 8}" height="${M.g.length * s + 3}" fill="#1c7ed6" opacity=".22" stroke="#1c7ed6"/><text x="${X(x0 + M.ecart / 2)}" y="${Y(y0 + M.g.length / 2)}" font-size="7" text-anchor="middle" fill="#0b3d75" transform="rotate(-90 ${X(x0 + M.ecart / 2)} ${Y(y0 + M.g.length / 2)})">${esc(M.nom)} (USB en haut)</text>`;
    M.g.forEach((n, i) => { svg += `<text x="${X(x0) - 5}" y="${Y(y0 + i) + 2}" font-size="4.6" text-anchor="end">${esc(n)}</text>`; });
    M.d.forEach((n, i) => { svg += `<text x="${X(x0 + M.ecart) + 5}" y="${Y(y0 + i) + 2}" font-size="4.6">${esc(n)}</text>`; });
    liaisons.forEach((l) => { const c = COUL[l.net] || "#2b8a3e", pts = l.lane != null ? `${X(l.dex)},${Y(l.dey)} ${X(l.lane)},${Y(l.dey)} ${X(l.lane)},${Y(l.vy)} ${X(l.vx)},${Y(l.vy)}` : `${X(l.dex)},${Y(l.dey)} ${X(l.vx)},${Y(l.dey)} ${X(l.vx)},${Y(l.vy)}`; svg += `<polyline points="${pts}" fill="none" stroke="${c}" stroke-width="1.2" opacity=".85"/><circle cx="${X(l.vx)}" cy="${Y(l.vy)}" r="1.6" fill="${c}"/>`; });
    items.concat([Object.assign({ typ: "bornier", b: { titre: "Entrée alimentation" } }, ent)]).forEach((it) => {
      const col = it.typ === "module" ? "#7048e8" : it.typ === "bornier" ? "#2b8a3e" : "#868e96", w = it.typ === "composants" ? 5 : 1;
      svg += `<rect x="${X(it.x) - 4}" y="${Y(it.y) - 4}" width="${w * s + 1}" height="${it.pins.length * s + 1}" fill="${col}" opacity=".25" stroke="${col}"/><text x="${X(it.x) - 4}" y="${Y(it.y) - 6}" font-size="5.5" fill="${col}" font-weight="bold">${esc(it.ref)} ${esc(String(it.b.titre || "").slice(0, 34))}</text>`;
      it.pins.forEach((p, i) => { svg += `<circle cx="${X(p.x)}" cy="${Y(p.y)}" r="2.3" fill="${col}"/><text x="${X(p.x) + (w * s) + 1}" y="${Y(p.y) + 2}" font-size="4.4">${i + 1} ${esc(p.lab.slice(0, 26))}</text>`; });
    });
    svg += "</svg>";
    const nb = parts.born[2] + parts.born[3];
    const bom = [["Plaque à pastilles 160 × 100 mm (RS PRO, RS 100-4334) ou plaque à bandes 160 × 100 (Vero 09-1034, RS 100-4328)", 1, 5, "RS PRO 100-4334", "RS"],
      ["Barrettes femelles sécables 2,54 mm (40 broches) : support de la carte programmable" + (parts.fem ? " et des modules" : ""), Math.max(1, Math.ceil((parts.femMcu * 2 + parts.fem) / 40)), 1.5, "barrette femelle 1 × 40, 2,54 mm", "RS, Gotronic, AZ-Delivery"],
      ["Borniers à vis pour circuit imprimé, pas de 5,08 mm (2 et 3 points, emboîtables)", nb, 0.6, "Phoenix Contact MKDS 1,5 ou équivalent", "RS, Farnell, Gotronic"],
      ["Fil de câblage monobrin 0,25 mm² (AWG 24) en 4 couleurs (rouge, noir, jaune, vert) + gaine thermo", 1, 6, "fil monobrin AWG 24", "RS, Gotronic"],
      ["Entretoises M3 × 10 + vis (4 coins de la plaque)", 1, 2, "kit entretoises nylon M3", "Würth, RS"]];
    return { ok: true, svg, liaisons, items, bom, notes, mcu: M.nom };
  }

  // ---------- liste des équipotentielles (commune à KiCad, à la plaque d'essai et au câblage en volant) ----------
  // items : [{ref, typ module|bornier, titre, pins:[{lab, net}], bk}] ; res : [{ref, val, a, b, kind R|C|CP}]
  function netlist(B, LIB) {
    const mb = (B.blocs || []).find((b) => b.id === "mcu"); if (!mb) return null;
    const m = MCU[mb.k] ? mb.k : "cable", mNom = (LIB[mb.k] || {}).nom || mb.k, fils = B.fils || [];
    const brM = (b) => { const s = String(b).replace(/^mcu\./, "").trim(); if (m !== "nano") { const g = /GPIO\s*(\d+)/i.exec(s); if (g) return g[1]; } return s.split(" ")[0]; };
    const netOfMcuPin = (pin) => ({ "5V": "+5V", GND: "GND", "3V3": "+3V3" })[pin] || (m !== "nano" ? "GPIO" + pin : pin);
    const normNet = (n) => ({ "+5V": "+5V", GND: "GND", "3V3": "+3V3", "+12V": "+12V", "+24V": "+24V" })[n] || null;
    const items = [], res = [], netNoms = {}; let nJ = 1, nM = 1, nR = 1, nC = 4, nMes = 1, jonctions = null;
    const pwr = (t) => ({ "3V3": "+3V3", "5V": "+5V", "+5V": "+5V", GND: "GND" })[t];
    const val = (v, u) => v.replace(",", ".") + (u === "M" ? "M" : "k");
    const addR = (v, a, b) => res.push({ ref: "R" + nR++, val: v, a, b, kind: "R" }), addC = (v, a, b, cp) => res.push({ ref: "C" + nC++, val: v, a, b, kind: cp ? "CP" : "C" });
    const mcuNetOf = (b) => { const f = fils.find((f) => f.a.startsWith(b.id + ".")); return f ? netOfMcuPin(brM(f.b)) : null; };
    for (const b of B.blocs) { if (b.id === "mcu") continue;
      // circuit monté sur la plaque (ex. ampli du radar) : circuits intégrés DIP-8 + résistances et condensateurs repérés
      if (b.circuit) { const C = b.circuit;
        (C.ics || []).forEach((ic) => items.push({ ref: ic.ref, typ: "ic", titre: ic.nom + " (" + ic.ref + ")", bk: null, ic, pins: ic.pins.map((n, i) => ({ lab: String(i + 1), num: i + 1, nom: (ic.noms || [])[i] || "", net: n ? normNet(n) || n : "" })) }));
        (C.parts || []).forEach((x) => res.push(Object.assign({ kind: "R" }, x, { a: normNet(x.a) || x.a, b: normNet(x.b) || x.b })));
        Object.assign(netNoms, C.nets || {}); if (C.jonctions) jonctions = C.jonctions; continue; }
      if (!b.pins || !b.pins.length) continue; const L = LIB[b.k] || {};
      if (!b.k && /pont/i.test(b.titre || "")) { const all = (b.titre + " " + b.pins.map((p) => p[0]).join(" "));
        let mm = /([\d,]+)\s*kΩ?\s*\/\s*([\d,]+)\s*kΩ?/.exec(b.titre || ""), r1, r2;
        if (mm) { r1 = mm[1]; r2 = mm[2]; } else { const v = [...all.matchAll(/([\d,]+)\s*kΩ/g)].map((x) => x[1]); r1 = v[0] || "100"; r2 = v[1] || "10"; }
        const mn = mcuNetOf(b); if (!mn) continue; const haut = b.pins[0]; let top = normNet(haut[1]);
        if (!top) { top = "MES" + (nMes++); items.push({ ref: "J" + nJ++, typ: "bornier", titre: b.titre, bk: b.k, pins: [{ lab: (haut[0].split("←")[1] || "entrée").replace(/\(.*?\)/g, "").trim().slice(0, 14), net: top }, { lab: "GND", net: "GND" }] }); }
        addR(val(r1), top, mn); addR(val(r2), mn, "GND"); if (/100\s*nF/.test(all)) addC("100nF", mn, "GND"); continue; }
      { const tr = /(?:\(|, )([\d,]+)\s*(k|M)Ω vers (\+?5V|3V3|GND)\)/.exec(b.titre || ""), mn = mcuNetOf(b); if (tr && mn && b.k) addR(val(tr[1], tr[2]), mn, pwr(tr[3])); }
      const pins0 = b.pins.filter(([lab, n]) => n !== "L" && n !== "N" && !/230 V|→ moteur|A1 A2 B1 B2|MS1 MS2/.test(lab));
      const module = b.k && L.w && !L.din && !b.dehors, typ = module ? "module" : "bornier", ref = (module ? "M" : "J") + (module ? nM++ : nJ++);
      const P = [];
      for (const [lab, n] of pins0) { let net = normNet(n) || (b.nets && b.nets[lab]) || null; const f = fils.find((f) => f.a === b.id + "." + lab); if (f) net = netOfMcuPin(brM(f.b));
        if (/pont 2 × 10 kΩ/.test(lab)) { const mid = "MID" + (nMes++), V = normNet(n) || "+3V3", adc = mcuNetOf(b); addR("10k", V, mid); addR("10k", mid, "GND"); addC("10uF", mid, "GND", true); P.push({ lab: "pince 1", net: mid }); if (adc) P.push({ lab: "pince 2", net: adc }); continue; }
        if (/^sortie$/.test(lab) && P.some((p) => /^MID/.test(p.net))) continue;
        if (/^GND$/.test(lab) && P.some((p) => /^MID/.test(p.net))) continue;
        const rr = /\(([\d,]+)\s*(k|M)Ω(?:\s*\+\s*([\d,]+)\s*nF)?\s*vers\s*(\+?5V|3V3|GND)\)/.exec(lab);
        if (rr && net) { addR(val(rr[1], rr[2]), net, pwr(rr[4])); if (rr[3]) addC(rr[3] + "nF", net, pwr(rr[4])); }
        P.push({ lab: lab.replace(/\s*\(.*?\)\s*/g, " ").replace(/←.*$/, "").trim().slice(0, 14), net: net || "", labLong: lab }); }
      items.push({ ref, typ, titre: b.titre || L.nom || b.k, bk: b.k, pins: P, prise: !!b.prise }); }
    return { m, mk: mb.k, mNom, items, res, netNoms, jonctions };
  }

  // ---------- montage d'essai : plaque d'essai sans soudure (830 points) + câblage en volant ----------
  const NETNOM = { "+5V": "5 V", "+3V3": "3,3 V", GND: "GND", "+12V": "12 V", "+24V": "24 V" };
  function brNom(net, N) { if (NETNOM[net]) return NETNOM[net]; if (/^GPIO/.test(net)) return "GPIO " + net.slice(4); if (/^(MES|MID|SER)/.test(net)) return "point " + net; return net; }
  function essai(B, LIB) {
    const N = netlist(B, LIB); if (!N) return { ok: false, raison: "Montage sans carte programmable." };
    const mcuNom = N.mNom.split(" (")[0].replace(/ sur carte d'extension.*$/, "").replace(/ \+ .*$/, "").replace(/ DevKit 38 broches$/, " DevKit");
    const its = N.items.map((it) => Object.assign({}, it, { pinsAll: it.pins.map((p) => Object.assign({}, p)), pins: it.pins.filter((p) => p.net).map((p) => Object.assign({}, p)) })).filter((it) => it.pins.length);
    N.res = N.res.slice(); let nSer = 1;
    // résistance série indiquée sur la broche, ex. « anode (330 Ω) » : sur la plaque, elle se met entre le fil de la carte et le composant
    its.forEach((it) => it.pins.forEach((p) => { const r = /\((\d+)\s*Ω\)/.exec(p.labLong || ""); if (r && !/vers/.test(p.labLong)) { const n2 = "SER" + nSer++; N.res.push({ ref: "Rs", val: r[1], a: p.net, b: n2, kind: "R" }); p.net = n2; } }));
    const nets = new Set(); its.forEach((it) => it.pins.forEach((p) => nets.add(p.net))); N.res.forEach((r) => { if (!/^@/.test(r.a)) nets.add(r.a); if (!/^@/.test(r.b)) nets.add(r.b); });
    const mcuNet = (n) => n === "+5V" || n === "+3V3" || n === "GND" || /^GPIO|^[DA]\d+$/.test(n);
    const normN = (n) => ({ "5V": "+5V", "3V3": "+3V3" })[n] || n;
    const has5 = nets.has("+5V"), has3 = nets.has("+3V3"), has12 = nets.has("+12V"), has24 = nets.has("+24V");
    // rails : haut = 3,3 V (ou 5 V), bas = 5 V ; les deux « − » = GND
    // B.railsEssai = "5V" : les deux rails + en 5 V (circuits intégrés alimentés en 5 V des deux côtés) ; le 3,3 V devient un point de la plaque
    const railH = B.railsEssai === "5V" && has5 ? "+5V" : has3 ? "+3V3" : "+5V", railB = B.railsEssai === "5V" && has5 ? "+5V" : has3 && has5 ? "+5V" : railH;
    // un point de la plaque : { t: texte, c: colonne (0..), r: rangée (a..j, hp, hm, bp, bm) }
    const cotes = (n) => n === "GND" ? ["h", "b"] : n === railH && n === railB ? ["h", "b"] : n === railH ? ["h"] : n === railB ? ["b"] : [];
    const estRail = (n) => cotes(n).length > 0;
    const railPris = {}, railColPris = {};
    const railTrou = (r, c0, doux) => { for (let d = 0; d < 40; d++) for (const c of d ? [c0 + d, c0 - d] : [c0]) { if (c < 0 || c >= COLN || c % 6 === 5 || railPris[r + c]) continue; if (doux && railColPris[r[0] + c] && d < 6) continue; railPris[r + c] = 1; railColPris[r[0] + c] = 1; return c; } return c0; };
    const R = (n, pref, c, doux) => { const cs2 = cotes(n), side = cs2.includes(pref) ? pref : cs2[0], bas = side === "b", r = n === "GND" ? (bas ? "bm" : "hm") : (bas ? "bp" : "hp");
      return { t: (n === "GND" ? "rail − du " : "rail + du ") + (bas ? "bas" : "haut") + (n === "GND" ? "" : " (" + NETNOM[n] + ")"), c: c == null ? null : railTrou(r, c, doux), r }; };
    const railDe = (n) => estRail(n) ? R(n, "h").t : null;
    // colonnes : modules enfichés dans la moitié haute (trous a), points de jonction des signaux dans la moitié basse
    const COLN = 63, col = {}, place = [], fils = [], notes = [], colMod = {}, icPlace = [], colIC = {}, prisTrou = {};
    let cH = 2, cB = 2;
    const signal = (n) => !estRail(n) && !PUISS[n];
    const P = (c, r) => ({ t: "colonne " + (c + 1) + " trou " + r, c, r });
    const douze = [];   // broches 12 V des modules enfichés (ex. VM d'un driver de moteur) : branchées en tout dernier, hors rails
    its.forEach((it) => {
      if (it.typ !== "module" || it.pins.length > 12) return;
      if (cH + it.pins.length > COLN) return;
      const c0 = cH; it.col0 = c0; cH += it.pins.length + 2;
      place.push({ it, c0 });
      it.pins.forEach((p, i) => { p.col = c0 + i; p.demi = "h"; colMod[c0 + i] = { ref: it.ref, titre: it.titre, lab: p.lab };
        if (estRail(p.net)) { const a = P(c0 + i, "e"), b = R(p.net, "h", c0 + i); fils.push({ type: "strap", de: a.t, vers: b.t, pts: [a, b], net: p.net, quoi: it.titre.split(" (")[0] + " — " + p.lab, mod: it.ref, lab: p.lab }); }
        else if (signal(p.net)) { if (col[p.net] == null) col[p.net] = { c: c0 + i, demi: "h" }; else { const a = P(c0 + i, "d"), b = P(col[p.net].c, col[p.net].demi === "h" ? "d" : "g"); fils.push({ type: "strap", de: a.t, vers: b.t, pts: [a, b], net: p.net, quoi: "relier les deux " + brNom(p.net), mod: it.ref, lab: p.lab }); } }
        else if (PUISS[p.net]) douze.push({ type: "volant", de: it.titre.split(" (")[0] + " — " + p.lab, vers: "alimentation " + PUISS[p.net] + " (à brancher en dernier)", pts: [], net: p.net, quoi: "puissance", mod: it.ref, titre: it.titre, lab: p.lab, labLong: p.labLong || p.lab, col: c0 + i });
      });
    });
    // circuits intégrés DIP-8 à cheval sur la rainure, encoche à DROITE : rangée e = pattes 4, 3, 2, 1 ; rangée f = pattes 5, 6, 7, 8
    const trouLibre = (c, demi, ordre) => { const L = ordre || (demi === "h" ? "dcba" : "ghij"), k = (prisTrou[c + demi] = (prisTrou[c + demi] || 0) + 1) - 1; return P(c, L[Math.min(k, L.length - 1)]); };
    const base = Math.max(cH, cB); let finCircuit = base;
    if (N.jonctions) Object.entries(N.jonctions).forEach(([n, j]) => { const c = base + j.col, h = j.demi === "h"; if (col[normN(n)] == null && nets.has(normN(n))) col[normN(n)] = { c, demi: h ? "h" : "b", jn: true, ordre: h ? "edcba" : "fghij" }; finCircuit = Math.max(finCircuit, c + 2); });
    // patte de circuit intégré désignée par « @U1.8 » → son réseau
    const netAncre = (n) => { const m = /^@(\w+)\.(\d+)$/.exec(n || ""); if (!m) return n; const it = its.find((q) => q.ref === m[1]), pn = it && it.pinsAll.find((q) => q.num === +m[2]); return pn ? pn.net : n; };
    its.forEach((it) => {
      if (it.typ !== "ic") return;
      const c0 = it.ic.col != null ? base + it.ic.col : Math.max(cH, cB, finCircuit); it.col0 = c0; finCircuit = Math.max(finCircuit, c0 + 6); cH = cB = Math.max(cH, cB, finCircuit); icPlace.push({ it, c0 });
      it.pinsAll.forEach((p) => { const haut = p.num <= 4, c = haut ? c0 + 4 - p.num : c0 + p.num - 5, demi = haut ? "h" : "b"; p.col = c; p.demi = demi; p.row = haut ? "e" : "f";
        colIC[c + (haut ? "H" : "B")] = { ref: it.ref, nom: it.ic.nom, num: p.num, nomPin: p.nom, net: p.net }; });
      it.pinsAll.forEach((p) => { if (!p.net) return; const meta = { ic: it.ref, icNom: it.ic.nom, num: p.num, nomPin: p.nom };
        if (estRail(p.net)) { const a = trouLibre(p.col, p.demi), b = R(p.net, p.demi === "h" ? "h" : "b", p.col); fils.push(Object.assign({ type: "strap", de: a.t, vers: b.t, pts: [a, b], net: p.net, quoi: it.ic.nom + " — patte " + p.num }, meta)); }
        else if (signal(p.net)) { if (col[p.net] == null) col[p.net] = { c: p.col, demi: p.demi === "h" ? "h" : "b", trous: (p.demi === "h" ? "dcba" : "ghij").split(""), ic: true, cle: p.col + p.demi };
          else { const a = trouLibre(p.col, p.demi); fils.push(Object.assign({ type: "strap", de: a.t, vers: "", pts: [a, null], net: p.net, quoi: "relier les deux " + brNom(p.net), relie: true }, meta)); } }
      });
    });
    // jonctions des signaux restants (une colonne sur deux, pour la lisibilité)
    if (N.jonctions || icPlace.length) cH = cB = Math.max(cH, cB, finCircuit);
    cB = Math.max(cB, cH);
    nets.forEach((n) => { if (signal(n) && col[n] == null) { col[n] = { c: cB, demi: "b" }; cB += 2; } });
    // largeur utile de la plaque et colonnes libres des rails (un trou de rail par fil)
    let NV = Math.min(COLN, Math.max(24, Math.max(cH, cB) + 4)); const libre = {};
    const railC = (r) => { const k = r[0]; let c = (libre[k] == null ? Math.max(cH, cB, 2) : libre[k] + 1); while (c < COLN - 1 && (c % 6 === 5 || railPris[r + c] || railPris[(r[1] === "p" ? r[0] + "m" : r[0] + "p") + c])) c++; libre[k] = c; railPris[r + c] = 1; railColPris[r[0] + c] = 1; return c; };
    const usage = {}; const prochain = (n) => (usage[n] = (usage[n] || 0) + 1) - 1;
    const trou = (n) => { const o = col[n]; if (o.ic) return trouLibre(o.c, o.demi); if (o.jn) return trouLibre(o.c, o.demi, o.ordre); const k = prochain(n); return P(o.c, o.demi === "h" ? "bcd"[k % 3] : "fghij"[k % 5]); };
    // straps « relier » des pattes de circuit intégré : l'autre bout va dans la colonne du même signal
    fils.forEach((f) => { if (f.relie && !f.pts[1]) { const b = trou(f.net); f.pts[1] = b; f.vers = b.t; } });
    // carte programmable → plaque (Dupont mâle-femelle)
    const mcuPins = [...nets].filter(mcuNet), F0 = [];
    const ordre = (n) => n === "GND" ? 0 : n === "+5V" ? 1 : n === "+3V3" ? 2 : 3;
    mcuPins.sort((a, b) => ordre(a) - ordre(b) || a.localeCompare(b, "fr", { numeric: true })).forEach((n) => {
      const br = n === "+5V" ? "5V" : n === "+3V3" ? "3V3" : n === "GND" ? "GND" : brNom(n), q = estRail(n) ? R(n, "h") : trou(n);
      F0.push({ type: "dupont", de: mcuNom + " · " + br, vers: q.t, pts: [q], net: n, mcu: br, quoi: n === "+5V" ? "alimentation 5 V des modules (vient de l'USB)" : n === "+3V3" ? "alimentation 3,3 V des capteurs" : n === "GND" ? "masse commune" : "signal" }); });
    F0.push({ type: "strap", de: "rail − du haut", vers: "rail − du bas", pts: [], net: "GND", quoi: "relier les deux masses (bout de la plaque)", rails: true });
    if (railB === railH) F0.push({ type: "strap", de: "rail + du haut", vers: "rail + du bas", pts: [], net: railH, quoi: "relier les deux rails + (" + NETNOM[railH] + ")", rails: true });
    else if (mcuPins.includes(railB)) { const q = R(railB, "b"); F0.push({ type: "dupont", de: mcuNom + " · " + (railB === "+5V" ? "5V" : "3V3"), vers: q.t, pts: [q], net: railB, mcu: railB === "+5V" ? "5V" : "3V3", quoi: "alimentation " + NETNOM[railB] }); }
    fils.unshift(...F0.filter((f, i) => !(f.de.endsWith("· 5V") && F0.findIndex((g) => g.de === f.de) !== i)));
    // éléments non enfichés (capteurs à fils, modules à borniers, sorties) : fil vers la plaque
    its.forEach((it) => { if (it.col0 != null || it.typ === "ic") return; it.pins.forEach((p) => {
      const meta = { item: it.ref, titre: it.titre, lab: p.lab, ityp: it.typ, bk: it.bk, prise: it.prise };
      if (PUISS[p.net]) { fils.push(Object.assign({ type: "volant", de: it.titre.split(" (")[0] + " — " + p.lab, vers: "alimentation " + PUISS[p.net] + " (hors plaque, à brancher en dernier)", pts: [], net: p.net, quoi: "puissance" }, meta)); return; }
      const q = estRail(p.net) ? R(p.net, "b") : trou(p.net); fils.push(Object.assign({ type: it.typ === "module" ? "dupont" : "fil", de: it.titre.split(" (")[0] + " — " + p.lab, vers: q.t, pts: [q], net: p.net, quoi: /^(MES|MID|SER)/.test(p.net) ? "point de mesure" : estRail(p.net) ? "alimentation" : "signal" }, meta)); }); });
    // résistances et condensateurs : enfichés entre deux points (côté rail le plus proche)
    N.res.forEach((x) => { const nom = (x.ref && /^[RC]\d/.test(x.ref) && x.circ ? x.ref + " : " : "") + (x.kind === "R" ? "Résistance " + x.val.replace(".", ",").replace("k", " kΩ").replace("M", " MΩ") + (/[kM]$/.test(x.val) ? "" : " Ω") : "Condensateur " + x.val.replace("uF", " µF").replace("nF", " nF").replace("pF", " pF") + (x.kind === "CP" ? " (− côté GND)" : ""));
      const ancre = (n) => { const m = /^@(\w+)\.(\d+)$/.exec(n || ""); if (!m) return null; const pl = icPlace.find((q) => q.it.ref === m[1]), pn = pl && pl.it.pinsAll.find((q) => q.num === +m[2]); return pn ? { c: pn.col, demi: pn.demi, net: pn.net } : null; };
      const A0 = ancre(x.a), B0 = ancre(x.b), na = A0 ? A0.net : x.a, nb = B0 ? B0.net : x.b;
      const refDe = (n, an) => an ? { c: an.c, demi: an.demi } : col[n] || null, ra = refDe(na, A0), rb = refDe(nb, B0), o = ra || rb;
      let deuxRails = null; if (!o && estRail(na) && estRail(nb)) { const cote = cotes(na).includes("b") && cotes(nb).includes("b") ? "b" : "h"; deuxRails = { cote, c: railC(cote + "p") }; }
      const pt = (n, an, autre) => an ? trouLibre(an.c, an.demi) : deuxRails ? R(n, deuxRails.cote, deuxRails.c) : estRail(n) ? R(n, autre ? autre.demi : "h", autre ? autre.c : null, true) : col[n] ? trou(n) : { t: brNom(n), c: null, r: null };
      const A = pt(na, A0, rb), B2 = pt(nb, B0, ra), x2 = Object.assign({}, x, { a: na, b: nb });
      fils.push({ type: "composant", de: nom, vers: A.t + " ↔ " + B2.t, pts: [A, B2], net: na, quoi: brNom(na) + " ↔ " + brNom(nb), res: x2 }); });
    fils.push(...douze);   // en dernier : « Plus tard » (12 V)
    // câblage en volant : liste des points à réunir pour chaque liaison
    const pts = {}, pts2 = {}; const add = (n, t, o) => { (pts[n] = pts[n] || []).push(t); (pts2[n] = pts2[n] || []).push(o); };
    mcuPins.forEach((n) => { const br = n === "+5V" ? "5V" : n === "+3V3" ? "3V3" : brNom(n); add(n, mcuNom + " " + br, { k: "mcu", br }); });
    its.forEach((it) => it.pins.forEach((p) => it.typ === "ic" ? add(p.net, it.ic.nom + " patte " + p.num, { k: "ic", ref: it.ref, nom: it.ic.nom, num: p.num, nomPin: p.nom }) : add(p.net, it.titre.split(" (")[0] + " : " + p.lab, { k: "item", ref: it.ref, titre: it.titre, lab: p.lab, bk: it.bk, ityp: it.typ, prise: it.prise })));
    N.res.forEach((x0) => { const x = Object.assign({}, x0, { a: netAncre(x0.a), b: netAncre(x0.b) }), t = (x.kind === "R" ? "résistance " + x.val.replace(".", ",").replace("k", " kΩ").replace("M", " MΩ") + (/[kM]$/.test(x.val) ? "" : " Ω") : "condensateur " + x.val.replace("uF", " µF").replace("nF", " nF")); add(x.a, t + " (patte 1)", { k: "res", x, patte: 1, autre: x.b }); add(x.b, t + " (patte 2)", { k: "res", x, patte: 2, autre: x.a }); });
    const ordreV = (n) => n === "GND" ? 0 : n === "+5V" ? 1 : n === "+3V3" ? 2 : n === "+12V" ? 4 : n === "+24V" ? 5 : 3;
    const vol = Object.keys(pts).sort((a, b) => ordreV(a) - ordreV(b) || a.localeCompare(b, "fr", { numeric: true })).map((n) => ({ net: n, nom: brNom(n), points: pts[n], pts2: pts2[n] }));
    // notes
    if (N.mk === "esp32" || N.m === "cable") notes.push("Carte ESP32 trop large pour une seule plaque d'essai : on la laisse à côté et on la relie par des fils Dupont mâle-femelle (femelle sur la broche de la carte, mâle dans la plaque).");
    else notes.push("L'Arduino Nano peut aussi s'enficher à cheval sur la rainure centrale de la plaque : les fils partent alors de la colonne de chaque broche. Le plus simple reste de la laisser à côté avec des Dupont mâle-femelle.");
    if (has12) notes.push("Le 12 V (pompe, moteur, relais, ruban) ne passe PAS par la plaque d'essai : pour un premier essai, laisse ces charges débranchées ; les LED des modules suffisent à vérifier le programme. Masse commune : le GND de l'alimentation 12 V rejoint le rail −.");
    if (has24) notes.push("Le 24 V (chauffe, moteur, ventilateur) ne passe PAS par la plaque d'essai : pour un premier essai, laisse ces charges débranchées ; l'écran et les mesures suffisent à vérifier le programme. Masse commune : le GND de l'alimentation 24 V rejoint le rail −.");
    if (has3 && railH === "+3V3") notes.push("Les capteurs reliés au rail 3,3 V ne doivent jamais recevoir de 5 V (BME280, écran, carte SD…).");
    if (icPlace.length) notes.push("Circuits intégrés : encoche (demi-lune) tournée vers la droite, à cheval sur la rainure du milieu. À l'envers, un circuit intégré chauffe et grille.");
    if (N.m !== "nano") notes.push("Rappel ESP32 : les GPIO supportent 3,3 V maximum. Une sortie 5 V d'un capteur passe par le pont diviseur indiqué.");
    notes.push("Pendant le câblage, la carte est débranchée de l'USB. Avant de rebrancher : vérifie qu'aucun fil ne relie un rail + au rail −.");
    // trous des rails des fils qui n'en ont pas encore : attribués maintenant, puis la plaque dessinée assez large
    fils.forEach((f) => (f.pts || []).forEach((q) => { if (q && q.c == null && /^[hb][pm]$/.test(q.r || "")) q.c = railC(q.r); }));
    fils.forEach((f) => (f.pts || []).forEach((q) => { if (q && q.c != null) NV = Math.max(NV, Math.min(COLN, q.c + 3)); }));
    // ---------- dessin de la plaque d'essai ----------
    const s = 9, X = (c) => 26 + c * s, YR = { hp: 14, hm: 22, a: 40, b: 49, c: 58, d: 67, e: 76, f: 100, g: 109, h: 118, i: 127, j: 136, bp: 154, bm: 162 }, W = X(NV) + 34, H = 182;
    const CO = { "+5V": "#d62828", "+3V3": "#f08c00", GND: "#1c3faa", "+12V": "#e8590c", "+24V": "#c2255c" }, cs = (n) => CO[n] || "#2b8a3e";
    let svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${Math.round(W * 1.7)}" style="max-width:none;background:#fbfbf7;border:1px solid #ddd;border-radius:6px;font-family:sans-serif">`;
    svg += `<rect x="8" y="6" width="${W - 16}" height="${H - 12}" rx="6" fill="#f4f4ee" stroke="#ccc"/>`;
    [["hp", railH], ["hm", "GND"], ["bp", railB], ["bm", "GND"]].forEach(([r, n]) => { svg += `<line x1="${X(0)}" y1="${YR[r]}" x2="${X(NV - 1)}" y2="${YR[r]}" stroke="${cs(n)}" stroke-width="1" opacity=".5"/><text x="12" y="${YR[r] + 3}" font-size="8" fill="${cs(n)}" font-weight="bold">${r.endsWith("p") ? "+" : "−"}</text><text x="${X(NV - 1) + 6}" y="${YR[r] + 3}" font-size="6" fill="${cs(n)}">${esc(NETNOM[n])}</text>`;
      for (let c = 0; c < NV; c++) if (c % 6 !== 5) svg += `<rect x="${X(c) - 1.5}" y="${YR[r] - 1.5}" width="3" height="3" fill="#999"/>`; });
    svg += `<rect x="${X(0) - 4}" y="84" width="${X(NV - 1) - X(0) + 8}" height="6" fill="#e4e4dc"/>`;
    "abcdefghij".split("").forEach((l) => { svg += `<text x="16" y="${YR[l] + 2.5}" font-size="6" fill="#888">${l}</text>`; for (let c = 0; c < NV; c++) svg += `<rect x="${X(c) - 1.5}" y="${YR[l] - 1.5}" width="3" height="3" fill="#aaa"/>`; });
    for (let c = 0; c < NV; c += 5) svg += `<text x="${X(c)}" y="33" font-size="5.5" text-anchor="middle" fill="#888">${c + 1}</text><text x="${X(c)}" y="147" font-size="5.5" text-anchor="middle" fill="#888">${c + 1}</text>`;
    // modules enfichés
    place.forEach(({ it, c0 }) => { const w = it.pins.length; svg += `<rect x="${X(c0) - 4}" y="${YR.a - 8}" width="${(w - 1) * s + 8}" height="12" rx="2" fill="#7048e8" opacity=".18" stroke="#7048e8"/><text x="${X(c0) - 3}" y="${YR.a - 10}" font-size="6" fill="#5f3dc4" font-weight="bold">${esc(it.titre.split(" (")[0].slice(0, Math.max(7, it.pins.length * 3 + 3)))}</text>`;
      it.pins.forEach((p, i) => { svg += `<circle cx="${X(c0 + i)}" cy="${YR.a}" r="3" fill="#7048e8"/><text transform="translate(${X(c0 + i) + 2},${YR.a + 5}) rotate(70)" font-size="5" fill="#333">${esc(p.lab.slice(0, 8))}</text>`;
        if (railDe(p.net)) { const ry = p.net === "GND" ? YR.hm : p.net === railH ? YR.hp : YR.bp; svg += `<path d="M${X(c0 + i)} ${YR.e} L${X(c0 + i)} ${YR.e + 4}" stroke="${cs(p.net)}"/><path d="M${X(c0 + i) + 1.5} ${YR.e} C ${X(c0 + i) + 12} ${YR.c}, ${X(c0 + i) + 10} ${ry + 10}, ${X(c0 + i) + 3} ${ry}" fill="none" stroke="${cs(p.net)}" stroke-width="1.6"/>`; } }); });
    icPlace.forEach(({ it, c0 }) => { svg += `<rect x="${X(c0) - 4.5}" y="${YR.e - 4}" width="${3 * s + 9}" height="${YR.f - YR.e + 8}" rx="2" fill="#2b2b2b"/><path d="M${X(c0 + 3) + 4.5} ${(YR.e + YR.f) / 2 - 3} a3 3 0 0 0 0 6" fill="#888"/><text x="${X(c0) + 1.5 * s}" y="${(YR.e + YR.f) / 2 + 2}" font-size="5.5" text-anchor="middle" fill="#fff">${esc(it.ic.nom)}</text>`; });
    // jonctions de signaux (moitié basse)
    Object.entries(col).forEach(([n, o]) => { if (o.demi !== "b" || o.ic) return; svg += `<rect x="${X(o.c) - 3.5}" y="${YR.f - 4}" width="7" height="${YR.j - YR.f + 8}" rx="2" fill="none" stroke="${cs(n)}" stroke-width="1.2"/><text transform="translate(${X(o.c) + 1.8},${YR.j + 7}) rotate(70)" font-size="5.2" fill="${cs(n)}">${esc(brNom(n))}</text>`; });
    Object.entries(col).forEach(([n, o]) => { if (o.demi !== "h") return; const it = place.find((x) => x.it.pins.some((p) => p.col === o.c)); svg += `<text x="${X(o.c)}" y="${YR.e + 12}" font-size="4.6" text-anchor="middle" fill="${cs(n)}">${esc(brNom(n).replace("GPIO ", "G").replace(/^point /, ""))}</text>`; });
    // extrémités des fils numérotées (même numéro que le tableau)
    const RY2 = { hp: YR.hp, hm: YR.hm, bp: YR.bp, bm: YR.bm };
    const xy = (q) => !q || q.r == null || q.c == null ? null : RY2[q.r] != null ? [X(q.c), RY2[q.r]] : [X(q.c), YR[q.r]];
    fils.forEach((f) => { f.xy = (f.pts || []).map(xy); f.pts.forEach((q, k) => { if (q && q.c == null && f.xy[k]) q.c = Math.round((f.xy[k][0] - 26) / s); }); });
    fils.forEach((f, i) => { const col2 = cs(f.net), Q = f.xy;
      if (f.type === "strap" && Q.length === 2 && Q[0] && Q[1] && f.de.startsWith("colonne") && f.vers.startsWith("colonne")) svg += `<path d="M${Q[0][0]} ${Q[0][1]} Q ${(Q[0][0] + Q[1][0]) / 2} ${Q[0][1] + 10} ${Q[1][0]} ${Q[1][1]}" fill="none" stroke="${col2}" stroke-width="1.6"/>`;
      if (f.type === "composant" && Q[0] && Q[1]) svg += `<path d="M${Q[0][0]} ${Q[0][1]} Q ${(Q[0][0] + Q[1][0]) / 2 + 8} ${(Q[0][1] + Q[1][1]) / 2} ${Q[1][0]} ${Q[1][1]}" fill="none" stroke="#8d6e3f" stroke-width="2.4"/><rect x="${(Q[0][0] + Q[1][0]) / 2 + 1}" y="${(Q[0][1] + Q[1][1]) / 2 - 4}" width="6" height="8" rx="1.5" fill="#d9b382" stroke="#8d6e3f" stroke-width=".6"/>`;
      if (f.type === "strap") return;
      Q.forEach((q) => { if (!q) return; svg += `<circle cx="${q[0]}" cy="${q[1]}" r="3.6" fill="${f.type === "composant" ? "#8d6e3f" : col2}" stroke="#fff" stroke-width=".8"/><text x="${q[0]}" y="${q[1] + 1.9}" font-size="4.6" text-anchor="middle" fill="#fff" font-weight="bold">${i + 1}</text>`; }); });
    svg += NV < COLN ? `<text x="${X(NV - 1) + 12}" y="${H / 2}" font-size="6" fill="#888" text-anchor="middle" transform="rotate(90 ${X(NV - 1) + 12} ${H / 2})">… colonnes ${NV + 1} à 63 libres</text></svg>` : `</svg>`;
    // matériel d'essai
    const nD = fils.filter((f) => f.type === "dupont").length, nS = fils.filter((f) => f.type === "strap").length;
    const bom = [["Plaque d'essai sans soudure 830 points (avec rails d'alimentation)", 1, "plaque « MB-102 » ou équivalent"],
      ["Fils Dupont mâle-femelle 20 cm (carte → plaque, modules à broches mâles)", Math.max(nD, 1), "lot de 40"],
      ["Fils Dupont mâle-mâle ou straps pour plaque d'essai", Math.max(nS, 1), "lot de 65 straps"]];
    return { ok: true, svg, fils, volant: vol, notes, bom, mcu: mcuNom, rails: { haut: NETNOM[railH], bas: NETNOM[railB] },
      railH, railB, has5, has3, has12, has24, m: N.m, mk: N.mk, NV, col, colMod, COLN, cH, cB, YR, s, W, H,
      ics: icPlace.map(({ it, c0 }) => ({ ref: it.ref, nom: it.ic.nom, noms: it.ic.noms || [], c0, pins: it.pinsAll.map((p) => ({ num: p.num, nom: p.nom, net: p.net, col: p.col, row: p.row, demi: p.demi })) })), colIC, netNoms: N.netNoms || {},
      modules: place.map(({ it, c0 }) => ({ ref: it.ref, titre: it.titre, bk: it.bk, c0, pins: it.pins.map((p) => ({ lab: p.lab, net: p.net, col: p.col })) })),
      items: its.map((it) => ({ ref: it.ref, typ: it.typ, titre: it.titre, bk: it.bk, place: it.col0 != null, prise: !!it.prise, pins: it.pins.map((p) => ({ lab: p.lab, net: p.net })) })) };
  }
  G.CARTE = { generer, MCU, netlist, essai };
})(typeof window !== "undefined" ? window : globalThis);
