/* Configurateur maison : électricité (NF C 15-100, édition 2024 — partie 10 logements), plomberie (NF DTU 60.11)
   et pompes / moteurs (piscine, poste de relevage, arrosage, surpresseur ou pompe de puits).
   Calculs INDICATIFS pour préparer un projet et une liste de matériel : ils ne remplacent ni le texte des normes
   ni l'étude d'un professionnel (Consuel pour une installation électrique neuve ou entièrement refaite). */
(function (G) {
  "use strict";
  let C = null, ONG = "elec", SOUS = "piscine";
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const NB = (v, d) => { const t = String(v == null ? "" : v).trim().replace(",", "."); const n = Number(t); return t !== "" && isFinite(n) ? n : d; };
  const fx = (n, d) => Number(n).toLocaleString("fr-FR", { maximumFractionDigits: d == null ? 1 : d });
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const tw = (head, rows) => `<div class="tw"><table><tr>${head.map((h) => `<th>${esc(h)}</th>`).join("")}</tr>${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("")}</table></div>`;

  // ---------- valeurs par défaut (maison type T4 de plain-pied) ----------
  const DEF = {
    elec: { tri: "mono", prisesSection: "2.5", distance: 12,
      pieces: [{ t: "sejour", nom: "Séjour", s: 30, pr: 0, pl: 2, ch: 0 }, { t: "cuisine", nom: "Cuisine", s: 10, pr: 0, pl: 1, ch: 0 }, { t: "chambre", nom: "Chambre 1", s: 12, pr: 0, pl: 1, ch: 0 }, { t: "chambre", nom: "Chambre 2", s: 11, pr: 0, pl: 1, ch: 0 }, { t: "chambre", nom: "Chambre 3", s: 10, pr: 0, pl: 1, ch: 0 },
        { t: "sdb", nom: "Salle de bains", s: 6, pr: 0, pl: 2, ch: 0 }, { t: "wc", nom: "WC", s: 2, pr: 0, pl: 1, ch: 0 }, { t: "entree", nom: "Entrée / couloir", s: 9, pr: 0, pl: 2, ch: 0 }, { t: "cellier", nom: "Cellier", s: 5, pr: 0, pl: 1, ch: 0 }, { t: "garage", nom: "Garage / atelier", s: 20, pr: 4, pl: 2, ch: 0 }],
      eq: { plaque: true, four: true, ll: true, lv: true, sl: false, cong: true, ce: true, ceKW: 2.2, vmc: true, volets: 4, clim: false, climKW: 2.5, irve: "0", pext: 2, eext: 3, portail: false, piscine: false, relevage: false, arrosage: false } },
    plomb: { app: { evier: 1, lv: 1, ll: 1, lavabo: 2, lavemains: 1, douche: 1, baignoire: 0, wc: 2, bidet: 0, extr: 1 }, occ: 4, ce: "elec", pression: 4, reseau: "per", dist: 8, distEv: 4 },
    pompes: {
      piscine: { L: 8, l: 4, p: 1.5, T: 24, P: 0.75, In: 0, tri: "mono", vv: false, dist: 25, proj: 1, projW: 30, distProj: 12, elec: 200, pac: 0 },
      relevage: { type: "ev", wc: 1, lavabo: 1, douche: 1, baignoire: 0, ll: 0, evier: 0, lv: 0, Qep: 5, Hg: 3, Lr: 15, D: 40.8, Z: 15, P: 0.75, In: 0, tri: "mono", dist: 15 },
      arrosage: { source: "reseau", seauL: 10, seauS: 30, pression: 3, pelouse: 200, massifs: 40, tete: "tuyere", besoin: 25, jours: 3, P: 0.9, In: 0, tri: "mono", dist: 20, Lcable: 40 },
      surp: { Q: 2.4, asp: 4, Hd: 5, Pserv: 2, L: 30, D: 26, Z: 20, P: 0.9, In: 0, tri: "mono", dist: 10 },
    },
  };
  const fusion = (d, v) => { if (Array.isArray(d)) return Array.isArray(v) ? v : clone(d); if (d && typeof d === "object") { const o = {}; Object.keys(d).forEach((k) => { o[k] = fusion(d[k], v && typeof v === "object" ? v[k] : undefined); }); return o; } return v === undefined ? d : v; };
  const lire = () => fusion(DEF, C.store.get("ac_config", {}));
  const ecrire = (cfg) => C.store.set("ac_config", cfg);

  // ---------- électricité : règles et calculs communs ----------
  const RHO = 0.0225, SECTIONS = [1.5, 2.5, 4, 6, 10, 16, 25], CAL = [2, 6, 10, 16, 20, 25, 32, 40, 50, 63];
  // courant admissible, cuivre isolé PVC sous conduit (méthode B1), 2 ou 3 conducteurs chargés : valeurs prudentes
  const IZ = { m: { 1.5: 17.5, 2.5: 24, 4: 32, 6: 41, 10: 57, 16: 76, 25: 101 }, t: { 1.5: 15.5, 2.5: 21, 4: 28, 6: 36, 10: 50, 16: 68, 25: 89 } };
  const dU = (S, L, I, tri, cos) => 100 * (tri ? Math.sqrt(3) : 2) * RHO * L * I * (cos || 0.8) / S / (tri ? 400 : 230);
  function cable(I, L, tri, dUmax, Imin) { const t = tri ? "t" : "m"; for (const S of SECTIONS) if (IZ[t][S] >= Math.max(I, Imin || 0) && dU(S, L, I, tri) <= dUmax) return { S, iz: IZ[t][S], du: dU(S, L, I, tri) }; return { S: 25, iz: IZ[t][25], du: dU(25, L, I, tri), trop: true }; }
  const GV = [[0.4, 0.63], [0.63, 1], [1, 1.6], [1.6, 2.5], [2.5, 4], [4, 6.3], [6, 10], [9, 14], [13, 18], [17, 23], [20, 25], [24, 32]];
  function moteur(PkW, tri, InPlaque) { const k = PkW < 1.5 ? 0.65 : PkW < 4 ? 0.7 : 0.75, In = InPlaque > 0 ? InPlaque : PkW * 1000 / ((tri ? Math.sqrt(3) * 400 : 230) * k); return { In, estime: !(InPlaque > 0), gv: GV.find((g) => In >= g[0] && In <= g[1]) || GV[GV.length - 1] }; }
  // circuit depuis le tableau : disjoncteur ≥ 1,25 × I, câble protégé par ce disjoncteur, chute de tension ≤ 5 %
  function circuitDe(I, L, tri) { const cal = CAL.find((a) => a >= I * 1.25) || 63; const c = cable(I, L, tri, 5, cal); return { I, cal, S: c.S, du: c.du, iz: c.iz, trop: c.trop }; }
  const HW = (Qm3h, Dmm) => Qm3h <= 0 || Dmm <= 0 ? 0 : 10.67 * Math.pow(Qm3h / 3600, 1.852) / (Math.pow(140, 1.852) * Math.pow(Dmm / 1000, 4.8704));   // pertes de charge (Hazen-Williams, PE/PVC), m par m

  const TP = { sejour: "Séjour", chambre: "Chambre / bureau", cuisine: "Cuisine", sdb: "Salle de bains / d'eau", wc: "WC", entree: "Entrée / couloir", cellier: "Cellier / buanderie", garage: "Garage / atelier" };
  function prMin(p) { const s = NB(p.s, 0); switch (p.t) { case "sejour": return s <= 28 ? Math.max(5, Math.ceil(s / 4)) : 7; case "chambre": return 3; case "cuisine": return s <= 4 ? 3 : 6; case "wc": return 0; default: return s > 4 ? 1 : 0; } }
  const rjMin = (p) => p.t === "sejour" ? 2 : p.t === "chambre" ? 1 : 0;

  function calcElec(cfg) {
    const e = cfg.elec, eq = e.eq, tri = e.tri === "tri", dist = NB(e.distance, 12);
    const sec25 = String(e.prisesSection) !== "1.5", capP = sec25 ? 12 : 8, secP = sec25 ? 2.5 : 1.5, calP = sec25 ? 20 : 16;
    const P = (e.pieces || []).map((p) => { const min = prMin(p); return Object.assign({}, p, { s: NB(p.s, 0), min, n: Math.max(min, Math.round(NB(p.pr, 0))), pl: Math.max(1, Math.round(NB(p.pl, 1))), ch: Math.max(0, NB(p.ch, 0)), rj: rjMin(p), conseil: p.t === "sejour" && NB(p.s, 0) > 28 ? Math.ceil(NB(p.s, 0) / 4) : 0 }); });
    const surf = P.reduce((t, p) => t + p.s, 0), nbPP = P.filter((p) => p.t === "sejour" || p.t === "chambre").length;
    const circ = [], add = (o) => { const c = Object.assign({ nb: 0, besoin: "", direct: false, tri: false, pieces: [], nom: "" }, o); circ.push(c); return c; };
    // répartit des points (lampes ou prises) sur le minimum de circuits, de façon équilibrée (ex. 25 prises → 9 + 9 + 7, pas 12 + 12 + 1)
    const remplir = (items, cap, fab) => { const tot = items.reduce((t, p) => t + p.n, 0); if (!tot) return; const cible = Math.ceil(tot / Math.ceil(tot / cap)); let cur = null;
      items.forEach((p) => { let r = p.n; while (r > 0) { if (!cur || cur.nb >= cible) cur = fab(); const q = Math.min(r, cible - cur.nb); cur.nb += q; r -= q; if (!cur.pieces.includes(p.nom)) cur.pieces.push(p.nom); } }); };
    // éclairage : 8 points maxi par circuit, au moins 2 circuits (zone jour / zone nuit) sauf studio
    const nuit = (p) => p.t === "chambre" || p.t === "sdb", gs = nbPP <= 1 ? [P] : [P.filter((p) => !nuit(p)), P.filter(nuit)].filter((g) => g.length);
    gs.forEach((g, gi) => remplir(g.map((p) => ({ nom: p.nom, n: p.pl })), 8, () => add({ usage: "eclairage", S: 1.5, cal: 16, zone: gs.length > 1 ? (gi ? "nuit" : "jour") : "" })));
    // prises : 6 prises de la cuisine sur un circuit dédié 2,5 mm² / 20 A, le reste en circuits de 12 (2,5 mm²) ou 8 (1,5 mm²)
    const cuis = P.find((p) => p.t === "cuisine");
    if (cuis) { const k = Math.min(6, cuis.n); add({ usage: "cuisine", S: 2.5, cal: 20, nb: k, pieces: [cuis.nom], nom: "Prises de la cuisine (circuit dédié, plan de travail)" }); }
    const aPlacer = P.map((p) => ({ nom: p.nom, n: p === cuis ? Math.max(0, p.n - 6) : p.n + (p.t === "sejour" ? 2 : 0) }));
    // GTL : au moins 2 prises 16 A pour la box et les appareils de communication, sur un circuit dédié
    add({ usage: "prises", S: 1.5, cal: 16, nb: 2, pieces: ["GTL / tableau de communication"], nom: "Prises du tableau de communication (2, circuit dédié)" });
    remplir(aPlacer, capP, () => add({ usage: "prises", S: secP, cal: calP }));
    // circuits spécialisés (un appareil par circuit)
    const spec = (nom, S, cal, o) => add(Object.assign({ usage: "spec", nom, S, cal, nb: 1 }, o || {}));
    if (eq.plaque) { if (tri) spec("Plaque de cuisson (triphasée)", 2.5, 20, { besoin: "A", tri: true }); else spec("Plaque de cuisson", 6, 32, { besoin: "A" }); }
    if (eq.four) spec("Four", 2.5, 20);
    if (eq.ll) spec("Lave-linge", 2.5, 20, { besoin: "A" });
    if (eq.sl) spec("Sèche-linge", 2.5, 20, { besoin: "A" });
    if (eq.lv) spec("Lave-vaisselle", 2.5, 20);
    if (eq.cong) spec("Congélateur", 2.5, 20);
    if (eq.ce) { const kw = NB(eq.ceKW, 2.2), t = kw <= 4 ? [2.5, 20] : kw <= 5.5 ? [4, 25] : [6, 32]; spec(`Chauffe-eau ${fx(kw)} kW (via contacteur heures creuses)`, t[0], t[1], { direct: true }); }
    if (eq.vmc) spec("VMC", 1.5, 2);
    const nv = Math.max(0, Math.round(NB(eq.volets, 0))), kv = Math.ceil(nv / 10); for (let i = 0; i < kv; i++) { const k = Math.floor(nv / kv) + (i < nv % kv ? 1 : 0); spec(`Volets roulants (${k} moteur${k > 1 ? "s" : ""})`, 1.5, 16, { nb: k }); }
    let cc = null;
    P.filter((p) => p.ch > 0).forEach((p) => {
      if (p.ch > 4500) { const t = p.ch <= 5750 ? [4, 25] : [6, 32]; spec(`Chauffage ${p.nom} (${fx(p.ch)} W)`, t[0], t[1], { usage: "chauffage", direct: true, w: p.ch, pieces: [p.nom] }); return; }
      if (!cc || cc.w + p.ch > 4500) cc = add({ usage: "chauffage", S: 2.5, cal: 20, w: 0, direct: true }); cc.w += p.ch; cc.nb++; cc.pieces.push(p.nom);
    });
    circ.filter((c) => c.usage === "chauffage" && !c.nom).forEach((c) => { if (c.w <= 3500) { c.S = 1.5; c.cal = 16; } c.nom = `Chauffage (${fx(c.w)} W)`; });
    if (eq.clim) { const kw = NB(eq.climKW, 2.5), I = kw * 1000 / 230, t = I <= 16 ? [2.5, 20] : I <= 20 ? [4, 25] : [6, 32]; spec(`Climatisation / pompe à chaleur (${fx(kw)} kW électriques)`, t[0], t[1], { besoin: "F" }); }
    if (eq.irve === "prise") spec("Recharge véhicule : prise renforcée (≈ 2,3 à 3,2 kW)", 2.5, 20, { usage: "irve" });
    if (eq.irve === "3.7") spec("Recharge véhicule : borne 3,7 kW (2,5 mm² mini, 6 mm² si longue distance, voir notice)", 2.5, 20, { usage: "irve", direct: true });
    if (eq.irve === "7.4") spec("Recharge véhicule : borne 7,4 kW (installateur IRVE obligatoire)", 10, 40, { usage: "irve", direct: true });
    const npe = Math.max(0, Math.round(NB(eq.pext, 0))); for (let i = 0; i * capP < npe; i++) spec(`Prises extérieures étanches (${Math.min(capP, npe - i * capP)})`, 2.5, 20, { nb: Math.min(capP, npe - i * capP) });
    const nee = Math.max(0, Math.round(NB(eq.eext, 0))); for (let i = 0; i * 8 < nee; i++) spec(`Éclairage extérieur (${Math.min(8, nee - i * 8)} points)`, 1.5, 16, { usage: "eclairage", nb: Math.min(8, nee - i * 8) });
    if (eq.portail) spec("Portail motorisé (2,5 mm² si plus de 20 m)", 1.5, 16);
    const pp = cfg.pompes;
    if (eq.piscine) { const r = calcPiscine(pp.piscine); spec(`Piscine : coffret de filtration (${fx(r.Itot)} A)`, r.circ.S, r.circ.cal, { besoin: r.idType, tri: r.tri, courbe: "D", L: NB(pp.piscine.dist, 25) + 3 }); }
    if (eq.relevage) { const r = calcRelevage(pp.relevage); spec(`Poste de relevage (${fx(r.m.In)} A)`, r.circ.S, r.circ.cal, { tri: r.tri, courbe: "D", L: NB(pp.relevage.dist, 15) + 3 }); }
    if (eq.arrosage) { const r = calcArrosage(pp.arrosage); if (r.circ) spec(`Pompe d'arrosage (${fx(r.m.In)} A)`, r.circ.S, r.circ.cal, { tri: r.tri, courbe: "D", L: NB(pp.arrosage.dist, 20) + 3 }); }
    // différentiels 30 mA : au moins 2 (dont 1 type A), 8 circuits maxi chacun ; type F conseillé pour les appareils à vitesse variable
    const cI = circ.filter((c) => c.usage === "irve"), cA = circ.filter((c) => c.usage !== "irve");
    const anyF = cA.some((c) => c.besoin === "F"), af = cA.filter((c) => c.besoin), autres = cA.filter((c) => !c.besoin);
    const nbSurf = surf <= 35 ? 2 : surf <= 100 ? 3 : 4, ids = [], newID = (type) => { const d = { type, list: [] }; ids.push(d); return d; };
    for (let i = 0; i < Math.max(1, Math.ceil(af.length / 8)); i++) newID(anyF ? "F" : "A");
    af.forEach((c, i) => ids[Math.floor(i / 8)].list.push(c));
    while (ids.length < Math.max(2, nbSurf, Math.ceil(cA.length / 8))) newID("AC");
    const fam = (c) => c.usage === "cuisine" ? "prises" : c.usage;
    const ecl = autres.filter((c) => c.usage === "eclairage"), pri = autres.filter((c) => fam(c) === "prises"), reste = autres.filter((c) => !ecl.includes(c) && !pri.includes(c)), ordre = [];
    for (let i = 0; i < Math.max(ecl.length, pri.length); i++) { if (ecl[i]) ordre.push(ecl[i]); if (pri[i]) ordre.push(pri[i]); }
    ordre.push(...reste);
    ordre.forEach((c) => { let cand = ids.filter((d) => d.list.length < 8); if (!cand.length) cand = [newID("AC")]; const u = fam(c); cand.sort((a, b) => (a.list.filter((x) => fam(x) === u).length - b.list.filter((x) => fam(x) === u).length) || (a.list.length - b.list.length)); cand[0].list.push(c); });
    // règle « aval » : 1 × (chauffage, chauffe-eau) + 0,5 × (autres) ≤ 63 A ; un différentiel trop chargé cède un circuit à un autre qui a de la place
    const poids = (c) => (c.direct ? 1 : 0.5) * c.cal, charge = (d) => d.list.reduce((t, c) => t + poids(c), 0), okType = (c, d) => !c.besoin || d.type === "A" || d.type === "F";
    const repartie = (c) => c.usage === "eclairage" || fam(c) === "prises", aFam = (x, c) => x.list.some((y) => y !== c && fam(y) === fam(c));
    for (let g = 0; g < 80; g++) {
      const d = ids.find((x) => charge(x) > 63 && x.list.length > 1); if (!d) break;
      // on déplace de préférence un circuit sans exigence de type, puis un circuit qui n'est ni éclairage ni prises
      const exces = charge(d) - 63, L2 = d.list.slice().sort((a, b) => (a.besoin ? 1 : 0) - (b.besoin ? 1 : 0) || (repartie(a) ? 1 : 0) - (repartie(b) ? 1 : 0) || poids(a) - poids(b)), c = L2.find((x) => poids(x) >= exces) || L2[L2.length - 1];
      d.list.splice(d.list.indexOf(c), 1);
      const cible = ids.filter((x) => x !== d && x.list.length < 8 && charge(x) + poids(c) <= 63 && okType(c, x)).sort((a, b) => (aFam(a, c) ? 1 : 0) - (aFam(b, c) ? 1 : 0) || charge(a) - charge(b))[0];
      (cible || newID(c.besoin ? d.type : "AC")).list.push(c);
    }
    // éclairage et prises toujours sur au moins 2 différentiels : sinon on échange un circuit avec un autre différentiel
    ["eclairage", "prises"].forEach((f) => {
      const L = cA.filter((c) => fam(c) === f); if (L.length < 2) return; const dd = ids.find((x) => x.list.includes(L[0])); if (!L.every((c) => dd.list.includes(c))) return;
      const c = L.slice().sort((a, b) => poids(a) - poids(b))[0];
      for (const x of ids) { if (x === dd) continue;
        if (x.list.length < 8 && charge(x) + poids(c) <= 63) { dd.list.splice(dd.list.indexOf(c), 1); x.list.push(c); return; }
        const y = x.list.find((y) => fam(y) !== f && !repartie(y) && okType(y, dd) && charge(x) - poids(y) + poids(c) <= 63 && charge(dd) - poids(c) + poids(y) <= 63);
        if (y) { x.list.splice(x.list.indexOf(y), 1, c); dd.list.splice(dd.list.indexOf(c), 1, y); return; } }
    });
    ids.forEach((d) => { d.charge = charge(d); d.cal = d.charge <= 40 ? 40 : 63; });
    if (cI.length) ids.push({ type: "A ou F", list: cI, charge: cI.reduce((t, c) => t + c.cal, 0), cal: 40, dedie: true });
    let num = 0; ids.forEach((d, i) => { d.n = i + 1; d.list.forEach((c) => { c.id = i + 1; }); });
    ids.forEach((d) => d.list.forEach((c) => { c.num = ++num; }));
    // longueurs estimées (± 30 %)
    circ.forEach((c) => { if (!c.L) c.L = Math.round(c.usage === "eclairage" ? dist + c.nb * 5 : fam(c) === "prises" ? dist + c.nb * 4 : c.usage === "chauffage" ? dist + c.nb * 6 : dist + 3); });
    // tableau : 1 module par disjoncteur (4 en tri), 2 par différentiel (4 en tri), contacteur, parafoudre ; 20 % de réserve
    const nTri = circ.filter((c) => c.tri).length, modules = (circ.length - nTri) + nTri * 4 + ids.length * (tri ? 4 : 2) + (eq.ce ? 1 : 0) + 3, modTot = Math.ceil(modules * 1.2), rangees = Math.ceil(modTot / 13);
    // matériel
    const mat = [], cpt = (o, k) => { o[k] = (o[k] || 0) + 1; };
    const dj = {}; circ.forEach((c) => cpt(dj, `${c.tri ? "Disjoncteur 3P+N" : "Disjoncteur phase + neutre"} ${c.cal} A${c.courbe ? " courbe D" : ""}`));
    Object.keys(dj).sort().forEach((k) => mat.push(["Tableau", k, dj[k], "pièce", "même marque que le tableau"]));
    const di = {}; ids.forEach((d) => cpt(di, `Interrupteur différentiel 30 mA type ${d.type}${d.dedie ? ", dédié à la recharge" : ""} ${d.cal} A${tri ? " tétrapolaire" : ""}`));
    Object.keys(di).sort().forEach((k) => mat.push(["Tableau", k, di[k], "pièce", ""]));
    if (eq.ce) mat.push(["Tableau", "Contacteur jour / nuit 20 A (chauffe-eau en heures creuses)", 1, "pièce", ""]);
    mat.push(["Tableau", "Parafoudre + disjoncteur de déconnexion", 1, "pièce", "obligatoire dans certains cas (zone, alimentation aérienne…), conseillé sinon"]);
    mat.push(["Tableau", `Coffret ${rangees} rangée(s) de 13 modules`, 1, "pièce", `${modules} modules utilisés + 20 % de réserve = ${modTot}`]);
    mat.push(["Tableau", "Peigne d'alimentation phase + neutre", rangees, "pièce", ""]);
    const nPr = aPlacer.reduce((t, p) => t + p.n, 0) + (cuis ? Math.min(6, cuis.n) : 0) + 2, nPl = P.reduce((t, p) => t + p.pl, 0), nRj = P.reduce((t, p) => t + p.rj, 0);
    mat.push(["Appareillage", "Prise 2P+T 16 A (à bornes automatiques)", nPr, "pièce", "dont 2 « multimédia » près des RJ45 du séjour et 2 dans la GTL"]);
    if (npe) mat.push(["Appareillage", "Prise 2P+T étanche IP44 / IP55 (extérieur)", npe, "pièce", ""]);
    mat.push(["Appareillage", "Prise RJ45 (grade 2TV ou 3TV)", nRj, "pièce", "tableau de communication dans l'ETEL"]);
    mat.push(["Appareillage", "Point de centre DCL (boîte + douille ou fiche)", nPl, "pièce", ""]);
    mat.push(["Appareillage", "Interrupteur (simple, double ou va-et-vient)", P.length + 2, "pièce", "va-et-vient dans couloir et escalier ; télérupteur au-delà de 2 commandes"]);
    if (nee) mat.push(["Appareillage", "Luminaire extérieur étanche", nee, "pièce", ""]);
    mat.push(["Appareillage", "Boîte d'encastrement Ø67 (placo ou à sceller)", nPr - 2 + nRj + P.length + 2, "pièce", "appareillage fixé par vis (fixation à griffes interdite)"]);
    const parS = {}; circ.forEach((c) => { const k = `${c.tri ? "5G" : "3G"}${fx(c.S)}`; parS[k] = (parS[k] || 0) + c.L; });
    const icta = (s) => s <= 1.5 ? 16 : s <= 2.5 ? 20 : s <= 6 ? 25 : 32;
    Object.keys(parS).sort().forEach((k) => { const s = NB(k.slice(2), 1.5); mat.push(["Câblage", `Circuit ${k} mm² : fils H07V-U sous gaine ICTA Ø${icta(s)} (ou câble R2V ${k})`, Math.ceil(parS[k] / 10) * 10, "m", "longueur de circuit estimée (± 30 %) ; enterré : U-1000 R2V sous fourreau TPC rouge + grillage avertisseur"]); });
    mat.push(["Câblage", "Bornes de connexion automatiques", Math.ceil((nPr + nPl) * 2 / 10) * 10, "pièce", ""]);
    const notes = [
      "Tableau dans la gaine technique logement (GTL), dans l'espace technique électrique (ETEL : 60 × 25 cm mini sur toute la hauteur), près de l'entrée ; manette du disjoncteur d'abonné (coupure d'urgence) entre 0,90 et 1,80 m du sol.",
      "Prises : axe à 5 cm du sol au moins (12 cm pour les prises de plus de 20 A) ; cuisine : au moins 4 des 6 prises au-dessus du plan de travail, aucune au-dessus de l'évier ni de la plaque.",
      "Salle de bains : volumes 0, 1, 2 (aucune prise ordinaire dans les volumes 0 à 2) et liaison équipotentielle locale.",
      "Différentiels : tous les circuits sous 30 mA, 8 circuits maxi par différentiel, éclairage et prises répartis sur au moins 2 différentiels ; type A obligatoire pour la plaque et le lave-linge (mis aussi ici pour le sèche-linge) ; type F conseillé pour les appareils à variateur monophasé (pompe à chaleur, climatisation, pompe de piscine à vitesse variable) ; type AC admis pour le reste — un type A partout coûte à peine plus cher.",
      "Recharge de véhicule : circuit dédié avec son propre différentiel (type A ou F en monophasé, type B en triphasé sauf si la borne détecte elle-même les fuites en courant continu : suivre sa notice).",
      "Calibre d'un différentiel (règle « aval ») : 1 × somme des calibres du chauffage, du chauffe-eau et de la recharge + 0,5 × somme des autres ≤ calibre du différentiel (40 ou 63 A). Si le calibre du différentiel est au moins celui du disjoncteur de branchement (règle « amont »), cette vérification n'est pas nécessaire.",
      "Installation neuve (ou rénovation complète avec remise en service par le distributeur) : attestation Consuel obligatoire. Borne de recharge de plus de 3,7 kW : installateur qualifié IRVE.",
      "Valeurs issues de la NF C 15-100 (édition 2024, partie 10 « logements ») et des usages courants : à vérifier dans le texte en vigueur ; ce configurateur ne remplace pas l'étude d'un électricien.",
    ];
    if (tri) notes.push("Triphasé : répartir les circuits monophasés sur les 3 phases pour équilibrer ; la règle de calibre des différentiels s'applique alors phase par phase.");
    if (P.some((p) => p.t === "sejour" && p.s > 28)) notes.push("Séjour de plus de 28 m² : minimum 7 prises, le nombre se décide avec le maître d'ouvrage (1 par tranche de 4 m² est un bon repère).");
    return { P, circ, ids, surf, modules, modTot, rangees, mat, notes, nPr, nPl, nRj, tri, capP };
  }

  // ---------- plomberie (NF DTU 60.11) ----------
  const APP = {
    evier: { n: "Évier", q: 0.20, d: 12, per: "PER 16 × 1,5", mc: "Multicouche 16", cu: "Cuivre 12/14", ev: 40, chaud: true, du: 0.8, siph: "siphon d'évier" },
    lv: { n: "Lave-vaisselle", q: 0.10, d: 10, per: "PER 12 × 1,1", mc: "Multicouche 16", cu: "Cuivre 10/12", ev: 40, chaud: false, du: 0.8, siph: "siphon / té machine à laver" },
    ll: { n: "Lave-linge", q: 0.20, d: 10, per: "PER 12 × 1,1", mc: "Multicouche 16", cu: "Cuivre 10/12", ev: 40, chaud: false, du: 0.8, siph: "siphon machine à laver" },
    lavabo: { n: "Lavabo / vasque", q: 0.20, d: 10, per: "PER 12 × 1,1", mc: "Multicouche 16", cu: "Cuivre 10/12", ev: 32, chaud: true, du: 0.5, siph: "siphon de lavabo" },
    lavemains: { n: "Lave-mains", q: 0.10, d: 10, per: "PER 12 × 1,1", mc: "Multicouche 16", cu: "Cuivre 10/12", ev: 32, chaud: false, du: 0.5, siph: "siphon de lavabo" },
    douche: { n: "Douche", q: 0.20, d: 12, per: "PER 16 × 1,5", mc: "Multicouche 16", cu: "Cuivre 12/14", ev: 40, chaud: true, du: 0.6, siph: "bonde siphoïde de douche" },
    baignoire: { n: "Baignoire", q: 0.33, d: 13, per: "PER 16 × 1,5", mc: "Multicouche 20", cu: "Cuivre 14/16", ev: 40, chaud: true, du: 0.8, siph: "vidage de baignoire" },
    wc: { n: "WC à réservoir", q: 0.12, d: 10, per: "PER 12 × 1,1", mc: "Multicouche 16", cu: "Cuivre 10/12", ev: 100, chaud: false, du: 2.0, siph: "pipe de WC" },
    bidet: { n: "Bidet", q: 0.20, d: 10, per: "PER 12 × 1,1", mc: "Multicouche 16", cu: "Cuivre 10/12", ev: 32, chaud: true, du: 0.5, siph: "siphon de bidet" },
    extr: { n: "Robinet extérieur", q: 0.33, d: 12, per: "PER 16 × 1,5", mc: "Multicouche 16", cu: "Cuivre 12/14", ev: 0, chaud: false, du: 0, siph: "" },
  };
  const TUBES = { per: [["PER 16 × 1,5", 13], ["PER 20 × 1,9", 16.2], ["PER 25 × 2,3", 20.4], ["PER 32 × 2,9", 26.2]], mc: [["Multicouche 16 × 2", 12], ["Multicouche 20 × 2", 16], ["Multicouche 26 × 3", 20], ["Multicouche 32 × 3", 26]], cu: [["Cuivre 14/16", 14], ["Cuivre 16/18", 16], ["Cuivre 20/22", 20], ["Cuivre 26/28", 26]] };
  const coefY = (x) => x <= 1 ? 1 : Math.min(1, 0.8 / Math.sqrt(x - 1));
  function calcPlomb(cfg) {
    const p = cfg.plomb, a = p.app, res = TUBES[p.reseau] ? p.reseau : "per", dist = NB(p.dist, 8), distEv = NB(p.distEv, 4);
    const L = []; let Qb = 0, x = 0, Qbc = 0, xc = 0, sDU = 0, maxDU = 0;
    Object.keys(APP).forEach((k) => { const n = Math.max(0, Math.round(NB(a[k], 0))); if (!n) return; const d = APP[k]; Qb += n * d.q; x += n; if (d.chaud) { Qbc += n * d.q; xc += n; } sDU += n * d.du; maxDU = Math.max(maxDU, d.du); L.push(Object.assign({ k, nb: n }, d)); });
    const choix = (Q) => { const T = TUBES[res]; for (const t of T) { const v = Q / 1000 / (Math.PI * Math.pow(t[1] / 1000, 2) / 4); if (v <= 2) return { nom: t[0], v }; } const t = T[T.length - 1]; return { nom: t[0], v: Q / 1000 / (Math.PI * Math.pow(t[1] / 1000, 2) / 4) }; };
    const Qp = Qb * coefY(x), Qpc = Qbc * coefY(xc), main = choix(Qp), mainC = choix(Qpc);
    const occ = Math.max(1, Math.round(NB(p.occ, 4))), Vb = 50 * occ + (NB(a.baignoire, 0) > 0 ? 50 : 0), V = [100, 150, 200, 250, 300, 400, 500].find((s) => s >= Vb) || 500;
    const Pw = V <= 100 ? 1200 : V <= 150 ? 1800 : V <= 200 ? 2200 : 3000, tCh = V * 50 * 1.163 / Pw;
    const Qww = sDU ? Math.max(maxDU, 0.5 * Math.sqrt(sDU)) : 0, pression = NB(p.pression, 3), wc = NB(a.wc, 0) > 0;
    const mat = [], tub = {};
    L.forEach((l) => { const nom = l[res]; tub[nom] = (tub[nom] || 0) + l.nb * dist * (l.chaud ? 2 : 1); });
    mat.push(["Alimentation", `Tube d'arrivée ${main.nom} (compteur → nourrice eau froide)`, "selon le plan", "m", `débit probable ${fx(Qp, 2)} l/s, vitesse ${fx(main.v, 2)} m/s`]);
    if (xc) mat.push(["Alimentation", `Tube ${mainC.nom} (chauffe-eau → nourrice eau chaude)`, "selon le plan", "m", `débit probable eau chaude ${fx(Qpc, 2)} l/s`]);
    Object.keys(tub).sort().forEach((k) => mat.push(["Alimentation", `${k} (nourrice → appareils, eau froide + chaude)`, Math.ceil(tub[k] * 1.15), "m", "+ 15 % de marge ; gaine annelée bleue / rouge pour le PER"]));
    mat.push(["Alimentation", `Nourrice eau froide ${x + 1} départs (dont 1 de réserve) avec vannes`, 1, "pièce", ""]);
    if (xc) mat.push(["Alimentation", `Nourrice eau chaude ${xc + 1} départs (dont 1 de réserve) avec vannes`, 1, "pièce", ""]);
    mat.push(["Alimentation", "Robinet d'arrêt / vanne d'isolement par appareil", x + xc, "pièce", ""]);
    mat.push(["Alimentation", "Raccords (à sertir, à glissement ou à compression, même marque que l'outil)", (x + xc) * 2 + 4, "pièce", "ordre de grandeur"]);
    if (pression > 3) mat.push(["Alimentation", "Réducteur de pression réglable avec manomètre (régler à 2,5–3 bar)", 1, "pièce", `pression mesurée ${fx(pression)} bar`]);
    if (p.ce !== "instant") mat.push(["Eau chaude", `Chauffe-eau ${V} L${p.ce === "thermo" ? " thermodynamique" : ""}`, 1, "pièce", `${occ} personne(s)${NB(a.baignoire, 0) > 0 ? " + baignoire" : ""}`], ["Eau chaude", "Groupe de sécurité 7 bar NF + siphon d'évacuation", 1, "pièce", "obligatoire sur un chauffe-eau à accumulation"]);
    const ev = {}; L.forEach((l) => { if (l.ev) ev[l.ev] = (ev[l.ev] || 0) + l.nb * distEv; });
    Object.keys(ev).sort((u, v) => u - v).forEach((d) => mat.push(["Évacuation", `Tube PVC évacuation Ø${d}`, Math.ceil(ev[d] * 1.2), "m", "pente 1 à 3 cm/m"]));
    if (wc) mat.push(["Évacuation", "Chute / collecteur PVC Ø100 + ventilation primaire (ou clapet aérateur)", "selon le plan", "m", ""]);
    mat.push(["Évacuation", "Coudes 45°, tés, manchons, colliers, colle PVC + décapant", "lot", "", ""]);
    L.filter((l) => l.siph).forEach((l) => mat.push(["Évacuation", l.siph.charAt(0).toUpperCase() + l.siph.slice(1), l.nb, "pièce", l.n]));
    const notes = [
      `Débit brut ${fx(Qb, 2)} l/s pour ${x} appareil(s) ; coefficient de simultanéité y = 0,8 / √(x − 1) = ${fx(coefY(x), 2)} ; débit probable ${fx(Qp, 2)} l/s (NF DTU 60.11).`,
      "Diamètres intérieurs minimaux (DTU 60.11) : 10 mm (lavabo, bidet, lave-mains, WC, lave-linge, lave-vaisselle), 12 mm (évier, douche), 13 mm (baignoire).",
      "PER 12 × 1,1 (Ø intérieur 9,8 mm) : réservé aux petits appareils sur courte distance ; au-delà d'une dizaine de mètres ou en cas de doute, passer en PER 16.",
      "Évacuations : pente régulière de 1 à 3 cm/m, un siphon par appareil, ventilation primaire du réseau ; bouchons de visite aux changements de direction.",
      `Eaux usées : débit ≈ ${fx(Qww, 2)} l/s (méthode des unités de débit, NF EN 12056-2, habitation : K = 0,5).`,
      `Chauffe-eau ${V} L : ≈ 50 L par personne à 60 °C${NB(a.baignoire, 0) > 0 ? " + 50 L pour la baignoire" : ""} ; résistance ≈ ${fx(Pw / 1000)} kW → ≈ ${fx(tCh)} h de chauffe complète (heures creuses : 8 h).`,
      "Pression au-delà d'environ 3 bar : réducteur après le compteur. Jamais de vanne ni de clapet entre le groupe de sécurité et le chauffe-eau.",
      "Ne pas noyer de raccord mécanique dans une dalle ou une cloison sans trappe d'accès (sauf raccords prévus pour, selon le fabricant).",
    ];
    return { L, Qb, Qp, Qpc, x, xc, main, mainC, V, Pw, tCh, Qww, mat, notes, occ };
  }

  // ---------- pompes et moteurs ----------
  function calcPiscine(pi) {
    const V = NB(pi.L, 8) * NB(pi.l, 4) * NB(pi.p, 1.5), T = NB(pi.T, 24), tri = pi.tri === "tri";
    const tf = T >= 12 ? Math.min(24, T / 2) : Math.max(2, Math.round(T / 3)), hiver = T < 12, m = moteur(NB(pi.P, 0.75), tri, NB(pi.In, 0));
    const nP = Math.max(0, Math.round(NB(pi.proj, 0))), W = NB(pi.projW, 30), VA = nP ? [50, 100, 160, 300, 600, 1000].find((s) => s >= nP * W * 1.2) || 1000 : 0;
    const autresW = NB(pi.elec, 0) + VA + NB(pi.pac, 0) * 1000 / 0.95;
    const Itot = m.In + autresW / (tri ? Math.sqrt(3) * 400 : 230), circ = circuitDe(Itot, NB(pi.dist, 25), tri);
    const I12 = W / 12, Lp = NB(pi.distProj, 12), sProj = [1.5, 2.5, 4, 6, 10, 16].find((s) => 100 * 2 * RHO * Lp * I12 / s / 12 <= 5) || 16;
    const idType = pi.vv || NB(pi.pac, 0) > 0 ? "F" : "A";
    // plage de filtration centrée sur le milieu de l'après-midi (14 h), au moment où l'eau chauffe le plus
    const hh = (h) => { const x = Math.round(h * 2) / 2, H = Math.floor(x); return `${H} h${x > H ? " 30" : ""}`; };
    const plages = hiver ? "" : tf >= 16 ? `${hh(14 - tf / 2)} → ${hh(Math.min(24, 14 + tf / 2))}` : `${hh(14 - tf / 2)} → ${hh(14 + tf / 2)}`;
    const mat = [["Coffret", `Coffret de filtration : interrupteur différentiel 30 mA type ${idType}`, 1, "pièce", idType === "F" ? "type F : pompe à vitesse variable ou pompe à chaleur" : ""],
      ["Coffret", `Disjoncteur-moteur réglable ${fx(m.gv[0], 2)}–${fx(m.gv[1], 2)} A (réglé sur ${fx(m.In, 1)} A${m.estime ? ", à corriger avec la plaque" : ""})`, 1, "pièce", "protège la pompe contre la surcharge"],
      ["Coffret", "Contacteur (bobine 230 V) + horloge programmable 2 plages + commutateur Auto / 0 / Manu", 1, "lot", ""],
      ["Câblage", `Câble U-1000 R2V ${tri ? "5G" : "3G"}${fx(circ.S)} mm² tableau → local technique`, Math.ceil((NB(pi.dist, 25) + 5) / 5) * 5, "m", `disjoncteur ${circ.cal} A courbe D au tableau ; chute de tension ${fx(circ.du)} %`],
      ["Câblage", "Fourreau TPC rouge Ø63 + grillage avertisseur", Math.ceil(NB(pi.dist, 25) + 5), "m", "profondeur courante 50 cm"]];
    if (nP) mat.push(["Éclairage", `Transformateur de sécurité 12 V ${VA} VA (hors volumes, dans le coffret)`, 1, "pièce", `${nP} projecteur(s) de ${W} W`], ["Éclairage", `Câble 2 × ${fx(sProj)} mm² 12 V vers chaque projecteur`, Math.ceil(Lp * nP), "m", "+ boîte de connexion étanche au-dessus du niveau d'eau"]);
    mat.push(["Sécurité", "Conducteur de liaison équipotentielle vert-jaune (cuivre 4 mm² mini, 6 mm² courant) + bornes", 20, "m", "relie échelle, pièces métalliques, ferraillage, local technique à la terre"]);
    const notes = [
      `Volume ${fx(V)} m³ : la pompe doit filtrer tout le volume en 4 à 6 h, soit un débit de ${fx(V / 6)} à ${fx(V / 4)} m³/h à la pression du filtre (≈ 8 à 12 m de colonne d'eau avec les canalisations).`,
      hiver ? `Eau à ${fx(T)} °C : hivernage actif — filtrer ≈ ${fx(tf)} h par jour (règle « température ÷ 3 ») et faire tourner la pompe en continu quand il gèle (sonde ou thermostat hors-gel).` : `Eau à ${fx(T)} °C : filtrer ≈ ${fx(tf)} h par jour (règle « température ÷ 2 »), par exemple ${plages} (en une ou deux plages). Augmenter après une forte chaleur ou une baignade nombreuse.`,
      "Volumes : volume 0 = bassin ; volume 1 = jusqu'à 2 m du bord (2,5 m de haut) ; volume 2 = 1,5 m au-delà (3,5 m du bord). Le coffret électrique se place hors de ces volumes (local technique) ou respecte les règles du volume où il se trouve.",
      "Projecteurs immergés : très basse tension de sécurité 12 V, transformateur hors des volumes 0, 1 et 2.",
      "Tous les circuits de la piscine sous différentiel 30 mA ; liaison équipotentielle de toutes les masses métalliques.",
      "Logique de commande conseillée (horloge ou relais programmable) : 2 plages de filtration ; marche forcée par le commutateur ; électrolyseur et pompe à chaleur autorisés seulement quand la pompe tourne (contact de débit ou contact auxiliaire du contacteur) ; mode hors-gel : sonde d'air < 2 °C → pompe en marche.",
    ];
    return { V, T, tf, hiver, m, VA, Itot, circ, sProj, idType, mat, notes, tri };
  }
  const DUREL = { wc: 2.0, lavabo: 0.5, douche: 0.6, baignoire: 0.8, ll: 0.8, evier: 0.8, lv: 0.8 };
  function calcRelevage(r) {
    const tri = r.tri === "tri", D = NB(r.D, 40.8), A = Math.PI * Math.pow(D / 1000, 2) / 4;
    let Qin = 0, sDU = 0, mx = 0;
    if (r.type === "ep") Qin = NB(r.Qep, 5) / 3.6;
    else { Object.keys(DUREL).forEach((k) => { const n = Math.max(0, Math.round(NB(r[k], 0))); sDU += n * DUREL[k]; if (n) mx = Math.max(mx, DUREL[k]); }); Qin = sDU ? Math.max(mx, 0.5 * Math.sqrt(sDU)) : 0; }
    const Qv = 0.7 * A * 1000, Qp = Math.max(Qin, r.type === "ep" ? 0 : Qv), Qh = Qp * 3.6, v = Qp / 1000 / A;
    const Hg = NB(r.Hg, 3), Lr = NB(r.Lr, 15), J = HW(Qh, D), Hp = J * Lr * 1.2, HMT = Hg + Hp, Z = Math.max(1, NB(r.Z, 15)), Vu = Qh / (4 * Z) * 1000;
    const m = moteur(NB(r.P, 0.75), tri, NB(r.In, 0)), circ = circuitDe(m.In, NB(r.dist, 15), tri);
    const mat = [["Pompe", `Pompe de relevage ${r.type === "ev" ? "dilacératrice ou vortex pour eaux vannes" : r.type === "eu" ? "pour eaux usées (passage libre adapté)" : "pour eaux claires / pluviales"} : ${fx(Qh)} m³/h à ${fx(HMT)} m`, 1, "pièce", "choisir sur la courbe du fabricant"],
      ["Pompe", `Cuve / station avec volume utile ≥ ${fx(Math.ceil(Vu / 10) * 10, 0)} L entre marche et arrêt`, 1, "pièce", `${fx(Z, 0)} démarrages par heure maxi`],
      ["Refoulement", `Tube PE / PVC pression Ø intérieur ${fx(D)} mm`, Math.ceil(Lr * 1.1), "m", `vitesse ${fx(v, 2)} m/s`], ["Refoulement", "Clapet anti-retour à boule + vanne d'isolement", 1, "lot", ""],
      ["Coffret", `Disjoncteur-moteur ${fx(m.gv[0], 2)}–${fx(m.gv[1], 2)} A (réglé sur ${fx(m.In, 1)} A) + contacteur + flotteurs marche / arrêt`, 1, "lot", "souvent intégré à la station"],
      ["Alarme", "Flotteur de niveau haut indépendant + alarme sonore (idéalement sur batterie, avec report sur le téléphone)", 1, "lot", "voir le montage « Alarme de niveau haut » de l'appli"],
      ["Câblage", `Câble ${tri ? "5G" : "3G"}${fx(circ.S)} mm² tableau → station`, Math.ceil((NB(r.dist, 15) + 3) / 5) * 5, "m", `disjoncteur ${circ.cal} A courbe D ; chute de tension ${fx(circ.du)} %`]];
    const notes = [
      r.type === "ep" ? `Débit à relever : ${fx(Qin * 3.6)} m³/h (donné).` : `Débit d'eaux usées : Q = 0,5 × √ΣDU = ${fx(Qin, 2)} l/s (NF EN 12056-2, habitation ; ΣDU = ${fx(sDU)}).`,
      r.type === "ep" ? "" : `Vitesse mini 0,7 m/s dans le refoulement pour ne pas laisser se déposer les matières : avec Ø ${fx(D)} mm, il faut au moins ${fx(Qv * 3.6)} m³/h.`,
      `Hauteur manométrique ≈ ${fx(HMT)} m (${fx(Hg)} m de dénivelé + ${fx(Hp, 2)} m de pertes de charge sur ${fx(Lr)} m) : prendre une pompe qui donne ${fx(Qh)} m³/h à cette hauteur, avec un peu de marge.`,
      v > 2.3 ? `Vitesse ${fx(v, 2)} m/s trop forte (bruit, coups de bélier, pertes) : augmenter le diamètre du refoulement.` : `Vitesse dans le refoulement : ${fx(v, 2)} m/s (plage conseillée 0,7 à 2,3 m/s).`,
      `Volume utile = Q ÷ (4 × démarrages par heure) = ${fx(Vu, 0)} L.`,
      "Le refoulement doit former une boucle au-dessus du niveau de reflux (niveau de la voirie) avant de rejoindre le réseau gravitaire ; ventiler la station ; prévoir un accès pour l'entretien.",
      "Sécurité : consignation avant toute intervention (pompe, flotteurs) ; un 2e niveau d'alarme indépendant de la commande évite l'inondation si la pompe ou le flotteur casse.",
    ].filter(Boolean);
    return { Qin, Qp, Qh, v, HMT, Vu, m, circ, mat, notes, tri, D };
  }
  const TETES = { tuyere: { n: "tuyères (portée 3 à 5 m)", q: 0.4, aire: 20, pluvio: 40, pmin: 2 }, turbine: { n: "turbines (portée 7 à 12 m)", q: 0.9, aire: 100, pluvio: 12, pmin: 3 } };
  function calcArrosage(a) {
    const tri = a.tri === "tri", Qd = NB(a.seauS, 0) > 0 ? NB(a.seauL, 10) / NB(a.seauS, 30) * 3.6 : 0, h = TETES[a.tete] || TETES.tuyere;
    const pel = NB(a.pelouse, 0), mas = NB(a.massifs, 0), tetes = pel ? Math.ceil(pel / h.aire) : 0, parZone = Math.max(1, Math.floor(0.8 * Qd / h.q));
    const zP = tetes ? Math.ceil(tetes / parZone) : 0, Qg = mas * 0.015, zG = mas ? Math.max(1, Math.ceil(Qg / Math.max(0.05, 0.8 * Qd))) : 0, zones = zP + zG;
    const dose = NB(a.besoin, 25) / Math.max(1, NB(a.jours, 3)), tP = dose / h.pluvio * 60, tG = dose / 15 * 60;
    const pompe = a.source === "pompe", m = pompe ? moteur(NB(a.P, 0.9), tri, NB(a.In, 0)) : null, circ = pompe ? circuitDe(m.In, NB(a.dist, 20), tri) : null;
    const Lc = NB(a.Lcable, 40), sec = Lc <= 150 ? 1 : 1.5;
    const mat = [];
    if (tetes) mat.push(["Arrosage", `Arroseurs escamotables : ${h.n}`, tetes, "pièce", `≈ ${h.aire} m² chacun, ${parZone} maxi par zone`]);
    if (mas) mat.push(["Arrosage", "Goutte-à-goutte (tuyau à goutteurs intégrés 2 L/h, tous les 33 cm, rangs espacés de 40 cm)", Math.ceil(mas * 2.5), "m", ""]);
    mat.push(["Arrosage", "Électrovanne 24 V alternatif", zones, "pièce", "dans des regards"], ["Arrosage", `Programmateur ${zones + 1} stations (1 de réserve)`, 1, "pièce", pompe ? "avec sortie « pompe / vanne maîtresse »" : ""],
      ["Arrosage", "Tuyau PE Ø25 ou Ø32 (collecteur) + raccords", "selon le plan", "m", ""], ["Câblage", `Câble multiconducteur ${zones + 2} × ${fx(sec)} mm² (1 commun + 1 réserve) programmateur → vannes`, Math.ceil(Lc * 1.1), "m", "enterré sous gaine"]);
    if (pompe) mat.push(["Pompe", `Disjoncteur-moteur ${fx(m.gv[0], 2)}–${fx(m.gv[1], 2)} A (réglé sur ${fx(m.In, 1)} A) + contacteur commandé par la sortie pompe du programmateur`, 1, "lot", ""], ["Pompe", "Protection manque d'eau (pressostat à réarmement ou relais de niveau) + clapet de pied + crépine", 1, "lot", ""], ["Câblage", `Câble ${tri ? "5G" : "3G"}${fx(circ.S)} mm²`, Math.ceil((NB(a.dist, 20) + 3) / 5) * 5, "m", `disjoncteur ${circ.cal} A courbe D ; chute de tension ${fx(circ.du)} %`]);
    const notes = [
      Qd ? `Débit disponible mesuré : ${fx(Qd, 2)} m³/h (seau de ${fx(NB(a.seauL, 10))} L rempli en ${fx(NB(a.seauS, 30))} s) ; on n'en utilise que 80 % par zone.` : "Mesure d'abord le débit : temps pour remplir un seau au robinet (ou à la pompe), à la pression de service.",
      tetes ? `Pelouse ${fx(pel)} m² : ${tetes} ${h.n}, ${parZone} par zone → ${zP} zone(s). Pression conseillée au robinet : au moins ${fx(h.pmin + 0.5)} bar.` : "",
      mas ? `Massifs ${fx(mas)} m² en goutte-à-goutte : ≈ ${fx(Qg, 2)} m³/h → ${zG} zone(s) ; avec réducteur de pression et filtre.` : "",
      `Besoin ${fx(NB(a.besoin, 25))} mm par semaine en ${fx(NB(a.jours, 3), 0)} arrosages = ${fx(dose)} mm par arrosage : ≈ ${fx(tP, 0)} min par zone de ${a.tete === "turbine" ? "turbines" : "tuyères"}${mas ? `, ≈ ${fx(tG, 0)} min pour le goutte-à-goutte` : ""}. Arroser tôt le matin.`,
      NB(a.pression, 3) < h.pmin + 0.5 ? `Pression ${fx(NB(a.pression, 3))} bar un peu juste pour des ${h.n} : prévoir moins d'arroseurs par zone ou un surpresseur.` : "",
      "Électrovannes en 24 V alternatif (très basse tension) : le programmateur et son transformateur restent à l'abri ; une sonde de pluie ou d'humidité évite d'arroser pour rien (montages « Arrosage piloté par la pluie et la chaleur » et « Arrosage 4 zones pilotable au téléphone » de l'appli).",
    ].filter(Boolean);
    return { Qd, tetes, parZone, zP, zG, zones, dose, tP, tG, m, circ, mat, notes, tri };
  }
  function calcSurp(s) {
    const tri = s.tri === "tri", Q = NB(s.Q, 2.4), QL = Q * 1000 / 60, D = NB(s.D, 26), Lx = NB(s.L, 30), Jm = HW(Q, D) * Lx * 1.2, Ha = NB(s.asp, 4), Hd = NB(s.Hd, 6);
    const Pa = Math.ceil((NB(s.Pserv, 2.5) + Hd / 10.2 + Jm / 10.2) * 10) / 10, Pd = Math.round((Pa + 1.2) * 10) / 10, Pg = Math.max(0.5, Math.round((Pa - 0.2) * 10) / 10), Z = Math.max(1, NB(s.Z, 20));
    const Vt = 16.5 * QL * (Pa + 1) * (Pd + 1) / ((Pd - Pa) * Z * (Pg + 1)), Vstd = [24, 50, 60, 80, 100, 150, 200, 300, 500, 750, 1000].find((v) => v >= Vt) || 1000;
    const H1 = Ha + Pa * 10.2 + 0.5, H0 = Ha + Pd * 10.2 + 2, m = moteur(NB(s.P, 0.9), tri, NB(s.In, 0)), circ = circuitDe(m.In, NB(s.dist, 10), tri);
    const mat = [["Pompe", `${Ha > 7 ? "Pompe immergée (forage / puits)" : "Pompe de surface auto-amorçante"} : ${fx(Q)} m³/h à ${fx(H1)} m, et au moins ${fx(H0)} m à débit nul`, 1, "pièce", "lire la courbe du fabricant"],
      ["Réservoir", `Réservoir à vessie ${Vstd} L (calcul : ${fx(Vt, 0)} L), prégonflé à ${fx(Pg)} bar`, 1, "pièce", "vérifier la précharge chaque année, réservoir vide"],
      ["Commande", `Pressostat : enclenchement ${fx(Pa)} bar, déclenchement ${fx(Pd)} bar`, 1, "pièce", "ou variateur de vitesse à pression constante"],
      ["Commande", "Protection manque d'eau (pressostat à réarmement, flotteur ou relais de niveau)", 1, "pièce", ""],
      ["Hydraulique", "Clapet de pied + crépine (aspiration) ou clapet anti-retour (pompe immergée), filtre, manomètre, vannes", 1, "lot", ""],
      ["Coffret", `Disjoncteur-moteur ${fx(m.gv[0], 2)}–${fx(m.gv[1], 2)} A (réglé sur ${fx(m.In, 1)} A) + contacteur`, 1, "lot", ""],
      ["Câblage", `Câble ${tri ? "5G" : "3G"}${fx(circ.S)} mm²`, Math.ceil((NB(s.dist, 10) + 3) / 5) * 5, "m", `disjoncteur ${circ.cal} A courbe D ; chute de tension ${fx(circ.du)} %`]];
    const notes = [
      `Pression au départ de la pompe pour avoir ${fx(NB(s.Pserv, 2.5))} bar au point le plus haut (${fx(Hd)} m) avec ${fx(Q)} m³/h : ${fx(Pa)} bar (pertes de charge ${fx(Jm, 1)} m sur ${fx(Lx)} m de Ø ${fx(D)} mm).`,
      `Réservoir : V = 16,5 × Q (L/min) × (Pa + 1)(Pd + 1) / ((Pd − Pa) × Z × (Pg + 1)) = ${fx(Vt, 0)} L pour ${fx(Z, 0)} démarrages par heure maxi.`,
      Ha > 7 ? `Aspiration de ${fx(Ha)} m : une pompe de surface n'aspire pas au-delà d'environ 7 m (au niveau de la mer) → pompe immergée.` : `Aspiration de ${fx(Ha)} m : possible en pompe de surface (garder un tuyau d'aspiration rigide, étanche, en pente montante vers la pompe).`,
      "Ne jamais faire tourner une pompe à sec : la protection manque d'eau est indispensable sur un puits ou une cuve.",
      "Avec un variateur de vitesse (pression constante), la pompe ne démarre plus à chaque puisage : un petit réservoir de 8 à 24 L suffit alors.",
    ];
    return { Q, Pa, Pd, Pg, Vt, Vstd, H1, H0, m, circ, mat, notes, tri };
  }

  // ---------- écran ----------
  const inp = (p, v, t, att) => `<input data-p="${p}" type="${t || "number"}" ${t === "text" ? "" : 'inputmode="decimal" step="any" min="0"'} value="${esc(v)}" ${att || ""} style="width:100%;padding:6px;box-sizing:border-box">`;
  const chk = (p, v, l) => `<label style="display:block;margin:4px 0"><input type="checkbox" data-p="${p}" ${v ? "checked" : ""}> ${esc(l)}</label>`;
  const sel = (p, v, o) => `<select data-p="${p}" style="width:100%;padding:6px">${o.map((x) => `<option value="${esc(x[0])}" ${String(v) === String(x[0]) ? "selected" : ""}>${esc(x[1])}</option>`).join("")}</select>`;
  const lab = (l, h) => `<label style="display:block;font-size:13px;margin-top:4px">${esc(l)}${h}</label>`;
  const grille = (h) => `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:6px 10px">${h}</div>`;
  const MONOTRI = [["mono", "Monophasé 230 V"], ["tri", "Triphasé 400 V"]];
  function moteurForm(base, o) { return lab("Puissance du moteur (kW)", inp(base + ".P", o.P)) + lab("Courant sur la plaque (A, 0 = estimer)", inp(base + ".In", o.In)) + lab("Alimentation", sel(base + ".tri", o.tri, MONOTRI)) + lab("Distance tableau → pompe (m)", inp(base + ".dist", o.dist)); }

  function render(el, ctx) {
    C = ctx; const cfg = lire();
    el.innerHTML = `<h2>Configurateur maison</h2><p class="muted">Décris ta maison : l'appli propose les circuits électriques, la plomberie et les pompes, avec la liste de matériel. Calculs indicatifs selon la NF C 15-100 (édition 2024), le NF DTU 60.11 et les règles de l'art — à faire valider par un professionnel.</p>
      <div class="btns" id="cfOng">${[["elec", "Électricité"], ["plomb", "Plomberie"], ["pompes", "Pompes et moteurs"]].map((o) => `<button class="btn ${ONG === o[0] ? "" : "sec"}" data-ong="${o[0]}">${o[1]}</button>`).join("")}</div>
      <div id="cfForm"></div><div id="cfRes"></div>`;
    el.querySelectorAll("[data-ong]").forEach((b) => b.onclick = () => { ONG = b.dataset.ong; render(el, ctx); });
    const F = el.querySelector("#cfForm");
    if (ONG === "elec") F.innerHTML = formElec(cfg); else if (ONG === "plomb") F.innerHTML = formPlomb(cfg); else F.innerHTML = formPompes(cfg);
    // champs : résultats recalculés à chaque frappe ; une liste déroulante peut changer le formulaire (type d'eaux, source…) → on redessine tout
    F.querySelectorAll("[data-p]").forEach((i) => { const maj = () => { const c2 = lire(); poser(c2, i.dataset.p, i.type === "checkbox" ? i.checked : i.value); ecrire(c2); if (i.tagName === "SELECT") render(el, ctx); else resultats(el); }; i.oninput = i.type === "checkbox" || i.tagName === "SELECT" ? null : maj; i.onchange = maj; });
    F.querySelectorAll("[data-rm]").forEach((b) => b.onclick = () => { const c2 = lire(); c2.elec.pieces.splice(Number(b.dataset.rm), 1); ecrire(c2); render(el, ctx); });
    const ad = F.querySelector("#cfAdd"); if (ad) ad.onclick = () => { const c2 = lire(); c2.elec.pieces.push({ t: "chambre", nom: "Pièce " + (c2.elec.pieces.length + 1), s: 10, pr: 0, pl: 1, ch: 0 }); ecrire(c2); render(el, ctx); };
    const rz = F.querySelector("#cfRaz"); if (rz) rz.onclick = () => { if (!confirm("Revenir aux valeurs d'exemple pour cet onglet ?")) return; const c2 = lire(); if (ONG === "pompes") c2.pompes[SOUS] = clone(DEF.pompes[SOUS]); else c2[ONG] = clone(DEF[ONG]); ecrire(c2); render(el, ctx); };
    F.querySelectorAll("[data-sous]").forEach((b) => b.onclick = () => { SOUS = b.dataset.sous; render(el, ctx); });
    resultats(el);
  }
  function poser(o, chemin, v) { const k = chemin.split("."); let x = o; for (let i = 0; i < k.length - 1; i++) { if (x[k[i]] == null) x[k[i]] = {}; x = x[k[i]]; } x[k[k.length - 1]] = v; }

  function formElec(cfg) {
    const e = cfg.elec, eq = e.eq;
    return `<div class="panel"><h3 style="margin-top:0">Logement</h3>${grille(lab("Alimentation", sel("elec.tri", e.tri, MONOTRI)) + lab("Circuits de prises", sel("elec.prisesSection", e.prisesSection, [["2.5", "2,5 mm² / 20 A (12 prises maxi)"], ["1.5", "1,5 mm² / 16 A (8 prises maxi)"]])) + lab("Distance moyenne tableau → pièces (m)", inp("elec.distance", e.distance)))}</div>
      <div class="panel"><h3 style="margin-top:0">Pièces</h3><p class="muted" style="font-size:13px">« Prises voulues » : laisse 0 pour le minimum de la norme. Chauffage électrique en watts (0 si autre chauffage).</p>
      ${e.pieces.map((p, i) => `<div style="border:1px solid #e5dccd;border-radius:8px;padding:6px;margin:6px 0">${grille(lab("Type", sel(`elec.pieces.${i}.t`, p.t, Object.keys(TP).map((k) => [k, TP[k]]))) + lab("Nom", inp(`elec.pieces.${i}.nom`, p.nom, "text")) + lab("Surface (m²)", inp(`elec.pieces.${i}.s`, p.s)) + lab("Prises voulues", inp(`elec.pieces.${i}.pr`, p.pr)) + lab("Points lumineux", inp(`elec.pieces.${i}.pl`, p.pl)) + lab("Chauffage (W)", inp(`elec.pieces.${i}.ch`, p.ch)))}<button class="btn sec" style="padding:2px 10px;font-size:13px;margin-top:4px" data-rm="${i}">Retirer</button></div>`).join("")}
      <div class="btns"><button class="btn sec" id="cfAdd">+ Ajouter une pièce</button></div></div>
      <div class="panel"><h3 style="margin-top:0">Équipements</h3>${grille(chk("elec.eq.plaque", eq.plaque, "Plaque de cuisson") + chk("elec.eq.four", eq.four, "Four") + chk("elec.eq.ll", eq.ll, "Lave-linge") + chk("elec.eq.lv", eq.lv, "Lave-vaisselle") + chk("elec.eq.sl", eq.sl, "Sèche-linge") + chk("elec.eq.cong", eq.cong, "Congélateur") + chk("elec.eq.ce", eq.ce, "Chauffe-eau électrique") + chk("elec.eq.vmc", eq.vmc, "VMC") + chk("elec.eq.clim", eq.clim, "Climatisation / pompe à chaleur") + chk("elec.eq.portail", eq.portail, "Portail motorisé") + chk("elec.eq.piscine", eq.piscine, "Piscine (voir Pompes)") + chk("elec.eq.relevage", eq.relevage, "Poste de relevage (voir Pompes)") + chk("elec.eq.arrosage", eq.arrosage, "Arrosage (voir Pompes)"))}
      ${grille(lab("Chauffe-eau (kW)", inp("elec.eq.ceKW", eq.ceKW)) + lab("Clim / PAC (kW électriques)", inp("elec.eq.climKW", eq.climKW)) + lab("Volets roulants (nombre)", inp("elec.eq.volets", eq.volets)) + lab("Recharge véhicule", sel("elec.eq.irve", eq.irve, [["0", "Non"], ["prise", "Prise renforcée"], ["3.7", "Borne 3,7 kW"], ["7.4", "Borne 7,4 kW"]])) + lab("Prises extérieures", inp("elec.eq.pext", eq.pext)) + lab("Points lumineux extérieurs", inp("elec.eq.eext", eq.eext)))}
      <div class="btns"><button class="btn sec" id="cfRaz">Revenir à l'exemple</button></div></div>`;
  }
  function formPlomb(cfg) {
    const p = cfg.plomb;
    return `<div class="panel"><h3 style="margin-top:0">Appareils (nombre)</h3>${grille(Object.keys(APP).map((k) => lab(APP[k].n, inp("plomb.app." + k, p.app[k]))).join(""))}</div>
      <div class="panel"><h3 style="margin-top:0">Maison</h3>${grille(lab("Personnes", inp("plomb.occ", p.occ)) + lab("Eau chaude", sel("plomb.ce", p.ce, [["elec", "Chauffe-eau électrique"], ["thermo", "Chauffe-eau thermodynamique"], ["instant", "Instantané (chaudière gaz…)"]])) + lab("Pression mesurée (bar)", inp("plomb.pression", p.pression)) + lab("Tubes", sel("plomb.reseau", p.reseau, [["per", "PER"], ["mc", "Multicouche"], ["cu", "Cuivre"]])) + lab("Distance moyenne nourrice → appareil (m)", inp("plomb.dist", p.dist)) + lab("Longueur moyenne d'évacuation (m)", inp("plomb.distEv", p.distEv)))}<div class="btns"><button class="btn sec" id="cfRaz">Revenir à l'exemple</button></div></div>`;
  }
  function formPompes(cfg) {
    const P = cfg.pompes, S = SOUS, o = P[S];
    let h = `<div class="btns">${[["piscine", "Piscine"], ["relevage", "Poste de relevage"], ["arrosage", "Arrosage"], ["surp", "Surpresseur / puits"]].map((x) => `<button class="btn ${S === x[0] ? "" : "sec"}" data-sous="${x[0]}">${x[1]}</button>`).join("")}</div><div class="panel">`;
    const b = "pompes." + S;
    if (S === "piscine") h += `<h3 style="margin-top:0">Piscine</h3>${grille(lab("Longueur (m)", inp(b + ".L", o.L)) + lab("Largeur (m)", inp(b + ".l", o.l)) + lab("Profondeur moyenne (m)", inp(b + ".p", o.p)) + lab("Température de l'eau (°C)", inp(b + ".T", o.T)) + moteurForm(b, o) + lab("Projecteurs 12 V (nombre)", inp(b + ".proj", o.proj)) + lab("Puissance par projecteur (W)", inp(b + ".projW", o.projW)) + lab("Distance coffret → projecteur (m)", inp(b + ".distProj", o.distProj)) + lab("Électrolyseur / traitement (W)", inp(b + ".elec", o.elec)) + lab("Pompe à chaleur (kW électriques)", inp(b + ".pac", o.pac)))}${chk(b + ".vv", o.vv, "Pompe à vitesse variable")}`;
    if (S === "relevage") h += `<h3 style="margin-top:0">Poste de relevage</h3>${grille(lab("Eaux à relever", sel(b + ".type", o.type, [["ev", "Eaux vannes (avec WC)"], ["eu", "Eaux usées (sans WC)"], ["ep", "Eaux claires / pluviales / drainage"]])) + (o.type === "ep" ? lab("Débit à relever (m³/h)", inp(b + ".Qep", o.Qep)) : ["wc", "lavabo", "douche", "baignoire", "ll", "evier", "lv"].map((k) => lab(({ wc: "WC", lavabo: "Lavabos", douche: "Douches", baignoire: "Baignoires", ll: "Lave-linge", evier: "Éviers", lv: "Lave-vaisselle" })[k], inp(b + "." + k, o[k]))).join("")) + lab("Dénivelé à remonter (m)", inp(b + ".Hg", o.Hg)) + lab("Longueur du refoulement (m)", inp(b + ".Lr", o.Lr)) + lab("Ø intérieur du refoulement", sel(b + ".D", o.D, [["26", "26 mm (PE 32)"], ["32.6", "32,6 mm (PE 40)"], ["40.8", "40,8 mm (PE 50)"], ["51.4", "51,4 mm (PE 63)"], ["61.4", "61,4 mm (PE 75)"], ["76", "≈ 76 mm (DN 80)"], ["101", "≈ 101 mm (DN 100)"]])) + lab("Démarrages par heure maxi", inp(b + ".Z", o.Z)) + moteurForm(b, o))}`;
    if (S === "arrosage") h += `<h3 style="margin-top:0">Arrosage</h3>${grille(lab("Source", sel(b + ".source", o.source, [["reseau", "Réseau d'eau (robinet)"], ["pompe", "Pompe (puits, cuve, forage)"]])) + lab("Seau de (L)", inp(b + ".seauL", o.seauL)) + lab("rempli en (secondes)", inp(b + ".seauS", o.seauS)) + lab("Pression au robinet (bar)", inp(b + ".pression", o.pression)) + lab("Pelouse (m²)", inp(b + ".pelouse", o.pelouse)) + lab("Arroseurs", sel(b + ".tete", o.tete, [["tuyere", "Tuyères (petits jardins)"], ["turbine", "Turbines (grandes surfaces)"]])) + lab("Massifs, potager en goutte-à-goutte (m²)", inp(b + ".massifs", o.massifs)) + lab("Besoin (mm par semaine, été)", inp(b + ".besoin", o.besoin)) + lab("Arrosages par semaine", inp(b + ".jours", o.jours)) + lab("Câble programmateur → vannes (m)", inp(b + ".Lcable", o.Lcable)) + (o.source === "pompe" ? moteurForm(b, o) : ""))}`;
    if (S === "surp") h += `<h3 style="margin-top:0">Surpresseur ou pompe de puits</h3>${grille(lab("Débit voulu (m³/h)", inp(b + ".Q", o.Q)) + lab("Hauteur d'aspiration (m, 0 si en charge)", inp(b + ".asp", o.asp)) + lab("Point d'eau le plus haut, au-dessus de la pompe (m)", inp(b + ".Hd", o.Hd)) + lab("Pression voulue à ce point (bar)", inp(b + ".Pserv", o.Pserv)) + lab("Longueur de tuyau (m)", inp(b + ".L", o.L)) + lab("Ø intérieur du tuyau (mm)", inp(b + ".D", o.D)) + lab("Démarrages par heure maxi", inp(b + ".Z", o.Z)) + moteurForm(b, o))}`;
    return h + `<p class="muted" style="font-size:13px">Puissance et courant : lis-les sur la plaque du moteur ; sans courant indiqué, l'appli l'estime.</p><div class="btns"><button class="btn sec" id="cfRaz">Revenir à l'exemple</button></div></div>`;
  }

  // ---------- résultats ----------
  let DERNIER = null;
  const nomC = (c) => c.nom || (c.usage === "eclairage" ? `Éclairage${c.zone ? " zone " + c.zone : ""} (${c.nb} points)` : `Prises (${c.nb})`);
  const secC = (c) => `${c.tri ? "5G" : "3G"}${fx(c.S)} mm²`;
  function resultats(el) {
    const cfg = lire(), R = el.querySelector("#cfRes"); let h = "", titre = "", resume = "", mat = [], notes = [], etapes = [], detail = [];
    if (ONG === "elec") {
      const r = calcElec(cfg); titre = `Installation électrique — ${fx(r.surf, 0)} m²`; resume = `${r.circ.length} circuits, ${r.ids.length} différentiels 30 mA, tableau ${r.rangees} rangée(s) ; ${r.nPr} prises, ${r.nPl} points lumineux, ${r.nRj} RJ45.`; mat = r.mat; notes = r.notes;
      h += `<div class="panel"><h3 style="margin-top:0">Résumé</h3><p>${esc(resume)}</p></div>`;
      h += `<div class="panel"><h3 style="margin-top:0">Équipement minimal par pièce</h3>${tw(["Pièce", "m²", "Prises 16 A (mini → prévu)", "Points lumineux", "RJ45"], r.P.map((p) => [esc(p.nom), fx(p.s), `${p.min} → <b>${p.n}</b>${p.t === "sejour" ? " + 2 multimédia" : ""}${p.conseil ? ` <span class="muted">(conseillé ${p.conseil})</span>` : ""}`, p.pl, p.rj || "—"]))}</div>`;
      h += `<div class="panel"><h3 style="margin-top:0">Circuits et différentiels</h3>${r.ids.map((d) => `<h4 style="margin:10px 0 4px">Différentiel ${d.n} : 30 mA type ${esc(d.type)} ${d.cal} A${d.dedie ? " (recharge du véhicule)" : ""} <span class="muted" style="font-weight:normal">— charge ${fx(d.charge)} A</span></h4>${tw(["N°", "Circuit", "Section", "Disj.", "Pièces / détail"], d.list.map((c) => [c.num, esc(nomC(c)), secC(c), `${c.cal} A${c.courbe ? " D" : ""}`, esc(c.pieces.join(", ")) + (c.L ? ` <span class="muted">≈ ${c.L} m</span>` : "")]))}`).join("")}
        <p class="muted" style="font-size:13px">Tableau : ${r.modules} modules + 20 % de réserve = ${r.modTot} modules → ${r.rangees} rangée(s) de 13.</p></div>`;
      detail = r.ids.map((d) => `Différentiel ${d.n} — 30 mA type ${d.type} ${d.cal} A : ` + d.list.map((c) => `n°${c.num} ${nomC(c)} [${secC(c)}, ${c.cal} A${c.courbe ? " courbe D" : ""}]${c.pieces.length ? " — " + c.pieces.join(", ") : ""}`).join(" ; "));
      etapes = [["Tableau", `Coffret ${r.rangees} rangée(s), ${r.ids.length} différentiels, ${r.circ.length} disjoncteurs (repérer chaque circuit).`], ["Saignées et gaines", "Tirer les gaines ICTA de la GTL vers chaque boîte, sans dépasser le nombre de conducteurs admis par diamètre."], ["Câblage", "Respecter les couleurs (phase rouge/marron/noir, neutre bleu, terre vert-jaune) et les sections du tableau des circuits."], ["Contrôles", "Continuité des terres, test des différentiels, testeur de prise ; puis Consuel si installation neuve."]];
    } else if (ONG === "plomb") {
      const r = calcPlomb(cfg); titre = `Plomberie — ${r.x} appareils`; resume = `Débit probable ${fx(r.Qp, 2)} l/s → arrivée ${r.main.nom} ; chauffe-eau ${r.V} L ; eaux usées ≈ ${fx(r.Qww, 2)} l/s.`; mat = r.mat; notes = r.notes;
      h += `<div class="panel"><h3 style="margin-top:0">Résumé</h3><p>${esc(resume)}</p></div><div class="panel"><h3 style="margin-top:0">Par appareil</h3>${tw(["Appareil", "Nb", "Débit de base", "Ø int. mini", "Tube conseillé", "Évacuation"], r.L.map((l) => [esc(l.n), l.nb, `${fx(l.q, 2)} l/s`, `${l.d} mm`, esc(l[cfg.plomb.reseau] || l.per), l.ev ? `PVC Ø${l.ev}` : "—"]))}</div>`;
      detail = r.L.map((l) => `${l.n} × ${l.nb} : ${fx(l.q, 2)} l/s, Ø int. mini ${l.d} mm, ${l[cfg.plomb.reseau] || l.per}${l.ev ? ", évacuation PVC Ø" + l.ev : ""}`);
      etapes = [["Arrivée", "Compteur → vanne générale → (réducteur) → filtre → nourrice eau froide ; départ vers le chauffe-eau."], ["Nourrices", "Une sortie par appareil avec sa vanne ; repérer chaque départ."], ["Évacuations", "Poser les PVC avec la pente, coller, fixer ; tester à l'eau."], ["Mise en eau", "Purger l'air, contrôler chaque raccord 24 h."]];
    } else {
      const P = cfg.pompes;
      if (SOUS === "piscine") { const r = calcPiscine(P.piscine); titre = `Piscine ${fx(r.V)} m³ — filtration et coffret`; resume = `Pompe ${fx(r.V / 6)}–${fx(r.V / 4)} m³/h, filtration ≈ ${fx(r.tf)} h/j${r.hiver ? " (hivernage actif)" : ""} ; coffret 30 mA type ${r.idType}, ${fx(r.Itot)} A → câble ${r.tri ? "5G" : "3G"}${fx(r.circ.S)} mm², disjoncteur ${r.circ.cal} A.`; mat = r.mat; notes = r.notes; }
      if (SOUS === "relevage") { const r = calcRelevage(P.relevage); titre = "Poste de relevage"; resume = `Pompe ${fx(r.Qh)} m³/h à ${fx(r.HMT)} m ; volume utile ${fx(r.Vu, 0)} L ; refoulement Ø ${fx(r.D)} mm à ${fx(r.v, 2)} m/s ; câble ${r.tri ? "5G" : "3G"}${fx(r.circ.S)} mm², disjoncteur ${r.circ.cal} A.`; mat = r.mat; notes = r.notes; }
      if (SOUS === "arrosage") { const r = calcArrosage(P.arrosage); titre = "Arrosage automatique"; resume = `${r.zones} zone(s) : ${r.zP} d'arroseurs (${r.tetes} têtes), ${r.zG} de goutte-à-goutte ; programmateur ${r.zones + 1} stations ; ≈ ${fx(r.tP, 0)} min par zone d'arroseurs.`; mat = r.mat; notes = r.notes; }
      if (SOUS === "surp") { const r = calcSurp(P.surp); titre = "Surpresseur / pompe de puits"; resume = `Pompe ${fx(r.Q)} m³/h à ${fx(r.H1)} m ; pressostat ${fx(r.Pa)} / ${fx(r.Pd)} bar ; réservoir ${r.Vstd} L prégonflé à ${fx(r.Pg)} bar ; câble ${r.tri ? "5G" : "3G"}${fx(r.circ.S)} mm², disjoncteur ${r.circ.cal} A.`; mat = r.mat; notes = r.notes; }
      h += `<div class="panel"><h3 style="margin-top:0">Résumé</h3><p>${esc(resume)}</p></div>`;
      etapes = [["Hydraulique", "Poser la pompe, les clapets et vannes, tester l'étanchéité."], ["Électricité", "Consigner, câbler le coffret (protection, contacteur, commande), relier les terres."], ["Mise en service", "Régler la protection sur le courant de la plaque, vérifier le sens de rotation (triphasé), mesurer le courant à la pince, tester les sécurités."]];
    }
    h += `<div class="panel"><h3 style="margin-top:0">Matériel (estimation)</h3>${tw(["Rubrique", "Article", "Qté", "Remarque"], mat.map((m) => [esc(m[0]), esc(m[1]), `${esc(m[2])} ${esc(m[3] || "")}`, `<span class="muted">${esc(m[4] || "")}</span>`]))}</div>`;
    h += `<div class="panel"><h3 style="margin-top:0">À retenir</h3><ul>${notes.map((n) => `<li>${esc(n)}</li>`).join("")}</ul></div>`;
    if (ONG === "pompes") { const K = { piscine: [], relevage: [["e_alarme_fosse", "Alarme de niveau haut"]], arrosage: [["e_arrosage_web", "Arrosage 4 zones pilotable au téléphone"], ["e_arrosage_meteo", "Arrosage piloté par la pluie et la chaleur"]], surp: [["e_pompe_recup", "Pompe d'eau de pluie automatique"], ["e_niveau_cuve", "Niveau de cuve"]] }[SOUS]; const F = { piscine: [["et_piscine", "Coffret de filtration de piscine"]], relevage: [["et_relevage", "Coffret de relevage"]], arrosage: [], surp: [["et_surpresseur", "Surpresseur : réglages et protections"]] }[SOUS];
      if (K.length || F.length) h += `<div class="panel"><h3 style="margin-top:0">Dans l'appli</h3>${F.map((f) => `<button class="btn sec" data-fiche="${f[0]}">Fiche : ${esc(f[1])}</button>`).join(" ")} ${K.map((k) => `<button class="btn sec" data-kit="${k[0]}">Montage : ${esc(k[1])}</button>`).join(" ")}</div>`; }
    h += `<div class="btns"><button class="btn" id="cfSave">Enregistrer dans mes projets</button><button class="btn sec" id="cfCsv">Liste de matériel (tableur CSV)</button><button class="btn sec" id="cfCopy">Copier le résumé</button></div><div id="cfMsg" class="muted"></div>`;
    R.innerHTML = h;
    DERNIER = { titre, resume, mat, notes, etapes, detail };
    R.querySelectorAll("[data-kit]").forEach((b) => b.onclick = () => C.ouvrir && C.ouvrir("elec", b.dataset.kit));
    R.querySelectorAll("[data-fiche]").forEach((b) => b.onclick = () => C.ouvrir && C.ouvrir("fiche", b.dataset.fiche));
    const M = R.querySelector("#cfMsg"), texte = () => [titre, resume, ...(detail.length ? ["", "DÉTAIL", ...detail.map((d) => "- " + d)] : []), "", "MATÉRIEL", ...mat.map((m) => `- ${m[1]} : ${m[2]} ${m[3] || ""}${m[4] ? " (" + m[4] + ")" : ""}`), "", "À RETENIR", ...notes.map((n) => "- " + n)].join("\n");
    R.querySelector("#cfCopy").onclick = async () => { try { await navigator.clipboard.writeText(texte()); M.textContent = "Résumé copié."; } catch (e) { M.textContent = "Copie impossible ici : utilise le CSV."; } };
    R.querySelector("#cfCsv").onclick = async () => {
      const q = (s) => `"${String(s == null ? "" : s).replace(/"/g, '""')}"`, csv = "﻿" + [["Rubrique", "Article", "Quantité", "Unité", "Remarque"], ...mat].map((l) => l.map(q).join(";")).join("\r\n"), nom = "materiel_" + titre.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "") + ".csv", SF = G.SAVEFILE;
      try { if (SF && SF.isNative()) await SF.natif(nom, csv, "utf8", M); else if (SF) await SF.web(nom, new Blob([csv], { type: "text/csv;charset=utf-8" }), M); } catch (e) { M.textContent = "Enregistrement impossible : " + (e.message || e); }
    };
    R.querySelector("#cfSave").onclick = () => C.saveProjet({ type: "ia", titre, result: { titre, resume, perso: true, cat: ONG === "pompes" && (SOUS === "piscine" || SOUS === "arrosage") ? "Jardin" : "Rénovation",
      courses: mat.map((m) => ({ article: `${m[0]} — ${m[1]}${m[4] ? " (" + m[4] + ")" : ""}`, quantite: `${m[2]} ${m[3] || ""}`.trim(), ou: "", prix_estime: "" })),
      etapes: etapes.map((t) => ({ titre: t[0], detail: t[1] })),
      securite: ["Couper le courant (ou l'eau) et vérifier l'absence de tension avant toute intervention.", "Calculs indicatifs du configurateur : à faire valider par un professionnel (et Consuel pour une installation électrique neuve)."],
      notes: ["Créé avec le configurateur maison.", ...(detail.length ? ["", "Détail :", ...detail.map((d) => "• " + d)] : []), "", "À retenir :", ...notes.map((n) => "• " + n)].join("\n") } }, M);
  }

  function aller(o, s) { if (o === "elec" || o === "plomb" || o === "pompes") ONG = o; if (s && DEF.pompes[s]) SOUS = s; }
  G.CONFIG = { render, aller, calcElec, calcPlomb, calcPiscine, calcRelevage, calcArrosage, calcSurp, DEF, derniers: () => DERNIER };
})(window);
